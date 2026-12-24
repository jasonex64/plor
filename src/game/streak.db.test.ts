// The streak of days played against the local stack (run with `npm run test:db`; docs/milestones/M11-home-screen.md,
// 11a, H4). The days around today are built inside a transaction that is rolled back, as in ledger.db.test.ts: puzzles
// on today and the six days before it except one, and runs written directly, unanswered, so each run is unfinished and
// still counts (H4 (a)). The day without a puzzle is cleared inside the transaction, so the test doesn't depend on
// which days the local database has.
import { afterAll, describe, expect, it } from "vitest";
import { Pool, type PoolClient } from "pg";
import { GAME_ID, LETTER_VALUES, SUBSTRINGS_ID } from "@/platform/game";
import { fixtureClockDay } from "@/test/answer-fixture";

// The streak reads only which days have a puzzle, so the fixture's day on a clock needs no answer database here.
const fixture = (date: string) => fixtureClockDay(date, `${date}T00:00:00Z`);
import { getStreak } from "./streak";
import { localStack } from "../../scripts/slot.ts";

const admin = new Pool({ connectionString: localStack().adminDatabaseUrl, max: 1 });
afterAll(() => admin.end());

describe("the streak of days played", () => {
  it("counts days with a run back from today, or from yesterday before today's run, skipping days with no puzzle (H4)", async () => {
    const client: PoolClient = await admin.connect();
    try {
      await client.query("begin");
      await client.query("set local session_replication_role = replica");
      const { rows } = await client.query<{ day: string }>(
        "select (private.today() - n)::text as day from generate_series(0, 6) as n order by n",
      );
      // day(0) is today, day(n) n days before it.
      const day = (n: number) => rows[n].day;
      for (const n of [0, 1, 2, 3, 4, 6]) {
        await client.query("insert into private.puzzle (game_id, puzzle_date, content) values ($1, $2::date, $3) on conflict do nothing", [
          GAME_ID,
          day(n),
          fixture(day(n)),
        ]);
      }
      // Five days ago there is no puzzle, so nobody could play it.
      await client.query("delete from private.puzzle where game_id = $1 and puzzle_date = $2::date", [GAME_ID, day(5)]);

      async function player(days: number[]): Promise<string> {
        const { rows: user } = await client.query<{ id: string }>(
          "insert into auth.users (id, email) values (gen_random_uuid(), gen_random_uuid() || '@example.test') returning id",
        );
        for (const n of days) {
          await client.query("insert into private.run (user_id, game_id, puzzle_date) values ($1, $2, $3::date)", [
            user[0].id,
            GAME_ID,
            day(n),
          ]);
        }
        return user[0].id;
      }

      // Every day with a puzzle, today included: the day with none doesn't break it.
      expect(await getStreak(client, await player([0, 1, 2, 3, 4, 6]))).toBe(6);
      // The same, before playing today: it counts from yesterday, so it hasn't dropped to 0.
      expect(await getStreak(client, await player([1, 2, 3, 4, 6]))).toBe(5);
      // Yesterday and the day before, then a missed day with a puzzle.
      expect(await getStreak(client, await player([1, 2]))).toBe(2);
      // Today, but not yesterday: the streak starts again.
      expect(await getStreak(client, await player([0, 2]))).toBe(1);
      expect(await getStreak(client, await player([]))).toBe(0);
    } finally {
      await client.query("rollback");
      client.release();
    }
  });

  // Tilt counts as the other two do now that Today links to it (docs/milestones/M28-letter-values.md, 28d).
  it("counts a day only Tilt had when it was played, and is broken by one that wasn't", async () => {
    const client: PoolClient = await admin.connect();
    try {
      await client.query("begin");
      await client.query("set local session_replication_role = replica");
      const { rows } = await client.query<{ day: string }>("select (private.today() - n)::text as day from generate_series(0, 3) as n order by n");
      await client.query("delete from private.puzzle where puzzle_date >= $1::date", [rows[3].day]);
      for (const n of [1, 3]) await client.query("insert into private.puzzle (game_id, puzzle_date, content) values ($1, $2::date, $3)", [GAME_ID, rows[n].day, fixture(rows[n].day)]);
      await client.query("insert into private.puzzle (game_id, puzzle_date, content) values ($1, $2::date, jsonb_build_object('game_id', $1::text, 'date', $2::text))", [LETTER_VALUES.id, rows[2].day]);
      async function player(tilt: boolean): Promise<string> {
        const { rows: user } = await client.query<{ id: string }>("insert into auth.users (id, email) values (gen_random_uuid(), gen_random_uuid() || '@example.test') returning id");
        const runs: [string, number][] = [[GAME_ID, 1], [GAME_ID, 3], ...(tilt ? [[LETTER_VALUES.id, 2] as [string, number]] : [])];
        for (const [game, n] of runs) await client.query("insert into private.run (user_id, game_id, puzzle_date) values ($1, $2, $3::date)", [user[0].id, game, rows[n].day]);
        return user[0].id;
      }
      expect(await getStreak(client, await player(true))).toBe(3);
      expect(await getStreak(client, await player(false))).toBe(1);
    } finally {
      await client.query("rollback");
      client.release();
    }
  });

  // One streak for both games (docs/milestones/M16-16f-the-shared-pieces.md, 16f-1; human, 2026-11-13: "One shared
  // streak", "Started counts", "Play what's there"). Every puzzle on the days around today is cleared inside the
  // transaction first, so each case names exactly which game had an approved day when.
  it("counts a run of either game, needs only the game that had a day, and skips a day with none in either (16f-1)", async () => {
    const client: PoolClient = await admin.connect();
    try {
      await client.query("begin");
      await client.query("set local session_replication_role = replica");
      const { rows } = await client.query<{ day: string }>(
        "select (private.today() - n)::text as day from generate_series(0, 4) as n order by n",
      );
      const day = (n: number) => rows[n].day;
      const fragmentsDay = (date: string) => ({ format: 1, game_id: SUBSTRINGS_ID, date, rounds: ["qk", "qm", "qnp", "qrs", "qtv", "qwx", "qyz"], bonus_letter: "j" });
      async function puzzles(offbeat: number[], fragments: number[]) {
        await client.query("delete from private.puzzle where puzzle_date = any($1::date[])", [rows.map((r) => r.day)]);
        for (const n of offbeat) {
          await client.query("insert into private.puzzle (game_id, puzzle_date, content) values ($1, $2::date, $3)", [GAME_ID, day(n), fixture(day(n))]);
        }
        for (const n of fragments) {
          await client.query("insert into private.puzzle (game_id, puzzle_date, content) values ($1, $2::date, $3)", [SUBSTRINGS_ID, day(n), fragmentsDay(day(n))]);
        }
      }
      async function player(runs: [string, number][]): Promise<string> {
        const { rows: user } = await client.query<{ id: string }>(
          "insert into auth.users (id, email) values (gen_random_uuid(), gen_random_uuid() || '@example.test') returning id",
        );
        for (const [game, n] of runs) {
          await client.query("insert into private.run (user_id, game_id, puzzle_date) values ($1, $2, $3::date)", [user[0].id, game, day(n)]);
        }
        return user[0].id;
      }

      // Fragments alone yesterday, Offbeat today: 2. Yesterday had no Offbeat day at all.
      await puzzles([0], [1]);
      expect(await getStreak(client, await player([[SUBSTRINGS_ID, 1], [GAME_ID, 0]]))).toBe(2);
      // Three days ago both had a day, two days ago neither did: it neither counts nor breaks, so the three played days are 3.
      await puzzles([0, 3], [1, 3]);
      expect(await getStreak(client, await player([[GAME_ID, 0], [SUBSTRINGS_ID, 1], [GAME_ID, 3]]))).toBe(3);
      // Yesterday only Fragments had a day and the player, who played Offbeat on both sides, didn't play it: broken.
      await puzzles([0, 2], [1]);
      expect(await getStreak(client, await player([[GAME_ID, 0], [GAME_ID, 2]]))).toBe(1);
    } finally {
      await client.query("rollback");
      client.release();
    }
  });
});
