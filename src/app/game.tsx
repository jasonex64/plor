"use client";

// The game's run, as a day on a clock plays it (docs/milestones/M14-14a-2b-game-screen.md; M23): on its game screen, GAME.path,
// the day's state is loaded here and the clock game's screens take it from there (src/app/clock-game.tsx). On Today, Offbeat's
// banner links in (src/app/today-offbeat.tsx).
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { ClockState } from "@/game/clock-state";
import { api } from "@/lib/api-client";
import { BACK } from "./slide";
import { errorText } from "./messages";
import kit from "./kit.module.css";
import { BannerSkeleton, NoPuzzleBanner } from "./banner";
import { CLOCK_STEPS } from "./how-to-play";
import { PlayFrame } from "./play-frame";
import { Line, Skeleton } from "./skeleton";
import { expectingPlay, spendToPlay } from "./to-play";
import { runRoutes, type RunFamily } from "./run-routes";
import { ClockGame } from "./clock-game";

// run is null on a day with no puzzle, with the time to the reset (M12 12f, F2).
type RunResponse = { run: ClockState } | { run: null; msToReset: number };
type NoPuzzle = { msToReset: number };

// What a page showing the day's run hears. onOver: whether today's run is over, once the run's state has loaded and
// each time that changes after, so the comments can open (M08 8a). Nothing is reported before the state loads, so a
// run already over reports true first, never false then true (docs/milestones/M14-14a-2c-review-fixes.md). So across
// the reset, or on a day with no puzzle, a page's last value stays the day before's until the new state loads: the
// pages read it only to open the comments, which load again on the new day (14b-2c-1, item 21). onDayOver: the reset,
// midnight Pacific, so the page can move to the new day
// (docs/milestones/M11-home-screen.md, H6); inPlay says a question or a reveal is in play then, so the game is left
// alone: a run started before midnight is played to its end after it (M04 G13; DECISIONS.md, Game 1: Timer).
type DayHooks = { onOver: (over: boolean) => void; onDayOver: (inPlay: boolean) => void };

// The day's run as the server last gave it, on the game screen.
function useRun({ onOver, onDayOver }: DayHooks, family: RunFamily) {
  const [clock, setClock] = useState<ClockState | null>(null);
  const [noPuzzle, setNoPuzzle] = useState<NoPuzzle | null>(null);
  const [error, setError] = useState<string | null>(null);
  const over = clock?.status === "over";
  const loaded = clock !== null;
  useEffect(() => {
    if (loaded) onOver(over);
  }, [onOver, loaded, over]);

  // Stable, so the run loads once each time the page shows, not on every render.
  const load = useCallback(() => {
    api<RunResponse>(runRoutes(family).state, { method: "GET" }).then(
      (r) => (r.run ? setClock(r.run) : setNoPuzzle({ msToReset: r.msToReset })),
      (err) => setError(errorText(err)),
    );
  }, [family]);
  useEffect(load, [load]);
  // Each state carries the time to the reset as the server measured it, so the timer starts again from each one, with
  // whether that state is in play.
  useEffect(() => {
    const msToReset = clock?.msToReset ?? noPuzzle?.msToReset;
    if (msToReset === undefined) return;
    const timer = setTimeout(() => onDayOver(clock?.status === "in_progress"), msToReset);
    return () => clearTimeout(timer);
  }, [clock, noPuzzle, onDayOver]);
  return { clock, setClock, noPuzzle, error };
}

// The run on the game screen. onStarted: Start began today's run, which counts in the streak at once (src/game/streak.ts), so
// the shell's rank can follow (docs/milestones/M14-14b-2a-streak-ranks.md). family: which routes it plays
// (src/app/run-routes.ts); a guest has no streak, so no onStarted. botCheck: runs the bot check when a guest presses Start and
// gives the token the start sends. onPlaying: whether the play frame is up, when the screen shows only the game (docs/milestones/
// M14-14b-6-feel-and-polish.md, 14b-6c; answers 22 and 23), said once the day is known (docs/milestones/
// M14-14b-19-controls-layout-and-state.md, answer 3). Its state stays here, in useRun, so the one reset timer and the one report
// of the run's end read the run as it is now.
export function Game({
  family,
  botCheck,
  onStarted,
  onPlaying,
  ...hooks
}: DayHooks & { family: RunFamily; botCheck?: () => Promise<string>; onStarted?: () => void; onPlaying: (playing: boolean) => void }) {
  const { clock, setClock, noPuzzle, error } = useRun(hooks, family);
  if (clock) return <ClockGame family={family} botCheck={botCheck} run={clock} setRun={setClock} onStarted={onStarted} onPlaying={onPlaying} />;
  return <Waiting noPuzzle={noPuzzle} error={error} onPlaying={onPlaying} />;
}

// The game screen before the run's state is known, and when there is none to show: no puzzle today, or the state failed to load.
function Waiting({ noPuzzle, error, onPlaying }: { noPuzzle: NoPuzzle | null; error: string | null; onPlaying: (playing: boolean) => void }) {
  const router = useRouter();
  const known = noPuzzle !== null || error !== null;
  useEffect(() => {
    if (known) onPlaying(false);
  }, [onPlaying, known]);
  // Read once, at mount (an initializer, so the development server's second render reads it too), and spent after
  // (src/app/to-play.ts).
  const [expectPlay] = useState(expectingPlay);
  useEffect(spendToPlay, []);
  if (noPuzzle) return <NoPuzzleBanner msToReset={noPuzzle.msToReset} />;
  if (error) return <p role="alert">{error}</p>;
  // The frame is up while the state loads on the way into a run, so the page doesn't show its cards for a moment first.
  return expectPlay ? (
    <PlayFrame steps={CLOCK_STEPS} out="Back to Today" onLeave={() => router.push("/", { transitionTypes: BACK })}>
      <QuestionSkeleton />
    </PlayFrame>
  ) : (
    <BannerSkeleton />
  );
}

// A question card before the run in play loads: its soft card, a line for its chips and one for its prompt.
function QuestionSkeleton() {
  return (
    <Skeleton label="Loading your question">
      <div className={`${kit.card} ${kit.soft}`}>
        <Line />
        <Line />
      </div>
    </Skeleton>
  );
}
