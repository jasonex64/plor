"use client";

// Tilt on Today (docs/milestones/M28-letter-values.md, 28d): Fragments' card (src/app/today-fragments.tsx) in Tilt's colour, for a player
// and a guest alike. The run comes from the page (src/app/today-cards.tsx), which needs it to choose the card in front.
import type { LetterValuesRun } from "@/game/letter-values-state";
import { LETTER_VALUES } from "@/platform/game";
import { ButtonLink } from "./button-link";
import { Banner, BigScore, Facts, ResetCountdown, playText } from "./game";
import styles from "./game.module.css";
import { HowToPlay, TILT_STEPS } from "./how-to-play";
import kit from "./kit.module.css";
import type { RunFamily } from "./run-routes";
import { FORWARD } from "./slide";

// msToReset, main and family as FragmentsBanner takes them.
export function TiltBanner({ run, msToReset, main, family }: { run: LetterValuesRun; msToReset: number; main: boolean; family: RunFamily }) {
  const play = main ? `${kit.primary} ${styles.play}` : styles.play;
  const guesses = run.guesses.length === 1 ? "1 guess" : `${run.guesses.length} guesses`;
  return (
    <Banner date={run.date} game={LETTER_VALUES}>
      {run.status === "not_started" && (
        <>
          <Facts facts={["Find a word that balances"]} />
          <ButtonLink href={LETTER_VALUES.path} transitionTypes={FORWARD} className={play}>
            {playText(family)}
          </ButtonLink>
          <HowToPlay steps={TILT_STEPS} />
        </>
      )}
      {run.status === "in_progress" && (
        <>
          <Facts facts={[guesses + " so far"]} />
          <ButtonLink href={LETTER_VALUES.path} transitionTypes={FORWARD} className={play}>
            Continue
          </ButtonLink>
        </>
      )}
      {run.status === "won" && (
        <>
          <BigScore points={run.points} />
          <Facts facts={[guesses]} />
          <ButtonLink href={LETTER_VALUES.path} transitionTypes={FORWARD} className={styles.play}>
            Result
          </ButtonLink>
          <ResetCountdown label="Next puzzle in" msToReset={msToReset} />
        </>
      )}
    </Banner>
  );
}
