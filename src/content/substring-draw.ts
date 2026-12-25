// Drawing a day of game 2 (docs/milestones/M16-16c-a-day-of-game-2.md, "Numbers"; docs/milestones/M40-draft-days-on-the-site.md): a
// pure function of a seed and how many dictionary words hold each set of letters (private.substring_set). The seed is random, as
// Tilt's is: the repo is public, and a day drawn from its date alone could be worked out before it is played.
import { createHash } from "node:crypto";
import { SUBSTRING_EVERYDAY_FLOOR, SUBSTRING_ROUNDS } from "../config/tunables.ts";
import { isListedWord } from "../game/misses.ts";
import { SUBSTRINGS_ID } from "../platform/game.ts";
import type { SubstringDay } from "./substrings.ts";

export type SetStat = { words: number; everyday: number };
export type SetStats = Map<string, SetStat>;

// Short forms of slurs that no offensive list holds as words (human, 2026-11-07: "Refuse those two (Recommended)").
const REFUSED_SETS = new Set(["abo", "nig"]);
const ALPHABET = [..."abcdefghijklmnopqrstuvwxyz"];

// Whether a round may ask a set: its length, its band of words, the floor of everyday ones, and that it neither spells a listed word nor
// is refused by name.
export function fitsRound(round: number, set: string, stats: SetStats): boolean {
  const { letters, atLeast, below } = SUBSTRING_ROUNDS[round];
  const s = stats.get(set);
  return s !== undefined && set.length === letters && s.words >= atLeast && s.words < below && s.everyday >= SUBSTRING_EVERYDAY_FLOOR && !isListedWord(set) && !REFUSED_SETS.has(set);
}

export const eligibleSets = (round: number, stats: SetStats): string[] => [...stats.keys()].filter((set) => fitsRound(round, set, stats)).sort();

// One of the choices, by a hash of what is being picked; null when there are none.
function pick(label: string, from: string[]): string | null {
  const hash = (choice: string) => createHash("sha256").update(`${label} ${choice}`).digest("hex");
  return from.reduce<{ choice: string; key: string } | null>((best, choice) => {
    const key = hash(choice);
    return best && best.key <= key ? best : { choice, key };
  }, null)?.choice ?? null;
}

// The sets round `round` may ask beside the day's other sets: none used nearby (`near`), inside another or holding another.
const open = (round: number, others: string[], stats: SetStats, near: Set<string>) =>
  eligibleSets(round, stats).filter((set) => !near.has(set) && !others.some((o) => o.includes(set) || set.includes(o)));

const bonusChoices = (rounds: string[]) => ALPHABET.filter((c) => !rounds.some((set) => set.includes(c)));

// A day, or null when a round has no set left under the rules. near: the sets used within the repeat gap (setsNear).
export function drawSubstringDay(seed: string, date: string, stats: SetStats, near: Set<string>): SubstringDay | null {
  const rounds: string[] = [];
  for (let i = 0; i < SUBSTRING_ROUNDS.length; i++) {
    const set = pick(`${seed} round ${i}`, open(i, rounds, stats, near));
    if (set === null) return null;
    rounds.push(set);
  }
  return { format: 1, game_id: SUBSTRINGS_ID, date, rounds, bonus_letter: pick(`${seed} bonus`, bonusChoices(rounds))! };
}

// The day with one round's set, or its bonus letter, drawn again and the rest as it was: never the one it had, and no set holding the
// bonus letter. null when nothing else fits.
export function redraw(seed: string, day: SubstringDay, which: number | "bonus", stats: SetStats, near: Set<string>): SubstringDay | null {
  if (which === "bonus") {
    const letter = pick(`${seed} bonus`, bonusChoices(day.rounds).filter((c) => c !== day.bonus_letter));
    return letter === null ? null : { ...day, bonus_letter: letter };
  }
  const others = day.rounds.filter((_, i) => i !== which);
  const set = pick(`${seed} round ${which}`, open(which, others, stats, near).filter((s) => s !== day.rounds[which] && !s.includes(day.bonus_letter)));
  return set === null ? null : { ...day, rounds: day.rounds.map((r, i) => (i === which ? set : r)) };
}
