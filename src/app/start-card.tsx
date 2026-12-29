// A daily game's start screen (docs/milestones/M44-bigger-game-screens.md, 44f; the human, 2026-12-26: "all 3 should be
// stylized and the same size"): one card for the three games, so they are one size and one shape by construction. The
// game draws the stage, the top of the card, with its name made of its own things; under it, on the look's own ground
// (start-card.module.css, .base), are the rules in a line or three, then Start and How to play, one size, side by side.
import type { ReactNode } from "react";
import { HowToPlay } from "./how-to-play";
import kit from "./kit.module.css";
import styles from "./start-card.module.css";

// The size of a name that is written on the stage, not drawn there (src/app/radio.tsx, RadioFront).
export const NAME = styles.name;

// The card itself: the stage, then the base. Fragments' result is one too (src/app/substrings.tsx; the human, 2026-12-26:
// "make it look similar to the start page as well").
// name: the card's name as a region of the page, left out where one round it has that name already (src/app/offbeat.tsx).
export function GameCard({ name, stage, children }: { name?: string; stage: ReactNode; children: ReactNode }) {
  return (
    <section aria-label={name} className={styles.card}>
      <div className={styles.face}>
        <div className={styles.stage}>{stage}</div>
        <div data-base="" className={styles.base}>
          {children}
        </div>
      </div>
    </section>
  );
}

// The game's card on Today and the signed-out front page (src/app/banner.tsx; 44g, 44h): the same two parts, lower, with what the day holds for the player on
// the base.
export function TodayCard({ stage, children }: { stage: ReactNode; children: ReactNode }) {
  return (
    <div className={`${styles.card} ${styles.today}`}>
      <div className={styles.face}>
        <div data-stage="" className={styles.stage}>
          {stage}
        </div>
        <div data-base="" className={styles.day}>
          {children}
        </div>
      </div>
    </div>
  );
}

// stage: the game's drawing, with its name as an h2. lead: the one line to read; rules: what else a first-time player needs, each a sentence or two.
export function StartCard({ name, stage, lead, rules, error, busy, onStart, steps }: { name?: string; stage: ReactNode; lead: string; rules: readonly string[]; error: string | null; busy: boolean; onStart: () => void; steps: readonly string[] }) {
  return (
    <GameCard name={name} stage={stage}>
      <div className={styles.words}>
        <p className={styles.lead}>{lead}</p>
        {rules.map((rule) => (
          <p key={rule}>{rule}</p>
        ))}
      </div>
      {error && <p role="alert">{error}</p>}
      <div className={styles.go}>
        <button type="button" className={kit.primary} disabled={busy} onClick={onStart}>
          Start
        </button>
        <HowToPlay steps={steps} />
      </div>
    </GameCard>
  );
}
