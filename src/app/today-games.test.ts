// Which of Today's game cards is in front, and which show (docs/milestones/M16-16f-the-shared-pieces.md, 16f-2; answers
// 5, 7 and 25; Tilt's, docs/milestones/M28-letter-values.md, 28d).
import { describe, expect, it } from "vitest";
import { todayCards, type DayState } from "./today-games";

const left = { over: false };
const over = { over: true };
const cardsOf = (offbeat: DayState, fragments: DayState, tilt: DayState) => todayCards({ offbeat, substrings: fragments, "letter-values": tilt });
const ALL = ["offbeat", "substrings", "letter-values"];

describe("todayCards", () => {
  it("opens on Offbeat when none is played", () => {
    expect(cardsOf(left, left, left)).toEqual({ cards: ALL, front: 0 });
  });

  it("opens on the first game left to play", () => {
    expect(cardsOf(over, left, left)).toEqual({ cards: ALL, front: 1 });
    expect(cardsOf(over, over, left)).toEqual({ cards: ALL, front: 2 });
    expect(cardsOf(left, over, over)).toEqual({ cards: ALL, front: 0 });
    expect(cardsOf(over, left, over)).toEqual({ cards: ALL, front: 1 });
  });

  it("opens on Offbeat when all are over", () => {
    expect(cardsOf(over, over, over)).toEqual({ cards: ALL, front: 0 });
  });

  it("shows only the games that have an approved day", () => {
    expect(cardsOf(over, left, null)).toEqual({ cards: ["offbeat", "substrings"], front: 1 });
    expect(cardsOf(over, null, left)).toEqual({ cards: ["offbeat", "letter-values"], front: 1 });
    expect(cardsOf(null, over, null)).toEqual({ cards: ["substrings"], front: 0 });
    expect(cardsOf(null, null, left)).toEqual({ cards: ["letter-values"], front: 0 });
  });

  it("shows Offbeat's no-puzzle card when none has a day", () => {
    expect(cardsOf(null, null, null)).toEqual({ cards: ["offbeat"], front: 0 });
  });
});
