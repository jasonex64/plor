// What Fragments says when a round ends (src/app/fragments-lines.ts): which points get which tier, by the real scoring,
// and that a run never hears a line twice.
import { describe, expect, it } from "vitest";
import { SUBSTRING_ROUNDS } from "@/config/tunables";
import type { PlayedRound } from "@/game/substring-state";
import { bonusPoints, wordPoints } from "@/game/substring-scoring";
import { LINES, lineFor, tierOf } from "./fragments-lines";

const played = (word: string | null, letters = "ab"): PlayedRound => ({ letters, word, points: word ? wordPoints(word) : 0, bonus: word ? bonusPoints(word, "j") : 0, examples: [] });
const long = (length: number) => "a".repeat(length);

describe("tierOf", () => {
  it("goes up with a word's length", () => {
    expect([3, 7, 8, 9, 10, 13, 14, 15, 16, 30].map((n) => tierOf(played(long(n))))).toEqual(["steady", "steady", "good", "good", "great", "great", "huge", "huge", "unreal", "unreal"]);
  });

  it("counts the bonus letter's points", () => {
    expect([3, 7, 8, 10, 11].map((n) => tierOf(played(`j${long(n - 1)}`)))).toEqual(["great", "great", "huge", "huge", "unreal"]);
  });

  it("is missed with no word", () => {
    expect(tierOf(played(null))).toBe("missed");
  });
});

describe("lineFor", () => {
  it("never says a line twice in a run, whatever the day's first letters", () => {
    for (const first of ["ab", "qk", "zz"]) {
      for (const word of [null, long(4), long(8), long(10), long(14), long(18)]) {
        const run = SUBSTRING_ROUNDS.map(() => played(word, first));
        const said = run.map((_, i) => lineFor(run.slice(0, i + 1)).line);
        expect(new Set(said).size).toBe(SUBSTRING_ROUNDS.length);
      }
    }
  });

  it("says the same thing for the same rounds, and starts elsewhere on another day", () => {
    expect(lineFor([played("abet")])).toEqual(lineFor([played("abet")]));
    expect(lineFor([played("abet")]).line).not.toBe(lineFor([played("acid", "ac")]).line);
  });

  // 26 letters is what fits a 320px phone in the headline's font (measured in a browser at 320, 390 and 1280px).
  it("has no line too long for one line of a phone", () => {
    expect(Object.values(LINES).flat().filter((line) => line.length > 26)).toEqual([]);
    // An unreal one is larger, and the column is narrowest for it where two columns begin (about 390px).
    expect(LINES.unreal.filter((line) => line.length > 22)).toEqual([]);
  });

  it("has no line in two tiers", () => {
    const all = Object.values(LINES).flat();
    expect(new Set(all).size).toBe(all.length);
  });
});
