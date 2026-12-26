"use client";

// One game's day on the puzzles page (docs/milestones/M40-draft-days-on-the-site.md): what it is now, and what can be done with it, the
// same way for every game. Each game's own file draws the day itself and its changes (clock-day.tsx, substring-days.tsx,
// letter-values-day.tsx).
import { useState, type ReactNode } from "react";
import type { HeldDay } from "@/admin/clock-days";
import type { DayState } from "@/admin/puzzles";
import { ApiError } from "@/lib/api-client";
import type { GameRecord } from "@/platform/game";
import { dayText } from "../../day-text";
import { errorText } from "../../messages";
import { GameIcon } from "../../game-icons";
import { Icon } from "../icons";
import kit from "../../kit.module.css";
import admin from "../admin.module.css";
import styles from "./puzzles.module.css";

// day: the approved day; draft: what the page holds and nobody has approved; held: what the game's other drafts use.
export type GameDayProps<Day extends DayState, Draft> = {
  date: string;
  today: string;
  day: Day | null;
  draft: Draft | null;
  held: HeldDay[];
  onDraft: (draft: Draft) => void;
  onDraftAgain: () => Promise<void>;
  onDiscard: () => void;
  onApprove: () => Promise<void>;
};

// One request at a time, with what went wrong: the message, and each problem the server listed.
export type Sending = { busy: boolean; problems: string[]; note: string | null; send: (work: () => Promise<string | void>) => Promise<void> };

export function useSending(): Sending {
  const [busy, setBusy] = useState(false);
  const [problems, setProblems] = useState<string[]>([]);
  const [note, setNote] = useState<string | null>(null);
  async function send(work: () => Promise<string | void>) {
    setBusy(true);
    setProblems([]);
    setNote(null);
    try {
      setNote((await work()) ?? null);
    } catch (err) {
      setNote(errorText(err));
      if (err instanceof ApiError) setProblems(err.problems);
    } finally {
      setBusy(false);
    }
  }
  return { busy, problems, note, send };
}

function stateText({ date, today, day, draft }: Pick<GameDayProps<DayState, unknown>, "date" | "today" | "day" | "draft">): string {
  if (day?.started) return day.filled ? "Live. Nobody approved this day, so it filled itself." : "Live: its day has started.";
  if (draft) return day ? "Approved, and changed since. Players get the approved one until you approve this." : "Draft, waiting for approval.";
  if (day) return "Approved. You can change it until its day starts.";
  return date === today ? "Nothing here yet. The first player to open it gets one nobody checked." : "Nothing here yet.";
}

// change: makes a draft of the approved day, for the games that can. problems: the ones to list here, when the game places others itself.
export function GameDay<Day extends DayState, Draft>({
  game,
  props: { date, today, day, draft, onDraftAgain, onDiscard, onApprove },
  sending: { busy, problems, note, send },
  change,
  general = problems,
  more,
  children,
}: {
  game: GameRecord;
  props: GameDayProps<Day, Draft>;
  sending: Sending;
  change?: () => Promise<void>;
  general?: string[];
  more?: ReactNode;
  children: ReactNode;
}) {
  const approve = () =>
    send(async () => {
      await onApprove();
      return date === today ? "Approved. Players have it now." : "Approved. Players get it at midnight Pacific.";
    });
  return (
    <section aria-label={`${game.name} day`}>
      <div role="group" aria-label={dayText(date)} className={kit.card}>
        <div className={admin.cardHead}>
          <div className={styles.about}>
            <h3 className={admin.cardTitle}>
              <GameIcon game={game.id} /> {game.name}
            </h3>
            <p className={admin.note}>{stateText({ date, today, day, draft })}</p>
          </div>
          <div className={styles.approve}>
            {more}
            {!day?.started && (
              <>
                {draft && (
                  <button type="button" className={`${kit.primary} ${admin.button}`} disabled={busy} onClick={approve}>
                    <Icon name="check" /> {day ? "Approve again" : "Approve"}
                  </button>
                )}
                {day && !draft && change && (
                  <button type="button" className={admin.button} disabled={busy} onClick={() => void send(change)}>
                    <Icon name="edit" /> Change
                  </button>
                )}
                <button type="button" className={admin.button} disabled={busy} onClick={() => void send(onDraftAgain)}>
                  <Icon name={day || draft ? "again" : "draft"} /> {day || draft ? "Draft again" : "Draft"}
                </button>
                {draft && (
                  <button type="button" className={admin.button} disabled={busy} onClick={onDiscard}>
                    <Icon name="close" /> Discard
                  </button>
                )}
              </>
            )}
          </div>
        </div>
        {note && <p role="status" className={styles.note}>{note}</p>}
        <Problems problems={general} />
        {children}
      </div>
    </section>
  );
}

export function Problems({ problems }: { problems: string[] }) {
  if (problems.length === 0) return null;
  return (
    <ul role="alert" className={styles.problems}>
      {problems.map((p) => (
        <li key={p}>{p}</li>
      ))}
    </ul>
  );
}
