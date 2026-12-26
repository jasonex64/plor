"use client";

// The match before the cards (docs/milestones/M33-33c-match.md; M33-favorites-live-game.md, "The match", 2 to 4): writing
// categories, picking one of two three times, and answering: three lists of five and one hated. Pick and Answer are the
// fourth mock's screens (docs/research/mocks/33a/favorites-scribble.html, enterPick and paintAnswer); the mock has no
// Write screen and nobody to wait for, so those two are drawn here from its pieces.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { FAVORITES_LISTS, FAVORITES_TEXT_MAX_LENGTH } from "@/config/tunables";
import { HATED } from "@/live/favorites/rules";
import type { MatchView, Phase } from "@/live/favorites/state";
import { Icon, Outline } from "./crayon";
import { INK, SHEET, crayonWax } from "./crayon-lines";
import { answerMove, listNames, madeMove, nextPick, writeMove } from "./match-play";
import { Face, Tick, c, useTable } from "./match-parts";
import { Btn, Field } from "./parts";
import type { MatchHold } from "./use-match";
import styles from "./live.module.css";

type Props = { match: MatchView; hold: MatchHold; timer: ReactNode };

// What the others are doing, for someone who is done or watching: who is in, and the clock.
const DOING: Partial<Record<Phase, string>> = { write: "Writing categories", pick: "Picking categories", answer: "Answering" };

function Waiting({ match, timer }: Pick<Props, "match" | "timer">) {
  const { me, nameOf } = useTable();
  const out = match.players.filter((p) => !p.in && !p.away).map((p) => (p.id === me ? "you" : p.name));
  return (
    <section className={styles.screen} aria-label={DOING[match.phase]}>
      <div className={styles.col}>
        <div className={styles.topline}>
          <h2 className={styles.title}>{DOING[match.phase]}</h2>
          {timer}
        </div>
        <ul className={styles.seats} aria-label="Players">
          {match.players.map((p) => (
            <li key={p.id} className={c("seat", p.away && "away")}>
              <Face id={p.id} />
              {p.in && <Tick />}
              <span className={styles.nm}>{nameOf(p.id)}</span>
              {p.away && <span className={styles.vh}>away</span>}
            </li>
          ))}
        </ul>
        <p className={styles.note} role="status">
          {out.length === 0 ? "" : `Waiting for ${out.length > 3 /* docs/research/mocks/33a/favorites-scribble.html, verdict: more than three are counted, not named */ ? `${out.length} players` : listNames(out)}`}
        </p>
      </div>
    </section>
  );
}

// What a category could be, in the fields before anything is typed: three of the human's own examples
// (docs/milestones/M33-33c-match.md, Categories: "mascots or icons", "fictional crushes", "food pairings").
const EXAMPLES = ["Mascots", "Fictional crushes", "Food pairings"];

export function Write({ match, hold, timer }: Props) {
  if (!match.mine || madeMove(match.mine, "write")) return <Waiting match={match} timer={timer} />;
  const { draft, change, send } = hold;
  return (
    <section className={styles.screen} aria-label="Write categories">
      <form
        className={`${styles.col} ${styles.mid}`}
        onSubmit={(event) => {
          event.preventDefault();
          void send(writeMove(draft.write));
        }}
      >
        <div className={styles.topline}>
          <h2 className={styles.title}>Write {FAVORITES_LISTS}</h2>
          {timer}
        </div>
        <p className={styles.hint}>{FAVORITES_LISTS} categories. Someone else ranks their favorites in each.</p>
        {draft.write.map((text, i) => (
          <label key={i} className={styles.label}>
            Category {i + 1}
            <Field
              value={text}
              maxLength={FAVORITES_TEXT_MAX_LENGTH}
              placeholder={`like ${EXAMPLES[i]}`}
              enterKeyHint={i === draft.write.length - 1 ? "done" : "next"}
              onKeyDown={(event) => {
                // Enter, and a phone keyboard's Next, go to the next field: from any but the last they would send all three.
                if (event.key !== "Enter" || i === draft.write.length - 1) return;
                event.preventDefault();
                event.currentTarget.form!.querySelectorAll("input")[i + 1].focus();
              }}
              onChange={(event) => change((was) => ({ write: was.write.map((t, at) => (at === i ? event.target.value : t)) }))}
            />
          </label>
        ))}
        <Btn main type="submit">
          Done
        </Btn>
      </form>
    </section>
  );
}

// How long a pick stays on screen, chosen, before the next pair (docs/research/mocks/33a/favorites-scribble.html, enterPick).
const PICKED_MS = 900;

export function Pick({ match, hold, timer }: Props) {
  const { me, colourOf } = useTable();
  const pair = useRef<HTMLDivElement>(null);
  // The pick just made, shown chosen for a moment.
  const [picked, setPicked] = useState<{ n: number; which: number } | null>(null);
  useEffect(() => {
    if (!picked) return;
    const timer = setTimeout(() => setPicked(null), PICKED_MS);
    return () => clearTimeout(timer);
  }, [picked]);
  const next = nextPick(match.mine);
  const n = picked ? picked.n : next;
  // A new pair takes the focus the last one had, so the keyboard stays on the cards.
  useEffect(() => {
    if (n > 0 && document.activeElement === document.body) pair.current?.querySelector("button")?.focus();
  }, [n]);
  const offers = match.mine?.offers?.[n];
  if (!offers) return <Waiting match={match} timer={timer} />;
  const choose = (which: 0 | 1) => {
    setPicked({ n, which });
    void hold.send({ do: "pick", n, which });
  };
  return (
    <section className={styles.screen} aria-label="Pick a category">
      <div className={`${styles.col} ${styles.mid}`}>
        <div className={styles.topline}>
          <h2 className={styles.title}>Pick one</h2>
          <span className={styles.steps}>
            {n + 1} of {FAVORITES_LISTS}
          </span>
          {timer}
        </div>
        <div className={styles.pair} ref={pair}>
          {offers.map((offer, i) => {
            const chosen = picked?.which === i;
            return (
              <button key={`${n}-${i}`} type="button" className={c("pickcard", "rough", chosen && "chosen", picked && !chosen && "passed")} disabled={picked !== null} onClick={() => choose(i as 0 | 1)}>
                <Outline fill={chosen ? crayonWax(colourOf(me)) : SHEET} r={18} sw={chosen ? 4.6 : undefined} /* docs/research/mocks/33a/favorites-scribble.html, enterPick: a chosen card fills with the player's wax */ />
                <span className={styles.from}>
                  <Icon name={offer.from === "plor" ? "plor" : "scribble"} />
                  <span>{offer.from === "plor" ? "from Plor" : "by a player"}</span>
                </span>
                <span className={styles.cat}>{offer.text}</span>
                <span className={styles.tick}>
                  <Icon name="check" />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

const swapped = (list: string[], a: number, b: number): string[] => list.map((t, i) => (i === a ? list[b] : i === b ? list[a] : t));

// One list: five lines in order and the hated one, each typed, moved by its arrows, or dragged by its grip, when the line
// follows the finger and trades places as it crosses a neighbour (docs/research/mocks/33a/favorites-scribble.html,
// paintAnswer).
function AnswerList({ items, onSwap, onType }: { items: string[]; onSwap: (a: number, b: number) => void; onType: (i: number, text: string) => void }) {
  const rows = useRef<(HTMLLIElement | null)[]>([]);
  const held = useRef<{ at: number; startY: number } | null>(null);
  const [drag, setDrag] = useState<{ at: number; dy: number } | null>(null);
  const top = (i: number) => rows.current[i]!.getBoundingClientRect().top;
  const follow = (clientY: number) => {
    const d = held.current;
    if (!d) return;
    let dy = clientY - d.startY;
    for (;;) {
      const to = d.at < items.length - 1 && dy > (top(d.at + 1) - top(d.at)) / 2 ? d.at + 1 : d.at > 0 && dy < (top(d.at - 1) - top(d.at)) / 2 ? d.at - 1 : null;
      if (to === null) break;
      const gap = top(to) - top(d.at);
      onSwap(d.at, to);
      d.at = to;
      d.startY += gap;
      dy -= gap;
    }
    setDrag({ at: d.at, dy });
  };
  const drop = () => {
    held.current = null;
    setDrag(null);
  };
  return (
    <ol className={styles.alist}>
      {items.map((text, i) => {
        const hate = i === HATED - 1;
        return (
          <li
            key={i}
            className={c("arow", hate && "hate", hate && "rough")}
            ref={(el) => {
              rows.current[i] = el;
            }}
          >
            {hate && (
              <span className={c("hateline", "rough")} aria-hidden="true">
                <Outline shape="line" sw={2.4} dash="2 9" /* docs/research/mocks/33a/favorites-scribble.html, paintAnswer */ />
              </span>
            )}
            <span className={c("badge", "rough", hate && "dark")}>
              <Outline shape="circle" fill={hate ? INK : SHEET} sw={2.8} still /* docs/research/mocks/33a/favorites-scribble.html, paintAnswer */ />
              {hate ? (
                <>
                  <Icon name="hate" />
                  <span className={styles.vh}>Hate</span>
                </>
              ) : (
                i + 1
              )}
            </span>
            <div className={c("amove", drag?.at === i && "drag")} style={drag?.at === i ? { transform: `translateY(${drag.dy}px)` } : undefined}>
              <Field value={text} maxLength={FAVORITES_TEXT_MAX_LENGTH} aria-label={hate ? "The one you hate" : `Favorite number ${i + 1}`} onChange={(event) => onType(i, event.target.value)} />
              <button
                type="button"
                className={styles.grip}
                aria-label={`Drag to reorder ${hate ? "the one you hate" : `number ${i + 1}`}`}
                onPointerDown={(event) => {
                  event.preventDefault();
                  event.currentTarget.setPointerCapture(event.pointerId);
                  held.current = { at: i, startY: event.clientY };
                  setDrag({ at: i, dy: 0 });
                }}
                onPointerMove={(event) => follow(event.clientY)}
                onPointerUp={drop}
                onPointerCancel={drop}
              >
                <Icon name="grip" />
              </button>
            </div>
            <button type="button" className={styles.mv} aria-label="Move up" disabled={i === 0} onClick={() => onSwap(i, i - 1)}>
              <Icon name="up" />
            </button>
            <button type="button" className={styles.mv} aria-label="Move down" disabled={i === items.length - 1} onClick={() => onSwap(i, i + 1)}>
              <Icon name="down" />
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export function Answer({ match, hold, timer }: Props) {
  const { me, colourOf } = useTable();
  const [tab, setTab] = useState(0);
  // Done was pressed with lines still blank: it says what they become, and the next press sends them.
  const [warned, setWarned] = useState(false);
  const categories = match.mine?.categories;
  if (!categories || madeMove(match.mine, "answer")) return <Waiting match={match} timer={timer} />;
  const { draft, change, send } = hold;
  const lists = draft.answer;
  const blanks = lists.flat().filter((t) => t.trim() === "").length;
  const edit = (to: (list: string[]) => string[]) => change((was) => ({ answer: was.answer.map((list, i) => (i === tab ? to(list) : list)) }));
  const done = () => {
    if (blanks > 0 && !warned) return setWarned(true);
    void send(answerMove(lists));
  };
  return (
    <section className={styles.screen} aria-label="Answer">
      <div className={styles.col}>
        <div className={styles.topline}>
          <h2 className={styles.title}>{categories[tab]}</h2>
          {timer}
        </div>
        <div className={styles.tabs} role="tablist" aria-label="Your categories">
          {categories.map((category, i) => (
            <button key={i} type="button" role="tab" aria-selected={i === tab} className={c("tab", "rough")} onClick={() => setTab(i)}>
              <Outline fill={i === tab ? crayonWax(colourOf(me)) : SHEET} sw={i === tab ? 4 : 2.6} /* docs/research/mocks/33a/favorites-scribble.html, paintAnswer: the open tab fills with the player's wax */ />
              {category}
            </button>
          ))}
        </div>
        <p className={styles.hint}>Top 5 in order, then one you hate.</p>
        <AnswerList key={tab} items={lists[tab]} onSwap={(a, b) => edit((list) => swapped(list, a, b))} onType={(i, text) => edit((list) => list.map((t, at) => (at === i ? text : t)))} />
        <Btn main onClick={done}>
          Done
        </Btn>
        <p className={styles.note} role="status">
          {warned && blanks > 0 ? `${blanks} blank ${blanks === 1 ? "line becomes a card" : "lines become cards"} reading "ran out of time". Press Done again to go on.` : ""}
        </p>
      </div>
    </section>
  );
}
