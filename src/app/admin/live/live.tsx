"use client";

// What the live games are played with (docs/milestones/M33-33d-live-games-admin.md): a switch between the two games;
// Biggest Fan's categories, the ones its players wrote first, each to add as it is or reworded, or to dismiss; Planted's
// clippings. Each can be edited in its own row, added and removed. A change counts from the next match started. Built from
// the admin's own pieces: the table, a page of 20, the search row.
import { useCallback, useEffect, useId, useState, type FormEvent, type ReactNode } from "react";
import type { CategoryRow, ClippingRow, LiveContent, LiveEdit, Suggestion } from "@/admin/live-games";
import { FAVORITES_TEXT_MAX_LENGTH, PLANTED_BODY_MAX_LENGTH, PLANTED_HEAD_MAX_LENGTH, POOL_PAGE_SIZE } from "@/config/tunables";
import { api } from "@/lib/api-client";
import board from "../../leaderboard.module.css";
import kit from "../../kit.module.css";
import { errorText } from "../../messages";
import { Line, Skeleton } from "../../skeleton";
import admin from "../admin.module.css";
import { Icon } from "../icons";
import { Table } from "../table";
import styles from "./live.module.css";

type Change = (edit: LiveEdit) => Promise<boolean>;
type Part<T> = { rows: T[]; busy: boolean; change: Change };

const GAMES = [
  { id: "fan", name: "Biggest Fan" },
  { id: "planted", name: "Planted" },
] as const;

export function LiveGames() {
  const [content, setContent] = useState<LiveContent | null>(null);
  const [game, setGame] = useState<(typeof GAMES)[number]["id"]>("fan");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const name = useId();

  const choose = (id: typeof game) => {
    setGame(id);
    setError(null);
  };

  const load = useCallback(() => api<LiveContent>("/api/admin/live", { method: "GET" }).then(setContent), []);
  useEffect(() => {
    load().catch((err) => setError(errorText(err)));
  }, [load]);

  const change: Change = async (edit) => {
    setBusy(true);
    setError(null);
    try {
      await api("/api/admin/live", { method: "POST", body: edit });
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
      return false;
    }
    // The change is made, whether or not the page can be read again.
    await load().catch((err) => setError(errorText(err)));
    setBusy(false);
    return true;
  };

  return (
    <>
      <div role="radiogroup" aria-label="Game" className={`${board.switch} ${styles.games}`}>
        {GAMES.map((g) => (
          <label key={g.id} className={game === g.id ? `${board.choice} ${board.on}` : board.choice}>
            <input type="radio" name={name} checked={game === g.id} onChange={() => choose(g.id)} />
            {g.name}
          </label>
        ))}
      </div>
      {/* Stays in sight: a change can be made far down a long list. */}
      {error && (
        <p role="alert" className={admin.error}>
          {error}
        </p>
      )}
      {!content && !error && (
        <Skeleton label="Loading the live games">
          <Line />
        </Skeleton>
      )}
      {content && game === "fan" && (
        <>
          <Suggestions rows={content.suggestions} busy={busy} change={change} />
          <Categories rows={content.categories} busy={busy} change={change} />
        </>
      )}
      {content && game === "planted" && <Clippings rows={content.clippings} busy={busy} change={change} />}
    </>
  );
}

const count = (n: number) => n.toLocaleString("en-US");
const holds = (text: string, query: string) => text.toLowerCase().includes(query.trim().toLowerCase());

// The first rows of a list, 20 at a time. Its owner gives it a key, so another search starts at the top.
function Shown<T>({ rows, children }: { rows: T[]; children: (rows: T[]) => ReactNode }) {
  const [shown, setShown] = useState(POOL_PAGE_SIZE);
  return (
    <>
      {children(rows.slice(0, shown))}
      {shown < rows.length && (
        <button type="button" className={kit.link} onClick={() => setShown(shown + POOL_PAGE_SIZE)}>
          Show more ({count(shown)} of {count(rows.length)})
        </button>
      )}
    </>
  );
}

function Search({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <div className={admin.search}>
      <label className={admin.field}>
        <Icon name="search" />
        <span className="sr-only">{label}</span>
        <input value={value} placeholder={label} onChange={(e) => onChange(e.target.value)} />
      </label>
    </div>
  );
}

// A row's two ways out, each with whose row it is for a screen reader. Remove asks first, in its place.
function EditOrRemove({ name, busy, onEdit, onRemove }: { name: string; busy: boolean; onEdit: () => void; onRemove: () => void }) {
  const [asking, setAsking] = useState(false);
  const hidden = <span className="sr-only"> {name}</span>;
  return (
    <div className={admin.actions}>
      {asking ? (
        <>
          <button type="button" className={`${kit.danger} ${admin.button}`} disabled={busy} onClick={onRemove}>
            <Icon name="remove" /> Yes, remove{hidden}
          </button>
          <button type="button" className={admin.button} autoFocus onClick={() => setAsking(false)}>
            Cancel<span className="sr-only"> removing {name}</span>
          </button>
        </>
      ) : (
        <>
          <button type="button" className={admin.button} disabled={busy} onClick={onEdit}>
            <Icon name="edit" /> Edit{hidden}
          </button>
          <button type="button" className={admin.button} disabled={busy} onClick={() => setAsking(true)}>
            <Icon name="remove" /> Remove…{hidden}
          </button>
        </>
      )}
    </div>
  );
}

// One category being written: a new one, or in a row, another wording. save answers whether it was kept.
function CategoryForm({ label, button, start = "", busy, save, onCancel }: {
  label: string;
  button: string;
  start?: string;
  busy: boolean;
  save: (text: string) => Promise<boolean>;
  onCancel?: () => void;
}) {
  const [text, setText] = useState(start);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (await save(text)) setText("");
  }
  return (
    <form onSubmit={submit} className={`${admin.search} ${styles.form}`}>
      <label className={admin.field}>
        <span className="sr-only">{label}</span>
        <input value={text} maxLength={FAVORITES_TEXT_MAX_LENGTH} placeholder={label} autoFocus={onCancel !== undefined} onChange={(e) => setText(e.target.value)} />
      </label>
      <button type="submit" className={admin.button} disabled={busy || text.trim() === ""}>
        {button}
      </button>
      {onCancel && (
        <button type="button" className={admin.button} onClick={onCancel}>
          Cancel
        </button>
      )}
    </form>
  );
}

const SUGGESTION_HEAD = ["Category", "Written", "Picked", "Change"];

function Suggestions({ rows, busy, change }: Part<Suggestion>) {
  const [editing, setEditing] = useState<string | null>(null);
  return (
    <section aria-label="Written by players" className={kit.card}>
      <h3 className={admin.cardTitle}>
        Written by players {rows.length > 0 && <span className={`${kit.chip} ${admin.decide}`}>{count(rows.length)}</span>}
      </h3>
      <p className={admin.note}>
        Categories players typed in themselves, the most picked first. Add one to give it to every room, reword it first if it needs it, or dismiss it. Who typed one
        isn&apos;t kept.
      </p>
      {rows.length === 0 ? (
        <p>Nothing new from players.</p>
      ) : (
        <Shown rows={rows}>
          {(some) => (
            <Table head={SUGGESTION_HEAD}>
              {some.map((s) => (
                <tr role="row" key={s.text} aria-label={s.text}>
                  <td role="cell" className={admin.strong} data-label={SUGGESTION_HEAD[0]}>
                    {editing === s.text ? (
                      <CategoryForm
                        label={`Another wording for ${s.text}`}
                        button="Add"
                        start={s.text}
                        busy={busy}
                        save={(text) => change({ action: "add_category", text, suggestion: s.text })}
                        onCancel={() => setEditing(null)}
                      />
                    ) : (
                      s.text
                    )}
                  </td>
                  <td role="cell" data-label={SUGGESTION_HEAD[1]}>{count(s.written)}</td>
                  <td role="cell" data-label={SUGGESTION_HEAD[2]}>{count(s.picked)}</td>
                  <td role="cell">
                    {editing !== s.text && (
                      <div className={admin.actions}>
                        <button type="button" className={admin.button} disabled={busy} onClick={() => void change({ action: "add_category", text: s.text, suggestion: s.text })}>
                          <Icon name="add" /> Add<span className="sr-only"> {s.text}</span>
                        </button>
                        <button type="button" className={admin.button} disabled={busy} onClick={() => setEditing(s.text)}>
                          <Icon name="edit" /> Reword<span className="sr-only"> {s.text}</span>
                        </button>
                        <button type="button" className={admin.button} disabled={busy} onClick={() => void change({ action: "dismiss_suggestion", text: s.text })}>
                          <Icon name="close" /> Dismiss<span className="sr-only"> {s.text}</span>
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </Table>
          )}
        </Shown>
      )}
    </section>
  );
}

const CATEGORY_HEAD = ["Category", "Change"];

function Categories({ rows, busy, change }: Part<CategoryRow>) {
  const [editing, setEditing] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const found = rows.filter((c) => holds(c.text, query));
  return (
    <section aria-label="Categories" className={kit.card}>
      <h3 className={admin.cardTitle}>
        Categories <span className={admin.muted}>{count(rows.length)}</span>
      </h3>
      <p className={admin.note}>The ones the game offers beside the players&apos; own. A change counts from the next match started.</p>
      <CategoryForm label="Add a category" button="Add" busy={busy} save={(text) => change({ action: "add_category", text })} />
      <Search label="Find a category" value={query} onChange={setQuery} />
      {found.length === 0 ? (
        <p>No category has that in it.</p>
      ) : (
        <Shown rows={found} key={query}>
          {(some) => (
            <Table head={CATEGORY_HEAD}>
              {some.map((c) => (
                <tr role="row" key={c.id} aria-label={c.text}>
                  <td role="cell" className={admin.strong} data-label={CATEGORY_HEAD[0]}>
                    {editing === c.id ? (
                      <CategoryForm
                        label={`Another wording for ${c.text}`}
                        button="Save"
                        start={c.text}
                        busy={busy}
                        save={async (text) => {
                          const kept = await change({ action: "edit_category", id: c.id, text });
                          if (kept) setEditing(null);
                          return kept;
                        }}
                        onCancel={() => setEditing(null)}
                      />
                    ) : (
                      c.text
                    )}
                  </td>
                  <td role="cell">
                    {editing !== c.id && (
                      <EditOrRemove name={c.text} busy={busy} onEdit={() => setEditing(c.id)} onRemove={() => void change({ action: "remove_category", id: c.id })} />
                    )}
                  </td>
                </tr>
              ))}
            </Table>
          )}
        </Shown>
      )}
    </section>
  );
}

// A story with each player's gap as a chip.
const withGaps = (body: string) =>
  body.split(/(\{[ABC]\})/).map((piece, i) =>
    i % 2 ? (
      <span key={i} className={kit.chip}>
        {piece[1]}
      </span>
    ) : (
      piece
    ),
  );

function ClippingForm({ start, busy, save, onCancel }: {
  start?: ClippingRow;
  busy: boolean;
  save: (head: string, body: string) => Promise<boolean>;
  onCancel: () => void;
}) {
  const [head, setHead] = useState(start?.head ?? "");
  const [body, setBody] = useState(start?.body ?? "");
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (await save(head, body)) onCancel();
  }
  return (
    <form onSubmit={submit} className={styles.clipping} aria-label={start ? `Edit ${start.head}` : "New clipping"}>
      <label>
        Headline
        <input value={head} maxLength={PLANTED_HEAD_MAX_LENGTH} autoFocus onChange={(e) => setHead(e.target.value)} />
      </label>
      <label>
        Story
        <textarea value={body} maxLength={PLANTED_BODY_MAX_LENGTH} onChange={(e) => setBody(e.target.value)} />
      </label>
      <p className={admin.note}>
        Put {"{A}"}, {"{B}"} and {"{C}"} where players&apos; sentences go, once each and in that order. {"{C}"} is only used by a group of three, so the story has to read fine
        without it. {count(body.length)} of {PLANTED_BODY_MAX_LENGTH} characters.
      </p>
      <div className={styles.buttons}>
        <button type="submit" className={`${kit.primary} ${admin.button}`} disabled={busy || head.trim() === "" || body.trim() === "" || (head === start?.head && body === start?.body)}>
          Save
        </button>
        <button type="button" className={admin.button} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

const NEW = "new";

function Clippings({ rows, busy, change }: Part<ClippingRow>) {
  const [editing, setEditing] = useState<number | typeof NEW | null>(null);
  const [query, setQuery] = useState("");
  const found = rows.filter((c) => holds(`${c.head} ${c.body}`, query));
  const close = () => setEditing(null);
  return (
    <section aria-label="Clippings" className={kit.card}>
      <h3 className={admin.cardTitle}>
        Clippings <span className={admin.muted}>{count(rows.length)}</span>
      </h3>
      <p className={admin.note}>The news stories players write into, newest first. A change counts from the next match started; one being played keeps its stories.</p>
      {editing === NEW ? (
        <ClippingForm busy={busy} save={(head, body) => change({ action: "add_clipping", head, body })} onCancel={close} />
      ) : (
        <div>
          <button type="button" className={admin.button} onClick={() => setEditing(NEW)}>
            <Icon name="add" /> New clipping
          </button>
        </div>
      )}
      <Search label="Find a clipping" value={query} onChange={setQuery} />
      {found.length === 0 ? (
        <p>No clipping has that in it.</p>
      ) : (
        <Shown rows={found} key={query}>
          {(some) => (
            <ul className={kit.rows}>
              {some.map((c) => (
                <li key={c.id} aria-label={c.head} className={`${kit.row} ${styles.story}`}>
                  {editing === c.id ? (
                    <ClippingForm start={c} busy={busy} save={(head, body) => change({ action: "edit_clipping", id: c.id, head, body })} onCancel={close} />
                  ) : (
                    <>
                      <div className={styles.words}>
                        <h4>{c.head}</h4>
                        <p>{withGaps(c.body)}</p>
                      </div>
                      <EditOrRemove name={c.head} busy={busy} onEdit={() => setEditing(c.id)} onRemove={() => void change({ action: "remove_clipping", id: c.id })} />
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Shown>
      )}
    </section>
  );
}
