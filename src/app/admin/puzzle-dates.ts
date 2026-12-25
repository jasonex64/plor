// Which days have which games' puzzles, for the Puzzles page's row of days and the admin's counts (docs/milestones/
// M40-draft-days-on-the-site.md; M15-15f-fragments-test-run.md, 15f-1, answer 1: one date, every game).
import type { LetterValuesDayView } from "@/admin/letter-values-day";
import type { DayState, DayView } from "@/admin/puzzles";
import type { SubstringDayView } from "@/admin/substring-sets";
import { DRAFT_DAYS_AHEAD } from "@/config/tunables";
import { GAMES, GAME_ID, LETTER_VALUES, SUBSTRINGS_ID, type GameRecord } from "@/platform/game";
import { shiftDay } from "../day-text";

// What GET /api/admin/puzzles lists: each game's approved days from today on.
export type PuzzleDays = { today: string; days: DayView[]; substringDays: SubstringDayView[]; letterValuesDays: LetterValuesDayView[] };

export const daysOf = (puzzles: PuzzleDays): Record<GameRecord["id"], DayState[]> => ({
  [GAME_ID]: puzzles.days,
  [SUBSTRINGS_ID]: puzzles.substringDays,
  [LETTER_VALUES.id]: puzzles.letterValuesDays,
});

// Today and the days the page drafts ahead.
export const draftDates = (today: string): string[] => Array.from({ length: DRAFT_DAYS_AHEAD + 1 }, (_, i) => shiftDay(today, i));

// The dates the page lists: those, and any later one a game has a day for.
export const listedDates = (puzzles: PuzzleDays): string[] =>
  [...new Set([...draftDates(puzzles.today), ...Object.values(daysOf(puzzles)).flatMap((days) => days.map((d) => d.date))])].sort();

// The games with no approved day on a date.
export const missingOn = (puzzles: PuzzleDays, date: string): GameRecord[] => GAMES.filter((g) => !daysOf(puzzles)[g.id].some((d) => d.date === date));

// The coming days that lack a game. Today is left out: it fills itself once somebody plays.
export const openDates = (puzzles: PuzzleDays): string[] => draftDates(puzzles.today).slice(1).filter((date) => missingOn(puzzles, date).length > 0);

// The days after today that have every game.
export const readyDates = (puzzles: PuzzleDays): string[] => listedDates(puzzles).filter((date) => date > puzzles.today && missingOn(puzzles, date).length === 0);

// The admin's warning when a game has no approved day tomorrow (Pacific: the day after the server's today, private.today();
// docs/milestones/M14-14b-6-feel-and-polish.md, design 7, 14b-6f), or null.
export function tomorrowWarning(puzzles: PuzzleDays): { what: string; todo: string } | null {
  const missing = missingOn(puzzles, shiftDay(puzzles.today, 1)).map((g) => g.name);
  if (missing.length === 0) return null;
  return { what: "Tomorrow isn't ready", todo: `No ${missing.join(", ")} yet. A missed game picks its own puzzle.` };
}
