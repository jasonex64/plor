"use client";

// Tilt's day on the puzzles page (docs/milestones/M28-letter-values.md, 28a). The admin plays too, so the letters' values show only on a
// tap; an approved day's aren't sent here at all, so such a day can be drafted again but not changed.
import type { LetterValuesDayView, LetterValuesDraw } from "@/admin/letter-values-day";
import { LETTER_VALUES } from "@/platform/game";
import { Folded } from "../../fold";
import kit from "../../kit.module.css";
import admin from "../admin.module.css";
import { GameDay, useSending, type GameDayProps } from "./game-day";
import styles from "./puzzles.module.css";

export function LetterValuesDay(props: GameDayProps<LetterValuesDayView, LetterValuesDraw>) {
  const { day, draft } = props;
  return (
    <GameDay game={LETTER_VALUES} props={props} sending={useSending()}>
      {draft && (
        <>
          <Word
            clue={draft.day.clue}
            target={draft.target}
            given={Object.fromEntries(draft.day.given.map((letter) => [letter, draft.day.values[letter]]))}
          />
          <p className={admin.note}>{draft.works.toLocaleString("en-US")} everyday words work.</p>
          {/* A new draft closes them again. */}
          <Folded key={JSON.stringify(draft.day)} title="Every letter's value (a spoiler)" inCard>
            <Values label="Every letter's value" values={draft.day.values} />
          </Folded>
        </>
      )}
      {day && draft && <h4 className={admin.cardTitle}>The approved day</h4>}
      {day && <Word clue={day.clue} target={day.target} given={day.given} />}
    </GameDay>
  );
}

function Word({ clue, target, given }: { clue: string; target: number; given: Record<string, number> }) {
  return (
    <>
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
