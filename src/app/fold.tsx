"use client";

// A card that is a heading until it is tapped (docs/milestones/M25-less-on-the-page.md, 25c and 25d; answers 3, 8, 10
// and 13): the heading and its count are the control, a native <details> summary, which says whether it is open; the
// card's own parts are drawn only while it is open. Closed on each visit (open.ts), or, with byItself, open until the
// player closes it.
import { useRef, type ReactNode, type Ref } from "react";
import kit from "./kit.module.css";
import { useOpen } from "./open";
import { usePresence } from "./presence";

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

// What a heading or a button opens, rolling down as it opens and up as it closes. part: for usePresence.
export function Unfurled({ part, closing, children }: { part: Ref<HTMLDivElement>; closing: boolean; children: ReactNode }) {
  return (
    <div ref={part} className={kit.unfurled} data-closing={closing || undefined} inert={closing}>
      <div className={kit.folded}>{children}</div>
    </div>
  );
}

// The heading line and what it opens.
export function Folded({ title, chip, byItself = false, inCard = false, focusRef, children }: Part) {
  const [open, setOpen] = useOpen(byItself);
  const body = useRef<HTMLDivElement>(null);
  const shown = usePresence(open, body);
  return (
    // The browser would hide the part at once as it closes, so its own toggle is stopped and the part goes once it has rolled up
    // (presence.ts).
    <details className={kit.fold} open={shown} data-closing={(shown && !open) || undefined}>
      <summary
        ref={focusRef}
        onClick={(e) => {
          e.preventDefault();
          setOpen(!open);
        }}
      >
        {inCard ? <h3>{title}</h3> : <h2>{title}</h2>}
        {chip}
      </summary>
      {shown && (
        <Unfurled part={body} closing={!open}>
          {children}
        </Unfurled>
      )}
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
