"use client";

// Today's game cards (docs/milestones/M16-16f-the-shared-pieces.md, 16f-2; the human's answers 5, 7, 16, 25, 40 and 42).
// One card at a time in the middle, the ones before and after it peeking in at the sides, with a big Previous and Next arrow
// on it and no words round it (the human, 2026-12-25: "we should just have one screen and then have like arrows that like do a
// carousel"; "should just be the card, and the arrow should be large and somewhere on the on the card itself"; 2026-12-26: "a
// real carousel in that u can see the next and previous options"). The cards go round without end: Next always moves on to the
// right and Previous to the left, past the last card too (2026-12-26: "once u get to the end on tilt, and u click right, it goes
// left to fragments?"). A swipe and a press on a card at the side move them as well. A day with an approved day in only one game
// shows that card alone (src/app/today-games.ts), and of two cards the other one peeks at one side only. The row follows the
// WAI-ARIA APG Carousel pattern as How to play's steps do (src/app/how-to-play.tsx): a carousel group, each card a slide named
// "N of 3".
// The signed-out front page reads the same three states, a guest's, and draws them as its own tiles (src/app/front-page.tsx,
// M27 27b).
import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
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

// How far a finger carries the cards, of a card's width, before letting go moves to the next one (Claude's choice, docs/DESIGN.md, "Today's games").
const SWIPE = 0.15;

// The cards stand on a ring: `at` counts the presses on from the day's first card, either way and without end, and a card's
// place is what is left of it after whole rounds, so the ring never has to run back (today-cards.module.css, --at).
function Carousel({ front, shown }: { front: number; shown: (inFront: number) => ReactNode[] }) {
  const strip = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(front);
  const count = shown(front).length;
  // The day read again with another card to play, or with more or fewer cards: the one to play comes to the front, by the
  // nearer way.
  const [opened, setOpened] = useState({ front, count });
  const card = (i: number) => ((i % count) + count) % count;
  if (opened.front !== front || opened.count !== count) {
    setOpened({ front, count });
    const on = card(front - at);
    setAt(at + (on > count / 2 ? on - count : on));
  }
  const inFront = card(at);
  const cards = shown(inFront);

  // A finger on the cards: where it came down, where the ring stood then, and where it has carried the ring to. The browser
  // keeps an up and down move for itself, as a scroll of the page (touch-action), and says so with pointercancel.
  const touch = useRef<{ id: number; x: number; from: number } | null>(null);
  const [held, setHeld] = useState<number | null>(null);
  const carried = (event: PointerEvent) => (touch.current!.x - event.clientX) / strip.current!.children[0].clientWidth;
  const letGo = (to: number) => {
    touch.current = null;
    setHeld(null);
    setAt(to);
  };

  return (
    <div role="group" aria-roledescription="carousel" aria-label="Today's games" className={styles.cards}>
      <button type="button" aria-label="Previous game" className={`${styles.arrow} ${styles.previous}`} onClick={() => setAt(at - 1)}>
        <Chevron d="M15 5l-7 7 7 7" />
      </button>
      <button type="button" aria-label="Next game" className={`${styles.arrow} ${styles.next}`} onClick={() => setAt(at + 1)}>
        <Chevron d="M9 5l7 7-7 7" />
      </button>
      <div
        ref={strip}
        className={styles.strip}
        style={{ "--at": held ?? at, "--count": count } as CSSProperties}
        data-held={held !== null || undefined}
        // A card at the side is inert, so a press on it is the strip's: it brings that card to the front.
        onClick={(event) => {
          if (event.target !== strip.current) return;
          const row = strip.current!.getBoundingClientRect();
          setAt(event.clientX < row.left + row.width / 2 ? at - 1 : at + 1);
        }}
        onPointerDown={(event) => {
          if (event.pointerType === "mouse" || !event.isPrimary) return;
          touch.current = { id: event.pointerId, x: event.clientX, from: Number(getComputedStyle(strip.current!).getPropertyValue("--at")) };
        }}
        onPointerMove={(event) => {
          if (touch.current?.id === event.pointerId) setHeld(touch.current.from + carried(event));
        }}
        onPointerUp={(event) => {
          if (touch.current?.id !== event.pointerId) return;
          const by = carried(event);
          letGo(Math.abs(by) < SWIPE ? at : at + Math.sign(by));
        }}
        onPointerCancel={(event) => {
          if (touch.current?.id === event.pointerId) letGo(at);
        }}
      >
        {cards.map((content, i) => (
          <div
            key={i}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}`}
            inert={i !== inFront}
            className={styles.slide}
            style={{ "--card": i } as CSSProperties}
          >
            {content}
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
