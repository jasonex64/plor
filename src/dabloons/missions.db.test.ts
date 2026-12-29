// The weekly missions against the local stack (run with `npm run test:db`; docs/milestones/M34-34f-missions.md): which matches
// count, that a mission pays once, and what the page is told. Which missions a week has is missions.test.ts's. Everything is
// built in a transaction that is rolled back, and read and paid as plor_app. The weeks are the real ones, this week and last, as
// the code reads the calendar itself.
import { randomUUID } from "node:crypto";
import { Pool, type PoolClient } from "pg";
import { afterAll, describe, expect, it } from "vitest";
import { MISSIONS } from "@/config/tunables";
import { LETTER_VALUES } from "@/platform/game";
import { collectDabloons } from "./dabloons";
import { missionsOf, readMissions, weeksOf } from "./missions";
import { localStack } from "../../scripts/slot.ts";

const admin = new Pool({ connectionString: localStack().adminDatabaseUrl, max: 2 });
afterAll(() => admin.end());

const LONG_AGO = "2001-01-01";
type Match = { place?: number; players?: number; game?: string; match?: number };
type World = {
  client: PoolClient;
  // This week's Monday, last week's and the one before's.
  mondays: [string, string, string];
  player: () => Promise<string>;
  // A match finished at noon, Pacific, that many days after the Monday.
  finish: (user: string, monday: string, day: number, match?: Match) => Promise<void>;
  build: (sql: string, values: unknown[]) => Promise<void>;
};

async function inWorld(fn: (w: World) => Promise<void>): Promise<void> {
  const client = await admin.connect();
  let matches = -1000;
  const build = async (sql: string, values: unknown[]) => {
    await client.query("reset role");
    await client.query("set local session_replication_role = replica");
    await client.query(sql, values);
    await client.query("set local session_replication_role = origin");
    await client.query("set local role plor_app");
  };
  try {
    await client.query("begin");
    await build("delete from private.puzzle", []);
    const { rows } = await client.query<{ monday: string }>(
      "select (date_trunc('week', private.today()::timestamp)::date - 7 * n)::text as monday from generate_series(0, 2) n order by n",
    );
    await fn({
      client,
      build,
      mondays: rows.map((r) => r.monday) as World["mondays"],
      player: async () => {
        const id = randomUUID();
        await build("insert into auth.users (id, email) values ($1, $2)", [id, `${id}@example.test`]);
        return id;
      },
      finish: (user, monday, day, { place = 4, players = 4, game = "favorites", match = matches-- } = {}) =>
        build(
          "insert into private.live_result (match_id, user_id, game, place, players, at) values ($1, $2, $3, $4, $5, ($6::date + $7::int + time '12:00') at time zone 'America/Los_Angeles')",
          [match, user, game, place, players, monday, day],
        ),
    });
  } finally {
    await client.query("rollback");
    client.release();
  }
}

// Matches that do all of any week's missions: both games on two days, won, in a full room.
const ALL: Match[] = [
  { place: 1, players: MISSIONS.fullRoom },
  { place: 1, players: MISSIONS.fullRoom, game: "planted" },
];
const all = (monday: string) => missionsOf(monday).map(({ id, pay }) => [`mission_${id}`, monday, pay]);

describe("the missions' pay", () => {
  it("comes once for each mission done, this week's and last week's, and never for an older week or one before the launch", async () => {
    await inWorld(async ({ client, mondays, player, finish, build }) => {
      const [user, friend] = [await player(), await player()];
      // Friends since before last week, as its friend mission asks for a friend by its end.
      await build("insert into private.friendship (user_a, user_b, created_at) values (least($1::uuid, $2::uuid), greatest($1::uuid, $2::uuid), $3)", [user, friend, LONG_AGO]);
      for (const [w, monday] of mondays.entries())
        for (const [day, match] of ALL.entries()) for (const who of [user, friend]) await finish(who, monday, day, { ...match, match: -1 - w * 10 - day });
      const paid = async (from: string) => (await collectDabloons(client, user, from)).unseen.map((p) => [p.reason, p.day, p.amount]);
      const [now, last] = mondays;
      expect(await paid(now)).toEqual(all(now));
      const both = await collectDabloons(client, user, LONG_AGO);
      expect(both.unseen.map((p) => [p.reason, p.day, p.amount])).toEqual([...all(now), ...all(last)]);
      expect(both.balance).toBe(240);
      expect(await collectDabloons(client, user, LONG_AGO)).toEqual(both);
      // Paid for both weeks at once: the older week comes first.
      expect((await collectDabloons(client, friend, LONG_AGO)).unseen.map((p) => [p.reason, p.day, p.amount])).toEqual([...all(last), ...all(now)]);
    });
  });

  it("isn't given for a week without matches, nor for someone else's", async () => {
    await inWorld(async ({ client, mondays, player, finish }) => {
      const [user, other] = [await player(), await player()];
      for (const [day, match] of ALL.entries()) await finish(other, mondays[0], day, match);
      expect(await collectDabloons(client, user, LONG_AGO)).toEqual({ balance: 0, unseen: [] });
    });
  });
});

describe("what counts", () => {
  it("is the site's day: Sunday's last minute is in the week, Monday's first in the next", async () => {
    await inWorld(async ({ client, mondays, player, build }) => {
      const user = await player();
      const [now] = mondays;
      const at = (match: number, when: string) =>
        build("insert into private.live_result values ($1, $2, 'favorites', 1, 5, ($3::date + $4::interval) at time zone 'America/Los_Angeles')", [match, user, now, when]);
      const have = async () => (await readMissions(client, user)).missions.reduce((sum, m) => sum + m.have, 0);
      await at(-1, "-1 minute");
      expect(await have()).toBe(0);
      await at(-2, "0 minutes");
      expect(await have()).toBeGreaterThan(0);
    });
  });
});

describe("what the page is told", () => {
  it("has this week's missions with how far each is, never past its end", async () => {
    await inWorld(async ({ client, mondays, player, finish }) => {
      const user = await player();
      const [now, last] = mondays;
      await finish(user, last, 0);
      const none = await readMissions(client, user);
      expect(none.missions).toEqual(missionsOf(now).map(({ id, need, pay }) => ({ id, need, pay, have: 0 })));
      expect(none.left).toBeGreaterThanOrEqual(1);
      expect(none.left).toBeLessThanOrEqual(7);
      for (let n = 0; n < 2; n++) for (const [day, match] of ALL.entries()) await finish(user, now, day, match);
      for (const { id, have, need } of (await readMissions(client, user)).missions) expect([id, have]).toEqual([id, id === "friend" ? 0 : need]);
    });
  });

  it("has a friend's finish of the same match, and no stranger's", async () => {
    await inWorld(async ({ client, mondays, player, finish, build }) => {
      const [user, friend, stranger] = [await player(), await player(), await player()];
      await build("insert into private.friendship (user_a, user_b) values (least($1::uuid, $2::uuid), greatest($1::uuid, $2::uuid))", [user, friend]);
      // The query's own answer, as the friend mission isn't every week's.
      const friends = async () => (await weeksOf(client, user)).weeks[0].results.map((r) => r.friend);
      await finish(user, mondays[0], 0, { match: -1 });
      await finish(stranger, mondays[0], 0, { match: -1 });
      await finish(friend, mondays[0], 0, { match: -2 });
      expect(await friends()).toEqual([false]);
      await finish(friend, mondays[0], 0, { match: -1 });
      expect(await friends()).toEqual([true]);
      // Friends only since the week after: not for that week.
      await build("update private.friendship set created_at = now() + interval '8 days' where user_a = least($1::uuid, $2::uuid) and user_b = greatest($1::uuid, $2::uuid)", [user, friend]);
      expect(await friends()).toEqual([false]);
    });
  });

  it("has what finishing a game today would pay, then what it paid, and nothing on a day without a puzzle", async () => {
    await inWorld(async ({ client, player, build }) => {
      const user = await player();
      expect((await readMissions(client, user)).daily).toBeNull();
      const target = 16; // any day of Tilt has one
      const puzzle = (ago: number) =>
        build(
          "insert into private.puzzle (game_id, puzzle_date, content) select $1, d, jsonb_build_object('game_id', $1::text, 'date', d, 'target', $3::int) from (select private.today() - $2::int as d) t",
          [LETTER_VALUES.id, ago, target],
        );
      const start = (ago: number) =>
        build("insert into private.run (user_id, game_id, puzzle_date, started_at) select $1, $2, private.today() - $3::int, now() - make_interval(days => $3::int)", [user, LETTER_VALUES.id, ago]);
      const win = (ago: number) =>
        build("insert into private.letter_guess (user_id, puzzle_date, guess_no, word_key, word, total) values ($1, private.today() - $2::int, 1, 'word', 'word', $3)", [user, ago, target]);
      for (const ago of [0, 1]) await puzzle(ago);
      expect((await readMissions(client, user)).daily).toEqual({ pay: 10, played: [], allGames: null });
      await start(1);
      await win(1);
      const second = { pay: 15, played: [] as string[], allGames: null };
      expect((await readMissions(client, user)).daily).toEqual(second);
      await start(0);
      expect((await readMissions(client, user)).daily).toEqual(second);
      await win(0);
      expect((await readMissions(client, user)).daily).toEqual({ ...second, played: [LETTER_VALUES.id] });
      const { unseen } = await collectDabloons(client, user, LONG_AGO);
      expect(unseen.map((p) => p.amount)).toEqual([10, 15]);
    });
  });
});
