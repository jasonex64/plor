// Each frame's drawing file (src/app/frame-art/, written by docs/research/mocks/34e/export.py; docs/milestones/M34-dabloons.md,
// 34e). The drawings of every frame on a page share one document, so a rule or a named shade of one must not reach another:
// Frost's icicles once lost their fill to a second shade of the same name (Review, 34d).
import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { FRAMES } from "@/dabloons/frames";

const dir = new URL("./frame-art/", import.meta.url);
const art = Object.fromEntries(FRAMES.map((f) => [f.id, JSON.parse(readFileSync(new URL(`${f.id}.json`, dir), "utf8")) as { css: string; html: string; defs: string }]));

it("every frame has a drawing, and every drawing a frame", () => {
  expect(readdirSync(dir).toSorted()).toEqual(FRAMES.map((f) => `${f.id}.json`).toSorted());
  for (const { id } of FRAMES) expect(art[id].html.length, id).toBeGreaterThan(0);
});

it("a frame's name fits what a purchase stores, and is its own", () => {
  for (const { id } of FRAMES) expect(id).toMatch(/^[a-z]{1,20}$/);
  expect(new Set(FRAMES.map((f) => f.id)).size).toBe(FRAMES.length);
  expect(new Set(FRAMES.map((f) => f.name)).size).toBe(FRAMES.length);
});

it("every rule of a frame's is under its own name, and none restyles the row's fill, words or room above and below", () => {
  for (const { id } of FRAMES) {
    const rules = art[id].css.replaceAll(/@keyframes[^{]*\{(?:[^{}]*\{[^}]*\})*\s*\}/g, "");
    for (const selector of rules.matchAll(/(?:^|\})\s*([^{}]+)\{/g))
      for (const one of selector[1].split(",")) expect(one.trim(), id).toMatch(new RegExp(`^:root \\.f-${id}(?![\\w-])`));
    for (const own of rules.matchAll(new RegExp(`:root \\.f-${id}\\{([^}]*)\\}`, "g"))) expect(own[1], id).not.toMatch(/(^|;)(margin|margin-block|margin-top|margin-bottom|background|color|--text|--surface):/);
  }
});

it("what a drawing names is kept apart from its pieces, is its own, and has a name no other frame uses", () => {
  // The pieces are drawn once a row, and a name must be on the page once (frame.tsx).
  for (const { id } of FRAMES) expect(art[id].html, id).not.toMatch(/ id="/);
  const names = (id: string) => [...art[id].defs.matchAll(/ id="([\w-]+)"/g)].map((m) => m[1]);
  const all = FRAMES.flatMap((f) => names(f.id));
  expect(all.toSorted()).toEqual([...new Set(all)].toSorted());
  for (const { id } of FRAMES) {
    const used = [...(art[id].html + art[id].css + art[id].defs).matchAll(/url\(["']?#([\w-]+)["']?\)|href="#([\w-]+)"/g)].map((m) => m[1] ?? m[2]);
    expect(used.filter((name) => !names(id).includes(name)), id).toEqual([]);
  }
});

// docs/research/mocks/34e/sides.json is each drawing measured; a row is never nearer than 12px to the edge of its page.
it("a row keeps room at its sides for all but 12px of what its drawing sticks out by", () => {
  const sides = JSON.parse(readFileSync(new URL("../../docs/research/mocks/34e/sides.json", import.meta.url), "utf8")) as Record<string, [number, number]>;
  const widest = Math.max(...Object.values(sides).flat());
  expect(widest).toBeGreaterThan(12);
  const room = (id: string, side: string) => Number(art[id].css.match(new RegExp(`:root \\.f-${id}\\{[^}]*margin-${side}:(\\d+)px`))?.[1] ?? 0);
  expect(Math.max(...FRAMES.flatMap((f) => [room(f.id, "left"), room(f.id, "right")]))).toBe(widest - 12);
});
