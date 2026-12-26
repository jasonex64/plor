"use client";

// One researched list (docs/milestones/M23-23b-research-and-review.md, 23b-2; the human's answers 25, 29 and 30 in
// M23-offbeat-on-a-clock.md), opened from the Lists page or from the day that asks it on the Puzzles page (M43): Approve, a typed answer
// tried, then the doubtful answers and the brands, then every answer behind a search. An answer can be struck (Undo works until
// midnight), an answer added, or an answer given another tier (23e-2; Undo works until the file holds it); the texts players typed on
// its clock days that are on no list wait to be added or dismissed. Built from the admin's own pieces: the table and a page of 20
// answers. The database calls an approved list "seen", its word from before M43.
import { useCallback, useEffect, useState, type ReactNode } from "react";
import type { AnswerView, ListRow, ListView, Unlisted } from "@/admin/lists";
import { POOL_PAGE_SIZE } from "@/config/tunables";
import type { ListTier } from "@/content/list";
import { normalize } from "@/content/puzzle";
import { api } from "@/lib/api-client";
import { dayText } from "../../day-text";
import { errorText } from "../../messages";
import admin from "../admin.module.css";
import { Icon } from "../icons";
import { Table } from "../table";
import { Dropdown } from "../../dropdown";
import kit from "../../kit.module.css";
import { Line, Skeleton } from "../../skeleton";
import styles from "./lists.module.css";
import { TryAnswer } from "./try-answer";

type Edit = { action: "strike" | "unstrike" | "add" | "dismiss" | "untier"; name: string } | { action: "tier"; name: string; tier: ListTier };

const TIER_NAMES: ListTier[] = ["common", "uncommon", "rare"];

const count = (n: number) => n.toLocaleString("en-US");

// Approves lists as they are, all or none.
export const approveLists = (categories: string[]) => api("/api/admin/lists", { method: "POST", body: { action: "seen", categories } });

// What a list holds, in a line. Every list is checked twice before it is used; one that isn't yet says so.
export function Holds({ list: l }: { list: ListRow }) {
  return (
    <>
      {count(l.answers)} answers · {count(l.borderline)} doubtful · {count(l.brand)} {l.brand === 1 ? "brand" : "brands"}{l.passes < 2 && " · not checked twice"}
    </>
  );
}

// back: where Back goes, as its button names it. onChanged: the list was approved or changed.
export function ListPage({ category, back: place, onBack, onChanged }: { category: string; back: string; onBack: () => void; onChanged: () => void }) {
  const [view, setView] = useState<ListView | null>(null);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    () => api<ListView>(`/api/admin/lists?${new URLSearchParams({ category })}`, { method: "GET" }).then(setView),
    [category],
  );
  useEffect(() => {
    load().catch((err) => setError(errorText(err)));
  }, [load]);

  async function send(work: () => Promise<unknown>): Promise<boolean> {
    setBusy(true);
    setError(null);
    try {
      await work();
      await load();
      onChanged();
      return true;
    } catch (err) {
      setError(errorText(err));
      return false;
    } finally {
      setBusy(false);
    }
  }

  const change = (edit: Edit) => send(() => api("/api/admin/lists", { method: "POST", body: { ...edit, category } }));

  const back = (
    <div>
      <button type="button" className={admin.button} onClick={onBack}>
        <Icon name="back" /> {place}
      </button>
    </div>
  );
  if (!view)
    return (
      <div className={styles.page}>
        {back}
        {error ? (
          <p role="alert">{error}</p>
        ) : (
          <Skeleton label="Loading the list">
            <Line />
          </Skeleton>
        )}
      </div>
    );
  const { list, answers } = view;
  const needle = normalize(query);
  const found = answers.filter((a) => normalize(a.name).includes(needle));
  const changed = answers.filter((a) => a.struck || a.added || a.tierWas);
  return (
    <div className={styles.page}>
      {back}
      <section aria-label={list.prompt} className={kit.card}>
        <div className={admin.cardHead}>
          <div>
            <h3 className={admin.cardTitle}>{list.prompt}</h3>
            <p className={admin.note}>
              <Holds list={list} />
            </p>
          </div>
          {list.seen ? (
            <span className={`${kit.chip} ${kit.safe}`}>
              <Icon name="check" /> Approved {dayText(list.seen)}
            </span>
          ) : (
            <button type="button" className={`${kit.primary} ${admin.button}`} disabled={busy} onClick={() => void send(() => approveLists([category]))}>
              <Icon name="check" /> Approve list
            </button>
          )}
        </div>
        <p className={admin.note}>
          A strike counts from midnight Pacific, and Undo works until then. An added answer counts from the next day, and a new tier in the next day you approve.
        </p>
      </section>
      {/* Stays in sight: a change can be made far down a long list. */}
      {error && (
        <p role="alert" className={admin.error}>
          {error}
        </p>
      )}
      <TryAnswer category={category} answers={answers} busy={busy} onAdd={(name) => change({ action: "add", name })} />
      {changed.length > 0 && <Answers label="Changed by you" answers={changed} busy={busy} change={change} />}
      <Typed unlisted={view.unlisted} busy={busy} change={change} />
      <Answers label="Doubtful answers" answers={answers.filter((a) => a.borderline)} empty="No doubtful answers." busy={busy} change={change} />
      <Answers label="Brands" answers={answers.filter((a) => a.brand)} empty="No brands." busy={busy} change={change} />
      <Answers label="All answers" answers={found} empty="No answer has that in its name." busy={busy} change={change} find={needle}>
        <div className={admin.search}>
          <label className={admin.field}>
            <Icon name="search" />
            <span className="sr-only">Part of an answer&rsquo;s name</span>
            <input value={query} placeholder="Part of any name" onChange={(e) => setQuery(e.target.value)} />
          </label>
        </div>
      </Answers>
    </div>
  );
}

const TYPED_HEAD = ["Text", "Players", "Change"];

// What players typed on this list's clock days that no list has, most players first. A text can be added to the list
// or dismissed, which keeps it from showing again however many more players type it. Guests' texts are not kept.
function Typed({ unlisted, busy, change }: { unlisted: Unlisted[]; busy: boolean; change: (edit: Edit) => Promise<boolean> }) {
  const [shown, setShown] = useState(POOL_PAGE_SIZE);
  return (
    <section aria-label="Typed on no list" className={kit.card}>
      <h3 className={admin.cardTitle}>
        Typed, on no list <span className={admin.muted}>{count(unlisted.length)}</span>
      </h3>
      <p className={admin.note}>Texts signed-in players typed on this question that no list has, the most typed first. Add one to the list, or dismiss it.</p>
      {unlisted.length === 0 ? (
        <p>No text is waiting.</p>
      ) : (
        <Table head={TYPED_HEAD}>
          {unlisted.slice(0, shown).map((u) => (
            <tr role="row" key={u.text} aria-label={u.text}>
              <td role="cell" className={admin.strong} data-label={TYPED_HEAD[0]}>{u.name}</td>
              <td role="cell" data-label={TYPED_HEAD[1]}>{count(u.players)}</td>
              <td role="cell">
                <div className={admin.actions}>
                  <button type="button" className={admin.button} disabled={busy} onClick={() => void change({ action: "add", name: u.name })}>
                    <Icon name="add" /> Add<span className="sr-only"> {u.name}</span>
                  </button>
                  <button type="button" className={admin.button} disabled={busy} onClick={() => void change({ action: "dismiss", name: u.text })}>
                    <Icon name="close" /> Dismiss<span className="sr-only"> {u.name}</span>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      )}
      {shown < unlisted.length && (
        <button type="button" className={kit.link} onClick={() => setShown(shown + POOL_PAGE_SIZE)}>
          Show more ({count(shown)} of {count(unlisted.length)})
        </button>
      )}
    </section>
  );
}

const ANSWER_HEAD = ["Answer", "Tier", "Tags", "Change"];

// One card of answers. find: what its search holds, so another search starts at the top.
function Answers({ label, answers, empty, busy, change, find = "", children }: {
  label: string;
  answers: AnswerView[];
  empty?: string;
  busy: boolean;
  change: (edit: Edit) => Promise<boolean>;
  find?: string;
  children?: ReactNode;
}) {
  return (
    <section aria-label={label} className={kit.card}>
      <h3 className={admin.cardTitle}>
        {label} <span className={admin.muted}>{count(answers.length)}</span>
      </h3>
      {children}
      {answers.length === 0 ? <p>{empty}</p> : <AnswerTable key={find} answers={answers} busy={busy} change={change} />}
    </section>
  );
}

// The answers a page at a time (POOL_PAGE_SIZE).
function AnswerTable({ answers, busy, change }: { answers: AnswerView[]; busy: boolean; change: (edit: Edit) => Promise<boolean> }) {
  const [shown, setShown] = useState(POOL_PAGE_SIZE);
  return (
    <>
      <Table head={ANSWER_HEAD} className={styles.answers}>
        {answers.slice(0, shown).map((a) => (
          <AnswerRow key={a.name} answer={a} busy={busy} change={change} />
        ))}
      </Table>
      {shown < answers.length && (
        <button type="button" className={kit.link} onClick={() => setShown(shown + POOL_PAGE_SIZE)}>
          Show more ({count(shown)} of {count(answers.length)})
        </button>
      )}
    </>
  );
}

// Every part has a place of its own, the same in every row (lists.module.css, .answers): Strike and its Undo share one, the tier's menu
// and what stands in for it another. What an answer always is comes before what was done to it, so a strike moves no other tag.
function AnswerRow({ answer: a, busy, change }: { answer: AnswerView; busy: boolean; change: (edit: Edit) => Promise<boolean> }) {
  return (
    <tr role="row" aria-label={a.name}>
      <td role="cell" className={admin.strong} data-label={ANSWER_HEAD[0]}>
        {a.struck ? <s>{a.name}</s> : a.name}
      </td>
      <td role="cell" className={admin.muted} data-label={ANSWER_HEAD[1]}>{a.tier}</td>
      <td role="cell" className={styles.tags}>
        {a.borderline && <span className={`${kit.chip} ${admin.decide}`}>Doubtful</span>}
        {a.brand && <span className={kit.chip}>Brand</span>}
        {a.struck && <span className={kit.chip}>Struck</span>}
        {a.added && <span className={kit.chip}>Added</span>}
        {a.tierWas && (
          <>
            <span className={kit.chip}>Was {a.tierWas}</span>
            <button type="button" className={admin.button} disabled={busy} onClick={() => void change({ action: "untier", name: a.name })}>
              <Icon name="undo" /> Undo<span className="sr-only"> the tier change of {a.name}</span>
            </button>
          </>
        )}
      </td>
      <td role="cell" className={styles.change}>
        {!a.struck && (
          <button type="button" className={admin.button} disabled={busy} onClick={() => void change({ action: "strike", name: a.name })}>
            <Icon name="strike" /> Strike<span className="sr-only"> {a.name}</span>
          </button>
        )}
        {a.struck?.undoUntil && (
          <button type="button" className={admin.button} disabled={busy} onClick={() => void change({ action: "unstrike", name: a.name })}>
            <Icon name="undo" /> Undo<span className="sr-only"> striking {a.name}</span>
          </button>
        )}
        {a.struck && <span className={styles.until}>{a.struck.undoUntil ? "Until midnight" : "Not an answer now"}</span>}
        {!a.struck && !a.added && (
          <Dropdown
            label={`Tier of ${a.name}`}
            value={a.tier}
            disabled={busy}
            choices={TIER_NAMES.map((t) => ({ value: t, name: t }))}
            onPick={(tier) => {
              if (tier !== a.tier) void change({ action: "tier", name: a.name, tier });
            }}
          />
        )}
      </td>
    </tr>
  );
}
