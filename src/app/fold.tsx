"use client";

// A card that is a heading until it is tapped (docs/milestones/M25-less-on-the-page.md, 25c and 25d; answers 3, 8, 10
// and 13): the heading and its count are the control, a native <details> summary, which says whether it is open; the
// card's own parts are drawn only while it is open. Closed on each visit (open.ts), or, with byItself, open until the
// player closes it.
import type { ReactNode } from "react";
import kit from "./kit.module.css";
import { useOpen } from "./open";

export function Fold({ label, title, chip, byItself = false, children }: { label: string; title: string; chip?: ReactNode; byItself?: boolean; children: ReactNode }) {
  const [open, setOpen] = useOpen(byItself);
  return (
    <section aria-label={label} className={kit.card}>
      {/* The toggle is also heard when the page itself opens or closes the card; only the player's own change is kept. */}
      <details className={kit.fold} open={open} onToggle={(e) => e.currentTarget.open !== open && setOpen(e.currentTarget.open)}>
        <summary>
          <h2>{title}</h2>
          {chip}
        </summary>
        {open && <div className={kit.folded}>{children}</div>}
      </details>
    </section>
  );
}
