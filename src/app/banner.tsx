"use client";

// A game's card on Today, in its look, and Speed Dial's own on its result: what the day holds for the player and the time to the
// next day. Apart from the games themselves (src/app/game.tsx, clock-game.tsx), so Today loads no game's code
// (docs/milestones/M46-faster-site.md).
import type { ReactNode } from "react";
import { GAME, LETTER_VALUES, SUBSTRINGS, type GameRecord } from "@/platform/game";
import { useCountdown } from "./countdown";
import { CutPaper, CutTable } from "./cut-paper";
import { gameColour } from "./game-colour";
import styles from "./game.module.css";
import kit from "./kit.module.css";
import { Radio, RadioFront } from "./radio";
import { Line, Skeleton } from "./skeleton";
import { TodayCard } from "./start-card";
import { TiltRoom, Toy } from "./toy";

export function NoPuzzleBanner({ msToReset }: { msToReset: number }) {
  return (
    <Banner>
      <Facts facts={["There's no puzzle today."]} />
      <ResetCountdown label="A new day starts in" msToReset={msToReset} />
    </Banner>
  );
}

// "Saturday 24 October", as round 5's game screen dates the day. A calendar date, read in UTC so it can't shift by a
// day.
export function longDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
}

// What the day holds, as the banner's chips (mockup 3, M14 14b-8b).
export function Facts({ facts }: { facts: string[] }) {
  return (
    <p className={`${kit.chips} ${styles.facts}`}>
      {facts.map((f) => (
        <span key={f} className={kit.chip}>
          {f}
        </span>
      ))}
    </p>
  );
}

// The banner before today's run loads: the real banner, its title, a line where the day goes.
export function BannerSkeleton() {
  return (
    <Skeleton label="Loading today's puzzle">
      <Banner>
        <Line />
      </Banner>
    </Skeleton>
  );
}

// Each game's look round its card on Today, and the look's drawing with the game's name in it: the start screen's, lower
// (docs/milestones/M44-bigger-game-screens.md, 44g; the human, 2026-12-27: "the cards on the carousel should be the themed ones").
const LOOKS: Record<GameRecord["id"], (name: string, card: (stage: ReactNode) => ReactNode) => ReactNode> = {
  [GAME.id]: (name, card) => (
    <Radio as="card" step={0}>
      {card(<RadioFront name={name} small />)}
    </Radio>
  ),
  [SUBSTRINGS.id]: (name, card) => <CutPaper as="card">{card(<CutTable name={name} small />)}</CutPaper>,
  [LETTER_VALUES.id]: (name, card) => <Toy as="card">{card(<TiltRoom name={name} small />)}</Toy>,
};

// A game's card on Today: its look all over, the day, then what the day holds for the player.
export function Banner({ date, game = GAME, children }: { date?: string; game?: GameRecord; children?: ReactNode }) {
  return LOOKS[game.id](game.name, (stage) => (
    <TodayCard stage={stage}>
      {date && <p className={styles.date}>{longDate(date)}</p>}
      {children}
    </TodayCard>
  ));
}

// The game screen's own card (Speed Dial's result): the kit's card, read from the left at the card's width, as Fragments' is
// (M20 20n-4), under the game's band: its name, the card's heading, and the day (M20 20k-3, answers 54 and 55). The card's
// own game class colours it (kit .offbeat).
export function PageBanner({ date, children }: { date: string; children: ReactNode }) {
  return (
    <div className={`${kit.card} ${styles.banner} ${gameColour(GAME.id)}`}>
      <div className={styles.band}>
        <h2>{GAME.name}</h2>
        {/* The dot is seen, not read, and is its own element so the day's is the day alone. */}
        <span aria-hidden="true">·</span>
        <p>{longDate(date)}</p>
      </div>
      {children}
    </div>
  );
}

// A finished run's score, the card's big number, popping in when the card or result shows it (M20 answers 55 and 57).
// Its unit is in the same line, so it reads "120 points".
export function BigScore({ points }: { points: number }) {
  return (
    <p className={`${styles.score} ${kit.pop}`}>
      {points}
      <span> {points === 1 ? "point" : "points"}</span>
    </p>
  );
}

// Nothing to do at zero: Game's own timer moves the page to the new day.
const NOTHING = () => {};

// Time to the next reset at midnight Pacific, from the server's next reset (ROADMAP item from the M00 review). label
// says what comes then: the next puzzle after a run, only a new day when today has none, since tomorrow may not either.
export function ResetCountdown({ label, msToReset }: { label: string; msToReset: number }) {
  const total = Math.ceil(useCountdown(msToReset, NOTHING) / 1000);
  const two = (n: number) => String(n).padStart(2, "0");
  return (
    <p role="timer" className={kit.chip}>
      {label} {Math.floor(total / (60 * 60))}:{two(Math.floor(total / 60) % 60)}:{two(total % 60)}
    </p>
  );
}

export const pointsText = (n: number) => (n === 1 ? "1 point" : `${n} points`);
