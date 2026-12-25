// The endless feed's pages against the local stack (run with `npm run test:db`; docs/milestones/M16-16f-the-shared-pieces.md,
// 16f-4; docs/milestones/M29-declutter.md). Players sign in and make profiles through the route handlers; their runs, comments and reactions are written
// directly with the game's rules switched off (as src/app/api/comments/games.db.test.ts does), so each item's time
// is chosen: a day's items sit on minutes after that day's start. V is the viewer of the paging; F, P and E are friends
// of W, and F of V; S is a stranger; K was blocked by V, and L blocked V, each with the friendship left in place so only
// the block can hide them; G is in V's group Club but isn't V's friend.
import { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { POST as createProfile } from "@/app/api/profile/route";
import { FEED_PAGE_SIZE } from "@/config/tunables";
import { createGroup, getGroup, joinGroup } from "@/groups/groups";
import { getPool } from "@/lib/db";
import { GAME_ID, SUBSTRINGS_ID } from "@/platform/game";
import { commentReactions } from "@/reactions/reactions";
import { signIn, useLocalStack, useSession } from "@/test/local-stack";
import { ensurePuzzle, removeFixtures } from "@/test/puzzles";
import { apiRequest } from "@/test/request-scope";
import { GET as itemsRoute } from "./route";
import { localStack } from "../../../../../scripts/slot.ts";

vi.mock("next/headers", () => import("@/test/request-scope").then((m) => m.nextHeaders));
vi.mock("next/server", () => import("@/test/request-scope").then((m) => m.nextServer()));

const RUN = Date.now().toString(36);
const player = (tag: string) => ({ email: `${RUN}-${tag}@example.test`, username: `${tag}${RUN}`, userId: "", session: new Map<string, string>() });
const [V, F, S, K, L, G, W, P, E] = ["pv", "pf", "ps", "pk", "pl", "pg", "pw", "pp", "pe"].map(player);
const admin = new Pool({ connectionString: localStack().adminDatabaseUrl, max: 1 });
let today = "";
let yesterday = "";
let club = "";

type Item = {
  id: string;
  date: string;
  at: string;
  username: string;
  mine: boolean;
  body: string;
  played: string[];
  group: { id: string; name: string } | null;
  reactions: { counts: { emoji: string; count: number; names: string[] }[]; mine: string | null };
};

async function page(cursor?: string) {
  const response = await itemsRoute(apiRequest(cursor === undefined ? "/api/feed/items" : `/api/feed/items?cursor=${encodeURIComponent(cursor)}`, { method: "GET" }));
  return { status: response.status, body: await response.json() };
}
// Every page from the first, in order.
async function pages(): Promise<Item[][]> {
  const out: Item[][] = [];
  let cursor: string | undefined;
  do {
    const { body } = await page(cursor);
    out.push(body.feed.items);
    cursor = body.feed.next ?? undefined;
  } while (cursor !== undefined);
  return out;
}
const flat = async () => (await pages()).flat();

// An instant: `seconds` after the start of the day, as the feed prints it.
async function stamp(date: string, seconds: number): Promise<string> {
  const { rows } = await getPool().query<{ at: string }>(
    `select to_char(((($1::date)::timestamp at time zone 'America/Los_Angeles') + make_interval(secs => $2)) at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') as at`,
    [date, seconds],
  );
  return rows[0].at;
}
const minute = (date: string, m: number) => stamp(date, m * 60);

// Everything below is one transaction with triggers and foreign-key checks off, so rows can be written as the app would
// have by a given time.
async function seed(write: (q: (sql: string, params: unknown[]) => Promise<{ rows: { id: string }[] }>) => Promise<void>) {
  const client = await admin.connect();
  try {
    await client.query("begin");
    await client.query("set local session_replication_role = replica");
    await write((sql, params) => client.query(sql, params));
    await client.query("commit");
  } finally {
    client.release();
  }
}
type Q = Parameters<Parameters<typeof seed>[0]>[0];

const runOf = (q: Q, p: { userId: string }, game: string, date: string, startedAt?: string) =>
  q("insert into private.run (user_id, game_id, puzzle_date, started_at) values ($1, $2, $3::date, coalesce($4::timestamptz, now()))", [p.userId, game, date, startedAt ?? null]);
// Offbeat, finished by Finish at an instant, with no answer: the run started a second before.
async function finishedOffbeat(q: Q, p: { userId: string }, date: string, at: string) {
  await q("insert into private.run (user_id, game_id, puzzle_date, started_at) values ($1, $2, $3::date, $4::timestamptz - interval '1 second')", [p.userId, GAME_ID, date, at]);
  await q("insert into private.clock_finish (user_id, game_id, puzzle_date, finished_at) values ($1, $2, $3::date, $4::timestamptz)", [p.userId, GAME_ID, date, at]);
}
const WORD = "qyzx";
// Fragments, finished with a word in the last round at an instant.
async function fragments(q: Q, p: { userId: string }, date: string, at: string) {
  await runOf(q, p, SUBSTRINGS_ID, date);
  await q("insert into private.question_open (user_id, game_id, puzzle_date, question_idx, opened_at) values ($1, $2, $3::date, 6, $4::timestamptz)", [p.userId, SUBSTRINGS_ID, date, at]);
  await q("insert into private.round_word (user_id, game_id, puzzle_date, round_idx, word_key, word, created_at) values ($1, $2, $3::date, 6, $4, $4, $5::timestamptz)", [p.userId, SUBSTRINGS_ID, date, WORD, at]);
}
const comment = async (q: Q, p: { userId: string }, game: string, date: string, body: string, at: string, group: string | null = null) =>
  (await q("insert into private.comment (user_id, game_id, puzzle_date, body, created_at, group_id) values ($1, $2, $3::date, $4, $5::timestamptz, $6) returning id::text as id", [p.userId, game, date, body, at, group])).rows[0].id;
const befriend = (q: Q, x: { userId: string }, y: { userId: string }) =>
  q("insert into private.friendship (user_a, user_b) values (least($1::uuid, $2::uuid), greatest($1::uuid, $2::uuid))", [x.userId, y.userId]);

// The comments the paging test seeded for V, by ID: each one's day and the games its author had finished on it.
const expected = new Map<string, { date: string; played: string[] }>();

beforeAll(async () => {
  useLocalStack();
  const db = getPool();
  const { rows } = await db.query<{ today: string; yesterday: string }>("select private.today()::text as today, (private.today() - 1)::text as yesterday");
  ({ today, yesterday } = rows[0]);
  await ensurePuzzle(today);
  await ensurePuzzle(yesterday);
  // These Fragments days must be this test's own: an existing one fails the insert.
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

describe("the feed's pages", () => {
  // Signing in polls the local inbox with expect.poll, which only runs inside a test.
  it("signs in nine players and makes their friendships, Club and its members", async () => {
    for (const p of [V, F, S, K, L, G, W, P, E]) p.session = (await signIn(p.email)).session;
    // Not a loop: the linter reads useSession as a React hook.
    useSession(V.session);
    await enroll(V);
    useSession(F.session);
    await enroll(F);
    useSession(S.session);
    await enroll(S);
    useSession(K.session);
    await enroll(K);
    useSession(L.session);
    await enroll(L);
    useSession(G.session);
    await enroll(G);
    useSession(W.session);
    await enroll(W);
    useSession(P.session);
    await enroll(P);
    useSession(E.session);
    await enroll(E);
    await seed(async (q) => {
      for (const p of [F, K, L, P]) await befriend(q, V, p);
      for (const p of [F, P, E]) await befriend(q, W, p);
      // Blocks written with the friendship trigger off, so the friendship stays: only the block can hide them.
      await q("insert into private.block (blocker, blocked) values ($1, $2), ($3, $4)", [V.userId, K.userId, L.userId, V.userId]);
    });
    club = (await createGroup(getPool(), V.userId, "Club")).id;
    await joinGroup(getPool(), G.userId, (await getGroup(getPool(), V.userId, club)).inviteCode);
  });

  it("seeds 45 comments for V over today and yesterday, with players V may not see among them", async () => {
    const both = [GAME_ID, SUBSTRINGS_ID];
    await seed(async (q) => {
      await finishedOffbeat(q, V, today, await minute(today, 40));
      await fragments(q, V, today, await minute(today, 41));
      await finishedOffbeat(q, F, today, await minute(today, 3));
      await fragments(q, F, today, await minute(today, 4));
      await fragments(q, F, yesterday, await minute(yesterday, 4));
      await finishedOffbeat(q, G, today, await minute(today, 5));

      // Two to a minute, so some share an instant and the ID keeps them apart.
      const batch = async (p: typeof V, game: string, date: string, n: number, from: number, played: string[], group: string | null = null) => {
        for (let i = 0; i < n; i++) {
          const id = await comment(q, p, game, date, `${p.username} ${game} ${date} ${i}`, await minute(date, from + Math.floor(i / 2)), group);
          expected.set(id, { date, played });
        }
      };
      await batch(F, GAME_ID, today, 10, 1, both);
      await batch(F, SUBSTRINGS_ID, today, 8, 1, both);
      await batch(F, SUBSTRINGS_ID, yesterday, 17, 1, [SUBSTRINGS_ID]);
      await batch(V, GAME_ID, today, 5, 20, both);
      await batch(G, GAME_ID, today, 5, 30, [GAME_ID], club);

      // Not for V: a stranger's, the blocked pair's, and a comment V reported.
      for (const p of [S, K, L]) await finishedOffbeat(q, p, today, await minute(today, 6));
      await comment(q, S, GAME_ID, today, "stranger", await minute(today, 6));
      await comment(q, K, GAME_ID, today, "blocked by V", await minute(today, 6));
      await comment(q, L, GAME_ID, today, "blocked V", await minute(today, 6));
      const reported = await comment(q, F, GAME_ID, today, "reported by V", await minute(today, 6));
      await q("insert into private.comment_report (comment_id, reporter_id) values ($1::bigint, $2)", [reported, V.userId]);
      // P's run is still going, so it is no finished game.
      await runOf(q, P, GAME_ID, today);
    });
    expect(expected.size).toBe(45);
  });

  it("comes back as pages of 20, 20 and 5, newest first, with nothing repeated or missed", async () => {
    useSession(V.session);
    const all = await pages();
    expect(FEED_PAGE_SIZE).toBe(20);
    expect(all.map((p) => p.length)).toEqual([20, 20, 5]);
    const items = all.flat();
    expect(new Set(items.map((i) => i.id))).toEqual(new Set(expected.keys()));
    // Newest first: times never rise, and a day's items come before an earlier day's.
    for (let i = 1; i < items.length; i++) expect(items[i - 1].at >= items[i].at).toBe(true);
    for (let i = 1; i < items.length; i++) expect(items[i - 1].date >= items[i].date).toBe(true);
    // Each says its day and the games its author finished that day.
    for (const i of items) expect({ date: i.date, played: i.played }).toEqual(expected.get(i.id));
    // The second page crosses from today into yesterday.
    expect(new Set(all[1].map((i) => i.date))).toEqual(new Set([today, yesterday]));
    expect(all[2].every((i) => i.date === yesterday)).toBe(true);
  });

  it("holds its place when an item is added after the first page: pages 2 and 3 are the same", async () => {
    useSession(V.session);
    const before = await pages();
    const first = await page();
    let newId = "";
    await seed(async (q) => {
      newId = await comment(q, F, GAME_ID, today, "added between pages", await minute(today, 90));
    });
    try {
      const second = await page(first.body.feed.next);
      const third = await page(second.body.feed.next);
      expect(second.body.feed.items).toEqual(before[1]);
      expect(third.body.feed.items).toEqual(before[2]);
      expect(third.body.feed.next).toBeNull();
      expect((await page()).body.feed.items[0].id).toBe(newId);
    } finally {
      await seed(async (q) => {
        await q("delete from private.comment where id = $1::bigint", [newId]);
      });
    }
  });

  it("holds comments alone, with no points, and a group member's with its group", async () => {
    useSession(V.session);
    const items = await flat();
    // V's friends and V have finished runs, and none of them is an item; an item's fields are these and no score's.
    for (const i of items) expect(Object.keys(i).sort()).toEqual(["at", "body", "date", "frame", "group", "id", "mine", "name", "played", "reactions", "username"]);
    // No stranger, blocked player (either way) or reported comment.
    expect(new Set(items.map((i) => i.username))).toEqual(new Set([V, F, G].map((p) => p.username)));
    expect(items.filter((i) => i.mine).every((i) => i.username === V.username)).toBe(true);
    const club5 = items.filter((i) => i.username === G.username);
    expect(club5).toHaveLength(5);
    expect(club5.every((i) => i.group?.id === club && i.group.name === "Club")).toBe(true);
    expect(items.filter((i) => i.username === F.username).every((i) => i.group === null)).toBe(true);
    expect(items.some((i) => i.body === "reported by V")).toBe(false);
  });

  it("has a member's reaction on a Club comment as the reactions' own reader counts it", async () => {
    useSession(V.session);
    // It counts for every member, friend or not.
    const target = (await flat()).find((i) => i.username === G.username)!;
    await seed(async (q) => {
      await q("insert into private.reaction (user_id, game_id, puzzle_date, comment_id, emoji) values ($1, $2, $3::date, $4::bigint, '😮')", [G.userId, GAME_ID, today, target.id]);
    });
    const again = (await flat()).find((i) => i.id === target.id)!;
    expect(again.reactions).toEqual((await commentReactions(getPool(), V.userId, [target.id])).get(target.id));
    expect(again.reactions.counts).toEqual([{ emoji: "😮", count: 1, names: [G.username] }]);
  });

  it("shows a player who has finished nothing every friend's comment, and says which games the viewer has finished today", async () => {
    // P's run today is still going, and E, W's friend, has none.
    useSession(P.session);
    const p = (await page()).body.feed;
    expect(p).toMatchObject({ today, playedToday: [] });
    expect(p.items.length).toBe(5);
    useSession(E.session);
    expect((await page()).body.feed).toMatchObject({ playedToday: [], items: [] });
    // Every page says it, as the first does.
    useSession(V.session);
    const first = (await page()).body.feed;
    expect(first.playedToday).toEqual([GAME_ID, SUBSTRINGS_ID]);
    expect((await page(first.next)).body.feed).toMatchObject({ today, playedToday: [GAME_ID, SUBSTRINGS_ID] });
  });

  it("refuses a malformed cursor with 400, and a signed-out request with 401", async () => {
    useSession(V.session);
    const real = (await page()).body.feed.next as string;
    const encode = (v: unknown) => Buffer.from(JSON.stringify(v)).toString("base64url");
    const at = "2026-01-01T00:00:00.000000Z";
    for (const bad of ["", "nonsense", "!!!", encode({}), encode([at]), encode(["yesterday", "1"]), encode(["2026-13-45T00:00:00.000000Z", "1"]), encode([at, 1]), encode([at, ""]), encode([at, "0"]), encode([at, "x"]), encode([at, "1", "extra"])]) {
      expect(await page(bad), bad).toEqual({ status: 400, body: { ok: false, error: "bad_request" } });
    }
    expect((await page(real)).status).toBe(200);
    useSession(new Map());
    expect((await page()).status).toBe(401);
  });
});

// Makes the signed-in player's profile and reads their ID.
async function enroll(p: { username: string; email: string; userId: string }) {
  const response = await createProfile(apiRequest("/api/profile", { method: "POST", body: { username: p.username } }));
  expect(response.status).toBe(201);
  p.userId = (await getPool().query<{ id: string }>("select id from auth.users where email = $1", [p.email])).rows[0].id;
}
