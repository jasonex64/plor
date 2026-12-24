// The admin's work on Tilt's days (docs/milestones/M28-letter-values.md, 28a). A day is drawn on the page and approved there, as its
// values are its whole answer and the repo is public (DECISIONS.md, Game 3). A drawn day is stored nowhere until
// private.approve_puzzle writes it, its values in a table this role can't read.
import { randomUUID } from "node:crypto";
import { drawLetterValuesDay, wordWorth, type LetterValuesDay } from "@/content/letter-values";
import type { Db } from "@/lib/db";
import { AppError } from "@/lib/http";
import { STATUS } from "@/lib/status";
import { LETTER_VALUES } from "@/platform/game";
import type { LetterValuesDayView, LetterValuesDraw } from "./letter-values-day";
import { problemsOf } from "./puzzles";

// Every approved day from today on, oldest first.
export async function listLetterValuesDays(db: Db): Promise<LetterValuesDayView[]> {
  const { rows } = await db.query<LetterValuesDayView>(
    `select puzzle_date::text as date, content ->> 'clue' as clue, (content -> 'target')::int as target, content -> 'given' as given,
            puzzle_date <= private.today() as started
     from private.puzzle where game_id = $1 and puzzle_date >= private.today() order by puzzle_date`,
    [LETTER_VALUES.id],
  );
  return rows;
}

export async function drawDay(db: Db, userId: string, date: string): Promise<LetterValuesDraw> {
  const { rows } = await db.query<{ words: string[] }>("select private.everyday_words($1) as words", [userId]);
  const drawn = drawLetterValuesDay(randomUUID(), date, rows[0].words);
  if (!drawn) throw new AppError("no_day_drawn", STATUS.serviceUnavailable);
  return { ...drawn, target: wordWorth(drawn.day.clue, drawn.day.values) };
}

export async function approveLetterValuesDay(db: Db, userId: string, day: LetterValuesDay): Promise<string[]> {
  try {
    await db.query("select private.approve_puzzle($1, $2)", [userId, day]);
    return [];
  } catch (err) {
    return problemsOf(err, day.date);
  }
}
