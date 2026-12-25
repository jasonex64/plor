"use client";

// The site's one drop-down (docs/milestones/M42-menus-and-group-page.md; the human, 2026-12-25: "I think we should have
// our own drop-down menus. Have that be a thing everywhere"), in place of the browser's <select>, whose list is the device's
// (the local/no-native-select lint rule). It is a button with a list under it, built to the WAI-ARIA APG Combobox pattern
// (docs/SOURCES.md): the button keeps the focus and names the choice the keyboard is on. Down, Up, Enter or Space open it; in
// the list Down and Up move and wrap, Home and End jump, a letter goes to the next choice that starts with it, Enter or Space
// pick. It closes as every menu here does (dismiss.ts).
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useDismiss } from "./dismiss";
import styles from "./dropdown.module.css";

// note: a second, smaller line. lead: a mark before the name; mark: one after it. apart: a line above it sets it off from the
// choices before.
export type Choice<T extends string> = { value: T; name: string; note?: string; lead?: ReactNode; mark?: ReactNode; apart?: boolean };

// label names it for a screen reader. value null: nothing is picked yet, and the button says `empty`. title: drawn as a card's
// title, not a field (a group's name).
export function Dropdown<T extends string>({
  label,
  value,
  choices,
  onPick,
  empty = "",
  disabled = false,
  title = false,
}: {
  label: string;
  value: T | null;
  choices: readonly Choice<T>[];
  onPick: (value: T) => void;
  empty?: string;
  disabled?: boolean;
  title?: boolean;
}) {
  const [open, setOpen] = useState(false);
  // The choice the keyboard or the pointer is on.
  const [at, setAt] = useState(0);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  useDismiss(open, useCallback(() => setOpen(false), []), root, button);
  // Opened low on the screen, the page scrolls until the list shows whole; a long list then scrolls to its choice.
  useEffect(() => {
    if (open) list.current!.scrollIntoView({ block: "nearest" });
  }, [open]);
  useEffect(() => {
    if (open) list.current!.children[at]?.scrollIntoView({ block: "nearest" });
  }, [open, at]);

  const show = () => {
    setAt(Math.max(0, choices.findIndex((c) => c.value === value)));
    setOpen(true);
  };
  const pick = (choice: Choice<T>) => {
    setOpen(false);
    button.current!.focus();
    onPick(choice.value);
  };
  const key = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (!open) {
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      event.preventDefault();
      show();
      return;
    }
    const last = choices.length - 1;
    if (event.key === "ArrowDown") setAt(at === last ? 0 : at + 1);
    else if (event.key === "ArrowUp") setAt(at === 0 ? last : at - 1);
    else if (event.key === "Home") setAt(0);
    else if (event.key === "End") setAt(last);
    else if (event.key === "Enter" || event.key === " ") pick(choices[at]);
    else if (event.key.length === 1) {
      const starts = (c: Choice<T>) => c.name.toLowerCase().startsWith(event.key.toLowerCase());
      const next = choices.findIndex((c, i) => i > at && starts(c));
      const found = next === -1 ? choices.findIndex(starts) : next;
      if (found !== -1) setAt(found);
    } else return;
    event.preventDefault();
  };

  return (
    <div ref={root} className={title ? `${styles.root} ${styles.title}` : styles.root}>
      <button
        ref={button}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        aria-activedescendant={open ? `${id}-${at}` : undefined}
        disabled={disabled}
        className={styles.button}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={key}
      >
        <span className={styles.value}>{choices.find((c) => c.value === value)?.name ?? empty}</span>
      </button>
      {open && (
        <ul ref={list} id={`${id}-list`} role="listbox" aria-label={label} className={styles.list}>
          {choices.map((c, i) => (
            // The button keeps the focus, so a press here doesn't take it first (as in find-player.tsx).
            <li
              key={c.value}
              id={`${id}-${i}`}
              role="option"
              aria-selected={c.value === value}
              data-at={i === at || undefined}
              data-value={c.value}
              className={c.apart ? `${styles.choice} ${styles.apart}` : styles.choice}
              onMouseDown={(e) => e.preventDefault()}
              onPointerMove={() => setAt(i)}
              onClick={() => pick(c)}
            >
              {c.lead}
              <span className={styles.name}>
                {c.name}
                {c.note && <span className={styles.note}> {c.note}</span>}
              </span>
              {c.mark}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
