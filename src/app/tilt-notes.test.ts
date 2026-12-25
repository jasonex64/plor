// What Tilt's screen works out on the device (docs/milestones/M28-letter-values.md, "A run"): the notes and their saved copy, what a
// letter shows, the typed word's running total, and how far the board tips.
import { describe, expect, it } from "vitest";
import { boardAngle, landsAt, letterValue, listed, noted, readNotes, runningTotal, savedNotes, tileRows, toggleNote } from "./tilt-notes";

const DAY = "2026-12-24";

describe("notes", () => {
  it("mark a number on a letter, in order, and take it off again", () => {
    const one = toggleNote(toggleNote({}, "e", 3), "e", 1);
    expect(one).toEqual({ e: [1, 3] });
    expect(toggleNote(one, "e", 3)).toEqual({ e: [1] });
    expect(toggleNote({ e: [1] }, "e", 1)).toEqual({ e: [] });
  });

  it("come back from their saved copy on their own day, and on no other", () => {
    const saved = savedNotes(DAY, { e: [1, 3], q: [9] });
    expect(readNotes(saved, DAY)).toEqual({ e: [1, 3], q: [9] });
    expect(readNotes(saved, "2026-12-25")).toEqual({});
    expect(readNotes(null, DAY)).toEqual({});
  });

  it("are empty when the saved copy isn't one of ours", () => {
    for (const saved of ["", "not json", "null", "[]", `{"date":"${DAY}"}`, `{"date":"${DAY}","notes":{"e":"1"}}`, `{"date":"${DAY}","notes":{"e":[12]}}`, `{"date":"${DAY}","notes":{"é":[1]}}`]) {
      expect(readNotes(saved, DAY)).toEqual({});
    }
  });

  it("show in full up to three numbers, then the first two", () => {
    expect([[], [4], [1, 2, 3], [1, 2, 3, 4]].map(noted)).toEqual(["", "4", "123", "12…"]);
  });
});

describe("letterValue", () => {
  const run = { given: { a: 4 }, values: null, guesses: [] };
  it("is a given letter's value, or a letter's only note, which is a guess", () => {
    expect(letterValue("a", run, { a: [9] })).toEqual({ value: 4, from: "given" });
    expect(letterValue("e", run, { e: [2] })).toEqual({ value: 2, from: "note" });
    expect(letterValue("e", run, { e: [2, 3] })).toBeNull();
    expect(letterValue("e", run, {})).toBeNull();
  });
  it("is the real value once the run is won, whatever was noted, and a given letter's is still a given one", () => {
    const won = { given: { a: 4 }, values: { a: 4, e: 7 }, guesses: [] };
    expect(letterValue("e", won, { e: [2] })).toEqual({ value: 7, from: "told" });
    expect(letterValue("a", won, {})).toEqual({ value: 4, from: "given" });
  });
  it("is the real value of a letter a miss revealed, whatever was noted", () => {
    const missed = { ...run, guesses: [{ revealed: null }, { revealed: { letter: "e", value: 7 } }] };
    expect(letterValue("e", missed, { e: [2] })).toEqual({ value: 7, from: "told" });
    expect(letterValue("t", missed, {})).toBeNull();
  });
});

describe("runningTotal", () => {
  const value = (l: string) => ({ a: 4, t: 7 })[l] ?? null;
  it("adds up the letters known, with a plus when some aren't, and says nothing when none are", () => {
    expect(runningTotal("tat", value)).toBe("18");
    expect(runningTotal("tate", value)).toBe("18+");
    expect(runningTotal("e", value)).toBe("");
    expect(runningTotal("", value)).toBe("");
  });
});

describe("listed", () => {
  const guesses = [{ word: "stamps", total: 30 }, { word: "tea", total: 12 }, { word: "planet", total: 28 }, { word: "ate", total: 12 }];
  const shown = (by: "order" | "length") => listed(guesses, by).map((g) => `${g.no} ${g.word}`);
  it("numbers the guesses as they were made", () => {
    expect(shown("order")).toEqual(["1 stamps", "2 tea", "3 planet", "4 ate"]);
  });
  it("puts the shortest first by length, keeping each guess's number and the order within a length", () => {
    expect(shown("length")).toEqual(["2 tea", "4 ate", "1 stamps", "3 planet"]);
  });
});

describe("tileRows", () => {
  it("splits a word into rows of five at most, the fuller ones at the foot", () => {
    expect(tileRows("")).toEqual([]);
    expect(tileRows("stamp")).toEqual(["stamp"]);
    expect(tileRows("planet")).toEqual(["pla", "net"]);
    expect(tileRows("sandwiches")).toEqual(["sandw", "iches"]);
    expect(tileRows("applesauces")).toEqual(["app", "lesa", "uces"]);
  });
});

describe("boardAngle", () => {
  it("is level at the target, tips down on the heavier side, and stops at 8 degrees", () => {
    expect(boardAngle(35, 35)).toBe(0);
    expect(boardAngle(37, 35)).toBeCloseTo(1.4);
    expect(boardAngle(30, 35)).toBeCloseTo(-3.5);
    expect(boardAngle(90, 35)).toBe(8);
    expect(boardAngle(0, 35)).toBe(-8);
  });
});

describe("a word's landing", () => {
  it("is one block after another, all of them down before the board is level, however long the word", () => {
    for (const letters of [1, 2, 7, 14, 28]) {
      const times = Array.from({ length: letters }, (_, i) => landsAt(i, letters));
      expect(times[0]).toBe(0);
      expect(times.every((t, i) => i === 0 || t > times[i - 1])).toBe(true);
      // Level 0.6 seconds after the word lets go, of which the fall is 0.18 (toy.module.css, .landing).
      expect(times.at(-1)! + 0.18).toBeLessThan(0.6);
    }
  });
});
