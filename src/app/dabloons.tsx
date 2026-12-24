"use client";

// Dabloons in the app (docs/milestones/M34-dabloons.md, 34b): what the player has, and the pop-up that shows each payment by
// itself before its coins fly into the counter (the human, 2026-12-24: "It shouldn't just be like passively deposited into your
// account"). The shell holds both, as it is there exactly while a player is signed in (src/app/shell.tsx).
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { DABLOONS } from "@/config/tunables";
import type { Dabloons, Payment } from "@/dabloons/dabloons";
import { api } from "@/lib/api-client";
import { GAMES } from "@/platform/game";
import { useFlagged } from "./body-flag";
import styles from "./dabloons.module.css";
import { GameIcon } from "./game-icons";
import { errorText } from "./messages";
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
const useTabInView = () => useSyncExternalStore(watchTab, () => document.visibilityState === "visible", () => false);

// Asks for what is due on opening, each time a game leaves the screen, and when a run ends away from its page (timeUps).
// total: what has landed, so a payment still to be shown isn't in it; null until the first reply. payment: the one to show now,
// none while a game covers the shell or the tab is out of view, where the player would miss it.
export function useDabloons(timeUps: number) {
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
  }, [inPlay, timeUps, failed]);
  const waiting = read?.unseen.filter((payment) => payment.id > lastLanded) ?? [];
  return {
    total: read && read.balance - waiting.reduce((sum, payment) => sum + payment.amount, 0),
    payment: inPlay || !inView ? null : (waiting[0] ?? null),
    landed: setLastLanded,
    error,
    failed,
  };
}

// The status region is always on the page, empty, so a screen reader hears what appears in it (WCAG 2.2, 4.1.3).
export function DabloonPopup({ payment, onLanded, onError }: { payment: Payment | null; onLanded: (id: number) => void; onError: (err: unknown) => void }) {
  return (
    <div role="status" className={styles.place}>
      {payment && <Shown key={payment.id} payment={payment} onLanded={onLanded} onError={onError} />}
    </div>
  );
}

// How long each pop-up stays, how many coins fly from it, and their flight (docs/milestones/M34-dabloons.md, Numbers).
const STAY_MS = { daily: 2400, all_games: 2000 };
const COINS = { daily: 6, all_games: 4 }; // docs/milestones/M34-dabloons.md, Numbers
const FLIGHT_MS = 620; // docs/milestones/M34-dabloons.md, Numbers
const APART_MS = 45; // docs/milestones/M34-dabloons.md, Numbers

function Shown({ payment, onLanded, onError }: { payment: Payment; onLanded: (id: number) => void; onError: (err: unknown) => void }) {
  const { id, reason, amount } = payment;
  const [leaving, setLeaving] = useState(false);
  const coin = useRef<HTMLSpanElement>(null);
  const air = useRef<HTMLDivElement>(null);
  // Seen once it has had its time or a tap: one cut short, by a game, a closed page or another tab, shows again.
  useEffect(() => {
    if (leaving) api("/api/dabloons/seen", { method: "POST", body: { payment: id } }).catch(onError);
  }, [leaving, id, onError]);
  useEffect(() => {
    if (leaving) return;
    const timer = setTimeout(() => setLeaving(true), STAY_MS[reason]);
    return () => clearTimeout(timer);
  }, [leaving, reason]);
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
  return (
    <>
      {/* A tap only sends it on sooner, so it is no control. */}
      <div className={leaving ? `${styles.popup} ${styles.leaving}` : styles.popup} onClick={() => setLeaving(true)}>
        <span className="sr-only">
          You got {amount} dabloons: {reason === "daily" ? `day ${step + 1}${step + 1 === DABLOONS.daily.length ? " or more" : ""} in a row` : "every game done"}.
        </span>
        <span ref={coin} className={styles.coin}>
          <Coin />
        </span>
        <span aria-hidden="true" className={styles.sum}>
          +{amount}
        </span>
        {reason === "daily" ? (
          <span aria-hidden="true" className={styles.steps}>
            {DABLOONS.daily.map((daily, i) => (
              <span key={daily} className={i === step ? styles.now : i < step ? styles.got : undefined}>
                {daily}
              </span>
            ))}
          </span>
        ) : (
          <span className={styles.games}>
            {GAMES.map((game) => (
              <GameIcon key={game.id} game={game.id} />
            ))}
          </span>
        )}
      </div>
      <div ref={air} aria-hidden="true">
        {leaving &&
          !lessMotion() &&
          Array.from({ length: COINS[reason] }, (_, i) => (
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
