// A Planted match as plor_app really plays it (docs/milestones/M36-36b-match.md, Acceptance criteria): a room made for
// it, its own number of players, its settings, moves through the same rows as Biggest Fan's, the server playing for
// whoever is out of time, and what each seat is told. Locally the routes connect as postgres (ROADMAP), so this file's
// pool switches each connection to plor_app. The rules are src/live/planted/'s tests'. The rooms made here are removed
// at the end.
import { randomBytes, randomUUID } from "node:crypto";
import { Pool } from "pg";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { LIVE_SEATS, PLANTED_GRACE_MS } from "@/config/tunables";
import { hashKey } from "@/lib/auth-limits";
import { advance, matchFor, playMove, setSettings, start } from "./matches";
import type { Match } from "./planted/match";
import { DEFAULT_SETTINGS, type PlantedView } from "./planted/state";
import { joinRoom, makeRoom, requireSeat, roomFor, type Seat, type Visitor } from "./rooms";
import { localStack } from "../../scripts/slot.ts";

const admin = new Pool({ connectionString: localStack().adminDatabaseUrl, max: 2 });
const app = new Pool({ connectionString: localStack().adminDatabaseUrl, max: 10, options: "-c role=plor_app" });
const made: string[] = [];
const users: string[] = [];
afterAll(async () => {
  await admin.query("delete from private.live_room where code = any($1)", [made]);
  await admin.query("delete from auth.users where id = any($1)", [users]);
  await admin.end();
  await app.end();
});

const visitor = (): Visitor => ({ hash: hashKey(randomBytes(20).toString("base64url")), userId: null });
const refused = (code: string) => expect.objectContaining({ code });
// Every room here is Planted's, so every match is.
const view = async (seat: Seat) => (await matchFor(app, seat)) as PlantedView;

let code = "";
let host: Seat;
let seats: Seat[];
const join = async (name: string) => joinRoom(app, visitor(), code, name);
const stored = async () =>
  (await admin.query<{ id: string; state: Match; ended: boolean }>("select id, state, ended_at is not null as ended from private.live_match where room_id = $1 order by id desc limit 1", [host.roomId])).rows[0];
const timeUp = () => admin.query("update private.live_match set deadline = now() - interval '1 second' where room_id = $1 and ended_at is null", [host.roomId]);

// A room with its host and two friends: one short of a match.
beforeEach(async () => {
  const hostVisitor = visitor();
  code = await makeRoom(app, hostVisitor, "Host", "planted");
  made.push(code);
  host = await requireSeat(app, hostVisitor.hash, code);
  seats = [host, await join("Ann"), await join("Bo")];
});

describe("a Planted room", () => {
  it("is on the plor_app role, knows its game, and can't be given another", async () => {
    expect((await app.query("select current_user as who")).rows[0].who).toBe("plor_app");
    expect(host.game).toBe("planted");
    expect(seats[1].game).toBe("planted");
    expect(await roomFor(app, host, { url: "", publishableKey: "" })).toMatchObject({ game: "planted", settings: DEFAULT_SETTINGS });
    await expect(app.query("update private.live_room set game = 'favorites' where id = $1", [host.roomId])).rejects.toMatchObject({ code: "42501" });
    await expect(admin.query("update private.live_room set game = 'chess' where id = $1", [host.roomId])).rejects.toMatchObject({ code: "23514" });
  });

  it("takes four to start, and plays the host's settings", async () => {
    await expect(start(app, host)).rejects.toEqual(refused("too_few_players"));
    seats.push(await join("Cy"));
    await setSettings(app, host, { write: 45, guess: 15 });
    await start(app, host);
    const match = await view(host);
    expect(match).toMatchObject({ game: "planted", phase: "write", round: 0, settings: { write: 45, guess: 15 } });
    expect(match.left).toBeGreaterThan(45_000 - 5000);
    expect(match.left).toBeLessThanOrEqual(45_000);
    expect(match.players.map((p) => p.name)).toEqual(["Host", "Ann", "Bo", "Cy"]);
    await expect(start(app, host)).rejects.toEqual(refused("match_running"));
  });

  it("a sentence is kept, shown to nobody while it is written, and the step closes when the last one is in", async () => {
    seats.push(await join("Cy"));
    await start(app, host);
    for (const seat of seats) {
      const { mine, step } = await view(seat);
      const word = mine!.write!.offer[0].w;
      const text = `Nobody saw the ${word} leave town that night.`;
      const others = await Promise.all(seats.filter((s) => s !== seat).map(view));
      await playMove(app, seat, step, { do: "write", words: [0], text });
      if (seat !== seats[seats.length - 1]) {
        expect((await view(seat)).mine!.write!.written).toBe(text);
        for (const other of others) expect(JSON.stringify(other)).not.toContain(`"${word}"`);
      }
    }
    const match = await view(host);
    expect(match.phase).toBe("guess");
    // Two sentences to a clipping, the guess time for each.
    expect(match.left).toBeGreaterThan(DEFAULT_SETTINGS.guess * 1000 * 2 - 5000);
    expect(match.left).toBeLessThanOrEqual(DEFAULT_SETTINGS.guess * 1000 * 2);
    // A sentence for a step that is over changes nothing.
    await expect(playMove(app, host, match.step, { do: "write", words: [0], text: "Too late now, my friends." })).resolves.toBeDefined();
    expect((await stored()).state.step).toBe(match.step);
  });

  it("with nobody playing, the clock alone takes a match of eight to its end, and no seat is told a secret on the way", async () => {
    for (const name of ["Cy", "Di", "Ed", "Flo", "Gus"]) seats.push(await join(name));
    expect(seats).toHaveLength(LIVE_SEATS);
    const watcher = await join("Wes");
    // Ann has an account, so how the match ends for her is kept (docs/milestones/M33-33f-friends-in-live.md).
    const ann = randomUUID();
    users.push(ann);
    await admin.query("insert into auth.users (id, email) values ($1, $2)", [ann, `${ann}@example.test`]);
    await admin.query("update private.live_player set user_id = $2 where id = $1", [seats[1].playerId, ann]);
    await start(app, host);
    const phases = new Set<string>();
    for (let steps = 0; (await stored()).state.phase !== "end"; steps++) {
      if (steps > 120) throw new Error("the match doesn't end");
      const { state } = await stored();
      phases.add(state.phase);
      if (state.phase === "give" || state.phase === "write" || state.phase === "guess") {
        for (const seat of [...seats, watcher]) {
          const told = await view(seat);
          const text = JSON.stringify(told);
          expect(told.review).toBeNull();
          expect(text).not.toContain('"codes"');
          if (seat === watcher) expect(told.mine).toBeNull();
          if (state.phase === "write") expect(told.mine?.write?.clean ?? false).toBe(state.r.clean === seat.playerId);
          // The words a seat may see are its own, or in the hand-picked round those of the player it gives to.
          const own = new Set([...(told.mine?.write?.offer ?? []), ...(told.mine?.give?.offer ?? [])].map((o) => o.w));
          const pasted = Object.values(state.r.plays).map((p) => p.text).join(" ");
          for (const offer of Object.values(state.r.offers)) for (const { w } of offer) if (!own.has(w) && !pasted.includes(w)) expect(text, `${state.phase}: ${w}`).not.toContain(`"${w}"`);
        }
      }
      await timeUp();
      // Someone watching moves nothing on; a player's page does.
      expect((await advance(app, watcher))!.state.step).toBe(state.step);
      await advance(app, seats[steps % seats.length]);
      expect((await stored()).state.step).toBe(state.step + 1);
    }
    expect([...phases].sort()).toEqual(["board", "give", "guess", "review", "write"]);
    const end = await view(watcher);
    expect(end).toMatchObject({ phase: "end", left: null });
    // A sentence the server wrote pays nothing, and nobody guessed: everyone ends on nothing, and nothing is featured.
    expect(end.players.every((p) => p.score === 0)).toBe(true);
    expect(end.end!.featured).toEqual([]);
    const kept = await admin.query("select game, place, players from private.live_result where user_id = $1", [ann]);
    const place = 1 + end.players.filter((p) => p.score > end.players.find((me) => me.id === seats[1].playerId)!.score).length;
    expect(kept.rows).toEqual([{ game: "planted", place, players: LIVE_SEATS }]);
    const moves = await admin.query<{ move: { do: string } }>("select move from private.live_move where match_id = $1 order by id", [(await stored()).id]);
    expect(moves.rows[0].move).toMatchObject({ do: "start", settings: DEFAULT_SETTINGS });
    expect(moves.rows.slice(1).every((r) => r.move.do === "close")).toBe(true);
    // Play again starts a new one in the same room.
    const first = (await stored()).state.used!;
    expect(first).toHaveLength((LIVE_SEATS / 2) * 3);
    await start(app, host);
    expect(await view(host)).toMatchObject({ phase: "write", round: 0 });
    // The room's next match starts with clippings it hasn't read (docs/milestones/M36-36c-more-clippings.md, 4).
    const next = await stored();
    expect(next.state.used!.filter((i) => first.includes(i))).toEqual([]);
    const begun = await admin.query<{ move: { fresh: number[]; seen: number[] } }>("select move from private.live_move where match_id = $1 order by id limit 1", [next.id]);
    expect(begun.rows[0].move.seen).toEqual([...first].sort((a, b) => a - b));
    expect(begun.rows[0].move.fresh.some((i) => first.includes(i))).toBe(false);
  });

  // docs/milestones/M33-33d-live-games-admin.md, Acceptance criteria.
  it("tells its clippings from the database, and keeps one an admin takes out while it is played", async () => {
    seats.push(await join("Cy"));
    await start(app, host);
    const { r } = (await stored()).state;
    const id = r.passages[r.groups.findIndex((g) => g.includes(host.playerId))];
    const { rows } = await admin.query<{ head: string }>("select head from private.planted_clipping where id = $1", [id]);
    await admin.query("update private.planted_clipping set retired_at = now() where id = $1", [id]);
    try {
      expect((await view(host)).mine!.write!.clipping.head).toBe(rows[0].head);
      await admin.query("update private.live_match set ended_at = now() where room_id = $1", [host.roomId]);
      await start(app, host);
      expect((await stored()).state.used).not.toContain(id);
      expect((await stored()).state.passages).not.toContain(id);
    } finally {
      await admin.query("update private.planted_clipping set retired_at = null where id = $1", [id]);
    }
    // The app reads them and changes none.
    await expect(app.query("update private.planted_clipping set head = 'x'")).rejects.toMatchObject({ code: "42501" });
  });

  it("a step a player acts in is closed the grace after the clock they see; a review runs its own time", async () => {
    seats.push(await join("Cy"));
    await start(app, host);
    const row = await admin.query<{ left: number }>("select (extract(epoch from deadline - clock_timestamp()) * 1000)::int as left from private.live_match where room_id = $1 and ended_at is null", [host.roomId]);
    expect(row.rows[0].left - (await view(host)).left!).toBeGreaterThan(PLANTED_GRACE_MS - 500);
    await timeUp();
    await advance(app, host);
    await timeUp();
    await advance(app, host);
    const review = await view(host);
    expect(review.phase).toBe("review");
    expect(review.review!.beats.at(-1)).toEqual({ k: "tally" });
    expect(review.left).toBeGreaterThan(6000);
    // Everyone is "in" during a review, and it still doesn't close early.
    await advance(app, seats[1]);
    expect((await stored()).state.step).toBe(review.step);
  });
});
