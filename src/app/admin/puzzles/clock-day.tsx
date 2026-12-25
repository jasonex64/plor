"use client";

// Offbeat's day on the puzzles page (docs/milestones/M23-23e-drafting-and-approving.md, 23e-1; the human's answers 51 and 55 to 57
// in M23-offbeat-on-a-clock.md; M40-draft-days-on-the-site.md): three questions, each with its wording, its list's answers by tier and six
// rare examples. In a draft each can be swapped for another list from a menu (longest unused first, with when each last appeared), given a
// wording of its own for this day, moved up or down, or have its six drawn again. Every change that needs the lists is asked of the
// server, which builds the day (src/admin/clock-days.ts); the page holds only the picks, and sends them back to be approved, where the
// server builds the day once more.
import { useState, type FormEvent, type ReactNode } from "react";
import type { ClockDayView, ClockQuestionView } from "@/admin/clock-days";
import type { DayView } from "@/admin/puzzles";
import type { ClockPick } from "@/content/clock-day";
import { api } from "@/lib/api-client";
import { GAME } from "@/platform/game";
import admin from "../admin.module.css";
import kit from "../../kit.module.css";
import type { ClockDraftDay } from "./drafts";
import { GameDay, useSending, type GameDayProps } from "./game-day";
import styles from "./puzzles.module.css";

const COLUMNS = ["#", "Question", "Change"];

const move = <T,>(items: T[], from: number, to: number): T[] => {
  const out = [...items];
  out.splice(to, 0, ...out.splice(from, 1));
  return out;
};

export function ClockDay(props: GameDayProps<DayView, ClockDraftDay>) {
  const { date, day, draft, held, onDraft } = props;
  const sending = useSending();
  const [editing, setEditing] = useState<number | null>(null);
  const [wording, setWording] = useState("");

  // The day as the server builds it, for these picks or, as `skip`, for three lists the page has not shown.
  async function build(body: { questions: ClockPick[] } | { skip: string[] }) {
    const next = await api<ClockDayView>("/api/admin/puzzles/clock", { method: "POST", body: { date, held, ...body } });
    onDraft({ ...next, shown: [...new Set([...(draft?.shown ?? []), ...next.picks.map((p) => p.category)])] });
    setEditing(null);
  }
  const change = (body: { questions: ClockPick[] }) => void sending.send(() => build(body));
  // An approved day's picks: its lists in order, with the wordings it has. Its six are drawn as they first were.
  const changeApproved = () => build({ questions: day!.questions.map((q) => ({ category: q.category, wording: q.prompt, reroll: 0 })) });
  const draftAgain = () => (draft ? build({ skip: draft.shown }) : props.onDraftAgain());

  // Up and Down change no list's answers, so the page moves the question itself: its six follow its list, not its place.
  const reorder = (from: number, to: number) => onDraft({ ...draft!, picks: move(draft!.picks, from, to), questions: move(draft!.questions, from, to) });

  function saveWording(event: FormEvent, i: number) {
    event.preventDefault();
    change({ questions: draft!.picks.map((p, j) => (j === i ? { ...p, wording: wording.trim() } : p)) });
  }

  const questionOf = (problem: string) => Number(/\bq(\d+)\b/.exec(problem)?.[1] ?? 0) - 1;
  return (
    <GameDay
      game={GAME}
      props={{ ...props, onDraftAgain: draftAgain }}
      sending={sending}
      change={changeApproved}
      general={draft ? sending.problems.filter((p) => questionOf(p) < 0) : sending.problems}
    >
      {draft && (
        <Rows
          questions={draft.questions}
          unseen={draft.unseen}
          actions={(q, i) => (
            <div className={admin.actions}>
              <label className={kit.select}>
                <span className="sr-only">Swap question {i + 1} for another list</span>
                <select
                  value=""
                  disabled={sending.busy}
                  onChange={(e) => change({ questions: draft.picks.map((p, j) => (j === i ? { category: e.target.value, reroll: 0 } : p)) })}
                >
                  <option value="">Swap</option>
                  {draft.menu
                    .filter((m) => !draft.picks.some((p) => p.category === m.category))
                    .map((m) => (
                      <option key={m.category} value={m.category}>
                        {m.prompt}, {m.when}{draft.unseen.includes(m.category) ? ", not looked through" : ""}
                      </option>
                    ))}
                </select>
              </label>
              <button
                type="button"
                className={admin.button}
                disabled={sending.busy}
                aria-label={`Edit wording of question ${i + 1}`}
                onClick={() => {
                  setWording(q.prompt);
                  setEditing(editing === i ? null : i);
                }}
              >
                Edit wording
              </button>
              <div className={styles.moves}>
                <button type="button" className={admin.button} disabled={sending.busy || i === 0} aria-label={`Move question ${i + 1} up`} onClick={() => reorder(i, i - 1)}>
                  Up
                </button>
                <button type="button" className={admin.button} disabled={sending.busy || i === draft.questions.length - 1} aria-label={`Move question ${i + 1} down`} onClick={() => reorder(i, i + 1)}>
                  Down
                </button>
              </div>
              <button
                type="button"
                className={admin.button}
                disabled={sending.busy}
                aria-label={`Re-roll the rare examples of question ${i + 1}`}
                onClick={() => change({ questions: draft.picks.map((p, j) => (j === i ? { ...p, reroll: p.reroll + 1 } : p)) })}
              >
                Re-roll
              </button>
            </div>
          )}
          below={(i) => (
            <>
              {editing === i && (
                <form className={styles.wording} onSubmit={(e) => saveWording(e, i)}>
                  <label className={admin.field}>
                    <span className="sr-only">Wording of question {i + 1}</span>
                    <input value={wording} onChange={(e) => setWording(e.target.value)} />
                  </label>
                  <p className={admin.note}>Only for this day. The list&apos;s own wording comes back the next time it is drafted.</p>
                  <div className={styles.moves}>
                    <button type="submit" className={`${kit.primary} ${admin.button}`} disabled={sending.busy || wording.trim() === ""}>
                      Save wording
                    </button>
                    <button type="button" className={admin.button} onClick={() => setEditing(null)}>
                      Cancel
                    </button>
                  </div>
                </form>
              )}
              {sending.problems
                .filter((p) => questionOf(p) === i)
                .map((p) => (
                  <p key={p} role="alert" className={admin.problem}>
                    {p}
                  </p>
                ))}
            </>
          )}
        />
      )}
      {day && draft && <h4 className={admin.cardTitle}>The approved day</h4>}
      {day && <Rows questions={day.questions} />}
    </GameDay>
  );
}

// The questions as a table, as the page's other days are: a question's wording and list, its answers by tier, its six rare
// examples, and what can be done to it when `actions` is given.
function Rows({
  questions,
  unseen,
  actions,
  below,
}: {
  questions: ClockQuestionView[];
  unseen?: string[];
  actions?: (q: ClockQuestionView, i: number) => ReactNode;
  below?: (i: number) => ReactNode;
}) {
  const columns = actions ? COLUMNS : COLUMNS.slice(0, -1);
  return (
    <table className={admin.table} role="table">
      <thead role="rowgroup" className="sr-only-on-phones">
        <tr role="row">
          {columns.map((c) => (
            <th key={c} role="columnheader">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup">
        {questions.map((q, i) => (
          <tr role="row" key={q.category} aria-label={`Question ${i + 1}: ${q.prompt}`}>
            <td role="cell" className={admin.muted} data-label="#">
              {i + 1}
            </td>
            <td role="cell" className={styles.clockQuestion} data-label="Question">
              <span className={admin.strong}>{q.prompt}</span>
              <br />
              <span className={admin.muted}>any {q.category.replaceAll("_", " ")}</span>
              {unseen?.includes(q.category) && (
                <>
                  {" "}
                  <span className={`${kit.chip} ${admin.decide}`}>List not looked through</span>
                </>
              )}
              <p className={styles.counts}>
                {q.common} common, {q.uncommon} uncommon, {q.rare} rare
              </p>
              <ul className={styles.examples} aria-label="Rare examples">
                {q.examples.map((name) => (
                  <li key={name} className={kit.chip}>
                    {name}
                  </li>
                ))}
              </ul>
              {below?.(i)}
            </td>
            {actions && (
              <td role="cell" data-label="Change">
                {actions(q, i)}
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
