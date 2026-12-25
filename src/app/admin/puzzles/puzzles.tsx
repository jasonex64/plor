"use client";

// The puzzles page (docs/milestones/M06-puzzle-entry.md; M40-draft-days-on-the-site.md): today and the week ahead, with every game's day on
// each. An admin drafts any that are empty, changes them, and approves them, one by one, a day at a time or the week at once. Laid out as
// round 10 draws it (docs/milestones/M14-14b-2b-2-admin-build.md, criterion 4): the days as a row, the chosen day below.
import { useCallback, useEffect, useState } from "react";
import { ApiError, api } from "@/lib/api-client";
import { GAMES, GAME_ID, LETTER_VALUES, SUBSTRINGS_ID } from "@/platform/game";
import { errorText } from "../../messages";
import { dayText } from "../../day-text";
import { GameIcon } from "../../game-icons";
import admin from "../admin.module.css";
import kit from "../../kit.module.css";
import styles from "./puzzles.module.css";
import { Line, Skeleton } from "../../skeleton";
import { daysOf, draftDates, listedDates, missingOn, type PuzzleDays } from "../puzzle-dates";
import { ClockDay } from "./clock-day";
import { approveDraft, draftDays, draftsOn, heldDays, NO_DRAFTS, withDraft, withoutDraft, type Draft, type Drafts, type GameId } from "./drafts";
import { Problems, useSending } from "./game-day";
import { LetterValuesDay } from "./letter-values-day";
import { SubstringDay } from "./substring-days";
import { useLeaveWarning } from "./leave-warning";

const DECIDE = `${kit.chip} ${admin.decide}`;

function stateOf(puzzles: PuzzleDays, drafts: Drafts, game: GameId, date: string): { label: string; tone: string } {
  const day = daysOf(puzzles)[game].find((d) => d.date === date);
  if (day?.started) return { label: day.filled ? "Filled" : "Live", tone: kit.chip };
  if (date in drafts[game]) return { label: "Draft", tone: DECIDE };
  return day ? { label: "Approved", tone: kit.chip } : { label: "Empty", tone: `${kit.chip} ${kit.danger}` };
}

// A failure of one of several requests, said with the game and the day it was for.
const failure = (what: string, err: unknown) => `${what}: ${[errorText(err), ...(err instanceof ApiError ? err.problems : [])].join(" ")}`;

export function Puzzles({ onChanged }: { onChanged: () => void }) {
  const [data, setData] = useState<PuzzleDays | null>(null);
  const [drafts, setDrafts] = useState<Drafts>(NO_DRAFTS);
  const [chosen, setChosen] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [failures, setFailures] = useState<string[]>([]);
  const week = useSending();

  const load = useCallback(
    () =>
      api<PuzzleDays>("/api/admin/puzzles", { method: "GET" }).then(
        (r) => {
          setData(r);
          setError(null);
          // At first, the first day that lacks a game, else today; after that the day being worked on, so its message stays in view.
          setChosen((c) => c ?? draftDates(r.today).find((d) => missingOn(r, d).length > 0) ?? r.today);
        },
        (err) => setError(errorText(err)),
      ),
    [],
  );
  useEffect(() => void load(), [load]);
  const waiting = data ? draftsOn(drafts, listedDates(data)) : [];
  useLeaveWarning(waiting.length > 0);

  if (error) return <p role="alert">{error}</p>;
  if (!data || !chosen)
    return (
      <Skeleton label="Loading puzzles">
        <Line />
      </Skeleton>
    );
  const date = chosen;
  const empty = GAMES.map((game) => ({ game, dates: draftDates(data.today).filter((d) => stateOf(data, drafts, game.id, d).label === "Empty") })).filter((e) => e.dates.length > 0);
  const onDay = waiting.filter((w) => w.date === date);

  async function approve(game: GameId, on: string) {
    await approveDraft(drafts, game, on);
    setDrafts((d) => withoutDraft(d, game, on));
  }
  const reload = async () => {
    await load();
    onChanged();
  };

  // Each game on its own, so one that can't be drafted leaves the others.
  const draftWeek = () =>
    week.send(async () => {
      const failed: string[] = [];
      for (const { game, dates } of empty) {
        try {
          const days = await draftDays(drafts, game.id, dates);
          setDrafts((d) => days.reduce((all, day) => withDraft(all, game.id, day.date, day), d));
        } catch (err) {
          failed.push(failure(game.name, err));
        }
      }
      setFailures(failed);
    });

  const approveAll = (these: typeof waiting) =>
    week.send(async () => {
      const failed: string[] = [];
      for (const { game, date: on } of these) {
        try {
          await approve(game.id, on);
        } catch (err) {
          failed.push(failure(`${game.name}, ${dayText(on)}`, err));
        }
      }
      setFailures(failed);
      await reload();
      const done = these.length - failed.length;
      return `${done} ${done === 1 ? "puzzle" : "puzzles"} approved.`;
    });

  const gameProps = <G extends GameId>(game: G) => ({
    date,
    today: data.today,
    draft: (drafts[game][date] as Draft[G] | undefined) ?? null,
    held: heldDays(drafts, game, date),
    onDraft: (draft: Draft[G]) => setDrafts((d) => withDraft(d, game, date, draft)),
    onDraftAgain: async () => {
      const [draft] = await draftDays(drafts, game, [date]);
      setDrafts((d) => withDraft(d, game, date, draft));
    },
    onDiscard: () => setDrafts((d) => withoutDraft(d, game, date)),
    onApprove: async () => {
      await approve(game, date);
      await reload();
    },
  });
  const on = <D extends { date: string }>(days: D[]) => days.find((d) => d.date === date) ?? null;

  return (
    <>
      <div className={styles.week}>
        <button type="button" className={admin.button} disabled={week.busy || empty.length === 0} onClick={draftWeek}>
          Draft the week
        </button>
        <button type="button" className={`${kit.primary} ${admin.button}`} disabled={week.busy || waiting.length === 0} onClick={() => void approveAll(waiting)}>
          Approve the week
        </button>
      </div>
      <p className={admin.note}>
        {waiting.length > 0 ? `${waiting.length} not approved yet. They're only on this page: leave first and they're lost.` : "Draft the week fills every empty puzzle. Nothing is saved until you approve it."}
      </p>
      {week.note && <p role="status" className={styles.note}>{week.note}</p>}
      <Problems problems={failures} />
      <nav aria-label="Days" className={styles.days}>
        {listedDates(data).map((d) => (
          <button key={d} type="button" className={d === date ? `${styles.day} ${styles.chosen}` : styles.day} aria-pressed={d === date} onClick={() => setChosen(d)}>
            <span>{d === data.today ? `${dayText(d)}, today` : dayText(d)}</span>
            {GAMES.map((game) => {
              const { label, tone } = stateOf(data, drafts, game.id, d);
              return (
                <span key={game.id} className={styles.state}>
                  <GameIcon game={game.id} />
                  <span className="sr-only">{game.name} </span>
                  <span className={tone}>{label}</span>
                </span>
              );
            })}
          </button>
        ))}
      </nav>
      <div className={styles.dayHead}>
        <h2 className={admin.cardTitle}>{dayText(date)}</h2>
        {onDay.length > 1 && (
          <button type="button" className={admin.button} disabled={week.busy} onClick={() => void approveAll(onDay)}>
            Approve this day
          </button>
        )}
      </div>
      {/* By date, so a message or an open field stays with the day it was for. */}
      <ClockDay key={`1-${date}`} {...gameProps(GAME_ID)} day={on(data.days)} />
      <SubstringDay key={`2-${date}`} {...gameProps(SUBSTRINGS_ID)} day={on(data.substringDays)} />
      <LetterValuesDay key={`3-${date}`} {...gameProps(LETTER_VALUES.id)} day={on(data.letterValuesDays)} />
    </>
  );
}
