// The art names its textures and shades by id, and the first of two with one name would be used for both: Frost's icicles
// lost their fill that way (docs/milestones/M34-dabloons.md, Review, 34d).
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const art = readFileSync(new URL("./frame-art.tsx", import.meta.url), "utf8");
const css = readFileSync(new URL("./frame.module.css", import.meta.url), "utf8");
const ids = [...art.matchAll(/<(\w+) id="([\w-]+)"/g)].map(([, element, id]) => ({ id, element }));

it("every texture and shade has a name of its own", () => {
  expect(ids.map((i) => i.id).toSorted()).toEqual([...new Set(ids.map((i) => i.id))].toSorted());
});

it("every fill and stroke names a shade, and every filter a texture", () => {
  const named = (element: string) => ids.filter((i) => i.element === element).map((i) => i.id);
  const fills = [...art.matchAll(/(?:fill|stroke)="url\(#([\w-]+)\)"/g)].map((m) => m[1]);
  const filters = [...css.matchAll(/url\("#([\w-]+)"\)/g)].map((m) => m[1]);
  expect(fills.length * filters.length).toBeGreaterThan(0);
  expect(fills.filter((id) => !/Gradient$/.test(ids.find((i) => i.id === id)?.element ?? ""))).toEqual([]);
  expect(filters.filter((id) => !named("filter").includes(id))).toEqual([]);
});
