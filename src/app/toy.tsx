// Tilt's own look, the wooden toy (docs/milestones/M28-letter-values.md, answers 6 to 8; the mock,
// docs/research/mocks/m28/balance.html): painted letter blocks on a red board that a small bird balances on its head. The
// wrapper marks a screen with data-look="toy" and carries the look's colours and font (toy.module.css), light or dark by
// the theme's color-scheme; inside it the kit's pieces draw in the look's colours, as in the other two looks.
import localFont from "next/font/local";
import type { CSSProperties, ReactNode } from "react";
import { boardAngle, landsAt, tileRows, type LetterValue } from "./tilt-notes";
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
// The sign over each word, how high a word waits over the board, and the box of given letters the bird stands on, drawn to
// the same scale (docs/milestones/M28-letter-values.md, 28e, Numbers).
const SIGN = { half: 54, top: -10, height: 38, nameAt: 28, nameBase: 15, totalAt: 20, totalBase: 20 } as const; // docs/milestones/M28-letter-values.md, 28e
const LIFT = 16; // docs/milestones/M28-letter-values.md, 28e
const BOX = { middle: 180, top: 264, half: 95, height: 58, step: 54, blockAt: 5 } as const; // docs/milestones/M28-letter-values.md, 28h

type Known = (letter: string) => LetterValue | null;

// Where the player's word is: held over the board while it is typed, landing on it once it counts, which looks the same
// whatever it weighs, and down once its total is told.
export type Step = "held" | "landing" | "down";

// A block's plate says where its number is from (28e): purple when it was given, paper when a win or a miss told it, a dashed slip when
// it is the player's own note, and a dark hollow when there is none.
const PLATE = { given: "givenPlate", told: "plate", note: "slip" } as const;
const NUMBER = { given: "givenNumber", note: "pencilled" } as const;
function Block({ letter, x, y, value }: { letter: string; x: number; y: number; value: LetterValue | null }) {
  const middle = x + TILE.width / 2;
  return (
    <>
      <rect className={styles.base} x={x} y={y} width={TILE.width} height={TILE.base} rx="6" />
      <rect className={styles.face} x={x} y={y} width={TILE.width} height={TILE.face} rx="6" />
      <rect className={value === null ? styles.hollow : styles[PLATE[value.from]]} x={x + TILE.plateIn} y={y + TILE.plateAt} width="27" height="17" rx="4" />
      <text className={styles.letter} x={middle} y={y + TILE.letterAt}>
        {letter.toUpperCase()}
      </text>
      <text className={value === null || value.from === "told" ? styles.number : `${styles.number} ${styles[NUMBER[value.from]]}`} x={middle} y={y + TILE.numberAt}>
        {value?.value}
      </text>
    </>
  );
}

// A word's blocks standing on the board. hop: they jump one after another, for a win.
function Tiles({ word, centre, paint, known, hop = false }: { word: string; centre: number; paint: "clue" | "guess"; known: Known; hop?: boolean }) {
  const rows = tileRows(word);
  const scale = Math.min(1, SCENE.fullRows / rows.length);
  return (
    <g className={styles[paint]} transform={`translate(${centre} ${SCENE.boardTop}) scale(${scale})`}>
      {rows.map((row, r) =>
        [...row].map((letter, i) => {
          const x = i * TILE.step - (row.length * TILE.step) / 2 + 1;
          const y = (r - rows.length) * TILE.row;
          // Its turn to land: the bottom row's blocks first, each row from the left (28g).
          const lands = landsAt(rows.slice(r + 1).join("").length + i, word.length);
          return (
            <g key={`${r}-${i}`} className={hop ? styles.hop : styles.tile} style={hop ? ({ "--turn": i } as CSSProperties) : ({ "--lands": `${lands}s` } as CSSProperties)}>
              <Block letter={letter} x={x} y={y} value={known(letter)} />
            </g>
          );
        }),
      )}
    </g>
  );
}

// A sign over a word: whose it is and its total. A total the player only works out so far is pencilled, as a note is, and
// with none to show the sign is an empty outline.
function Sign({ centre, name, total, look }: { centre: number; name: string; total: string; look: "clue" | "guess" | "pencil" }) {
  return (
    <g className={styles[look]}>
      <rect className={styles.face} x={centre - SIGN.half} y={SIGN.top} width={SIGN.half * 2} height={SIGN.height} rx="10" />
      <text className={styles.name} x={total ? centre - SIGN.nameAt : centre} y={SIGN.nameBase}>
        {name}
      </text>
      {total && (
        <text className={styles.total} x={centre + SIGN.totalAt} y={SIGN.totalBase}>
          {total}
        </text>
      )}
    </g>
  );
}

// Between the signs: "=", what the two totals must be; after a guess that isn't, the way to go and how far.
function Between({ total, target }: { total: number | null; target: number }) {
  if (total === null || total === target) {
    return (
      <text className={total === null ? `${styles.equals} ${styles.open}` : styles.equals} x="180" y={SIGN.totalBase}>
        =
      </text>
    );
  }
  return (
    <g>
      <path className={styles.go} d="M168 18V1M162 7l6-6 6 6" transform={total < target ? undefined : "rotate(180 168 9.5)"} />
      <text className={styles.off} x="189" y={SIGN.nameBase + 1}>
        {Math.abs(target - total)}
      </text>
    </g>
  );
}

// The box the bird stands on, holding the day's given letters as the board's own blocks (28h), painted purple with the number on
// paper, so letter and number can't be read as one. A ball and a ring tower stand beside it, for the eye only.
function GivenBox({ given }: { given: Record<string, number> }) {
  const letters = Object.keys(given).sort();
  return (
    <>
      <ellipse className={styles.floor} cx="180" cy="322" rx="172" ry="10" />
      <Toys />
      <rect className={styles.plankBase} x={BOX.middle - BOX.half} y={BOX.top} width={BOX.half * 2} height={BOX.height + 2} rx="8" />
      <rect className={styles.plank} x={BOX.middle - BOX.half} y={BOX.top} width={BOX.half * 2} height={BOX.height - 1} rx="8" />
      {letters.map((letter, i) => {
        const x = BOX.middle + (i - (letters.length - 1) / 2) * BOX.step - TILE.width / 2;
        return (
          <g key={letter} className={styles.givenBlock}>
            <Block letter={letter} x={x} y={BOX.top + BOX.blockAt} value={{ value: given[letter], from: "told" }} />
          </g>
        );
      })}
    </>
  );
}

// The toys on the floor either side of the box (28h), in the board's red and the bird's cream, never a colour that says whose a
// letter is. The ball rolls a little as the bird looks at it (toy.module.css, "While it waits").
function Toys() {
  return (
    <>
      <g className={styles.ball}>
        <circle className={styles.plank} cx="45" cy="306" r="17" />
        <path className={styles.body} d="M31 296q14 9 28 0l3 8q-17 12-34 0z" />
      </g>
      <path className={styles.plankBase} d="M312 276h6v46h-6z" />
      <rect className={styles.plank} x="292" y="311" width="46" height="12" rx="6" />
      <rect className={styles.body} x="296" y="299" width="38" height="12" rx="6" />
      <rect className={styles.plank} x="300" y="287" width="30" height="12" rx="6" />
      <circle className={styles.collar} cx="315" cy="278" r="6" />
    </>
  );
}

// The board: left, the day's word under its goal; right, the player's word under its own total. While a word is held the
// day's word holds its side down; landing, the board comes level and trembles, and gives nothing away; down, it tips by the
// total. guess.total is null until it is told, and running is what the player can add up so far. label is what a screen
// reader hears: the two words weighed, not the one being typed.
export function Balance({
  clue,
  target,
  guess,
  step,
  given,
  known,
  cheer,
  label,
}: {
  clue: string;
  target: number;
  guess: { word: string; total: number | null; running: string };
  step: Step;
  given: Record<string, number>;
  known: Known;
  cheer: boolean;
  label: string;
}) {
  const angle = step === "landing" ? 0 : boardAngle(guess.total ?? 0, target);
  const level = guess.total === target;
  return (
    <svg className={step === "down" ? styles.scene : `${styles.scene} ${styles[step]}`} viewBox="0 -18 360 352" role="img" aria-label={label}>
      <GivenBox given={given} />
      <Sign centre={SCENE.left} name="goal" total={String(target)} look="clue" />
      <Between total={guess.total} target={target} />
      <Sign centre={SCENE.right} name="you" total={guess.total === null ? guess.running : String(guess.total)} look={guess.total === null ? "pencil" : "guess"} />
      <Bird look={step === "held" ? 1 : Math.sign(angle)} up={step === "held"} happy={level} />
      <g className={styles.board} style={{ transform: `rotate(${angle}deg)` }}>
        <g className={styles.trembling}>
          <rect className={styles.plankBase} x="0" y={SCENE.boardTop} width="360" height="16" rx="8" />
          <rect className={styles.plank} x="0" y={SCENE.boardTop} width="360" height="11" rx="5.5" />
          <Tiles word={clue} centre={SCENE.left} paint="clue" known={known} hop={cheer} />
          {/* Held, the word is upright over the tipped board, and each block is up in the air (toy.module.css). */}
          <g className={styles.lift} style={step === "held" ? ({ transform: `rotate(${-angle}deg)`, "--up": `${-LIFT}px` } as CSSProperties) : undefined}>
            <g className={styles.weight}>
              <Tiles word={guess.word} centre={SCENE.right} paint="guess" known={known} hop={cheer} />
            </g>
          </g>
        </g>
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

// The bird under the board, looking to the heavier side, or up at a word held over it, and smiling when it's level.
function Bird({ look, up = false, happy }: { look: number; up?: boolean; happy: boolean }) {
  return (
    <>
      <path className={styles.wing} d="M150 226q-16 4-15 21 12-1 18-9M210 226q16 4 15 21-12-1-18-9" />
      <path className={styles.body} d="M146 264v-30a34 34 0 0 1 68 0v30z" />
      <path className={styles.collar} d="M146 252h68v12h-68z" />
      <g className={styles.eyes} style={{ transform: `translate(${look * SCENE.look}px, ${up ? -SCENE.look : 0}px)` }}>
        <g className={styles.gaze}>
          <circle className={styles.eye} cx="168" cy="226" r="4" />
          <circle className={styles.eye} cx="192" cy="226" r="4" />
          {happy ? <path className={styles.smile} d="M171 235q9 9 18 0" /> : <path className={styles.beak} d="M173 233h14l-7 9z" />}
        </g>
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
