"use client";

// The hand: a fan along the bottom, or two rows of cards where a fan is too close to read (docs/research/mocks/33a/favorites-scribble.html, paintHand, layoutHand, tapCard and
// handGestures; docs/milestones/M33-33c-match.md, 33c-2). Tap a card to raise it; what a second tap does is the table's
// (src/app/live/match-table.tsx). Slide a finger along the fan to raise the card under it; drag a raised card up to play it.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { HandCard } from "@/live/favorites/state";
import { Outline } from "./crayon";
import { INK, crayonEdge, crayonWax, phase } from "./crayon-lines";
import { cardAt, handLayout } from "./match-layout";
import { Answer, c, useMedia, useSize, useTable } from "./match-parts";
import styles from "./live.module.css";

// A card as a screen reader names it (docs/research/mocks/33a/favorites-scribble.html, cardLabel).
export const cardLabel = (card: HandCard, writer: string): string => `${card.text}, ${card.category}, by ${writer}`;

// A card's writing: its category, the answer, and who wrote it (docs/research/mocks/33a/favorites-scribble.html, cardFace).
export function CardFace({ card }: { card: HandCard }) {
  const { me, nameOf } = useTable();
  return (
    <span className={styles.face}>
      <span className={styles.cCat}>{card.category}</span>
      <Answer text={card.text} />
      <span className={styles.cBy}>by {card.writer === me ? "you" : nameOf(card.writer)}</span>
    </span>
  );
}

export function Hand({
  cards,
  raised,
  tossed,
  scrub,
  fling,
  onTap,
  onRaise,
  onFling,
}: {
  cards: HandCard[];
  // The cards raised, and those thrown in for a swap, by ID.
  raised: string[];
  tossed: string[];
  // Whether sliding along the fan raises the card under the finger, and whether dragging a raised card up plays it.
  scrub: boolean;
  fling: boolean;
  onTap: (id: string) => void;
  onRaise: (id: string) => void;
  onFling: () => void;
}) {
  const { colourOf, nameOf } = useTable();
  const hand = useRef<HTMLDivElement>(null);
  const { w } = useSize(hand);
  // docs/research/mocks/33a/favorites-scribble.html, --hw: a card is 112 wide from 900px, 86 under it.
  const card = useMedia("(min-width: 900px)") ? { w: 112, h: 150, tall: 166 } : { w: 86, h: 118, tall: 136 };
  // docs/milestones/M33-33g-look-review.md, "The hand": a row's card, lower in a low window.
  const low = useMedia("(min-height: 760px)") ? 80 : 62;
  const fan = handLayout(w, cards.length, card, low);
  // A raised card grows until it is easy to read; less where two are picked, so it leaves its neighbours to press.
  const size = { "--hw": `${fan.w}px`, "--hh": `${fan.h}px`, "--handh": `${fan.tall}px`, ...(fan.rows === 2 && { "--lift": "-8px", "--grow": scrub ? 1.4 : 1.08 }) }; // docs/milestones/M33-33g-look-review.md, "The hand"
  // The cards that have just come: each is dealt in, one after the other. A hand that is simply there, on a page that
  // has just loaded, isn't dealt again.
  const ids = cards.map((card) => card.id).join();
  const [known, setKnown] = useState({ ids, fresh: [] as string[] });
  if (known.ids !== ids) {
    const had = known.ids.split(",");
    setKnown({ ids, fresh: cards.filter((card) => !had.includes(card.id)).map((card) => card.id) });
  }
  // A finger on the fan: where it went down, and whether it has slid or flung, so the click that follows isn't a tap.
  const down = useRef<{ x: number; y: number } | null>(null);
  const scrubbed = useRef(false);
  const latest = useRef({ fling, onFling });
  useEffect(() => {
    latest.current = { fling, onFling };
  });
  useEffect(() => {
    const up = (event: PointerEvent) => {
      if (!down.current) return;
      const dy = event.clientY - down.current.y;
      down.current = null;
      // docs/research/mocks/33a/favorites-scribble.html, handGestures: 60px up plays the raised card.
      if (dy < -60 && latest.current.fling) {
        scrubbed.current = true;
        latest.current.onFling();
      }
    };
    const cancel = () => {
      down.current = null;
    };
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    return () => {
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
    };
  }, []);
  const under = (x: number, y: number) => {
    const box = hand.current!.getBoundingClientRect();
    return cards[cardAt(x - box.left, y - box.top, fan)];
  };
  return (
    <div
      ref={hand}
      className={c("hand", fan.rows === 2 && "rows")}
      style={size as CSSProperties}
      role="group"
      aria-label="Your hand"
      onPointerDown={(event) => {
        down.current = { x: event.clientX, y: event.clientY };
        scrubbed.current = false;
      }}
      onPointerMove={(event) => {
        if (!down.current || !scrub) return;
        const dx = event.clientX - down.current.x;
        const dy = event.clientY - down.current.y;
        // docs/research/mocks/33a/favorites-scribble.html, handGestures: a slide is 12px sideways, and more sideways than up.
        if (Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(dy)) return;
        scrubbed.current = true;
        const card = under(event.clientX, event.clientY);
        if (card && raised[0] !== card.id) onRaise(card.id);
      }}
    >
      {w > 0 &&
        cards.map((card, i) => {
          const up = raised.includes(card.id);
          const at = fan.cards[i];
          const fresh = known.fresh.indexOf(card.id);
          const ph = phase(i + 1, 1.37); // docs/research/mocks/33a/favorites-scribble.html, drawRough: --ph
          const style = { left: at.left, top: at.top, transformOrigin: `${at.origin} 100%`, zIndex: i + 1, "--rot": `${at.rot.toFixed(2)}deg`, "--y": `${at.y.toFixed(1)}px`, "--dd": `${Math.max(0, fresh) * 80}ms`, "--ph": ph }; // docs/research/mocks/33a/favorites-scribble.html, paintHand: 80 ms a card
          return (
            <button
              key={card.id}
              type="button"
              className={c("hcard", "rough", "sway", up && "up", fresh >= 0 && "deal", tossed.includes(card.id) && "toss")}
              style={style as CSSProperties}
              aria-label={cardLabel(card, nameOf(card.writer))}
              aria-pressed={up}
              disabled={tossed.includes(card.id)}
              onClick={(event) => {
                if (scrubbed.current) {
                  scrubbed.current = false;
                  return;
                }
                // A raised card hangs over its neighbours: in the hand, a tap belongs to the card whose own place is
                // under the finger (docs/research/mocks/33a/favorites-scribble.html, paintHand: 6px below the hand's top).
                const over = event.detail > 0 && up && event.clientY > hand.current!.getBoundingClientRect().top + 6;
                onTap((over ? under(event.clientX, event.clientY) : card).id);
              }}
              onKeyDown={(event) => {
                const to = event.key === "ArrowLeft" ? event.currentTarget.previousElementSibling : event.key === "ArrowRight" ? event.currentTarget.nextElementSibling : null;
                if (to instanceof HTMLElement) {
                  event.preventDefault();
                  to.focus();
                }
              }}
            >
              {/* docs/research/mocks/33a/favorites-scribble.html, paintHand and refreshHand: a raised card's line is ink */}
              <Outline fill={crayonWax(colourOf(card.writer))} stroke={up ? INK : crayonEdge(colourOf(card.writer))} sw={up ? 5 : 3.2} r={12} still ph={ph} />
              <CardFace card={card} />
            </button>
          );
        })}
    </div>
  );
}
