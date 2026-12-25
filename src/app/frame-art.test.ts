// Each frame's drawing file (src/app/frame-art/, written by docs/research/mocks/34e/export.py; docs/milestones/M34-dabloons.md,
// 34e). The drawings of every frame on a page share one document, so a rule or a named shade of one must not reach another:
// Frost's icicles once lost their fill to a second shade of the same name (Review, 34d).
import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { FRAMES } from "@/dabloons/frames";

const dir = new URL("./frame-art/", import.meta.url);
const art = Object.fromEntries(FRAMES.map((f) => [f.id, JSON.parse(readFileSync(new URL(`${f.id}.json`, dir), "utf8")) as { css: string; html: string }]));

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
    for (const own of rules.matchAll(new RegExp(`:root \\.f-${id}\\{([^}]*)\\}`, "g"))) expect(own[1], id).not.toMatch(/(^|;)(margin|background|color|--text|--surface):/);
  }
});

it("every shade and texture a drawing names is its own, with a name no other frame uses", () => {
  // A piece drawn twice in one frame repeats its definition, the same both times.
  const defined = (id: string) => [...new Set([...art[id].html.matchAll(/<(\w+) id="([\w-]+)"[\s\S]*?<\/\1>/g)].map((m) => `${m[2]} ${m[0]}`))];
  const names = FRAMES.flatMap((f) => defined(f.id).map((d) => d.split(" ")[0]));
  expect(names.toSorted()).toEqual([...new Set(names)].toSorted());
  for (const { id } of FRAMES) {
    const own = defined(id).map((d) => d.split(" ")[0]);
    const used = [...(art[id].html + art[id].css).matchAll(/url\(["']?#([\w-]+)["']?\)|href="#([\w-]+)"/g)].map((m) => m[1] ?? m[2]);
    expect(used.filter((name) => !own.includes(name)), id).toEqual([]);
  }
});
