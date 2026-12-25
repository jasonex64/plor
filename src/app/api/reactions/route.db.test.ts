// Reactions end to end against the local stack (run with `npm run test:db`): real players sign in with emailed codes,
// play today's puzzle, and react through the route, then read reactions from the comments thread
// (docs/milestones/M08-comments-and-reactions.md, 8b). A is the viewer; B is A's friend; C is no one's friend; D is
// B's friend but not A's. Reactions are on comments only (docs/milestones/M29-declutter.md).
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { POST as createProfile } from "@/app/api/profile/route";
import { REACTIONS } from "@/config/tunables";
import { GAME_ID } from "@/platform/game";
import { getPool } from "@/lib/db";
import { signIn, useLocalStack, useSession } from "@/test/local-stack";
import { finishTodaysRun, startTodaysRun } from "@/test/clock-routes";
import { ensurePuzzle, removeFixtures } from "@/test/puzzles";
import { apiRequest } from "@/test/request-scope";
import { POST as deleteRoute } from "../comments/delete/route";
import { GET as threadRoute, POST as postRoute } from "../comments/route";
import { POST as reactRoute } from "./route";

vi.mock("next/headers", () => import("@/test/request-scope").then((m) => m.nextHeaders));
vi.mock("next/server", () => import("@/test/request-scope").then((m) => m.nextServer()));

const RUN = Date.now().toString(36);
type Player = { username: string; userId: string; session: Map<string, string> };
const keys = ["a", "b", "c", "d"] as const;
const players = Object.fromEntries(keys.map((k) => [k, { username: `r${k}${RUN}`, userId: "", session: new Map() }])) as Record<
  (typeof keys)[number],
  Player
>;
let today = "";
let yesterday = "";
// Comment IDs by author.
const commentOf: Record<string, string> = {};

async function call(response: Promise<Response>) {
  const r = await response;
  return { status: r.status, body: await r.json() };
}
const react = (comment: unknown, emoji: unknown, date = today) =>
  call(reactRoute(apiRequest("/api/reactions", { method: "POST", body: { date, comment, emoji } })));
const thread = async (date?: string) =>
  (await call(threadRoute(apiRequest(date ? `/api/comments?date=${date}` : "/api/comments", { method: "GET" })))).body.thread;
const reactionsOnComment = async (id: string, date?: string) =>
  (await thread(date)).comments.find((c: { id: string }) => c.id === id).reactions;
const none = { counts: [], mine: null };

async function start() {
  expect((await startTodaysRun()).status).toBe(200);
}
async function finishRun() {
  expect((await finishTodaysRun()).body.run.status).toBe("over");
}
// As whoever is signed in now.
async function finishAndPost(key: (typeof keys)[number]) {
  await start();
  await finishRun();
  const r = await call(postRoute(apiRequest("/api/comments", { method: "POST", body: { date: today, body: `hello from ${key}` } })));
  expect(r.status).toBe(201);
  commentOf[key] = r.body.comment.id;
}
async function befriend(x: { userId: string }, y: { userId: string }) {
  await getPool().query("insert into private.friendship (user_a, user_b) values (least($1::uuid, $2::uuid), greatest($1::uuid, $2::uuid))", [
    x.userId,
    y.userId,
  ]);
}

beforeAll(async () => {
  useLocalStack();
  const { rows } = await getPool().query<{ today: string; yesterday: string }>(
    "select private.today()::text as today, (private.today() - 1)::text as yesterday",
  );
  ({ today, yesterday } = rows[0]);
  await ensurePuzzle(today);
  await ensurePuzzle(yesterday);
});

afterAll(async () => {
  // Deleting the auth users cascades to profiles, friendships, runs, comments and reactions; then the fixture puzzles go.
  await getPool().query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await removeFixtures();
  await getPool().end();
});

describe("reactions on comments", () => {
  // Signing in polls the local inbox with expect.poll, which only runs inside a test.
  it("signs in four players (A and B are friends, B and D are friends, C is no one's)", async () => {
    for (const key of keys) {
      const p = players[key];
      p.session = (await signIn(`${RUN}-${key}@example.test`)).session;
      expect((await call(createProfile(apiRequest("/api/profile", { method: "POST", body: { username: p.username } })))).status).toBe(201);
      const { rows } = await getPool().query<{ id: string }>("select id from auth.users where email = $1", [`${RUN}-${key}@example.test`]);
      p.userId = rows[0].id;
    }
    await befriend(players.a, players.b);
    await befriend(players.b, players.d);
  });

  it("lets B, C and D finish and comment", async () => {
    // Not a loop: the linter reads useSession as a React hook.
    useSession(players.b.session);
    await finishAndPost("b");
    useSession(players.c.session);
    await finishAndPost("c");
    useSession(players.d.session);
    await finishAndPost("d");
  });

  it("refuses A's reactions until A's run is over", async () => {
    useSession(players.a.session);
    const notFinished = { status: 409, body: { ok: false, error: "not_finished" } };
    expect(await react(commentOf.b, "👍")).toEqual(notFinished);
    await start();
    expect(await react(commentOf.b, "👍")).toEqual(notFinished);
  });

  it("sets, replaces and removes A's reaction on a comment: one per player", async () => {
    useSession(players.a.session);
    await finishRun();
    expect(await reactionsOnComment(commentOf.b)).toEqual(none);
    expect(await react(commentOf.b, "👍")).toEqual({ status: 200, body: { ok: true } });
    expect(await reactionsOnComment(commentOf.b)).toEqual({ counts: [{ emoji: "👍", count: 1, names: [] }], mine: "👍" });
    expect((await react(commentOf.b, "❤️")).status).toBe(200);
    expect(await reactionsOnComment(commentOf.b)).toEqual({ counts: [{ emoji: "❤️", count: 1, names: [] }], mine: "❤️" });
    expect((await react(commentOf.b, null)).status).toBe(200);
    expect(await reactionsOnComment(commentOf.b)).toEqual(none);
    // Removing what isn't there is not an error: tapping twice quickly ends where it started.
    expect((await react(commentOf.b, null)).status).toBe(200);
  });

  // 19b: a NUL character can't reach the database; 19e: nor can anything that is not an ID (22P02).
  it("refuses a comment whose ID is not an ID, a NUL character included, with 400 bad_request", async () => {
    useSession(players.a.session);
    for (const id of ["1\u00002", "x", undefined, { type: "run" }]) expect(await react(id, "👍")).toEqual({ status: 400, body: { ok: false, error: "bad_request" } });
  });

  // 19b: the same player's other tab stores a reaction between this tab's delete and its insert. The insert waits on the
  // unique index, then fails on it once the other commits: a message to try again, not a 500.
  it("answers 409 reaction_changed when another tab stored the player's reaction first", async () => {
    useSession(players.a.session);
    const pool = getPool();
    const other = await pool.connect();
    try {
      await other.query("begin");
      await other.query("insert into private.reaction (user_id, game_id, puzzle_date, comment_id, emoji) values ($1, $2, $3::date, $4, '👍')", [
        players.a.userId,
        GAME_ID,
        today,
        commentOf.b,
      ]);
      const second = react(commentOf.b, "❤️");
      await expect
        .poll(async () => (await pool.query<{ n: number }>("select count(*)::int as n from pg_stat_activity where wait_event_type = 'Lock' and query like '%private.reaction%'")).rows[0].n)
        .toBe(1);
      await other.query("commit");
      expect(await second).toEqual({ status: 409, body: { ok: false, error: "reaction_changed" } });
    } finally {
      other.release();
      await pool.query("delete from private.reaction where user_id = $1 and comment_id = $2", [players.a.userId, commentOf.b]);
    }
  });

  it(`accepts each of the ${REACTIONS.length} reactions (D3), so the tunable and the database agree, and nothing else`, async () => {
    useSession(players.a.session);
    for (const emoji of REACTIONS) {
      expect(await react(commentOf.b, emoji)).toEqual({ status: 200, body: { ok: true } });
    }
    const bad = { status: 400, body: { ok: false, error: "bad_request" } };
    expect(await react(commentOf.b, "👎")).toEqual(bad);
    expect(await react(commentOf.b, "❤")).toEqual(bad);
    expect(await react(commentOf.b, undefined)).toEqual(bad);
    expect(await react(commentOf.b, 1)).toEqual(bad);
    expect(await react(commentOf.b, "👍", "yesterday")).toEqual(bad);
  });

  it("shows reactions on a comment to its readers the same way, counted in the set's order", async () => {
    useSession(players.a.session);
    expect((await react(commentOf.b, "😮")).status).toBe(200);
    useSession(players.d.session);
    expect((await react(commentOf.b, "👍")).status).toBe(200);
    useSession(players.b.session);
    expect((await react(commentOf.b, "😮")).status).toBe(200);
    expect(await reactionsOnComment(commentOf.b)).toEqual({
      counts: [
        { emoji: "👍", count: 1, names: [players.d.username] },
        { emoji: "😮", count: 2, names: [players.a.username] },
      ],
      mine: "😮",
    });
    useSession(players.a.session);
    expect(await reactionsOnComment(commentOf.b)).toEqual({ counts: [{ emoji: "😮", count: 2, names: [players.b.username] }], mine: "😮" });
  });

  // M20 20j (docs/milestones/M20-design-rules-and-clean-up.md, answers 28 and 52): each reaction names the others who used
  // it, A to Z by the name the app shows (a display name, else the username), and only people the viewer can see; the
  // viewer's own is `mine`, not a name. A is "Zed" and D "Amy" here, so A to Z isn't the order they reacted in.
  it("names the others who used each reaction, A to Z by their shown name, and only those the viewer can see", async () => {
    const pool = getPool();
    const named = (player: Player, name: string | null) => pool.query("update private.profile set display_name = $2 where user_id = $1", [player.userId, name]);
    await named(players.a, "Zed");
    await named(players.d, "Amy");
    useSession(players.d.session);
    expect((await react(commentOf.b, "😮")).status).toBe(200);
    useSession(players.b.session);
    expect(await reactionsOnComment(commentOf.b)).toEqual({ counts: [{ emoji: "😮", count: 3, names: ["Amy", "Zed"] }], mine: "😮" });
    // A isn't D's friend: D's reaction is neither counted nor named for A.
    useSession(players.a.session);
    expect(await reactionsOnComment(commentOf.b)).toEqual({ counts: [{ emoji: "😮", count: 2, names: [players.b.username] }], mine: "😮" });
    await named(players.a, null);
    await named(players.d, null);
  });

  it("refuses comments A can't see: a non-friend's, and one that doesn't exist", async () => {
    useSession(players.a.session);
    expect(await react(commentOf.c, "👍")).toEqual({ status: 404, body: { ok: false, error: "comment_not_found" } });
    expect(await react("999999999999", "👍")).toEqual({ status: 404, body: { ok: false, error: "comment_not_found" } });
  });

  it("deletes a comment's reactions with it (D4)", async () => {
    useSession(players.b.session);
    expect((await call(deleteRoute(apiRequest("/api/comments/delete", { method: "POST", body: { id: commentOf.b } })))).status).toBe(200);
    const { rows } = await getPool().query("select from private.reaction where comment_id = $1", [commentOf.b]);
    expect(rows).toHaveLength(0);
  });

  // The human, 2026-12-25: "why can I not react to posts from a long time ago?" (DECISIONS.md, that day).
  it("takes a reaction on a past day's comment, however old, from a player who has finished a game today", async () => {
    const pool = getPool();
    const old = (await pool.query<{ d: string }>("select (private.today() - 38)::text as d")).rows[0].d;
    await ensurePuzzle(old);
    const ids: string[] = [];
    for (const day of [yesterday, old]) {
      await pool.query("insert into private.run (user_id, game_id, puzzle_date) values ($1, $2, $3::date) on conflict do nothing", [players.b.userId, GAME_ID, day]);
      const { rows } = await pool.query<{ id: string }>(
        "insert into private.comment (user_id, game_id, puzzle_date, body) values ($1, $2, $3::date, 'long ago from b') returning id::text",
        [players.b.userId, GAME_ID, day],
      );
      ids.push(rows[0].id);
    }
    useSession(players.a.session);
    for (const [i, day] of [yesterday, old].entries()) {
      expect((await thread(day)).canReact).toBe(true);
      expect(await react(ids[i], "👍", day)).toEqual({ status: 200, body: { ok: true } });
      expect((await react(ids[i], "😂", day)).status).toBe(200);
      expect(await reactionsOnComment(ids[i], day)).toEqual({ counts: [{ emoji: "😂", count: 1, names: [] }], mine: "😂" });
      expect((await react(ids[i], null, day)).status).toBe(200);
      expect(await reactionsOnComment(ids[i], day)).toEqual(none);
    }
    // The day named must be the comment's own.
    expect(await react(ids[1], "👍", yesterday)).toEqual({ status: 404, body: { ok: false, error: "comment_not_found" } });
    // C is no friend of B's, so an old comment is no more theirs to react to than today's.
    useSession(players.c.session);
    expect(await react(ids[1], "👍", old)).toEqual({ status: 404, body: { ok: false, error: "comment_not_found" } });
    const { rows: tomorrow } = await pool.query<{ d: string }>("select (private.today() + 1)::text as d");
    expect(await react(ids[1], "👍", tomorrow[0].d)).toEqual({ status: 400, body: { ok: false, error: "bad_request" } });
  });

  it("refuses a reaction on a past day from a player who has finished nothing today", async () => {
    const pool = getPool();
    const { rows } = await pool.query<{ id: string }>("select id::text from private.comment where user_id = $1 and puzzle_date = $2::date", [players.b.userId, yesterday]);
    await pool.query("delete from private.run where user_id = $1 and puzzle_date = $2::date", [players.d.userId, today]);
    useSession(players.d.session);
    expect((await thread(yesterday)).canReact).toBe(false);
    expect(await react(rows[0].id, "👍", yesterday)).toEqual({ status: 409, body: { ok: false, error: "not_finished" } });
  });
});
