"use client";

// /live/biggest-fan: make a room, or join one by its code (docs/milestones/M33-33b-rooms.md, "What a player can do"),
// opened from the Live tab, which the way out goes back to (docs/milestones/M33-33e-live-tab.md). Either way the
// room's own page takes over, which reads the room with the seat the make or the join gave this browser.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Decor, Icon, Outline, Paper } from "./crayon";
import { Entry } from "./entry";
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

export function Landing({ siteKey }: { siteKey: string }) {
  const router = useRouter();
  const open = (code: string) => router.push(`/live/${code}`);
  return (
    <Paper>
      <main className={styles.game}>
        <Decor />
        <header className={styles.ghead}>
          <Wordmark />
          <WayOut />
        </header>
        <section className={styles.screen}>
          <Entry siteKey={siteKey} onMade={open} onJoined={(room) => open(room.code)} />
        </section>
      </main>
    </Paper>
  );
}
