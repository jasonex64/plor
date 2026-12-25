// What the admin page and the server share about Fragments' days. No server imports, as the page is client code
// (src/admin/substrings.ts holds the server's side).
import type { SubstringDay } from "@/content/substrings";
import { SUBSTRINGS_ID } from "@/platform/game";
import type { DayState } from "./puzzles";

// A round's letters, how many dictionary words hold them and how many of those are everyday.
export type SubstringRound = { letters: string; words: number; everyday: number };
export type SubstringDraft = { date: string; rounds: SubstringRound[]; bonusLetter: string };
export type SubstringDayView = DayState & SubstringDraft;

// The day as it is approved, from what the page shows.
export const substringContent = ({ date, rounds, bonusLetter }: SubstringDraft): SubstringDay => ({
  format: 1,
  game_id: SUBSTRINGS_ID,
  date,
  rounds: rounds.map((r) => r.letters),
  bonus_letter: bonusLetter,
});
