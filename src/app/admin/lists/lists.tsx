"use client";

// The researched lists (docs/milestones/M23-23b-research-and-review.md, 23b-2; M43-faster-admin.md): the ones waiting for approval and the
// approved ones, each with what it holds. Ticked ones are approved at once, unread (the human, 2026-12-25: "as long as they seem okay, I
// should be able to just click approve without having to open the list"); Open shows one in place (list-page.tsx).
import { useCallback, useEffect, useId, useState, type Dispatch, type SetStateAction } from "react";
import type { ListRow } from "@/admin/lists";
import { api } from "@/lib/api-client";
import { dayText } from "../../day-text";
import { errorText } from "../../messages";
import admin from "../admin.module.css";
import { Icon } from "../icons";
import kit from "../../kit.module.css";
import board from "../../leaderboard.module.css";
import { Line, Skeleton } from "../../skeleton";
import { approveLists, Holds, ListPage } from "./list-page";
import styles from "./lists.module.css";
import { useOpenList } from "./open-list";

const listsText = (n: number) => `${n} ${n === 1 ? "list" : "lists"}`;

export function Lists({ onChanged }: { onChanged: () => void }) {
  const [lists, setLists] = useState<ListRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(
    () =>
      api<{ lists: ListRow[] }>("/api/admin/lists", { method: "GET" }).then(
        (r) => {
          setLists(r.lists);
          setError(null);
        },
        (err) => setError(errorText(err)),
      ),
    [],
  );
  useEffect(() => void load(), [load]);
  const { open, show, close } = useOpenList();
  // Held here, so a list opened to check it leaves the ticks and the tab as they were.
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const [chosenTab, setTab] = useState<Tab | null>(null);
  const changed = () => {
    void load();
    onChanged();
  };

  if (open) return <ListPage category={open} back="All lists" onBack={close} onChanged={changed} />;
  if (!lists)
    return error ? (
      <p role="alert">{error}</p>
    ) : (
      <Skeleton label="Loading the lists">
        <Line />
      </Skeleton>
    );
  return (
    <>
      {error && <p role="alert">{error}</p>}
      <Overview
        lists={lists}
        picked={picked}
        setPicked={setPicked}
        tab={chosenTab ?? (lists.some((l) => !l.seen) ? "waiting" : "approved")}
        setTab={setTab}
        onOpen={show}
        onApproved={async () => {
          await load();
          onChanged();
        }}
      />
    </>
  );
}

type Tab = "waiting" | "approved";

function Overview({ lists, picked, setPicked, tab, setTab, onOpen, onApproved }: {
  lists: ListRow[];
  picked: ReadonlySet<string>;
  setPicked: Dispatch<SetStateAction<ReadonlySet<string>>>;
  tab: Tab;
  setTab: (tab: Tab) => void;
  onOpen: (category: string) => void;
  onApproved: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const name = useId();
  const waiting = lists.filter((l) => !l.seen);
  const shown = tab === "waiting" ? waiting : lists.filter((l) => l.seen);
  // A list approved meanwhile, on its own page or in another tab, is no longer one to approve.
  const chosen = waiting.map((l) => l.category).filter((c) => picked.has(c));

  const pick = (category: string, on: boolean) =>
    setPicked((p) => {
      const next = new Set(p);
      if (on) next.add(category);
      else next.delete(category);
      return next;
    });

  async function approve() {
    setBusy(true);
    setNote(null);
    setError(null);
    try {
      await approveLists(chosen);
      setPicked(new Set());
      await onApproved();
      setNote(`${listsText(chosen.length)} approved.`);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  const tabs = [
    { id: "waiting", label: "To approve", n: waiting.length },
    { id: "approved", label: "Approved", n: lists.length - waiting.length },
  ] as const;
  return (
    <>
      <p className={admin.note}>Tick the lists that look fine and approve them together, or open one to read its answers, strike the wrong ones and try your own.</p>
      <div role="radiogroup" aria-label="Lists" className={`${board.switch} ${styles.tabs}`}>
        {tabs.map((t) => (
          <label key={t.id} className={tab === t.id ? `${board.choice} ${board.on}` : board.choice}>
            <input type="radio" name={name} checked={tab === t.id} onChange={() => setTab(t.id)} />
            {t.label} {t.n}
          </label>
        ))}
      </div>
      <section aria-label="Researched questions" className={kit.card}>
        {tab === "waiting" && waiting.length > 0 && (
          <div className={styles.bar}>
            <label className={styles.pick}>
              <input
                type="checkbox"
                checked={chosen.length === waiting.length}
                disabled={busy}
                ref={(box) => {
                  if (box) box.indeterminate = chosen.length > 0 && chosen.length < waiting.length;
                }}
                onChange={(e) => setPicked(new Set(e.target.checked ? waiting.map((l) => l.category) : []))}
              />
              <span className={admin.strong}>{chosen.length > 0 ? `${chosen.length} ticked` : "Tick all"}</span>
            </label>
            <button type="button" className={`${kit.primary} ${admin.button}`} disabled={busy || chosen.length === 0} onClick={() => void approve()}>
              <Icon name="check" /> {chosen.length > 0 ? `Approve ${listsText(chosen.length)}` : "Approve"}
            </button>
          </div>
        )}
        {error && <p role="alert">{error}</p>}
        {note && <p role="status" className={admin.strong}>{note}</p>}
        {shown.length === 0 && <p>{tab === "waiting" ? "Every list is approved." : "No list is approved yet."}</p>}
        <ul className={styles.lists}>
          {shown.map((l) => (
            <li key={l.category} aria-label={l.prompt} className={styles.list}>
              {l.seen ? (
                <div className={styles.pick}>
                  <Question list={l} />
                </div>
              ) : (
                <label className={styles.pick}>
                  <input type="checkbox" checked={picked.has(l.category)} disabled={busy} onChange={(e) => pick(l.category, e.target.checked)} />
                  <Question list={l} />
                </label>
              )}
              <button type="button" className={admin.button} onClick={() => onOpen(l.category)}>
                Open<span className="sr-only"> {l.prompt}</span> <Icon name="open" />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function Question({ list: l }: { list: ListRow }) {
  return (
    <span>
      <span className={admin.strong}>{l.prompt}</span>
      <br />
      <span className={admin.muted}>
        <Holds list={l} />
        {l.seen && ` · approved ${dayText(l.seen)}`}
      </span>
    </span>
  );
}
