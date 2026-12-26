import { describe, expect, it } from "vitest";
import { FAVORITES_STACK_MIN, LIVE_SEATS } from "@/config/tunables";
import { STACK_MOST, cardAt, handLayout, raisedAt, sceneLayout, skyLayout, spotsLayout } from "./match-layout";

type Box = { l: number; t: number; r: number; b: number };
const box = ([x, y]: readonly [number, number], w: number, h: number): Box => ({ l: x - w / 2, t: y - h / 2, r: x + w / 2, b: y + h / 2 });
const meet = (a: Box, b: Box) => a.l < b.r - 0.5 && b.l < a.r - 0.5 && a.t < b.b - 0.5 && b.t < a.b - 0.5;
const pairs = <T>(list: T[]) => list.flatMap((a, i) => list.slice(i + 1).map((b) => [a, b] as const));

// The scenes the match is checked at (docs/milestones/M33-33c-match.md, acceptance: 390 x 844 and 1280 x 720): the
// table's part of each screen, measured in the browser at those sizes with a hand and without (a reveal hides it).
const SCENES = [
  { name: "phone, playing", W: 382, H: 505 },
  { name: "phone, reveal", W: 382, H: 682 },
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

  it("a short card has two lines at the smallest size for its answer, over its category and writer", () => {
    // It was cut off in the browser test at 56px (docs/milestones/M33-33g-look-review.md, Evidence).
    let short = 0;
    for (let H = 380; H <= 700; H += 5) {
      for (const n of TABLES) {
        const L = sceneLayout(382, H, n - 1, { show: H > 500 ? "reveal" : "lay", dbl: false, whole: false, watching: false });
        const S = spotsLayout(L.mid, n, false, H > 500);
        if (S.way !== "short") continue;
        short++;
        expect(S.h - S.hh - 3 - 2 * S.tp - 27).toBeGreaterThanOrEqual(2 * 11 * 1.05 - 0.5);
      }
    }
    expect(short).toBeGreaterThan(0);
  });
  it("Pairs with 8 on a phone: an answer starts at a size that can be read, on two lines if it must", () => {
    // The mock wrote these as small as 9px (docs/milestones/M33-favorites-live-game.md, Evidence, "Weakest"); the
    // smallest the page writes is 11px (src/app/live/match-parts.tsx, SMALLEST).
    const L = sceneLayout(382, 690, LIVE_SEATS - 1, { show: "reveal", dbl: false, whole: false, watching: false });
    const S = spotsLayout(L.mid, LIVE_SEATS, true, true);
    expect(S.tfs).toBeGreaterThanOrEqual(11);
  });
});

describe("the hand", () => {
  const PHONE = { w: 86, h: 118, tall: 136 };
  // From a trick's last card to the start of round 1 (src/config/tunables.ts, FAVORITES_HAND), on a 390 and a 360px phone.
  for (const W of [382, 352]) {
    for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9]) {
      it(`${n} cards in ${W}px: every card whole, inside, on no other, and found by a finger`, () => {
        const hand = handLayout(W, n, PHONE, 80);
        const boxes = hand.cards.map(({ left, top }) => ({ l: left, t: top, r: left + hand.w, b: top + hand.h }));
        for (const b of boxes) {
          expect(b.l).toBeGreaterThanOrEqual(0);
          expect(b.r).toBeLessThanOrEqual(W);
          expect(b.b).toBeLessThanOrEqual(hand.tall);
        }
        if (hand.rows === 2) for (const [a, b] of pairs(boxes)) expect(meet(a, b)).toBe(false);
        boxes.forEach((b, i) => {
          expect(cardAt(b.l + 5, b.t + 20, hand)).toBe(i);
          if (hand.rows === 2) expect(cardAt(b.r - 5, b.b - 5, hand)).toBe(i);
        });
        expect(cardAt(-40, 10, hand)).toBe(0);
        expect(cardAt(900, 900, hand)).toBe(n - 1);
      });
    }
  }
  it("a tap on a raised card's top is the card's own, and lower down the card's whose place it is", () => {
    // Nine cards: the seventh stands in the second row, and raised it covers part of the first.
    const hand = handLayout(382, 9, PHONE, 80);
    const { left, top } = hand.cards[6];
    expect(raisedAt(left + 20, top - 30, 6, hand)).toBe(6);
    expect(raisedAt(left + 20, top + 40, 6, hand)).toBe(6);
    expect(raisedAt(left - 10, top + 40, 6, hand)).toBe(5);
    expect(raisedAt(hand.cards[2].left - 10, 40, 2, hand)).toBe(1);
  });
  it("is a fan where the cards can stand apart", () => {
    expect(handLayout(1280, 9, { w: 124, h: 150, tall: 166 }, 80).rows).toBe(1);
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
