// The admin's work on Tilt's days (docs/milestones/M28-letter-values.md, 28a). A day is drawn on the page and approved there, as its
// values are its whole answer and the repo is public (DECISIONS.md, Game 3). A drawn day is stored nowhere until
// private.approve_puzzle writes it, its values in a table this role can't read.
import { randomUUID } from "node:crypto";
import { drawLetterValuesDay, wordWorth } from "@/content/letter-values";
import type { Db } from "@/lib/db";
import { AppError } from "@/lib/http";
import { STATUS } from "@/lib/status";
import { LETTER_VALUES } from "@/platform/game";
import type { LetterValuesDayView, LetterValuesDraw } from "./letter-values-day";
import { approvedFrom } from "./puzzles";

export async function listLetterValuesDays(db: Db): Promise<LetterValuesDayView[]> {
  const days = await approvedFrom<Pick<LetterValuesDayView, "clue" | "target" | "given">>(db, LETTER_VALUES.id);
  return days.map(({ content: { clue, target, given }, ...state }) => ({ ...state, clue, target, given }));
}

export async function draftLetterValuesDays(db: Db, userId: string, dates: string[]): Promise<LetterValuesDraw[]> {
  const { rows } = await db.query<{ words: string[] }>("select private.everyday_words($1) as words", [userId]);
  return dates.map((date) => {
    const drawn = drawLetterValuesDay(randomUUID(), date, rows[0].words);
    if (!drawn) throw new AppError("no_day_drawn", STATUS.serviceUnavailable);
    return { date, ...drawn, target: wordWorth(drawn.day.clue, drawn.day.values) };
  });
}
