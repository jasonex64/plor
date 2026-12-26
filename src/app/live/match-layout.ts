// Where things go on the table (docs/milestones/M33-33c-match.md, 33c-2): the fourth mock's own sums, as pure functions of
// the room there is, so they can be tested: the ring of portraits round the edge, the open middle, the played cards in
// it, the hand's fan and the Stack's reveal. Every number here is the mock's unless it says otherwise.
import { FAVORITES_HAND } from "@/config/tunables";
import type { DoodleName } from "./crayon-lines";

type Point = [number, number];
const clamp = (lo: number, v: number, hi: number) => Math.max(lo, Math.min(hi, v));

// The ring's line: up the left edge, across the top and down the right, with round corners; at(d) is the point d pixels
// along it (docs/research/mocks/33a/favorites-scribble.html, ringPath).
function ringPath(W: number, inx: number, iny: number, bottom: number, r: number) {
  const pts: Point[] = [];
  const run = [0];
  const x1 = W - inx;
  const line = (ax: number, ay: number, bx: number, by: number) => {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 4));
    for (let i = 0; i < n; i++) pts.push([ax + ((bx - ax) * i) / n, ay + ((by - ay) * i) / n]);
  };
  const turn = (cx: number, cy: number, a0: number) => {
    for (let i = 0; i < 24; i++) {
      const a = ((a0 + (90 * i) / 24) * Math.PI) / 180;
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
  };
  line(inx, bottom, inx, iny + r);
  turn(inx + r, iny + r, 180);
  line(inx + r, iny, x1 - r, iny);
  turn(x1 - r, iny + r, 270);
  line(x1, iny + r, x1, bottom);
  pts.push([x1, bottom]);
  for (let i = 1; i < pts.length; i++) run.push(run[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return {
    len: run[run.length - 1],
    at(d: number): Point {
      let i = 0;
      while (i < run.length - 1 && run[i] < d) i++;
      return pts[i];
    },
  };
}

// What is in the middle: nothing, a trick's cards beside the hand, or a reveal's cards across all of it.
export type Show = false | "lay" | "reveal";
export type Mid = { x: number; y: number; w: number; h: number; calm: number };
export type SceneLayout = {
  // A seat's box and portrait, the name's size, and the words' strip at the top of the middle.
  sw: number;
  sh: number;
  avs: number;
  nfs: number;
  mx: number;
  sy: number;
  sth: number;
  mid: Mid;
  // The ring's seats in order, the small place at its start for whoever watches, and the doodles in its gaps.
  seats: Point[];
  watcher: Point;
  doodles: { name: DoodleName; x: number; y: number; size: number }[];
};

// docs/research/mocks/33a/favorites-scribble.html, layoutScene. W, H: the scene; k: seats on the ring; dbl: a Double was
// called in the trick shown, so its reveal's words need a line more; whole: the Stack's reveal has the whole scene;
// watching: the viewer has no seat, so no small place is kept for a watcher and a plant grows there.
export function sceneLayout(W: number, H: number, k: number, o: { show: Show; dbl: boolean; whole: boolean; watching: boolean }): SceneLayout {
  const big = W >= 700;
  const avs = big ? Math.round(clamp(64, W * 0.062, 92)) : k > 5 ? 48 : 54;
  const nfs = big ? 20 : 16;
  const sw = avs + (big ? 30 : 12);
  const sh = avs + nfs + 8;
  const keep = big ? 52 : 62;
  const sth = o.show === "reveal" ? (big ? 106 : 124) + (o.dbl ? 34 : 0) : big ? 44 : o.whole ? 30 : 48;
  const mx = o.whole ? 4 : sw + (big ? 14 : 11);
  const path = ringPath(W, sw / 2 + 3, sh / 2 + 2, H - keep, big ? 96 : 50);
  const END = 58;
  const span = path.len - 2 * END;
  const stops = Array.from({ length: k }, (_, i) => END + ((i + 0.5) * span) / k);
  const seats = stops.map((d) => path.at(d));
  let my = o.whole ? 0 : sh + (big ? 8 : 4);
  if (!o.whole && o.show) for (const [x, y] of seats) if (x + sw / 2 > mx && x - sw / 2 < W - mx) my = Math.max(my, y + sh / 2 + 2);
  // docs/milestones/M33-33g-look-review.md, "Who played it, who wrote it": on a phone the places keep 10px off the hand, so a card has room for its writer.
  const mid = { x: mx, y: my + sth, w: W - 2 * mx, h: H - 4 - my - sth, calm: Math.max(60, H - (big ? keep : 10) - my - sth) };
  const want: { name: DoodleName; d: number; size: number }[] = [{ name: "cat", d: path.len - 30, size: big ? 60 : 46 }];
  if (o.watching) want.push({ name: "plant", d: 30, size: big ? 60 : 46 });
  const along = Math.max(sw, sh);
  const edge = big ? 14 : 8;
  const most = big ? Math.min(88, sh - 8) : 44;
  const tops: DoodleName[] = ["lamp", "window", "notes"];
  const sides: DoodleName[] = ["plant", "mug", "crayons"];
  let ti = 0;
  let si = 0;
  for (let g = 0; g <= k; g++) {
    const a = (g === 0 ? END : stops[g - 1] + along / 2) + edge;
    const b = (g === k ? path.len - END : stops[g] - along / 2) - edge;
    if (b - a < (big ? 50 : 36)) continue;
    const count = clamp(1, Math.round((b - a) / (big ? 360 : 240)), 3);
    for (let j = 0; j < count; j++) {
      const d = a + ((j + 0.5) * (b - a)) / count;
      want.push({ name: path.at(d)[1] <= sh / 2 + 3 ? tops[ti++ % tops.length] : sides[si++ % sides.length], d, size: Math.min(most, (b - a) / count - 10) });
    }
  }
  const doodles = want.map(({ name, d, size }) => {
    const [x, y] = path.at(d);
    return { name, x: x - size / 2, y: y - size / 2, size };
  });
  return { sw, sh, avs, nfs, mx, sy: my, sth, mid, seats, watcher: path.at(28), doodles };
}

// How a played card is written, by the room it has: "full" (category, answer, then the writer and the rank), "short" (a
// full table on a phone: the answer, then the category and the writer beside the rank), "strip" (shorter: the answer beside
// its rank, the category under it) or "slim" (one line, or two).
export type CardWay = "full" | "short" | "strip" | "slim";
export type SpotsLayout = {
  // Each place's centre, in the order of play, and its size; in Pairs the two cards lie side by side, or piled.
  cells: Point[];
  w: number;
  h: number;
  piled: boolean;
  way: CardWay;
  // The tag over a card is small, and the category has no room.
  tight: boolean;
  nocat: boolean;
  // Sizes inside a place: the card's padding, the rank, the category's, the answer's and the writer's writing, the
  // writer's picture, the tag's height, its picture and its name.
  tp: number;
  rk: number;
  rkf: number;
  cfs: number;
  tfs: number;
  bfs: number;
  wav: number;
  hh: number;
  hav: number;
  hfs: number;
};

// The played cards, in the order of play, as large as the middle allows for their number
// (docs/research/mocks/33a/favorites-scribble.html, layoutSpots). n: the plays; duo: two cards each, in Pairs.
// Not the mock's: an answer may take a second line on a slim card (SLIM_TWO_LINES), which the mock kept to one and so
// wrote Pairs with 8 on a phone as small as 9px (docs/milestones/M33-favorites-live-game.md, Evidence, "Weakest").
export function spotsLayout(mid: Mid, n: number, duo: boolean, reveal: boolean): SpotsLayout {
  const big = mid.w >= 560;
  const room = reveal ? mid.h : mid.calm;
  const gap = big ? 14 : reveal ? 10 : 8;
  const most = big ? 300 : 236;
  const lift = reveal ? (big ? 26 : 16) : 4;
  const fontFor = (aw: number, ah: number, oneLine: boolean) => Math.max(Math.min(aw / 6, ah / 1.05), oneLine ? 0 : Math.min(aw / 4.6, ah / 2.15));
  const written = (kw: number, kh: number) => {
    const ways: { way: CardWay; tp: number; rk: number; cfs: number; wav: number; f: number }[] = [];
    if (kh >= 78) {
      const tp = clamp(5, kh * 0.07, 12);
      const rk = clamp(32, kh * (reveal ? 0.42 : 0.36), 58); // docs/milestones/M33-33g-look-review.md, "The reveal": larger ranks
      const cfs = clamp(big ? 15 : 12, kh * 0.115, 17); // docs/milestones/M33-33g-look-review.md, "Who played it, who wrote it": 15px on a computer
      const wav = clamp(16, rk * 0.56, 32);
      ways.push({ way: "full", tp, rk, cfs, wav, f: fontFor(kw - 2 * tp, kh - 2 * tp - cfs * 1.15 - (reveal ? rk : wav) - 6, false) });
    }
    if (kh >= 59 && kh < 78) {
      // docs/milestones/M33-33g-look-review.md, "Who played it, who wrote it": two lines of 12px under the answer, from 59px,
      // where an answer still has two lines of its own at the smallest size.
      // It stands unless its answer would be too small to read, however much larger a strip would write it.
      ways.push({ way: "short", tp: 4, rk: 28, cfs: 12, wav: 14, f: fontFor(kw - 8, kh - 8 - 27, false) });
    }
    // docs/milestones/M33-33g-look-review.md, "Who played it, who wrote it": under 14px an answer takes the writer's line
    if (kh >= 36 && !(ways.length && ways[0].f >= 14)) {
      const rk = clamp(18, kh - 24, 44);
      ways.push({ way: "strip", tp: 4, rk, cfs: 11, wav: 14, f: 0.9 * fontFor(kw - 8 - (reveal ? rk + 4 : 0), kh - 8 - 12.65, false) });
    }
    // Not the mock's: a card with room for both never goes slim, which leaves a long answer's category no room at all.
    if (kh < STRIP_TWO_LINES) {
      const rk = clamp(16, kh - 6, 24);
      ways.push({ way: "slim", tp: 4, rk, cfs: 11, wav: 14, f: 0.85 * fontFor(kw - 31 - (reveal ? rk + 5 : 0), kh - 2, kh < SLIM_TWO_LINES) });
    }
    return ways.reduce((a, c) => (c.f > a.f + 0.5 ? c : a));
  };
  type Best = { q: number; cols: number; rows: number; head: number; kw: number; kh: number; pile: boolean; card: ReturnType<typeof written> };
  let best: Best | null = null;
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols);
    const sw = Math.min(duo ? most * 2 : most, (mid.w - gap * (cols - 1)) / cols);
    const sh = Math.min(duo ? most * 1.6 : most, (room - lift - gap * (rows - 1)) / rows);
    for (const pile of duo ? [false, true] : [false]) {
      const head = big ? 38 : sh < 100 ? 20 : sh < 150 && duo ? 22 : 26;
      const kh0 = sh - head - 3;
      const kh = Math.min(duo && pile ? (kh0 - 6) / 2 : kh0, most * 0.8);
      const kw = Math.min(duo && !pile ? (sw - 6) / 2 : sw, kh < 36 ? most : kh * 2.6, most);
      const khFit = Math.min(kh, kw * 0.95);
      if (khFit < 16) continue;
      const card = written(kw, khFit);
      const wide = duo && !pile ? kw * 2 + 6 : kw;
      const q = card.f * (wide < 96 ? 0.5 : 1) * (n % cols ? 0.9 : 1);
      if (!best || q > best.q + 0.5) best = { q, cols, rows, head, kw, kh: khFit, pile, card };
    }
  }
  // Nothing fits a middle this small: one row of the smallest cards, which the page then draws as it can.
  best ??= { q: 0, cols: n, rows: 1, head: 20, kw: Math.max(40, (mid.w - gap * (n - 1)) / n), kh: 16, pile: false, card: written(40, 16) };
  const piled = best.pile;
  const w = duo && !piled ? best.kw * 2 + 6 : best.kw;
  const h = best.head + 3 + (duo && piled ? best.kh * 2 + 6 : best.kh);
  const y0 = mid.y + lift + (room - lift - best.rows * h - (best.rows - 1) * gap) / 2;
  const cells: Point[] = [];
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / best.cols);
    const inRow = Math.min(best.cols, n - r * best.cols);
    const c = i - r * best.cols;
    cells.push([mid.x + (mid.w - inRow * w - (inRow - 1) * gap) / 2 + c * (w + gap) + w / 2, y0 + r * (h + gap) + h / 2]);
  }
  const { card } = best;
  const slim = card.way === "slim";
  return {
    cells,
    w,
    h,
    piled,
    way: card.way,
    tight: best.kw < 150 || best.head < 26,
    nocat: slim && best.kw < 150,
    tp: card.tp,
    rk: card.rk,
    rkf: card.rk * 0.64,
    cfs: card.cfs,
    tfs: slim ? clamp(12, best.kh * (best.kh < SLIM_TWO_LINES ? 0.6 : 0.42), 17) : clamp(12, card.f * 1.15, 36),
    bfs: clamp(13, card.rk * 0.4, 19),
    wav: card.wav,
    hh: best.head,
    hav: best.head - 4,
    hfs: big ? 21 : best.head < 26 ? 15 : 17,
  };
}
// A slim card this tall has room for an answer on two lines of 12px writing (2 x 12 x the answer's 1.05 line height, and
// the card's 2px of edge), so a long answer needn't shrink below that. Not the mock's: see spotsLayout, and the
// milestone's layout criteria (docs/milestones/M33-33c-match.md).
const SLIM_TWO_LINES = 27;
// A strip this tall has room for an answer on two lines of 17px, the most a slim card writes it (2 x 17 x 1.05), over its
// category (12.65) and inside its padding and edge (8), as spotsLayout counts them.
const STRIP_TWO_LINES = 57; // docs/research/mocks/33a/favorites-scribble.html, layoutSpots: its own sums for a strip, for two lines

// The hand along the bottom: a fan where its cards can stand apart (docs/research/mocks/33a/favorites-scribble.html,
// layoutHand), and where they can't, as on a phone, two rows of upright cards, each readable whole
// (docs/milestones/M33-33g-look-review.md, "The hand"). W: the hand's width; card: a fan's card; low: a row's card is this tall.
export type HandLayout = { rows: 1 | 2; w: number; h: number; tall: number; step: number; line: number; cards: { left: number; top: number; rot: number; y: number; origin: string }[] };
export function handLayout(W: number, n: number, card: { w: number; h: number; tall: number }, low: number): HandLayout {
  const big = W > 560; // docs/research/mocks/33a/favorites-scribble.html, layoutHand
  const edge = big ? 22 : 10; // docs/research/mocks/33a/favorites-scribble.html, layoutHand
  const step = n > 1 ? Math.min(card.w + 8, (W - 2 * edge - card.w) / (n - 1)) : 0; // docs/research/mocks/33a/favorites-scribble.html, layoutHand
  // docs/milestones/M33-33g-look-review.md, "The hand": under nine tenths of a card showing, a fan hides its words
  if (n > 1 && step < card.w * 0.9) {
    const gap = 6; // docs/milestones/M33-33g-look-review.md, "The hand"
    const top = 5; // docs/milestones/M33-33g-look-review.md, "The hand"
    const cols = Math.ceil(n / 2);
    const w = Math.min(130, (W - 2 * gap - gap * (cols - 1)) / cols); // docs/milestones/M33-33g-look-review.md, "The hand"
    const cards = Array.from({ length: n }, (_, i) => {
      const r = Math.floor(i / cols);
      const inRow = r ? n - cols : cols;
      const at = i - r * cols;
      const left = (W - inRow * w - (inRow - 1) * gap) / 2 + at * (w + gap);
      // A raised card grows, and one at the side grows inward.
      return { left, top: top + r * (low + gap), rot: 0, y: 0, origin: at === 0 ? "0%" : at === inRow - 1 ? "100%" : "50%" };
    });
    return { rows: 2, w, h: low, tall: top + 2 * low + 2 * gap, step: w + gap, line: low + gap, cards };
  }
  const x0 = (W - (card.w + step * (n - 1))) / 2;
  const turn = Math.min(big ? 10 : 9, n * 1.6); // docs/research/mocks/33a/favorites-scribble.html, layoutHand
  const sag = Math.min(big ? 14 : 12, n * 2.5); // docs/research/mocks/33a/favorites-scribble.html, layoutHand
  const cards = Array.from({ length: n }, (_, i) => {
    const t = n > 1 ? (i / (n - 1)) * 2 - 1 : 0;
    return { left: x0 + i * step, top: 0, rot: t * turn, y: t * t * sag, origin: "50%" };
  });
  return { rows: 1, ...card, step, line: card.tall, cards };
}
// Which card's own place is under a finger, or the nearest in its row (docs/research/mocks/33a/favorites-scribble.html, stripAt).
export function cardAt(x: number, y: number, { rows, cards, step, line }: HandLayout): number {
  const cols = Math.ceil(cards.length / rows);
  const from = rows === 2 && y >= cards[0].top + line ? cols : 0;
  const last = rows === 2 && !from ? cols - 1 : cards.length - 1;
  return clamp(from, from + Math.floor((x - cards[from].left) / Math.max(1, step)), last);
}

// Which card a tap on the raised card i is for: above its own place there is only it, and in its place and the row's, the
// card whose place it is (docs/research/mocks/33a/favorites-scribble.html, paintHand: 6px below the hand's top).
export function raisedAt(x: number, y: number, i: number, hand: HandLayout): number {
  return y <= hand.cards[i].top + 6 /* docs/research/mocks/33a/favorites-scribble.html, paintHand */ ? i : cardAt(x, y, hand);
}

// The most cards a Stack holds: the hand at the final.
export const STACK_MOST = FAVORITES_HAND[2];

export type SkyLayout =
  | { rows: false; tw: number; gap: number; slh: number; sg: number; th: number; fav: number; srk: number; srf: number; sfs: number }
  | { rows: true; cols: number; three: boolean; rg: number; sg: number; slh: number; fav: number; srk: number; srf: number; sfs: number };
// The Stack's reveal (docs/research/mocks/33a/favorites-scribble.html, buildSky): towers side by side where each can be
// wide enough to read; on a narrow screen a row of cards for each player, two to a line, or three when two would not all
// fit. W, H: the stage; sizes: each stack's number of cards.
export function skyLayout(W: number, H: number, sizes: number[]): SkyLayout {
  const n = sizes.length;
  const big = W >= 700;
  const gap = big ? 12 : 6;
  const tw = Math.floor(Math.min(210, (W - 66 - gap * (n - 1)) / n));
  if (tw >= 104) {
    const sg = 5;
    const slh = clamp(28, Math.floor((H - (big ? 150 : 132)) / STACK_MOST) - sg, 58);
    return { rows: false, tw, gap, slh, sg, th: STACK_MOST * slh + (STACK_MOST - 1) * sg, fav: big ? 56 : 44, srk: big ? 30 : 24, srf: big ? 21 : 18, sfs: big ? 20 : 17 };
  }
  const rg = 6;
  const sg = 3;
  const least = 52;
  const tall = (cols: number, cell: number) =>
    sizes.reduce(
      (sum, size) => {
        const lines = Math.ceil(size / cols);
        return sum + Math.max(least, lines * cell + (lines - 1) * sg);
      },
      14 + rg * (n - 1),
    );
  let cols = 2;
  let cell = 42;
  while (cell > 26 && tall(cols, cell) > H) cell--;
  const three = tall(cols, cell) > H;
  if (three) {
    cols = 3;
    cell = 40;
    while (cell > 28 && tall(cols, cell) > H) cell--;
  }
  return { rows: true, cols, three, rg, sg, slh: cell, fav: 30, srk: 22, srf: 17, sfs: three ? 15 : cell >= 34 ? 17 : 16 };
}

// How tall a place on the board a Stack is built on may be (docs/research/mocks/33a/favorites-scribble.html,
// buildBuilder): W, H are the stage's.
export function builderSlot(W: number, H: number): number {
  const phone = W < 560;
  const most = H - (phone ? 134 : 100);
  return clamp(68, phone ? most / 2 : most, phone ? 104 : 140);
}
