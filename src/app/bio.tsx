"use client";

// The bio (docs/milestones/M38-bios.md): what a player wrote about themself, under their name on Me and on their profile, and
// the form that writes it, on Me only. The form is a card of its own under the header, as the header can wear a frame whose
// colours a field isn't drawn for (src/app/frame.module.css).
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { BIO_MAX_LENGTH } from "@/config/tunables";
import { api } from "@/lib/api-client";
import styles from "./bio.module.css";
import kit from "./kit.module.css";
import { errorText } from "./messages";
import { Count } from "./post-box";

// The header's own line under the picture and the name. children: Me's button. dir="auto": a bio in Arabic or Hebrew reads
// from its own side.
export function Bio({ text, children }: { text: string | null; children?: ReactNode }) {
  if (text === null && !children) return null;
  return (
    <div className={styles.about}>
      {text !== null && (
        <p className={styles.bio} dir="auto">
          {text}
        </p>
      )}
      {children}
    </div>
  );
}

// back: the form has just closed, so the keyboard's place comes back to the button that opened it.
export function EditBio({ bio, back, onEdit }: { bio: string | null; back: boolean; onEdit: () => void }) {
  return (
    <button type="button" className={`${kit.link} ${styles.edit}`} autoFocus={back} onClick={onEdit}>
      {bio === null ? "Add a bio" : "Edit bio"}
    </button>
  );
}

export function BioForm({ bio, onSaved, onClose }: { bio: string | null; onSaved: (bio: string | null) => void; onClose: () => void }) {
  const [draft, setDraft] = useState(bio ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const label = useId();

  async function save(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      onSaved((await api<{ bio: string | null }>("/api/profile/bio", { method: "POST", body: { bio: draft } })).bio);
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  }

  return (
    <form aria-labelledby={label} className={`${kit.card} ${styles.form}`} onSubmit={save}>
      <h2 id={label}>Your bio</h2>
      <textarea
        aria-labelledby={label}
        placeholder="A little about you"
        autoFocus
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        // A bio is one line, so Enter saves; not while an input method is still composing a word.
        onKeyDown={(e) => {
          if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
          e.preventDefault();
          e.currentTarget.form!.requestSubmit();
        }}
      />
      <Count text={draft} max={BIO_MAX_LENGTH} />
      <p className={styles.line}>Anyone signed in who opens your profile can read it.</p>
      {error && <p role="alert">{error}</p>}
      <div className={kit.chips}>
        <button type="submit" className={`${kit.primary} ${kit.link}`} disabled={busy}>
          Save
        </button>
        <button type="button" className={kit.link} disabled={busy} onClick={onClose}>
          Cancel
        </button>
      </div>
    </form>
  );
}
