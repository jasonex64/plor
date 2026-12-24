// What Tilt's screen works out on the device (docs/milestones/M28-letter-values.md, "A run"): the notes and their saved copy, what a
// letter shows, the typed word's running total, and how far the board tips.
import { describe, expect, it } from "vitest";
import { boardAngle, knownValue, noted, readNotes, runningTotal, savedNotes, tileRows, toggleNote } from "./tilt-notes";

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

describe("knownValue", () => {
  const run = { given: { a: 4 }, values: null };
  it("is a given letter's value, or a letter's only note", () => {
    expect(knownValue("a", run, { a: [9] })).toBe(4);
    expect(knownValue("e", run, { e: [2] })).toBe(2);
    expect(knownValue("e", run, { e: [2, 3] })).toBeNull();
    expect(knownValue("e", run, {})).toBeNull();
  });
  it("is the real value once the run is won, whatever was noted", () => {
    expect(knownValue("e", { given: { a: 4 }, values: { a: 4, e: 7 } }, { e: [2] })).toBe(7);
  });
});

describe("runningTotal", () => {
  const known = (l: string) => ({ a: 4, t: 7 })[l] ?? null;
  it("adds up the letters known, and says when some aren't", () => {
    expect(runningTotal("tat", known)).toBe("18");
    expect(runningTotal("tate", known)).toBe("18+?");
    expect(runningTotal("e", known)).toBe("0+?");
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
