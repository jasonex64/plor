// Biggest Fan on the Live page: its title, its row's picture and its How to play pictures, in the rooms' crayon. Every
// place, size and drawing here is the approved mock's, docs/research/mocks/33h/page.html (docs/milestones/M33-33h-live-rows.md).
// No words in the row's picture (the human, 2026-12-26: "the cards shouldnt have words on them maybe it can have some
// scribbles"). Drawn art keeps its colours in every theme (docs/DECISIONS.md: Styling). For the eye only.
import type { CSSProperties, ReactNode } from "react";
import { INK, SHEET, crayonEdge, crayonWax, outlinePaths } from "./crayon-lines";
import { GAME_NAME } from "./name";
import styles from "../live-games.module.css";

const PAPER = "#f6efe0"; // src/app/live/live.module.css, .frame: --paper
// The crayons by name: their places in src/app/live/crayon-lines.ts, CRAYONS (docs/research/mocks/33a/favorites-scribble.html).
const GREEN = 0, RED = 1, ORANGE = 2, YELLOW = 3, BLUE = 4, VIOLET = 5, PINK = 6;

// The game's name, drawn by docs/research/mocks/33h/titles.py: a crayon for the i and a heart in the A.
export function FanTitle({ className }: { className?: string }) {
  // docs/research/mocks/33h/titles.py: the drawing's own size, and its empty edge on the left, cut so the B lines up with
  // the words under it.
  const [w, h, edge] = [379, 252, 6];
  return (
    <svg viewBox={`${edge} 0 ${w - edge} ${h}`} role="img" aria-label={GAME_NAME} className={className}>
      <image href="/live/biggest-fan.svg" width={w} height={h} />
    </svg>
  );
}

// The paper's tooth: specks where the wax didn't take, as the rooms' grain (src/app/live/crayon.tsx, makeTextures), here
// as the browser's own noise (https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feTurbulence).
function Grain({ id }: { id: string }) {
  return (
    <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="11" />
      <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.5 1.7" />
      <feComposite in="SourceGraphic" operator="in" />
    </filter>
  );
}

const HEART = "M12 21C3 14 1 9 3 5.5C6 1 11 3 12 7C13 3 18 1 21 5.5C23 9 21 14 12 21Z";
const STAR = "M50 5L62 37L96 39L69 60L79 94L50 74L21 95L31 60L4 40L38 37Z";
// docs/research/mocks/33h/page.html, HATE: the cross on what somebody hates.
const Cross = () => <path d="M4 4L20 20M20 4L4 20" stroke={crayonEdge(RED)} strokeWidth="5" />;

// A line of writing nobody can read: n waves over w (docs/research/mocks/33h/page.html, wavy).
function Wavy({ x, y, w, n = 5 }: { x: number; y: number; w: number; n?: number }) {
  let d = `M${x} ${y}`;
  for (let i = 0; i < n; i++) d += `q${(w / n / 2).toFixed(1)} ${i % 2 ? 7 : -7} ${(w / n).toFixed(1)} 0`; // docs/research/mocks/33h/page.html, wavy
  return <path d={d} />;
}

// What a player might have answered, as they would doodle it: 100 by 100, in ink.
const DOODLES = {
  pizza: "M14 26Q50 6 86 26L50 92ZM20 36Q50 20 80 36M38 48a6 6 0 1 0 12 0a6 6 0 1 0-12 0M54 52a6 6 0 1 0 12 0a6 6 0 1 0-12 0M45 68a5 5 0 1 0 10 0a5 5 0 1 0-10 0",
  cat: "M20 44L18 12L38 28Q50 24 62 28L82 12L80 44Q88 84 50 86Q12 84 20 44ZM38 50v6M62 50v6M46 64l4 4 4-4M50 68v5M8 58l16 3M8 72l16-3M92 58l-16 3M92 72l-16-3",
  rain: "M26 56Q6 54 12 38Q18 26 32 30Q40 10 60 18Q72 22 72 34Q92 32 90 48Q88 58 74 56ZM30 68l-5 16M50 68l-5 18M70 68l-5 16",
  sock: "M36 10L68 12L66 52Q66 62 56 68L34 84Q20 92 12 80Q8 70 20 62L38 50ZM36 24L68 26M80 30q8 6 0 12t0 12M92 34q6 5 0 10",
  cone: "M28 48L50 94L72 48M24 48Q14 34 30 28Q34 8 54 12Q70 14 70 30Q86 34 76 48ZM36 50L56 80M64 50L44 80",
};
type Doodle = keyof typeof DOODLES;

// A card's paper and wax, its edge gone over twice, the second time at half the strength, as every crayon line in the
// rooms is (docs/research/mocks/33a/favorites-scribble.html, drawRough).
function Wax({ w, h, r, colour, seed, grain }: { w: number; h: number; r: number; colour: number; seed: number; grain: string }) {
  const { first, second } = outlinePaths(w, h, { shape: "rect", sw: 5, r, dashed: false, still: true, seed }); // docs/research/mocks/33h/page.html, wax
  return (
    <>
      {/* Paper under the wax, so the specks show paper and not the card behind. */}
      <path d={first[0]} fill={PAPER} />
      <g filter={`url(#${grain})`} stroke={crayonEdge(colour)}>
        <path d={first[0]} fill={crayonWax(colour)} strokeWidth="5" />
        <path d={second![0]} fill="none" strokeWidth="2.6" opacity="0.5" />
      </g>
    </>
  );
}

// The five cards of the row's picture. mark: what its writer thinks of it.
const CARDS: { colour: number; doodle: Doodle; mark?: "love" | "hate" }[] = [
  { colour: YELLOW, doodle: "pizza", mark: "love" },
  { colour: PINK, doodle: "cat", mark: "love" },
  { colour: BLUE, doodle: "rain" },
  { colour: ORANGE, doodle: "sock", mark: "hate" },
  { colour: GREEN, doodle: "cone", mark: "love" },
];

// A doodle loose on the paper, bobbing. at: its left, top and width, in hundredths of the picture. d: where in its bob it starts.
function Loose({ at: [left, top, width], d, box, grain, children }: { at: [number, number, number]; d: number; box: string; grain: string; children: ReactNode }) {
  return (
    <div className={styles.loose} style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, "--d": `${d}s` } as CSSProperties}>
      <svg viewBox={box} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <g filter={`url(#${grain})`}>{children}</g>
      </svg>
    </div>
  );
}

// A crayon face, happy or not: its head, two eyes and a mouth. hair: in its own crayon.
function Head({ colour, mouth, hair }: { colour: number; mouth: string; hair: string }) {
  return (
    <>
      <circle cx="50" cy="52" r="40" fill={crayonWax(colour)} stroke={crayonEdge(colour)} strokeWidth="6" />
      <path d={hair} stroke={crayonEdge(colour)} strokeWidth="7" />
      <path d={`M36 44v5M64 43v5${mouth}`} stroke={INK} strokeWidth="6" />
    </>
  );
}

// docs/research/mocks/33h/page.html, #fanart: a hand of cards, two players and what lies about them.
export function FanArt({ id }: { id: string }) {
  const grain = `${id}-grain`;
  const loose = { grain, box: "0 0 100 100" };
  return (
    <>
      <svg width="0" height="0">
        <Grain id={grain} />
      </svg>
      <Loose {...loose} at={[1, 3, 15]} d={-1}>
        <path d={STAR} fill={crayonWax(YELLOW)} stroke={crayonEdge(YELLOW)} strokeWidth="6" />
      </Loose>
      <Loose {...loose} at={[86, 2, 11]} d={-3} box="0 0 24 24">
        <path d={HEART} fill={crayonWax(RED)} stroke={crayonEdge(RED)} strokeWidth="1.6" />
      </Loose>
      <Loose {...loose} at={[30, 0, 17]} d={-2} box="0 0 120 40">
        <path d="M4 26C14 2 22 2 24 20S34 40 44 18S60 2 62 22S76 36 84 18S104 6 114 20" stroke={crayonEdge(BLUE)} strokeWidth="6" />
      </Loose>
      <Loose {...loose} at={[66, 1, 8]} d={-5}>
        <path d={STAR} stroke={crayonEdge(VIOLET)} strokeWidth="9" />
      </Loose>
      {CARDS.map(({ colour, doodle, mark }, i) => (
        <div key={doodle} className={styles.card} style={{ "--t": `${(i - 2) * 17}deg`, "--d": `${i * -1.1}s` } as CSSProperties}>
          <svg viewBox="0 0 130 176" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <Wax w={130} h={176} r={13} colour={colour} seed={i + 5} grain={grain} />
            <g stroke={INK} strokeWidth="4.5" filter={`url(#${grain})`}>
              <Wavy x={16} y={20} w={52} />
              <path d={DOODLES[doodle]} transform="translate(15 38) scale(.72)" strokeWidth="6.6" />
              <g opacity="0.75">
                <Wavy x={16} y={126} w={60} />
                <Wavy x={16} y={144} w={38} n={3} />
              </g>
              {mark && <g transform="translate(86 134) scale(1.35)">{mark === "hate" ? <Cross /> : <path d={HEART} fill={SHEET} strokeWidth="2.4" />}</g>}
            </g>
          </svg>
        </div>
      ))}
      <Loose {...loose} at={[-1, 71, 18]} d={-2}>
        <Head colour={VIOLET} mouth="M34 64Q50 82 66 63" hair="M22 24Q30 2 40 16Q48 -2 56 14Q68 0 76 24" />
      </Loose>
      <Loose {...loose} at={[83, 71, 18]} d={-4}>
        <Head colour={RED} mouth="M40 70Q50 58 62 70" hair="M12 34Q50 0 88 34M50 14V2" />
      </Loose>
    </>
  );
}

// ---- How to play. The rules are docs/milestones/M33-favorites-live-game.md's, "The match" and "Rules of the cards".
export const FAN_STEPS = [
  "Rank your top five, plus one thing you hate.",
  "Every answer gets shuffled and dealt.",
  "Play the card its writer likes most.",
  "Last round: stack them from loved to hated.",
];

// docs/research/mocks/33h/page.html, T: the ranks, in the rooms' own hand.
const number = { fontFamily: "var(--font-live-body), cursive", fontWeight: 700 };

// An answer card in a How to play picture. rank: where its writer put it, or the thing they hate; none while it is face
// up but unranked.
type SlideCard = { x: number; y: number; turn: number; colour: number; doodle: Doodle; rank?: number | "hated"; size?: number };
function Answer({ x, y, turn, colour, doodle, rank, size = 1, grain }: SlideCard & { grain: string }) {
  // docs/research/mocks/33h/page.html, card
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
      <Wax w={92} h={124} r={11} colour={colour} seed={x} grain={grain} />
      <path d={DOODLES[doodle]} transform="translate(17 10) scale(.58)" stroke={INK} strokeWidth="7" />
      {rank === undefined ? (
        <g stroke={INK} strokeWidth="4">
          <Wavy x={16} y={90} w={58} />
          <Wavy x={16} y={106} w={38} n={3} />
        </g>
      ) : (
        <>
          <circle cx="46" cy="95" r="19" fill={SHEET} stroke={INK} strokeWidth="3" />
          {rank === "hated" ? (
            <g transform="translate(34 83)">
              <Cross />
            </g>
          ) : (
            <text x="46" y="104" fontSize="27" textAnchor="middle" fill={INK} style={number}>
              {rank}
            </text>
          )}
        </>
      )}
    </g>
  );
}

// docs/research/mocks/33h/page.html, HOW.fan: the cards of the second, third and last pictures.
const DEALT: SlideCard[] = [
  { x: 66, y: 60, turn: -20, colour: YELLOW, doodle: "rain" },
  { x: 134, y: 34, turn: -10, colour: PINK, doodle: "cat" },
  { x: 204, y: 26, turn: 0, colour: ORANGE, doodle: "pizza" },
  { x: 276, y: 34, turn: 10, colour: GREEN, doodle: "sock" },
  { x: 340, y: 58, turn: 20, colour: VIOLET, doodle: "cone" },
];
// docs/research/mocks/33h/page.html, HOW.fan
const TABLE: SlideCard[] = [
  { x: 62, y: 64, turn: -7, colour: YELLOW, doodle: "rain", rank: 3 },
  { x: 178, y: 22, turn: 2, colour: PINK, doodle: "cat", rank: 1, size: 1.32 },
  { x: 330, y: 64, turn: 8, colour: GREEN, doodle: "sock", rank: "hated" },
];
// docs/research/mocks/33h/page.html, HOW.fan
const STACK: SlideCard[] = [
  { x: 34, y: 48, turn: -2, colour: GREEN, doodle: "pizza", rank: 1 },
  { x: 140, y: 56, turn: 1, colour: BLUE, doodle: "cat", rank: 2 },
  { x: 246, y: 64, turn: -1, colour: YELLOW, doodle: "rain", rank: 4 },
  { x: 352, y: 72, turn: 3, colour: RED, doodle: "sock", rank: "hated" },
];
// docs/research/mocks/33h/page.html, HOW.fan: how long each of the five written lines is.
const WRITTEN = [120, 90, 140, 76, 108];

function Slide({ grain, children }: { grain: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 480 230" aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <Grain id={grain} />
      {children}
    </svg>
  );
}

// docs/research/mocks/33h/page.html, HOW.fan
export function fanSlides(id: string): ReactNode[] {
  const grains = FAN_STEPS.map((_, i) => `${id}-slide-${i}`);
  const answers = (cards: SlideCard[], grain: string) => cards.map((card) => <Answer key={card.x} {...card} grain={grain} />);
  return [
    <Slide key="write" grain={grains[0]}>
      <g transform="translate(112 6)">
        <Wax w={256} h={214} r={16} colour={BLUE} seed={3} grain={grains[0]} />
      </g>
      {WRITTEN.map((w, i) => (
        <g key={w}>
          <text x="140" y={41 + i * 34} fontSize="25" fill="#8f231c" style={number}>
            {i + 1}
          </text>
          <g stroke={INK} strokeWidth="5">
            <Wavy x={172} y={34 + i * 34} w={w} n={7} />
          </g>
        </g>
      ))}
      <g transform="translate(134 190)">
        <Cross />
      </g>
      <g stroke={INK} strokeWidth="5">
        <Wavy x={172} y={203} w={100} n={6} />
      </g>
    </Slide>,
    <Slide key="deal" grain={grains[1]}>
      {answers(DEALT, grains[1])}
    </Slide>,
    <Slide key="play" grain={grains[2]}>
      {answers(TABLE, grains[2])}
      <path d={STAR} transform="translate(300 4) scale(.5)" fill={crayonWax(YELLOW)} stroke={crayonEdge(YELLOW)} strokeWidth="7" />
    </Slide>,
    <Slide key="stack" grain={grains[3]}>
      {answers(STACK, grains[3])}
      <path d="M40 24C150 6 320 8 430 34M414 20L432 35L410 44" stroke={INK} strokeWidth="5" />
    </Slide>,
  ];
}
