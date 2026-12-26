"use client";

// Offbeat on Today (docs/milestones/M14-14a-2a-today.md): Play opens the game screen; a run in play is continued there; after it,
// the score and the time to the next puzzle. The run comes from the page (src/app/today-cards.tsx), as Fragments' and Tilt's do.
import type { ClockState } from "@/game/clock-state";
import { Banner, BigScore, Facts, ResetCountdown } from "./banner";
import { ButtonLink } from "./button-link";
import { answersText } from "./clock-text";
import game from "./game.module.css";
import { CLOCK_STEPS, HowToPlay } from "./how-to-play";
import kit from "./kit.module.css";
import { FORWARD } from "./slide";
import { markToPlay } from "./to-play";

// What the card shows of the run.
export type OffbeatCardRun = Pick<ClockState, "status" | "msToReset" | "points" | "date" | "total" | "answers">;

// main: this card is the one in front on Today (src/app/today-games.ts), so its Play or Continue is the screen's one
// raised button (docs/milestones/M20-design-rules-and-clean-up.md, answers 45 and 47).
export function ClockTodayBanner({ run, main }: { run: OffbeatCardRun; main: boolean }) {
  const play = main ? `${kit.primary} ${game.play}` : game.play;
  return (
    <Banner date={run.date}>
      {run.status === "not_started" && (
        <>
          <Facts facts={[`${run.total} questions`, "One clock"]} />
          <ButtonLink href="/play" transitionTypes={FORWARD} className={play}>
            Play
          </ButtonLink>
          <HowToPlay steps={CLOCK_STEPS} />
        </>
      )}
      {run.status === "in_progress" && (
        <>
          <Facts facts={["Your run is still going"]} />
          <ButtonLink href="/play" transitionTypes={FORWARD} className={play} onClick={markToPlay}>
            Continue
          </ButtonLink>
        </>
      )}
      {run.status === "over" && (
        <>
          <BigScore points={run.points} />
          <Facts facts={[answersText(run.answers.length)]} />
          <ButtonLink href="/play" transitionTypes={FORWARD} className={game.play}>
            Result
          </ButtonLink>
          <ResetCountdown label="Next puzzle in" msToReset={run.msToReset} />
        </>
      )}
    </Banner>
  );
}
