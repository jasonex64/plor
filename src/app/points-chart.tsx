// Points scored on each of the last days, as bars: the game screen's chart (docs/milestones/
// M14-14a-2b-game-screen.md, L35; M23 23f-2, answer 66), and a friend's "recent results" on their profile
// (docs/milestones/M17-profiles-and-friend-requests.md, 17b, E3). No par exists to measure a day against, so the bars
// are measured against the highest of the days shown.
import type { Stats } from "@/game/offbeat";
import styles from "./offbeat.module.css";

// "Sat", from a calendar date read in UTC so it can't shift by a day.
const weekday = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" });

export function PointsChart({ days }: { days: Stats["days"] }) {
  const today = days[days.length - 1].date;
  const highest = Math.max(...days.map((d) => d.points ?? 0));
  const said = days.map((d) => `${weekday(d.date)} ${d.points ?? (d.date === today ? "not scored yet" : "not scored")}`);
  return (
    <figure className={styles.chart}>
      <figcaption>Last 7 days</figcaption>
      {/* The bars are one image to a screen reader, whose label says each day's value (WCAG 2.2 1.1.1). */}
      <div role="img" aria-label={said.join(", ")} className={styles.bars}>
        {days.map((d) => (
          <div key={d.date} aria-hidden="true">
            <span className={styles.value}>{d.points ?? "–"}</span>
            {/* The bar's own box, so its share is of the drawing's height, not of what the words over and under it leave. */}
            <span className={styles.plot}>
              <i style={{ height: `${highest === 0 ? 0 : ((d.points ?? 0) / highest) * 100}%` }} />
            </span>
            <span>{weekday(d.date)}</span>
          </div>
        ))}
      </div>
    </figure>
  );
}
