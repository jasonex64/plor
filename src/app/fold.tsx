"use client";

// A card that is a heading until it is tapped (docs/milestones/M25-less-on-the-page.md, 25c and 25d; answers 3, 8, 10
// and 13): the heading and its count are the control, a native <details> summary, which says whether it is open; the
// card's own parts are drawn only while it is open. Closed on each visit (open.ts), or, with byItself, open until the
// player closes it.
import type { ReactNode, Ref } from "react";
import kit from "./kit.module.css";
import { useOpen } from "./open";

type Part = {
  title: string;
  chip?: ReactNode;
  byItself?: boolean;
  // Inside a card that is already there (a group's details): the heading is the card's second level.
  inCard?: boolean;
  // The heading line, for a card that sends the keyboard's focus to its heading (the thread, once a comment is deleted).
  focusRef?: Ref<HTMLElement>;
  children: ReactNode;
};

// The heading line and what it opens.
export function Folded({ title, chip, byItself = false, inCard = false, focusRef, children }: Part) {
  const [open, setOpen] = useOpen(byItself);
  return (
    // The toggle is also heard when the page itself opens or closes the part; only the player's own change is kept.
    <details className={kit.fold} open={open} onToggle={(e) => e.currentTarget.open !== open && setOpen(e.currentTarget.open)}>
      <summary ref={focusRef}>
        {inCard ? <h3>{title}</h3> : <h2>{title}</h2>}
        {chip}
      </summary>
      {open && <div className={kit.folded}>{children}</div>}
    </details>
  );
}

export function Fold({ label, ...part }: { label: string } & Part) {
  return (
    <section aria-label={label} className={kit.card}>
      <Folded {...part} />
    </section>
  );
}
