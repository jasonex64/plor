import type { ReactNode } from "react";
import kit from "./kit.module.css";
import styles from "./place-badge.module.css";

// A player's avatar (children) wearing their place on a board, so the place takes no column of its own (human, 2026-12-25:
// "the crown doesnt need to have the 1 like just put the crown on the pfp area so u save space"): 1st is a small tilted
// crown on the avatar, with no number; everyone else's number is a small badge on the avatar's corner, 2nd's and 3rd's over
// two ribbon tails (docs/milestones/M20-design-rules-and-clean-up.md, 20n-6a; inbox #268; answers 90 and 94 to 96). The
// number is drawn from data-place (kit.module.css) and the drawings are for the eye: the list's order says the place.
export function Placed({ place, children }: { place: number; children: ReactNode }) {
  return (
    <span className={styles.placed}>
      {children}
      {place === 1 ? (
        <svg data-crown viewBox="-9 -10 18 12" className={styles.crown} aria-hidden="true">
          <path d="M-7.5 0 L-8 -7 L-3.8 -3.5 L0 -8.5 L3.8 -3.5 L8 -7 L7.5 0 Z" />
        </svg>
      ) : (
        <span className={`${kit.badge} ${styles.place}`} data-place={place} aria-hidden="true">
          {place <= 3 && (
            <svg data-tails viewBox="-12 -12 24 24" className={styles.tails}>
              <path d="M-7 8 L-9 19 L-5 16.5 L-2.5 20 L-1 10 Z" />
              <path d="M7 8 L9 19 L5 16.5 L2.5 20 L1 10 Z" />
            </svg>
          )}
        </span>
      )}
    </span>
  );
}
