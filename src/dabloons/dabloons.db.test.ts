// What dabloons pay, against the local stack (run with `npm run test:db`; docs/milestones/M34-dabloons.md, 34b). The days are
// built inside a transaction that is rolled back, as in src/game/streak.db.test.ts: finished runs of past days can't be played
// through the routes, so they're written directly with the triggers off, and paying then runs as plor_app. The two-connections
// test commits, since one transaction can't see another's, and removes what it wrote.
import { randomUUID } from "node:crypto";
import { Pool, type PoolClient } from "pg";
import { afterAll, describe, expect, it } from "vitest";
import { DABLOONS } from "@/config/tunables";
import type { Db } from "@/lib/db";
import { GAME, LETTER_VALUES, SUBSTRINGS, type GameRecord } from "@/platform/game";
import { fixtureClockDay } from "@/test/answer-fixture";
import { collectDabloons, markDabloonsSeen } from "./dabloons";
import { localStack } from "../../scripts/slot.ts";

const admin = new Pool({ connectionString: localStack().adminDatabaseUrl, max: 3 });
afterAll(() => admin.end());

// The first of the test's days; day n is n days after it. Long past, so each run's clock has run out.
const FIRST = "2001-03-05";
const day = (n: number) => new Date(Date.parse(`${FIRST}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
const TARGET = 16;

async function addPuzzle(db: Db, game: GameRecord, date: string): Promise<void> {
  const content = {
    [GAME.id]: fixtureClockDay(date, `${date}T00:00:00Z`),
    [SUBSTRINGS.id]: { game_id: SUBSTRINGS.id, date, rounds: [{}] },
    [LETTER_VALUES.id]: { game_id: LETTER_VALUES.id, date, target: TARGET },
  }[game.id];
  await db.query("insert into private.puzzle (game_id, puzzle_date, content) values ($1, $2::date, $3)", [game.id, date, content]);
}

// A run on that day: over, or for Tilt, which has no clock, over only when it was won.
async function addRun(db: Db, user: string, game: GameRecord, date: string, won = true): Promise<void> {
  await db.query(
    "insert into private.run (user_id, game_id, puzzle_date, started_at) values ($1, $2, $3::date, ($3::date + time '12:00') at time zone 'America/Los_Angeles')",
    [user, game.id, date],
  );
  if (game.id === LETTER_VALUES.id)
    await db.query("insert into private.letter_guess (user_id, puzzle_date, guess_no, word_key, word, total) values ($1, $2::date, 1, 'word', 'word', $3)", [
      user,
      date,
      won ? TARGET : TARGET + 1,
    ]);
}

type Days = { client: PoolClient; player: () => Promise<string>; build: (fn: () => Promise<void>) => Promise<void> };

async function onDays(fn: (d: Days) => Promise<void>): Promise<void> {
  const client = await admin.connect();
  // Fixtures go in as the owner with the triggers off; everything else runs as plor_app.
  const build = async (write: () => Promise<void>) => {
    await client.query("reset role");
    await client.query("set local session_replication_role = replica");
    await write();
    await client.query("set local session_replication_role = origin");
    await client.query("set local role plor_app");
  };
  try {
    await client.query("begin");
    await build(async () => {
      await client.query("delete from private.puzzle");
    });
    await fn({
      client,
      build,
      player: async () => {
        const id = randomUUID();
        await build(async () => {
          await client.query("insert into auth.users (id, email) values ($1, $2)", [id, `${id}@example.test`]);
        });
        return id;
      },
    });
  } finally {
    await client.query("rollback");
    client.release();
  }
}

const paid = (payments: { reason: string; day: string; amount: number }[]) => payments.map((p) => [p.day, p.reason, p.amount]);

describe("the daily dabloons", () => {
  it("grow with the streak to 40 on day 7, stay there, and start over after a missed day", async () => {
    await onDays(async ({ client, player, build }) => {
      const user = await player();
      const played = [0, 1, 2, 3, 4, 5, 6, 7, 9];
      await build(async () => {
        for (let n = 0; n <= 9; n++) await addPuzzle(client, GAME, day(n));
        for (const n of played) await addRun(client, user, GAME, day(n));
      });
      const { balance, unseen } = await collectDabloons(client, user, FIRST);
      expect(unseen.map((p) => p.amount)).toEqual([10, 15, 20, 25, 30, 35, 40, 40, 10]);
      expect(unseen.map((p) => p.day)).toEqual(played.map(day));
      expect(balance).toBe(225);
    });
  });

  it("need a finished game: one only started pays nothing", async () => {
    await onDays(async ({ client, player, build }) => {
      const user = await player();
      await build(async () => {
        await addPuzzle(client, LETTER_VALUES, day(0));
        await addRun(client, user, LETTER_VALUES, day(0), false);
      });
      expect(await collectDabloons(client, user, FIRST)).toEqual({ balance: 0, unseen: [] });
    });
  });

  it("pay nothing for days before the launch day", async () => {
    await onDays(async ({ client, player, build }) => {
      const user = await player();
      await build(async () => {
        for (const n of [0, 1]) {
          await addPuzzle(client, GAME, day(n));
          await addRun(client, user, GAME, day(n));
        }
      });
      // The streak a player already has counts, so the first paid day is day 2 of it.
      expect(paid((await collectDabloons(client, user, day(1))).unseen)).toEqual([[day(1), "daily", 15]]);
      const other = await player();
      await build(() => addRun(client, other, GAME, day(1)));
      expect(DABLOONS.from > day(1)).toBe(true);
      expect(await collectDabloons(client, other)).toEqual({ balance: 0, unseen: [] });
    });
  });
});

describe("the dabloons for every game in a day", () => {
  it("come with the last of the three, and a second game pays nothing", async () => {
    await onDays(async ({ client, player, build }) => {
      const user = await player();
      await build(async () => {
        for (const game of [GAME, SUBSTRINGS, LETTER_VALUES]) await addPuzzle(client, game, day(0));
        await addRun(client, user, GAME, day(0));
      });
      expect(paid((await collectDabloons(client, user, FIRST)).unseen)).toEqual([[day(0), "daily", 10]]);
      await build(() => addRun(client, user, SUBSTRINGS, day(0)));
      expect((await collectDabloons(client, user, FIRST)).balance).toBe(10);
      await build(() => addRun(client, user, LETTER_VALUES, day(0)));
      const { balance, unseen } = await collectDabloons(client, user, FIRST);
      expect(paid(unseen)).toEqual([
        [day(0), "daily", 10],
        [day(0), "all_games", 10],
      ]);
      expect(balance).toBe(20);
    });
  });

  it("aren't paid on a day that has only two of the games", async () => {
    await onDays(async ({ client, player, build }) => {
      const user = await player();
      await build(async () => {
        for (const game of [GAME, SUBSTRINGS]) {
          await addPuzzle(client, game, day(0));
          await addRun(client, user, game, day(0));
        }
      });
      expect(paid((await collectDabloons(client, user, FIRST)).unseen)).toEqual([[day(0), "daily", 10]]);
    });
  });
});

describe("what a player has been shown", () => {
  it("comes back until it's acknowledged, and an acknowledgement reaches only the player's own payments", async () => {
    await onDays(async ({ client, player, build }) => {
      const [user, other] = [await player(), await player()];
      await build(async () => {
        for (const n of [0, 1]) await addPuzzle(client, GAME, day(n));
        for (const u of [user, other]) await addRun(client, u, GAME, day(0));
      });
      const first = await collectDabloons(client, user, FIRST);
      expect(first.unseen).toHaveLength(1);
      expect(await collectDabloons(client, user, FIRST)).toEqual(first);
      const theirs = (await collectDabloons(client, other, FIRST)).unseen[0].id;
      expect(theirs).toBeGreaterThan(first.unseen[0].id);
      // Another player's later payment acknowledges the player's own up to it, and never one still to come.
      await markDabloonsSeen(client, user, theirs);
      expect(await collectDabloons(client, user, FIRST)).toEqual({ balance: 10, unseen: [] });
      await build(() => addRun(client, user, GAME, day(1)));
      const next = await collectDabloons(client, user, FIRST);
      expect(paid(next.unseen)).toEqual([[day(1), "daily", 15]]);
      // An acknowledgement that arrives late takes nothing back.
      await markDabloonsSeen(client, user, next.unseen[0].id);
      await markDabloonsSeen(client, user, first.unseen[0].id);
      expect(await collectDabloons(client, user, FIRST)).toEqual({ balance: 25, unseen: [] });
      // The other player's is still theirs to see.
      expect((await collectDabloons(client, other, FIRST)).unseen).toHaveLength(1);
    });
  });

  it("isn't changed by an acknowledgement of nothing", async () => {
    await onDays(async ({ client, player }) => {
      const user = await player();
      await markDabloonsSeen(client, user, 1);
      expect(await collectDabloons(client, user, FIRST)).toEqual({ balance: 0, unseen: [] });
    });
  });
});

describe("two requests at once", () => {
  it("pay once, and both are told", async () => {
    const [user, date] = [randomUUID(), "2001-04-09"];
    const [a, b] = [await admin.connect(), await admin.connect()];
    try {
      await a.query("begin");
      await a.query("set local session_replication_role = replica");
      await a.query("insert into auth.users (id, email) values ($1, $2)", [user, `${user}@example.test`]);
      await addPuzzle(a, GAME, date);
      await addRun(a, user, GAME, date);
      await a.query("commit");

      await a.query("begin");
      const first = await collectDabloons(a, user, date);
      const second = collectDabloons(b, user, date);
      // The second waits on the first's row, not yet committed.
      await expect
        .poll(async () => (await admin.query("select from pg_stat_activity where wait_event_type = 'Lock' and query like '%dabloon_ledger%'")).rowCount)
        .toBe(1);
      await a.query("commit");
      expect(first).toMatchObject({ balance: 10, unseen: [{ reason: "daily", day: date, amount: 10 }] });
      expect(await second).toEqual(first);
    } finally {
      await a.query("rollback");
      a.release();
      b.release();
      await admin.query("delete from auth.users where id = $1", [user]);
      await admin.query("delete from private.puzzle where game_id = $1 and puzzle_date = $2::date", [GAME.id, date]);
    }
  });
});
