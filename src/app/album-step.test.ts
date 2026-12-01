// The album's step is read from the run's points (docs/milestones/M20-20o-game-looks.md, 20o-2): 0 below the first
// threshold, one more at each, and never lower for more points, so it cannot go down within a run.
import { describe, expect, it } from "vitest";
import { ALBUM_STEP_POINTS } from "@/config/tunables";
import { albumStep } from "./album-step";

describe("albumStep", () => {
  it("is one more at each of the three thresholds", () => {
    const [first, second, third] = ALBUM_STEP_POINTS;
    expect([0, first - 1, first, second - 1, second, third - 1, third, third * 10].map(albumStep)).toEqual([0, 0, 1, 1, 2, 2, 3, 3]);
  });

  it("has its thresholds in rising order, so more points never mean a lower step", () => {
    expect([...ALBUM_STEP_POINTS]).toEqual([...ALBUM_STEP_POINTS].sort((a, b) => a - b));
    let last = 0;
    for (let points = 0; points <= ALBUM_STEP_POINTS[2] + 100; points += 5) {
      const step = albumStep(points);
      expect(step).toBeGreaterThanOrEqual(last);
      last = step;
    }
  });
});
