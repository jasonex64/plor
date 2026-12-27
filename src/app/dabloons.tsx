"use client";

// Dabloons in the app (docs/milestones/M34-dabloons.md): what the player has, and the pop-up that shows each payment by
// itself before its coins fly into the counter (the human, 2026-12-24: "It shouldn't just be like passively deposited into your
// account"). The shell holds both, as it is there exactly while a player is signed in (src/app/shell.tsx).
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { DABLOONS } from "@/config/tunables";
import type { Dabloons, Payment } from "@/dabloons/dabloons";
import type { MissionId } from "@/dabloons/missions";
import { api } from "@/lib/api-client";
import { GAMES } from "@/platform/game";
import { useFlagged } from "./body-flag";
import styles from "./dabloons.module.css";
import { GameIcon } from "./game-icons";
import { errorText } from "./messages";
import { MISSION_NAMES } from "./mission-names";
import { ordinal } from "./ordinal";
import { lessMotion } from "./shown";

// The paw coin, the human's pick of four (2026-12-24: "paw*"; docs/research/mocks/34a/). Drawn art keeps its own colours in
// every theme (DECISIONS.md, Styling): edge, face, light and shade.
const [EDGE, FACE, LIGHT, SHADE] = ["#5b3c06", "#f0b429", "#ffdc68", "#c98a12"];
export function Coin({ size }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="21" fill={FACE} stroke={EDGE} strokeWidth="3" />
      <path d="M8.5 31A17 17 0 0 0 39.5 31A17.6 17.6 0 0 1 8.5 31Z" fill={SHADE} />
      <path d="M10.5 18A15 15 0 0 1 24 8.5" fill="none" stroke={LIGHT} strokeWidth="3" strokeLinecap="round" />
      <g fill={EDGE}>
        <path d="M24 22.5C29 22.5 33 27 33 31C33 34.2 30.6 35 28.4 34.4C25.4 33.6 22.6 33.6 19.6 34.4C17.4 35 15 34.2 15 31C15 27 19 22.5 24 22.5Z" />
        <ellipse cx="13.6" cy="22.4" rx="2.7" ry="3.6" transform="rotate(-24 13.6 22.4)" />
        <ellipse cx="20" cy="16.6" rx="2.9" ry="4" />
        <ellipse cx="28" cy="16.6" rx="2.9" ry="4" />
        <ellipse cx="34.4" cy="22.4" rx="2.7" ry="3.6" transform="rotate(24 34.4 22.4)" />
      </g>
    </svg>
  );
}

const watchTab = (onChange: () => void) => {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
};
// A payment's kind of pop-up. A week's two board payments share one, and so do the missions paid for one week.
type Kind = "daily" | "all_games" | "weekly" | "missions";
const missionOf = ({ reason }: Payment) => (reason.startsWith("mission_") ? (reason.slice("mission_".length) as MissionId) : null);
const kindOf = (payment: Payment): Kind =>
  payment.reason === "daily" || payment.reason === "all_games" ? payment.reason : missionOf(payment) ? "missions" : "weekly";
const useTabInView = () => useSyncExternalStore(watchTab, () => document.visibilityState === "visible", () => false);

// Asks for what is due on opening, each time a game leaves the screen, and each time changes counts one more: a run that ended
// away from its page, a frame bought.
// total: what has landed, so a payment still to be shown isn't in it (never under 0, when one
// not shown yet is already spent); null until the first reply. payments: what to show now, one
// payment or a week's of one kind together, none while a game covers the shell or the tab is out of view, where the player would miss it.
export function useDabloons(changes: number) {
  const inPlay = useFlagged("game");
  const inView = useTabInView();
  const [read, setRead] = useState<Dabloons | null>(null);
  const [lastLanded, setLastLanded] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const asks = useRef(0);
  const failed = useCallback((err: unknown) => setError(errorText(err)), []);
  useEffect(() => {
    if (inPlay) return;
    const ask = ++asks.current;
    api<Dabloons>("/api/dabloons", { method: "POST" }).then((dabloons) => {
      // A slower reply to an earlier ask is older than what is shown.
      if (ask !== asks.current) return;
      setRead(dabloons);
      setError(null);
    }, failed);
  }, [inPlay, changes, failed]);
  const waiting = read?.unseen.filter((payment) => payment.id > lastLanded) ?? [];
  // A day has one daily payment and one for every game, so only a week's payments ever show together.
  const other = waiting.findIndex((payment) => kindOf(payment) !== kindOf(waiting[0]) || payment.day !== waiting[0].day);
  const shown = other === -1 ? waiting : waiting.slice(0, other);
  return {
    total: read && Math.max(0, read.balance - waiting.reduce((sum, payment) => sum + payment.amount, 0)),
    payments: inPlay || !inView ? [] : shown,
    landed: setLastLanded,
    error,
    failed,
  };
}

// The status region is always on the page, empty, so a screen reader hears what appears in it (WCAG 2.2, 4.1.3).
export function DabloonPopup({ payments, onLanded, onError }: { payments: Payment[]; onLanded: (id: number) => void; onError: (err: unknown) => void }) {
  return (
    <div role="status" className={styles.place}>
      {payments.length > 0 && <Shown key={payments[0].id} payments={payments} onLanded={onLanded} onError={onError} />}
    </div>
  );
}

// How long each pop-up stays, how many coins fly from it, and their flight (docs/milestones/M34-dabloons.md, Numbers).
const STAY_MS: Record<Kind, number> = { daily: 2400, all_games: 2000, weekly: 4000, missions: 4000 };
const COINS: Record<Kind, number> = { daily: 6, all_games: 4, weekly: 10, missions: 10 }; // docs/milestones/M34-dabloons.md, Numbers
const FLIGHT_MS = 620; // docs/milestones/M34-dabloons.md, Numbers
const APART_MS = 45; // docs/milestones/M34-dabloons.md, Numbers

// A weekly payment in words: its place, or for a place past the ones that pay more, only that they played.
function weeklyText({ reason, amount }: Payment): string {
  const i = DABLOONS.weekly.findIndex((weekly) => weekly === amount);
  return `${i === DABLOONS.weekly.length - 1 ? "Played" : ordinal(i + 1)} ${reason === "weekly_friends" ? "with friends" : "in a group"}`;
}

// A payment's line in a pop-up that holds a week's.
const lineOf = (payment: Payment) => {
  const mission = missionOf(payment);
  return mission ? MISSION_NAMES[mission] : weeklyText(payment);
};

function Shown({ payments, onLanded, onError }: { payments: Payment[]; onLanded: (id: number) => void; onError: (err: unknown) => void }) {
  const kind = kindOf(payments[0]);
  const { id } = payments[payments.length - 1];
  const amount = payments.reduce((sum, payment) => sum + payment.amount, 0);
  const [leaving, setLeaving] = useState(false);
  const coin = useRef<HTMLSpanElement>(null);
  const air = useRef<HTMLDivElement>(null);
  // Seen once it has had its time or a tap: one cut short, by a game, a closed page or another tab, shows again.
  useEffect(() => {
    if (leaving) api("/api/dabloons/seen", { method: "POST", body: { payment: id } }).catch(onError);
  }, [leaving, id, onError]);
  useEffect(() => {
    if (leaving) return;
    const timer = setTimeout(() => setLeaving(true), STAY_MS[kind]);
    return () => clearTimeout(timer);
  }, [leaving, kind]);
  useEffect(() => {
    if (!leaving) return;
    // The counter that shows: the phone's or the sidebar's.
    const purse = [...document.querySelectorAll<HTMLElement>("[data-purse]")].find((p) => p.checkVisibility());
    if (!purse || lessMotion()) return onLanded(id);
    let gone = false;
    void Promise.all(fly([...air.current!.children], coin.current!, purse.querySelector("svg")!)).then(() => {
      if (!gone) onLanded(id);
    });
    return () => {
      gone = true;
    };
  }, [leaving, id, onLanded]);
  const step = DABLOONS.daily.findIndex((daily) => daily === amount);
  const why =
    kind === "daily"
      ? `day ${step + 1}${step + 1 === DABLOONS.daily.length ? " or more" : ""} in a row`
      : kind === "all_games"
        ? "every game done"
        : kind === "missions"
          ? `${payments.length === 1 ? "live mission" : "live missions"} done, ${payments.map(lineOf).join(" and ")}`
          : `${payments.map(weeklyText).join(" and ").toLowerCase()} last week`;
  return (
    <>
      {/* A tap only sends it on sooner, so it is no control. */}
      <div className={leaving ? `${styles.popup} ${styles.leaving}` : styles.popup} onClick={() => setLeaving(true)}>
        <span className="sr-only">
          You got {amount} dabloons: {why}.
        </span>
        <span ref={coin} className={styles.coin}>
          <Coin />
        </span>
        <span aria-hidden="true" className={styles.sum}>
          +{amount}
        </span>
        {kind === "daily" && (
          <span aria-hidden="true" className={styles.steps}>
            {DABLOONS.daily.map((daily, i) => (
              <span key={daily} className={i === step ? styles.now : i < step ? styles.got : undefined}>
                {daily}
              </span>
            ))}
          </span>
        )}
        {kind === "all_games" && (
          <span className={styles.games}>
            {GAMES.map((game) => (
              <GameIcon key={game.id} game={game.id} />
            ))}
          </span>
        )}
        {(kind === "weekly" || kind === "missions") && (
          <span aria-hidden="true" className={styles.places}>
            {payments.map((payment) => (
              <span key={payment.id}>
                {lineOf(payment)} <b>+{payment.amount}</b>
              </span>
            ))}
          </span>
        )}
      </div>
      <div ref={air} aria-hidden="true">
        {leaving &&
          !lessMotion() &&
          Array.from({ length: COINS[kind] }, (_, i) => (
            <span key={i} data-coin-in-air className={styles.flying}>
              <Coin />
            </span>
          ))}
      </div>
    </>
  );
}

// The coins burst from the pop-up's coin in a ring, then each flies to the counter's (docs/research/mocks/34a/index.html, fly).
function fly(coins: Element[], from: Element, to: Element): Promise<Animation>[] {
  const middle = (el: Element) => {
    const box = el.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  };
  const [start, end] = [middle(from), middle(to)];
  return coins.map((coin, i) => {
    const turn = (i / coins.length) * Math.PI * 2;
    // The ring is 58 by 46 px, reached 35% of the way; sizes and easings are the mock's (docs/research/mocks/34a/index.html).
    const ring = { x: start.x + Math.cos(turn) * 58, y: start.y + Math.sin(turn) * 46 };
    const at = (p: { x: number; y: number }, scale: number) => `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) scale(${scale})`;
    return coin.animate(
      // docs/research/mocks/34a/index.html, fly
      [{ transform: at(start, 1.4) }, { transform: at(ring, 1.2), offset: 0.35, easing: "cubic-bezier(0.5, 0, 0.8, 0.5)" }, { transform: at(end, 0.9) }],
      { duration: FLIGHT_MS, delay: i * APART_MS, fill: "both", easing: "ease-out" },
    ).finished;
  });
}
