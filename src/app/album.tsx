"use client";

// Offbeat's own look, the sticker album (docs/milestones/M20-20o-game-looks.md, 20o-2; mock E3, docs/research/mocks/20m-3/
// e3-fancier-page-and-stickers.html): a navy album whose page is written on in ballpoint, dressed up a step at a time as
// the run scores, with a small sticker stuck in for each accepted answer. The wrapper marks a screen with
// data-look="album" and its step with data-step, and carries the look's colours and font (album.module.css), light or
// dark by the theme's color-scheme; inside it the kit's pieces draw in the look's colours, as they read the same slots.
// Everything drawn here is for the eye only: aria-hidden, and each free-standing piece marked data-album, so a test can
// hold them clear of what the player reads and presses (e2e/offbeat-look.e2e.ts).
import localFont from "next/font/local";
import { createContext, useContext, useState, type CSSProperties, type ReactNode } from "react";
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

// step: how far the page is dressed up now. from: the step this screen opened on, so only what a step adds while the
// player watches draws itself on; a page opened or reloaded at a step is simply there.
const Steps = createContext<{ step: AlbumStep; from: AlbumStep }>({ step: 0, from: 0 });

// The layers the steps add to the cover, under the page (mock E3, #dU): step 1 pale doodles, step 2 a drawn lattice,
// step 3 foil studs (docs/milestones/M20-20o-game-looks.md, Numbers: three steps).
const COVER = [
  [1, styles.cover1],
  [2, styles.cover2],
  [3, styles.cover3],
] as const;

// sheet: out of the play frame the look is the album's cover round one page, the game's card, with the page's own
// drawings on it. In play it covers the window as the frame inside it does, the frame's column is the page (PAGE, below)
// and the screen places the page's drawings in it (PageArt).
export function Album({ step, sheet = false, children }: { step: AlbumStep; sheet?: boolean; children: ReactNode }) {
  const [from] = useState(step);
  return (
    <Steps value={{ step, from }}>
      <div data-look="album" data-step={step} className={`${gochiHand.variable} ${styles.look} ${sheet ? styles.sheet : styles.cover}`}>
        {COVER.filter(([at]) => at <= step).map(([at, layer]) => (
          <i key={at} aria-hidden="true" className={`${styles.art} ${layer}${at > from ? ` ${styles.fresh}` : ""}`} />
        ))}
        {sheet ? (
          <div className={styles.leaf}>
            {children}
            <PageArt />
          </div>
        ) : (
          children
        )}
      </div>
    </Steps>
  );
}

// The album's page as the play frame's own column (src/app/play-frame.tsx).
export const PAGE = styles.page;

const SIDES = [styles.top, styles.right, styles.bottom, styles.left];
const CORNERS = [styles.topLeft, styles.topRight, styles.bottomRight, styles.bottomLeft];

// What the steps add round the page (mock E3, #dO): at step 2 a scalloped edge in the red pen inside its margin, at step
// 3 a still band of gold foil just outside its edge and a foil star on each corner (docs/milestones/
// M20-20o-game-looks.md, Numbers). gap: a run in play also has step 1's doodles in the gap of the frame's top row.
export function PageArt({ gap = false }: { gap?: boolean }) {
  const { step, from } = useContext(Steps);
  const fresh = (at: AlbumStep) => (at > from ? ` ${styles.fresh}` : "");
  return (
    <>
      {gap && <Doodle of="gap" />}
      {step >= 2 && SIDES.map((side) => <i key={side} aria-hidden="true" data-album="lace" className={`${styles.lace} ${side}${fresh(2)}`} />)}
      {step >= 3 && SIDES.map((side) => <i key={side} aria-hidden="true" data-album="foil" className={`${styles.foil} ${side}${fresh(3)}`} />)}
      {step >= 3 && CORNERS.map((corner) => <i key={corner} aria-hidden="true" data-album="foil-star" className={`${styles.star} ${corner}${fresh(3)}`} />)}
    </>
  );
}

// Step 1's doodles on the page, in the ballpoint (mock E3, o1: stars, a spiral, loops, exclamation marks, asterisks and
// a tick, by the same hand; the shapes are redrawn here as fixed paths). Each is a first pass and, where the mock goes
// over a star twice, a second a little off it.
const DOODLES = {
  // The gap of the frame's top row: a spiral, two exclamation marks, a star gone over twice and an asterisk.
  gap: {
    box: "0 0 104 44",
    pen: "M22 24q2-3 5-1 2.5 4-2 6.5-6.5.5-8-5.5-.5-8 8-9.5 9 0 11 8.5M52.5 12q-1.2 7-1.4 12.5M50.6 31l.1.1M62.6 9.5q-1 8-1 14M61.2 30.3l.1.1M86 9l3.5 10.8-9.2-6.6h11.5l-9.3 6.6zM76.5 35h7M78.2 32l3.6 6M81.8 32l-3.6 6",
    again: "M86.8 9.6l3.5 11-9.6-6.8h11.9l-9.5 6.7z",
  },
  // Between the question's place and the points: a run of loops, a star and a tick.
  loops: {
    box: "0 0 104 28",
    pen: "M3 18c4 0 8-12 4-12s-2 12 4 12s8-12 4-12s-2 12 4 12s8-12 4-12s-2 12 4 12s8-12 4-12s-2 12 4 12M62 7.6l3.7 11.5-9.8-7h12.2l-9.8 7zM82 14q2 3 3.5 6 3-8 9-13",
    again: null,
  },
  // Beside a result's score: a star gone over twice, an asterisk, an exclamation mark and a run of loops.
  burst: {
    box: "0 0 84 40",
    pen: "M18 10l5.8 18-15.3-11h19l-15.3 11zM42 10h8M44 6.5l4 7M48 6.5l-4 7M74.5 4q-1 6-1 10.5M73.2 19.6l.1.1M40 34c4 0 8-12 4-12s-2 12 4 12s8-12 4-12s-2 12 4 12s8-12 4-12s-2 12 4 12",
    again: "M18.8 10.6l5.8 18.4-15.8-11.3h19.6l-15.7 11.2z",
  },
};

// One of step 1's doodles, there from step 1 on.
export function Doodle({ of }: { of: keyof typeof DOODLES }) {
  const { step, from } = useContext(Steps);
  if (step < 1) return null;
  const doodle = DOODLES[of];
  return (
    <svg aria-hidden="true" data-album="doodle" className={`${styles.doodle} ${styles[of]}${from < 1 ? ` ${styles.fresh}` : ""}`} viewBox={doodle.box}>
      <path pathLength={1} d={doodle.pen} />
      {doodle.again && <path pathLength={1} d={doodle.again} />}
    </svg>
  );
}

// The row of small stickers' numbers, all mock E3's (docs/research/mocks/20m-3/e3-fancier-page-and-stickers.html, DIM, PK,
// rowGeo and rowPut): a sticker's width and height by tier, in px, and how far past its size it swells as it lands; the
// 8 a phone's row holds side by side before later ones are stuck on top, between two that are there; the band's 25.5px
// of depth; and a 390px phone's 42px from one sticker's place to the next.
const ROW = {
  size: { common: [36, 17], uncommon: [37, 18], rare: [39, 19] },
  swell: { common: 1.06, uncommon: 1.1, rare: 1.14 },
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
// degrees, and its landing's swell to the room left where it sits, so its box stays inside the band.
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
  const swell = Math.max(1, Math.min(ROW.swell[tier], Math.min(down, ROW.band - down) / half));
  return {
    "--w": `${w.toFixed(1)}px`,
    "--h": `${h}px`,
    "--c": (slot / ROW.slots).toFixed(4),
    "--j": `${aside.toFixed(1)}px`,
    "--y": `${down.toFixed(1)}px`,
    "--a": `${tilt.toFixed(1)}deg`,
    "--pk": swell.toFixed(2),
  } as CSSProperties;
}

// The run's stickers (mock E3, .row): one for each accepted answer, of its tier's kind and with no words on it, in the
// order given; the answers themselves are read out where they always were. A Rare one carries a small foil star, shown
// from step 3. kept: on the result the row lies on the page; in play it lies in the band of cover under the page.
// Only a sticker that arrives while the player watches comes in with the landing.
export function StickerRow({ tiers, kept = false }: { tiers: Tier[]; kept?: boolean }) {
  const { from } = useContext(Steps);
  const [had] = useState(tiers.length);
  // The star arrives with the last of the three steps (docs/milestones/M20-20o-game-looks.md, Numbers).
  const star = from < 3 ? `${styles.star} ${styles.fresh}` : styles.star;
  return (
    <div aria-hidden="true" className={kept ? `${styles.row} ${styles.kept}` : styles.row}>
      {tiers.map((tier, i) => (
        <i key={i} data-album="sticker" data-tier={tier} className={i >= had ? `${styles.mini} ${styles.landing}` : styles.mini} style={place(tier, i)}>
          {tier === "rare" && <i data-album="foil-star" className={star} />}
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

// The game's band on its card on Today and the front page (src/app/banner.tsx, Band; 20o-3): the class that gives the band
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
