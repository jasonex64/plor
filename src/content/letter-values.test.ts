// Tilt's day (src/content/letter-values.ts): the format's rules one broken at a time, then the draw over 1,000 seeds.
import { describe, expect, it } from "vitest";
import { LETTER_VALUES_DAY } from "../config/tunables.ts";
import { checkLetterValuesDay, drawLetterValuesDay, wordWorth, type LetterValuesDay } from "./letter-values.ts";

const LETTERS = "abcdefghijklmnopqrstuvwxyz";
const valuesOf = (worth: (i: number) => number) => Object.fromEntries([...LETTERS].map((l, i) => [l, worth(i)]));
const valid = (): LetterValuesDay => ({
  format: 1,
  game_id: "letter-values",
  date: "2027-01-05",
  clue: "planets",
  top: 7,
  values: valuesOf((i) => (i % 7) + 1),
  given: ["a", "s", "t"],
});

describe("checkLetterValuesDay", () => {
  it("passes a good day", () => {
    expect(checkLetterValuesDay(valid())).toEqual([]);
  });

  it.each([
    ["something that isn't an object", [], /JSON object/],
    ["a missing field", { format: 1 }, /missing "clue"/],
    ["an unknown field", { ...valid(), target: 35 }, /unknown field "target"/],
    ["a wrong format", { ...valid(), format: 2 }, /"format" must be 1/],
    ["another game's day", { ...valid(), game_id: "offbeat" }, /"game_id" must be "letter-values"/],
    ["a date that isn't one", { ...valid(), date: "2027-13-01" }, /calendar date/],
    ["a word with a capital", { ...valid(), clue: "Planets" }, /lower-case letters/],
    ["a word too short", { ...valid(), clue: "plan" }, /5 to 7 letters/],
    ["a word too long", { ...valid(), clue: "elephant" }, /5 to 7 letters/],
    ["a word of too few different letters", { ...valid(), clue: "assets" }, /5 different letters/],
    ["another highest value than its letters have", { ...valid(), top: 9 }, /"top" must be 7/],
    ["a letter with no value", { ...valid(), values: { ...valid().values, q: undefined } }, /every letter a to z/],
    ["a value of 0", { ...valid(), values: { ...valid().values, q: 0 } }, /1 to 7/],
    ["a value of 8", { ...valid(), values: { ...valid().values, q: 8 } }, /1 to 7/],
    ["a value that isn't whole", { ...valid(), values: { ...valid().values, q: 2.5 } }, /1 to 7/],
    ["a value for something that isn't a letter", { ...valid(), values: { ...valid().values, é: 3 } }, /every letter a to z/],
    ["two given letters", { ...valid(), given: ["a", "s"] }, /3 different letters/],
    ["a letter given twice", { ...valid(), given: ["a", "a", "s"] }, /3 different letters/],
    ["no given vowel", { ...valid(), given: ["r", "s", "t"] }, /a vowel/],
  ])("refuses %s", (_name, day, message) => {
    expect(checkLetterValuesDay(day).join("\n")).toMatch(message);
  });
});

describe("wordWorth", () => {
  it("adds up a word's letters, a repeated letter each time", () => {
    const values = { ...valuesOf(() => 1), a: 5, p: 2 };
    expect(wordWorth("apple", values)).toBe(5 + 2 + 2 + 1 + 1);
  });
});

// Made-up words, the same on every run: the repo holds no word list. 6,000 of 3 to 10 letters, spread evenly.
function madeUpWords(count: number): string[] {
  let state = 1;
  const next = (n: number) => {
    state = (state * 48271) % 2147483647;
    return state % n;
  };
  return Array.from({ length: count }, () => Array.from({ length: 3 + next(8) }, () => LETTERS[next(26)]).join(""));
}
const WORDS = madeUpWords(6000);

describe("drawLetterValuesDay", () => {
  it("draws the same day from the same seed, and another from another", () => {
    const first = drawLetterValuesDay("seed-1", "2027-01-05", WORDS);
    expect(first).not.toBeNull();
    expect(drawLetterValuesDay("seed-1", "2027-01-05", WORDS)).toEqual(first);
    expect(drawLetterValuesDay("seed-2", "2027-01-05", WORDS)).not.toEqual(first);
  });

  it("draws 1,000 days that all pass the day's rules, each with enough words that work", () => {
    const seen = new Set<number>();
    for (let i = 0; i < 1000; i++) {
      const drawn = drawLetterValuesDay(`seed-${i}`, "2027-01-05", WORDS)!;
      expect(checkLetterValuesDay(drawn.day)).toEqual([]);
      expect(WORDS).toContain(drawn.day.clue);
      const target = wordWorth(drawn.day.clue, drawn.day.values);
      const sorted = (w: string) => [...w].sort().join("");
      const work = WORDS.filter((w) => wordWorth(w, drawn.day.values) === target && sorted(w) !== sorted(drawn.day.clue)).length;
      expect(drawn.works).toBe(work);
      expect(work).toBeGreaterThanOrEqual(LETTER_VALUES_DAY.everydayFloor);
      for (const v of Object.values(drawn.day.values)) seen.add(v);
    }
    expect([...seen].sort()).toEqual([1, 2, 3, 4, 5, 6, 7]);
  }, 30_000);

  it("counts neither the day's word nor its anagrams as words that work", () => {
    // Anagrams of each other are always worth the same, so counting them would make each a day's word.
    const anagrams = Array.from({ length: LETTER_VALUES_DAY.everydayFloor + 1 }, (_, i) => "planets".slice(i % 7) + "planets".slice(0, i % 7));
    expect(drawLetterValuesDay("seed", "2027-01-05", anagrams)).toBeNull();
  });

  it("never draws a listed word as the day's word", () => {
    // The only word long enough is on LDNOOBW's list; with it refused, nothing can be drawn.
    expect(drawLetterValuesDay("seed", "2027-01-05", ["bimbos", ...WORDS.filter((w) => w.length < 5)])).toBeNull();
  });

  it("draws nothing from no words", () => {
    expect(drawLetterValuesDay("seed", "2027-01-05", [])).toBeNull();
  });
});
