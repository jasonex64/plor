"use client";

// Speed Dial's clock as a gauge of the radio's (docs/milestones/M44-bigger-game-screens.md, 44g; the human, 2026-12-27:
// "the timer is just a plain number rn maybe it can be displayed as a dial"): a face of the set's dark glass in a brass
// rim, marked from 0 to 180 seconds, the seconds left in its middle, and round its edge a lit line and a hand that run
// down with them and swing back up when an answer adds time. The number is the main sign of time and what screen
// readers get, in the timer's own text, as on Fragments' line (src/app/countdown-bar.tsx); the face is for the eye only.
// At zero it asks the server again, which decides whether time is up; the count itself is only a display.
import { useState } from "react";
import { useCountdown } from "./countdown";
import styles from "./clock-dial.module.css";

// The face, in the drawing's own units (docs/milestones/M44-bigger-game-screens.md, 44g, Numbers): how many seconds it is
// marked for, more than which the hand waits at its end; the last seconds, marked red; a mark every ten seconds, long
// and numbered every sixty; its turn, 270 degrees with the gap at the bottom, as the tuning dial's; and its radii.
const FACE = { size: 200, seconds: 180, low: 20, mark: 10, numbered: 60, sweep: 270, line: 84, marks: 74, short: 69, long: 65, numbers: 57 };
const MID = FACE.size / 2;
const HALF_TURN = 360 / 2;
// Marks on the face, by their seconds.
const MARKS = Array.from({ length: FACE.seconds / FACE.mark + 1 }, (_, i) => i * FACE.mark);

const turn = (seconds: number) => (Math.min(seconds / FACE.seconds, 1) - 1 / 2) * FACE.sweep;
// The spot at a number of seconds, so far from the middle, to a tenth of a unit, so the server and the browser draw the same.
const spot = (seconds: number, radius: number) => {
  const angle = (turn(seconds) / HALF_TURN) * Math.PI;
  return [MID + Math.sin(angle) * radius, MID - Math.cos(angle) * radius].map((n) => n.toFixed(1)).join(" ");
};
const arc = (from: number, to: number) => `M${spot(from, FACE.line)}A${FACE.line} ${FACE.line} 0 ${turn(to) - turn(from) > HALF_TURN ? 1 : 0} 1 ${spot(to, FACE.line)}`;

// It stays on the page from one state of the question to the next, so the hand moves from where it stands.
export function ClockDial({ msLeft, onTimeUp }: { msLeft: number; onTimeUp: () => void }) {
  const left = useCountdown(msLeft, onTimeUp);
  const seconds = Math.ceil(left / 1000);
  // Whether the last change put time on: the hand then swings up at once, where it otherwise runs down with the second.
  const [seen, setSeen] = useState({ left, gained: false });
  if (seen.left !== left) setSeen({ left, gained: left > seen.left });
  return (
    <div data-clock="dial" data-low={seconds <= FACE.low} data-gained={seen.gained} className={styles.dial}>
      <svg aria-hidden="true" viewBox={`0 0 ${FACE.size} ${FACE.size}`}>
        <path className={styles.track} d={arc(0, FACE.seconds)} />
        <path className={styles.last} d={arc(0, FACE.low)} />
        <path data-clock="line" className={styles.line} d={arc(0, FACE.seconds)} pathLength={1} style={{ strokeDashoffset: 1 - Math.min(left / 1000 / FACE.seconds, 1) }} />
        {MARKS.map((at) => (
          <path key={at} className={styles.mark} d={`M${spot(at, FACE.marks)}L${spot(at, at % FACE.numbered ? FACE.short : FACE.long)}`} />
        ))}
        {MARKS.filter((at) => at % FACE.numbered === 0).map((at) => {
          const [x, y] = spot(at, FACE.numbers).split(" ");
          return (
            <text key={at} x={x} y={y}>
              {at}
            </text>
          );
        })}
        <path data-clock="hand" className={styles.hand} d={`M${MID} 8L${MID + 6} 30H${MID - 6}Z`} style={{ rotate: `${turn(left / 1000)}deg` }} /* its tip 8 from the edge: docs/milestones/M44-bigger-game-screens.md, 44g, Numbers */ />
      </svg>
      <div className={styles.count}>
        <p role="timer">
          {seconds}
          <span className="sr-only"> seconds left</span>
        </p>
        {/* Shown under the number; the timer's own text says it to screen readers. */}
        <span aria-hidden="true">seconds left</span>
      </div>
    </div>
  );
}
