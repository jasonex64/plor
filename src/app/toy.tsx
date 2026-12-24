// Tilt's own look, the wooden toy (docs/milestones/M28-letter-values.md, answers 6 to 8; the mock,
// docs/research/mocks/m28/balance.html): painted letter blocks on a red board that a small bird balances on its head. The
// wrapper marks a screen with data-look="toy" and carries the look's colours and font (toy.module.css), light or dark by
// the theme's color-scheme; inside it the kit's pieces draw in the look's colours, as in the other two looks.
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { boardAngle, tileRows } from "./tilt-notes";
import styles from "./toy.module.css";

// The look's display font, Lilita One (SOURCES.md, Google Fonts), a file in the repo with its OFL licence beside it, and
// asked for only by this game's screens (`preload: false`; src/app/doodle.tsx says why).
const lilitaOne = localFont({
  src: "./fonts/LilitaOne-latin.woff2",
  weight: "400",
  variable: "--font-toy",
  preload: false,
});

// sheet: out of the play frame the look is a panel in the page; in play it covers the window, as the frame inside it does.
export function Toy({ sheet = false, children }: { sheet?: boolean; children: ReactNode }) {
  return (
    <div data-look="toy" className={`${lilitaOne.variable} ${styles.look} ${sheet ? styles.sheet : styles.cover}`}>
      {children}
    </div>
  );
}

// The drawing's measures, in its own units, 360 wide (docs/research/mocks/m28/balance.html, scene and blocks): the board's top
// edge and the middle of its two sides, a block with its base, its letter, and the plate and number under it, and how far
// the eyes move. Above the board there is room for fullRows of blocks; a longer word's shrink to fit.
const SCENE = { boardTop: 190, left: 89, right: 271, look: 3, fullRows: 2.4 } as const; // docs/research/mocks/m28/balance.html
const TILE = { step: 35, row: 49, width: 33, face: 45, base: 48, letterAt: 21, plateIn: 3, plateAt: 25, numberAt: 39.5 } as const; // docs/research/mocks/m28/balance.html

function Tiles({ word, centre, paint, known }: { word: string; centre: number; paint: "clue" | "guess"; known: (letter: string) => number | null }) {
  const rows = tileRows(word);
  const scale = Math.min(1, SCENE.fullRows / rows.length);
  return (
    <g className={styles[paint]} transform={`translate(${centre} ${SCENE.boardTop}) scale(${scale})`}>
      {rows.map((row, r) =>
        [...row].map((letter, i) => {
          const x = i * TILE.step - (row.length * TILE.step) / 2 + 1;
          const y = (r - rows.length) * TILE.row;
          const middle = x + TILE.width / 2;
          return (
            <g key={`${r}-${i}`}>
              <rect className={styles.base} x={x} y={y} width={TILE.width} height={TILE.base} rx="6" />
              <rect className={styles.face} x={x} y={y} width={TILE.width} height={TILE.face} rx="6" />
              <rect className={styles.plate} x={x + TILE.plateIn} y={y + TILE.plateAt} width="27" height="17" rx="4" />
              <text className={styles.letter} x={middle} y={y + TILE.letterAt}>
                {letter.toUpperCase()}
              </text>
              <text className={styles.number} x={middle} y={y + TILE.numberAt}>
                {known(letter)}
              </text>
            </g>
          );
        }),
      )}
    </g>
  );
}

// The board: left, the day's word and its total; right, the guess (or the word being typed) and its own. It tips by total,
// the last guess's, so typing gives nothing away; with no guess yet the day's word holds its side down. label is what a
// screen reader hears: the two words weighed, not the one being typed.
export function Balance({ clue, target, right, total, known, label }: { clue: string; target: number; right: { word: string; total: string }; total: number; known: (letter: string) => number | null; label: string }) {
  const angle = boardAngle(total, target);
  const level = total === target;
  return (
    <svg className={styles.scene} viewBox="0 6 360 272" role="img" aria-label={label}>
      <ellipse className={styles.floor} cx="180" cy="264" rx="120" ry="11" />
      <text className={styles.total} x={SCENE.left} y="38">
        {target}
      </text>
      <text className={styles.total} x={SCENE.right} y="38">
        {right.total}
      </text>
      <Bird look={Math.sign(angle)} happy={level} />
      <g className={styles.board} style={{ transform: `rotate(${angle}deg)` }}>
        <rect className={styles.plankBase} x="0" y={SCENE.boardTop} width="360" height="16" rx="8" />
        <rect className={styles.plank} x="0" y={SCENE.boardTop} width="360" height="11" rx="5.5" />
        <Tiles word={clue} centre={SCENE.left} paint="clue" known={known} />
        <Tiles word={right.word} centre={SCENE.right} paint="guess" known={known} />
      </g>
    </svg>
  );
}

// The start card's board: level, with the game's name on it.
export function StartBalance() {
  const none = () => null;
  return (
    <svg className={styles.scene} viewBox="0 80 360 198" aria-hidden="true">
      <ellipse className={styles.floor} cx="180" cy="264" rx="120" ry="11" />
      <Bird look={0} happy />
      <rect className={styles.plankBase} x="0" y={SCENE.boardTop} width="360" height="16" rx="8" />
      <rect className={styles.plank} x="0" y={SCENE.boardTop} width="360" height="11" rx="5.5" />
      <Tiles word="ti" centre={SCENE.left} paint="clue" known={none} />
      <Tiles word="lt" centre={SCENE.right} paint="guess" known={none} />
    </svg>
  );
}

// The bird under the board, looking to the heavier side, smiling when it's level.
function Bird({ look, happy }: { look: number; happy: boolean }) {
  return (
    <>
      <path className={styles.wing} d="M150 226q-16 4-15 21 12-1 18-9M210 226q16 4 15 21-12-1-18-9" />
      <path className={styles.body} d="M146 264v-30a34 34 0 0 1 68 0v30z" />
      <path className={styles.collar} d="M146 252h68v12h-68z" />
      <g className={styles.eyes} style={{ transform: `translateX(${look * SCENE.look}px)` }}>
        <circle cx="168" cy="226" r="4" />
        <circle cx="192" cy="226" r="4" />
        {happy ? <path className={styles.smile} d="M171 235q9 9 18 0" /> : <path className={styles.beak} d="M173 233h14l-7 9z" />}
      </g>
    </>
  );
}

// How a guess's total compares with the day's: an arrow the way to go, or two level bars.
export function Way({ total, target }: { total: number; target: number }) {
  const level = total === target;
  return (
    <svg className={level ? styles.level : styles.way} viewBox="0 0 20 20" role="img" aria-label={level ? "balanced" : total < target ? "too low" : "too high"}>
      {level ? <path d="M3 7h14M3 13h14" /> : <path d="M10 17V4M4 9.5l6-6 6 6" transform={total < target ? undefined : "rotate(180 10 10)"} />}
    </svg>
  );
}

// The game's band on its card on Today and the front page (src/app/game.tsx, Band), as Fragments' has one (src/app/doodle.tsx,
// BAND): the class that gives the band the look's colours and none of the theme's slots, and its two drawings, a painted
// block at one end and the bird at the other.
export const BAND = styles.band;

export function BandArt() {
  return (
    <>
      <svg aria-hidden="true" data-toy="band-block" className={`${styles.bandArt} ${styles.bandBlock} ${styles.guess}`} viewBox="0 0 24 26">
        <rect className={styles.base} width="24" height="26" rx="5" />
        <rect className={styles.face} width="24" height="23" rx="5" />
      </svg>
      <svg aria-hidden="true" data-toy="band-bird" className={`${styles.bandArt} ${styles.bandBird}`} viewBox="146 200 68 64">
        <Bird look={-1} happy={false} />
      </svg>
    </>
  );
}
