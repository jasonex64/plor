import { GAME, LETTER_VALUES, type GameRecord } from "@/platform/game";
import styles from "./front-page.module.css";

// A picture of each game on its front-page tile, in place of words (docs/milestones/M27-front-page.md, 27b; the human,
// 2026-12-24: "i think the cards should look more visually appealing there's too much text on it"). Drawn as the human saw them
// in docs/research/mocks/27a/d-tidied.html, in the emblems' colours: white, one yellow and the dark line, the same in every
// theme, as drawn art keeps its colours (DECISIONS.md: Styling). For the eye only: the tile's name and line say the game.
const WHITE = "#ffffff";
const LIT = "#ffd84d";
const INK = "#1a1a18";

// A letter on its tile.
function Letter({ x, y, size, fill, children }: { x: number; y: number; size: number; fill: string; children: string }) {
  // The corner a quarter of the side and the letter 62% of it, 72% down: docs/research/mocks/27a/d-tidied.html, `tile`.
  return (
    <>
      <rect x={x} y={y} width={size} height={size} rx={size / 4} fill={fill} />
      <text x={x + size / 2} y={y + size * 0.72} fontSize={size * 0.62}>
        {children}
      </text>
    </>
  );
}

export function FrontArt({ game }: { game: GameRecord["id"] }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 240 104" className={styles.art} fontWeight="800" textAnchor="middle" fill={INK}>
      {game === GAME.id ? (
        // Three question cards fanned out, the front one asked, and the clock.
        <>
          <g transform="rotate(-14 84 96)">
            <rect x="52" y="20" width="56" height="74" rx="9" fill={WHITE} opacity="0.55" />
          </g>
          <g transform="rotate(-3 100 96)">
            <rect x="72" y="16" width="56" height="74" rx="9" fill={WHITE} opacity="0.8" />
          </g>
          <g transform="rotate(9 122 96)">
            <rect x="94" y="14" width="58" height="76" rx="9" fill={LIT} />
            <text x="123" y="52" fontSize="30">
              ?
            </text>
            <path d="M107 66H139M107 76H129" stroke={INK} strokeWidth="4" strokeLinecap="round" fill="none" />
          </g>
          <circle cx="188" cy="34" r="17" fill={WHITE} />
          <path d="M188 24V34L195 39" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : game === LETTER_VALUES.id ? (
        // A beam on its point: a word on one side, what it must weigh on the other.
        <>
          <path d="M120 62L138 96H102Z" fill={WHITE} />
          <g transform="rotate(6 120 62)">
            <path d="M24 62H216" stroke={WHITE} strokeWidth="6" strokeLinecap="round" />
            {["A", "P", "E"].map((letter, i) => (
              // The word's three tiles, where docs/research/mocks/27a/d-tidied.html draws them.
              <Letter key={letter} x={30 + i * 26} y={36} size={24} fill={WHITE}>
                {letter}
              </Letter>
            ))}
            <Letter
              // The weight's tile, where docs/research/mocks/27a/d-tidied.html draws it.
              {...{ x: 164, y: 18, size: 42 }}
              fill={LIT}
            >
              35
            </Letter>
          </g>
        </>
      ) : (
        // A word with its fragment lit: two blanks, then the three given letters, as docs/research/mocks/27a/d-tidied.html
        // places them.
        <>
          {[0, 1].map((i) => (
            <rect key={i} x={12 + i * 46} y="34" width="38" height="38" rx="10" fill="none" stroke={WHITE} strokeWidth="2.5" strokeDasharray="5 5" opacity="0.7" />
          ))}
          {["C", "K", "S"].map((letter, i) => (
            <Letter key={letter} x={106 + i * 44} y={33} size={40} fill={LIT}>
              {letter}
            </Letter>
          ))}
        </>
      )}
    </svg>
  );
}
