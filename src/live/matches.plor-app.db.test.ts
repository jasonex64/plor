// The Favorites match as plor_app really plays it (docs/milestones/M33-33c-match.md): deadlines, who is waited for, seats,
// and eight players at the same moment. Locally the routes connect as postgres (ROADMAP), so this file's pool switches each
// connection to plor_app. The rules are src/live/favorites/'s tests'. The rooms made here are removed at the end.
import { randomBytes, randomUUID } from "node:crypto";
import { Pool } from "pg";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { FAVORITES_GRACE_MS, FAVORITES_STEP_MS, FAVORITES_TIMER, LIVE_SEATS } from "@/config/tunables";
import { hashKey } from "@/lib/auth-limits";
import { close, move, startMatch, type Match } from "./favorites/match";
import { DEFAULT_SETTINGS, type MatchView, type Move, type Settings } from "./favorites/state";
import { advance, matchFor as anyMatchFor, playMove, setSettings, start, toLobby } from "./matches";
import { liveRecord } from "./results";
import { joinRoom, leave, makeRoom, removePlayer, requireSeat, roomFor, type Seat, type Visitor } from "./rooms";
import { localStack } from "../../scripts/slot.ts";

const admin = new Pool({ connectionString: localStack().adminDatabaseUrl, max: 2 });
const app = new Pool({ connectionString: localStack().adminDatabaseUrl, max: 10, options: "-c role=plor_app" });
const made: string[] = [];
const users: string[] = [];
const began = new Date();
afterAll(async () => {
  // What these matches' players wrote, kept though the rooms go.
  await admin.query("delete from private.live_suggestion where last_at >= $1", [began]);
  await admin.query("delete from private.live_room where code = any($1)", [made]);
  await admin.query("delete from auth.users where id = any($1)", [users]);
  await admin.end();
  await app.end();
});

const visitor = (): Visitor => ({ hash: hashKey(randomBytes(20).toString("base64url")), userId: null });
const refused = (code: string) => expect.objectContaining({ code });
const quiet = (seat: Seat, seconds = 31) => admin.query("update private.live_player set seen_at = now() - make_interval(secs => $2) where id = $1", [seat.playerId, seconds]);
const colourOf = async (seat: Seat) => (await roomFor(app, seat, { url: "", publishableKey: "" })).players.find((p) => p.id === seat.playerId)?.colour;
// Every room here is Biggest Fan's, so every match is.
const matchFor = (...args: Parameters<typeof anyMatchFor>) => anyMatchFor(...args) as Promise<MatchView | null>;
const WRITE: Move = { do: "write", categories: ["a", "b", "c"] };

let code = "";
let host: Seat;
let friends: { seat: Seat; visitor: Visitor }[];
const join = async (name: string, who = visitor()) => ({ visitor: who, seat: await joinRoom(app, who, code, name) });
const everyone = () => [host, ...friends.map((f) => f.seat)];

type Stored = { id: string; seed: string; state: Match; ended: boolean };
const stored = async (): Promise<Stored> =>
  (await admin.query<Stored>("select id, seed, state, ended_at is not null as ended from private.live_match where room_id = $1 order by id desc limit 1", [host.roomId])).rows[0];
const moves = async (id: string) => (await admin.query<{ player: number | null; move: Record<string, unknown> }>("select player_id::int as player, move from private.live_move where match_id = $1 order by id", [id])).rows;
const timeUp = () => admin.query("update private.live_match set deadline = now() - interval '1 second' where room_id = $1 and ended_at is null", [host.roomId]);
// Runs the clock out until the match is in a phase.
async function until(phase: string) {
  while ((await stored()).state.phase !== phase) {
    await timeUp();
    await advance(app, host);
  }
  return (await stored()).state;
}

// A room with its host and three friends.
beforeEach(async () => {
  const hostVisitor = visitor();
  code = await makeRoom(app, hostVisitor, "Host", "favorites");
  made.push(code);
  host = await requireSeat(app, hostVisitor.hash, code);
  friends = [];
  for (const name of ["Ann", "Bo", "Cy"]) friends.push(await join(name));
});

describe("starting", () => {
  it("is on the plor_app role, so what follows is what the app may do", async () => {
    expect((await app.query("select current_user as who")).rows[0].who).toBe("plor_app");
  });

  it("deals in everyone seated, and is the host's alone, once", async () => {
    expect(await matchFor(app, host)).toBeNull();
    await expect(start(app, friends[0].seat)).rejects.toEqual(refused("not_host"));
    await start(app, host);
    const match = (await matchFor(app, host))!;
    expect(match).toMatchObject({ step: 1, phase: "write" });
    expect(match.players.map((p) => p.name)).toEqual(["Host", "Ann", "Bo", "Cy"]);
    expect(match.left).toBeGreaterThan(FAVORITES_STEP_MS.write - 5000);
    expect(match.left).toBeLessThanOrEqual(FAVORITES_STEP_MS.write);
    await expect(start(app, host)).rejects.toEqual(refused("match_running"));
    await expect(toLobby(app, friends[0].seat)).rejects.toEqual(refused("not_host"));
  });

  it("starts one match when Start is pressed twice at once", async () => {
    const results = await Promise.allSettled([start(app, host), start(app, host)]);
    expect(results.map((r) => r.status).sort()).toEqual(["fulfilled", "rejected"]);
  });

  it("leaves out those gone 30 seconds, who then watch, and needs three who are here", async () => {
    await quiet(friends[0].seat);
    await quiet(friends[1].seat);
    await expect(start(app, host)).rejects.toEqual(refused("too_few_players"));
    expect(await colourOf(friends[0].seat)).not.toBeNull();
    await quiet(friends[1].seat, 5);
    await start(app, host);
    expect((await matchFor(app, host))!.players.map((p) => p.name)).toEqual(["Host", "Bo", "Cy"]);
    expect(await colourOf(friends[0].seat)).toBeNull();
    expect((await matchFor(app, friends[0].seat))!.mine).toBeNull();
  });
});

describe("the host's settings", () => {
  const settingsOf = async (seat: Seat) => (await roomFor(app, seat, { url: "", publishableKey: "" })).settings;
  const FAST: Settings = { timer: "fast", double: "off", round2: "odd", final: "off", categories: "plor" };

  it("are the defaults until the host, and only the host, changes them, and everyone sees them", async () => {
    expect(await settingsOf(friends[0].seat)).toEqual(DEFAULT_SETTINGS);
    await expect(setSettings(app, friends[0].seat, FAST)).rejects.toEqual(refused("not_host"));
    await setSettings(app, host, FAST);
    expect(await settingsOf(friends[0].seat)).toEqual(FAST);
  });

  it("are what the next match is played by; one being played keeps its own", async () => {
    await setSettings(app, host, FAST);
    await start(app, host);
    await setSettings(app, host, DEFAULT_SETTINGS);
    const match = (await matchFor(app, host))!;
    expect(match).toMatchObject({ phase: "pick", settings: FAST });
    expect(match.left).toBeLessThanOrEqual(FAVORITES_STEP_MS.pick * FAVORITES_TIMER.fast);
    expect(await until("end")).toMatchObject({ objective: "odd" });
    await start(app, host);
    expect(await matchFor(app, host)).toMatchObject({ phase: "write", settings: DEFAULT_SETTINGS });
  });
});

describe("a move", () => {
  it("counts from everyone at the same moment, and the last one closes the step", async () => {
    await start(app, host);
    await Promise.all(everyone().map((seat) => playMove(app, seat, 1, WRITE)));
    const { id, state } = await stored();
    expect(state).toMatchObject({ step: 2, phase: "pick" });
    expect((await moves(id)).map((m) => m.move.do)).toEqual(["start", "write", "write", "write", "write", "close"]);
  });

  it("changes nothing a second time, for a closed step, or from someone watching", async () => {
    await start(app, host);
    const watcher = await join("Late");
    await Promise.all([playMove(app, host, 1, WRITE), playMove(app, host, 1, WRITE)]);
    await playMove(app, watcher.seat, 1, WRITE);
    const { id } = await stored();
    expect((await moves(id)).map((m) => m.player)).toEqual([null, host.playerId]);
    await until("pick");
    const before = await stored();
    await playMove(app, friends[0].seat, 1, WRITE);
    expect((await stored()).state).toEqual(before.state);
  });

  it("too late, as the host plays again, leaves both answered", async () => {
    await start(app, host);
    for (let n = 0; n < 10; n++) {
      await until("end");
      const { step } = (await stored()).state;
      const [, ...late] = await Promise.all([start(app, host), ...Array.from({ length: 4 }, () => playMove(app, host, step, WRITE))]);
      // Never told that there is no match.
      for (const row of late) expect(await matchFor(app, host, row)).not.toBeNull();
      expect((await stored()).state.phase).toBe("write");
    }
  });

  it("is taken in the grace after the shown clock ends, and not after", async () => {
    await start(app, host);
    const left = (ms: number) => admin.query("update private.live_match set deadline = clock_timestamp() + make_interval(secs => $2::float8 / 1000) where room_id = $1", [host.roomId, ms]);
    await left(FAVORITES_GRACE_MS - 100);
    expect((await matchFor(app, host))!.left).toBe(0);
    await playMove(app, host, 1, WRITE);
    expect((await stored()).state.moves[host.playerId]).toEqual([WRITE]);
    await timeUp();
    await playMove(app, friends[0].seat, 1, WRITE);
    const { state } = await stored();
    expect(state).toMatchObject({ step: 2, moves: {} });
    expect(state.players.map((p) => p.written)).toEqual([["a", "b", "c"], ["", "", ""], ["", "", ""], ["", "", ""]]);
  });
});

// docs/milestones/M33-33d-live-games-admin.md, Acceptance criteria.
describe("the categories players write", () => {
  it("are counted once, as the picks close, without who wrote them, and outlive the room", async () => {
    const mine = `Zz ${randomBytes(6).toString("hex")}`;
    const kept = async () => (await admin.query("select text, written, picked, decided_at from private.live_suggestion where key = lower($1)", [mine])).rows;
    try {
      await start(app, host);
      await playMove(app, host, 1, { do: "write", categories: [mine, "", "pizza TOPPINGS"] });
      await playMove(app, friends[0].seat, 1, { do: "write", categories: [mine.toUpperCase(), "", ""] });
      await timeUp();
      await advance(app, host);
      expect((await stored()).state.phase).toBe("pick");
      expect(await kept()).toEqual([]);
      // One player picks it; the server picks for the others, which counts for nothing.
      const { step, players } = (await stored()).state;
      const offered = [host, ...friends.map((f) => f.seat)].flatMap((seat) => players.find((p) => p.id === seat.playerId)!.offers.flatMap((o, n) => o.flatMap((c, which) => (c.text.toLowerCase() === mine.toLowerCase() ? [{ seat, n, which: which as 0 | 1 }] : []))))[0];
      await playMove(app, offered.seat, step, { do: "pick", n: offered.n, which: offered.which });
      await timeUp();
      await advance(app, host);
      expect((await stored()).state.phase).toBe("answer");
      const row = { text: expect.stringMatching(new RegExp(mine, "i")), written: 2, picked: 1, decided_at: null };
      expect(await kept()).toEqual([row]);
      await timeUp();
      await advance(app, host);
      await admin.query("delete from private.live_room where id = $1", [host.roomId]);
      expect(await kept()).toEqual([row]);
      // One of the game's own is no suggestion, whatever its case.
      expect((await admin.query("select from private.live_suggestion where key in ('pizza toppings', '')")).rowCount).toBe(0);
      await expect(app.query("select from private.live_suggestion")).rejects.toMatchObject({ code: "42501" });
    } finally {
      await admin.query("delete from private.live_suggestion where key = lower($1)", [mine]);
    }
  });
});

describe("a step's end", () => {
  it("closes once when everyone asks at its deadline together, and the next step's time starts then", async () => {
    await start(app, host);
    for (const name of ["Di", "Ed", "Flo", "Gus"]) await join(name);
    await toLobby(app, host);
    await start(app, host);
    const seats = (await matchFor(app, host))!.players.map((p) => ({ ...host, playerId: p.id }));
    expect(seats).toHaveLength(LIVE_SEATS);
    await timeUp();
    await Promise.all(seats.map((seat) => advance(app, seat)));
    const { id, state } = await stored();
    expect(state.step).toBe(2);
    expect((await moves(id)).filter((m) => m.move.do === "close")).toHaveLength(1);
    expect((await matchFor(app, host))!.left).toBeGreaterThan(FAVORITES_STEP_MS.pick - 5000);
  });

  it("isn't brought on by someone watching", async () => {
    await start(app, host);
    const watcher = await join("Late");
    await timeUp();
    await advance(app, watcher.seat);
    expect((await stored()).state.step).toBe(1);
    await advance(app, friends[2].seat);
    expect((await stored()).state.step).toBe(2);
  });

  it("doesn't wait for a player who is gone, but one player here alone has the whole clock", async () => {
    await start(app, host);
    await quiet(friends[2].seat);
    for (const seat of everyone().slice(0, 3)) await playMove(app, seat, 1, WRITE);
    expect((await stored()).state.step).toBe(2);
    await until("deal");
    for (const { seat } of friends) await quiet(seat);
    const { step } = (await stored()).state;
    await playMove(app, host, step, { do: "next" });
    await advance(app, host);
    expect((await stored()).state.step).toBe(step);
  });

  it("is a turn's end in a trick: a card out of turn changes nothing, and a gone player's turn is over at the next ask", async () => {
    await start(app, host);
    const lay = async (seat: Seat) => {
      const { step, players } = (await stored()).state;
      await playMove(app, seat, step, { do: "play", cards: [players.find((p) => p.id === seat.playerId)!.hand[0].id], double: false });
    };
    const { starts } = await until("trick");
    const [now, next, third] = [0, 1, 2].map((i) => everyone()[(starts + i) % 4]);
    await lay(next);
    expect((await stored()).state).toMatchObject({ laid: [], moves: {} });
    await quiet(next);
    await lay(now);
    expect((await matchFor(app, third))!.laying).toMatchObject({ turn: next.playerId, laid: [{ player: now.playerId }] });
    await advance(app, third);
    expect((await matchFor(app, third))!.laying).toMatchObject({ turn: third.playerId, laid: [{ player: now.playerId }, { player: next.playerId }] });
  });

  it("comes at the next ask once the only player missing has left or been removed", async () => {
    await start(app, host);
    for (const seat of everyone().slice(0, 3)) await playMove(app, seat, 1, WRITE);
    expect((await stored()).state.step).toBe(1);
    await removePlayer(app, host, friends[2].seat.playerId);
    await advance(app, host);
    expect((await stored()).state.step).toBe(2);
    const { players } = (await matchFor(app, host))!;
    expect(players[3]).toMatchObject({ name: "Cy", away: true, colour: 3 });
  });
});

describe("seats", () => {
  it("someone new watches a match of four, and a player who left comes back to their colour, hand and score", async () => {
    await start(app, host);
    await until("trick");
    const before = await matchFor(app, friends[0].seat);
    const colour = await colourOf(friends[0].seat);
    await leave(app, friends[0].seat);
    const late = await join("Late");
    expect(await colourOf(late.seat)).toBeNull();
    const back = await join("Ann", friends[0].visitor);
    expect(back.seat).toEqual(friends[0].seat);
    expect(await colourOf(back.seat)).toBe(colour);
    expect((await matchFor(app, back.seat))!.mine).toEqual(before!.mine);
  });

  it("a player gone over 30 seconds comes back to their hand, and to their score", async () => {
    await start(app, host);
    await until("trick");
    const [ann] = friends;
    await quiet(ann.seat, 600);
    await until("swap");
    await admin.query("update private.live_match set state = jsonb_set(state, '{players,1,score}', '7') where room_id = $1", [host.roomId]);
    const { players } = (await stored()).state;
    const held = players.find((p) => p.id === ann.seat.playerId)!;
    await join("Ann", ann.visitor);
    const back = (await matchFor(app, ann.seat))!;
    expect(back.players.find((p) => p.id === ann.seat.playerId)).toMatchObject({ score: 7, away: false, colour: 1 });
    expect(back.mine!.hand.map((c) => c.id)).toEqual(held.hand.map((c) => c.id));
  });

  it("no seat is lost or shared when people join, leave, start and move at once", async () => {
    for (let n = 0; n < 5; n++) {
      const newcomers = [visitor(), visitor()];
      const [gone] = friends;
      await Promise.all([start(app, host), leave(app, gone.seat), ...newcomers.map((who, i) => join(`New${i}`, who)), playMove(app, host, 1, WRITE), advance(app, friends[1].seat)]);
      const { state } = await stored();
      const { rows } = await admin.query<{ id: number; colour: number }>("select id::int as id, colour from private.live_player where room_id = $1 and gone is null and colour is not null", [host.roomId]);
      expect(new Set(rows.map((r) => r.colour)).size).toBe(rows.length);
      // Everyone seated is in the match; the one who left may be, if the start came first.
      expect(state.players.map((p) => p.id).filter((id) => id !== gone.seat.playerId).sort()).toEqual(rows.map((r) => r.id).filter((id) => id !== gone.seat.playerId).sort());
      await toLobby(app, host);
      await join("Ann", gone.visitor);
    }
  });

  it("a match all of whose players have left is over, and those watching get the seats and a host", async () => {
    await start(app, host);
    const late = await join("Late");
    const later = await join("Later");
    for (const seat of everyone().slice(0, 3)) await leave(app, seat);
    // One is only quiet: the match waits for them.
    await quiet(friends[2].seat, 600);
    expect(await advance(app, late.seat)).not.toBeNull();
    await leave(app, friends[2].seat);
    expect(await advance(app, late.seat)).toBeNull();
    expect((await stored()).ended).toBe(true);
    const room = await roomFor(app, late.seat, { url: "", publishableKey: "" });
    expect(room.hostId).toBe(late.seat.playerId);
    expect([await colourOf(late.seat), await colourOf(later.seat)]).toEqual([0, 1]);
  });

  it("after the match those watching take the free seats, on Play again as in the lobby", async () => {
    await start(app, host);
    const late = await join("Late");
    await until("end");
    expect((await matchFor(app, host))!).toMatchObject({ phase: "end", left: null });
    await quiet(friends[1].seat);
    await start(app, host);
    expect((await matchFor(app, host))!.players.map((p) => p.name)).toEqual(["Host", "Ann", "Cy", "Late"]);
    const later = await join("Later");
    await toLobby(app, host);
    expect(await matchFor(app, host)).toBeNull();
    expect((await stored()).ended).toBe(true);
    expect(await colourOf(late.seat)).not.toBeNull();
    expect(await colourOf(later.seat)).not.toBeNull();
  });

  it("in a full lobby someone new gets the seat of whoever has been gone longest, and none if all are here", async () => {
    for (const name of ["Di", "Ed", "Flo", "Gus"]) friends.push(await join(name));
    const watcher = await join("Late");
    expect(await colourOf(watcher.seat)).toBeNull();
    await quiet(friends[1].seat, 40);
    await quiet(friends[2].seat, 50);
    const colour = await colourOf(friends[2].seat);
    const next = await join("Next");
    expect(await colourOf(next.seat)).toBe(colour);
    expect(await colourOf(friends[2].seat)).toBeNull();
    expect(await colourOf(friends[1].seat)).not.toBeNull();
    // Someone who holds a seat and joins again takes nobody's.
    await join("Ann", friends[0].visitor);
    expect(await colourOf(friends[1].seat)).not.toBeNull();
  });
});

describe("a match's result", () => {
  // Accounts for Ann and Bo, whose seats are guests' until then.
  const accounts = async () => {
    const ids = [randomUUID(), randomUUID()];
    users.push(...ids);
    for (const [i, id] of ids.entries()) {
      await admin.query("insert into auth.users (id, email) values ($1, $2)", [id, `${id}@example.test`]);
      await admin.query("update private.live_player set user_id = $2 where id = $1", [friends[i].seat.playerId, id]);
    }
    return ids;
  };
  const scores = (all: number[]) =>
    admin.query("update private.live_match set state = jsonb_set(state, '{players}', (select jsonb_agg(p.v || jsonb_build_object('score', ($2::int[])[p.n]) order by p.n) from jsonb_array_elements(state->'players') with ordinality as p (v, n))) where room_id = $1 and ended_at is null", [host.roomId, all]);
  it("is kept once for each account still there, by place, first shared by a tie", async () => {
    const [ann, bo] = await accounts();
    await setSettings(app, host, { ...DEFAULT_SETTINGS, final: "off" });
    await start(app, host);
    while ((await stored()).state.phase !== "end") {
      await scores([1, 90, 90, 95]);
      await leave(app, friends[2].seat);
      await timeUp();
      await advance(app, host);
    }
    await advance(app, host);
    const { rows } = await admin.query("select user_id, game, place, players from private.live_result where user_id = any($1) order by place", [[ann, bo]]);
    expect(rows).toHaveLength(2);
    // Cy, who left, was first: Ann and Bo are second, and neither has won.
    expect(rows.map((r) => [r.game, r.place, r.players])).toEqual([["favorites", 2, 4], ["favorites", 2, 4]]);
    expect(await liveRecord(app, ann)).toEqual({ played: 1, won: 0 });
  });

  it("isn't kept for a match the host ended early", async () => {
    const [ann] = await accounts();
    await start(app, host);
    await until("trick");
    await toLobby(app, host);
    expect(await liveRecord(app, ann)).toEqual({ played: 0, won: 0 });
  });
});

describe("the record", () => {
  it("plays a whole match again from its seed and moves, to the state stored, telling no seat the seed or an unflipped rank", async () => {
    await start(app, host);
    const watcher = await join("Late");
    while ((await stored()).state.phase !== "end") {
      const { seed, state } = await stored();
      const flipped = (state.shown ?? []).flatMap((s) => s.cards).length;
      for (const seat of [...everyone(), watcher.seat]) {
        const told = JSON.stringify(await matchFor(app, seat));
        expect(told).not.toContain(seed);
        expect(told.split('"rank"')).toHaveLength(flipped + 1);
      }
      // Two of the four move; the clock runs out on the others.
      for (const seat of everyone().slice(0, 2)) {
        const hand = state.players.find((p) => p.id === seat.playerId)!.hand.map((c) => c.id);
        const made: Partial<Record<typeof state.phase, Move>> = {
          write: { do: "write", categories: [`x${seat.playerId}`, "", "y"] },
          pick: { do: "pick", n: 2, which: 1 },
          answer: { do: "answer", lists: [0, 1, 2].map(() => ["1", "2", "3", "4", "5", "6"]) },
          trick: { do: "play", cards: hand.slice(0, state.objective === "pairs" ? 2 : 1), double: false },
          swap: { do: "swap", cards: hand.slice(0, 2) },
          stack: { do: "stack", cards: hand.slice(0, 3) },
        };
        await playMove(app, seat, state.step, made[state.phase] ?? { do: "next" });
      }
      await timeUp();
      await advance(app, host);
    }
    const { id, seed, state } = await stored();
    const [first, ...rest] = await moves(id);
    const begun = first.move as { do: "start"; players: number[]; fresh: string[]; seen: string[]; settings: Settings };
    const again = rest.reduce((m, { player, move: made }) => (player === null ? close(seed, m) : move(m, player, made as Move)!), startMatch(seed, begun.players, begun.fresh, begun.seen, begun.settings));
    expect(again).toEqual(state);
  });

  it("doesn't offer a room the same database category twice while others are left", async () => {
    await start(app, host);
    await until("pick");
    const first = (await stored()).state.offered;
    await toLobby(app, host);
    await start(app, host);
    await until("pick");
    const second = (await stored()).state.offered;
    expect(second).toHaveLength(first.length);
    expect(second.filter((c) => first.includes(c))).toEqual([]);
  });

  it("ends a match kept in an older shape, back in the lobby", async () => {
    await start(app, host);
    await admin.query("update private.live_match set state = jsonb_set(state, '{version}', '0') where room_id = $1", [host.roomId]);
    expect(await matchFor(app, host)).toBeNull();
    expect((await stored()).ended).toBe(true);
    await start(app, host);
    expect(await matchFor(app, host)).not.toBeNull();
  });
});
