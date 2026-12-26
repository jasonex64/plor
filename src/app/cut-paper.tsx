// Fragments in play, as cut paper (docs/milestones/M44-bigger-game-screens.md, 44b; the mock, docs/research/mocks/44a/
// big-screens.html, Fragments' setup B): a sheet of blue paper with every letter of the word an odd-shaped piece of
// coloured paper on it. The wrapper marks the screen with data-look="cutpaper" and carries the look's colours and font
// (cut-paper.module.css); inside it the kit's pieces draw in the look's colours, as in the other looks. Out of a run the
// same look is a sheet of the blue paper round the game's cream card (44d): the mock drew neither the start card nor
// the result, so both are this ticket's judgement, in the play screen's parts.
import type { CSSProperties, ReactNode } from "react";
import { lilitaOnePaper } from "./look-fonts";
import styles from "./cut-paper.module.css";

// In play the look covers the window, as the play frame inside it does. sheet: out of a run, a sheet of the blue paper
// in the page's flow round the game's card, which is a sheet of the cream (44d).
export function CutPaper({ sheet = false, children }: { sheet?: boolean; children: ReactNode }) {
  return (
    <div data-look="cutpaper" className={`${lilitaOnePaper.variable} ${styles.look} ${sheet ? styles.sheet : styles.cover}`}>
      {sheet ? <div className={styles.leaf}>{children}</div> : children}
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
// count yet, so its ends have knobs too and the other pieces lie loose; from: pieces from here on were just typed, and
// land; gone: letters just deleted, which drop off (onGone: they have). Closed, the pieces snap together. For the eye
// only: the screen says the letters and the word in text.
export function Pieces({ word, fragment, bonus, open, from = word.length, gone = "", onGone }: { word: string; fragment: string; bonus: string | null; open: boolean; from?: number; gone?: string; onGone?: () => void }) {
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
  // Loose pieces sit a gap apart; the round's own letters stay joined.
  const off = [0];
  for (let i = 1; i < all.length; i++) off.push(off[i - 1] + (!open || (held(i - 1) && held(i)) ? 0 : PIECE.gap));
  const spread = off[Math.max(0, n - 1)];
  return (
    <svg aria-hidden="true" data-pieces="" className={styles.pieces} viewBox={`${-PIECE.room - spread / 2} ${-PIECE.room} ${joints[n].x + 2 * PIECE.room + spread} ${PIECE.height + 2 * PIECE.room}`}>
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
        const kind = i >= n ? styles.off : [open ? styles.loose : styles.snap, i >= from && styles.on].filter(Boolean).join(" ");
        const paper = has ? "var(--paper-yellow)" : letter === bonus && i < n ? "var(--paper-hot)" : PAPER[i % PAPER.length];
        // How a piece lies while loose (the mock's --dy and --rot: up to 6 units up or down and 2.5 degrees round), and its
        // turn in the snap, the middle pieces first.
        const lie = { "--paper": paper, "--dx": off[i] - spread / 2, "--dy": has ? 0 : (rnd(i, 9) - 0.5) * 12, "--rot": `${has ? 0 : (rnd(i, 10) - 0.5) * 5}deg`, "--k": Math.abs(i - (n - 1) / 2) } as CSSProperties; // docs/research/mocks/44a/big-screens.html
        return (
          <g key={i} data-letter={letter} data-held={has || undefined} data-gone={i >= n || undefined} className={`${styles.piece} ${kind}`} style={lie} onAnimationEnd={i >= n ? onGone : undefined}>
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
    </svg>
  );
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

// On the start card, beside the rule: a word in pieces with a round's letters in the yellow, as a round ends, so the
// rule is seen as well as read. The word is this ticket's (44d), not a day's. For the eye only.
export function Sample() {
  return (
    <div data-cutpaper="sample" className={styles.sample}>
      <Pieces word="spark" fragment="ar" bonus={null} open={false} />
    </div>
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
