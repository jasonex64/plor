// Tilt's points (docs/milestones/M28-letter-values.md, Numbers): 1,000 on the first guess, 50 less for each after, never under 250.
import { describe, expect, it } from "vitest";
import { letterValuesPoints } from "./letter-values-scoring";

describe("letterValuesPoints", () => {
  it.each([
    [1, 1000],
    [2, 950],
    [7, 700],
    [15, 300],
    [16, 250],
    [17, 250],
    [400, 250],
  ])("a win on guess %i is %i points", (guesses, points) => {
    expect(letterValuesPoints(guesses)).toBe(points);
  });
});
