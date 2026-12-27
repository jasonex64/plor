"use client";

// /live/biggest-fan: make a room, or join one by its code (docs/milestones/M33-33b-rooms.md, "What a player can do"),
// opened from the Live tab, which the way out goes back to (docs/milestones/M33-33e-live-tab.md). Either way the
// room's own page takes over, which reads the room with the seat the make or the join gave this browser.
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { CSSProperties, ReactNode } from "react";
import type { Rank } from "@/live/favorites/rules";
import { Decor, Icon, Outline, Paper } from "./crayon";
import { crayonEdge, crayonWax } from "./crayon-lines";
import { Entry } from "./entry";
import { FanTitle } from "./fan-art";
import { RankChip } from "./match-parts";
import { GAME_NAME } from "./name";
import styles from "./live.module.css";

export function Wordmark() {
  return (
    <h1 className={`${styles.wordmark} ${styles.rough}`}>
      <Outline shape="line" sw={4} /* docs/research/mocks/33a/favorites-scribble.html, #wordmark */ />
      {GAME_NAME}
    </h1>
  );
}

// Back to the Live tab, from every page here with no seat to give up.
export function WayOut() {
  return (
    <Link href="/live" className={styles.iconbtn} aria-label="Back to Live">
      <Icon name="leave" />
    </Link>
  );
}

// A few cards as the game holds them, each somebody's answer in their crayon with where they ranked it, 6 being the hated
// one (docs/milestones/M33-33g-look-review.md, "The way in"). The answers are examples, not anyone's.
const CARDS: { category: string; text: string; rank: Rank }[] = [
  { category: "Breakfast", text: "Cold pizza", rank: 1 },
  { category: "Smells", text: "Rain", rank: 2 },
  { category: "Chores", text: "Dishes", rank: 6 }, // docs/milestones/M33-33g-look-review.md, "The way in"
  { category: "Mascots", text: "The big chicken", rank: 1 },
];
function FrontCards() {
  return (
    <div className={styles.frontcards} aria-hidden="true">
      {CARDS.map(({ category, text, rank }, i) => {
        const t = i - (CARDS.length - 1) / 2;
        // docs/milestones/M33-33g-look-review.md, "The way in": 6 degrees a card, and the outer ones 5px lower
        const style = { "--rot": `${t * 6}deg`, "--y": `${t * t * 5}px` } as CSSProperties;
        return (
          <span key={text} className={`${styles.frontcard} ${styles.rough}`} style={style}>
            <Outline fill={crayonWax(i * 2)} stroke={crayonEdge(i * 2)} still />
            <span className={styles.cCat}>{category}</span>
            <span className={styles.cAns}>{text}</span>
            <RankChip rank={rank} className={styles.rank} />
          </span>
        );
      })}
    </div>
  );
}

// The way into a room: the game's name, what it is, and the form.
export function Front({ children }: { children: ReactNode }) {
  return (
    <section className={styles.screen}>
      <div className={`${styles.col} ${styles.front}`}>
        <h1 className={styles.drawn}>
          <FanTitle />
        </h1>
        <p>Guess each other&apos;s favorites.</p>
        <FrontCards />
        {children}
      </div>
    </section>
  );
}

export function Landing({ siteKey }: { siteKey: string }) {
  const router = useRouter();
  const open = (code: string) => router.push(`/live/${code}`);
  return (
    <Paper>
      <main className={styles.game}>
        <Decor />
        <header className={styles.ghead}>
          <span className={styles.spring} />
          <WayOut />
        </header>
        <Front>
          <Entry siteKey={siteKey} onMade={open} onJoined={(room) => open(room.code)} />
        </Front>
      </main>
    </Paper>
  );
}
