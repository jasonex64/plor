"use client";

// The final, the Stack (docs/milestones/M33-favorites-live-game.md, "Rules of the cards"; docs/milestones/M33-33c-match.md,
// 33c-2): the board a player builds a stack on, and the reveal, where every stack goes up face down and one card at a
// time turns in all of them together (docs/research/mocks/33a/favorites-scribble.html, paintRow, buildBuilder, buildSky,
// slabBack, slabFace and stackPhase).
import { useRef, useState, type CSSProperties } from "react";
import { FAVORITES_STACK_MIN, FAVORITES_STACK_PAY } from "@/config/tunables";
import type { HandCard, MatchView, Shown } from "@/live/favorites/state";
import { Icon, Outline } from "./crayon";
import { INK, PENCIL, SHEET, crayonEdge, crayonWax, rng } from "./crayon-lines";
import { CardFace, cardLabel } from "./match-hand";
import { STACK_MOST, builderSlot, skyLayout } from "./match-layout";
import { stackEnds, type StackStage } from "./match-play";
import { Answer, Chip, Face, RankChip, Score, c, rankWord, useSize, useTable } from "./match-parts";
import styles from "./live.module.css";

type Pay = (typeof FAVORITES_STACK_PAY)[keyof typeof FAVORITES_STACK_PAY];

// The board a stack is built on, in the middle of the ring: six places in a line, or three by two on a phone. Tap a card
// in the hand to lay it; tap one here, then where it goes, and they trade places; the arrows move it, the cross takes it
// out. locked: it is sent, and only shown.
export function Builder({ row, pay, locked, onRow }: { row: HandCard[]; pay: Pay; locked: boolean; onRow: (ids: string[]) => void }) {
  const { colourOf, nameOf } = useTable();
  const stage = useRef<HTMLDivElement>(null);
  const size = useSize(stage);
  // The place picked up, or -1; and the place to put the keyboard's focus back on after a move.
  const [picked, setPicked] = useState(-1);
  const focus = useRef(-1);
  const at = picked < row.length ? picked : -1;
  const ids = row.map((card) => card.id);
  const trade = (a: number, b: number) => {
    onRow(ids.map((id, i) => (i === a ? ids[b] : i === b ? ids[a] : id)));
  };
  const move = (i: number, by: number) => {
    const to = i + by;
    if (to < 0 || to >= row.length) return;
    trade(i, to);
    setPicked(to);
    focus.current = to;
  };
  const drop = (i: number) => {
    onRow(ids.filter((_, k) => k !== i));
    setPicked(-1);
  };
  return (
    <div className={styles.stackstage} ref={stage}>
      {size.w > 0 && (
        <div className={c("sboard", "rough")} style={{ "--sloth": `${builderSlot(size.w, size.h)}px` } as CSSProperties}>
          <Outline fill={SHEET} sw={3} r={18} /* docs/milestones/M33-33g-look-review.md, "The Stack": paper, with the marker for what it pays */ />
          <div className={styles.srow}>
            {Array.from({ length: STACK_MOST }, (_, i) => {
              const card = row.at(i);
              const now = row.length === i + 1;
              const on = at === i;
              return (
                <div key={i} className={styles.slot}>
                  {i >= FAVORITES_STACK_MIN - 1 && (
                    // What a stack this long pays, on the place that makes it so.
                    <span className={c("chip", "rough", "paychip", now && "now")} role="img" aria-label={`${i + 1} cards pay ${pay[i - (FAVORITES_STACK_MIN - 1)]}`}>
                      {/* docs/research/mocks/33a/favorites-scribble.html, paintRow */}
                      <Outline fill={now ? INK : undefined} stroke={now ? INK : PENCIL} sw={2} r={9} still /* docs/milestones/M33-33g-look-review.md, "The Stack" */ />
                      +{pay[i - (FAVORITES_STACK_MIN - 1)]}
                    </span>
                  )}
                  {card ? (
                    <button
                      type="button"
                      className={c("scard", "rough", "sway", on && "sel")}
                      aria-label={`${i + 1}: ${cardLabel(card, nameOf(card.writer))}`}
                      aria-pressed={on}
                      disabled={locked}
                      ref={(el) => {
                        if (el && focus.current === i) {
                          focus.current = -1;
                          el.focus();
                        }
                      }}
                      onClick={() => {
                        if (at >= 0 && at !== i) {
                          trade(at, i);
                          setPicked(-1);
                        } else setPicked(on ? -1 : i);
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "ArrowLeft") move(i, -1);
                        else if (event.key === "ArrowRight") move(i, 1);
                        else if (event.key === "Delete" || event.key === "Backspace") drop(i);
                        else return;
                        event.preventDefault();
                      }}
                    >
                      <Outline fill={crayonWax(colourOf(card.writer))} stroke={on ? INK : crayonEdge(colourOf(card.writer))} sw={on ? 5 : 3} r={11} still /* docs/research/mocks/33a/favorites-scribble.html, paintRow, with a picked-up card's line in ink on the paper */ />
                      <CardFace card={card} />
                    </button>
                  ) : (
                    <div className={c("ph", "rough")}>
                      <Outline stroke={PENCIL} sw={2.2} dash="3 9" r={11} /* docs/research/mocks/33a/favorites-scribble.html, paintRow */ />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className={styles.sctl}>
            <span>most liked</span>
            <i />
            <button type="button" aria-label="Move earlier" disabled={locked || at <= 0} onClick={() => move(at, -1)}>
              <Icon name="left" />
            </button>
            <button type="button" aria-label="Move later" disabled={locked || at < 0 || at >= row.length - 1} onClick={() => move(at, 1)}>
              <Icon name="right" />
            </button>
            <button type="button" aria-label="Take out" disabled={locked || at < 0} onClick={() => drop(at)}>
              <Icon name="x" />
            </button>
            <i />
            <span>least</span>
          </div>
        </div>
      )}
    </div>
  );
}

// A stack's card in the reveal: face down, or turned (docs/research/mocks/33a/favorites-scribble.html, slabBack and slabFace).
function Slab({ card, up, at, slump, fit }: { card: Shown["cards"][number]; up: boolean; at: number; slump: string | undefined; fit: string }) {
  const { colourOf, nameOf } = useTable();
  // docs/research/mocks/33a/favorites-scribble.html, stackPhase: each card of a stack goes up 90 ms after the one under it.
  const style = { animationDelay: up ? undefined : `${at * 90}ms`, transform: slump };
  if (!up || card.rank === null) {
    return (
      <div className={c("slab", "rough")} style={style}>
        <Outline fill="#d9c9a8" stroke="#7d6f5d" sw={2.4} r={7} still /* docs/research/mocks/33a/favorites-scribble.html, slabBack */ />
        <Icon name="scribble" />
        <span className={styles.vh}>face down</span>
      </div>
    );
  }
  return (
    <div className={c("slab", "rough", "face")} style={style} role="group" aria-label={`${cardLabel(card, nameOf(card.writer))}, ${rankWord(card.rank)}`}>
      <Outline fill={crayonWax(colourOf(card.writer))} stroke={crayonEdge(colourOf(card.writer))} sw={2.6} r={7} still /* docs/research/mocks/33a/favorites-scribble.html, slabFace */ />
      <RankChip rank={card.rank} />
      <Answer text={card.text} fit={fit} />
    </div>
  );
}

// The Stack's reveal, across the whole scene: where a stack can be wide enough to read, each is a tower built upward, and
// the marks on the left show what a tower that tall pays; on a narrow screen each player gets a row of cards instead.
export function Sky({ match, stage, scores, pay }: { match: MatchView; stage: StackStage; scores: Map<number, number>; pay: Pay }) {
  const { me, seatName } = useTable();
  const box = useRef<HTMLDivElement>(null);
  const size = useSize(box);
  const shown = match.shown ?? [];
  const ends = stackEnds(shown);
  const sky = skyLayout(size.w, size.h, shown.map((s) => s.cards.length));
  const vars: Record<string, string | number> = sky.rows
    ? { "--cols": sky.cols, "--rg": `${sky.rg}px`, "--sg": `${sky.sg}px`, "--slh": `${sky.slh}px` }
    : { "--tw": `${sky.tw}px`, "--tg": `${sky.gap}px`, "--slh": `${sky.slh}px`, "--sg": `${sky.sg}px`, "--th": `${sky.th}px` };
  const style = { ...vars, "--fav": `${sky.fav}px`, "--srk": `${sky.srk}px`, "--srf": `${sky.srf}px`, "--sfs": `${sky.sfs}px` } as CSSProperties;
  const parts = shown.map((s, i) => {
    const done = stage.settled > ends[i];
    const fell = done && !s.won;
    // A stack out of order slumps into a heap on its own ground, so it never lies over a neighbour's cards
    // (docs/research/mocks/33a/favorites-scribble.html, stackPhase): each card a little aside, down and askew, the same
    // way every time the page draws it.
    const rand = rng(s.player * 31 + 7);
    const away = match.players.find((p) => p.id === s.player)?.away;
    // How a fallen stack's cards lie: docs/research/mocks/33a/favorites-scribble.html, stackPhase (the fall).
    const tower = (
      <div className={c("tower", fell && "fell")} style={sky.rows ? { gridRow: i + 1 } : undefined}>
        {s.cards.map((card, k) => {
          const turn = ((rand() * 2 - 1) * (sky.rows ? 2.2 : 7)).toFixed(1);
          const side = ((k % 2 ? 1 : -1) * (1 + rand() * (sky.rows ? 1 : 3))).toFixed(0);
          const down = (sky.rows ? rand() * 2 : k * (sky.slh + sky.sg) * 0.45).toFixed(0);
          return <Slab key={card.id} card={card} at={k} up={stage.flipped > k && k <= ends[i]} slump={fell ? `translate(${side}px, ${down}px) rotate(${turn}deg)` : undefined} fit={`${size.w} ${size.h}`} />;
        })}
      </div>
    );
    const paid = done && s.won && (
      <Chip className={styles.pay} label={`plus ${s.points}`}>
        +{s.points}
      </Chip>
    );
    const foot = (
      <div className={c("foot", fell && "fell", away && "away")} style={sky.rows ? { gridRow: i + 1 } : undefined}>
        <span className={styles.who}>
          <Face id={s.player} />
          {!sky.rows && paid}
        </span>
        <span className={styles.sname}>
          {seatName(s.player)}
          {away && <span className={styles.vh}> (away)</span>}
        </span>
        <Score value={scores.get(s.player) ?? 0} />
      </div>
    );
    return { id: s.player, tower, foot, paid };
  });
  return (
    <div className={styles.stackstage} ref={box}>
      {size.w > 0 &&
        (sky.rows ? (
          <div className={c("sreveal", "rows", sky.three && "three")} style={style}>
            <div className={c("inkback", "rough")} style={{ gridRow: `1 / span ${shown.length}` }}>
              <Outline fill={INK} sw={3} r={16} still /* docs/research/mocks/33a/favorites-scribble.html, buildSky */ />
            </div>
            {parts.map(({ id, tower, foot, paid }, i) => (
              <div key={id} style={{ display: "contents" }} role="group" aria-label={id === me ? "Your stack" : `${seatName(id)}'s stack`}>
                {foot}
                {tower}
                <span className={styles.payslot} style={{ gridRow: i + 1 }}>
                  {paid}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.sreveal} style={style}>
            <div className={c("skyboard", "rough")}>
              <Outline fill={INK} sw={3} r={18} still /* docs/research/mocks/33a/favorites-scribble.html, buildSky */ />
              <div className={styles.levels}>
                {pay.map((points, i) => (
                  // docs/research/mocks/33a/favorites-scribble.html, buildSky: a mark beside each height that pays, 26px tall.
                  <span key={i} className={c("chip", "rough")} style={{ bottom: (i + 1) * (sky.slh + sky.sg) + (sky.slh - 26) / 2 }}>
                    <Outline shape="circle" stroke="rgba(255,250,240,.6)" sw={2} dash="3 6" still />
                    {points}
                  </span>
                ))}
              </div>
              <div className={styles.towers}>
                {parts.map(({ id, tower }) => (
                  <div key={id} role="group" aria-label={id === me ? "Your stack" : `${seatName(id)}'s stack`}>
                    {tower}
                  </div>
                ))}
              </div>
            </div>
            <div className={styles.feet}>
              {parts.map(({ id, foot }) => (
                <div key={id}>{foot}</div>
              ))}
            </div>
          </div>
        ))}
    </div>
  );
}
