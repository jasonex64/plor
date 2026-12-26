"use client";

// Searching for a player (docs/milestones/M48-visual-audit.md, answer 5; the human, 2026-12-26: "entire row should be a button, and
// the button unfurls when you click it to search people up"): a whole row that is one button, and pressed, the field unrolls across
// that same row from the magnifier. Its ×, Escape, or leaving it with nothing typed rolls it back up, the focus on the button again.
import { useEffect, useId, useRef, type ReactNode } from "react";
import { CloseButton } from "./close-button";
import { usePresence } from "./presence";
import styles from "./search-row.module.css";

// open and onOpen: the page's own, as what is typed is. children: the field, and what goes beside it. empty: nothing is typed.
export function SearchRow({ label, open, onOpen, empty, children }: { label: string; open: boolean; onOpen: (open: boolean) => void; empty: boolean; children: ReactNode }) {
  const id = useId();
  const field = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const shown = usePresence(open, field);
  // Opened by a press, the field takes the focus; closed from inside it, the button does.
  const pressed = useRef(false);
  useEffect(() => {
    if (!pressed.current) return;
    pressed.current = false;
    if (open) field.current!.querySelector("input")!.focus();
    else button.current!.focus();
  }, [open]);
  const turn = (to: boolean) => {
    pressed.current = true;
    onOpen(to);
  };
  return (
    <div className={styles.row}>
      <button ref={button} type="button" className={styles.button} aria-expanded={open} aria-controls={shown ? id : undefined} inert={open} onClick={() => turn(true)}>
        <Magnifier />
        {label}
      </button>
      {shown && (
        <div
          ref={field}
          id={id}
          className={styles.field}
          data-closing={!open || undefined}
          inert={!open}
          onKeyDown={(e) => {
            // A field with a list of its own closes that first, and says so (find-player.tsx).
            if (e.key === "Escape" && !e.defaultPrevented) turn(false);
          }}
          onBlur={(e) => {
            if (open && empty && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) onOpen(false);
          }}
        >
          <Magnifier />
          <div className={styles.typed}>{children}</div>
          <CloseButton label="Close search" onClick={() => turn(false)} />
        </div>
      )}
    </div>
  );
}

function Magnifier() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </svg>
  );
}
