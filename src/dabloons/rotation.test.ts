// The daily shop's rolls (docs/milestones/M34-dabloons.md, 34e).
import { expect, it } from "vitest";
import { SHOP } from "@/config/tunables";
import { FRAMES, SPECIAL_FRAMES, type FrameId } from "./frames";
import { todaysFrames } from "./rotation";

const tierOf = (id: FrameId) => FRAMES.find((f) => f.id === id)!.tier;
const of = (tier: string) => FRAMES.filter((f) => f.tier === tier).map((f) => f.id);

it("offers the same player the same five different frames all day, and others on another day or to another player", () => {
  const today = todaysFrames("a", "2026-12-25", []);
  expect(today).toHaveLength(SHOP.slots);
  expect(new Set(today).size).toBe(SHOP.slots);
  expect(todaysFrames("a", "2026-12-25", [])).toEqual(today);
  expect(todaysFrames("a", "2026-12-26", [])).not.toEqual(today);
  expect(todaysFrames("b", "2026-12-25", [])).not.toEqual(today);
});

it("never offers a frame the player had before the day began", () => {
  const owned = FRAMES.slice(0, 60).map((f) => f.id);
  for (let day = 1; day <= 200; day++) expect(todaysFrames("a", `day ${day}`, owned).filter((id) => owned.includes(id))).toEqual([]);
});

// 20,000 slots: each share is within a point and a half of the odds rolled from the dearest down, 4%, then 12% of the rest,
// then 30% of what is left.
it("rolls each slot's tier by the odds, from legendary down", () => {
  const counts: Record<string, number> = { legendary: 0, epic: 0, rare: 0, uncommon: 0 };
  for (let day = 0; day < 4000; day++) for (const id of todaysFrames("a", `day ${day}`, [])) counts[tierOf(id)]++;
  const { legendary, epic, rare } = SHOP.odds;
  const want = { legendary, epic: (1 - legendary) * epic, rare: (1 - legendary) * (1 - epic) * rare, uncommon: (1 - legendary) * (1 - epic) * (1 - rare) };
  for (const tier of Object.keys(want) as (keyof typeof want)[]) expect(Math.abs(counts[tier] / 20000 - want[tier]), tier).toBeLessThan(0.015);
});

it("gives a slot whose tier has nothing left to the next cheaper tier, then a dearer one, and offers fewer when little is left", () => {
  const noLegendary = todaysFrames("a", "2026-12-25", of("legendary"));
  expect(noLegendary).toHaveLength(SHOP.slots);
  const onlyLegendary = todaysFrames("a", "2026-12-25", FRAMES.filter((f) => f.tier !== "legendary").map((f) => f.id));
  expect(onlyLegendary.map(tierOf)).toEqual(Array(SHOP.slots).fill("legendary"));
  const all = FRAMES.map((f) => f.id).filter((id) => !SPECIAL_FRAMES.includes(id));
  expect(todaysFrames("a", "2026-12-25", all.slice(2)).toSorted()).toEqual(all.slice(0, 2).toSorted());
  expect(todaysFrames("a", "2026-12-25", all)).toEqual([]);
});

// 34h and 34k: 2,000 days of five, with every legendary and epic owned but the special ones, so those rolls have only them to give.
it("never offers a special frame", () => {
  const owned = FRAMES.filter((f) => (f.tier === "legendary" || f.tier === "epic") && !SPECIAL_FRAMES.includes(f.id)).map((f) => f.id);
  for (let day = 0; day < 2000; day++) for (const id of todaysFrames("a", `day ${day}`, owned)) expect(SPECIAL_FRAMES).not.toContain(id);
});
