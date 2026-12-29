// Planted on the Live page: its row's picture and its How to play pictures, from the newsroom's own things. Every place,
// size and drawing here is the approved mock's, docs/research/mocks/33h/page.html (docs/milestones/M33-33h-live-rows.md). No
// words in the row's picture, and hardly a plant: a leaf on the pumpkin's stem and a red ring round the code word (the
// human, 2026-12-26: "the plant is too big now :c", then, of a leafless one and this one, "no lets go B for planted"). For
// the eye only.
import type { CSSProperties, ReactNode } from "react";
import { PLANTED_VALUES } from "@/config/tunables";
import { Figure, Prop, STAFF, type PropName } from "./look";
import styles from "../../live-games.module.css";

const INK = "#1c1a16"; // src/app/live/planted/planted.module.css, .mat: --ink
const RED = "#d3202f"; // src/app/live/planted/planted.module.css, .mat: --red
const WHITE = "#fffdf6"; // docs/research/mocks/36a/index.html, .strip
const PAPER = "#efe7d3"; // src/app/live/planted/planted.module.css, .mat: --paper
const seat = (tool: string) => STAFF.find((p) => p.name === `A ${tool}`)!;

// at: its left, top and width, in hundredths of the picture.
type Place = { at: [number, number, number]; className?: string; children: ReactNode };
const Put = ({ at: [left, top, width], className, children }: Place) => (
  <div className={className} style={{ left: `${left}%`, top: `${top}%`, width: `${width}%` } as CSSProperties}>
    {children}
  </div>
);

// docs/research/mocks/33h/page.html, .news .art
export function PlantedArt() {
  return (
    <>
      <div className={styles.clip}>
        <svg viewBox="0 0 300 270" fill="none" stroke={INK}>
          <path d="M4 16H178M4 44H128" strokeWidth="20" />
          <path d="M0 66H292M0 71H292" strokeWidth="2" />
          <path d="M4 84H122V166H4Z" fill="#cfc4a6" stroke="none" />
          <path d="M4 148H122V166H4Z" fill="#8d8468" stroke="none" />
          <g transform="translate(-168 0)" strokeWidth="4" strokeLinecap="round">
            <path d="M231 156C196 158 186 142 192 122C197 104 215 102 231 106C247 102 265 104 270 122C276 142 266 158 231 156Z" fill={WHITE} />
            <path d="M231 106C218 116 218 148 231 156C244 148 244 116 231 106M210 108C200 122 202 144 212 154M252 108C262 122 260 144 250 154" />
            <path d="M231 106C230 98 234 92 242 91" strokeWidth="7" />
          </g>
          <path d="M136 90H290M136 106H274M136 122H290M136 138H282M136 154H250M4 226H290M4 242H270M4 258H180" stroke="#5c564a" strokeWidth="6" opacity="0.45" />
        </svg>
        {/* What moves is a drawing of its own, so the browser slides it without painting the clipping again. */}
        <svg className={styles.leaf} viewBox="0 0 300 270" fill="#7cc36a" stroke={INK} strokeWidth="3" strokeLinejoin="round">
          <path d="M64 93C46 97 40 86 41 80C54 78 62 84 64 93ZM64 93C66 81 76 78 84 80C83 89 76 95 64 93Z" />
        </svg>
      </div>
      <div className={styles.strip}>
        <svg viewBox="0 0 420 60" fill="none" stroke={INK} strokeLinejoin="round">
          <path d="M26 32H74M88 32H120M134 32H196M210 32H234M362 32H398" strokeWidth="8" />
          <path d="M252 13L343 9L346 50L250 53Z" fill={RED} stroke="none" />
          <path d="M268 32Q276 22 284 32T300 32T316 32T330 30" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
        </svg>
        <svg className={styles.ring} viewBox="0 0 420 60" fill="none" stroke={RED} strokeWidth="5" strokeLinecap="round">
          <path d="M262 2C310 -9 366 2 364 30C362 60 300 66 258 58C222 50 226 8 276 -2C300 -7 324 -5 344 0" />
        </svg>
      </div>
      <div className={styles.tape} style={{ left: "9%", top: "57%", rotate: "-7deg" }} />
      <div className={styles.tape} style={{ left: "80%", top: "58%", rotate: "6deg" }} />
      {/* docs/research/mocks/33h/page.html, .who */}
      <Put at={[-3, 12, 21]} className={styles.lean}>
        <Figure player={seat("ink bottle")} />
      </Put>
      {/* docs/research/mocks/33h/page.html, .who */}
      <Put at={[82, 3, 21]} className={styles.shiver}>
        <Figure player={seat("notepad")} />
      </Put>
      {/* docs/research/mocks/33h/page.html, .who */}
      <Put at={[67, 75, 14]} className={styles.stamp}>
        <Prop name="stamp" />
      </Put>
      {/* docs/research/mocks/33h/page.html, .who */}
      <Put at={[24, 74, 14]} className={styles.snip}>
        <Prop name="scissors" />
      </Put>
    </>
  );
}

// ---- How to play. The rules are docs/milestones/M36-planted-live-game.md's.
export const PLANTED_STEPS = ["You get a secret word.", "Sneak it into a news story.", "Spot everyone else's.", "Weirder words pay more."];

const type = { fontFamily: "var(--font-planted-type), monospace" };
const block = { fontFamily: "var(--font-planted-block), Impact, sans-serif" };

// A piece of paper lying on the mat, over its shadow.
function Sheet({ x, y, w, h, turn, fill = PAPER, children }: { x: number; y: number; w: number; h: number; turn: number; fill?: string; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <rect y="5" width={w} height={h} fill="#0003" />
      <rect width={w} height={h} fill={fill} />
      {children}
    </g>
  );
}
// A story's print.
const Print = ({ w, at }: { w: number; at: number[] }) => <path d={at.map((y) => `M16 ${y}H${w - 16}`).join("")} stroke="#5c564a" strokeWidth="4" opacity="0.45" />; // docs/research/mocks/33h/page.html, lines
// The sentence pasted in, with the code word in it, red for its writer.
const Sentence = ({ x, y, turn, fill }: { x: number; y: number; turn: number; fill: string }) => (
  // docs/research/mocks/33h/page.html, word
  <Sheet x={x} y={y} w={400} h={44} turn={turn} fill={WHITE}>
    <rect width="10" height="44" fill="#ffe14d" />
    <path d="M30 24H84M98 24H136M150 24H214M344 24H380" stroke={INK} strokeWidth="7" />
    <text x="280" y="31" fontSize="27" textAnchor="middle" fill={fill} style={type}>
      pickle
    </text>
  </Sheet>
);
// One of the newsroom's things in a picture, w wide.
const Thing = ({ name, x, y, w }: { name: PropName | "ink"; x: number; y: number; w: number }) => (
  <image href={`/planted/${name === "ink" ? "" : "prop-"}${name}.webp`} x={x} y={y} width={w} height={w * 2} preserveAspectRatio="xMidYMin meet" />
);
const Slide = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 480 230" aria-hidden="true" fill="none">
    {children}
  </svg>
);

// docs/research/mocks/33h/page.html, HOW.news: the three papers a word's pay is on, each higher and larger than the last.
const PAY = [PAPER, "#bfe0ee", "#ffe14d"].map((fill, i) => ({ fill, x: 36 + i * 142, y: 112 - i * 24, h: 70 + i * 14, turn: [-2, 1, -1][i], size: 40 + i * 7, base: 50 + i * 10 }));

// docs/research/mocks/33h/page.html, HOW.news
export const PLANTED_SLIDES: ReactNode[] = [
  <Slide key="word">
    <Thing name="ink" x={50} y={34} w={120} />
    <Sheet x={200} y={66} w={230} h={92} turn={-3} fill="#ffe14d">
      <text x="115" y="60" fontSize="46" textAnchor="middle" fill={RED} style={type}>
        pickle
      </text>
    </Sheet>
  </Slide>,
  <Slide key="sneak">
    <Sheet x={70} y={14} w={330} h={200} turn={-1.5}>
      <path d="M16 32H210" stroke={INK} strokeWidth="18" />
      <Print w={330} at={[58, 74, 150, 166, 182]} />
    </Sheet>
    <Sentence x={36} y={92} turn={1.5} fill={RED} />
    <Thing name="pencil" x={400} y={124} w={76} />
  </Slide>,
  <Slide key="spot">
    <Sheet x={60} y={20} w={360} h={186} turn={1}>
      <Print w={360} at={[24, 40, 56, 132, 148, 164]} />
    </Sheet>
    <Sentence x={36} y={82} turn={-1} fill={INK} />
    <ellipse cx="316" cy="100" rx="58" ry="27" stroke={RED} strokeWidth="5" transform="rotate(-4 316 100)" />
    <Thing name="lens" x={350} y={116} w={92} />
  </Slide>,
  <Slide key="pay">
    {PAY.map(({ base, size, ...paper }, i) => (
      <Sheet key={paper.fill} w={124} {...paper}>
        <text x="62" y={base} fontSize={size} textAnchor="middle" fill={RED} style={block}>
          +{PLANTED_VALUES[i]}
        </text>
      </Sheet>
    ))}
  </Slide>,
];
