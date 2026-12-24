import { describe, expect, it } from "vitest";
import { BOX, LOCKUP, PETAL, PETALS, WORD } from "./logo-shape";

// The numbers of an SVG path, by command. The petal is one M and four C; the word is M, V, H, Q and Z, all absolute.
const commands = (d: string) => [...d.matchAll(/([MLHVQCZ])([^MLHVQCZ]*)/g)].map(([, c, rest]) => [c, (rest.match(/-?\d*\.?\d+/g) ?? []).map(Number)] as const);

// Points along the petal's curves, turned and placed as the icon draws them.
function petalPoints(): [number, number][] {
  const points: [number, number][] = [];
  let at: [number, number] = [0, 0];
  for (const [c, n] of commands(PETAL)) {
    if (c === "M") at = [n[0], n[1]];
    if (c !== "C") continue;
    const [p0, p1, p2, p3] = [at, [n[0], n[1]], [n[2], n[3]], [n[4], n[5]]];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const b = [(1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t ** 2, t ** 3];
      points.push([0, 1].map((k) => b[0] * p0[k] + b[1] * p1[k] + b[2] * p2[k] + b[3] * p3[k]) as [number, number]);
    }
    at = [n[4], n[5]];
  }
  return PETALS.turns.flatMap((deg) => {
    const [cos, sin] = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
    return points.map(([x, y]): [number, number] => {
      // Turned about the point the petals meet at, then that drawing's `from` point is put on the square's `at`.
      const [dx, dy] = [x - PETALS.about[0], y - PETALS.about[1]];
      const [tx, ty] = [PETALS.about[0] + dx * cos - dy * sin, PETALS.about[1] + dx * sin + dy * cos];
      return [PETALS.at[0] + PETALS.scale * (tx - PETALS.from[0]), PETALS.at[1] + PETALS.scale * (ty - PETALS.from[1])];
    });
  });
}

describe("the logo's shape", () => {
  // web.dev, maskable icons (SOURCES.md): what matters sits in a centred circle whose radius is 40% of the icon's width.
  // That circle is also inside the square's rounded corners, so the petals never touch the square's edge.
  it("keeps the three petals inside the maskable icon's safe circle", () => {
    const far = Math.max(...petalPoints().map(([x, y]) => Math.hypot(x - BOX / 2, y - BOX / 2)));
    expect(far / BOX).toBeLessThanOrEqual(0.4);
    // And they are not a dot in the middle: the petals reach past a quarter of the width.
    expect(far / BOX).toBeGreaterThan(0.25);
  });

  it("draws three petals a third of a turn apart", () => {
    expect(PETALS.turns).toEqual([0, 120, 240]);
  });

  it("has a word whose outline fills the box the lockup gives it", () => {
    const xs: number[] = [];
    const ys: number[] = [];
    for (const [c, n] of commands(WORD.d)) {
      if (c === "H") xs.push(...n);
      else if (c === "V") ys.push(...n);
      else n.forEach((v, i) => (i % 2 ? ys : xs).push(v));
    }
    // Left to right: from the P's stem to the r's end, inside the word's width.
    expect(Math.min(...xs)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...xs)).toBeLessThanOrEqual(WORD.width);
    expect(Math.max(...xs)).toBeGreaterThan(WORD.width - 2);
    // Top to bottom: the l's top and the o's foot, set on the lockup's baseline, are inside the icon's height.
    expect(LOCKUP.baseline + Math.min(...ys)).toBeGreaterThanOrEqual(0);
    expect(LOCKUP.baseline + Math.max(...ys)).toBeLessThanOrEqual(LOCKUP.icon);
  });
});
