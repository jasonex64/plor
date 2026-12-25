"use client";

// /live: make a room, or join one by its code (docs/milestones/M33-33b-rooms.md, "What a player can do"). Either way the
// room's own page takes over, which reads the room with the seat the make or the join gave this browser.
import { useRouter } from "next/navigation";
import { Decor, Outline } from "./crayon";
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

export function Landing({ siteKey }: { siteKey: string }) {
  const router = useRouter();
  const open = (code: string) => router.push(`/live/${code}`);
  return (
    <main className={styles.game}>
      <Decor />
      <header className={styles.ghead}>
        <Wordmark />
      </header>
      <section className={styles.screen}>
        <Entry siteKey={siteKey} onMade={open} onJoined={(room) => open(room.code)} />
      </section>
    </main>
  );
}
