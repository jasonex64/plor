// Today's puzzle for the e2e tests that play: the fixture day (src/test/answer-fixture.ts), added under today's date and removed
// again by removePuzzle.
import type { Pool } from "pg";
import { fixtureClockDay, loadFixtureBase } from "../src/test/answer-fixture";

// created: the date of the fixture day this added.
export type TodayPuzzle = { created: string };

// Today as a day on a clock (format 4; src/test/answer-fixture.ts, fixtureClockDay): the fixture's first three questions, under today's
// date. The day must be free. Removed by removePuzzle.
export async function todayPuzzle(db: Pool): Promise<TodayPuzzle> {
  const { rows } = await db.query<{ today: string; taken: boolean }>(
    "select private.today()::text as today, exists (select from private.puzzle where game_id = 'offbeat' and puzzle_date = private.today()) as taken",
  );
  const { today, taken } = rows[0];
  if (taken) throw new Error(`${today} has a puzzle already; the e2e tests need it free for the fixture day`);
  await db.query("insert into private.puzzle (game_id, puzzle_date, content) values ('offbeat', $1::date, $2)", [today, fixtureClockDay(today, await loadFixtureBase(db))]);
  return { created: today };
}

// Run after the players are deleted (a run references its puzzle).
export async function removePuzzle(db: Pool, puzzle: TodayPuzzle): Promise<void> {
  await db.query("delete from private.puzzle where game_id = 'offbeat' and puzzle_date = $1::date", [puzzle.created]);
}

// What the admin is told while tomorrow lacks a game (src/app/admin/puzzle-dates.ts, tomorrowWarning).
export const TOMORROW_WARNING = "Tomorrow isn't ready";
