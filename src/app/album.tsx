"use client";

// Offbeat's own look, the sticker album (docs/milestones/M20-20o-game-looks.md, 20o-2; mock E3, docs/research/mocks/20m-3/
// e3-fancier-page-and-stickers.html): a navy album whose page is written on in ballpoint, dressed up a step at a time as
// the run scores, with a small sticker stuck in for each accepted answer. The wrapper marks a screen with
// data-look="album" and its step with data-step, and carries the look's colours and font (album.module.css), light or
// dark by the theme's color-scheme; inside it the kit's pieces draw in the look's colours, as they read the same slots.
// Everything drawn here is for the eye only: aria-hidden, and each free-standing piece marked data-album, so a test can
// hold them clear of what the player reads and presses (e2e/offbeat-look.e2e.ts).
import localFont from "next/font/local";
import { createContext, useContext, type CSSProperties, type ReactNode } from "react";
import type { Tier } from "@/content/puzzle";
import type { AlbumStep } from "./album-step";
import styles from "./album.module.css";

// The look's display font, Gochi Hand (DECISIONS.md, 2026-11-28; SOURCES.md, Google Fonts), a file in the repo with its
// OFL licence beside it, loaded as Fragments' Caveat Brush is (src/app/doodle.tsx): here, not in the layout ("Fonts are
// scoped to the component they're used in", node_modules/next/dist/docs/01-app/01-getting-started/13-fonts.md), and with
// `preload: false` (docs/01-app/03-api-reference/02-components/font.md, `preload`), so no page asks for the file ahead of
// time and the browser fetches it only once an Offbeat screen draws text in it.
const gochiHand = localFont({
  src: "./fonts/GochiHand-latin.woff2",
  weight: "400",
  variable: "--font-album",
  preload: false,
});

// How far the page is dressed up. The album is on the start card and the result only, where the step never changes while
// the player watches, so everything is simply there: play has its own look (src/app/radio.tsx;
// docs/milestones/M44-bigger-game-screens.md, 44c).
const Steps = createContext<AlbumStep>(0);

// The layers the steps add to the cover, under the page (mock E3, #dU): step 1 pale doodles, step 2 a drawn lattice,
// step 3 foil studs (docs/milestones/M20-20o-game-looks.md, Numbers: three steps).
const COVER = [
  [1, styles.cover1],
  [2, styles.cover2],
  [3, styles.cover3],
] as const;

// The album lying shut-side up: its cover round one page, the game's card, with the page's own drawings on it.
export function Album({ step, children }: { step: AlbumStep; children: ReactNode }) {
  return (
    <Steps value={step}>
      <div data-look="album" data-step={step} className={`${gochiHand.variable} ${styles.look} ${styles.sheet}`}>
        {COVER.filter(([at]) => at <= step).map(([at, layer]) => (
          <i key={at} aria-hidden="true" className={`${styles.art} ${layer}`} />
        ))}
        <div className={styles.leaf}>
          {children}
          <PageArt />
        </div>
      </div>
    </Steps>
  );
}

const SIDES = [styles.top, styles.right, styles.bottom, styles.left];
const CORNERS = [styles.topLeft, styles.topRight, styles.bottomRight, styles.bottomLeft];

// What the steps add round the page (mock E3, #dO): at step 2 a scalloped edge in the red pen inside its margin, at step
// 3 a still band of gold foil just outside its edge and a foil star on each corner (docs/milestones/
// M20-20o-game-looks.md, Numbers).
function PageArt() {
  const step = useContext(Steps);
  return (
    <>
      {step >= 2 && SIDES.map((side) => <i key={side} aria-hidden="true" data-album="lace" className={`${styles.lace} ${side}`} />)}
      {step >= 3 && SIDES.map((side) => <i key={side} aria-hidden="true" data-album="foil" className={`${styles.foil} ${side}`} />)}
      {step >= 3 && CORNERS.map((corner) => <i key={corner} aria-hidden="true" data-album="foil-star" className={`${styles.star} ${corner}`} />)}
    </>
  );
}

// Step 1's doodles on the page, in the ballpoint (mock E3, o1: stars, loops, exclamation marks and asterisks, by the same
// hand; the shapes are redrawn here as fixed paths). Each is a first pass and, where the mock goes over a star twice, a
// second a little off it.
const DOODLES = {
  // Beside a result's score: a star gone over twice, an asterisk, an exclamation mark and a run of loops.
  burst: {
    box: "0 0 84 40",
    pen: "M18 10l5.8 18-15.3-11h19l-15.3 11zM42 10h8M44 6.5l4 7M48 6.5l-4 7M74.5 4q-1 6-1 10.5M73.2 19.6l.1.1M40 34c4 0 8-12 4-12s-2 12 4 12s8-12 4-12s-2 12 4 12s8-12 4-12s-2 12 4 12",
    again: "M18.8 10.6l5.8 18.4-15.8-11.3h19.6l-15.7 11.2z",
  },
};

// One of step 1's doodles, there from step 1 on.
export function Doodle({ of }: { of: keyof typeof DOODLES }) {
  const step = useContext(Steps);
  if (step < 1) return null;
  const doodle = DOODLES[of];
  return (
    <svg aria-hidden="true" data-album="doodle" className={`${styles.doodle} ${styles[of]}`} viewBox={doodle.box}>
      <path pathLength={1} d={doodle.pen} />
      {doodle.again && <path pathLength={1} d={doodle.again} />}
    </svg>
  );
}

// The row of small stickers' numbers, all mock E3's (docs/research/mocks/20m-3/e3-fancier-page-and-stickers.html, DIM, PK,
// rowGeo and rowPut): a sticker's width and height by tier, in px; the 8 a phone's row holds side by side before later
// ones are stuck on top, between two that are there; the row's 25.5px of depth; and a 390px phone's 42px from one
// sticker's place to the next.
const ROW = {
  size: { common: [36, 17], uncommon: [37, 18], rare: [39, 19] },
  slots: 8,
  band: 25.5,
  pitch: 42,
} as const;

// Mock E3's seeded wobble (docs/research/mocks/20m-3/e3-fancier-page-and-stickers.html, rng), so a sticker lies the same
// way on every render, on the server and in the browser.
function wobble(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Where the run's i-th sticker lies (mock E3, docs/research/mocks/20m-3/e3-fancier-page-and-stickers.html, rowPut): its
// width, tilt and place from a seed of its own number, so they never change as the row grows. The row fills left to
// right; then the next ones go between two that are there. A sticker's tilt is held to what the band allows, at most 10
// degrees, so its box stays inside the row's depth.
function place(tier: Tier, i: number): CSSProperties {
  const next = wobble(7001 + i * 263);
  const [wide, h] = ROW.size[tier];
  const w = wide * (0.93 + next() * 0.14);
  const at = i % (2 * ROW.slots - 1);
  const slot = at < ROW.slots ? at + 0.5 : at - ROW.slots + 1;
  const tall = (degrees: number) => h * Math.cos((degrees * Math.PI) / 180) + w * Math.sin((degrees * Math.PI) / 180);
  let most = 10;
  while (most > 0 && tall(most) > ROW.band - 2.5) most -= 0.5;
  const lean = next() * 2 - 1;
  const tilt = (lean < 0 ? -1 : 1) * (0.3 + 0.7 * Math.abs(lean)) * most;
  const half = tall(Math.abs(tilt)) / 2;
  const low = half + 0.6;
  const high = Math.max(low, ROW.band - half - 0.6);
  const aside = (next() - 0.5) * Math.max(3, ROW.pitch - w + 4);
  const down = low + next() * (high - low);
  return {
    "--w": `${w.toFixed(1)}px`,
    "--h": `${h}px`,
    "--c": (slot / ROW.slots).toFixed(4),
    "--j": `${aside.toFixed(1)}px`,
    "--y": `${down.toFixed(1)}px`,
    "--a": `${tilt.toFixed(1)}deg`,
  } as CSSProperties;
}

// The run's stickers (mock E3, .row), on the result's page: one for each accepted answer, of its tier's kind and with no
// words on it, in the order given; the answers themselves are read out where they always were. A Rare one carries a small
// foil star, shown from step 3.
export function StickerRow({ tiers }: { tiers: Tier[] }) {
  return (
    <div aria-hidden="true" className={styles.row}>
      {tiers.map((tier, i) => (
        <i key={i} data-album="sticker" data-tier={tier} className={styles.mini} style={place(tier, i)}>
          {tier === "rare" && <i data-album="foil-star" className={styles.star} />}
        </i>
      ))}
    </div>
  );
}

// One sticker of each kind, on the start card beside the rules that tell them apart (answer 140: never drawn, this
// ticket's judgement), sized as the row's are (docs/research/mocks/20m-3/e3-fancier-page-and-stickers.html, DIM).
const SAMPLES: [Tier, Record<string, string>][] = [
  ["common", { "--w": "36px", "--h": "17px", "--c": "0.44", "--j": "0px", "--y": "11px", "--a": "-7deg" }],
  ["uncommon", { "--w": "37px", "--h": "18px", "--c": "0.58", "--j": "0px", "--y": "32px", "--a": "5deg" }],
  ["rare", { "--w": "39px", "--h": "19px", "--c": "0.47", "--j": "0px", "--y": "53px", "--a": "-4deg" }],
];

export function Samples() {
  return (
    <div aria-hidden="true" className={styles.samples}>
      {SAMPLES.map(([tier, at]) => (
        <i key={tier} data-album="sample" data-tier={tier} className={styles.mini} style={at as CSSProperties} />
      ))}
    </div>
  );
}

// The game's band on its card on Today and the front page (src/app/game.tsx, Band; 20o-3): the class that gives the band
// the look's colours and none of the theme's slots, and its two stickers, an Uncommon one at the left end and a Rare one
// at the right, sized as the row's are (docs/research/mocks/20m-3/e3-fancier-page-and-stickers.html, DIM), each centred
// 24px in from its end and halfway down, tilted as the start card's samples are.
export const BAND = styles.band;

const BAND_STICKERS: [Tier, Record<string, string>][] = [
  ["uncommon", { "--w": "37px", "--h": "18px", "--c": "0", "--j": "24px", "--y": "50%", "--a": "-7deg" }],
  ["rare", { "--w": "39px", "--h": "19px", "--c": "1", "--j": "-24px", "--y": "50%", "--a": "5deg" }],
];

export function BandArt() {
  return (
    <>
      {BAND_STICKERS.map(([tier, at]) => (
        <i key={tier} aria-hidden="true" data-album="band-sticker" data-tier={tier} className={styles.mini} style={at as CSSProperties} />
      ))}
    </>
  );
}
