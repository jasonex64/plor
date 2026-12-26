"use client";

// The middle of the table in a trick (docs/milestones/M33-33c-match.md, "Turns and the reveal";
// docs/research/mocks/33a/favorites-scribble.html, spotHead, layPlay, showRank, showOutcome, showCall, showRule, showFines
// and fly): each player's place with the tag of who played over the card, which is in its writer's colour; the reveal's
// words; and the points on their way to a seat.
import { useEffect, useRef, type CSSProperties, type RefObject } from "react";
import type { TrickKind } from "@/live/favorites/rules";
import type { HandCard, Shown } from "@/live/favorites/state";
import { Icon, ObjPic, Outline } from "./crayon";
import { INK, PENCIL, SHEET, crayonEdge, crayonWax } from "./crayon-lines";
import { cardLabel } from "./match-hand";
import type { SpotsLayout } from "./match-layout";
import { listNames, minus, verdict, type TrickStage } from "./match-play";
import { Answer, Crown, Delta, Face, KINDS, RankChip, c, rankWord, useReducedMotion, useTable } from "./match-parts";
import styles from "./live.module.css";

// A card on the table: a hand's card, with its rank once the reveal has turned it.
type TableCard = HandCard & { rank?: Shown["cards"][number]["rank"] };

// What a reveal has shown of a play so far: its ranks turned, and after the call whether it won, what it scored, and
// whether its wrong Double has been named.
export type SpotResult = { turned: boolean; called: boolean; won: boolean; points: number; fined: boolean };

export function Spot({
  id,
  at,
  from,
  spots,
  cards,
  double,
  now,
  result,
}: {
  id: number;
  // Its centre in the scene, and its player's seat, from whose side the card comes in.
  at: [number, number];
  from: [number, number];
  spots: SpotsLayout;
  // The cards laid, or null while the place waits for them.
  cards: TableCard[] | null;
  double: boolean;
  // It is this player's turn.
  now: boolean;
  result: SpotResult | null;
}) {
  const { me, colourOf, nameOf, seatName } = useTable();
  const won = result?.called && result.won;
  const lost = result?.called && !result.won;
  const style = { left: at[0], top: at[1], width: spots.w, height: spots.h, "--fx": `${from[0] - at[0]}px`, "--fy": `${from[1] - at[1]}px` };
  return (
    <div className={c("spot", cards ? "laid" : "wait", now && "now", spots.piled && "piled", won && "win", lost && "lose", result?.fined && "fined")} style={style as CSSProperties} data-spot={id}>
      <div className={styles.phead}>
        <span className={c("ptab", "rough")}>
          {/* Paper, not wax: a card's wax is always its writer's (docs/milestones/M33-33g-look-review.md, "Who played it, who wrote it"). */}
          <Outline fill={SHEET} stroke={crayonEdge(colourOf(id))} sw={2.6} r={9} still /* docs/research/mocks/33a/favorites-scribble.html, spotHead */ />
          <span className={styles.pwho}>
            <Face id={id} still />
            {won && <Crown />}
          </span>
          <span className={styles.pname}>{seatName(id)}</span>
        </span>
        {double && (
          <span className={c("chip", "rough", "x2", lost && "miss")} role="img" aria-label="Double" data-fly="x2">
            <Outline fill={SHEET} sw={3} r={6} still /* docs/research/mocks/33a/favorites-scribble.html, spotHead */ />
            {"\u00d72"}
          </span>
        )}
        {won && <Delta d={result!.points} />}
        {result?.fined && <Delta d={result.points} />}
      </div>
      {cards ? (
        <div className={styles.pcards} data-fly="cards">
          {cards.map((card) => {
            const rank = result?.turned ? card.rank : null;
            return (
              <div
                key={card.id}
                className={c("tcard", "rough", "sway", spots.way !== "full" && spots.way)}
                role="group"
                aria-label={`${seatName(id)} played ${cardLabel(card, nameOf(card.writer))}${rank ? `, ${rankWord(rank)}` : ""}`}
              >
                {won ? (
                  // The call: a winner's card goes paper white inside a thick line of its PLAYER's colour.
                  <Outline fill={SHEET} stroke={crayonEdge(colourOf(id))} sw={6.5} r={12} still /* docs/milestones/M33-33g-look-review.md, "The reveal" */ />
                ) : (
                  <Outline fill={crayonWax(colourOf(card.writer))} stroke={crayonEdge(colourOf(card.writer))} r={12} still /* docs/research/mocks/33a/favorites-scribble.html, layPlay */ />
                )}
                <span className={styles.cCat}>{card.category}</span>
                <Answer text={card.text} fit={`${spots.way} ${spots.tfs} ${spots.w} ${spots.h}`} />
                <span className={styles.cFoot}>
                  <span className={styles.cBy}>
                    <span>by</span>
                    <Face id={card.writer} still />
                    <span>{card.writer === me ? "you" : nameOf(card.writer)}</span>
                  </span>
                  <span className={styles.rslot}>{rank && <RankChip rank={rank} className={styles.rank} hash />}</span>
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <div className={c("ph", "rough")}>
          <Outline fill={now ? SHEET : undefined} stroke={now ? crayonEdge(colourOf(id)) : "#a2937b"} sw={now ? 5 : 2.2} dash={now ? undefined : "3 9"} r={10} /* docs/research/mocks/33a/favorites-scribble.html, clearSpots; docs/milestones/M33-33g-look-review.md: on its turn, a thick line of its player's crayon */ />
          {now && (id === me ? "your card" : <Icon name="scribble" />)}
        </div>
      )}
    </div>
  );
}

// The reveal's own words, where the status was: first the rule, then who takes it, why, and any wrong Double.
// wide: the scene has room for names in a line (docs/research/mocks/33a/favorites-scribble.html, showCall: 700px).
export function Call({ shown, kind, stage, wide }: { shown: Shown[]; kind: TrickKind; stage: TrickStage; wide: boolean }) {
  const { me, colourOf, nameOf, seatName } = useTable();
  if (!stage.called) {
    return (
      <p className={styles.rule}>
        <ObjPic name={kind} />
        <span>
          {KINDS[kind].tag}
          <small>{KINDS[kind].sub}</small>
        </span>
      </p>
    );
  }
  const v = verdict(shown, kind, me, nameOf);
  const one = v.ids.length === 1;
  // docs/research/mocks/33a/favorites-scribble.html, showCall: names in the tags while they fit in a line.
  const named = v.ids.length <= (wide ? 3 : 2);
  const fined = shown.filter((s) => s.points < 0).map((s) => s.player);
  const d = Math.min(...shown.map((s) => s.points));
  // docs/research/mocks/33a/favorites-scribble.html, showFines: more than three are counted, not named.
  const said = fined.length > 3 ? `${fined.length} players` : listNames(fined.map((id) => (id === me ? "you" : nameOf(id))));
  return (
    <>
      <div className={c("banner", "rough")} role="group" aria-label={`${v.call}${v.pts ? ` ${v.pts}` : ""}`}>
        {/* docs/research/mocks/33a/favorites-scribble.html, showCall: one winner's colour; several, paper; nobody, pencil */}
        {one ? (
          <Outline fill={crayonWax(colourOf(v.ids[0]))} stroke={crayonEdge(colourOf(v.ids[0]))} sw={4.5} r={16} still />
        ) : v.ids.length ? (
          <Outline fill={SHEET} sw={3.6} r={16} still />
        ) : (
          <Outline fill={SHEET} stroke={PENCIL} sw={3} r={16} dash="3 9" still />
        )}
        {one && (
          <span className={styles.bwho}>
            <Face id={v.ids[0]} />
            <Crown />
          </span>
        )}
        {v.ids.length > 1 && (
          <span className={styles.btags}>
            {v.ids.map((id) => (
              <span key={id} className={c("btag", "rough", !named && "bare")}>
                <Outline fill={crayonWax(colourOf(id))} stroke={crayonEdge(colourOf(id))} sw={2.6} r={10} still /* docs/research/mocks/33a/favorites-scribble.html, showCall */ />
                <Face id={id} still />
                {named && seatName(id)}
              </span>
            ))}
          </span>
        )}
        <span>{v.ids.length > 1 ? `${named ? "" : v.ids.length}${v.verb}` : v.call}</span>
        {v.pts && (
          <span className={c("pts", "rough")}>
            <Outline fill={SHEET} sw={2.6} r={12} still /* docs/research/mocks/33a/favorites-scribble.html, ptsChip */ />
            {v.pts}
          </span>
        )}
      </div>
      <p className={styles.why}>
        {v.why} {v.more && <b>{v.more}</b>}
      </p>
      {(stage.fining || stage.fined) && (
        <p className={c("fine", "rough")} role="group" aria-label={`Wrong Double: ${said} minus ${Math.abs(d)}${fined.length > 1 ? " each" : ""}`}>
          <Outline fill={INK} sw={2.4} r={10} still /* docs/research/mocks/33a/favorites-scribble.html, showFines */ />
          {fined.length > 3 ? `${fined.length} wrong Doubles` : wide ? `Wrong Double: ${said}` : "Wrong Double"}
          {!wide && fined.length <= 3 && fined.map((id) => <Face key={id} id={id} still />)}
          <span className={c("pts", "rough")}>
            <Outline fill={SHEET} sw={2.6} r={12} still /* docs/research/mocks/33a/favorites-scribble.html, ptsChip */ />
            {minus(d)}
            {fined.length > 1 && (wide || fined.length > 3) ? " each" : ""}
          </span>
        </p>
      )}
    </>
  );
}

// The points go home: each number travels from where it was won (the winning card) or lost (the Double's mark) to the
// seat of the player it belongs to (docs/research/mocks/33a/favorites-scribble.html, fly and payOut: a stop of 450 ms,
// then 750 ms on the way, each a little after the one before). Without motion nothing travels: the number is simply on
// the seat when its beat comes. root: the play screen, which holds the places and the seats.
export function Flyers({ jobs, root }: { jobs: { id: number; d: number; from: "cards" | "x2" }[]; root: RefObject<HTMLElement | null> }) {
  const still = useReducedMotion();
  const chips = useRef<(HTMLSpanElement | null)[]>([]);
  useEffect(() => {
    if (still) return;
    // docs/research/mocks/33a/favorites-scribble.html, payOut: 140 ms apart, or less so that all leave within 600 ms.
    const stagger = Math.min(140, 600 / Math.max(1, jobs.length));
    const flights = jobs.flatMap((job, k) => {
      const chip = chips.current[k];
      const start = root.current?.querySelector(`[data-spot="${job.id}"] [data-fly="${job.from}"]`)?.getBoundingClientRect();
      const end = root.current?.querySelector(`[data-seat="${job.id}"] .${styles.av}`)?.getBoundingClientRect();
      if (!chip || !start || !end) return [];
      chip.style.left = `${start.left + start.width / 2}px`;
      chip.style.top = `${start.top + start.height / 2}px`;
      chip.style.visibility = "visible";
      const to = `translate(${end.left + end.width / 2 - start.left - start.width / 2}px, ${end.top + end.height / 2 - start.top - start.height / 2}px) translate(-50%, -50%) scale(.8)`;
      // docs/research/mocks/33a/favorites-scribble.html, fly: 450 of its 1,200 ms standing, then the way, on its curve.
      return [chip.animate([{ transform: "translate(-50%, -50%)" }, { transform: "translate(-50%, -50%)", offset: 450 / 1200, easing: "cubic-bezier(.45, 0, .25, 1)" }, { transform: to }], { duration: 1200, delay: k * stagger, fill: "both" })];
    });
    return () => flights.forEach((flight) => flight.cancel());
    // The jobs of one beat never change while it lasts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still]);
  if (still) return null;
  return jobs.map((job, k) => (
    <span
      key={job.id}
      className={styles.flyer}
      aria-hidden="true"
      style={{ visibility: "hidden" }}
      ref={(el) => {
        chips.current[k] = el;
      }}
    >
      <Delta d={job.d} />
    </span>
  ));
}
