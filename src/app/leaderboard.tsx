"use client";

// A weekly leaderboard (docs/milestones/M10-groups.md, 10a and 10c; M09 9b): the player and their friends, or a
// group's members, highest total first, this week and last week below it (W1). A day's points arrive once that day is
// over (M09 D9), so loading it once is enough. Mockup 3's "Friends leaderboard" card (M14 14b-8c): each week's
// heading with its first day as a chip, then its badged rows. Since 14b-14 (docs/milestones/M14-14b-14-leaderboard-graph.md)
// a List / Graph switch shows each week as a race instead, with Find a player over both. Since M16 16e-2 a Game switch
// picks game 1's board or game 2's, and since 16e-3b the overall one, list only, by Sum or Average
// (docs/milestones/M16-16e-points-and-boards.md, answers 23, 29 and 33).
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import type { Leaderboard as Board, Day, LeaderboardEntry, OverallBoard, OverallEntry, OverallWeek, TodayBoard, Week } from "@/friends/leaderboard";
import { placeOf, ranked } from "@/friends/rank";
import { api, lastRead } from "@/lib/api-client";
import { latestOnly } from "@/lib/latest";
import { GAME, GAMES, LETTER_VALUES, OVERALL } from "@/platform/game";
import { Placed } from "./place-badge";
import { Dropdown } from "./dropdown";
import { FrameArt, framed } from "./frame";
import { PlayerAvatar, PlayerCover, PlayerName } from "./player-link";
import kit from "./kit.module.css";
import { GameIcon } from "./game-icons";
import styles from "./leaderboard.module.css";
import { dayText } from "./day-text";
import { FindPlayer } from "./find-player";
import { Unfurled } from "./fold";
import { errorText } from "./messages";
import { useOpen } from "./open";
import { usePresence } from "./presence";
import { Race, RaceTable, hiddenText } from "./race";
import raceStyles from "./race.module.css";
import { Line, Skeleton } from "./skeleton";

// The games a board switches between (M16 16e-2, answer 23), Offbeat first, as on every load, then the overall board
// (16e-3b, answer 29).
const CHOICES = [...GAMES, OVERALL] as const;
type Choice = (typeof CHOICES)[number]["id"];

// The Game switch, for a leaderboard and Today's card (M16 16e-2, answer 23; 16f-6, answer 20):
// one choice a game, each its icon (docs/milestones/M29-declutter.md), named for a screen reader and under a pointer.
function GameSwitch({ value, onChange }: { value: Choice; onChange: (id: Choice) => void }) {
  const name = useId();
  return (
    <div role="radiogroup" aria-label="Game" className={styles.switch} style={{ "--choices": CHOICES.length } as CSSProperties}>
      {CHOICES.map((g) => (
        <label key={g.id} className={value === g.id ? `${styles.choice} ${styles.on}` : styles.choice}>
          <input type="radio" name={name} checked={value === g.id} onChange={() => onChange(g.id)} />
          <GameIcon game={g.id} />
          <span className="sr-only">{g.name}</span>
        </label>
      ))}
    </div>
  );
}

// title names the board (its heading and region); path is the API route that returns it, which the game is added to;
// todayPath is today's (docs/milestones/M22-todays-board.md, answer 9). One period shows at a time, chosen by the Period
// switch, Today on every load (inbox #248; docs/milestones/M20-design-rules-and-clean-up.md, answer 27).
// opensOn: the game the address names (Today's place strip's link, /friends?board=<game>); onPick: a game was picked on
// the board while the address named one.
export function Leaderboard({
  title,
  path,
  todayPath,
  opensOn = null,
  onPick,
}: {
  title: string;
  path: string;
  todayPath: string;
  opensOn?: string | null;
  onPick?: () => void;
}) {
  const [error, setError] = useState<string | null>(null);
  // Today's own, so the week's answer arriving after a failed Today doesn't clear it (M22 review).
  const [todayError, setTodayError] = useState<string | null>(null);
  // The game shown is the one the address names, while it names one of the board's; otherwise the one last picked here,
  // Offbeat on every load. Picking one here drops the address's (onPick), so the pick stands. A tab visited before stays
  // in the document with its state, so a link that opens it again on a game is read from the address each time, not
  // only on the first load (20n-6b's review).
  const [chosen, setChosen] = useState<Choice>(GAME.id);
  const named = CHOICES.find((g) => g.id === opensOn)?.id;
  const game = named ?? chosen;
  const [board, setBoard] = useState<Board | OverallBoard | null>(() => lastRead<Board | OverallBoard>(ofGame(path, game)));
  const [today, setToday] = useState<TodayBoard | null>(() => lastRead<{ board: TodayBoard }>(ofGame(todayPath, game))?.board ?? null);
  const setGame = (to: Choice) => {
    setChosen(to);
    if (named) onPick?.();
  };
  // List on every load (answer 3); the player found, by username, the same in both weeks (answer 18).
  const [graph, setGraph] = useState(false);
  // The overall board's Sum on every load, or its Average (answer 29).
  const [average, setAverage] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [period, setPeriod] = useState<keyof typeof BOARD_PERIODS>("today");
  // Game and Period show; the board's other switch is behind More, closed on each visit
  // (docs/milestones/M25-less-on-the-page.md, 25b, answers 3, 7 and 13).
  const [more, setMore] = useOpen();
  const morePart = useRef<HTMLDivElement>(null);
  const moreShown = usePresence(more, morePart);
  const name = useId();
  const countName = useId();
  const periodName = useId();
  // Switching games faster than the answers come back shows only the newest game's (M11 H6).
  const [latest] = useState(latestOnly);
  const [latestToday] = useState(latestOnly);
  const overall = game === OVERALL.id;

  useEffect(() => {
    latest(api<Board | OverallBoard>(ofGame(path, game), { method: "GET" }), (b) => (setBoard(b), setError(null)), (err) => setError(errorText(err)));
  }, [path, game, latest]);
  useEffect(() => {
    latestToday(api<{ board: TodayBoard }>(ofGame(todayPath, game), { method: "GET" }), (r) => (setToday(r.board), setTodayError(null)), (err) => setTodayError(errorText(err)));
  }, [todayPath, game, latestToday]);

  const shownWeek = period === "this" ? board?.thisWeek : board?.lastWeek;
  const shownDay = period === "today" ? today && dayText(today.date) : shownWeek && fromText(shownWeek.from);
  const others = board ? board.thisWeek.entries.filter((e) => !e.you).map((e) => ({ key: e.username, name: e.name })) : [];
  return (
    <section aria-label={title} className={kit.card}>
      {/* The day the board shows at the heading's end, as Today's card has it; the switch under it says which. */}
      <div className={kit.head}>
        <h2>{title}</h2>
        {shownDay && <span className={styles.day}>{shownDay}</span>}
      </div>
      <GameSwitch
        value={game}
        onChange={(id) => {
          setBoard(null);
          setToday(null);
          setGame(id);
        }}
      />
      <div role="radiogroup" aria-label="Period" className={styles.switch} style={{ "--choices": 3 } as CSSProperties}>
        {(["today", "this", "last"] as const).map((p) => (
          <label key={p} className={period === p ? `${styles.choice} ${styles.on}` : styles.choice}>
            <input type="radio" name={periodName} checked={period === p} onChange={() => setPeriod(p)} />
            {BOARD_PERIODS[p]}
          </label>
        ))}
      </div>
      {/* More is there while it has a switch to open: a game's Today has none. */}
      {(overall || period !== "today") && (
        <button type="button" className={`${kit.link} ${styles.more}`} aria-expanded={more} onClick={() => setMore(!more)}>
          More
        </button>
      )}
      {/* The overall board is a list (answer 33): Sum or Average in the place of List or Graph. List or Graph is a week's
          (the graph is the week's race), so Today has neither. */}
      {(overall || period !== "today") && moreShown && (
        <Unfurled part={morePart} closing={!more}>
          {overall ? (
            <div role="radiogroup" aria-label="Count" className={styles.switch}>
              {([false, true] as const).map((a) => (
                <label key={String(a)} className={average === a ? `${styles.choice} ${styles.on}` : styles.choice}>
                  <input type="radio" name={countName} checked={average === a} onChange={() => setAverage(a)} />
                  {a ? "Average" : "Sum"}
                </label>
              ))}
            </div>
          ) : (
            // Today's period switch, once more (answer 3).
            <div role="radiogroup" aria-label="View" className={styles.switch}>
              {([false, true] as const).map((g) => (
                <label key={String(g)} className={graph === g ? `${styles.choice} ${styles.on}` : styles.choice}>
                  <input type="radio" name={name} checked={graph === g} onChange={() => setGraph(g)} />
                  {g ? "Graph" : "List"}
                </label>
              ))}
            </div>
          )}
        </Unfurled>
      )}
      {graph && !overall && period !== "today" && board && <FindPlayer players={others.sort((a, b) => a.name.localeCompare(b.name))} picked={picked} onPick={setPicked} />}
      {period !== "today" && <p className={styles.note}>Weeks run Monday to Sunday. A day&apos;s points count once that day is over, so Sunday&apos;s arrive on Monday.</p>}
      {/* The overall board adds up par scores, not points; these notes are Claude's words, approved with the ticket
          (docs/milestones/M15-15i-par-scores.md). */}
      {overall && <p className={styles.note}>{average ? "Your average score out of 100, per game played." : "Each day adds your score out of 100 in each game."}</p>}
      {period === "today" && today && (
        <section aria-label="Today" className={styles.week}>
          <TodayStandings board={today} game={game} average={average} />
        </section>
      )}
      {period !== "today" && board && overall && (
        <OverallStandings
          key={period}
          label={BOARD_PERIODS[period]}
          week={period === "this" ? (board as OverallBoard).thisWeek : (board as OverallBoard).lastWeek}
          average={average}
        />
      )}
      {period !== "today" && board && !overall && (
        <Standings
          key={period}
          label={BOARD_PERIODS[period]}
          week={period === "this" ? (board as Board).thisWeek : (board as Board).lastWeek}
          graph={graph}
          picked={picked}
          onPick={setPicked}
        />
      )}
      {(period === "today" ? !today && !todayError : !board && !error) && (
        <Skeleton label="Loading scores">
          <Line />
        </Skeleton>
      )}
      {period === "today" ? todayError && <p role="alert">{todayError}</p> : error && <p role="alert">{error}</p>}
      {overall && <GamesToJoin />}
    </section>
  );
}

// Offbeat has no par on a clock, so it is no part of the overall board for now (M23 23f-2, answer 60), and Tilt has none
// until real runs give one (M28, Design): under every overall board, a line says so.
function GamesToJoin() {
  return <p className={styles.note}>{GAME.name} and {LETTER_VALUES.name} join once their typical scores are known.</p>;
}

// A board's address for one game; the board's own may name its group already.
const ofGame = (path: string, game: Choice) => `${path}${path.includes("?") ? "&" : "?"}game=${game}`;

// "From 21 Dec": a week always starts on a Monday, so the day's name is left out and the line fits beside the heading on a phone.
const fromText = (date: string) => `From ${dayText(date).split(" ").slice(1).join(" ")}`;

const BOARD_PERIODS = { today: "Today", this: "This week", last: "Last week" } as const;

// The card's periods, each by its name (M22, answer 3).
const PERIODS = { today: "Today", yesterday: "Yesterday", week: "This week" } as const;

// Today's one leaderboard card (docs/milestones/M14-14a-2a-today.md; L41): Yesterday or This week, for friends or one
// of the player's groups, from the routes the boards already use, and for one game or Overall (M16 16f-6,
// answer 20), Offbeat on every load as the other leaderboards. Yesterday is closed, so its points are final (M09
// D9); this week's count days once they're over. Each choice loads once.
export function LeaderboardCard() {
  const [groups, setGroups] = useState<{ id: string; name: string }[]>([]);
  // null: the friends board.
  const [group, setGroup] = useState<string | null>(null);
  // Today on every load (M22, answer 3).
  const [period, setPeriod] = useState<"today" | "yesterday" | "week">("today");
  const [game, setGame] = useState<Choice>(GAME.id);
  const [today, setToday] = useState<TodayBoard | null>(() => lastRead<{ board: TodayBoard }>(ofGame("/api/leaderboard/today", GAME.id))?.board ?? null);
  const [day, setDay] = useState<Day | null>(null);
  const [week, setWeek] = useState<Week | OverallWeek | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Kept apart from the board's error, which each new choice clears, so a failed list of groups stays on show.
  const [groupsError, setGroupsError] = useState<string | null>(null);
  // Choices can change faster than the answers come back: only the newest choice's answer is shown (M11 H6).
  const [latest] = useState(latestOnly);
  // A new choice clears the last one's rows and error, so they aren't shown under the new label while it loads, or
  // for good if it fails (docs/milestones/M14-14b-2c-review-items.md, item 13).
  function choose(next: { period?: "today" | "yesterday" | "week"; group?: string | null; game?: Choice }) {
    // The board already picked, picked again: nothing would be read, so nothing is cleared.
    if (next.group === group) return;
    if (next.period !== undefined) setPeriod(next.period);
    if (next.group !== undefined) setGroup(next.group);
    if (next.game !== undefined) setGame(next.game);
    setToday(null);
    setDay(null);
    setWeek(null);
    setError(null);
  }

  useEffect(() => {
    api<{ groups: { id: string; name: string }[] }>("/api/groups", { method: "GET" }).then(
      (r) => setGroups(r.groups),
      (err) => setGroupsError(errorText(err)),
    );
  }, []);
  useEffect(() => {
    const failed = (err: unknown) => setError(errorText(err));
    if (period === "today") {
      const path = `/api/leaderboard/today?game=${game}${group === null ? "" : `&group=${encodeURIComponent(group)}`}`;
      latest(api<{ board: TodayBoard }>(path, { method: "GET" }), (r) => (setToday(r.board), setDay(null), setWeek(null), setError(null)), failed);
    } else if (period === "yesterday") {
      const path = `/api/leaderboard/yesterday?game=${game}${group === null ? "" : `&group=${encodeURIComponent(group)}`}`;
      latest(api<{ day: Day }>(path, { method: "GET" }), (r) => (setDay(r.day), setToday(null), setWeek(null), setError(null)), failed);
    } else {
      const path = group === null ? `/api/leaderboard?game=${game}` : `/api/groups/leaderboard?id=${encodeURIComponent(group)}&game=${game}`;
      latest(api<Board | OverallBoard>(path, { method: "GET" }), (r) => (setWeek(r.thisWeek), setToday(null), setDay(null), setError(null)), failed);
    }
  }, [group, period, game, latest]);

  const label = PERIODS[period];
  return (
    <section aria-label="Leaderboard" className={kit.card}>
      {/* Mockup 3's card: the heading with the day it shows as a chip (M14 14b-8b). */}
      <div className={kit.head}>
        <h2>Leaderboard</h2>
        {(today || day || week) && <span className={styles.day}>{today ? dayText(today.date) : day ? dayText(day.date) : fromText(week!.from)}</span>}
      </div>
      <div role="radiogroup" aria-label="Period" className={styles.switch} style={{ "--choices": 3 } as CSSProperties}>
        {(["today", "yesterday", "week"] as const).map((p) => (
          <label key={p} className={period === p ? `${styles.choice} ${styles.on}` : styles.choice}>
            <input type="radio" name="leaderboard-period" checked={period === p} onChange={() => choose({ period: p })} />
            {PERIODS[p]}
          </label>
        ))}
      </div>
      <GameSwitch value={game} onChange={(id) => choose({ game: id })} />
      {/* Named for screen readers; mockup 3 shows the picker alone. Only for a player in a group, as a
          list of one is no choice (M48). "" is the friends board: a group's ID is never empty. */}
      {groups.length > 0 && (
        <Dropdown
          label="Board"
          value={group ?? ""}
          choices={[{ value: "", name: "Friends" }, ...groups.map((g) => ({ value: g.id, name: g.name }))]}
          onPick={(value) => choose({ group: value === "" ? null : value })}
        />
      )}
      <section aria-label={label}>
        {today && <TodayStandings board={today} game={game} average={false} />}
        {day && <Entries entries={day.entries} places={game === OVERALL.id} />}
        {week && <Entries entries={week.entries} places={game === OVERALL.id} />}
        {!today && !day && !week && !error && (
          <Skeleton label="Loading scores">
            <Line />
          </Skeleton>
        )}
      </section>
      {game === OVERALL.id && <GamesToJoin />}
      {groupsError && <p role="alert">{groupsError}</p>}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}

// Today's board (docs/milestones/M22-todays-board.md): no board without today's day, the line that says what opens it
// until the player has finished (answers 7 and 10), then the finished players ranked and the rest below, playing or not
// played yet (answer 5). On Overall, average ranks by the Average, per game finished today, as the weekly Count does.
function TodayStandings({ board, game, average }: { board: TodayBoard; game: Choice; average: boolean }) {
  const named = (id: string) => CHOICES.find((g) => g.id === id)!.name;
  // Claude's words for Overall and for a day with no game (M22, Design), the human's for a game (answer 10).
  if (board.games.length === 0) return <p className={styles.note}>{game === OVERALL.id ? "No games today." : `No ${named(game)} today.`}</p>;
  if (!board.open) {
    return <p className={styles.note}>Finish today&apos;s {named(board.games[0])} to see today&apos;s board.</p>;
  }
  const entries =
    game === OVERALL.id && average ? ranked((board.entries as OverallEntry[]).map((e) => ({ ...e, points: e.average })), (e) => e.points) : board.entries;
  return (
    <>
      <Entries entries={entries} places={game === OVERALL.id} />
      {board.rest.length > 0 && (
        <ul className={kit.rows}>
          {board.rest.map((r) => (
            <li key={r.username} {...framed(r.you ? `${kit.row} ${kit.opens} ${kit.board} ${kit.you} ${styles.entry}` : `${kit.row} ${kit.opens} ${kit.board} ${styles.entry}`, r.frame)}>
              <PlayerAvatar name={r.name} username={r.username} me={r.you} />
              <PlayerName username={r.username} me={r.you} className={`${kit.grow} ${styles.name}`}>
                {r.name}
                {r.you && " (you)"}
              </PlayerName>
              <PlayerCover username={r.username} me={r.you} />
              <span className="sr-only">: </span>
              <span className={styles.state}>{r.state === "playing" ? "playing" : "not played yet"}</span>
              <FrameArt frame={r.frame} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

// A week as its rows or, in Graph, its race (answers 5 and 15), with Show standings beside its chip: the same ranked rows
// under the graph, each in the frame its player wears (M34 34i; human, 2026-12-25: "Framed rows replace Show table").
function Standings(props: { label: string; week: Week; graph: boolean; picked: string | null; onPick: (key: string | null) => void }) {
  const { label, week, graph, picked, onPick } = props;
  const [table, setTable] = useState(false);
  // Last week's friends board is empty for a viewer who joined this week with no older friends (M19 19c): no race.
  const empty = week.entries.length === 0;
  const drawn = graph && week.days > 0 && !empty;
  const tablePart = useRef<HTMLDivElement>(null);
  const tableShown = usePresence(table && drawn, tablePart);
  return (
    <section aria-label={label} className={styles.week}>
      {(!graph || empty) && <Entries entries={week.entries} />}
      {graph && week.days === 0 && <p className={raceStyles.empty}>The first points arrive Tuesday, once Monday is over.</p>}
      {drawn && <Race label={label} week={week} picked={picked} onPick={onPick} />}
      {drawn && week.hidden.length > 0 && <p className={styles.note}>{hiddenText(week.hidden)}</p>}
      {drawn && <RaceTable label={label} week={week} />}
      {drawn && (
        <button type="button" className={`${kit.link} ${styles.more}`} aria-expanded={table} onClick={() => setTable(!table)}>
          {table ? "Hide standings" : "Show standings"}
        </button>
      )}
      {tableShown && (
        <Unfurled part={tablePart} closing={!table || !drawn}>
          <Entries entries={week.entries} />
        </Unfurled>
      )}
    </section>
  );
}

// An overall week (answer 29): its rows by Sum, as the server ranks them, or by Average, ranked again here, each a
// plain number (answer 24).
function OverallStandings({ label, week, average }: { label: string; week: OverallWeek; average: boolean }) {
  const entries = average ? ranked(week.entries.map((e) => ({ ...e, points: e.average })), (e) => e.points) : week.entries;
  return (
    <section aria-label={label} className={styles.week}>
      <Entries entries={entries} places />
    </section>
  );
}

// Mockup 3's rows: the avatar wearing its place (place-badge.tsx: the first a crown, the rest a small number), the name, the
// points. The list's own order is the place for screen readers, so the number is drawn by CSS (kit.module.css's [data-place]) and isn't in
// the row's text; a hidden ": " keeps the row read as "name: 3 points". The overall board's number is its par scores
// added up, the plain total the note explains (M16 16e, answer 24; M15 15i). Round a row is the frame its player wears (M34 34d).
function Entries({ entries, places = false }: { entries: LeaderboardEntry[]; places?: boolean }) {
  return (
    <ol className={kit.rows}>
      {entries.map((e) => (
        <li key={e.username} {...framed(e.you ? `${kit.row} ${kit.opens} ${kit.board} ${kit.you} ${styles.entry}` : `${kit.row} ${kit.opens} ${kit.board} ${styles.entry}`, e.frame)}>
          <Placed place={placeOf(entries, e)}>
            <PlayerAvatar name={e.name} username={e.username} me={e.you} />
          </Placed>
          <PlayerName username={e.username} me={e.you} className={`${kit.grow} ${styles.name}`}>
            {e.name}
            {e.you && " (you)"}
          </PlayerName>
          <PlayerCover username={e.username} me={e.you} />
          <span className="sr-only">: </span>
          <b>{places ? e.points : e.points === 1 ? "1 point" : `${e.points} points`}</b>
          <FrameArt frame={e.frame} />
        </li>
      ))}
    </ol>
  );
}
