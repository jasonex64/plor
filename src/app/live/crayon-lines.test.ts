import { describe, expect, it } from "vitest";
import { VARS, hatch, outlinePaths, seedOf, sketchLines, smoothOpen } from "./crayon-lines";

// docs/research/mocks/33a/favorites-scribble.html, "Crayon lines": the branches a drawing can take.
describe("smoothOpen", () => {
  it("draws a single point as a dot", () => {
    expect(smoothOpen([[10, 20]])).toBe("M10.0 20.0l0.1 0.1");
  });
  it("draws two points as a straight line", () => {
    expect(smoothOpen([[0, 0], [10, 0]])).toBe("M0.0 0.0L10.0 0.0");
  });
  it("curves through the middle points and ends on the last", () => {
    expect(smoothOpen([[0, 0], [10, 0], [10, 10], [0, 10]])).toBe("M0.0 0.0Q10.0 0.0 10.0 5.0Q10.0 10.0 0.0 10.0");
  });
});

describe("outlinePaths", () => {
  const look = { shape: "rect" as const, sw: 3, r: 13, dashed: false, still: false, seed: 4 };
  it("draws a moving line once for each step, and twice over", () => {
    const paths = outlinePaths(120, 48, look);
    expect(paths.first.length).toBe(VARS);
    expect(paths.second?.length).toBe(VARS);
  });
  it("draws a still line once, and a dashed one without the second pass", () => {
    expect(outlinePaths(120, 48, { ...look, still: true }).first.length).toBe(1);
    expect(outlinePaths(120, 48, { ...look, dashed: true }).second).toBeNull();
  });
  it("draws the same line for the same seed, so a redraw doesn't jump", () => {
    expect(outlinePaths(120, 48, look)).toEqual(outlinePaths(120, 48, look));
    expect(outlinePaths(120, 48, { ...look, seed: 5 }).first[0]).not.toBe(outlinePaths(120, 48, look).first[0]);
  });
  it("closes a box and a circle, and leaves a line open", () => {
    expect(outlinePaths(120, 48, look).first[0].endsWith("Z")).toBe(true);
    expect(outlinePaths(72, 72, { ...look, shape: "circle" }).first[0].endsWith("Z")).toBe(true);
    expect(outlinePaths(120, 8, { ...look, shape: "line" }).first[0].endsWith("Z")).toBe(false);
  });
});

describe("hatch", () => {
  it("zigzags inside the shape, and gives nothing for one too small to colour in", () => {
    const square: [number, number][] = [[0, 0], [40, 0], [40, 40], [0, 40]];
    const zig = hatch(square, 8, 0);
    expect(zig.length).toBeGreaterThan(2);
    expect(zig.every(([x, y]) => x >= 0 && x <= 40 && y >= 0 && y <= 40)).toBe(true);
    expect(hatch([[0, 0], [4, 0], [4, 4], [0, 4]], 8, 0)).toEqual([]);
  });
});

describe("sketchLines", () => {
  it("gives a waxed stroke its colouring-in under its outline, and a bare one no outline", () => {
    const p: [number, number][] = [[10, 10], [90, 10], [90, 90], [10, 90], [10, 10]];
    const look = { jit: 1, amp: 1, gap: 8, seed: 3, still: true };
    expect(sketchLines([{ p, c: "#111", wax: "#eee" }], look).map((line) => line.stroke)).toEqual(["#eee", "#111"]);
    expect(sketchLines([{ p, wax: "#eee", bare: true }], look).map((line) => line.stroke)).toEqual(["#eee"]);
    expect(sketchLines([{ p }], look).length).toBe(1);
  });
});

describe("seedOf", () => {
  it("is a whole number from 1, the same for the same id", () => {
    expect(seedOf("_r_1a_")).toBe(seedOf("_r_1a_"));
    expect(seedOf("_r_1a_")).not.toBe(seedOf("_r_1b_"));
    expect(Number.isInteger(seedOf("")) && seedOf("") >= 1).toBe(true);
  });
});
