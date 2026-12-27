// What Fragments says when a round ends (the human, 2026-12-27: "some flavor text would be nice instead of "you just
// played vowel for 10 points" and maybe some better text for extremely high scoring words (a few tiers). even times up
// needs a better text."): a line for the points the word made, or for the clock. The lines are Claude's wording.
import { SUBSTRING_WORD_TIERS } from "@/config/tunables";
import type { SubstringRun } from "@/game/substring-state";

// missed: no word. The rest go up with the round's points, the bonus letter's among them.
export type Tier = "missed" | "steady" | "good" | "great" | "huge" | "unreal";

// Seven a tier, one for each round of a day, so no run hears a line twice (fragments-lines.test.ts). A line fits one line
// of a phone at the headline's size, and says nothing of a word's length up to "great", as a short word with the bonus
// letter gets there too.
export const LINES: Record<Tier, readonly string[]> = {
  missed: ["The clock got there first.", "Out of time. It happens.", "Pencils down!", "The clock wins this one.", "So close. Clock's out.", "Time ran off with it.", "Too late, glue's dry."],
  steady: ["That fits.", "Snug.", "Clean cut.", "Slots right in.", "Tidy work.", "That'll stick.", "Neat little piece."],
  good: ["Now that's a word.", "Crisp edges on that one.", "Oh, nicely done.", "Somebody reads.", "You had that ready.", "Handsome piece.", "Smooth."],
  great: ["That one left a mark.", "Okay, showing off now.", "The scoreboard felt that.", "Frame that one.", "Straight on the fridge.", "Leave some for us.", "Didn't even blink."],
  huge: ["We're out of paper.", "The scissors gave up.", "Get a bigger table.", "Put that in a museum.", "Who just says that?", "That's a whole poster.", "The dictionary's sweating."],
  unreal: ["Okay, who ARE you?", "We need to sit down.", "That can't be legal.", "Retire on that one.", "Get that one tattooed.", "The dictionary quit.", "Unreasonable. Do it again."],
};

export function tierOf(round: { word: string | null; points: number; bonus: number }): Tier {
  if (round.word === null) return "missed";
  const made = round.points + round.bonus;
  const { good, great, huge, unreal } = SUBSTRING_WORD_TIERS;
  return made >= unreal ? "unreal" : made >= huge ? "huge" : made >= great ? "great" : made >= good ? "good" : "steady";
}

// The last round's tier and line. The round's place in the run picks the line, counted on from the day's first letters, so
// the same run always says the same thing, on a reload too, and another day starts elsewhere in the list.
export function lineFor(rounds: SubstringRun["rounds"]): { tier: Tier; line: string } {
  const tier = tierOf(rounds[rounds.length - 1]);
  const day = [...rounds[0].letters].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
  return { tier, line: LINES[tier][(day + rounds.length) % LINES[tier].length] };
}
