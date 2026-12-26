"use client";

// A typed answer tried on a list without playing a day (docs/milestones/M43-faster-admin.md): the server judges it as a run does
// (src/admin/lists.ts, tryTyped), and what isn't an answer of its own can be added.
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import type { AnswerView, Tried } from "@/admin/lists";
import { TYPED_ANSWER_MAX_LENGTH } from "@/config/tunables";
import { normalize } from "@/content/puzzle";
import { api } from "@/lib/api-client";
import { errorText } from "../../messages";
import admin from "../admin.module.css";
import { Icon } from "../icons";
import kit from "../../kit.module.css";
import styles from "./lists.module.css";

// answers: the list as it stands; once it changes, the text last tried is judged again.
export function TryAnswer({ category, answers, busy, onAdd }: { category: string; answers: AnswerView[]; busy: boolean; onAdd: (name: string) => Promise<boolean> }) {
  const [typed, setTyped] = useState("");
  const [result, setResult] = useState<{ typed: string; tried: Tried } | null>(null);
  const [trying, setTrying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const last = useRef<string | null>(null);
  const judge = useCallback(async (text: string) => {
    last.current = text;
    try {
      const { tried } = await api<{ tried: Tried }>(`/api/admin/lists/try?${new URLSearchParams({ category, typed: text })}`, { method: "GET" });
      setResult({ typed: text, tried });
      setError(null);
    } catch (err) {
      setResult(null);
      setError(errorText(err));
    } finally {
      setTrying(false);
    }
  }, [category]);
  useEffect(() => {
    if (last.current !== null) void judge(last.current);
  }, [answers, judge]);
  function submit(event: FormEvent) {
    event.preventDefault();
    setTrying(true);
    void judge(typed.trim());
  }

  return (
    <section aria-label="Try an answer" className={kit.card}>
      <h3 className={admin.cardTitle}>Try an answer</h3>
      <p className={admin.note}>Type what a player might. The game&apos;s own check says what it counts as from tomorrow, typos included.</p>
      <form onSubmit={submit} className={admin.search}>
        <label className={admin.field}>
          <Icon name="search" />
          <span className="sr-only">An answer to try</span>
          <input value={typed} maxLength={TYPED_ANSWER_MAX_LENGTH} placeholder="Type an answer" autoComplete="off" autoCapitalize="none" spellCheck={false} onChange={(e) => setTyped(e.target.value)} />
        </label>
        <button type="submit" className={admin.button} disabled={trying || normalize(typed) === ""}>
          Try
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
      <div role="status">
        {result && (
          <div className={styles.result}>
            <Verdict {...result} />
            {result.tried.how !== "exact" && (
              <button type="button" className={admin.button} disabled={busy || trying} onClick={() => void onAdd(result.typed)}>
                <Icon name="add" /> Add “{result.typed}”
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function Verdict({ typed, tried }: { typed: string; tried: Tried }) {
  if (tried.how === "none")
    return (
      <p className={styles.verdict}>
        <span className={`${kit.chip} ${kit.danger}`}>Not on the list</span> “{typed}” isn&apos;t an answer, nor a typo the game would fix.
      </p>
    );
  if (tried.how === "tied")
    return (
      <p className={styles.verdict}>
        <span className={`${kit.chip} ${kit.danger}`}>Too close to call</span> “{typed}” is a letter away from <b>{tried.names.join(", ")}</b>, so the game refuses it
        rather than guess.
      </p>
    );
  // An answer goes by several names; the one matched shows when it isn't the answer's own.
  const via = tried.read === normalize(tried.name) ? null : tried.read;
  return (
    <p className={styles.verdict}>
      <span className={`${kit.chip} ${kit.safe}`}>{tried.how === "exact" ? "On the list" : "Typo fixed"}</span> “{typed}” counts as <b>{tried.name}</b>
      {via && <> (it also goes by “{via}”)</>}, <span className={admin.muted}>{tried.tier}</span>.
    </p>
  );
}
