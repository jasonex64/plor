// The match of a live room, in the database (docs/milestones/M33-33c-match.md): starting one, a player's move,
// closing a step whose time is up or whose players are all in, and ending it. The rules are the room's game's
// (src/live/games.ts: src/live/favorites/ or src/live/planted/); this file decides who is here and what time it is. Every write holds the match's row, so moves are played one after another.
import { randomBytes } from "node:crypto";
import type { Pool, PoolClient } from "pg";
import { LIVE_GONE_SECONDS, LIVE_SEATS } from "@/config/tunables";
import type { Db } from "@/lib/db";
import { AppError } from "@/lib/http";
import { log } from "@/lib/log";
import { STATUS } from "@/lib/status";
import { startMatch as startFavorites } from "./favorites/match";
import type { Settings as FavoritesSettings } from "./favorites/state";
import type { Game } from "./game-ids";
import { clippingsIn, close, DEFAULTS, gameOf, isCurrent, isIn, MIN_PLAYERS, move, plays, stepMs, suggestionsAt, viewFor, type AnyMatch as Match, type AnyMove, type AnySettings } from "./games";
import { clippingsOf } from "./planted/clippings";
import { startMatch as startPlanted } from "./planted/match";
import type { Settings as PlantedSettings } from "./planted/state";
import { keepResult } from "./results";
import { AWAY, inTransaction, lockRoom, nudge, settleHost, type Seat } from "./rooms";
import type { LiveMatch } from "./state";

const SEED_BYTES = 32; // docs/milestones/M33-33c-match.md, "How it runs", 1: 256 random bits

// left: milliseconds until the server closes the step, null at the end, which it never does.
export type Row = { id: string; seed: string; state: Match; left: number | null };

const CURRENT = `select id, seed, state, (extract(epoch from deadline - clock_timestamp()) * 1000)::int as left
  from private.live_match where room_id = $1 and ended_at is null`;

// The room's match, or null. One stored in an older shape of the state, by an earlier version of Plor, can't go on: it is
// ended, and the room is back in its lobby.
async function current(db: Db, roomId: number, lock: "" | " for update"): Promise<Row | null> {
  const { rows } = await db.query<Row>(CURRENT + lock, [roomId]);
  const row = rows[0];
  if (!row) return null;
  if (isCurrent(row.state)) return row;
  await end(db, roomId);
  log.warn("live match ended: older version", { match: row.id, version: row.state.version });
  return null;
}

const end = (db: Db, roomId: number) => db.query("update private.live_match set ended_at = statement_timestamp() where room_id = $1 and ended_at is null", [roomId]);

const record = (db: Db, matchId: string, playerId: number | null, made: object) =>
  db.query("insert into private.live_move (match_id, player_id, move) values ($1, $2, $3)", [matchId, playerId, JSON.stringify(made)]);

const stepLength = (match: Match): number | null => {
  const step = stepMs(match);
  return step && step.ms + step.grace;
};

// The match's players who are in the room and heard from.
async function whoIsHere(db: Db, roomId: number, match: Match): Promise<number[]> {
  const { rows } = await db.query<{ id: number }>(
    `select p.id::int as id from private.live_player p where p.room_id = $1 and p.id = any($3) and p.gone is null and not (${AWAY})`,
    [roomId, LIVE_GONE_SECONDS, match.players.map((p) => p.id)],
  );
  return rows.map((r) => r.id);
}

// Whether the step may close now: its time is up, or everyone here is in and that is two at least, so the first one back
// after everybody slept has the whole clock ("How it runs", 5).
const isLate = (row: Row) => row.left !== null && row.left <= 0;
const isOver = (row: Row, here: number[]) => row.state.phase !== "end" && (isLate(row) || (here.length >= 2 && here.every((id) => isIn(row.state, id))));

// Closes the held match's step if it is over. The next step's time starts now, not when this one's ran out, so a match
// nobody had open goes on where it was.
async function settle(client: PoolClient, roomId: number, row: Row): Promise<boolean> {
  if (!isOver(row, await whoIsHere(client, roomId, row.state))) return false;
  await record(client, row.id, null, { do: "close", step: row.state.step });
  const suggested = suggestionsAt(row.state);
  if (suggested) await client.query("select private.keep_live_suggestions($1, $2)", [suggested.written, suggested.picked]);
  row.state = close(row.seed, row.state);
  row.left = stepLength(row.state);
  await client.query("update private.live_match set state = $2, deadline = clock_timestamp() + make_interval(secs => $3::float8 / 1000) where id = $1", [
    row.id,
    JSON.stringify(row.state),
    row.left,
  ]);
  if (row.state.phase === "end") await keepResult(client, row.id, gameOf(row.state), row.state.players);
  return true;
}

// A player of the match asked for the room: closes the step if it is over. Looks before it locks, as every page asks after
// every change. Someone watching moves nothing on, but a match all of whose players have left the room is over. Answers
// with the match as it now is, as playMove and start do, so the reply doesn't read it from the database again;
// undefined, that the reply must.
export async function advance(pool: Pool, seat: Seat): Promise<Row | null | undefined> {
  const seen = await current(pool, seat.roomId, "");
  if (!seen) return null;
  if (!plays(seen.state, seat.playerId)) return (await allLeft(pool, seen.state)) ? abandon(pool, seat.roomId) : seen;
  if (!isOver(seen, await whoIsHere(pool, seat.roomId, seen.state))) return seen;
  return inTransaction(pool, async (client) => {
    const row = await current(client, seat.roomId, " for update");
    if (row && (await settle(client, seat.roomId, row))) await nudge(client, seat.roomId);
    // None: it ended while its row was waited for, as in playMove.
    return row ?? undefined;
  });
}

// Whether every player of the match has left the room or been removed; one whose page is only quiet may be back.
async function allLeft(db: Db, match: Match): Promise<boolean> {
  const { rowCount } = await db.query("select from private.live_player where id = any($1) and gone is null", [match.players.map((p) => p.id)]);
  return rowCount === 0;
}

// Ends a match nobody is left to play: the room is back in its lobby, and those watching get its seats and a host.
function abandon(pool: Pool, roomId: number): Promise<Row | null> {
  return inTransaction(pool, async (client) => {
    await lockRoom(client, roomId);
    const row = await current(client, roomId, " for update");
    // A player may have come back while the lock was waited for.
    if (!row || !(await allLeft(client, row.state))) return row;
    await end(client, roomId);
    await seatWatchers(client, roomId);
    await settleHost(client, roomId);
    await nudge(client, roomId);
    return null;
  });
}

// A player's move in the step they saw. One that comes too late, or again, changes nothing: the page gets the room as it is.
export function playMove(pool: Pool, seat: Seat, step: number, made: AnyMove): Promise<Row | undefined> {
  return inTransaction(pool, async (client) => {
    const row = await current(client, seat.roomId, " for update");
    // After the match's row, as start takes them, so a late move and Play again never wait on each other.
    await client.query("update private.live_player set seen_at = statement_timestamp() where id = $1", [seat.playerId]);
    // The match ended while its row was waited for, and another may have begun: the reply looks for itself.
    if (!row) return undefined;
    if (!plays(row.state, seat.playerId)) return row;
    let changed = isLate(row) && (await settle(client, seat.roomId, row));
    const next = row.state.step === step ? move(row.state, seat.playerId, made) : null;
    if (next) {
      await record(client, row.id, seat.playerId, made);
      row.state = next;
      changed = true;
      if (!(await settle(client, seat.roomId, row))) await client.query("update private.live_match set state = $2 where id = $1", [row.id, JSON.stringify(next)]);
    }
    if (changed) await nudge(client, seat.roomId);
    return row;
  });
}

// Start, and Play again from the end screen: the host's. Those not heard from give up their seats, those watching take
// the free ones in the order they came, and everyone seated is dealt in.
export function start(pool: Pool, seat: Seat): Promise<Row> {
  return inTransaction(pool, async (client) => {
    await lockForHost(client, seat);
    const running = await current(client, seat.roomId, " for update");
    if (running && running.state.phase !== "end") throw new AppError("match_running", STATUS.conflict);
    await client.query("update private.live_player set seen_at = statement_timestamp() where id = $1", [seat.playerId]);
    await client.query(`update private.live_player p set colour = null where p.room_id = $1 and p.gone is null and ${AWAY}`, [seat.roomId, LIVE_GONE_SECONDS]);
    await end(client, seat.roomId);
    await seatWatchers(client, seat.roomId);
    const { rows: seated } = await client.query<{ id: number }>(
      "select id::int as id from private.live_player where room_id = $1 and gone is null and colour is not null order by joined_at, id",
      [seat.roomId],
    );
    const { rows: rooms } = await client.query<{ game: Game; settings: AnySettings | null }>("select game, settings from private.live_room where id = $1", [seat.roomId]);
    const { game } = rooms[0];
    if (seated.length < MIN_PLAYERS[game]) throw new AppError("too_few_players", STATUS.conflict);
    const seed = randomBytes(SEED_BYTES).toString("hex");
    const players = seated.map((p) => p.id);
    const settings = rooms[0].settings ?? DEFAULTS[game];
    let state: Match;
    let dealt: object;
    if (game === "planted") {
      // Those the room has read come last, so Play again brings new ones (docs/milestones/M36-36c-more-clippings.md, 3).
      const { rows: clippings } = await client.query<{ id: number; seen: boolean }>(
        `select c.id, exists (select from private.live_match m where m.room_id = $1 and m.state->'used' @> to_jsonb(c.id)) as seen
         from private.planted_clipping c where c.retired_at is null order by c.id`,
        [seat.roomId],
      );
      const [fresh, seen] = [false, true].map((was) => clippings.filter((c) => c.seen === was).map((c) => c.id));
      state = startPlanted(seed, players, fresh, seen, settings as PlantedSettings);
      dealt = { fresh, seen };
    } else {
      const { rows: categories } = await client.query<{ text: string; seen: boolean }>(
        `select c.text, exists (select from private.live_match m where m.room_id = $1 and m.state->'offered' ? c.text) as seen
         from private.live_category c order by c.id`,
        [seat.roomId],
      );
      const [fresh, seen] = [false, true].map((was) => categories.filter((c) => c.seen === was).map((c) => c.text));
      state = startFavorites(seed, players, fresh, seen, settings as FavoritesSettings);
      dealt = { fresh, seen };
    }
    const left = stepLength(state);
    const { rows } = await client.query<{ id: string }>(
      `insert into private.live_match (room_id, seed, state, deadline)
       values ($1, $2, $3, clock_timestamp() + make_interval(secs => $4::float8 / 1000)) returning id`,
      [seat.roomId, seed, JSON.stringify(state), left],
    );
    await record(client, rows[0].id, null, { do: "start", players, ...dealt, settings });
    await nudge(client, seat.roomId);
    return { id: rows[0].id, seed, state, left };
  });
}

// Back to the lobby: the host's, from the end screen or to end a match early.
export function toLobby(pool: Pool, seat: Seat): Promise<void> {
  return inTransaction(pool, async (client) => {
    await lockForHost(client, seat);
    await end(client, seat.roomId);
    await seatWatchers(client, seat.roomId);
    await nudge(client, seat.roomId);
  });
}

// The host's settings for the matches to come: one being played keeps its own.
export function setSettings(pool: Pool, seat: Seat, settings: AnySettings): Promise<void> {
  return inTransaction(pool, async (client) => {
    await lockForHost(client, seat);
    await client.query("update private.live_room set settings = $2 where id = $1", [seat.roomId, JSON.stringify(settings)]);
    await nudge(client, seat.roomId);
  });
}

async function lockForHost(client: PoolClient, seat: Seat): Promise<void> {
  if ((await lockRoom(client, seat.roomId)) !== seat.playerId) throw new AppError("not_host", STATUS.forbidden);
}

// Gives the free seats to those watching and heard from, in the order they came.
async function seatWatchers(client: PoolClient, roomId: number): Promise<void> {
  await client.query(
    `with free as (
       select c, row_number() over (order by c) as n from generate_series(0, $3::int - 1) as c
       where not exists (select from private.live_player t where t.room_id = $1 and t.gone is null and t.colour = c)),
     waiting as (
       select p.id, row_number() over (order by p.joined_at, p.id) as n from private.live_player p
       where p.room_id = $1 and p.gone is null and p.colour is null and not (${AWAY}))
     update private.live_player p set colour = free.c from free join waiting using (n) where p.id = waiting.id`,
    [roomId, LIVE_GONE_SECONDS, LIVE_SEATS],
  );
}

// The match as this seat may see it, or null in the lobby. A player who left or was removed is still in it, by name.
// held: the match, where the request has just read or changed it.
export async function matchFor(db: Db, seat: Seat, held?: Row | null): Promise<LiveMatch | null> {
  const row = held === undefined ? await current(db, seat.roomId, "") : held;
  if (!row) return null;
  const view = viewFor(row.state, seat.playerId, await clippingsOf(db, clippingsIn(row.state)));
  const { rows } = await db.query<{ id: number; name: string; colour: number | null; away: boolean }>(
    `select p.id::int as id, p.name, p.colour, (p.gone is not null or ${AWAY}) as away
     from private.live_player p where p.room_id = $1 and p.id = any($3)`,
    [seat.roomId, LIVE_GONE_SECONDS, view.players.map((p) => p.id)],
  );
  const step = stepMs(row.state);
  return {
    ...view,
    left: step && Math.max(0, row.left! - step.grace),
    players: view.players.map((p) => ({ ...p, ...rows.find((r) => r.id === p.id)! })),
  } as LiveMatch;
}
