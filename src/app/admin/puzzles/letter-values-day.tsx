"use client";

// Tilt's day on the puzzles page (docs/milestones/M28-letter-values.md, 28a): Draw makes one, Approve keeps it. The admin plays too,
// so the letters' values show only on a tap; an approved day's aren't sent here at all.
import { useState } from "react";
import type { LetterValuesDayView, LetterValuesDraw } from "@/admin/letter-values-day";
import { ApiError, api } from "@/lib/api-client";
import { LETTER_VALUES } from "@/platform/game";
import { dayText } from "../../day-text";
import { Folded } from "../../fold";
import { errorText } from "../../messages";
import kit from "../../kit.module.css";
import admin from "../admin.module.css";
import styles from "./puzzles.module.css";

export function LetterValuesDay({ date, day, onApproved }: { date: string; day: LetterValuesDayView | null; onApproved: () => void }) {
  const [drawn, setDrawn] = useState<LetterValuesDraw | null>(null);
  const [problems, setProblems] = useState<string[]>([]);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const state = day?.started
    ? "Live: its day has started."
    : drawn
      ? day
        ? "Approved, and drawn again. Players get the approved one until you approve this."
        : "Drawn, waiting for approval."
      : day
        ? "Approved."
        : "Nothing drawn yet.";

  async function send(work: () => Promise<void>) {
    setBusy(true);
    setNote(null);
    setProblems([]);
    try {
      await work();
    } catch (err) {
      setNote(errorText(err));
      if (err instanceof ApiError) setProblems(err.problems);
    } finally {
      setBusy(false);
    }
  }
  const draw = () => send(async () => setDrawn(await api<LetterValuesDraw>("/api/admin/puzzles/letter-values/draw", { method: "POST", body: { date } })));
  const approve = (chosen: LetterValuesDraw) =>
    send(async () => {
      await api("/api/admin/puzzles/letter-values", { method: "POST", body: { day: chosen.day } });
      setDrawn(null);
      setNote("Approved.");
      onApproved();
    });

  return (
    <section aria-label={`${LETTER_VALUES.name} day`} className={styles.gameDays}>
      <h2 className={admin.cardTitle}>{LETTER_VALUES.name}</h2>
      <div role="group" aria-label={dayText(date)} className={kit.card}>
        <div className={styles.dayHead}>
          <div>
            <h3 className={admin.cardTitle}>{dayText(date)}</h3>
            <p className={admin.note}>{state}</p>
          </div>
          {!day?.started && (
            <div className={styles.approve}>
              <button type="button" className={admin.button} disabled={busy} onClick={draw}>
                {day || drawn ? "Draw again" : "Draw"}
              </button>
              {drawn && (
                <button type="button" className={`${kit.primary} ${admin.button}`} disabled={busy} onClick={() => approve(drawn)}>
                  {day ? "Approve again" : "Approve day"}
                </button>
              )}
            </div>
          )}
        </div>
        {note && <p role="status" className={styles.note}>{note}</p>}
        {problems.length > 0 && (
          <ul role="alert" className={styles.problems}>
            {problems.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        )}
        {day && <Word label={drawn ? "Approved" : null} clue={day.clue} target={day.target} given={day.given} />}
        {drawn && (
          <>
            <Word
              label={day ? "Drawn" : null}
              clue={drawn.day.clue}
              target={drawn.target}
              given={Object.fromEntries(drawn.day.given.map((letter) => [letter, drawn.day.values[letter]]))}
            />
            <p className={admin.note}>{drawn.works.toLocaleString("en-US")} everyday words work.</p>
            {/* A new draw closes them again. */}
            <Folded key={JSON.stringify(drawn.day)} title="Every letter's value (a spoiler)" inCard>
              <Values label="Every letter's value" values={drawn.day.values} />
            </Folded>
          </>
        )}
      </div>
    </section>
  );
}

function Word({ label, clue, target, given }: { label: string | null; clue: string; target: number; given: Record<string, number> }) {
  return (
    <>
      {label && <p className={admin.note}>{label}</p>}
      <p className={styles.note}>
        {clue} = {target}
      </p>
      <Values label="Given letters" values={given} />
    </>
  );
}

function Values({ label, values }: { label: string; values: Record<string, number> }) {
  return (
    <ul aria-label={label} className={styles.rounds}>
      {Object.entries(values).map(([letter, value]) => (
        <li key={letter} className={kit.chip}>
          {letter.toUpperCase()} {value}
        </li>
      ))}
    </ul>
  );
}
