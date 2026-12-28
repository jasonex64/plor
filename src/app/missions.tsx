"use client";

// /missions (docs/milestones/M34-34f-missions.md; the human, 2026-12-25: "implement a missions tab that earns dabloons somewhere
// on the site that has rotating weekly missions"): this week's three, done in live games, and what today's daily games pay.
// The sidebar has a tab for it; a phone has the way here on the Live tab (MissionsLink) and beside the shop (CoinTabs).
import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import type { MissionsNow } from "@/dabloons/missions";
import { api, lastRead } from "@/lib/api-client";
import { GAMES } from "@/platform/game";
import { ButtonLink } from "./button-link";
import { Cover, OpensArrow } from "./cover";
import { Coin } from "./dabloons";
import { PlayedIcons } from "./game-icons";
import kit from "./kit.module.css";
import switches from "./leaderboard.module.css";
import { errorText } from "./messages";
import { MISSION_NAMES } from "./mission-names";
import styles from "./missions.module.css";
import { Line, Skeleton } from "./skeleton";
import { FORWARD, TAB } from "./slide";

const TABS = [
  { href: "/missions", name: "Missions" },
  { href: "/shop", name: "Shop" },
];

// A phone's way between the coin's two pages, earning and spending, as a strip of choices (leaderboard.module.css); links, as each is a page of its own.
export function CoinTabs({ here }: { here: "/missions" | "/shop" }) {
  return (
    <nav aria-label="Dabloons" className={`${switches.switch} ${styles.tabs}`}>
      {TABS.map(({ href, name }) => (
        <Link key={href} href={href} transitionTypes={TAB} aria-current={href === here ? "page" : undefined} className={href === here ? `${switches.choice} ${styles.tab} ${switches.on}` : `${switches.choice} ${styles.tab}`}>
          {name}
        </Link>
      ))}
    </nav>
  );
}

// Read when the page opens and each time it is come back to, as a live game ends on a page of its own.
function useMissions(): { now: MissionsNow | null; error: string | null } {
  const [now, setNow] = useState<MissionsNow | null>(() => lastRead<MissionsNow>("/api/missions"));
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    api<MissionsNow>("/api/missions", { method: "GET" }).then((r) => (setNow(r), setError(null)), (err) => setError(errorText(err)));
  }, []);
  return { now, error };
}

// What something pays, or that it is done.
function Pay({ amount, done }: { amount: number; done: boolean }) {
  return (
    <span className={done ? `${kit.chip} ${kit.safe}` : kit.chip}>
      <Coin size={16 /* docs/milestones/M34-34f-missions.md, Numbers */} />+{amount}
      <span className={done ? undefined : "sr-only"}>{done ? " Done" : " dabloons"}</span>
    </span>
  );
}

export function MissionsScreen() {
  const { now, error } = useMissions();
  return (
    <section aria-label="Missions" className={styles.missions}>
      <CoinTabs here="/missions" />
      {error && <p role="alert">{error}</p>}
      {!now && !error && (
        <Skeleton label="Loading the missions">
          <section className={kit.card}>
            <Line />
          </section>
        </Skeleton>
      )}
      {now && (
        <>
          <section aria-label="This week" className={`${kit.card} ${kit.opens}`}>
            <div className={kit.head}>
              <h2>Live games</h2>
              <span className={styles.ends}>
                {now.left === 1 ? "Last day this week" : `${now.left} days left this week`}
                <OpensArrow />
              </span>
            </div>
            <ul className={kit.rows}>
              {now.missions.map(({ id, have, need, pay }) => (
                <li key={id} className={`${kit.row} ${styles.mission}`}>
                  <div className={kit.grow}>
                    <b>{MISSION_NAMES[id]}</b>
                    {need > 1 && have < need && (
                      <div className={styles.progress}>
                        <span aria-hidden="true" className={styles.bar} style={{ "--part": have / need } as CSSProperties} />
                        <span>
                          {have} of {need}
                        </span>
                      </div>
                    )}
                  </div>
                  <Pay amount={pay} done={have >= need} />
                </li>
              ))}
            </ul>
            <Cover href="/live">Open Live games</Cover>
          </section>
          {now.daily && (
            <section aria-label="Today" className={`${kit.card} ${kit.opens}`}>
              <div className={kit.head}>
                <h2>Daily games</h2>
                <OpensArrow />
              </div>
              <ul className={kit.rows}>
                <li className={`${kit.row} ${styles.mission}`}>
                  <b className={kit.grow}>Finish one game</b>
                  <Pay amount={now.daily.pay} done={now.daily.played.length > 0} />
                </li>
                {now.daily.allGames !== null && (
                  <li className={`${kit.row} ${styles.mission}`}>
                    <div className={`${kit.grow} ${styles.all}`}>
                      <b>Finish all {GAMES.length}</b>
                      <PlayedIcons played={now.daily.played} of={GAMES.map((game) => game.id)} />
                    </div>
                    <Pay amount={now.daily.allGames} done={now.daily.played.length === GAMES.length} />
                  </li>
                )}
              </ul>
              <Cover href="/">Open Daily games</Cover>
            </section>
          )}
        </>
      )}
    </section>
  );
}

// The Live tab's way to the missions on a phone, with how many are done; the sidebar has their tab from 768px.
export function MissionsLink() {
  const { now, error } = useMissions();
  if (error) return <p role="alert">{error}</p>;
  // Its room is kept until the missions are read, so the games below stay put.
  const done = now?.missions.filter(({ have, need }) => have >= need).length ?? 0;
  return (
    <p className={now ? styles.link : `${styles.link} ${styles.unread}`}>
      <ButtonLink href="/missions" transitionTypes={FORWARD}>
        <Coin size={20 /* docs/research/mocks/34d/index.html */} />
        Weekly missions: {done} of {now?.missions.length ?? 0} done
      </ButtonLink>
    </p>
  );
}
