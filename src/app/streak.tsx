// /streak, opened from the streak's pill (docs/milestones/M14-14b-2a-streak-ranks.md, criterion 3): how the streak
// counts, as src/game/streak.ts counts it, and its six ranks, each flower with its name and days, the player's own
// marked in words as well as by its border (WCAG 2.2 1.4.1).
import { RANKS, RankFlower, rankDays, rankFor } from "./ranks";
import kit from "./kit.module.css";
import styles from "./streak.module.css";

export function StreakRanks({ days }: { days: number }) {
  const current = rankFor(days);
  const next = RANKS.find((rank) => rank.from > days);
  return (
    <section aria-label="Streak" className={styles.streak}>
      <h2 className={styles.heading}>
        Your streak: <span className={styles.number}>{days}</span> {days === 1 ? "day" : "days"}
      </h2>
      <p>{next ? `${next.from - days} more ${next.from - days === 1 ? "day" : "days"} until ${next.name}.` : `You've grown every flower.`}</p>
      <ol className={styles.ranks}>
        {RANKS.map((rank) => (
          <li key={rank.name} className={rank === current ? `${kit.card} ${styles.rank} ${styles.current}` : `${kit.card} ${styles.rank}`} aria-current={rank === current || undefined}>
            <RankFlower rank={rank} size={96 /* docs/milestones/M14-14b-2a-streak-ranks.md, Numbers */} />
            <span className={styles.name}>{rank.name}</span>
            <span className={styles.days}>{rankDays(rank)}</span>
            {rank === current && <span className={styles.yours}>Your rank</span>}
          </li>
        ))}
      </ol>
      {/* The rules after the flowers, which are what the page is for (M48). */}
      <p className={styles.rules}>
        Start any daily game and the day counts, finished or not. Your streak holds until today is over, and a day with no
        puzzle doesn&apos;t break it.
      </p>
    </section>
  );
}
