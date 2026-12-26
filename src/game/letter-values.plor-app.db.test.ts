// A run of Tilt as plor_app really plays it (docs/milestones/M28-letter-values.md, 28b): its grants and policies, what each state
// shows, midnight, and two guesses at once. Locally the routes connect as postgres, so this file switches to
// plor_app as src/game/clock-runs.plor-app.db.test.ts does. Every test is rolled back but the two-connections one. The
// judge's own rules are in supabase/tests/letter_values_runs.test.sql.
import { randomBytes, randomUUID } from "node:crypto";
import { Pool, type PoolClient } from "pg";
import { afterAll, describe, expect, it } from "vitest";
import { LETTER_VALUES_GUESSES, LETTER_VALUES_POINTS } from "@/config/tunables";
import { toldValues } from "@/app/tilt-notes";
import { hashKey } from "@/lib/auth-limits";
import type { Db } from "@/lib/db";
import { LETTER_VALUES } from "@/platform/game";
import { guessLetterValues, letterValuesState, guestLetterSide, playerLetterSide, startLetterValuesRun, type LetterSide } from "./letter-values-runs";
import { localStack } from "../../scripts/slot.ts";

const admin = new Pool({ connectionString: localStack().adminDatabaseUrl, max: 4 });
afterAll(() => admin.end());

// Every letter is worth 2, but z 5 and q 9: "triangle" is 16.
const VALUES = { ...Object.fromEntries([..."abcdefghijklmnopqrstuvwxyz"].map((l) => [l, 2])), z: 5, q: 9 };
const WORDS = ["zqzqb", "zqzqc", "zqzqd", "zqa", "bb", "bbb", "bbbb", "bbbbb", "bbbbbb", "zan"];

// more: a day drawn since 28j says how high its letters go.
async function addDay(client: Db, date: string, more: { top?: number } = {}): Promise<void> {
  const content = { ...more, format: 1, game_id: LETTER_VALUES.id, date, clue: "triangle", target: 16, given: { a: 2, n: 2, t: 2 } };
  await client.query("insert into private.puzzle (game_id, puzzle_date, content) values ($1, $2::date, $3)", [LETTER_VALUES.id, date, content]);
  await client.query("insert into private.letter_values_key (puzzle_date, letter_values) values ($1::date, $2)", [date, VALUES]);
}
const addWords = (client: Db) =>
  client.query("insert into private.dictionary_word (word_key, spelling, plain) select w, w, w from unnest($1::text[]) w on conflict do nothing", [WORDS]);

type Day = { client: PoolClient; today: string; asOwner: (sql: string, params?: unknown[]) => Promise<void> };

async function onDay(fn: (d: Day) => Promise<void>): Promise<void> {
  const client = await admin.connect();
  try {
    await client.query("begin");
    const today = (await client.query<{ d: string }>("select private.today()::text as d")).rows[0].d;
    await client.query("delete from private.puzzle where game_id = $1", [LETTER_VALUES.id]);
    await addDay(client, today);
    await addWords(client);
    await client.query("set local role plor_app");
    await fn({
      client,
      today,
      asOwner: async (sql, params) => {
        await client.query("reset role");
        await client.query(sql, params);
        await client.query("set local role plor_app");
      },
    });
  } finally {
    await client.query("rollback");
    client.release();
  }
}

const SIDES: [string, (d: Day) => Promise<LetterSide>][] = [
  [
    "a player",
    async (d) => {
      const id = randomUUID();
      await d.asOwner("insert into auth.users (id, email) values ($1, $2)", [id, `${id}@example.test`]);
      return playerLetterSide(id);
    },
  ],
  ["a guest", async () => guestLetterSide(hashKey(randomBytes(20).toString("hex")))],
];

// The wait between guesses, passed.
const waited = async (d: Day) => {
  await d.asOwner("update private.letter_guess set created_at = created_at - interval '1 second'");
  await d.asOwner("update private.guest_letter_guess set created_at = created_at - interval '1 second'");
};

// The page works letters out (toldValues) and the database, to reveal another one, must say the same of the same words.
it("the database and the page agree on which letters the totals tell", async () => {
  const letters = "etaoinshrdlu";
  let seed = 7;
  const pick = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
  const word = () => Array.from({ length: 2 + pick(4) }, () => letters[pick(letters.length)]).join("");
  const weigh = (w: string) => [...w].reduce((sum, l) => sum + (letters.indexOf(l) % 9) + 1, 0);
  let some = 0;
  for (let run = 0; run < 60; run++) {
    const words = Array.from({ length: 2 + pick(9) }, word);
    const clue = "sundial";
    const told = toldValues({ clue, target: weigh(clue), given: { a: weigh("a") }, values: null, guesses: words.map((w) => ({ word: w, total: weigh(w), revealed: null })) });
    for (const [l, value] of Object.entries(told)) expect(value).toBe(weigh(l));
    const { rows } = await admin.query<{ told: string[] }>("select private.letters_told('{a}', $1) as told", [[clue, ...words]]);
    expect(rows[0].told.toSorted()).toEqual(["a", ...Object.keys(told)].toSorted());
    if (Object.keys(told).length > 0 && Object.keys(told).length < letters.length - 1) some++;
  }
  // Runs that tell some letters and not others, or the sameness would show little.
  expect(some).toBeGreaterThan(20);
});

describe.each(SIDES)("%s's run of Tilt", (_name, sideOf) => {
  it("shows the day only once started, each guess with its total, and the values only once won", async () => {
    await onDay(async (d) => {
      const side = await sideOf(d);
      expect(await letterValuesState(d.client, side)).toEqual({ date: d.today, status: "not_started", top: 9, clue: null, target: null, given: null, guesses: [], points: 1000, values: null });
      const started = await startLetterValuesRun(d.client, side);
      const open = { date: d.today, status: "in_progress", top: 9, clue: "triangle", target: 16, given: { a: 2, n: 2, t: 2 }, guesses: [], points: 1000, values: null };
      expect(started).toEqual(open);
      expect(await startLetterValuesRun(d.client, side)).toEqual(open);

      expect(await guessLetterValues(d.client, side, d.today, "hello?")).toEqual({ outcome: "not_a_word", run: open });
      const high = await guessLetterValues(d.client, side, d.today, "Zqzq-B");
      expect(high).toEqual({ outcome: "counted", run: { ...open, guesses: [{ word: "zqzqb", total: 30, revealed: null }] } });
      expect(await guessLetterValues(d.client, side, d.today, "zqzqb")).toEqual({ outcome: "repeat", run: high.run });
      await waited(d);
      const won = await guessLetterValues(d.client, side, d.today, "zqa");
      expect(won).toEqual({ outcome: "counted", run: { ...open, status: "won", guesses: [{ word: "zqzqb", total: 30, revealed: null }, { word: "zqa", total: 16, revealed: null }], values: VALUES } });
      expect(await letterValuesState(d.client, side)).toEqual(won.run);
      expect(await guessLetterValues(d.client, side, d.today, "zqzqc")).toEqual({ outcome: "over", run: won.run });
    });
  });

  // The free misses are counted twice, by the points here and by the database's reveals, so this holds the two together.
  it("costs nothing for the free misses, which reveal nothing; each after them costs points and reveals a letter", async () => {
    await onDay(async (d) => {
      const side = await sideOf(d);
      await startLetterValuesRun(d.client, side);
      for (let miss = 1; miss <= LETTER_VALUES_POINTS.freeMisses; miss++) {
        const { run } = await guessLetterValues(d.client, side, d.today, "b".repeat(miss + 1));
        expect(run.guesses.at(-1)).toEqual({ word: "b".repeat(miss + 1), total: (miss + 1) * 2, revealed: null });
        expect(run.points).toBe(1000);
        await waited(d);
      }
      // The misses' totals tell B, so Z or Q is revealed; nothing else of the day's values comes with it.
      const { run } = await guessLetterValues(d.client, side, d.today, "zqzqb");
      expect(run.guesses.at(-1)).toMatchObject({ word: "zqzqb", total: 30 });
      expect([{ letter: "z", value: 5 }, { letter: "q", value: 9 }]).toContainEqual(run.guesses.at(-1)!.revealed);
      // The page works the other one out, and the database knows that it does: the next miss, with no letter of its own left, reveals
      // one from outside it (28i). A miss that costs points always tells something.
      expect(toldValues(run)).toEqual({ b: 2, z: 5, q: 9 });
      await waited(d);
      const again = await guessLetterValues(d.client, side, d.today, "zan");
      expect(again.run.guesses.at(-1)).toEqual({ word: "zan", total: 9, revealed: { letter: expect.stringMatching(/^[eoishrdlucmfwyp]$/), value: 2 } });
      expect(run).toMatchObject({ status: "in_progress", points: 950, given: { a: 2, n: 2, t: 2 }, values: null });
      await waited(d);
      const won = await guessLetterValues(d.client, side, d.today, "zqa");
      expect(won.run).toMatchObject({ status: "won", points: 900 });
      expect(won.run.guesses.at(-1)!.revealed).toBeNull();
    });
  });

  // The limit is counted twice, by the page and by the database, so this holds the two together.
  it("ends with its last guess, for no points and with the values shown", async () => {
    await onDay(async (d) => {
      const side = await sideOf(d);
      await d.asOwner("delete from private.puzzle where game_id = $1", [LETTER_VALUES.id]);
      await d.client.query("reset role");
      await addDay(d.client, d.today, { top: 7 });
      await d.client.query("set local role plor_app");
      expect(await startLetterValuesRun(d.client, side)).toMatchObject({ top: 7 });
      await d.asOwner(
        `insert into private.${side.guess} (${side.keyColumn}, puzzle_date, guess_no, word_key, word, total, created_at)
         select $1, $2::date, n, 'miss' || n, 'miss' || n, 99, now() - interval '1 minute' from generate_series(1, $3::int) n`,
        [side.key, d.today, LETTER_VALUES_GUESSES - 1],
      );
      expect(await letterValuesState(d.client, side)).toMatchObject({ status: "in_progress", points: 300, values: null });
      const { outcome, run } = await guessLetterValues(d.client, side, d.today, "zqzqb");
      expect(outcome).toBe("counted");
      expect(run).toMatchObject({ status: "lost", points: 0, values: VALUES });
      await waited(d);
      expect(await guessLetterValues(d.client, side, d.today, "zqa")).toEqual({ outcome: "over", run });
    });
  });

  // Runs from before the limit can be longer than it.
  it.each([
    ["a run with more misses than the limit is over", 99, { status: "lost", points: 0, values: VALUES }],
    ["a win on a guess past the limit stays a win, with its points", 16, { status: "won", points: LETTER_VALUES_POINTS.floor, values: VALUES }],
  ])("%s", async (_what, last, expected) => {
    await onDay(async (d) => {
      const side = await sideOf(d);
      await startLetterValuesRun(d.client, side);
      await d.asOwner(
        `insert into private.${side.guess} (${side.keyColumn}, puzzle_date, guess_no, word_key, word, total, created_at)
         select $1, $2::date, n, 'miss' || n, 'miss' || n, case when n = 25 then $3::int else 99 end, now() - interval '1 minute' from generate_series(1, 25) n`,
        [side.key, d.today, last],
      );
      const run = await letterValuesState(d.client, side);
      expect(run).toMatchObject(expected);
      const view = side.run === "run" ? "run_status" : "guest_run_status";
      const { rows } = await d.client.query<{ status: string }>(`select status from private.${view} where ${side.keyColumn} = $1 and game_id = $2`, [side.key, LETTER_VALUES.id]);
      expect(rows).toEqual([{ status: "survived" }]);
      expect(await guessLetterValues(d.client, side, d.today, "zqa")).toEqual({ outcome: "over", run });
    });
  });

  it("goes on after its midnight, but for no points", async () => {
    await onDay(async (d) => {
      const side = await sideOf(d);
      const yesterday = (await d.client.query<{ d: string }>("select (private.today() - 1)::text as d")).rows[0].d;
      await d.client.query("reset role");
      await addDay(d.client, yesterday);
      await d.client.query("set local role plor_app");
      await d.client.query(`insert into private.${side.run} (${side.keyColumn}, game_id, puzzle_date) values ($1, $2, $3::date)`, [side.key, LETTER_VALUES.id, yesterday]);
      const late = await guessLetterValues(d.client, side, yesterday, "zqzqb");
      expect(late.run).toMatchObject({ date: yesterday, status: "in_progress", points: 0 });
      await waited(d);
      expect((await guessLetterValues(d.client, side, yesterday, "zqa")).run).toMatchObject({ status: "won", points: 0 });
      // Today's is a run of its own.
      expect(await letterValuesState(d.client, side)).toMatchObject({ date: d.today, status: "not_started" });
    });
  });

  it("keeps the points of a win made in time once its day is over", async () => {
    await onDay(async (d) => {
      const side = await sideOf(d);
      const yesterday = (await d.client.query<{ d: string }>("select (private.today() - 1)::text as d")).rows[0].d;
      await d.client.query("reset role");
      await addDay(d.client, yesterday);
      await d.client.query(`insert into private.${side.run} (${side.keyColumn}, game_id, puzzle_date) values ($1, $2, $3::date)`, [side.key, LETTER_VALUES.id, yesterday]);
      await d.client.query(
        `insert into private.${side.guess} (${side.keyColumn}, puzzle_date, guess_no, word_key, word, total, created_at)
         select $1, $2::date, n, w, w, t, ($2::date::timestamp at time zone 'America/Los_Angeles') + interval '1 hour' from (values (1, 'zqzqb', 30), (2, 'zqa', 16)) v(n, w, t)`,
        [side.key, yesterday],
      );
      await d.client.query("set local role plor_app");
      // A guess after the win is refused, and answers with that day's run.
      expect(await guessLetterValues(d.client, side, yesterday, "zqzqc")).toMatchObject({ outcome: "over", run: { status: "won", points: 1000 } });
    });
  });

  it("refuses a guess without a run on that day, and text over the limit", async () => {
    await onDay(async (d) => {
      const side = await sideOf(d);
      // A guest's run is deleted once its day is over, so their code says the run is over (DECISIONS.md, Guest play).
      const noRun = side.keyColumn === "user_id" ? { code: "no_run", status: 404 } : { code: "run_over", status: 409 };
      await expect(guessLetterValues(d.client, side, d.today, "zqa")).rejects.toMatchObject(noRun);
      await startLetterValuesRun(d.client, side);
      await expect(guessLetterValues(d.client, side, "2020-01-01", "zqa")).rejects.toMatchObject(noRun);
      await expect(guessLetterValues(d.client, side, d.today, "z".repeat(41))).rejects.toMatchObject({ code: "text_invalid" });
    });
  });

  it("can't start, and has no state, on a day with no puzzle", async () => {
    await onDay(async (d) => {
      const side = await sideOf(d);
      await d.asOwner("delete from private.puzzle where game_id = $1", [LETTER_VALUES.id]);
      expect(await letterValuesState(d.client, side)).toBeNull();
      await expect(startLetterValuesRun(d.client, side)).rejects.toMatchObject({ code: "no_puzzle_today" });
    });
  });
});

describe.each(["a player", "a guest"])("two guesses at once from %s", (who) => {
  it("are judged one after the other: one counts, the same word again is a repeat and another word waits", async () => {
    const day = (await admin.query<{ d: string }>("select (private.today() + 451)::text as d")).rows[0].d;
    const id = randomUUID();
    const side = who === "a player" ? playerLetterSide(id) : guestLetterSide(hashKey(id));
    if (who === "a player") await admin.query("insert into auth.users (id, email) values ($1, $2)", [id, `${id}@example.test`]);
    try {
      await addDay(admin, day);
      await addWords(admin);
      await admin.query(`insert into private.${side.run} (${side.keyColumn}, game_id, puzzle_date) values ($1, $2, $3::date)`, [side.key, LETTER_VALUES.id, day]);
      const same = await Promise.all(Array.from({ length: 4 }, () => guessLetterValues(admin, side, day, "zqzqb")));
      expect(same.map((g) => g.outcome).sort()).toEqual(["counted", "repeat", "repeat", "repeat"]);
      await admin.query(`update private.${side.guess} set created_at = created_at - interval '1 second' where ${side.keyColumn} = $1`, [side.key]);
      const both = await Promise.all(["zqzqc", "zqzqd"].map((w) => guessLetterValues(admin, side, day, w)));
      expect(both.map((g) => g.outcome).sort()).toEqual(["counted", "locked"]);
      const kept = await admin.query(`select guess_no from private.${side.guess} where ${side.keyColumn} = $1 order by guess_no`, [side.key]);
      expect(kept.rows).toEqual([{ guess_no: 1 }, { guess_no: 2 }]);
    } finally {
      await admin.query("delete from auth.users where id = $1", [id]);
      await admin.query("delete from private.guest_run where token_hash = $1", [side.key]);
      await admin.query("delete from private.puzzle where game_id = $1 and puzzle_date = $2::date", [LETTER_VALUES.id, day]);
      await admin.query("delete from private.dictionary_word where word_key = any($1)", [WORDS]);
    }
  });
});
