// Tilt in the rest of the app, over HTTP against the local stack (`npm run test:db`; docs/milestones/M28-letter-values.md, 28d): its
// icon on Friends today and on comments, its leaderboards, a comment and a reaction from it, and its numbers on Me. V is the viewer; F
// and W are V's friends. Runs are written directly, as yesterday can't be played now and each day's guesses need times of
// their own. Points by the approved table: 1,000 with up to 5 misses, 50 less for each one after.
//   Yesterday  V won on the 8th guess: 900. F's winning guess came after midnight: 0. W never won: 0.
//   Today      F won on the 7th guess: 950. W has made one guess. V wins on the 1st, 1,000, halfway through this file.
import { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { GET as boardRoute } from "@/app/api/board/route";
import { POST as reportRoute } from "@/app/api/comments/report/route";
import { GET as threadRoute, POST as postRoute } from "@/app/api/comments/route";
import { GET as feedRoute } from "@/app/api/feed/items/route";
import { GET as weekRoute } from "@/app/api/leaderboard/route";
import { GET as todayRoute } from "@/app/api/leaderboard/today/route";
import { GET as yesterdayRoute } from "@/app/api/leaderboard/yesterday/route";
import { GET as meRoute } from "@/app/api/me/route";
import { POST as reactRoute } from "@/app/api/reactions/route";
import { weekStart } from "@/friends/leaderboard";
import { getPool } from "@/lib/db";
import { LETTER_VALUES } from "@/platform/game";
import { signIn, useLocalStack, useSession } from "@/test/local-stack";
import { apiRequest } from "@/test/request-scope";
import { localStack } from "../../../../scripts/slot.ts";

vi.mock("next/headers", () => import("@/test/request-scope").then((m) => m.nextHeaders));
vi.mock("next/server", () => import("@/test/request-scope").then((m) => m.nextServer()));

const RUN = Date.now().toString(36);
const player = (tag: string) => ({ email: `${RUN}-${tag}@example.test`, username: `${tag}${RUN}`, userId: "" });
const [V, F, W] = ["lv", "lf", "lw"].map(player);
const admin = new Pool({ connectionString: localStack().adminDatabaseUrl, max: 1 });
const GAME = LETTER_VALUES.id;
// Words a leak would show, and what each is worth here: the day's word is worth 16.
const GUESSES: [string, number][] = [["zqzqb", 30], ["zbzb", 14], ["zqa", 16]];
let today = "";
let yesterday = "";
// The players' own sessions: signing in again would pass the sign-in limit.
const sessions = new Map<string, Awaited<ReturnType<typeof signIn>>["session"]>();
const useOwnSession = (who: { email: string }) => useSession(sessions.get(who.email)!);

async function call(route: (r: Request) => Promise<Response>, path: string, body?: unknown) {
  const response = await route(apiRequest(path, body === undefined ? { method: "GET" } : { method: "POST", body }));
  return { status: response.status, body: await response.json() };
}
const board = async () => (await call(boardRoute, "/api/board")).body.board;
const friend = async (who: { username: string }) => (await board()).friends.find((f: { username: string }) => f.username === who.username);
const thread = async () => (await call(threadRoute, "/api/comments")).body.thread;
const todayBoard = async () => (await call(todayRoute, `/api/leaderboard/today?game=${GAME}`)).body.board;

// The misses that cost nothing.
const FREE = ["bb", "bbb", "bbbb", "bbbbb", "bbbbbb"].map((word): [string, number] => [word, word.length * 2]);

// A run's guesses, the last `count` of GUESSES, so one with a win ends on it; the first at `at`, a minute apart.
async function run(who: { userId: string }, date: string, guesses: [string, number][], at: string) {
  // With the rule that a run is only started on its own day switched off; the pool holds one connection, so it holds for all.
  await admin.query("set session_replication_role = replica");
  await admin.query("insert into private.run (user_id, game_id, puzzle_date) values ($1, $2, $3::date)", [who.userId, GAME, date]);
  for (const [i, [word, total]] of guesses.entries()) {
    await admin.query(
      `insert into private.letter_guess (user_id, puzzle_date, guess_no, word_key, word, total, created_at)
       values ($1, $2::date, $3::int, $4, $4, $5, ($2::date + $6::time) at time zone 'America/Los_Angeles' + $3::int * interval '1 second')`,
      [who.userId, date, i + 1, word, total, at],
    );
  }
  await admin.query("set session_replication_role = origin");
}

beforeAll(async () => {
  useLocalStack();
  const { rows } = await getPool().query<{ today: string; yesterday: string }>("select private.today()::text as today, (private.today() - 1)::text as yesterday");
  ({ today, yesterday } = rows[0]);
  // The days are this test's own: an existing one fails the insert.
  for (const date of [today, yesterday]) {
    await admin.query("insert into private.puzzle (game_id, puzzle_date, content) values ($1, $2::date, $3)", [GAME, date, { format: 1, game_id: GAME, date, clue: "triangle", target: 16, given: { a: 2, n: 2, t: 2 } }]);
  }
});

afterAll(async () => {
  await getPool().query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await admin.query("delete from private.puzzle where game_id = $1 and puzzle_date = any($2::date[])", [GAME, [today, yesterday]]);
  await getPool().end();
  await admin.end();
});

describe("Tilt in the rest of the app", () => {
  // Signing in polls the local inbox with expect.poll, which only runs inside a test.
  it("signs in the three and writes their runs", async () => {
    for (const p of [W, F, V]) {
      sessions.set(p.email, (await signIn(p.email)).session);
      p.userId = (await admin.query<{ id: string }>("select id from auth.users where email = $1", [p.email])).rows[0].id;
      // Signed up before last week: a friends board lists only players whose account was made by the week's end (M19 19c).
      await admin.query("insert into private.profile (user_id, username, created_at) values ($1, $2, now() - interval '14 days')", [p.userId, p.username]);
    }
    for (const p of [F, W]) await admin.query("insert into private.friendship (user_a, user_b) values (least($1::uuid, $2::uuid), greatest($1::uuid, $2::uuid))", [V.userId, p.userId]);
    await run(V, yesterday, [...FREE, ...GUESSES], "12:00");
    await run(F, yesterday, GUESSES.slice(2), "24:00");
    await run(W, yesterday, GUESSES.slice(0, 1), "12:00");
    await run(F, today, [...FREE, ...GUESSES.slice(1)], "00:01");
    await run(W, today, GUESSES.slice(0, 1), "00:01");
    useOwnSession(V);
  });

  it("shows a viewer who hasn't won which friends have, and keeps today's board closed", async () => {
    expect((await board()).games).toContain(GAME);
    expect(await friend(F)).toEqual({ username: F.username, name: F.username, played: [GAME] });
    expect((await friend(W)).played).toEqual([]);
    expect(await todayBoard()).toEqual({ date: today, games: [GAME], open: false, entries: [], rest: [] });
    expect(await thread()).toEqual({ date: today, played: [], canPost: false, canReact: false, comments: [] });
  });

  it("opens today's board once the viewer has won, with points and never a word", async () => {
    await run(V, today, GUESSES.slice(2), "00:02");
    const { open, entries, rest } = await todayBoard();
    expect(open).toBe(true);
    expect(entries.map((e: { username: string; points: number }) => [e.username, e.points])).toEqual([[V.username, 1000], [F.username, 950]]);
    expect(rest).toMatchObject([{ username: W.username, state: "playing" }]);
    const shown = JSON.stringify([await board(), await todayBoard()]);
    for (const word of ["triangle", ...GUESSES.map(([w]) => w)]) expect(shown).not.toContain(`"${word}"`);
  });

  it("opens posting and reacting, and marks the comment with Tilt", async () => {
    expect((await call(postRoute, "/api/comments", { date: today, body: "wobbly" })).status).toBe(201);
    expect(await thread()).toMatchObject({ played: [GAME], canPost: true, comments: [{ body: "wobbly", username: V.username, played: [GAME] }] });
    const [item] = (await call(feedRoute, "/api/feed/items")).body.feed.items;
    expect(item).toMatchObject({ body: "wobbly", played: [GAME] });
    useOwnSession(F);
    expect((await call(reactRoute, "/api/reactions", { date: today, comment: item.id, emoji: "👍" })).status).toBe(200);
    useOwnSession(V);
    expect((await thread()).comments[0].reactions.counts).toEqual([{ emoji: "👍", count: 1, names: [F.username] }]);
  });

  // Unlike the other games' runs, one nobody won stays open for good, and can't be won for points or found again.
  it("opens a past day's thread, and reporting in it, to a player who never won that day", async () => {
    await admin.query("set session_replication_role = replica");
    const { rows } = await admin.query<{ id: string }>("insert into private.comment (user_id, game_id, puzzle_date, body) values ($1, $2, $3::date, 'took me all day') returning id::text", [V.userId, GAME, yesterday]);
    await admin.query("set session_replication_role = origin");
    useOwnSession(W);
    const past = (await call(threadRoute, `/api/comments?date=${yesterday}`)).body.thread;
    expect(past).toMatchObject({ canPost: false, comments: [{ body: "took me all day" }] });
    expect(await thread()).toMatchObject({ canPost: false, comments: [{ body: "wobbly" }] });
    expect((await call(reportRoute, "/api/comments/report", { id: rows[0].id })).status).toBe(200);
    useOwnSession(V);
  });

  it("settles closed days once, by the points made before midnight, for yesterday's board and the week's", async () => {
    const expected = [[V.username, 900], [F.username, 0], [W.username, 0]];
    const points = (entries: { username: string; points: number }[]) => entries.map((e) => [e.username, e.points]);
    for (let i = 0; i < 2; i++) expect(points((await call(yesterdayRoute, `/api/leaderboard/yesterday?game=${GAME}`)).body.day.entries)).toEqual(expected);
    const week = (await call(weekRoute, `/api/leaderboard?game=${GAME}`)).body;
    expect(points(week[weekStart(yesterday) === weekStart(today) ? "thisWeek" : "lastWeek"].entries)).toEqual(expected);
    const { rows } = await admin.query("select points, bonus from private.points_ledger where game_id = $1 and user_id = any($2::uuid[]) order by points desc", [GAME, [V.userId, F.userId, W.userId]]);
    expect(rows).toEqual([{ points: 900, bonus: 0 }, { points: 0, bonus: 0 }, { points: 0, bonus: 0 }]);
  });

  it("counts on Me: its best and average score, its days, and all games' points", async () => {
    const { me } = (await call(meRoute, "/api/me")).body;
    expect(me.tilt).toEqual({ best: 900, average: 900, daysPlayed: 2 });
    expect(me.totals).toMatchObject({ points: 900, daysPlayed: 2, streak: 2 });
  });
});
