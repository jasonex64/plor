"use client";

// The Me tab's stats (docs/milestones/M14-14a-3a-me.md; L45): the player's header, totals across games, this month's
// calendar of days played and a card per game, laid out from round 7's Me boards. The account is
// in the settings sheet (docs/milestones/M14-14a-3b-settings.md).
import { useEffect, useState, type ReactNode } from "react";
import type { Me } from "@/game/me";
import type { Stats } from "@/game/offbeat";
import { api, lastRead } from "@/lib/api-client";
import { Avatar } from "./avatar";
import { Bio, BioForm, EditBio } from "./bio";
import { Emblem } from "./emblem";
import { errorText } from "./messages";
import { Collection, useCollection } from "./collection";
import { FrameArt, framed } from "./frame";
import kit from "./kit.module.css";
import { CountUp } from "./count-up";
import { Cover, OpensArrow } from "./cover";
import styles from "./me.module.css";
import { Line, Skeleton } from "./skeleton";
import { GAME, LETTER_VALUES, SUBSTRINGS, type GameRecord } from "@/platform/game";
import { FORWARD } from "./slide";
import { PointsChart } from "./points-chart";

// Calendar dates, read in UTC so they can't shift by a day: "2 Oct 2026", "12 Oct", "October 2026".
const dateText = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { ...options, timeZone: "UTC" });

// timeUps: the frame's count of questions timed out away from the game screen; each one ends a run, so the numbers are
// read again (docs/milestones/M14-14b-19-controls-layout-and-state.md).
export function MeStats({ timeUps }: { timeUps: number }) {
  const [me, setMe] = useState<Me | null>(() => lastRead<{ me: Me }>("/api/me")?.me ?? null);
  const [error, setError] = useState<string | null>(null);
  // The frame put on or taken off in the collection since the stats were read (M34 34e); stats read again are newer.
  const [worn, setWorn] = useState<Me["frame"] | undefined>(undefined);
  const collection = useCollection();
  // The bio's form (docs/milestones/M38-bios.md): not opened yet, open, or closed again.
  const [form, setForm] = useState<"unopened" | "open" | "closed">("unopened");
  useEffect(() => {
    api<{ me: Me }>("/api/me", { method: "GET" }).then((r) => (setMe(r.me), setWorn(undefined)), (err) => setError(errorText(err)));
  }, [timeUps]);
  if (error) return <p role="alert">{error}</p>;
  if (!me)
    return (
      <Skeleton label="Loading your stats">
        <div className={styles.me}>
          <h2 className={styles.name}>
            <Line />
          </h2>
          <section className={kit.card}>
            <h2>All games</h2>
            <Line />
          </section>
        </div>
      </Skeleton>
    );
  return (
    <StatsCards
      own
      name={me.username}
      frame={worn === undefined ? me.frame : worn}
      friends={me.friends}
      bio={
        <Bio text={me.bio}>{form !== "open" && <EditBio bio={me.bio} back={form === "closed"} onEdit={() => setForm("open")} />}</Bio>
      }
      since={me.since}
      totals={me.totals}
      offbeat={me.offbeat}
      fragments={me.fragments}
      tilt={me.tilt}
      live={me.live}
      month={me.month}
    >
      {form === "open" && (
        <BioForm
          bio={me.bio}
          onSaved={(bio) => {
            setMe((shown) => shown && { ...shown, bio });
            setForm("closed");
          }}
          onClose={() => setForm("closed")}
        />
      )}
      <Collection name={me.username} onWorn={setWorn} {...collection} />
    </StatsCards>
  );
}

// A player's stats as cards: the Me tab's (own), and another player's profile, which shows what Me shows
// (docs/milestones/M17-profiles-and-friend-requests.md, 17b, E4). A stranger's profile has no since or month
// (answer 4, E7); a friend's also has recent, the last days' chart (E3). username: shown when the name is a display
// name. bio: the header's line under
// the name (src/app/bio.tsx). children: the profile's actions or the bio's form, under the header. Only your own numbers count up and link to the game.
// fragments, tilt: those games' cards, which only Me has: they aren't on another player's profile yet (DECISIONS.md, Log
// 2026-11-12, E4).
export function StatsCards({
  own = false,
  name,
  username,
  frame,
  friends,
  bio,
  since,
  totals,
  offbeat,
  fragments,
  tilt,
  live,
  month,
  recent,
  children,
}: Pick<Me, "frame" | "friends" | "totals" | "offbeat"> &
  Partial<Pick<Me, "since" | "month" | "fragments" | "tilt" | "live">> & { own?: boolean; name: string; bio: ReactNode; username?: string; recent?: Stats["days"]; children?: ReactNode }) {
  const count = (key: string, value: number) => (own ? <CountUp name={key} value={value} /> : value.toLocaleString("en-US"));
  const me = { totals, offbeat };
  return (
    <div className={styles.me}>
      {/* Mockup 3's Me (M14 14b-8c): the player as a card, the big avatar, the name, how many friends they have
          (docs/milestones/M29-declutter.md) and when they began, each a quiet line (M48), in the frame they wear (M34 34d). */}
      <div {...framed(`${kit.card} ${styles.header}`, frame)}>
        <Avatar name={name} large />
        <div className={styles.who}>
          <h2 className={styles.name}>{name}</h2>
          {username && username !== name && <span className={styles.fact}>{username}</span>}
          <span className={styles.fact}>{friends === 1 ? "1 friend" : `${friends.toLocaleString("en-US")} friends`}</span>
          {since && <span className={styles.fact}>Playing since {dateText(since, { day: "numeric", month: "short", year: "numeric" })}</span>}
        </div>
        {bio}
        <FrameArt frame={frame} />
      </div>
      {children}
      {/* Your headline numbers: the screen's one tinted card (14b-15, answers 3 and 7). */}
      <section aria-label="All games" className={`${kit.card} ${kit.soft}`}>
        <h2>All games</h2>
        <dl className={styles.totals}>
          <Total value={count("me.points", me.totals.points)} label="points all time" />
          <Total value={String(me.totals.daysPlayed)} label={me.totals.daysPlayed === 1 ? "day played" : "days played"} />
          <Total value={count("me.streak", me.totals.streak)} label="day streak now" />
          <Total value={count("me.longest", me.totals.longestStreak)} label="longest streak" />
        </dl>
      </section>
      {month && <Calendar month={month} />}
      {/* The game's card, its numbers as chips (mockup 3's "Your <game>" card); plain since 14b-15 (answer 7). */}
      <section aria-label={GAME.name} className={own ? `${kit.card} ${kit.opens}` : kit.card}>
        <div className={styles.game}>
          {/* The game's emblem in its colour block beside its name (M20 20n-10, answers 115 and 116). */}
          <span className={styles.block} aria-hidden="true">
            <Emblem game={GAME.id} />
          </span>
          <h2>{GAME.name}</h2>
          {own && <OpensArrow />}
        </div>
        <dl className={styles.stats}>
          <Chip value={me.offbeat.best === null ? "–" : me.offbeat.best.toLocaleString("en-US")} label="best score" />
          <Chip value={me.offbeat.average === null ? "–" : me.offbeat.average.toLocaleString("en-US")} label="daily average" />
        </dl>
        {recent && <PointsChart days={recent} />}
        {own && (
          <Cover href={GAME.path} transitionTypes={FORWARD}>
            Open {GAME.name}
          </Cover>
        )}
      </section>
      {fragments && <LedgerCard game={SUBSTRINGS} colour={styles.plum} numbers={fragments} />}
      {tilt && <LedgerCard game={LETTER_VALUES} colour={styles.teal} numbers={tilt} />}
      {/* Live matches: only once there are any, and never on a stranger's profile (docs/milestones/M33-33f-friends-in-live.md). */}
      {live && live.played > 0 && (
        <section aria-label="Live games" className={own ? `${kit.card} ${kit.opens}` : kit.card}>
          <div className={styles.game}>
            <h2>Live games</h2>
            {own && <OpensArrow />}
          </div>
          <dl className={styles.stats}>
            <Chip value={live.played.toLocaleString("en-US")} label="played" />
            <Chip value={live.won.toLocaleString("en-US")} label="won" />
          </dl>
          {own && (
            <Cover href="/live" transitionTypes={FORWARD}>
              Open Live games
            </Cover>
          )}
        </section>
      )}
    </div>
  );
}

// A game's card whose numbers come from its ledger rows: Fragments' and Tilt's.
function LedgerCard({ game, colour, numbers }: { game: GameRecord; colour: string; numbers: Me["fragments"] }) {
  return (
    <section aria-label={game.name} className={`${kit.card} ${kit.opens}`}>
      <div className={styles.game}>
        <span className={`${styles.block} ${colour}`} aria-hidden="true">
          <Emblem game={game.id} />
        </span>
        <h2>{game.name}</h2>
        <OpensArrow />
      </div>
      <dl className={styles.stats}>
        <Chip value={numbers.best === null ? "–" : numbers.best.toLocaleString("en-US")} label="best score" />
        <Chip value={numbers.average === null ? "–" : numbers.average.toFixed(1)} label="average" />
        <Chip value={String(numbers.daysPlayed)} label={numbers.daysPlayed === 1 ? "day played" : "days played"} />
      </dl>
      <Cover href={game.path} transitionTypes={FORWARD}>
        Open {game.name}
      </Cover>
    </section>
  );
}

// A total as a stat on its card, which takes the tint that says they're yours (M14 14b-10, answer 20; 14b-15, answer 3).
// Points and streaks count up when they've changed (14b-10b, answer 27).
function Total({ value, label }: { value: ReactNode; label: string }) {
  return (
    <div className={kit.stat}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

// A game's number as mockup 3's chip: "17 best score".
function Chip({ value, label }: { value: string; label: string }) {
  return (
    <div className={kit.chip}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

// This month, Sunday first, each day its number: a played day (a run started in any game) shaded, an earlier day without one on
// the quiet fill, today outlined thick, and the days after it plain (M48; human, 2026-11-13: "Played or not"; it was four shades of
// questions survived, M14 L46; the number setting was removed, human, 2026-11-13: "Remove the setting"). The shade reaches 3:1 on
// the card (WCAG 2.2 1.4.11; globals.css), and one text
// alternative names each played day and, when it has one, its points, so the shade isn't the only way to tell (1.1.1, 1.4.1; human, 2026-10-25: "Meet
// 3:1").
function Calendar({ month }: { month: Me["month"] }) {
  const first = month.days[0].date;
  const sofar = month.days.filter((d) => d.date <= month.today);
  const days = sofar.filter((d) => d.played);
  const played = days.length;
  const name = dateText(first, { month: "long" });
  const named = days.map((d) => `${dateText(d.date, { day: "numeric", month: "long" })}${d.points === null ? "" : `, ${d.points} ${d.points === 1 ? "point" : "points"}`}`);
  const blanks = new Date(`${first}T00:00:00Z`).getUTCDay();
  return (
    <section aria-label="Calendar" className={kit.card}>
      <div className={kit.head}>
        <h2>{dateText(first, { month: "long", year: "numeric" })}</h2>
        <span className={styles.fact}>
          {played} of {sofar.length} days
        </span>
      </div>
      <div
        role="img"
        aria-label={`Days played in ${name}: ${played} of the ${sofar.length} days so far${played > 0 ? `: ${named.join("; ")}` : ""}`}
        className={styles.calendar}
      >
        {["S", "M", "T", "W", "T", "F", "S"].map((w, i) => (
          <span key={i} className={styles.weekday}>
            {w}
          </span>
        ))}
        {Array.from({ length: blanks }, (_, i) => (
          <span key={`blank-${i}`} />
        ))}
        {month.days.map((d) => (
          <span
            key={d.date}
            data-date={d.date}
            className={[
              styles.day,
              d.played ? styles.played : d.date > month.today ? "" : styles.missed,
              d.date === month.today ? styles.today : "",
            ].join(" ")}
          >
            {Number(d.date.slice(-2))}
          </span>
        ))}
      </div>
    </section>
  );
}
