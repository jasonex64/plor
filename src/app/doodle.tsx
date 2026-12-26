// Fragments' own look, the marker doodle (docs/milestones/M20-20o-game-looks.md, 20o-1; mock D, docs/research/mocks/20m/
// d-fragments-doodle.html): a plum marker, a yellow highlighter, a pencil and a red pen on squared paper. The wrapper marks
// a screen with data-look="doodle" and carries the look's colours and font (doodle.module.css), light or dark by the
// theme's color-scheme; inside it the kit's pieces draw in the look's colours, as they read the same slots.
import localFont from "next/font/local";
import type { ReactNode } from "react";
import styles from "./doodle.module.css";

// The look's display font, Caveat Brush (DECISIONS.md, 2026-11-28; SOURCES.md, Google Fonts), a file in the repo with its
// OFL licence beside it, as Baloo 2 is (src/app/layout.tsx). Loaded here, not in the layout: "Fonts are scoped to the
// component they're used in" (node_modules/next/dist/docs/01-app/01-getting-started/13-fonts.md), and with `preload: false`
// (docs/01-app/03-api-reference/02-components/font.md, `preload`) no page asks for the file ahead of time, so the browser
// fetches it only once a Fragments screen draws text in it.
const caveatBrush = localFont({
  src: "./fonts/CaveatBrush-latin.woff2",
  weight: "400",
  variable: "--font-doodle",
  preload: false,
});

// sheet: out of the play frame the look is a sheet of squared paper around the game's card, held by a strip of tape. In
// play it covers the window as the frame inside it does, and the paper is the frame itself (PAGE, below).
export function Doodle({ sheet = false, children }: { sheet?: boolean; children: ReactNode }) {
  return (
    <div data-look="doodle" className={`${caveatBrush.variable} ${styles.look} ${sheet ? `${styles.paper} ${styles.sheet}` : styles.cover}`}>
      {sheet && <i aria-hidden="true" data-doodle="tape" className={styles.tape} />}
      {children}
    </div>
  );
}

// The squared paper as the play frame's own page (src/app/play-frame.tsx), its column as wide as mock D's phone.
export const PAGE = `${styles.paper} ${styles.page}`;

// The look's free-standing drawings, each for the eye only and marked data-doodle, so a test can hold them clear of what
// the player reads and presses (e2e/fragments-look.e2e.ts). The strokes are the marker's and the highlighter's
// (doodle.module.css); the shapes are drawn for this look in mock D's hand (answer 140).
const DRAWINGS = {
  // An arrow curling down to the left, toward Start.
  arrow: { box: "0 0 72 44", marker: "M68 8C50 2 28 10 8 24M8 24l12-1M8 24l5-11", highlight: null },
  // Three short rays, beside the score.
  rays: { box: "0 0 40 44", marker: "M2 22L6 6M10 28L24 14M14 38L32 34", highlight: null },
  // A star over a swipe of highlighter and a pencil squiggle, at the foot of a round.
  star: { box: "0 0 120 36", marker: "M96 5l4 9 10 1-8 6 3 10-9-6-9 6 3-10-8-6 10-1zM6 22c8-8 12 8 20 0s12 8 20 0 12 8 20 0", highlight: "M82 20h28" },
};

export function Drawing({ of }: { of: keyof typeof DRAWINGS }) {
  const drawing = DRAWINGS[of];
  return (
    <svg aria-hidden="true" data-doodle={of} className={`${styles.drawing} ${styles[of]}`} viewBox={drawing.box}>
      {drawing.highlight && <path className={styles.highlight} d={drawing.highlight} />}
      <path d={drawing.marker} />
    </svg>
  );
}

// The game's band on its card on Today and the front page (src/app/banner.tsx, Band; 20o-3): the class that gives the band
// the look's colours and none of the theme's slots, and its two drawings, a squiggle in the pink highlighter and a star
// in the yellow, the shapes of a round's foot (DRAWINGS.star) cut to the band's ends.
export const BAND = styles.band;

export function BandArt() {
  return (
    <>
      <svg aria-hidden="true" data-doodle="band-squiggle" className={`${styles.bandArt} ${styles.squiggle}`} viewBox="0 0 40 16">
        <path d="M3 8c7-8 10 8 17 0s10 8 17 0" />
      </svg>
      <svg aria-hidden="true" data-doodle="band-star" className={`${styles.bandArt} ${styles.bandStar}`} viewBox="0 0 32 30">
        <path d="M16 2l4 9 10 1-8 6 3 10-9-6-9 6 3-10-8-6 10-1z" />
      </svg>
    </>
  );
}
