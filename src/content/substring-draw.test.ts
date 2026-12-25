// The draw of a Fragments day (src/content/substring-draw.ts). Counts are hand-made, as the bands run to thousands of words: each
// round gets a pool of sets inside its rule (src/test/substring-sets.ts), and one set per rule sits just outside it.
import { describe, expect, it } from "vitest";
import { SUBSTRING_EVERYDAY_FLOOR, SUBSTRING_ROUNDS } from "../config/tunables.ts";
import { madeStats, poolOf } from "../test/substring-sets.ts";
import { drawSubstringDay, eligibleSets, redraw, type SetStats } from "./substring-draw.ts";
import { checkSubstringDay } from "./substrings.ts";

const DATE = "2026-12-01";
const NONE = new Set<string>();
const draw = (seed = "a", stats = madeStats(), near = NONE) => drawSubstringDay(seed, DATE, stats, near)!;

describe("eligibleSets", () => {
  const round = SUBSTRING_ROUNDS[6];

  it.each([0, 1, 2, 3, 4, 5, 6])("round %i: keeps a set at its band's lower number and just inside its upper, leaves out one just outside each", (i) => {
    const { letters, atLeast, below } = SUBSTRING_ROUNDS[i];
    const names = letters === 2 ? ["qa", "qb", "qc", "qd"] : ["abc", "abd", "abe", "abf"];
    const counted: SetStats = new Map([
      [names[0], { words: atLeast, everyday: 9 }],
      [names[1], { words: atLeast - 1, everyday: 9 }],
    ]);
    // Round 1's band has no upper number (below is Infinity), so there is no "just outside" above it.
    if (below !== Infinity) counted.set(names[2], { words: below, everyday: 9 }).set(names[3], { words: below - 1, everyday: 9 });
    expect(eligibleSets(i, counted)).toEqual(below === Infinity ? [names[0]] : [names[0], names[3]]);
  });

  it("holds the floor of everyday words, the round's length, the names refused, and the listed words", () => {
    const fits = { words: round.atLeast, everyday: SUBSTRING_EVERYDAY_FLOOR };
    const counted: SetStats = new Map([
      ["abe", fits],
      ["abd", { ...fits, everyday: SUBSTRING_EVERYDAY_FLOOR - 1 }],
      ["ab", fits],
      ["abo", fits],
      ["nig", fits],
      ["sex", fits],
      ["sax", fits],
    ]);
    expect(eligibleSets(6, counted)).toEqual(["abe", "sax"]);
  });
});

describe("drawSubstringDay", () => {
  it("makes a day the format accepts, the same for a seed and another for another", () => {
    expect(checkSubstringDay("day", draw())).toEqual([]);
    expect(draw()).toEqual(draw());
    expect(draw("b").rounds).not.toEqual(draw().rounds);
  });

  it("skips a set used nearby, and leaves the other rounds as they were", () => {
    const first = draw();
    const next = draw("a", madeStats(), new Set([first.rounds[6]]));
    expect(next.rounds[6]).not.toBe(first.rounds[6]);
    expect(next.rounds.slice(0, 6)).toEqual(first.rounds.slice(0, 6));
  });

  it("won't let one set sit inside another that day", () => {
    const stats = madeStats();
    for (const set of poolOf(2)) stats.delete(set);
    const fits = { words: SUBSTRING_ROUNDS[2].atLeast, everyday: SUBSTRING_EVERYDAY_FLOOR };
    stats.set("zzz", fits);
    const inner = draw("a", stats).rounds[0];
    stats.delete("zzz");
    stats.set(`${inner}z`, fits);
    expect(drawSubstringDay("a", DATE, stats, NONE)).toBeNull();
    expect(draw("a", stats.set("zzz", fits)).rounds[2]).toBe("zzz");
  });

  it("is null when a round has nothing left", () => {
    expect(drawSubstringDay("a", DATE, new Map(), NONE)).toBeNull();
  });
});

describe("redraw", () => {
  it("draws one round again: another set, the rest kept, and a day the format still accepts", () => {
    const day = draw();
    for (let i = 0; i < day.rounds.length; i++) {
      const next = redraw("b", day, i, madeStats(), NONE)!;
      expect(next.rounds[i]).not.toBe(day.rounds[i]);
      expect({ ...next, rounds: next.rounds.with(i, day.rounds[i]) }).toEqual(day);
      expect(checkSubstringDay("day", next)).toEqual([]);
    }
  });

  it("draws no set that holds the bonus letter, or is used nearby", () => {
    const day = { ...draw(), bonus_letter: "y" };
    const stats = madeStats();
    for (const set of poolOf(6)) stats.delete(set);
    for (const set of ["say", "sat", "sap"]) stats.set(set, { words: SUBSTRING_ROUNDS[6].atLeast, everyday: SUBSTRING_EVERYDAY_FLOOR });
    expect(redraw("b", day, 6, stats, new Set(["sat"]))!.rounds[6]).toBe("sap");
    expect(redraw("b", day, 6, stats, new Set(["sat", "sap"]))).toBeNull();
  });

  it("draws the bonus letter again: another, in no round", () => {
    const day = draw();
    const next = redraw("b", day, "bonus", madeStats(), NONE)!;
    expect(next.rounds).toEqual(day.rounds);
    expect(next.bonus_letter).not.toBe(day.bonus_letter);
    expect(checkSubstringDay("day", next)).toEqual([]);
  });
});
