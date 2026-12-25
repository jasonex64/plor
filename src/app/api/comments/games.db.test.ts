// Comments across the daily games against the local stack (`npm run test:db`; docs/milestones/M29-declutter.md): a day has one
// thread for the friends and one for each group, whichever games its writers played; each comment says which games its
// author has finished that day; finishing any one game opens posting and reacting. Offbeat is finished through its
// routes; Fragments is written directly with the round rules switched off, finished by a round 7 that opened an hour
// ago. A is the viewer and friends with B, C, X and Y; D is no one's friend; Club holds A and B. B finished both games,
// C only Offbeat, X only Fragments, A neither at first. Y finished both and is blocked by A, with the friendship left in
// place so only the block can hide Y.
import { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { POST as createGroup } from "@/app/api/groups/create/route";
import { GET as groupDetail } from "@/app/api/groups/detail/route";
import { POST as joinGroup } from "@/app/api/groups/join/route";
import { POST as createProfile } from "@/app/api/profile/route";
import { POST as reactRoute } from "@/app/api/reactions/route";
import { getPool } from "@/lib/db";
import { GAME_ID, SUBSTRINGS_ID } from "@/platform/game";
import { signIn, useLocalStack, useSession } from "@/test/local-stack";
import { finishTodaysRun } from "@/test/clock-routes";
import { ensurePuzzle, removeFixtures } from "@/test/puzzles";
import { apiRequest } from "@/test/request-scope";
import { POST as deleteRoute } from "./delete/route";
import { POST as reportRoute } from "./report/route";
import { GET as threadRoute, POST as postRoute } from "./route";
import { localStack } from "../../../../scripts/slot.ts";

vi.mock("next/headers", () => import("@/test/request-scope").then((m) => m.nextHeaders));
vi.mock("next/server", () => import("@/test/request-scope").then((m) => m.nextServer()));

const RUN = Date.now().toString(36);
const player = (tag: string) => ({ email: `${RUN}-${tag}@example.test`, username: `${tag}${RUN}`, userId: "", session: new Map<string, string>() });
const [A, B, C, D, X, Y] = ["fa", "fb", "fc", "fd", "fx", "fy"].map(player);
const admin = new Pool({ connectionString: localStack().adminDatabaseUrl, max: 1 });
let today = "";
let yesterday = "";
let club = "";
const commentOf: Record<string, string> = {};

async function call(route: (r: Request) => Promise<Response>, path: string, method: "GET" | "POST", body?: unknown) {
  const response = await route(apiRequest(path, { method, body }));
  return { status: response.status, body: await response.json() };
}
const thread = async (query = "") => (await call(threadRoute, `/api/comments${query}`, "GET")).body.thread;
const bodies = async (query = "") => (await thread(query)).comments.map((c: { body: string }) => c.body);
const post = (body: string, group?: string, date = today) => call(postRoute, "/api/comments", "POST", { date, body, group });
const react = (comment: string, emoji: string) => call(reactRoute, "/api/reactions", "POST", { date: today, comment, emoji });
const played = async (body: string, query = "") => (await thread(query)).comments.find((c: { body: string }) => c.body === body).played;
const befriend = (x: { userId: string }, y: { userId: string }) =>
  getPool().query("insert into private.friendship (user_a, user_b) values (least($1::uuid, $2::uuid), greatest($1::uuid, $2::uuid))", [x.userId, y.userId]);

async function finishOffbeat() {
  expect((await finishTodaysRun()).body.run.status).toBe("over");
}
async function finishFragments(p: { userId: string }, date = today) {
  const client = await admin.connect();
  try {
    await client.query("begin");
    await client.query("set local session_replication_role = replica");
    await client.query("insert into private.run (user_id, game_id, puzzle_date) values ($1, $2, $3::date)", [p.userId, SUBSTRINGS_ID, date]);
    await client.query("insert into private.question_open (user_id, game_id, puzzle_date, question_idx, opened_at) values ($1, $2, $3::date, 6, now() - interval '1 hour')", [
      p.userId,
      SUBSTRINGS_ID,
      date,
    ]);
    await client.query("commit");
  } finally {
    client.release();
  }
}

beforeAll(async () => {
  useLocalStack();
  const db = getPool();
  const { rows } = await db.query<{ today: string; yesterday: string }>("select private.today()::text as today, (private.today() - 1)::text as yesterday");
  ({ today, yesterday } = rows[0]);
  await ensurePuzzle(today);
  // These days must be this test's own: an existing Fragments day fails the insert.
  for (const date of [today, yesterday]) {
    await db.query("insert into private.puzzle (game_id, puzzle_date, content) values ($1, $2::date, $3)", [
      SUBSTRINGS_ID,
      date,
      { format: 1, game_id: SUBSTRINGS_ID, date, rounds: ["qk", "qm", "qnp", "qrs", "qtv", "qwx", "qyz"], bonus_letter: "j" },
    ]);
  }
});

afterAll(async () => {
  const db = getPool();
  await db.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await db.query("delete from private.puzzle where game_id = $1 and puzzle_date = any($2::date[])", [SUBSTRINGS_ID, [today, yesterday]]);
  await removeFixtures();
  await db.end();
  await admin.end();
});

describe("comments and reactions across the games", () => {
  // Signing in polls the local inbox with expect.poll, which only runs inside a test.
  it("signs in six players, makes Club for A and B, and has each finish their games", async () => {
    for (const p of [A, B, C, D, X, Y]) {
      p.session = (await signIn(p.email)).session;
      expect((await call(createProfile, "/api/profile", "POST", { username: p.username })).status).toBe(201);
      p.userId = (await getPool().query<{ id: string }>("select id from auth.users where email = $1", [p.email])).rows[0].id;
    }
    for (const p of [B, C, X, Y]) await befriend(A, p);
    await getPool().query("insert into private.block (blocker, blocked) values ($1, $2)", [A.userId, Y.userId]);
    useSession(A.session);
    club = (await call(createGroup, "/api/groups/create", "POST", { name: "Club" })).body.group.id;
    const code = (await call(groupDetail, `/api/groups/detail?id=${club}`, "GET")).body.group.inviteCode;
    useSession(B.session);
    expect((await call(joinGroup, "/api/groups/join", "POST", { code })).status).toBe(200);
    // Offbeat for B, C, D, Y; Fragments for B, D, X, Y.
    // Not a loop: the linter reads useSession as a React hook.
    useSession(B.session);
    await finishOffbeat();
    useSession(C.session);
    await finishOffbeat();
    useSession(D.session);
    await finishOffbeat();
    useSession(Y.session);
    await finishOffbeat();
    for (const p of [B, D, X, Y]) await finishFragments(p);
  });

  it("puts every game's players in one thread, each comment with the games its author finished, in the app's order", async () => {
    const say = async (tag: string, group?: string) => {
      const made = await post(tag, group);
      expect(made.status).toBe(201);
      commentOf[tag] = made.body.comment.id;
      return made.body.comment;
    };
    useSession(B.session);
    expect((await say("from b")).played).toEqual([GAME_ID, SUBSTRINGS_ID]);
    await say("b in club", club);
    useSession(C.session);
    expect((await say("from c")).played).toEqual([GAME_ID]);
    useSession(X.session);
    expect((await say("from x")).played).toEqual([SUBSTRINGS_ID]);
    useSession(D.session);
    await say("from d");
    useSession(Y.session);
    await say("from y");
    // A has played nothing and reads all of it; Y is blocked and D a stranger, so neither shows.
    useSession(A.session);
    expect(await thread()).toMatchObject({ date: today, played: [], canPost: false });
    expect(await bodies()).toEqual(["from b", "from c", "from x"]);
    expect(await played("from b")).toEqual([GAME_ID, SUBSTRINGS_ID]);
    expect(await played("from c")).toEqual([GAME_ID]);
    expect(await played("from x")).toEqual([SUBSTRINGS_ID]);
    expect(await bodies(`?group=${club}`)).toEqual(["b in club"]);
    expect(await played("b in club", `?group=${club}`)).toEqual([GAME_ID, SUBSTRINGS_ID]);
    // Never a score: a comment's fields are these alone.
    expect(Object.keys((await thread()).comments[0]).sort()).toEqual(["body", "createdAt", "frame", "id", "name", "played", "reactions", "username"]);
  });

  it("shows a stranger only their own", async () => {
    useSession(D.session);
    expect(await bodies()).toEqual(["from d"]);
    expect(await call(threadRoute, `/api/comments?group=${club}`, "GET")).toEqual({ status: 404, body: { ok: false, error: "group_not_found" } });
  });

  it("refuses a post and a reaction until the player has finished a game, then takes both whichever game it was", async () => {
    const notFinished = { status: 409, body: { ok: false, error: "not_finished" } };
    useSession(A.session);
    expect(await post("too early")).toEqual(notFinished);
    expect(await react(commentOf["from c"], "👍")).toEqual(notFinished);
    // A finishes only Fragments, and C, whose comment A reacts to, finished only Offbeat.
    await finishFragments(A);
    expect(await thread()).toMatchObject({ played: [SUBSTRINGS_ID], canPost: true });
    expect((await react(commentOf["from c"], "👍")).status).toBe(200);
    expect((await react(commentOf["b in club"], "😂")).status).toBe(200);
    const shown = (await thread()).comments.find((c: { body: string }) => c.body === "from c");
    expect(shown.reactions).toEqual({ counts: [{ emoji: "👍", count: 1, names: [] }], mine: "👍" });
    expect((await post("from a")).body.comment.played).toEqual([SUBSTRINGS_ID]);
  });

  it("adds a game to comments already there once its author finishes it", async () => {
    await finishFragments(C);
    useSession(A.session);
    expect(await played("from c")).toEqual([GAME_ID, SUBSTRINGS_ID]);
  });

  it("takes no post on a past day, and shows it with that day's games, and a run still going counts for none", async () => {
    await getPool().query("insert into private.run (user_id, game_id, puzzle_date) values ($1, $2, $3::date)", [B.userId, SUBSTRINGS_ID, yesterday]);
    await getPool().query("insert into private.comment (user_id, game_id, puzzle_date, body) values ($1, $2, $3::date, 'yesterday')", [B.userId, SUBSTRINGS_ID, yesterday]);
    useSession(A.session);
    expect(await thread(`?date=${yesterday}`)).toMatchObject({ date: yesterday, canPost: false, comments: [{ body: "yesterday", played: [] }] });
    expect(await post("late", undefined, yesterday)).toEqual({ status: 409, body: { ok: false, error: "day_past" } });
  });

  it("deletes your own comment, and reports a friend's or a fellow member's, played or not", async () => {
    const notThere = { status: 404, body: { ok: false, error: "comment_not_found" } };
    useSession(C.session);
    // C isn't in Club.
    expect(await call(reportRoute, "/api/comments/report", "POST", { id: commentOf["b in club"] })).toEqual(notThere);
    useSession(A.session);
    expect(await call(reportRoute, "/api/comments/report", "POST", { id: commentOf["b in club"] })).toEqual({ status: 200, body: { ok: true } });
    expect(await bodies(`?group=${club}`)).toEqual([]);
    const mine = await post("delete me");
    useSession(B.session);
    expect(await call(deleteRoute, "/api/comments/delete", "POST", { id: mine.body.comment.id })).toEqual(notThere);
    useSession(A.session);
    expect(await call(deleteRoute, "/api/comments/delete", "POST", { id: mine.body.comment.id })).toEqual({ status: 200, body: { ok: true } });
    expect(await bodies()).toEqual(["from b", "from c", "from x", "from a"]);
  });

  it("deletes an account's reactions with it, though it has no run in the comment's game", async () => {
    await getPool().query("delete from auth.users where id = $1", [A.userId]);
    const { rows } = await getPool().query("select from private.reaction where user_id = $1", [A.userId]);
    expect(rows).toHaveLength(0);
  });
});
