import { describe, expect, it } from "vitest";
import { placeOf } from "./rank";

// Players level on points share a place (human, 2026-12-25: "make sure ties are accounted for as just the same number").
describe("placeOf", () => {
  it.each([
    ["no tie", [30, 20, 10], [1, 2, 3]],
    ["a tie for 1st, the next one 3rd", [30, 30, 10], [1, 1, 3]],
    ["a tie further down", [30, 20, 10, 10, 0], [1, 2, 3, 3, 5]],
    ["everyone level", [0, 0, 0], [1, 1, 1]],
    ["one player", [5], [1]],
  ])("%s", (_, points, places) => {
    const entries = points.map((p) => ({ points: p }));
    expect(entries.map((e) => placeOf(entries, e))).toEqual(places);
  });
});
