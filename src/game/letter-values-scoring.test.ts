// Tilt's points (docs/milestones/M28-letter-values.md, Numbers): 1,000 with up to 5 misses, 50 less for each miss after, never under 250.
import { describe, expect, it } from "vitest";
import { freeMissesLeft, guessesLeft, letterValuesPoints } from "./letter-values-scoring";

describe("letterValuesPoints", () => {
  it.each([
    [1, 1000],
    [6, 1000],
    [7, 950],
    [20, 300],
    [21, 250],
    [22, 250],
    [400, 250],
  ])("a win on guess %i is %i points", (guesses, points) => {
    expect(letterValuesPoints(guesses)).toBe(points);
  });
});

describe("freeMissesLeft", () => {
  it.each([
    [0, 5],
    [4, 1],
    [5, 0],
    [9, 0],
  ])("after %i misses is %i", (misses, left) => {
    expect(freeMissesLeft(misses)).toBe(left);
  });
});

describe("guessesLeft", () => {
  it.each([
    [0, 20],
    [19, 1],
    [20, 0],
    // A run from before the limit can have more.
    [40, 0],
  ])("after %i guesses is %i", (guesses, left) => {
    expect(guessesLeft(guesses)).toBe(left);
  });
});
