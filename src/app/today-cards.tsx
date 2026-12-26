"use client";

// Today's game cards (docs/milestones/M16-16f-the-shared-pieces.md, 16f-2; the human's answers 5, 7, 16, 25, 40 and 42).
// On phones one card is in front, 82% of the row, with a strip of the next, under a row "Today's games" with Previous and
// Next and "1 of 2"; once the cards' own row is 560px wide (M20 answer 78) they sit side by side, two to a row, with no arrows (the human, 2026-11-14:
// "Side by side only with room": beside the sidebar a tablet's row is too narrow for two names). A day with an approved day in only one game shows
// that card alone (src/app/today-games.ts). The row follows the WAI-ARIA APG Carousel pattern as How to play's steps do
// (src/app/how-to-play.tsx): a carousel group, each card a slide named "N of 2", the arrows' state in aria-disabled.
// The cards scroll (CSS scroll-snap), so a swipe moves them too; the place and the arrows read the scroll position.
// The signed-out front page reads the same three states, a guest's, and draws them as its own tiles (src/app/front-page.tsx,
// M27 27b).
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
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
            [LETTER_VALUES.id]: days.tilt && { over: days.tilt.status === "won" },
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

  const shown = cards.map((card, i) =>
    card === GAME.id ? (
      <section key={card} id="offbeat" aria-label={GAME.name}>
        {/* A day with no puzzle in any game is this card alone (src/app/today-games.ts). */}
        {days!.offbeat.run ? <ClockTodayBanner run={days!.offbeat.run} main={i === front} /> : <NoPuzzleBanner msToReset={untilReset!} />}
      </section>
    ) : card === LETTER_VALUES.id ? (
      <section key={card} aria-label={LETTER_VALUES.name}>
        <TiltBanner run={days!.tilt!} msToReset={untilReset!} main={i === front} />
      </section>
    ) : (
      <section key={card} aria-label={SUBSTRINGS.name}>
        <FragmentsBanner run={days!.fragments!} msToReset={untilReset!} main={i === front} />
      </section>
    ),
  );
  if (error) return <p role="alert">{error}</p>;
  if (!days) return <BannerSkeleton />;
  return shown.length === 1 ? shown[0] : <Carousel front={front}>{shown}</Carousel>;
}

function Carousel({ front, children }: { front: number; children: ReactNode[] }) {
  // Wide: the row itself, not the window, has room for two cards.
  const [wide, setWide] = useState(false);
  const row = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = row.current!;
    const observer = new ResizeObserver(() => setWide(el.clientWidth >= 560)); // docs/milestones/M20-design-rules-and-clean-up.md, 20n-2 (answer 78), in place of M16 16f's 768px
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const label = useId();
  const strip = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(front);

  // Where a card's left edge scrolls to: the last can't reach the strip's start, so it ends at the strip's end.
  const target = useCallback((i: number) => {
    const el = strip.current!;
    return Math.min((el.children[i] as HTMLElement).offsetLeft, el.scrollWidth - el.clientWidth);
  }, []);
  // On opening, and each time the day is read again, the card in front is in place with no scrolling to it; the scroll
  // event then says where the strip is, as it does for a swipe.
  useLayoutEffect(() => {
    if (!wide) strip.current!.scrollTo({ left: target(front), behavior: "instant" });
  }, [front, wide, target]);

  function placed() {
    const left = strip.current!.scrollLeft;
    setAt(children.map((_, i) => Math.abs(target(i) - left)).reduce((best, gap, i, gaps) => (gap < gaps[best] ? i : best), 0));
  }
  const go = (i: number) => {
    if (i >= 0 && i < children.length) strip.current!.scrollTo({ left: target(i) });
  };

  return (
    <div ref={row} role={wide ? undefined : "group"} aria-roledescription={wide ? undefined : "carousel"} aria-labelledby={wide ? undefined : label} className={wide ? `${styles.cards} ${styles.wide}` : styles.cards}>
      {!wide && (
        <div className={styles.top}>
          <p id={label} className={styles.label}>
            Today&apos;s games
          </p>
          <div className={styles.nav}>
            {/* Unavailable at an end, and still in its place, so the row doesn't shift (as How to play's Previous). */}
            <button type="button" aria-label="Previous game" aria-disabled={at === 0} onClick={() => go(at - 1)}>
              ‹
            </button>
            <span className={styles.place} aria-hidden="true">
              {at + 1} of {children.length}
            </span>
            <button type="button" aria-label="Next game" aria-disabled={at === children.length - 1} onClick={() => go(at + 1)}>
              ›
            </button>
          </div>
        </div>
      )}
      <div ref={strip} className={styles.strip} onScroll={placed}>
        {children.map((card, i) => (
          <div key={i} role={wide ? undefined : "group"} aria-roledescription={wide ? undefined : "slide"} aria-label={wide ? undefined : `${i + 1} of ${children.length}`} className={styles.slide}>
            {card}
          </div>
        ))}
      </div>
    </div>
  );
}
