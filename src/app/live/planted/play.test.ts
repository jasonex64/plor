// The page's small decisions in a Planted match (docs/milestones/M36-36b-match.md, "How it runs").
import { expect, test } from "vitest";
import { PLANTED_REVIEW_MS } from "@/config/tunables";
import { reviewMs, type Beat, type Mark } from "@/live/planted/rules";
import type { PlantedView } from "@/live/planted/state";
import {
  beatTimes,
  called,
  emptyDraft,
  moveOf,
  nonsenseOf,
  shownScores,
  tapped,
  toggled,
} from "./play";

test("a second tap takes a choice back, and one too many pushes the oldest out", () => {
  expect(toggled([1], 1, 2)).toEqual([]);
  expect(toggled([1], 2, 2)).toEqual([1, 2]);
  expect(toggled([1, 2], 0, 2)).toEqual([2, 0]);
  expect(toggled([1], 2, 1)).toEqual([2]);
});

test("a tap and a call on one sentence replace each other, and leave other sentences alone", () => {
  const other: Record<string, Mark> = { 7: { type: "clean" } };
  const tap = tapped(other, 3, 4, 1);
  expect(tap).toEqual({ ...other, 3: { type: "tap", taps: [4] } });
  expect(tapped(tap, 3, 4, 1)).toEqual(other);
  const call = called(tap, 3, "nonsense");
  expect(call).toEqual({ ...other, 3: { type: "nonsense" } });
  expect(called(call, 3, "nonsense")).toEqual(other);
  expect(tapped(call, 3, 2, 2)).toEqual({
    ...other,
    3: { type: "tap", taps: [2] },
  });
});

test("only a change in the nonsense calls changes what is sent at once", () => {
  const marks: Record<string, Mark> = {
    5: { type: "nonsense" },
    2: { type: "nonsense" },
    9: { type: "tap", taps: [1] },
  } as const;
  expect(nonsenseOf(marks)).toBe("2,5");
  expect(nonsenseOf(tapped(marks, 9, 3, 1))).toBe("2,5");
  expect(nonsenseOf(called(marks, 5, "nonsense"))).toBe("2");
});

test("a review's beats land in order, and the step lasts until the last one has been held", () => {
  const beats: Beat[] = [
    { k: "word", i: 2 },
    { k: "face", i: 2, reader: 1 },
    { k: "face", i: 2, reader: 3 },
    { k: "verdict", i: 2, right: true },
    { k: "tally" },
  ];
  const times = beatTimes(beats);
  const { start, word, face, lastFace, verdict, tally } = PLANTED_REVIEW_MS;
  expect(times).toEqual([
    start,
    start + word,
    start + word + face,
    start + word + face + lastFace,
    start + word + face + lastFace + verdict,
  ]);
  expect(times[4] + tally).toBe(reviewMs(beats));
});

// As much of a match as these read.
const reviewing = {
  players: [
    { id: 1, score: 9 },
    { id: 2, score: 5 },
    { id: 3, score: 4 },
  ],
  review: {
    writer: 1,
    got: 3,
    from: { 2: { reader: 2 }, 3: { reader: 0 } },
    rival: { 1: 1 },
  },
} as unknown as PlantedView;

test("a sentence's points stay off the scores until its tally is shown", () => {
  expect(shownScores(reviewing, false)).toEqual({ 1: 5, 2: 3, 3: 4 });
  expect(shownScores(reviewing, true)).toEqual({ 1: 9, 2: 5, 3: 4 });
});

test("when the guess clock ends a reader's marks are sent, a watcher's and a locked reader's aren't", () => {
  const guess = (mine: object) =>
    ({
      phase: "guess",
      guess: { readers: [1, 2] },
      mine: { marks: { 4: { type: "clean" } }, ...mine },
    }) as unknown as PlantedView;
  const open = guess({ locked: false });
  expect(moveOf(open, 1, emptyDraft(open))).toEqual({
    do: "guess",
    marks: { 4: { type: "clean" } },
    lock: true,
  });
  expect(moveOf(open, 3, emptyDraft(open))).toBeNull();
  const locked = guess({ locked: true });
  expect(moveOf(locked, 1, emptyDraft(locked))).toBeNull();
});

test("a typed word that breaks the rule isn't given", () => {
  const give = {
    phase: "give",
    mine: { give: { gave: false } },
  } as unknown as PlantedView;
  const draft = emptyDraft(give);
  expect(moveOf(give, 1, draft)).toBeNull();
  expect(moveOf(give, 1, { ...draft, give: 2 })).toEqual({
    do: "give",
    which: 2,
  });
  expect(
    moveOf(give, 1, { ...draft, give: "typed", typed: " lantern " }),
  ).toEqual({ do: "give", word: "lantern" });
  expect(moveOf(give, 1, { ...draft, give: "typed", typed: "no" })).toBeNull();
});
