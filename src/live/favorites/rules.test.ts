// Every card rule of docs/milestones/M33-favorites-live-game.md, "Rules of the cards", by hand.
import { describe, expect, it } from "vitest";
import { roundPlan, scoreTrick, stackFall, stackPoints, stackRevealMs, trickWinners, type Rank, type TrickKind } from "./rules";

const wins = (kind: TrickKind, ...laid: Rank[]) => trickWinners(laid.map((r) => [r]), kind);

describe("a trick", () => {
  it.each<[string, TrickKind, Rank[], number[]]>([
    ["best: 1 beats 2", "best", [2, 1, 5], [1]],
    ["best: everyone tied for the best wins", "best", [2, 3, 2], [0, 2]],
    ["best: the hated card loses to a 5", "best", [6, 5, 6], [1]],
    ["best: with a #1 on the table, every hated card wins", "best", [1, 6, 2, 6], [1, 3]],
    ["best: all hated tie", "best", [6, 6, 6], [0, 1, 2]],
    ["middle: a 3 wins", "middle", [1, 3, 2], [1]],
    ["middle: a 2 and a 4 tie", "middle", [2, 4, 5], [0, 1]],
    ["middle: a 1 and a 5 tie, ahead of the hated card", "middle", [1, 5, 6], [0, 1]],
    ["middle: the hated card has no power over a #1", "middle", [1, 6, 6], [0]],
    ["worst: a 5 beats a 4", "worst", [4, 5, 1], [1]],
    ["worst: the hated card beats them all", "worst", [5, 6, 1], [1]],
    ["odd: the best rank nobody else played", "odd", [1, 1, 3, 4], [2]],
    ["odd: a hated card alone can win", "odd", [1, 1, 6], [2]],
    ["odd: the hated card has no power over a #1", "odd", [1, 6, 2], [0]],
    ["odd: every rank matched, nobody wins", "odd", [2, 2, 5, 5], []],
  ])("%s", (_, kind, laid, winners) => expect(wins(kind, ...laid)).toEqual(winners));

  it("pairs: everyone whose two ranks match wins, two hated cards included", () => {
    expect(trickWinners([[2, 2], [1, 3], [6, 6], [5, 5]], "pairs")).toEqual([0, 2, 3]);
    expect(trickWinners([[1, 6], [1, 3], [6, 5]], "pairs")).toEqual([]);
  });

  it("pays its value, twice for a right Double, and takes it for a wrong one", () => {
    const plays = [
      { ranks: [1 as Rank], double: true },
      { ranks: [1 as Rank], double: false },
      { ranks: [2 as Rank], double: true },
      { ranks: [2 as Rank], double: false },
    ];
    expect(scoreTrick(plays, "best", 2).map((r) => r.points)).toEqual([4, 2, -2, 0]);
  });

  it("is worth 1 in round 1 and 2 in round 2, and Pairs is half as many worth twice that", () => {
    expect(roundPlan(0, "best")).toEqual({ tricks: 4, need: 1, value: 1 });
    expect(roundPlan(1, "odd")).toEqual({ tricks: 4, need: 1, value: 2 });
    expect(roundPlan(1, "pairs")).toEqual({ tricks: 2, need: 2, value: 4 });
  });
});

describe("the Stack", () => {
  it.each<[Rank[], number | null, number]>([
    [[1, 2], null, 2],
    [[3, 3, 3], null, 4],
    [[1, 2, 5, 6], null, 7],
    [[1, 1, 2, 4, 6], null, 11],
    [[1, 2, 3, 4, 5, 6], null, 16],
    [[2, 1], 1, 0],
    [[1, 2, 6, 5, 6, 6], 3, 0],
  ])("%j falls at %s and pays %i", (ranks, fall, points) => {
    expect(stackFall(ranks)).toBe(fall);
    expect(stackPoints(ranks, "big")).toBe(points);
    expect(stackPoints(ranks, "small")).toBe(Math.ceil(points / 2));
  });

  it("is revealed for as long as its longest standing stack takes", () => {
    // The mock's pauses, by hand: 2200 before; two cards at 900 + 650 and 1160 + 650; one settle of 1300; 4200 after.
    expect(stackRevealMs([[1, 2], [2, 1, 1, 1, 1, 1]])).toBe(2200 + 1550 + 1810 + 1300 + 4200);
    expect(stackRevealMs([[1, 2, 3, 4, 5, 6], [1, 2], [1, 2, 3], [1, 2, 3, 4], [1, 2, 3, 4, 5]])).toBeLessThanOrEqual(28_000);
  });
});
