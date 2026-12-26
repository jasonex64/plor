"use client";

// Today's game cards (docs/milestones/M16-16f-the-shared-pieces.md, 16f-2; the human's answers 5, 7, 16, 25, 40 and 42).
// One card at a time fills the row at every size, with a big Previous and Next arrow on it and no words round it (the human,
// 2026-12-25: "we should just have one screen and then have like arrows that like do a carousel"; "should just be the card, and
// the arrow should be large and somewhere on the on the card itself"). The arrows go round, so neither is ever dead: past the
// last card is the first (Claude's choice, as no count is shown). A day with an approved day in only one game shows
// that card alone (src/app/today-games.ts). The row follows the WAI-ARIA APG Carousel pattern as How to play's steps do
// (src/app/how-to-play.tsx): a carousel group, each card a slide named "N of 3".
// The cards scroll (CSS scroll-snap), so a swipe moves them too; the card in front is read from the scroll position.
// The signed-out front page reads the same three states, a guest's, and draws them as its own tiles (src/app/front-page.tsx,
// M27 27b).
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { LetterValuesRun } from "@/game/letter-values-state";
import type { SubstringRun } from "@/game/substring-state";
import { api, lastRead } from "@/lib/api-client";
import { GAME, LETTER_VALUES, SUBSTRINGS } from "@/platform/game";
import { BannerSkeleton, NoPuzzleBanner } from "./banner";
import { errorText } from "./messages";
import { letterValuesRoutes, runRoutes, substringRoutes, type RunFamily } from "./run-routes";
import { todayCards } from "./today-games";
import { FragmentsBanner } from "./today-fragments";
import { ClockTodayBanner, type OffbeatCardRun } from "./today-offbeat";
import { TiltBanner } from "./today-tilt";
import styles from "./today-cards.module.css";

type OffbeatState = { run: OffbeatCardRun } | { run: null; msToReset: number };
export type Days = { offbeat: OffbeatState; fragments: SubstringRun | null; tilt: LetterValuesRun | null };

// The three games' states for the day, a player's or a guest's, read again on the new day, when the clock bar's time runs
// out and when the page shows again.
export function useDays(family: RunFamily, day: number, timeUps: number): { days: Days | null; error: string | null } {
  const [days, setDays] = useState<Days | null>(() => {
    const offbeat = lastRead<OffbeatState>(runRoutes(family).state);
    const fragments = lastRead<{ run: SubstringRun | null }>(substringRoutes(family).state);
    const tilt = lastRead<{ run: LetterValuesRun | null }>(letterValuesRoutes(family).state);
    return offbeat && fragments && tilt && { offbeat, fragments: fragments.run, tilt: tilt.run };
  });
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    Promise.all([
      api<OffbeatState>(runRoutes(family).state, { method: "GET" }),
      api<{ run: SubstringRun | null }>(substringRoutes(family).state, { method: "GET" }),
      api<{ run: LetterValuesRun | null }>(letterValuesRoutes(family).state, { method: "GET" }),
    ]).then(
      ([offbeat, fragments, tilt]) => {
        setDays({ offbeat, fragments: fragments.run, tilt: tilt.run });
        setError(null);
      },
      (err) => setError(errorText(err)),
    );
  }, [family, day, timeUps]);
  return { days, error };
}

export function TodayCards({ day, timeUps, onOver, onDayOver }: { day: number; timeUps: number; onOver: (over: boolean) => void; onDayOver: () => void }) {
  // So the card in front follows what the player has played.
  const { days, error } = useDays("account", day, timeUps);

  const { cards, front } = useMemo(
    () =>
      days
        ? todayCards({
            [GAME.id]: days.offbeat.run && { over: days.offbeat.run.status === "over" },
            [SUBSTRINGS.id]: days.fragments && { over: days.fragments.status === "finished" },
            [LETTER_VALUES.id]: days.tilt && { over: (days.tilt.status === "won" || days.tilt.status === "lost") },
          })
        : { cards: [], front: 0 },
    [days],
  );
  // Offbeat's state holds the time to the reset for all three. Each read starts the timer again, even one that repeats the last
  // (0 right at midnight), so the next reset still fires.
  const untilReset = days && (days.offbeat.run ? days.offbeat.run.msToReset : days.offbeat.msToReset);
  useEffect(() => {
    if (!days) return;
    const timer = setTimeout(onDayOver, untilReset!);
    return () => clearTimeout(timer);
  }, [days, untilReset, onDayOver]);
  // Whether today's run of Offbeat is over, said once its state has loaded and each time that changes, so the feed can open (M08 8a).
  const over = days?.offbeat.run ? days.offbeat.run.status === "over" : null;
  useEffect(() => {
    if (over !== null) onOver(over);
  }, [over, onOver]);

  // The card in front holds the main button, whichever game the player has moved to.
  const shown = (inFront: number) => cards.map((card, i) =>
    card === GAME.id ? (
      <section key={card} id="offbeat" aria-label={GAME.name}>
        {/* A day with no puzzle in any game is this card alone (src/app/today-games.ts). */}
        {days!.offbeat.run ? <ClockTodayBanner run={days!.offbeat.run} main={i === inFront} /> : <NoPuzzleBanner msToReset={untilReset!} />}
      </section>
    ) : card === LETTER_VALUES.id ? (
      <section key={card} aria-label={LETTER_VALUES.name}>
        <TiltBanner run={days!.tilt!} msToReset={untilReset!} main={i === inFront} />
      </section>
    ) : (
      <section key={card} aria-label={SUBSTRINGS.name}>
        <FragmentsBanner run={days!.fragments!} msToReset={untilReset!} main={i === inFront} />
      </section>
    ),
  );
  if (error) return <p role="alert">{error}</p>;
  if (!days) return <BannerSkeleton />;
  return cards.length === 1 ? shown(0)[0] : <Carousel front={front} shown={shown} />;
}

// How long the strip goes without a scroll event before it counts as at rest: a glide sends one every frame (Claude's choice,
// 2026-12-25). The browser's own scrollend event is too new to rely on in Safari.
const AT_REST_MS = 100;

function Carousel({ front, shown }: { front: number; shown: (inFront: number) => ReactNode[] }) {
  const strip = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(front);
  const cards = shown(at);
  // The card an arrow is gliding to, so a second press on the way counts from there and not from the card passing by,
  // until the strip comes to rest, there or where a swipe took it instead.
  const goal = useRef<number | null>(null);
  const rest = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(rest.current), []);

  // Where a card's left edge scrolls to: the last can't reach the strip's start, so it ends at the strip's end.
  const target = useCallback((i: number) => {
    const el = strip.current!;
    return Math.min((el.children[i] as HTMLElement).offsetLeft, el.scrollWidth - el.clientWidth);
  }, []);
  // On opening, and each time the day is read again, the card in front is in place with no scrolling to it; the scroll
  // event then says where the strip is, as it does for a swipe.
  useLayoutEffect(() => {
    strip.current!.scrollTo({ left: target(front), behavior: "instant" });
  }, [front, target]);

  function nearest(): number {
    const left = strip.current!.scrollLeft;
    return cards.map((_, i) => Math.abs(target(i) - left)).reduce((best, gap, i, gaps) => (gap < gaps[best] ? i : best), 0);
  }
  function placed() {
    if (goal.current === null) setAt(nearest());
    restSoon();
  }
  function restSoon() {
    clearTimeout(rest.current);
    rest.current = setTimeout(() => {
      goal.current = null;
      setAt(nearest());
    }, AT_REST_MS);
  }
  const go = (i: number) => {
    const to = (i + cards.length) % cards.length;
    goal.current = to;
    setAt(to);
    strip.current!.scrollTo({ left: target(to) });
    restSoon();
  };

  return (
    <div role="group" aria-roledescription="carousel" aria-label="Today's games" className={styles.cards}>
      <button type="button" aria-label="Previous game" className={`${styles.arrow} ${styles.previous}`} onClick={() => go(at - 1)}>
        <Chevron d="M15 5l-7 7 7 7" />
      </button>
      <button type="button" aria-label="Next game" className={`${styles.arrow} ${styles.next}`} onClick={() => go(at + 1)}>
        <Chevron d="M9 5l7 7-7 7" />
      </button>
      <div ref={strip} className={styles.strip} onScroll={placed}>
        {cards.map((card, i) => (
          <div key={i} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${cards.length}`} className={styles.slide}>
            {card}
          </div>
        ))}
      </div>
    </div>
  );
}

function Chevron({ d }: { d: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}
