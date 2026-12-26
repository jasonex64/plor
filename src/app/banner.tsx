"use client";

// A game's banner: its band, what the day holds for the player and the time to the next day, on Today's cards, the front page and
// the games' own screens. Apart from the games themselves (src/app/game.tsx, clock-game.tsx), so Today loads no game's code
// (docs/milestones/M46-faster-site.md).
import type { ReactNode } from "react";
import { GAME, LETTER_VALUES, SUBSTRINGS, type GameRecord } from "@/platform/game";
import { BAND as RADIO_BAND, BandArt as RadioBandArt } from "./radio";
import { useCountdown } from "./countdown";
import { BAND as PAPER_BAND, BandArt as PaperBandArt } from "./cut-paper";
import { Emblem } from "./emblem";
import { gameColour } from "./game-colour";
import styles from "./game.module.css";
import kit from "./kit.module.css";
import { Line, Skeleton } from "./skeleton";
import { BAND as TOY_BAND, BandArt as ToyBandArt } from "./toy";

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

// Offbeat's banner: the day as a chip, the game's name, then what the day holds for the player (mockup 3).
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

// game: Fragments' and Tilt's cards are this banner in their own colours (src/app/today-fragments.tsx, today-tilt.tsx; M16 16f-2).
// page: the game screen's own card, read from the left at the card's width, as Fragments' is (M20 20n-4).
export function Banner({ date, game = GAME, page = false, children }: { date?: string; game?: GameRecord; page?: boolean; children?: ReactNode }) {
  return (
    <div className={`${kit.card} ${styles.banner} ${gameColour(game.id)}${page ? ` ${styles.page}` : ""}`}>
      {/* The emblem and the look are on Today's cards; the game's own screen wears its look whole
          (20n-7, answer 100; 20o-3, answer 138). */}
      <Band game={game} date={date} card={!page} />
      {children}
    </div>
  );
}

// Each game's look as its card's band wears it (src/app/radio.tsx, cut-paper.tsx and toy.tsx, BAND and BandArt).
const BAND_LOOKS = {
  [GAME.id]: { name: "radio", band: RADIO_BAND, Art: RadioBandArt },
  [SUBSTRINGS.id]: { name: "cutpaper", band: PAPER_BAND, Art: PaperBandArt },
  [LETTER_VALUES.id]: { name: "toy", band: TOY_BAND, Art: ToyBandArt },
};

// A game's band, the first thing in its card: its name, the card's heading, and the day (M20 20k-3, answers 54 and 55).
// The card's own game class colours it (kit .offbeat, .fragments).
// card: the band of a game's card on Today, which has the game's emblem and wears the game's look, the
// one part of the card that does (docs/milestones/M20-20o-game-looks.md, 20o-3, answer 138): marked data-look-band, with
// the look's colours and its drawings, which are for the eye only.
export function Band({ game, date, card = false }: { game: GameRecord; date?: string; card?: boolean }) {
  const look = card ? BAND_LOOKS[game.id] : null;
  return (
    <div data-look-band={look?.name} className={look ? `${styles.band} ${look.band}` : styles.band}>
      {look && <look.Art />}
      {card && <Emblem game={game.id} />}
      <h2>{game.name}</h2>
      {/* "Offbeat · Tuesday 17 November", as the Balanced sample's band reads; the dot is seen, not read, and is its own
          element so the day's is the day alone. */}
      {date && (
        <>
          <span aria-hidden="true">·</span>
          <p>{longDate(date)}</p>
        </>
      )}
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
