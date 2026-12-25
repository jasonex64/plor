import { describe, expect, it } from "vitest";
import { FAVORITES_STACK_MIN, LIVE_SEATS } from "@/config/tunables";
import { STACK_MOST, handLayout, sceneLayout, skyLayout, spotsLayout, stripAt } from "./match-layout";

type Box = { l: number; t: number; r: number; b: number };
const box = ([x, y]: readonly [number, number], w: number, h: number): Box => ({ l: x - w / 2, t: y - h / 2, r: x + w / 2, b: y + h / 2 });
const meet = (a: Box, b: Box) => a.l < b.r - 0.5 && b.l < a.r - 0.5 && a.t < b.b - 0.5 && b.t < a.b - 0.5;
const pairs = <T>(list: T[]) => list.flatMap((a, i) => list.slice(i + 1).map((b) => [a, b] as const));

// The scenes the match is checked at (docs/milestones/M33-33c-match.md, acceptance: 390 x 844 and 1280 x 720): the
// table's part of each screen, measured in the browser at those sizes with a hand and without (a reveal hides it).
const SCENES = [
  { name: "phone, playing", W: 382, H: 520 },
  { name: "phone, reveal", W: 382, H: 690 },
  { name: "desktop, playing", W: 1280, H: 440 },
  { name: "desktop, reveal", W: 1280, H: 640 },
];
// The fewest and the most at a table (docs/milestones/M33-favorites-live-game.md: 3 to 8 play).
const TABLES = Array.from({ length: LIVE_SEATS - 2 }, (_, i) => i + 3);

describe("the table's layout", () => {
  for (const { name, W, H } of SCENES) {
    const show = name.endsWith("reveal") ? "reveal" : "lay";
    for (const n of TABLES) {
      for (const duo of [false, true]) {
        it(`${name}, ${n} players${duo ? ", Pairs" : ""}: no seat or card on another, every card in the middle`, () => {
          const L = sceneLayout(W, H, n - 1, { show, dbl: false, whole: false, watching: false });
          const seats = [...L.seats, L.watcher].map((at) => box(at, L.sw, L.sh));
          for (const [a, b] of pairs(seats.slice(0, -1))) expect(meet(a, b)).toBe(false);
          for (const seat of seats) {
            expect(seat.l).toBeGreaterThanOrEqual(0);
            expect(seat.r).toBeLessThanOrEqual(W);
          }
          const S = spotsLayout(L.mid, n, duo, show === "reveal");
          const cards = S.cells.map((at) => box(at, S.w, S.h));
          for (const [a, b] of pairs(cards)) expect(meet(a, b)).toBe(false);
          const room = show === "reveal" ? L.mid.h : L.mid.calm;
          for (const card of cards) {
            expect(card.l).toBeGreaterThanOrEqual(L.mid.x - 0.5);
            expect(card.r).toBeLessThanOrEqual(L.mid.x + L.mid.w + 0.5);
            expect(card.t).toBeGreaterThanOrEqual(L.mid.y - 0.5);
            expect(card.b).toBeLessThanOrEqual(L.mid.y + room + 0.5);
            for (const seat of seats) expect(meet(card, seat)).toBe(false);
          }
        });
      }
    }
  }

  it("Pairs with 8 on a phone: an answer starts at a size that can be read, on two lines if it must", () => {
    // The mock wrote these as small as 9px (docs/milestones/M33-favorites-live-game.md, Evidence, "Weakest"); the
    // smallest the page writes is 11px (src/app/live/match-parts.tsx, SMALLEST).
    const L = sceneLayout(382, 690, LIVE_SEATS - 1, { show: "reveal", dbl: false, whole: false, watching: false });
    const S = spotsLayout(L.mid, LIVE_SEATS, true, true);
    expect(S.tfs).toBeGreaterThanOrEqual(11);
  });
});

describe("the hand's fan", () => {
  it("stays inside the hand's width, and a finger finds each card's edge", () => {
    // A phone's hand at the start of round 1: 9 cards of 86px in 382px (src/config/tunables.ts, FAVORITES_HAND).
    const fan = handLayout(382, 9, 86);
    expect(fan.tight).toBe(true);
    expect(fan.cards[0].left).toBeGreaterThanOrEqual(0);
    expect(fan.cards[8].left + 86).toBeLessThanOrEqual(382);
    fan.cards.forEach((card, i) => expect(stripAt(card.left + 5, fan, 9)).toBe(i));
    expect(stripAt(-40, fan, 9)).toBe(0);
    expect(stripAt(900, fan, 9)).toBe(8);
  });
  it("on a wide screen the cards stand apart", () => {
    expect(handLayout(1280, 9, 124).tight).toBe(false);
  });
});

describe("the Stack's reveal", () => {
  it("is towers where each is wide enough, all inside the stage", () => {
    const sky = skyLayout(1240, 560, Array.from({ length: LIVE_SEATS }, () => STACK_MOST));
    expect(sky.rows).toBe(false);
    if (!sky.rows) {
      expect(LIVE_SEATS * sky.tw + (LIVE_SEATS - 1) * sky.gap).toBeLessThanOrEqual(1240);
      expect(sky.th).toBeLessThanOrEqual(560);
    }
  });
  it("is rows on a phone: two cards to a line, three when the stacks are too many and too long", () => {
    const few = skyLayout(382, 640, [FAVORITES_STACK_MIN, 3, 4]);
    expect(few.rows && few.cols).toBe(2);
    const many = skyLayout(382, 640, Array.from({ length: LIVE_SEATS }, () => STACK_MOST));
    expect(many.rows && many.cols).toBe(3);
  });
});
