// The admin's work on Fragments' days (docs/milestones/M16-16c-a-day-of-game-2.md; M40-draft-days-on-the-site.md): days drawn from the
// dictionary's counts, one part of a day drawn again, and the rules a day from the page is held to before it is approved.
import { randomUUID } from "node:crypto";
import { drawSubstringDay, fitsRound, redraw, type SetStats } from "@/content/substring-draw";
import { checkSubstringDay, readSubstringDay, setsNear, type SubstringDay } from "@/content/substrings";
import type { Db } from "@/lib/db";
import { AppError } from "@/lib/http";
import { STATUS } from "@/lib/status";
import { SUBSTRINGS_ID } from "@/platform/game";
import type { HeldDay } from "./clock-days";
import { approvedFrom } from "./puzzles";
import type { SubstringDayView, SubstringDraft } from "./substring-sets";

// How many words hold each set of letters, as the last dictionary load counted them (private.count_substring_sets).
export async function readStats(db: Db): Promise<SetStats> {
  const { rows } = await db.query<{ letters: string; words: number; everyday: number }>("select letters, words, everyday from private.substring_set");
  return new Map(rows.map(({ letters, words, everyday }) => [letters, { words, everyday }]));
}

type SetsDay = Pick<SubstringDay, "date" | "rounds">;

// The sets of every day there is, for the repeat gap.
export async function usedSets(db: Db): Promise<SetsDay[]> {
  return (await db.query<SetsDay>("select puzzle_date::text as date, content -> 'rounds' as rounds from private.puzzle where game_id = $1", [SUBSTRINGS_ID])).rows;
}

// The same with the days the page holds in place of the approved ones of their dates.
const withHeld = (days: SetsDay[], held: HeldDay[]): SetsDay[] => [
  ...days.filter((d) => !held.some((h) => h.date === d.date)),
  ...held.map((h) => ({ date: h.date, rounds: h.used })),
];

// A set the dictionary no longer holds, under a day approved before a new load, counts none.
const shown = (day: SubstringDay, stats: SetStats): SubstringDraft => ({
  date: day.date,
  rounds: day.rounds.map((letters) => ({ letters, ...(stats.get(letters) ?? { words: 0, everyday: 0 }) })),
  bonusLetter: day.bonus_letter,
});

export async function listSubstringDays(db: Db): Promise<SubstringDayView[]> {
  const days = await approvedFrom<SubstringDay>(db, SUBSTRINGS_ID);
  if (days.length === 0) return [];
  const stats = await readStats(db);
  return days.map(({ content, ...state }) => ({ ...shown(content, stats), ...state }));
}

// A day for each date, oldest first, each drawn with the ones before it counted as used.
export async function draftSubstringDays(db: Db, dates: string[], held: HeldDay[]): Promise<SubstringDraft[]> {
  const stats = await readStats(db);
  let used = withHeld(await usedSets(db), held);
  return [...dates].sort().map((date) => {
    const day = drawSubstringDay(randomUUID(), date, stats, setsNear(date, used));
    if (!day) throw new AppError("no_letters_drawn", STATUS.serviceUnavailable);
    used = [...used.filter((d) => d.date !== date), day];
    return shown(day, stats);
  });
}

export async function redrawSubstringDay(db: Db, day: SubstringDay, which: number | "bonus", held: HeldDay[]): Promise<SubstringDraft> {
  const stats = await readStats(db);
  const next = redraw(randomUUID(), day, which, stats, setsNear(day.date, withHeld(await usedSets(db), held)));
  if (!next) throw new AppError("no_letters_drawn", STATUS.serviceUnavailable);
  return shown(next, stats);
}

// A day from the page, held to its format: the day, or what is wrong with it.
export function parseSubstringDay(data: unknown): { day: SubstringDay } | { problems: string[] } {
  const { day, errors } = readSubstringDay("the day", data);
  if (!day) return { problems: errors };
  const problems = checkSubstringDay("the day", day);
  return problems.length ? { problems } : { day };
}

// What the picker keeps to and the format doesn't say: each round's band of words, and no set used within the repeat gap.
export async function drawProblems(db: Db, day: SubstringDay): Promise<string[]> {
  const stats = await readStats(db);
  const near = setsNear(day.date, await usedSets(db));
  return day.rounds.flatMap((set, i) => [
    ...(fitsRound(i, set, stats) ? [] : [`round ${i + 1}: "${set}" doesn't fit the round`]),
    ...(near.has(set) ? [`round ${i + 1}: "${set}" is used on a day too near`] : []),
  ]);
}
