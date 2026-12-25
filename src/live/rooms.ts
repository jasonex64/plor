// The live rooms in the database (docs/milestones/M33-33b-rooms.md): making and joining one, what a seat may see and do,
// and who is host. Every change ends in private.nudge_live_room, which tells the room's pages to ask again; what they are
// told is only what roomFor gives their own seat.
import { randomInt } from "node:crypto";
import type { Pool, PoolClient } from "pg";
import { LIVE_CHAT_SHOWN, LIVE_CODE_LENGTH, LIVE_CODE_LETTERS, LIVE_GONE_SECONDS, LIVE_SEATS } from "@/config/tunables";
import type { Db } from "@/lib/db";
import { newGuestToken } from "@/lib/guest-token";
import { AppError } from "@/lib/http";
import { log } from "@/lib/log";
import { STATUS } from "@/lib/status";
import type { Game } from "./game-ids";
import { DEFAULTS, type AnySettings } from "./games";
import type { Drawing, LiveDrawings, LiveMessage, LivePlayer, LiveRoom } from "./state";

// Who is asking: the seat token's hash, and the signed-in player's user ID, if any.
export type Visitor = { hash: string; userId: string | null };
// A seat found: the room's ID and game, and the player's ID in it.
export type Seat = { roomId: number; playerId: number; game: Game };

export const nudge = (db: Db, roomId: number) => db.query("select private.nudge_live_room($1)", [roomId]);

export async function inTransaction<T>(pool: Pool, fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  let broken = false;
  try {
    await client.query("begin");
    const result = await fn(client);
    await client.query("commit");
    return result;
  } catch (err) {
    // As in setReaction (src/reactions/reactions.ts): a rollback that fails too leaves the connection in an unknown
    // state, so it's logged and the client destroyed.
    try {
      await client.query("rollback");
    } catch (rollbackErr) {
      broken = true;
      log.error("rollback failed", { error: String(rollbackErr) });
    }
    throw err;
  } finally {
    client.release(broken);
  }
}

const newCode = () => Array.from({ length: LIVE_CODE_LENGTH }, () => LIVE_CODE_LETTERS[randomInt(LIVE_CODE_LETTERS.length)]).join("");

// Makes a room for a game with its maker seated and host, and answers its code. A code in use is drawn again: with few rooms open at a
// time among 160,000 codes, a second draw is rare.
export function makeRoom(pool: Pool, visitor: Visitor, name: string, game: Game): Promise<string> {
  return inTransaction(pool, async (client) => {
    await client.query("select private.purge_live_rooms()");
    let made: { id: string; code: string } | undefined;
    while (!made) {
      const { rows } = await client.query<{ id: string; code: string }>(
        "insert into private.live_room (code, topic, game) values ($1, $2, $3) on conflict (code) do nothing returning id, code",
        [newCode(), `room:${newGuestToken()}`, game],
      );
      made = rows[0];
    }
    await sit(client, Number(made.id), visitor, name, null);
    await settleHost(client, Number(made.id));
    return made.code;
  });
}

// Joins a room by its code: a seat in the first free colour, or, with every seat taken, a place to watch. Someone who
// already holds a seat keeps it, someone who left or watches gets a free one, and someone the host removed, by this
// browser or this account, is refused. With all of them held, the one whose player has been gone longest is freed, if any
// is gone. During a match no seat changes hands: a player of it comes back to their own, and anyone else watches
// (docs/milestones/M33-33c-match.md, Seats). The room's row is locked, so two joining at once never get one colour.
export function joinRoom(pool: Pool, visitor: Visitor, code: string, name: string): Promise<Seat> {
  return inTransaction(pool, async (client) => {
    const { rows } = await client.query<{ id: string; game: Game }>("select id, game from private.live_room where code = $1 for update", [code]);
    if (!rows[0]) throw new AppError("room_not_found", STATUS.notFound);
    const roomId = Number(rows[0].id);
    const players = await matchPlayers(client, roomId);
    const { rowCount: removed } = await client.query(
      "select from private.live_player where room_id = $1 and gone = 'removed' and (token_hash = $2 or user_id = $3)",
      [roomId, visitor.hash, visitor.userId],
    );
    if (removed) throw new AppError("removed", STATUS.forbidden);
    if (!players) await freeSeat(client, roomId, visitor);
    const playerId = await sit(client, roomId, visitor, name, players);
    // In the room, an invite to it is used up (docs/milestones/M33-33f-friends-in-live.md).
    await client.query("delete from private.live_invite where room_id = $1 and user_id = $2", [roomId, visitor.userId]);
    await settleHost(client, roomId);
    await nudge(client, roomId);
    return { roomId, playerId, game: rows[0].game };
  });
}

// The room's row held, so that nobody joins or starts meanwhile, and its host's ID.
export async function lockRoom(client: PoolClient, roomId: number): Promise<number | null> {
  const { rows } = await client.query<{ hostId: number | null }>("select host_id::int as \"hostId\" from private.live_room where id = $1 for update", [roomId]);
  return rows[0].hostId;
}

// The player IDs of the room's match, or null in the lobby.
async function matchPlayers(client: PoolClient, roomId: number): Promise<number[] | null> {
  const { rows } = await client.query<{ ids: number[] }>(
    `select array(select (p->>'id')::int from jsonb_array_elements(state->'players') as p) as ids
     from private.live_match where room_id = $1 and ended_at is null`,
    [roomId],
  );
  return rows[0]?.ids ?? null;
}

// With every seat held, takes back the one whose player has been gone longest, unless the visitor already holds one.
async function freeSeat(client: PoolClient, roomId: number, visitor: Visitor): Promise<void> {
  await client.query(
    `update private.live_player set colour = null where id = (
       select p.id from private.live_player p where p.room_id = $1 and p.gone is null and p.colour is not null and ${AWAY}
       order by p.seen_at, p.id limit 1)
     and (select count(*) from private.live_player t where t.room_id = $1 and t.gone is null and t.colour is not null) = $3
     and not exists (select from private.live_player t where t.room_id = $1 and t.token_hash = $4 and t.gone is null and t.colour is not null)`,
    [roomId, LIVE_GONE_SECONDS, LIVE_SEATS, visitor.hash],
  );
}

// players: the room's match's, or null in the lobby.
async function sit(client: PoolClient, roomId: number, visitor: Visitor, name: string, players: number[] | null): Promise<number> {
  const { rows } = await client.query<{ id: string }>(
    `insert into private.live_player as p (room_id, token_hash, user_id, name, colour)
     values ($1, $2, $3, $4, (
       select min(c) from generate_series(0, $5::int - 1) as c
       where $6::int[] is null and not exists (select from private.live_player t where t.room_id = $1 and t.gone is null and t.colour = c)))
     on conflict (room_id, token_hash) do update set
       user_id = excluded.user_id, name = excluded.name, seen_at = statement_timestamp(), gone = null,
       colour = case when p.id = any($6) or p.gone is null and p.colour is not null then p.colour else excluded.colour end,
       joined_at = case when p.gone is null and p.colour is not null then p.joined_at else statement_timestamp() end
     where p.gone is distinct from 'removed'
     returning id`,
    [roomId, visitor.hash, visitor.userId, name, LIVE_SEATS, players],
  );
  // The host removed them since the join's own check: the removal stands.
  if (!rows[0]) throw new AppError("removed", STATUS.forbidden);
  return Number(rows[0].id);
}

// Someone in the room but unheard of for LIVE_GONE_SECONDS ($2 in both queries below).
export const AWAY = "p.seen_at < statement_timestamp() - make_interval(secs => $2)";

// When the room has no host, or its host left, was removed or has been gone too long, the player there longest takes over.
// With nobody to take over, it stays as it is. Answers whether it changed. One statement, so two pages asking at once
// settle on one host.
export async function settleHost(db: Db, roomId: number): Promise<boolean> {
  const { rowCount } = await db.query(
    `update private.live_room r set host_id = heir.id
     from (select p.id from private.live_player p
           where p.room_id = $1 and p.gone is null and p.colour is not null and not (${AWAY})
           order by p.joined_at, p.id limit 1) as heir
     where r.id = $1 and not exists (
       select from private.live_player p
       where p.id = r.host_id and p.gone is null and p.colour is not null and not (${AWAY}))`,
    [roomId, LIVE_GONE_SECONDS],
  );
  return rowCount === 1;
}

// The seat this browser holds in a room, or an error: no_seat when it has none, whether or not the room exists, so asking
// tells nothing about a code; removed when the host took it away.
export async function requireSeat(db: Db, hash: string, code: string): Promise<Seat> {
  const { rows } = await db.query<{ roomId: string; playerId: string; gone: string | null; game: Game }>(
    `select p.room_id as "roomId", p.id as "playerId", p.gone, r.game from private.live_player p
     join private.live_room r on r.id = p.room_id where r.code = $1 and p.token_hash = $2`,
    [code, hash],
  );
  if (rows[0]?.gone === "removed") throw new AppError("removed", STATUS.forbidden);
  if (!rows[0] || rows[0].gone) throw new AppError("no_seat", STATUS.notFound);
  return { roomId: Number(rows[0].roomId), playerId: Number(rows[0].playerId), game: rows[0].game };
}

// The page says it is still here, which is also when a host who has been gone too long is replaced: there is no scheduler,
// and with nobody in the room there is nobody to host.
export async function stillHere(db: Db, seat: Seat): Promise<void> {
  await db.query("update private.live_player set seen_at = statement_timestamp() where id = $1", [seat.playerId]);
  if (await settleHost(db, seat.roomId)) await nudge(db, seat.roomId);
}

// The room as this seat may see it, but for its match (src/live/matches.ts, matchFor). Someone the host removed takes their messages and drawing with them.
export async function roomFor(db: Db, seat: Seat, listen: { url: string; publishableKey: string }): Promise<Omit<LiveRoom, "match" | "game" | "settings"> & { game: Game; settings: AnySettings }> {
  const { rows } = await db.query<{ code: string; topic: string; hostId: number | null; game: Game; settings: AnySettings | null; players: LivePlayer[]; chat: LiveMessage[] }>(
    `select r.code, r.topic, r.host_id::int as "hostId", r.game, r.settings,
       (select coalesce(json_agg(json_build_object('id', p.id, 'name', p.name, 'username', f.username, 'colour', p.colour,
                 'art', p.art, 'away', ${AWAY}) order by p.colour is null, p.joined_at, p.id), '[]')
        from private.live_player p left join private.profile f on f.user_id = p.user_id
        where p.room_id = r.id and p.gone is null) as players,
       (select coalesce(json_agg(json_build_object('id', c.id, 'playerId', c.player_id, 'name', p.name, 'colour', p.colour,
                 'text', c.body) order by c.id), '[]')
        from (select * from private.live_chat where room_id = r.id order by id desc limit $3) c
        join private.live_player p on p.id = c.player_id where p.gone is distinct from 'removed') as chat
     from private.live_room r where r.id = $1`,
    [seat.roomId, LIVE_GONE_SECONDS, LIVE_CHAT_SHOWN],
  );
  const { code, topic, hostId, game, settings, players, chat } = rows[0];
  return { code, me: seat.playerId, hostId, game, settings: settings ?? DEFAULTS[game], players, chat, listen: { ...listen, topic } };
}

// Everyone's drawing, those who left included, as their messages stay.
export async function drawingsFor(db: Db, seat: Seat): Promise<LiveDrawings> {
  const { rows } = await db.query<{ drawings: LiveDrawings }>(
    `select coalesce(json_object_agg(id, json_build_object('art', art, 'drawing', drawing)), '{}') as drawings
     from private.live_player where room_id = $1 and drawing is not null and gone is distinct from 'removed'`,
    [seat.roomId],
  );
  return rows[0].drawings;
}

export async function rename(db: Db, seat: Seat, name: string): Promise<void> {
  await db.query("update private.live_player set name = $2 where id = $1", [seat.playerId, name]);
  await nudge(db, seat.roomId);
}

export async function draw(db: Db, seat: Seat, drawing: Drawing): Promise<void> {
  await db.query("update private.live_player set drawing = $2, art = art + 1 where id = $1", [seat.playerId, JSON.stringify(drawing)]);
  await nudge(db, seat.roomId);
}

export async function say(db: Db, seat: Seat, text: string): Promise<void> {
  await db.query("insert into private.live_chat (room_id, player_id, body) values ($1, $2, $3)", [seat.roomId, seat.playerId, text]);
  await nudge(db, seat.roomId);
}

// The host removes someone else from the room, for good: someone who has just left too, or leaving first would dodge it.
export async function removePlayer(db: Db, seat: Seat, playerId: number): Promise<void> {
  const { rowCount: hosting } = await db.query("select from private.live_room where id = $1 and host_id = $2", [seat.roomId, seat.playerId]);
  if (!hosting) throw new AppError("not_host", STATUS.forbidden);
  if (playerId === seat.playerId) throw new AppError("bad_request", STATUS.badRequest, "a host can't remove themselves");
  await db.query("update private.live_player set gone = 'removed' where id = $1 and room_id = $2", [playerId, seat.roomId]);
  await nudge(db, seat.roomId);
}

export async function leave(db: Db, seat: Seat): Promise<void> {
  await db.query("update private.live_player set gone = 'left' where id = $1 and gone is null", [seat.playerId]);
  await settleHost(db, seat.roomId);
  await nudge(db, seat.roomId);
}
