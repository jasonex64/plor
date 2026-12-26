"use client";

// The settings sheet (docs/milestones/M14-14a-3b-settings.md; M14 L44), opened from the shell's gear: a sheet at the
// bottom on phones and a side panel from 768px, as round 7 draws them. It holds the account (M12 12a, 12b, 12c: the
// username, once every 30 days; the display name friends see, M07 7a; Sign out; Delete account) and the settings,
// Skip the game screen (L39), saved on the account; and the theme
// (docs/milestones/M14-14b-1-themes.md; L21, L47), with links to the privacy and About pages; and the players the
// player has blocked, each with Unblock (docs/milestones/M17-profiles-and-friend-requests.md, 17a; answer 21).
//
// A modal <dialog> opened with showModal() (MDN <dialog>, SOURCES.md): the page behind is inert, focus starts on the
// first focusable element, Close, and Escape closes it. A tap on the dimmed page (the dialog's ::backdrop, outside its
// box) closes it too, when the press both starts and ends there: a text selection dragged out of a box, or a tap on the
// side panel's own border, leaves it open (closedby="any" isn't in Safari; docs/milestones/M14-14b-2c-review-items.md,
// item 26).
import { useBackdropClose } from "./backdrop";
import { ButtonLink } from "./button-link";
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import type { Friend } from "@/friends/friends";
import type { Profile, Settings, Theme } from "@/lib/profile";
import { SCHEMES } from "@/lib/schemes";
import { api } from "@/lib/api-client";
import { Folded } from "./fold";
import { errorText } from "./messages";
import kit from "./kit.module.css";
import styles from "./settings.module.css";
import { applyTheme } from "./theme";
import { useUndo } from "./undo";

export function SettingsSheet({
  opens,
  profile,
  onChanged,
  onSettings,
  onSignedOut,
}: {
  // How many times the sheet has been asked for (src/app/shell.tsx): it opens, and the blocked list is read, at each.
  opens: number;
  profile: Profile;
  // The username or display name changed: the profile is read again.
  onChanged: () => void;
  onSettings: (settings: Settings) => void;
  onSignedOut: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => dialog.current!.showModal(), [opens]);
  const close = () => dialog.current?.close();
  // Leaving the account closes the sheet first, so no modal dialog is left in the top layer.
  const signedOut = () => {
    close();
    onSignedOut();
  };
  const backdrop = useBackdropClose(close);
  // Counts the times the sheet closed: the account's forms start again closed, with no draft, the next time it opens
  // (item 27). The settings keep theirs, so a save under way finishes as it is.
  const [closings, setClosings] = useState(0);
  return (
    <dialog
      ref={dialog}
      aria-labelledby="settings-title"
      className={styles.dialog}
      onClose={() => setClosings((n) => n + 1)}
      {...backdrop}
    >
      <div className={styles.sheet}>
        <span className={styles.handle} aria-hidden="true" />
        <div className={styles.top}>
          <h2 id="settings-title" className={styles.title}>
            Settings
          </h2>
          <button type="button" className={kit.close} aria-label="Close settings" onClick={close}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <dl className={styles.fields} key={closings}>
          <Username username={profile.username} changeableAt={profile.usernameChangeableAt} onChanged={onChanged} />
          <DisplayName name={profile.displayName} onChanged={onChanged} />
        </dl>
        <Preferences settings={profile.settings} onSettings={onSettings} />
        <div>
          <Row title="About Plor" line="What it is, and its credits.">
            <ButtonLink href="/about" prefetch={false} onClick={close}>
              Open<span className="sr-only"> About Plor</span>
            </ButtonLink>
          </Row>
          <Row title="Privacy policy" line="How your data is used.">
            <ButtonLink href="/privacy" prefetch={false} onClick={close}>
              Open<span className="sr-only"> Privacy policy</span>
            </ButtonLink>
          </Row>
        </div>
        <Blocked key={opens} />
        <div className={styles.end}>
          <SignOut onSignedOut={signedOut} />
          <DeleteAccount key={closings} username={profile.username} onDeleted={signedOut} />
        </div>
      </div>
    </dialog>
  );
}

// A row of the sheet: what it is at the left, its one control at the right. Every row's control has the same column, so
// they are one size and line up (docs/milestones/M30-filled-kit.md; the human, 2026-12-24: "if it's in the same like area
// of the screen, I want it to be the same size, roughly").
function Row({ title, line, children }: { title: ReactNode; line: string; children: ReactNode }) {
  return (
    <div className={styles.row}>
      <span>
        <strong className={styles.rowTitle}>{title}</strong>
        <span className={styles.line}>{line}</span>
      </span>
      {children}
    </div>
  );
}

// A field's row: its name, its value and the button that opens its form in that row (human, 2026-10-25: "Open the
// form in place (Recommended)").
function Field({ name, value, action, editing, onEdit, children }: {
  name: string;
  value: string;
  action: string;
  editing: boolean;
  onEdit: () => void;
  children: ReactNode;
}) {
  return (
    <div className={styles.field}>
      <dt className={styles.muted}>{name}</dt>
      <dd>
        {editing ? (
          children
        ) : (
          <>
            <strong className={styles.rowTitle}>{value}</strong>
            <button type="button" onClick={onEdit}>
              {action}
              <span className="sr-only"> {name.toLowerCase()}</span>
            </button>
          </>
        )}
      </dd>
    </div>
  );
}

// Changing the username (M12 A2): once every 30 days, the first change at once. The database decides; the row says
// when the next change is allowed, and the form shows the refusal if it's tried earlier.
function Username({ username, changeableAt, onChanged }: { username: string; changeableAt: string | null; onChanged: () => void }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useRefusal();

  async function change(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api("/api/profile/username", { method: "POST", body: { username: draft } });
      setDraft("");
      setEditing(false);
      onChanged();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Field name="Username" value={username} action="Change" editing={editing} onEdit={() => setEditing(true)}>
        <form onSubmit={change}>
          <label>
            New username
            {/* Lower-cased as typed, like sign-up's box (src/app/home.tsx; M12 12f, F4). */}
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value.toLowerCase())}
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
            />
          </label>
          <button type="submit" disabled={busy}>
            Change username
          </button>{" "}
          <button type="button" disabled={busy} onClick={() => setEditing(false)}>
            Cancel
          </button>
          {error && <p role="alert">{error}</p>}
        </form>
      </Field>
      {changeableAt && (
        <p className={styles.note}>
          You can change it again on{" "}
          {new Date(changeableAt).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })}.
        </p>
      )}
    </>
  );
}

// The optional name friends see instead of the username, changeable any time (M07 7a).
function DisplayName({ name, onChanged }: { name: string | null; onChanged: () => void }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(name ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useRefusal();

  async function send(displayName: string | null) {
    setBusy(true);
    setError(null);
    try {
      await api("/api/profile/display-name", { method: "POST", body: { displayName } });
      setEditing(false);
      onChanged();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Field
      name="Display name"
      value={name ?? "Not set"}
      action={name === null ? "Set" : "Change"}
      editing={editing}
      onEdit={() => {
        setDraft(name ?? "");
        setEditing(true);
      }}
    >
      <form
        onSubmit={(event: FormEvent) => {
          event.preventDefault();
          void send(draft);
        }}
      >
        <label>
          Display name (optional; friends see it instead of your username)
          <input value={draft} onChange={(e) => setDraft(e.target.value)} />
        </label>
        <button type="submit" className={kit.primary} disabled={busy}>
          Save
        </button>{" "}
        {name !== null && (
          <>
            <button type="button" disabled={busy} onClick={() => void send(null)}>
              Clear
            </button>{" "}
          </>
        )}
        <button type="button" disabled={busy} onClick={() => setEditing(false)}>
          Cancel
        </button>
        {error && <p role="alert">{error}</p>}
      </form>
    </Field>
  );
}

const SWITCHES: { key: "skipGameScreen"; label: string; line: string }[] = [
  { key: "skipGameScreen", label: "Skip the game screen", line: "Play goes straight to question 1." },
];

// Plor's six themes (L21), each tile drawn in its own theme's background and accent through its data-theme; Follow
// device is drawn as Paper, with round 7's half-moon.
const TILES: { theme: Theme; label: string; drawn: Exclude<Theme, "device"> }[] = [
  { theme: "device", label: "Follow device", drawn: "paper" },
  { theme: "paper", label: "Paper", drawn: "paper" },
  { theme: "night", label: "Night", drawn: "night" },
  { theme: "sky", label: "Sky", drawn: "sky" },
  { theme: "moonlit", label: "Rosé Pine Moon", drawn: "moonlit" },
  { theme: "ink", label: "Ink", drawn: "ink" },
];

// The schemes borrowed from Monkeytype, dark and light apart, in a part that opens on a tap
// (docs/milestones/M31-more-colour-schemes.md). Their radios are a group of their own, so Tab reaches them while one of
// Plor's six is chosen: in one group, Tab stops only at the chosen radio.
const BORROWED = [
  { title: "Dark", schemes: SCHEMES.filter((s) => s.dark) },
  { title: "Light", schemes: SCHEMES.filter((s) => !s.dark) },
];

function Tile({ group, label, drawn, checked, onPick, children }: {
  group: string;
  label: string;
  drawn: Exclude<Theme, "device">;
  checked: boolean;
  onPick: () => void;
  children?: ReactNode;
}) {
  return (
    <label className={styles.tile}>
      <input type="radio" name={group} className="sr-only" checked={checked} onChange={onPick} />
      <span data-theme={drawn} className={styles.swatch}>
        {children}
        {label}
      </span>
    </label>
  );
}

// Round 7's switch, in its wording (provisional, L32), and its theme picker: radio buttons, so the chosen one is
// announced as checked, and drawn with a thick outline alone (L47). Each is saved as it's changed, and shown at once
// while it saves: the controls stay enabled, so a keyboard player's focus isn't lost, and a picked theme restyles the
// page straight away (docs/milestones/M14-14b-2c-review-items.md, item 33). Saves go one after another, so the last
// choice is the one kept; a refused one shows its error, and the control and the page go back to the saved value.
function Preferences({ settings, onSettings }: { settings: Settings; onSettings: (settings: Settings) => void }) {
  const [pending, setPending] = useState<Partial<Settings>>({});
  const [error, setError] = useState<string | null>(null);
  const saves = useRef<Promise<void>>(Promise.resolve());
  // Each setting's newest save, so an older one landing doesn't take a newer value off the switch (on, off, on)
  // (docs/milestones/M14-14b-22-settings-and-invites.md).
  const newest = useRef<Partial<Record<keyof Settings, number>>>({});
  const count = useRef(0);
  const shown: Settings = { ...settings, ...pending };
  // A borrowed scheme in use is named on the closed part.
  const picked = SCHEMES.find((s) => s.id === shown.theme);
  // The theme shown is the one being saved, else the account's (the frame applies the account's too, once it's saved).
  useLayoutEffect(() => applyTheme(shown.theme), [shown.theme]);

  function save(change: Partial<Settings>) {
    const mine = ++count.current;
    for (const key of Object.keys(change) as (keyof Settings)[]) newest.current[key] = mine;
    setPending((p) => ({ ...p, ...change }));
    setError(null);
    saves.current = saves.current.then(async () => {
      try {
        const r = await api<{ settings: Settings }>("/api/profile/settings", { method: "POST", body: change });
        onSettings(r.settings);
      } catch (err) {
        setError(errorText(err));
      }
      // This change is no longer pending, unless a later one of the same setting is.
      setPending((p) => {
        const left = { ...p };
        for (const key of Object.keys(change) as (keyof Settings)[]) if (newest.current[key] === mine) delete left[key];
        return left;
      });
    });
  }

  return (
    <div>
      {SWITCHES.map((s) => (
        <label key={s.key} className={styles.row}>
          <span>
            <strong className={styles.rowTitle}>{s.label}</strong>
            <span className={styles.line}>{s.line}</span>
          </span>
          <input
            type="checkbox"
            role="switch"
            className={styles.switch}
            checked={shown[s.key]}
            onChange={(e) => save({ [s.key]: e.target.checked })}
          />
        </label>
      ))}
      <fieldset className={styles.themes}>
        <legend>Theme</legend>
        <div className={styles.tiles}>
          {TILES.map((t) => (
            <Tile key={t.theme} group="theme" label={t.label} drawn={t.drawn} checked={shown.theme === t.theme} onPick={() => save({ theme: t.theme })}>
              {t.theme === "device" && <span aria-hidden="true">◐ </span>}
            </Tile>
          ))}
        </div>
        <Folded inCard title="More themes" chip={<span className={kit.chip}>{picked?.name ?? SCHEMES.length}</span>}>
          {BORROWED.map((part) => (
            <div key={part.title}>
              <h4 className={styles.kind}>{part.title}</h4>
              <div className={styles.tiles}>
                {part.schemes.map((s) => (
                  <Tile key={s.id} group="scheme" label={s.name} drawn={s.id} checked={shown.theme === s.id} onPick={() => save({ theme: s.id })} />
                ))}
              </div>
            </div>
          ))}
        </Folded>
      </fieldset>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

// An account form's refusal: in the form while it's shown; once the sheet has closed (which starts the forms again),
// in the toast's alert, so a taken name is never lost (docs/milestones/M14-14b-22-settings-and-invites.md, answer 3).
function useRefusal(): [string | null, (message: string | null) => void] {
  const undo = useUndo();
  const [error, setError] = useState<string | null>(null);
  const shown = useRef(true);
  useEffect(() => {
    shown.current = true;
    return () => {
      shown.current = false;
    };
  }, []);
  return [error, (message) => (shown.current || message === null ? setError(message) : undo.fail(message))];
}

// The players the player has blocked, read each time the sheet opens, each with Unblock (M17 17a; answer 21).
// Unblocking brings back no friendship and no request.
function Blocked() {
  const [blocked, setBlocked] = useState<Friend[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function load() {
    api<{ blocked: Friend[] }>("/api/friends/blocked", { method: "GET" }).then(
      (r) => setBlocked(r.blocked),
      (err) => setError(errorText(err)),
    );
  }
  useEffect(load, []);

  async function unblock(player: Friend) {
    setBusy(true);
    setError(null);
    try {
      await api("/api/friends/unblock", { method: "POST", body: { username: player.username } });
    } catch (err) {
      setError(errorText(err));
    } finally {
      load();
      setBusy(false);
    }
  }

  return (
    <section aria-label="Blocked players" className={styles.blocked}>
      <strong className={styles.rowTitle}>Blocked players</strong>
      {blocked && blocked.length === 0 && <span className={styles.line}>You haven&apos;t blocked anyone.</span>}
      {blocked && blocked.length > 0 && (
        <ul className={styles.blockedRows}>
          {blocked.map((p) => (
            <li key={p.username} className={styles.blockedRow}>
              <span>{p.name}</span>
              <button type="button" className={kit.link} disabled={busy} onClick={() => void unblock(p)}>
                Unblock
              </button>
            </li>
          ))}
        </ul>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}

// Signs out of this device (M12 A3).
// A post or reaction still held for Undo goes first, as signed out it would fail; if it doesn't go, the player stays
// signed in and chooses (docs/milestones/M14-14b-20-comments-and-undo.md, answers 7 and 10).
function SignOut({ onSignedOut }: { onSignedOut: () => void }) {
  const undo = useUndo();
  const [error, setError] = useState<string | null>(null);
  const [unsent, setUnsent] = useState(false);
  // One sign-out at a time: a second tap while the first waits on a send does nothing.
  const running = useRef(false);

  async function signOut(withHeld: boolean) {
    if (running.current) return;
    running.current = true;
    setError(null);
    setUnsent(false);
    try {
      if (withHeld && !(await undo.sendNow())) {
        setUnsent(true);
        return;
      }
      if (!withHeld) undo.discard();
      await api("/api/auth/sign-out", { method: "POST" });
      onSignedOut();
    } catch (err) {
      setError(errorText(err));
    } finally {
      running.current = false;
    }
  }

  return (
    <>
      <Row title="Sign out" line="On this device.">
        <button type="button" onClick={() => void signOut(true)}>
          Sign out
        </button>
      </Row>
      {unsent && (
        <div role="alert">
          <p>Your post didn&apos;t send. Try again, or sign out without it.</p>
          <p className={kit.chips}>
            <button type="button" onClick={() => void signOut(true)}>
              Try again
            </button>
            <button type="button" className={kit.link} onClick={() => void signOut(false)}>
              Sign out without it
            </button>
          </p>
        </div>
      )}
      {error && <p role="alert">{error}</p>}
    </>
  );
}

// Deleting the account (M12 12c, A4): "Delete…" opens the confirm form, whose button stays off until the box holds the
// player's own username, which the server checks again. Everything of theirs goes (A5), and this device is signed out
// (A9).
function DeleteAccount({ username, onDeleted }: { username: string; onDeleted: () => void }) {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api("/api/account/delete", { method: "POST", body: { username: typed } });
      onDeleted();
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  }

  return (
    <section aria-label="Delete account">
      <Row title={<span className={styles.dangerText}>Delete account</span>} line="You'll be asked to confirm.">
        {!open && (
          <button type="button" className={kit.danger} onClick={() => setOpen(true)}>
            Delete…
          </button>
        )}
      </Row>
      {open && (
        <form onSubmit={remove}>
          <p>
            This deletes your account and everything in it for good: your games, points, comments, reactions and friends.
            A group you made passes to its longest-standing member.
          </p>
          <label>
            Type your username to confirm
            <input value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
          </label>
          <button type="submit" className={kit.danger} disabled={busy || typed !== username}>
            Delete my account
          </button>{" "}
          <button type="button" disabled={busy} onClick={() => setOpen(false)}>
            Cancel
          </button>
          {error && <p role="alert">{error}</p>}
        </form>
      )}
    </section>
  );
}
