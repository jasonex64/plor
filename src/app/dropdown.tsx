"use client";

// The site's one drop-down (docs/milestones/M42-menus-and-group-page.md; the human, 2026-12-25: "I think we should have
// our own drop-down menus. Have that be a thing everywhere"), in place of the browser's <select>, whose list is the device's
// (the local/no-native-select lint rule). It is a button with a list under it, built to the WAI-ARIA APG Combobox pattern
// (docs/SOURCES.md): the button keeps the focus and names the choice the keyboard is on. Down, Up, Enter or Space open it; in
// the list Down and Up move and wrap, Home and End jump, a letter goes to the next choice that starts with it, Enter or Space
// pick. It closes as every menu here does (dismiss.ts).
import { useCallback, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useDismiss } from "./dismiss";
import kit from "./kit.module.css";
import { usePresence } from "./presence";
import styles from "./dropdown.module.css";

// note: a second, smaller line. lead: a mark before the name; mark: one after it. apart: a space above it sets it off from the
// choices before.
export type Choice<T extends string> = { value: T; name: string; note?: string; lead?: ReactNode; mark?: ReactNode; apart?: boolean };

// The page's side gutter, 16px (docs/DESIGN.md; as post-box.module.css, .dialog).
const GUTTER = 16;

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
  // The choice the keyboard or the pointer is on, by its value: the choices may change under an open list (a player's groups
  // arriving).
  const [on, setOn] = useState<T | null>(null);
  const at = Math.max(0, choices.findIndex((c) => c.value === on));
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const shown = usePresence(open, list);
  useDismiss(open, useCallback(() => setOpen(false), []), root, button);
  // A list wider than its button, opened near the window's right edge, moves left to keep the page's gutter (GUTTER). Opened
  // low on the screen, the page scrolls until the list shows whole, clear of a phone's tab bar (globals.css, scroll-padding);
  // at the page's end, where it can't scroll that far, the list opens above its button. A long list then scrolls to its choice.
  useLayoutEffect(() => {
    if (!open) return;
    const over = list.current!.getBoundingClientRect().right - (document.documentElement.clientWidth - GUTTER);
    if (over > 0) list.current!.style.marginLeft = `${-over}px`;
    list.current!.scrollIntoView({ block: "nearest" });
    const page = document.documentElement;
    const end = page.clientHeight - (parseFloat(getComputedStyle(page).scrollPaddingBottom) || 0);
    if (list.current!.getBoundingClientRect().bottom > end) list.current!.dataset.up = "";
    list.current!.querySelector("[data-at]")?.scrollIntoView({ block: "nearest" });
  }, [open]);

  const show = () => {
    setOn(value);
    setOpen(true);
  };
  // Moved by the keyboard, a long list scrolls to the choice; under the pointer it holds still.
  const go = (i: number) => {
    setOn(choices[i].value);
    list.current!.children[i].scrollIntoView({ block: "nearest" });
  };
  const pick = (choice: Choice<T>) => {
    setOpen(false);
    button.current!.focus();
    onPick(choice.value);
  };
  const key = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (!open) {
      if (!["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) return;
      event.preventDefault();
      show();
      return;
    }
    const last = choices.length - 1;
    if (event.key === "ArrowDown") go(at === last ? 0 : at + 1);
    else if (event.key === "ArrowUp") go(at === 0 ? last : at - 1);
    else if (event.key === "Home") go(0);
    else if (event.key === "End") go(last);
    else if (event.key === "Enter" || event.key === " ") pick(choices[at]);
    else if (event.key.length === 1) {
      const starts = (c: Choice<T>) => c.name.toLowerCase().startsWith(event.key.toLowerCase());
      const next = choices.findIndex((c, i) => i > at && starts(c));
      const found = next === -1 ? choices.findIndex(starts) : next;
      if (found !== -1) go(found);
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
        // Space is answered as it goes down; a browser that still clicks the button as it comes up would open the list again.
        onKeyUp={(e) => e.key === " " && e.preventDefault()}
      >
        <span className={styles.value}>{choices.find((c) => c.value === value)?.name ?? empty}</span>
      </button>
      {shown && (
        // The button keeps the focus: a press in the list doesn't take it (as in find-player.tsx), nor does Tab, which some
        // browsers send into a list long enough to scroll.
        <ul ref={list} id={`${id}-list`} role="listbox" tabIndex={-1} aria-label={label} className={`${styles.list} ${kit.float}`} data-closing={!open || undefined} inert={!open} onMouseDown={(e) => e.preventDefault()}>
          {choices.map((c, i) => (
            <li
              key={c.value}
              id={`${id}-${i}`}
              role="option"
              aria-selected={c.value === value}
              data-at={i === at || undefined}
              data-value={c.value}
              className={c.apart ? `${styles.choice} ${styles.apart}` : styles.choice}
              onPointerMove={() => setOn(c.value)}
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
