"use client";

// How to play (14c-6d; plain in docs/milestones/M14-14c-8-plain-game-1.md): a
// button that opens a panel over the page it's on, on Today's banner and over the game, for both games. The panel is a
// modal <dialog> (MDN <dialog>, SOURCES.md), so the page behind is inert, Escape closes it and focus goes back to the
// button. Four steps, one at a time, after the WAI-ARIA APG Carousel pattern (14c-6d, answer 42): each a slide named "N
// of 4", announced politely as it changes, with Previous and Next, which don't move focus; Next becomes Close on the last
// step. The words are neutral (docs/milestones/M14-14c-2-neutral-words.md).
import { useId, useRef, useState, type ReactNode } from "react";
import { LETTER_VALUES_DAY, LETTER_VALUES_GUESSES, LETTER_VALUES_POINTS, SUBSTRING_BONUS_LETTER_POINTS, SUBSTRING_ROUNDS } from "@/config/tunables";
import { CloseButton } from "./close-button";
import kit from "./kit.module.css";
import styles from "./how-to-play.module.css";

// Game 2's four steps, as the human approved them word for word (docs/milestones/M14-14c-9-plain-game-2.md, answer 8). The
// 20 seconds are judged in SQL as well (supabase/migrations/20261107105151_game_2_rounds.sql), so they have no constant.
export const GAME_2_STEPS = [
  `Each round gives you a few letters. Type a word that holds them together, in that order: for "cks", "rocks" or "backspace". ${SUBSTRING_ROUNDS.length} rounds, one run a day.`,
  "You get 20 seconds a round. Not a word, missing the letters, or used already? Try again. The clock keeps going.",
  "Out of time? That round scores nothing, but your run goes on to the next.",
  `Longer words score more, and each word with the day's bonus letter earns ${SUBSTRING_BONUS_LETTER_POINTS} more. At the end, every different letter you've used adds to your bonus.`,
];

// Offbeat's four steps (docs/milestones/M23-23d-the-screens.md, Design). The clock's 3 minutes, the time each tier adds
// and its points are judged in SQL (private.clock_start_ms, clock_added_ms, clock_points), so no number is typed here.
export const CLOCK_STEPS = [
  "One clock runs for the whole run. Name answers to each question: every answer adds time to the clock, and the rarer the answer, the more time and the more points.",
  "Type an answer and press Enter. Text that isn't on the list, or an answer you've already said, adds nothing.",
  "Stuck on a question? Next question opens the next one and the clock comes with you. There is no going back. On the last question, Finish ends your run.",
  "When the clock reaches zero, your run is over. Your points are the total of your answers. The result lists each one with how rare it was, shows some you missed, and lets you share your run as a row of coloured squares.",
];

// Tilt's four steps (docs/milestones/M28-letter-values.md, 28c).
export const TILT_STEPS = [
  `Every letter has a secret number it is worth, the same all day. You see what the day's word adds up to, and what ${LETTER_VALUES_DAY.given} letters are worth.`,
  `Find another word that adds up to the same. An arrow up means go higher, down means go lower. You have ${LETTER_VALUES_GUESSES} guesses. The day's word with its letters mixed up doesn't count.`,
  "When your guesses give a letter's value away, it fills itself in. Tap any other letter to note what it might be worth, out of all it can be. Notes stay on this device and cost nothing.",
  `A win is worth ${LETTER_VALUES_POINTS.first.toLocaleString("en-US")} points, and your first ${LETTER_VALUES_POINTS.freeMisses} misses are free. After that, each miss costs ${LETTER_VALUES_POINTS.step} points, and in return you get to see what a letter is worth. Run out of guesses, or win after midnight, and you earn nothing.`,
];

// steps: the game's four (CLOCK_STEPS, GAME_2_STEPS, TILT_STEPS; a live game's are beside its pictures). pictures: one over
// each step, and look: the panel's class, for a live game's own (docs/milestones/M33-33h-live-rows.md).
export function HowToPlay({ steps, pictures, look = "" }: { steps: readonly string[]; pictures?: readonly ReactNode[]; look?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const [at, setAt] = useState(0);
  function open() {
    setAt(0);
    dialog.current!.showModal();
  }
  const close = () => dialog.current!.close();
  const last = at === steps.length - 1;
  return (
    <>
      <button type="button" onClick={open}>
        How to play
      </button>
      <dialog ref={dialog} aria-labelledby={title} className={`${styles.dialog} ${look}`}>
        <div className={styles.top}>
          <h2 id={title} className={styles.title}>
            How to play
          </h2>
          <CloseButton onClick={close} />
        </div>
        <div role="group" aria-roledescription="carousel" aria-label="Rules">
          <div className={styles.steps} aria-live="polite" aria-atomic="false">
            {steps.map((text, i) => (
              <div key={text} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${steps.length}`} hidden={i !== at}>
                {pictures?.[i]}
                <p>{text}</p>
              </div>
            ))}
          </div>
          <div className={styles.nav}>
            {/* Unavailable on the first step, and still in its place, so the row doesn't shift. */}
            <button type="button" aria-disabled={at === 0} onClick={() => at > 0 && setAt(at - 1)}>
              Previous
            </button>
            <span className={styles.place} aria-hidden="true">
              {at + 1} of {steps.length}
            </span>
            <button type="button" className={kit.primary} onClick={last ? close : () => setAt(at + 1)}>
              {last ? "Close" : "Next"}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
