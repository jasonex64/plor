// The crayon's geometry for the live rooms (docs/milestones/M33-33b-rooms.md), ported from the look the human approved,
// docs/research/mocks/33a/favorites-scribble.html ("Crayon lines"): every outline and drawing is a wobbly wax line, drawn
// VARS times along one small, smooth drift so the page can step through the drawings, there and back. No DOM here, so it
// can be tested; src/app/live/crayon.tsx draws what these return.
import type { Drawing } from "@/live/state";

export type Point = [number, number];

// The mock's colours (docs/research/mocks/33a/favorites-scribble.html, "crayons and players"). The eight crayons mean
// "this player" and nothing else; pencil is someone watching, who has no crayon yet.
export const INK = "#2a211c";
export const SHEET = "#fffaf0";
export const PENCIL = "#8d8172";
const CRAYONS = [
  { wax: "#7cc36a", edge: "#3d8a34" },
  { wax: "#f0685c", edge: "#b8322a" },
  { wax: "#f59a45", edge: "#c2621a" },
  { wax: "#f7d04a", edge: "#b88d0c" },
  { wax: "#6eb4ee", edge: "#2c6fb5" },
  { wax: "#b091e8", edge: "#6f4bb8" },
  { wax: "#f49ac1", edge: "#c44d86" },
  { wax: "#c9976b", edge: "#8a5a33" },
];
export const crayonEdge = (colour: number | null): string => (colour === null ? PENCIL : CRAYONS[colour].edge);
const PENCIL_WAX = "#ddd6ca"; // docs/research/mocks/33a/favorites-scribble.html, CRAYONS: pencil
export const crayonWax = (colour: number | null): string => (colour === null ? PENCIL_WAX : CRAYONS[colour].wax);

// The mock's "drawings of one line: 24 steps there and back, about 2 s" (docs/research/mocks/33a/favorites-scribble.html).
export const VARS = 13;
export const STEP_MS = 82; // docs/research/mocks/33a/favorites-scribble.html, STEP_MS
const DRIFT = 1.15; // docs/research/mocks/33a/favorites-scribble.html, DRIFT: px a point strays, each way
export const OUTLINE_PAD = 8; // docs/research/mocks/33a/favorites-scribble.html, PAD: room round an outline for its wobble

// mulberry32, as the mock seeds every line (docs/research/mocks/33a/favorites-scribble.html, rng), so a line keeps its
// shape from one draw to the next.
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A whole number from a React id, so each outline has its own wobble without a counter that renders would move.
export function seedOf(id: string): number {
  let hash = 0;
  for (const ch of id) hash = (Math.imul(hash, 31) + ch.charCodeAt(0)) >>> 0; // the 31 of Java's String.hashCode, https://docs.oracle.com/javase/8/docs/api/java/lang/String.html#hashCode--
  return (hash % 9973) + 1; // docs/research/mocks/33a/favorites-scribble.html, roughSeed: small whole numbers from 1
}

// Where an element is in the slow sway (docs/research/mocks/33a/favorites-scribble.html, --ph).
export const phase = (seed: number, by: number): string => `${(-((seed * by) % 9)).toFixed(2)}s`; // docs/research/mocks/33a/favorites-scribble.html, drawRough and doodle

// docs/research/mocks/33a/favorites-scribble.html, drift: count drawings of one line along a smooth drift.
function drift(pts: Point[], rand: () => number, amp: number, count: number): Point[][] {
  const sway = pts.map(() => [(rand() * 2 - 1) * amp, (rand() * 2 - 1) * amp, (rand() * 2 - 1) * amp * 0.5, (rand() * 2 - 1) * amp * 0.5]);
  return Array.from({ length: count }, (_, k) => {
    const t = (Math.PI * k) / (VARS - 1);
    const c1 = Math.cos(t);
    const c2 = Math.cos(2 * t);
    return pts.map((p, i): Point => [p[0] + sway[i][0] * c1 + sway[i][2] * c2, p[1] + sway[i][1] * c1 + sway[i][3] * c2]);
  });
}

const fmt = (p: Point) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;

// docs/research/mocks/33a/favorites-scribble.html, smoothClosed and smoothOpen: a curve through the points' midpoints.
function smoothClosed(pts: Point[]): string {
  const n = pts.length;
  const mid = (a: Point, b: Point): Point => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M${fmt(mid(pts[n - 1], pts[0]))}`;
  for (let i = 0; i < n; i++) d += `Q${fmt(pts[i])} ${fmt(mid(pts[i], pts[(i + 1) % n]))}`;
  return `${d}Z`;
}

// A single point is a dot: a line too short to see but long enough for its round ends to draw
// (docs/research/mocks/33a/favorites-scribble.html, smoothOpen).
export function smoothOpen(pts: Point[]): string {
  if (pts.length === 1) return `M${fmt(pts[0])}l0.1 0.1`;
  let d = `M${fmt(pts[0])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const m: Point = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2];
    d += `Q${fmt(pts[i])} ${fmt(i === pts.length - 2 ? pts[i + 1] : m)}`;
  }
  if (pts.length === 2) d += `L${fmt(pts[1])}`;
  return d;
}

// docs/research/mocks/33a/favorites-scribble.html, rectPoints: the points an outline is drawn through.
function rectPoints(w: number, h: number, r: number, j: number, rand: () => number): Point[] {
  const pts: Point[] = [];
  const jit = () => (rand() * 2 - 1) * j;
  const edge = (x1: number, y1: number, x2: number, y2: number) => {
    const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / 44));
    for (let i = 0; i <= n; i++) pts.push([x1 + ((x2 - x1) * i) / n + jit(), y1 + ((y2 - y1) * i) / n + jit()]);
  };
  edge(r, 0, w - r, 0);
  edge(w, r, w, h - r);
  edge(w - r, h, r, h);
  edge(0, h - r, 0, r);
  return pts;
}
// docs/research/mocks/33a/favorites-scribble.html, circlePoints.
function circlePoints(w: number, h: number, j: number, rand: () => number): Point[] {
  const n = 12;
  const off = rand() * 6;
  return Array.from({ length: n }, (_, i): Point => {
    const a = ((i + off) / n) * 2 * Math.PI;
    return [w / 2 + (w / 2 + (rand() * 2 - 1) * j) * Math.cos(a), h / 2 + (h / 2 + (rand() * 2 - 1) * j) * Math.sin(a)];
  });
}
// docs/research/mocks/33a/favorites-scribble.html, linePoints.
function linePoints(w: number, h: number, j: number, rand: () => number): Point[] {
  const n = Math.max(2, Math.round(w / 30));
  return Array.from({ length: n + 1 }, (_, i): Point => [(w * i) / n, h + (rand() * 2 - 1) * j]);
}

export type OutlineLook = {
  shape: "rect" | "circle" | "line";
  // The line's width, and its corners' radius for a rect.
  sw: number;
  r: number;
  // A dashed line is drawn once over, a solid one twice: "a second, lighter pass of the crayon".
  dashed: boolean;
  // Drawn once: it does not breathe.
  still: boolean;
  seed: number;
};

// An element's outline, w by h: each drawing of it as path data, with the second, lighter pass when there is one
// (docs/research/mocks/33a/favorites-scribble.html, drawRough).
export function outlinePaths(w: number, h: number, look: OutlineLook): { first: string[]; second: string[] | null } {
  const { shape } = look;
  const j = shape === "circle" ? Math.min(2.2, w / 22) : 1.9;
  const count = look.still ? 1 : VARS;
  const amp = Math.min(DRIFT, Math.max(0.5, Math.min(w, h) / 34));
  const rand = rng(look.seed * 31 + 7);
  const outline = () => {
    if (shape === "circle") return circlePoints(w, h, j, rand);
    if (shape === "line") return linePoints(w, h - 2, 1.6, rand);
    return rectPoints(w, h, Math.min(look.r, w / 2, h / 2), j, rand);
  };
  const toPath = shape === "line" ? smoothOpen : smoothClosed;
  const first = drift(outline(), rand, amp, count).map(toPath);
  const second = look.dashed ? null : drift(outline(), rand, amp, count).map(toPath);
  return { first, second };
}

// One stroke of a drawing: its points, its colour and width when they aren't the drawing's own, the wax it is coloured
// in with (dense: closer and solid), and bare for wax with no outline (docs/research/mocks/33a/favorites-scribble.html,
// sketch).
export type Stroke = { p: Point[]; c?: string; w?: number; wax?: string; dense?: boolean; bare?: boolean };

// docs/research/mocks/33a/favorites-scribble.html, hatch: one zigzag of wax back and forth inside a shape.
export function hatch(poly: Point[], gap: number, deg: number): Point[] {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const rot = poly.map(([x, y]): Point => [x * c + y * s, y * c - x * s]);
  const ys = rot.map((p) => p[1]);
  const out: Point[] = [];
  let back = false;
  for (let y = Math.min(...ys) + gap * 0.8; y < Math.max(...ys) - gap * 0.4; y += gap) {
    const xs: number[] = [];
    rot.forEach((p, i) => {
      const q = rot[(i + 1) % rot.length];
      if (p[1] <= y !== q[1] <= y) xs.push(p[0] + ((y - p[1]) * (q[0] - p[0])) / (q[1] - p[1]));
    });
    const lo = Math.min(...xs) + gap * 0.7;
    const hi = Math.max(...xs) - gap * 0.7;
    if (xs.length < 2 || hi <= lo) continue;
    for (const x of back ? [hi, lo] : [lo, hi]) out.push([x * c - y * s, x * s + y * c]);
    back = !back;
  }
  return out;
}

export type SketchLook = { jit: number; amp: number; gap: number; seed: number; still: boolean };
export type SketchLine = { moves: string[]; stroke?: string; width?: number; opacity?: number };

// A loose crayon drawing from lists of points: a portrait or a piece of decor. Each line comes back as path data for
// each of its drawings (docs/research/mocks/33a/favorites-scribble.html, sketch).
export function sketchLines(strokes: Stroke[], look: SketchLook): SketchLine[] {
  const count = look.still ? 1 : VARS;
  const rand = rng(look.seed);
  const loose = (pts: Point[]) => pts.map((q): Point => [q[0] + (rand() * 2 - 1) * look.jit, q[1] + (rand() * 2 - 1) * look.jit]);
  const lines: SketchLine[] = [];
  for (const s of strokes) {
    if (s.wax) {
      const gap = s.dense ? look.gap * 0.62 : look.gap;
      const zig = hatch(s.p, gap, -32);
      if (zig.length > 1) lines.push({ moves: drift(loose(zig), rand, look.amp, count).map(smoothOpen), stroke: s.wax, width: gap * (s.dense ? 1.5 : 1.02), opacity: s.dense ? 1 : 0.62 });
    }
    if (!s.bare) lines.push({ moves: drift(loose(s.p), rand, look.amp, count).map(smoothOpen), stroke: s.c, width: s.w });
  }
  return lines;
}

// A player's drawing as strokes in their own crayon, which the portrait's svg gives its lines.
export const drawingStrokes = (drawing: Drawing): Stroke[] => drawing.map((p) => ({ p }));

// The picture of a player who hasn't drawn one (docs/research/mocks/33a/favorites-scribble.html, PICS.squiggle).
export const SQUIGGLE: Drawing = [[[30, 34], [70, 38], [32, 48], [68, 54], [34, 64], [66, 70]]];

// docs/research/mocks/33a/favorites-scribble.html, arc, box, firm and leaf: the shapes the decor is built from. firm
// keeps corners corners: each side gets two more points, so the crayon only rounds the very tip.
const arc = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n: number): Point[] =>
  Array.from({ length: n + 1 }, (_, i): Point => {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  });
const box = (x: number, y: number, w: number, h: number): Point[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];
// docs/research/mocks/33a/favorites-scribble.html, firm.
const firm = (pts: Point[]): Point[] =>
  pts
    .slice(0, -1)
    .flatMap((p, i): Point[] => {
      const q = pts[i + 1];
      return [p, [p[0] + (q[0] - p[0]) * 0.22, p[1] + (q[1] - p[1]) * 0.22], [p[0] + (q[0] - p[0]) * 0.78, p[1] + (q[1] - p[1]) * 0.78]];
    })
    .concat([pts[pts.length - 1]]);
const leaf = (x: number, y: number, tx: number, ty: number, fat: number): Point[] => {
  const nx = (ty - y) * fat;
  const ny = (x - tx) * fat;
  const mx = (x + tx) / 2;
  const my = (y + ty) / 2;
  return [[x, y], [mx + nx, my + ny], [tx, ty], [mx - nx, my - ny], [x, y]];
};

// The room's decor: "the same crayon as the portraits, in muted wax that is nobody's colour"
// (docs/research/mocks/33a/favorites-scribble.html, "decor" and DOODLES).
const SLATE = "#6c7783", SLATE_WAX = "#b7c0c7"; // docs/research/mocks/33a/favorites-scribble.html
export const TAN = "#a8926a";
const TAN_WAX = "#dccfae"; // docs/research/mocks/33a/favorites-scribble.html
const DUST = "#a3898a", DUST_WAX = "#dcc9c6"; // docs/research/mocks/33a/favorites-scribble.html
const SAGE = "#7f8b74", SAGE_WAX = "#bfc8b2"; // docs/research/mocks/33a/favorites-scribble.html
// docs/research/mocks/33a/favorites-scribble.html, DOODLES.
export const DOODLES = {
  window: [
    { p: box(20, 12, 60, 62), wax: SLATE_WAX, bare: true },
    { p: firm(box(20, 12, 60, 62)), c: SLATE },
    { p: [[50, 14], [50, 72]], c: SLATE },
    { p: [[22, 43], [78, 43]], c: SLATE },
    { p: arc(65, 28, 6, 6, 0, 360, 8), c: TAN },
    { p: [[10, 84], [90, 84]], c: TAN, w: 8 },
  ],
  plant: [
    { p: leaf(50, 62, 26, 14, 0.24), c: SAGE, wax: SAGE_WAX },
    { p: leaf(50, 62, 66, 10, 0.2), c: SAGE, wax: SAGE_WAX },
    { p: leaf(50, 62, 88, 38, 0.22), c: SAGE, wax: SAGE_WAX },
    { p: leaf(50, 62, 12, 44, 0.2), c: SAGE, wax: SAGE_WAX },
    { p: firm([[30, 62], [70, 62], [64, 92], [36, 92], [30, 62]]), c: TAN, wax: TAN_WAX },
  ],
  notes: [
    { p: firm([[10, 16], [50, 10], [55, 50], [15, 56], [10, 16]]), c: TAN, wax: TAN_WAX },
    { p: [[21, 26], [42, 23]], c: SLATE },
    { p: [[23, 36], [45, 33]], c: SLATE },
    { p: [[25, 46], [38, 44]], c: SLATE },
    { p: firm([[50, 46], [90, 52], [85, 92], [45, 86], [50, 46]]), c: DUST, wax: DUST_WAX },
    { p: [[68, 82], [57, 68], [61, 61], [68, 67], [75, 61], [79, 68], [68, 82]], c: SLATE },
  ],
  cat: [
    { p: arc(60, 66, 32, 18, 150, 395, 12).concat([[32, 75]]), c: SLATE, wax: SLATE_WAX },
    { p: arc(30, 56, 16, 14, 0, 360, 12), c: SLATE, wax: SLATE_WAX },
    { p: [[17, 48], [15, 32], [27, 43]], c: SLATE },
    { p: [[34, 43], [44, 32], [44, 49]], c: SLATE },
    { p: [[22, 56], [25, 58], [28, 56]], c: SLATE, w: 4 },
    { p: [[33, 56], [36, 58], [39, 56]], c: SLATE, w: 4 },
    { p: [[90, 70], [95, 82], [78, 88], [56, 86]], c: SLATE },
  ],
  mug: [
    { p: firm([[24, 36], [28, 88], [62, 88], [66, 36], [24, 36]]), c: DUST, wax: DUST_WAX },
    { p: arc(67, 60, 14, 15, -75, 75, 6), c: DUST },
    { p: [[36, 25], [31, 17], [38, 9]], c: SLATE },
    { p: [[53, 25], [48, 16], [55, 8]], c: SLATE },
  ],
  crayons: [
    { p: firm([[10, 60], [58, 24], [66, 35], [18, 71], [10, 60]]), c: SLATE, wax: SLATE_WAX },
    { p: [[58, 24], [74, 16], [66, 35]], c: SLATE },
    { p: [[25, 49], [33, 60]], c: SLATE },
    { p: firm([[26, 78], [78, 66], [81, 78], [29, 90], [26, 78]]), c: DUST, wax: DUST_WAX },
    { p: [[78, 66], [93, 68], [81, 78]], c: DUST },
    { p: [[42, 75], [45, 86]], c: DUST },
  ],
  lamp: [
    { p: [[50, 4], [50, 30]], c: SLATE },
    { p: firm([[24, 64], [38, 30], [62, 30], [76, 64], [24, 64]]), c: TAN, wax: TAN_WAX },
    { p: arc(50, 66, 9, 9, 10, 170, 5), c: DUST },
    { p: [[28, 78], [23, 88]], c: DUST },
    { p: [[50, 84], [50, 94]], c: DUST },
    { p: [[72, 78], [77, 88]], c: DUST },
  ],
} satisfies Record<string, Stroke[]>;
export type DoodleName = keyof typeof DOODLES;

// The objectives' pictures, crayon in ink, in a 48 by 48 square (docs/research/mocks/33a/favorites-scribble.html, OBJ_PICS).
export const OBJ_PICS = {
  best: [{ p: arc(24, 29, 13, 13, 0, 360, 12) }, { p: [[16, 18], [12, 4], [36, 4], [32, 18]] }, { p: [[20, 28], [25, 23], [25, 37]] }],
  middle: [{ p: arc(8, 22, 4, 4, 0, 360, 8) }, { p: arc(24, 22, 9, 9, 0, 360, 12), wax: INK, dense: true }, { p: arc(40, 22, 4, 4, 0, 360, 8) }, { p: [[5, 41], [43, 41]] }],
  worst: [{ p: [[24, 5], [24, 35]] }, { p: [[12, 24], [24, 37], [36, 24]] }, { p: [[9, 44], [39, 44]] }],
  odd: [
    { p: arc(13, 13, 7, 7, 0, 360, 10) },
    { p: arc(35, 13, 7, 7, 0, 360, 10) },
    { p: arc(13, 35, 7, 7, 0, 360, 10) },
    { p: [[35, 25], [45, 35], [35, 45], [25, 35], [35, 25]], wax: INK, dense: true },
  ],
  pairs: [
    { p: firm([[5, 12], [20, 9], [23, 38], [8, 41], [5, 12]]) },
    { p: firm([[27, 10], [42, 13], [39, 42], [24, 39], [27, 10]]) },
    { p: [[14, 24], [14.5, 26]], w: 6 },
    { p: [[33, 25], [33.5, 27]], w: 6 },
  ],
  stack: [
    { p: [[9, 41], [39, 41]], w: 6.5 },
    { p: [[12, 30], [42, 30]], w: 6.5 },
    { p: [[7, 19], [37, 19]], w: 6.5 },
    { p: [[13, 8], [38, 8]], w: 6.5 },
  ],
} satisfies Record<string, Stroke[]>;
export type ObjName = keyof typeof OBJ_PICS;
