// Fragments in play, as cut paper (docs/milestones/M44-bigger-game-screens.md, 44b; the mock, docs/research/mocks/44a/
// big-screens.html, Fragments' setup B): a sheet of blue paper with every letter of the word an odd-shaped piece of
// coloured paper on it. The wrapper marks the screen with data-look="cutpaper" and carries the look's colours and font
// (cut-paper.module.css); inside it the kit's pieces draw in the look's colours, as in the other looks. Out of a run the
// same look is a sheet of the blue paper round the game's cream card (44d): the mock drew neither the start card nor
// the result, so both are this ticket's judgement, in the play screen's parts.
import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { lilitaOnePaper } from "./look-fonts";
import { lessMotion } from "./shown";
import styles from "./cut-paper.module.css";

// play: the look covers the window, as the play frame inside it does. card: out of a run, the game's card, which the look
// colours (src/app/start-card.tsx; 44f).
export function CutPaper({ as, children }: { as: "play" | "card"; children: ReactNode }) {
  return (
    <div data-look="cutpaper" className={`${lilitaOnePaper.variable} ${styles.look} ${styles[as]}`}>
      {children}
    </div>
  );
}

// The blue paper as the play frame's own page (src/app/play-frame.tsx).
export const PAGE = styles.page;

// A number from 0 to 1 that is always the same for the same piece and use, so a piece keeps its shape as the word grows
// (docs/research/mocks/44a/big-screens.html, `rnd`).
const rnd = (i: number, k: number) => {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

// From where the path stands to (x2, y2), with a knob sticking out to the side (1 right, -1 left, 0 none), its middle c
// of the way along (docs/research/mocks/44a/big-screens.html, `knob`).
function knob(x1: number, y1: number, x2: number, y2: number, side: number, c: number) {
  if (side === 0) return `L${x2} ${y2}`;
  const len = Math.hypot(x2 - x1, y2 - y1);
  const at = (t: number, d: number) => `${(x1 + (x2 - x1) * t + side * d * len).toFixed(1)} ${(y1 + (y2 - y1) * t).toFixed(1)}`;
  return `L${at(c - 0.13, 0)}C${at(c - 0.05, 0.03)} ${at(c - 0.17, 0.17)} ${at(c, 0.17)}C${at(c + 0.17, 0.17)} ${at(c + 0.05, 0.03)} ${at(c + 0.13, 0)}L${x2} ${y2}`;
}

// The papers a typed letter is cut from, in turn (docs/research/mocks/44a/big-screens.html, `PAPER`).
const PAPER = ["#ff9d8c", "#84d9cb", "#cdb9f7", "#aede8a", "#ffbad8", "#a3c8ff"];

// A piece's measures in the drawing's own units (docs/research/mocks/44a/big-screens.html, `pieces`): its height, its
// least width and how much wider it may be, how far a corner may sit off the square, how far its top and bottom may bow,
// the gap between loose pieces, the room round the row, and the letter's size, its ground (below) and its baseline.
const PIECE = { height: 84, width: 68, wider: 30, slantX: 24, slantY: 20, bow: 16, gap: 13, room: 30, letter: 54, ground: 20, baseline: 19 } as const; // docs/research/mocks/44a/big-screens.html

// The word as cut paper pieces in a row, no two the same shape, each one's knob in its neighbour's side (the mock's
// `pieces`). The round's letters, where the word holds them, are the yellow ones and stay joined. open: the word doesn't
// count yet, so its ends have knobs too and the other pieces lie loose; typed: the word is the player's, so each
// piece lands as it is typed; gone: letters just deleted, which drop off (onGone: one has). Closed, the pieces snap
// together from where they lay loose. start: a closed row stands at the left of its place, still. For the eye only: the screen says the letters and the word in text.
export function Pieces({ word, fragment, bonus, open, typed = false, gone = "", onGone, start = false }: { word: string; fragment: string; bonus: string | null; open: boolean; typed?: boolean; gone?: string; onGone?: () => void; start?: boolean }) {
  const letters = [...word];
  const n = letters.length;
  const all = [...letters, ...gone];
  const at = word.indexOf(fragment);
  const held = (i: number) => at >= 0 && i >= at && i < at + fragment.length;
  // The joints between pieces, left to right: where each crosses the top and the bottom, which way its knob points and
  // how far down it sits.
  const joints: { x: number; tx: number; ty: number; bx: number; by: number; side: number; c: number }[] = [];
  for (let j = 0, x = 0; j <= all.length; x += PIECE.width + rnd(j, 7) * PIECE.wider, j++) {
    joints.push({
      x,
      tx: x + (rnd(j, 1) - 0.5) * PIECE.slantX,
      ty: (rnd(j, 2) - 0.5) * PIECE.slantY,
      bx: x + (rnd(j, 3) - 0.5) * PIECE.slantX,
      by: PIECE.height + (rnd(j, 4) - 0.5) * PIECE.slantY,
      side: rnd(j, 5) < 0.5 ? -1 : 1,
      c: 0.36 + rnd(j, 6) * 0.28,
    });
  }
  // Where each piece lies while loose: a gap apart; the round's own letters stay joined.
  const off = [0];
  for (let i = 1; i < all.length; i++) off.push(off[i - 1] + (held(i - 1) && held(i) ? 0 : PIECE.gap));
  const spread = off[Math.max(0, n - 1)];
  const loose = joints[n].x + 2 * PIECE.room + spread;
  const width = open ? loose : loose - spread;
  const mid = joints[n].x / 2;
  const row = useGlide(mid, width, start ? width : loose);
  // At the left of its place the row keeps only a corner's slant clear there, so rows of words start at one edge.
  const from = start ? -PIECE.slantX / 2 : mid - width / 2;
  return (
    <svg aria-hidden="true" data-pieces="" className={styles.pieces} preserveAspectRatio={start ? "xMinYMid" : undefined} viewBox={`${from} ${-PIECE.room} ${start ? joints[n].x + PIECE.room - from : width} ${PIECE.height + 2 * PIECE.room}`}>
      <g ref={row}>
        {all.map((letter, i) => {
          const [L, R] = [joints[i], joints[i + 1]];
          const has = i < n && held(i);
          const left = open || i > 0 ? L.side : 0;
          const right = open || i < n - 1 ? R.side : 0;
          const mid = (L.x + R.x) / 2;
          const shape = `M${L.tx} ${L.ty}Q${mid} ${(L.ty + R.ty) / 2 + (rnd(i, 8) - 0.5) * PIECE.bow} ${R.tx} ${R.ty}${knob(R.tx, R.ty, R.bx, R.by, right, R.c)}Q${mid} ${(L.by + R.by) / 2 + (rnd(i, 11) - 0.5) * PIECE.bow} ${L.bx} ${L.by}${knob(L.bx, L.by, L.tx, L.ty, left, 1 - L.c)}Z`;
          // The letter stands clear of a knob in its side: 5 units toward the other one (the mock's `text`).
          const x = mid + 5 * (Number(left > 0) - Number(right < 0));
          const y = (L.ty + R.ty + L.by + R.by) / 4;
          const kind = i >= n ? styles.off : [open ? styles.loose : styles.snap, typed && styles.on].filter(Boolean).join(" ");
          const paper = has ? "var(--paper-yellow)" : letter === bonus && i < n ? "var(--paper-hot)" : PAPER[i % PAPER.length];
          // How a piece lies while loose (the mock's --dy and --rot: up to 6 units up or down and 2.5 degrees round), and its
          // turn in the snap, the middle pieces first.
          const lie = { "--paper": paper, "--dx": off[i] - spread / 2, "--dy": has ? 0 : (rnd(i, 9) - 0.5) * 12, "--rot": `${has ? 0 : (rnd(i, 10) - 0.5) * 5}deg`, "--k": Math.abs(i - (n - 1) / 2) } as CSSProperties; // docs/research/mocks/44a/big-screens.html
          return (
            <g key={`${i}${letter}`} data-letter={letter} data-held={has || undefined} data-gone={i >= n || undefined} className={`${styles.piece} ${kind}`} style={lie} onAnimationEnd={i >= n ? onGone : undefined}>
              <path className={styles.under} d={shape} />
              <path d={shape} />
              {/* The letter is drawn as a capital, so the drawing's text is never the round's letters as the page says them
                  (e2e/play2.e2e.ts finds those by their text). Its ground: the paper again, right under the letter, where e2e/looks.ts reads what a drawn text stands on. */}
              <rect x={x - PIECE.ground} y={y - PIECE.ground} width={2 * PIECE.ground} height={2 * PIECE.ground} />
              <text x={x} y={y + PIECE.baseline} fontSize={PIECE.letter}>
                {letter.toUpperCase()}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}

// How long the row takes to its new place and size as the word changes: as long as a typed piece takes to land
// (cut-paper.module.css, .on; docs/research/mocks/44a/big-screens.html, `land`).
const GLIDE_MS = 260;

// The row of pieces is drawn to fit its place, so each letter moves and resizes all of it. This carries the row there from
// wherever it is on the screen, part of the way through its last move included, so a fast typist never sees it jump. mid
// and width: the drawing's middle and width in its own units; from: the width it is first carried from.
function useGlide(mid: number, width: number, from: number) {
  const row = useRef<SVGGElement>(null);
  const last = useRef({ mid, width: from });
  useLayoutEffect(() => {
    const was = last.current;
    last.current = { mid, width };
    if ((was.mid === mid && was.width === width) || lessMotion()) return;
    const g = row.current!;
    const place = g.ownerSVGElement!.getBoundingClientRect();
    const size = (w: number) => Math.min(place.width / w, place.height / (PIECE.height + 2 * PIECE.room));
    const middle = PIECE.height / 2;
    const start = new DOMMatrix()
      .translate(mid, middle)
      .scale(size(was.width) / size(width))
      .translate(-was.mid, -middle)
      .multiply(new DOMMatrix(getComputedStyle(g).transform));
    for (const moving of g.getAnimations()) moving.cancel();
    g.animate([{ transform: start.toString() }, { transform: "none" }], { duration: GLIDE_MS, easing: getComputedStyle(g).getPropertyValue("--ease") });
  }, [mid, width]);
  return row;
}

// Three loose scraps of paper at the foot of a round, for the eye only and marked data-cutpaper, so a test can hold them
// clear of what the player reads and presses (e2e/fragments-look.e2e.ts). Their shapes are three of the mock's pieces
// (docs/research/mocks/44a/big-screens.html, `pieces`), drawn small.
export function Scraps() {
  return (
    <svg aria-hidden="true" data-cutpaper="scraps" className={styles.scraps} viewBox="0 0 120 36">
      <path style={{ "--paper": PAPER[1] } as CSSProperties} d="M4 10l22-4 3 9c5-1 5 7 0 6l2 9-24 2z" />
      <path style={{ "--paper": PAPER[2] } as CSSProperties} d="M46 6l24 3-2 8c-5-1-5 7 0 6l-1 9-23-3z" />
      <path style={{ "--paper": PAPER[0] } as CSSProperties} d="M88 12l14-8 12 10-5 16-18 2z" />
    </svg>
  );
}

// The loose pieces of a jigsaw on the table: where each lies on it (wide: only where the card has the room), and their size
// and turn, which are by the same steady chance as the letters' pieces.
const LOOSE: { at: CSSProperties; wide?: boolean }[] = [
  { at: { left: "-44px", bottom: "1%" } },
  { at: { right: "-44px", top: "-5%" } },
  { at: { right: "24%", bottom: "3%" }, wide: true },
  { at: { left: "-44px", top: "-11%" } },
  { at: { right: "14%", top: "-14%" }, wide: true },
  { at: { left: "22%", bottom: "-2%" }, wide: true },
];
const LYING = { least: 74, more: 20, turn: 60, turnBy: 7, room: 20 } as const; // docs/milestones/M44-bigger-game-screens.md, 44f, Numbers

// A side from where the path stands along (dx, dy), its knob to the left of the way it goes (1), to the right (-1).
function side(dx: number, dy: number, way: number) {
  const at = (t: number, d: number) => `${(dx * t + dy * d * way).toFixed(1)} ${(dy * t - dx * d * way).toFixed(1)}`;
  return `l${at(0.38, 0)}c${at(0.08, 0.03)} ${at(-0.05, 0.19)} ${at(0.12, 0.19)}c${at(0.17, 0)} ${at(0.04, -0.16)} ${at(0.12, -0.19)}L`;
}
function Jigsaw({ i }: { i: number }) {
  const [w, h] = [LYING.least + rnd(i, 1) * LYING.more, LYING.least + rnd(i, 2) * LYING.more];
  // Which way each side's knob goes: top, right, bottom, left.
  const [top, right, bottom, left] = [..."abcd"].map((side) => (rnd(i, side.charCodeAt(0)) < 1 / 2 ? -1 : 1));
  const shape = `M0 0${side(w, 0, top)}${w} 0${side(0, h, right)}${w} ${h}${side(-w, 0, bottom)}0 ${h}${side(0, -h, left)}0 0z`;
  const [width, height] = [w + 2 * LYING.room, h + 2 * LYING.room];
  return (
    <svg
      aria-hidden="true"
      data-cutpaper="loose"
      data-wide={LOOSE[i].wide}
      className={styles.lying}
      viewBox={`${-LYING.room} ${-LYING.room} ${width} ${height}`}
      width={width}
      height={height}
      style={{ ...LOOSE[i].at, rotate: `${(rnd(i, LYING.turnBy) - 1 / 2) * LYING.turn}deg`, "--paper": PAPER[(i + 1) % PAPER.length] } as CSSProperties}
    >
      <path className={styles.under} d={shape} />
      <path d={shape} />
    </svg>
  );
}

// The blue table the start screen and the result share (docs/milestones/M44-bigger-game-screens.md, 44f): loose pieces
// lying round what is on it, and at its foot the edge of the cream sheet the rest is on, cut by a pair of scissors that
// have stopped on the way. For the eye only, but for children.
export function Table({ children }: { children: ReactNode }) {
  return (
    <div data-table="" className={styles.table}>
      {LOOSE.map((_, i) => (
        <Jigsaw key={i} i={i} />
      ))}
      {children}
      <svg aria-hidden="true" data-cutpaper="edge" className={styles.edge} viewBox="0 0 800 24" preserveAspectRatio="none">
        <path d="M0 12L70 6 160 14 240 8 330 15 420 9 500 13 590 6 680 12 740 8 800 13V24H0z" />
      </svg>
      <svg aria-hidden="true" data-cutpaper="scissors" className={styles.scissors} viewBox="0 0 120 70">
        <path className={styles.blade} d="M52 33L112 10q6 0 5 4L60 44z" />
        <path className={styles.blade} d="M52 37L112 60q6 0 5-4L60 26z" />
        <path className={styles.grip} d="M58 30L38 22M58 40L38 48" />
        <ellipse className={styles.grip} cx="24" cy="17" rx="17" ry="11" transform="rotate(18 24 17)" />
        <ellipse className={styles.grip} cx="24" cy="53" rx="17" ry="11" transform="rotate(-18 24 53)" />
        <circle cx="58" cy="35" r="3.5" />
      </svg>
    </div>
  );
}

// The name as a block of jigsaw pieces, three to a row, for a card taller than it is wide: every inner side is shared by
// two pieces, one's knob in the other's side. The pieces snap together as the row's do.
const BLOCK = { across: 3, width: 96, height: 88, slant: 14, gap: 13, turn: 8, room: 16 } as const; // docs/milestones/M44-bigger-game-screens.md, 44f, Numbers
function Block({ word, fragment }: { word: string; fragment: string }) {
  const [across, down] = [BLOCK.across, Math.ceil(word.length / BLOCK.across)];
  const at = word.indexOf(fragment);
  // Where four pieces meet, and which way the knob goes on the side to its right (k 3) and under it (k 4); none at the edge.
  const corner = (c: number, r: number) => {
    const i = r * (across + 1) + c;
    return [c * BLOCK.width + (rnd(i, 1) - 1 / 2) * BLOCK.slant, r * BLOCK.height + (rnd(i, 2) - 1 / 2) * BLOCK.slant];
  };
  const way = (c: number, r: number, k: 3 | 4) => ((k === 3 ? r % down : c % across) === 0 ? 0 : rnd(r * (across + 1) + c, k) < 1 / 2 ? -1 : 1);
  const edge = (from: number[], to: number[], knob: number) => (knob === 0 ? `L${to[0]} ${to[1]}` : `${side(to[0] - from[0], to[1] - from[1], knob)}${to[0]} ${to[1]}`);
  const { room } = BLOCK;
  return (
    <svg aria-hidden="true" className={styles.pieces} viewBox={`${-room} ${-room} ${across * BLOCK.width + 2 * room} ${down * BLOCK.height + 2 * room}`}>
      {[...word].map((letter, i) => {
        const [c, r] = [i % across, Math.floor(i / across)];
        const [a, b, d, e] = [corner(c, r), corner(c + 1, r), corner(c + 1, r + 1), corner(c, r + 1)];
        const shape = `M${a[0]} ${a[1]}${edge(a, b, way(c, r, 3))}${edge(b, d, way(c + 1, r, 4))}${edge(d, e, -way(c, r + 1, 3))}${edge(e, a, -way(c, r, 4))}Z`;
        const [x, y] = [(a[0] + b[0] + d[0] + e[0]) / 4, (a[1] + b[1] + d[1] + e[1]) / 4];
        const has = i >= at && i < at + fragment.length;
        const lie = {
          "--paper": has ? "var(--paper-yellow)" : PAPER[i % PAPER.length],
          "--dx": (c - (across - 1) / 2) * BLOCK.gap,
          "--dy": (r - (down - 1) / 2) * BLOCK.gap,
          "--rot": `${(rnd(i, 10) - 1 / 2) * BLOCK.turn}deg`,
          "--k": Math.abs(i - (word.length - 1) / 2),
        } as CSSProperties;
        return (
          <g key={i} data-letter={letter} data-held={has || undefined} className={`${styles.piece} ${styles.snap}`} style={lie}>
            <path className={styles.under} d={shape} />
            <path d={shape} />
            <rect x={x - PIECE.ground} y={y - PIECE.ground} width={2 * PIECE.ground} height={2 * PIECE.ground} />
            <text x={x} y={y + PIECE.baseline} fontSize={PIECE.letter}>
              {letter.toUpperCase()}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// The start screen's drawing: the game's name as pieces, in one row on a wide card and in a block of three rows on a tall
// one (cut-paper.module.css shows the one that fits), with three of its letters in the yellow, as a round's letters are
// inside a word, so the rule is seen before it is read.
export function CutTable({ name }: { name: string }) {
  const word = name.toLowerCase();
  return (
    <Table>
      <h2 className={styles.cutName}>
        <span className="sr-only">{name}</span>
        <span aria-hidden="true" data-cutpaper="sample" className={styles.inRow}>
          <Pieces word={word} fragment="rag" bonus={null} open={false} start />
        </span>
        <span aria-hidden="true" data-cutpaper="sample" className={styles.inBlock}>
          <Block word={word} fragment="rag" />
        </span>
      </h2>
    </Table>
  );
}

// The result's drawing (44f): the points as pieces, snapped together, with their unit on a slip of the yellow paper.
// children: its heading. The total is read out as one text.
export function CutScore({ points, children }: { points: number; children: ReactNode }) {
  return (
    <Table>
      <div className={styles.cutScore}>
        {children}
        <p>
          <span className="sr-only">
            {points} {points === 1 ? "point" : "points"}
          </span>
          <span aria-hidden="true" data-digits="" className={styles.digits}>
            <Pieces word={String(points)} fragment="" bonus={null} open={false} />
          </span>
          <span aria-hidden="true" className={styles.unit}>
            {points === 1 ? "point" : "points"}
          </span>
        </p>
      </div>
    </Table>
  );
}

// The game's band on its card on Today (src/app/banner.tsx, Band; M20 20o-3): the class that gives the band the look's
// colours and none of the theme's slots, and its two drawings, a scrap of cut paper at each end, two of the foot's
// (Scraps).
export const BAND = styles.todayBand;

export function BandArt() {
  return (
    <>
      <svg aria-hidden="true" data-cutpaper="band-scrap" data-end="start" className={styles.bandScrap} viewBox="0 0 30 26">
        <path style={{ "--paper": PAPER[0] } as CSSProperties} d="M2 5l22-4 3 9c5-1 5 7 0 6l2 9-24 2z" />
      </svg>
      <svg aria-hidden="true" data-cutpaper="band-scrap" data-end="end" className={styles.bandScrap} viewBox="0 0 30 26">
        <path style={{ "--paper": PAPER[1] } as CSSProperties} d="M2 1l24 3-2 8c-5-1-5 7 0 6l-1 7-23-3z" />
      </svg>
    </>
  );
}
