import { GAME, LETTER_VALUES, OVERALL, type GameRecord } from "@/platform/game";
import styles from "./emblem.module.css";

// Each game's emblem, a small picture out of its own look on its own ground (docs/milestones/M44-bigger-game-screens.md, 44g;
// the human, 2026-12-27: "we can do nicer ones that look like the games now"): Speed Dial's is the radio's brass dial on the
// wood, Fragments' two pieces of cut paper joined on the blue table, Tilt's the bird with its board and two blocks. The
// colours are the looks' (radio.module.css, cut-paper.module.css, toy.module.css), the light version's in every theme, as drawn
// art keeps its own (DECISIONS.md: Styling). The overall board, which is no one game's, has a trophy
// (docs/milestones/M29-declutter.md). A drawing beside the game's name, so a screen reader hears the name alone.
export function Emblem({ game }: { game: GameRecord["id"] | typeof OVERALL.id }) {
  return (
    <svg data-emblem={game} aria-hidden="true" viewBox="0 0 24 24" className={styles.emblem} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {game === GAME.id ? (
        <>
          <rect width="24" height="24" rx="6.5" fill="#7a4a2b" />
          <circle cx="12" cy="12" r="9.2" fill="#1d1410" />
          <circle cx="12" cy="12" r="7" stroke="#c9a66b" strokeWidth="2.6" />
          <circle cx="12" cy="12" r="7" stroke="#8a6a3a" strokeWidth="2.6" strokeLinecap="butt" strokeDasharray="1.1 1.1" />
          <circle cx="12" cy="12" r="5.7" fill="#f3dfb4" />
          <path d="M12 12L15.4 8.2" stroke="#ff3b1f" strokeWidth="2.4" />
        </>
      ) : game === LETTER_VALUES.id ? (
        <>
          <rect width="24" height="24" rx="6.5" fill="#f4a88b" />
          <path d="M5 24V20a7 7 0 0 1 14 0V24z" fill="#fff3e6" />
          <circle cx="9.2" cy="19" r="1.35" fill="#43182c" />
          <circle cx="14.8" cy="19" r="1.35" fill="#43182c" />
          <path d="M10.9 20.6H13.1L12 22.2z" fill="#d08f12" stroke="#d08f12" strokeWidth="0.8" />
          <g transform="rotate(-9 12 12)">
            <rect x="1.6" y="10.6" width="20.8" height="2.8" rx="1.4" fill="#d53e2d" />
            <rect x="3.2" y="3.8" width="7" height="6.8" rx="1.8" fill="#1d6f73" />
            <rect x="15" y="5.8" width="4.8" height="4.8" rx="1.4" fill="#ffc23c" />
          </g>
        </>
      ) : game === OVERALL.id ? (
        <>
          <rect width="24" height="24" rx="6.5" fill="#1a1a1a" />
          <g transform="translate(2.4 2.4) scale(0.8)" stroke="#ffffff" strokeWidth="1.8">
            <path d="M7 6H3.5V7.5A4 4 0 0 0 7.5 11.5M17 6H20.5V7.5A4 4 0 0 1 16.5 11.5" />
            <path d="M7 3.5H17V9.5A5 5 0 0 1 7 9.5Z" fill="#ffd84d" />
            <path d="M12 14.5V17.5M8 20.5H16L15 17.5H9Z" />
          </g>
        </>
      ) : (
        <>
          <rect width="24" height="24" rx="6.5" fill="#3b6a8f" />
          <g transform="rotate(-9 12 12) translate(-1.8 -1.8) scale(1.15)">
            <path d="M12 6H20.2V18H12z" fill="#ff9d8c" />
            <path d="M3.8 6H12V9.6C12.4 10.2 13 9.4 14 9.4A2.6 2.6 0 0 1 14 14.6C13 14.6 12.4 13.8 12 14.4V18H3.8z" fill="#ffc93c" />
            <path d="M12 6V9.6C12.4 10.2 13 9.4 14 9.4A2.6 2.6 0 0 1 14 14.6C13 14.6 12.4 13.8 12 14.4V18" stroke="#2c2a35" strokeWidth="0.9" />
          </g>
        </>
      )}
    </svg>
  );
}
