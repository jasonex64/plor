// Which of Tilt's sounds play when (docs/milestones/M28-letter-values.md, 28g).
import { describe, expect, it } from "vitest";
import { hopping, landing, typing } from "./tilt-sound";

describe("Tilt's sounds", () => {
  it("knock once for each block as it lands, no two alike, and at once with Reduce motion on", () => {
    const knocks = landing(7, true);
    expect(knocks).toHaveLength(7);
    expect(knocks[0].at).toBeCloseTo(0.18);
    expect(new Set(knocks.map((k) => `${k.sound} ${k.speed}`)).size).toBe(7);
    expect(landing(7, false)[0].at).toBe(0);
  });

  it("tap for the letter just typed, quieter than a landing", () => {
    expect(typing(3)).toEqual([{ ...landing(3, false)[2], at: 0, level: expect.any(Number) }]);
    expect(typing(3)[0].level).toBeLessThan(landing(3, true)[0].level);
  });

  it("knock for both of a win's jumps, once for each place in the widest row of the two words", () => {
    // "triangle" is two rows of four, "zqa" one of three.
    const knocks = hopping(["triangle", "zqa"]);
    expect(knocks).toHaveLength(8);
    expect(knocks[0].at).toBeCloseTo(0.7);
    expect(knocks[7].at).toBeCloseTo(0.25 + 3 * 0.07 + 2 * 0.45);
  });
});
