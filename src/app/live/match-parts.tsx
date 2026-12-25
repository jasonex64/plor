"use client";

// The match's small pieces, each as the fourth mock draws it (docs/research/mocks/33a/favorites-scribble.html, chip,
// rankChip, tick, answer and fitText, startTimer, objCard, crownMark; docs/milestones/M33-33c-match.md, 33c-2), and the
// few hooks its screens share.
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from "react";
import { HATED, type Rank } from "@/live/favorites/rules";
import type { MatchPlayer } from "@/live/favorites/state";
import type { LiveDrawings } from "@/live/state";
import { CROWN, Icon, ObjPic, Outline, Portrait } from "./crayon";
import { INK, SHEET, type ObjName } from "./crayon-lines";
import { beatAt, clockText, leftAt, minus } from "./match-play";
import styles from "./live.module.css";

// Class names by their names in live.module.css, skipping what is false.
export const c = (...names: (string | false | null | undefined)[]): string =>
  names
    .filter((n): n is string => Boolean(n))
    .map((n) => styles[n])
    .join(" ");

// Who is at the table, for every piece that shows a player: the match's players by ID, the viewer, and the drawings.
export type Table = { me: number; players: MatchPlayer[]; drawings: LiveDrawings };
const TableContext = createContext<Table | null>(null);
export const TableProvider = TableContext.Provider;
export function useTable() {
  const table = useContext(TableContext);
  if (!table) throw new Error("no table: a match piece outside its match");
  const find = (id: number) => table.players.find((p) => p.id === id);
  return {
    ...table,
    colourOf: (id: number) => find(id)?.colour ?? null,
    nameOf: (id: number) => find(id)?.name ?? "",
    // As a seat or a tag names them: the viewer is "You".
    seatName: (id: number) => (id === table.me ? "You" : (find(id)?.name ?? "")),
  };
}

// A player's portrait at the table; a small one on a card is drawn once (still).
export function Face({ id, still = false }: { id: number; still?: boolean }) {
  const { colourOf, drawings } = useTable();
  return <Portrait player={id} colour={colourOf(id)} drawing={drawings[id]?.drawing} still={still} />;
}

// A number or a mark: ink on paper white in a circle, or paper white on an ink ticket
// (docs/research/mocks/33a/favorites-scribble.html, chip).
export function Chip({ children, className = "", dark = false, label }: { children?: ReactNode; className?: string; dark?: boolean; label?: string }) {
  return (
    <span className={`${c("chip", "rough", dark && "dark")} ${className}`} role={label ? "img" : undefined} aria-label={label}>
      {dark ? <Outline fill={INK} sw={2} r={5} still /> : <Outline shape="circle" fill={SHEET} sw={2.6} still /> /* docs/research/mocks/33a/favorites-scribble.html, chip */}
      {children}
    </span>
  );
}

// A rank: its number, or the hated card's own mark (docs/research/mocks/33a/favorites-scribble.html, rankChip).
export function RankChip({ rank, className = "", hash = false }: { rank: Rank; className?: string; hash?: boolean }) {
  if (rank !== HATED) {
    return (
      <Chip className={className}>
        <span>
          {hash && <small>#</small>}
          {rank}
        </span>
      </Chip>
    );
  }
  return (
    <span className={`${c("chip", "rough", "dark")} ${className}`}>
      <Outline shape="circle" fill={INK} sw={2} still /* docs/research/mocks/33a/favorites-scribble.html, rankChip */ />
      <Icon name="hate" />
      <span className={styles.vh}>hated</span>
    </span>
  );
}

export const rankWord = (rank: Rank): string => (rank === HATED ? "hated" : `number ${rank}`);

// Done with this step (docs/research/mocks/33a/favorites-scribble.html, tick).
export function Tick() {
  return (
    <span className={c("chip", "rough", "dark", "tick")}>
      <Outline shape="circle" fill={INK} sw={2} still /* docs/research/mocks/33a/favorites-scribble.html, tick */ />
      <Icon name="check" />
      <span className={styles.vh}>ready</span>
    </span>
  );
}

// The winner's one mark, on the picture of the player who takes the points
// (docs/research/mocks/33a/favorites-scribble.html, crownMark).
export function Crown() {
  return (
    <span className={styles.wincrown}>
      <svg viewBox="2 4 20 16" aria-hidden="true" /* docs/research/mocks/33a/favorites-scribble.html, crownMark */>
        <path d={CROWN} />
      </svg>
      <span className={styles.vh}>takes it</span>
    </span>
  );
}

// What a trick gave or took: plus is a round chip, minus an ink ticket
// (docs/research/mocks/33a/favorites-scribble.html, deltaChip).
export function Delta({ d, className = "" }: { d: number; className?: string }) {
  return (
    <Chip dark={d < 0} className={`${c("delta", d < 0 && "minus")} ${className}`} label={`${d > 0 ? "plus" : "minus"} ${Math.abs(d)}`}>
      {d > 0 ? `+${d}` : minus(d)}
    </Chip>
  );
}

// The smallest an answer is ever written. Not the mock's 9: docs/milestones/M33-favorites-live-game.md, Evidence, names
// answers "down to 9 px" as the fourth mock's weakest spot; 11 is the size of a card's category
// (docs/research/mocks/33a/favorites-scribble.html, layoutSpots: cfs 11).
const SMALLEST = 11;

// An answer as it is written on a card: never cut. The writing shrinks until all of it fits the room the card leaves it,
// again whenever that room changes (docs/research/mocks/33a/favorites-scribble.html, fitText). At the smallest size a
// word too long for the line may break (live.module.css, .cAns), which the mock never let it, and so went smaller.
// Before that, on a short card, it takes its category's line too (live.module.css, .strip).
// fit: anything that changes the room without changing the box's size.
export function Answer({ text, fit }: { text: string; fit?: string | number }) {
  const box = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = box.current!;
    const shrink = () => {
      const words = el.firstElementChild as HTMLElement;
      if (!el.clientHeight) return;
      const over = () => words.scrollWidth > words.clientWidth + 0.5 || words.offsetHeight > el.clientHeight + 0.5;
      const tooBig = () => {
        el.style.fontSize = "";
        let px = parseFloat(getComputedStyle(el).fontSize);
        while (px > SMALLEST && over()) el.style.fontSize = `${(px = Math.max(SMALLEST, px - 1))}px`;
        return over();
      };
      delete el.dataset.broke;
      delete el.dataset.alone;
      if (!tooBig()) return;
      el.dataset.alone = "";
      if (tooBig()) el.dataset.broke = "";
    };
    shrink();
    const observer = new ResizeObserver(shrink);
    observer.observe(el);
    // The crayon fonts load after the first paint (src/app/live/crayon.tsx), and are narrower than the fallback.
    let live = true;
    void document.fonts.ready.then(() => live && shrink());
    return () => {
      live = false;
      observer.disconnect();
    };
  }, [text, fit]);
  return (
    <span ref={box} className={styles.cAns}>
      <span>{text}</span>
    </span>
  );
}

// The time now, for a clock that is running: it starts at `from` and is read ten times a second
// (docs/research/mocks/33a/favorites-scribble.html, startTimer: every 100 ms).
function useNow(running: boolean, from: number): number {
  const [now, setNow] = useState(from);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setNow(performance.now()), 100);
    return () => clearInterval(id);
  }, [running]);
  return Math.max(now, from);
}

// A countdown: a clock, a pencil bar that shortens, and the seconds (docs/research/mocks/33a/favorites-scribble.html,
// startTimer). left: what the server said was left when its reply arrived, at `arrived`; total: the step's whole clock.
// off: a step nobody acts in, whose clock stands dimmed.
export function Timer({ left, arrived, total, off }: { left: number; arrived: number; total: number; off: boolean }) {
  const now = useNow(!off, arrived);
  const ms = off ? 0 : leftAt(left, arrived, now);
  // docs/research/mocks/33a/favorites-scribble.html, startTimer: the number ticks through the last 5 seconds.
  const low = !off && ms > 0 && ms <= 5000;
  return (
    <div className={c("timer", low && "low", off && "off")} role="timer" aria-label="Time left">
      <Icon name="clock" />
      <div className={c("tbar", "rough")}>
        <Outline r={6} sw={2} /* docs/research/mocks/33a/favorites-scribble.html, startTimer */ />
        <i style={{ transform: `scaleX(${total ? Math.min(1, ms / total) : 0})` }} />
      </div>
      <b className={styles.rough}>
        <Outline fill={SHEET} sw={2.6} r={9} still /* docs/research/mocks/33a/favorites-scribble.html, startTimer */ />
        <span>{off ? "" : clockText(ms, total)}</span>
      </b>
    </div>
  );
}

// How far into a watched step the page is now, read again at each of its marks, so a reveal moves on its beats and a page
// that arrives in the middle of one is at the beat the others are at. elapsed: how far in the step was when the server's
// reply arrived, at `arrived`. Replies take longer or shorter on the way, so one can say less than the page has shown
// already: within a step it never goes back.
export function useElapsed(step: number, marks: number[], elapsed: number, arrived: number): number {
  const [at, setAt] = useState({ step, elapsed });
  // React's "adjusting state when a prop changes"
  // (https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes).
  if (at.step !== step || at.elapsed < elapsed) setAt({ step, elapsed });
  const key = marks.join();
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const wait = () => {
      const { wait: ms } = beatAt(marks, elapsed + (performance.now() - arrived));
      // A few milliseconds past the mark, so the reading that follows has passed it.
      if (ms !== null) timer = setTimeout(wake, ms + 4); // docs/milestones/M33-33c-match.md, Numbers: the page's own timers
    };
    const wake = () => {
      const now = elapsed + (performance.now() - arrived);
      setAt((was) => (was.step === step && was.elapsed < now ? { step, elapsed: now } : was));
      wait();
    };
    wait();
    return () => clearTimeout(timer);
    // marks is in the key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, key, elapsed, arrived]);
  return at.step === step ? Math.max(at.elapsed, elapsed) : elapsed;
}

// An element's width and height, kept as it changes size.
export function useSize(ref: RefObject<HTMLElement | null>): { w: number; h: number } {
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current!;
    const measure = () => setSize((was) => (was.w === el.clientWidth && was.h === el.clientHeight ? was : { w: el.clientWidth, h: el.clientHeight }));
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    measure();
    return () => observer.disconnect();
  }, [ref]);
  return size;
}

// Whether a media query holds, kept as it changes; false on the server.
export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (changed) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", changed);
      return () => media.removeEventListener("change", changed);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
export const useReducedMotion = () => useMedia("(prefers-reduced-motion: reduce)");

// A score on a seat: when it changes it counts up or down to its new number, one at a time, and bumps as it gets there
// (docs/research/mocks/33a/favorites-scribble.html, countScore); without motion it is simply the new number.
export function Score({ value, className = "" }: { value: number; className?: string }) {
  const still = useReducedMotion();
  const [shown, setShown] = useState(value);
  const [bump, setBump] = useState(false);
  useEffect(() => {
    if (shown === value) return;
    // docs/research/mocks/33a/favorites-scribble.html, countScore: a step every 160 ms.
    const timer = setTimeout(() => {
      const next = still ? value : shown + Math.sign(value - shown);
      setShown(next);
      setBump(next === value);
    }, still ? 0 : 160);
    return () => clearTimeout(timer);
  }, [shown, value, still]);
  return (
    <Chip className={`${c("score", bump && "bump")} ${className}`} label={`score ${value}`}>
      {minus(shown)}
    </Chip>
  );
}

// What each way of playing a trick is called, and its one line (docs/research/mocks/33a/favorites-scribble.html, KINDS).
export const KINDS: Record<ObjName, { tag: string; sub: string }> = {
  best: { tag: "Best rank wins", sub: "A hated card beats a #1." },
  middle: { tag: "Middle", sub: "Closest to #3 wins." },
  worst: { tag: "Worst", sub: "Lowest rank wins. Hated is best." },
  odd: { tag: "Odd one out", sub: "Best rank nobody else played." },
  pairs: { tag: "Pairs", sub: "Play 2. Score if they match." },
  stack: { tag: "The Stack", sub: "Most liked to least. One slip and it falls." },
};

// An objective's card: its picture, name and line (docs/research/mocks/33a/favorites-scribble.html, objCard). With
// onPick it is a button.
export function ObjCard({ kind, look, kick, land = false, onPick }: { kind: ObjName; look?: "big" | "mini"; kick?: string; land?: boolean; onPick?: () => void }) {
  const inside = (
    <>
      <Outline fill={SHEET} sw={3.6} r={16} still /* docs/research/mocks/33a/favorites-scribble.html, objCard */ />
      {kick && <span className={styles.kick}>{kick}</span>}
      <ObjPic name={kind} />
      <span className={styles.oname}>{KINDS[kind].tag}</span>
      <span className={styles.oline}>{KINDS[kind].sub}</span>
    </>
  );
  const className = c("ocard", "rough", "sway", look, land && "land", look === "mini" && "nextup");
  return onPick ? (
    <button type="button" className={className} onClick={onPick}>
      {inside}
    </button>
  ) : (
    <div className={className}>{inside}</div>
  );
}
