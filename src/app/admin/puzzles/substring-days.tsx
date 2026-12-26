"use client";

// Fragments' day on the puzzles page (docs/milestones/M16-16c-a-day-of-game-2.md, 16c-2; M40-draft-days-on-the-site.md): the seven sets of
// letters, each with how many words hold it, and the bonus letter. In a draft each can be drawn again on its own.
import { substringContent, type SubstringDayView, type SubstringDraft } from "@/admin/substring-sets";
import { api } from "@/lib/api-client";
import { SUBSTRINGS } from "@/platform/game";
import { ButtonLink } from "../../button-link";
import { FORWARD } from "../../slide";
import admin from "../admin.module.css";
import { Icon } from "../icons";
import { GameDay, useSending, type GameDayProps } from "./game-day";
import styles from "./puzzles.module.css";

export function SubstringDay(props: GameDayProps<SubstringDayView, SubstringDraft>) {
  const { date, day, draft, held, onDraft } = props;
  const sending = useSending();
  const redraw = (which: number | "bonus") =>
    void sending.send(async () => onDraft((await api<{ day: SubstringDraft }>("/api/admin/puzzles/substrings/redraw", { method: "POST", body: { day: substringContent(draft!), which, held } })).day));
  const change = async () => onDraft({ date, rounds: day!.rounds, bonusLetter: day!.bonusLetter });
  return (
    <GameDay
      game={SUBSTRINGS}
      props={props}
      sending={sending}
      change={change}
      // A test run plays the approved day (docs/milestones/M15-15f-fragments-test-run.md, 15f-2).
      more={
        day && (
          <ButtonLink href={`/admin/test2/${date}`} transitionTypes={FORWARD}>
            Play test
          </ButtonLink>
        )
      }
    >
      {draft && <Sets sets={draft} busy={sending.busy} redraw={redraw} />}
      {day && draft && <h4 className={admin.cardTitle}>The approved day</h4>}
      {day && <Sets sets={day} />}
    </GameDay>
  );
}

function Sets({ sets, busy, redraw }: { sets: SubstringDraft; busy?: boolean; redraw?: (which: number | "bonus") => void }) {
  const button = (which: number | "bonus", what: string) =>
    redraw && (
      <button type="button" className={admin.button} disabled={busy} aria-label={`Draw ${what} again`} onClick={() => redraw(which)}>
        <Icon name="again" /> Draw again
      </button>
    );
  return (
    <>
      <ol className={styles.sets} aria-label="Letters">
        {sets.rounds.map(({ letters, words, everyday }, i) => (
          <li key={letters}>
            <b>{letters}</b>
            <span className={admin.muted}>
              {words.toLocaleString("en-US")} words, {everyday.toLocaleString("en-US")} everyday
            </span>
            {button(i, letters)}
          </li>
        ))}
      </ol>
      <div className={styles.bonus}>
        <span>Bonus letter {sets.bonusLetter}</span>
        {button("bonus", "the bonus letter")}
      </div>
    </>
  );
}
