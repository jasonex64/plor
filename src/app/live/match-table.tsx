"use client";

// The table (docs/milestones/M33-33c-match.md, "Turns and the reveal"; docs/research/mocks/33a/favorites-scribble.html,
// "4. Play"): tricks, the objective, swaps and the Stack all happen inside one ring of portraits round the edge of the
// screen, with the middle left open, the player's hand along the bottom and the row they sit in under it. The server
// decides everything; this draws the step it says, and a reveal at the beat it is at (src/app/live/match-play.ts).
import { useLayoutEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from "react";
import { FAVORITES_OPENING, FAVORITES_STACK_MIN, FAVORITES_STACK_PAY, FAVORITES_SWAP_MAX, LIVE_SEATS } from "@/config/tunables";
import { roundPlan, type Rank } from "@/live/favorites/rules";
import type { HandCard, MatchView } from "@/live/favorites/state";
import type { LiveMessage, LiveRoom } from "@/live/state";
import { Doodle, Icon, ObjPic, Outline, Portrait } from "./crayon";
import { INK, SHEET, type ObjName } from "./crayon-lines";
import { Wordmark } from "./landing";
import { Hand } from "./match-hand";
import { STACK_MOST, sceneLayout, spotsLayout, type Show } from "./match-layout";
import { elapsedOf, madeMove, shownScores, stackEnds, stackMarks, stackStage, stackWords, trickLanded, trickMarks, trickStage, watchedMs } from "./match-play";
import { Chip, Crown, Delta, Face, KINDS, ObjCard, RankChip, Score, Tick, c, useElapsed, useSize, useTable } from "./match-parts";
import { Call, Flyers, Spot, type SpotResult } from "./match-spots";
import { Builder, Sky } from "./match-stack";
import { Btn } from "./parts";
import type { MatchHold } from "./use-match";
import type { Room } from "./use-room";
import styles from "./live.module.css";

// What is on a seat besides the portrait: the score, a tick when its player is done, whose turn it is and who is next,
// and what a trick gave or took.
type Marks = { tick?: boolean; turn?: boolean; next?: boolean; gain?: number; away?: boolean };

function PSeat({ id, score, marks = {}, at, inRow = false }: { id: number; score: number; marks?: Marks; at?: [number, number]; inRow?: boolean }) {
  const { seatName } = useTable();
  const { tick, turn, next, gain, away } = marks;
  return (
    <div className={c("pseat", turn && "turn", gain !== undefined && gain < 0 && "hit", away && "away")} style={at && { left: at[0], top: at[1] }} data-seat={id}>
      <span className={styles.who}>
        <Face id={id} />
        <Score value={score} />
        {tick && <Tick />}
        {turn && (
          <>
            <span className={c("tring", "rough")}>
              <Outline shape="circle" stroke={INK} sw={3.4} dash="2 8" /* docs/research/mocks/33a/favorites-scribble.html, markTurn */ />
            </span>
            <span className={c("chip", "rough", "dark", "nowmark")}>
              <Outline shape="circle" fill={INK} sw={2} still /* docs/research/mocks/33a/favorites-scribble.html, markTurn */ />
              <Icon name="pencil" />
            </span>
          </>
        )}
        {next && (
          <span className={c("nextmark", "rough")}>
            <Outline fill={SHEET} sw={2} r={7} still /* docs/research/mocks/33a/favorites-scribble.html, markTurn */ />
            next
          </span>
        )}
        {gain !== undefined && <Delta d={gain} className={styles.gain} />}
        {gain !== undefined && gain > 0 && <Crown />}
      </span>
      <span className={inRow ? styles.vh : styles.sname}>{seatName(id)}</span>
      {away && <span className={styles.vh}>away</span>}
    </div>
  );
}

// Whoever watches, in pencil: small at the ring's start for the players, or the viewer's own place in their row.
function WatcherSeat({ who, more, at }: { who: LiveRoom["players"][number]; more: number; at?: [number, number] }) {
  const { drawings, me } = useTable();
  return (
    <div className={c("pseat", "watcher")} style={at && { left: at[0], top: at[1] }}>
      <span className={styles.who}>
        <Portrait player={who.id} colour={null} drawing={drawings[who.id]?.drawing} />
        <span className={styles.eye}>
          <Icon name="eye" />
        </span>
      </span>
      {who.id === me ? <span className={styles.vh}>You, watching</span> : <span className={styles.sname}>{more ? `${more + 1} watching` : who.name}</span>}
      {who.id !== me && !more && <span className={styles.vh}>watching</span>}
    </div>
  );
}

// A chat line, for a moment, by whoever said it: beside the portrait, or over or under it, in the first of those places
// where it covers no portrait, card or words; if there is none, it stays in the drawer only
// (docs/research/mocks/33a/favorites-scribble.html, bubble).
function place(scene: HTMLElement, bubble: HTMLElement, player: number): void {
  const seat = scene.querySelector<HTMLElement>(`.${styles.ring} [data-seat="${player}"]`);
  if (!seat?.offsetWidth) {
    bubble.hidden = true;
    return;
  }
  const S = scene.getBoundingClientRect();
  const rect = (e: HTMLElement) => {
    if (e.classList.contains(styles.pbub)) return { l: e.offsetLeft, t: e.offsetTop, r: e.offsetLeft + e.offsetWidth, b: e.offsetTop + e.offsetHeight };
    const r = e.getBoundingClientRect();
    return { l: r.left - S.left, t: r.top - S.top, r: r.right - S.left, b: r.bottom - S.top };
  };
  const solid = [styles.pseat, `${styles.pseat} .${styles.chip}`, styles.wincrown, styles.spot, styles.nextup, styles.status, styles.call, `${styles.moment} > *`, `${styles.stackstage} > *`];
  const taken = [...scene.querySelectorAll<HTMLElement>(`${solid.map((s) => `.${s}`).join(", ")}, .${styles.pbub}[data-side]`)].filter((e) => e.offsetWidth).map(rect);
  const at = rect(seat);
  const cx = (at.l + at.r) / 2;
  const cy = (at.t + at.b) / 2;
  const gap = 10;
  const roomy = Math.min(200, S.width * 0.5);
  const slim = Math.max(seat.offsetWidth + 16, 92);
  const within = (w: number) => Math.max(3, Math.min(S.width - w - 3, cx - w / 2));
  type Try = [string, number, (w: number, h: number) => [number, number]];
  const beside = (dir: number): Try => [dir > 0 ? "tl" : "tr", roomy, (w, h) => [dir > 0 ? at.r + gap : at.l - gap - w, cy - h / 2]];
  const over = (max: number): Try => ["td", max, (w, h) => [within(w), at.t - gap - h]];
  const under = (max: number): Try => ["tu", max, (w) => [within(w), at.b + gap]];
  const inward = cx < S.width / 2 ? 1 : -1;
  const tries = at.t < 8 ? [under(roomy), beside(inward), beside(-inward)] : [beside(inward), over(slim), under(slim)];
  const placed = tries.some(([side, max, where]) => {
    bubble.style.maxWidth = `${max}px`;
    const w = bubble.offsetWidth;
    const h = bubble.offsetHeight;
    const [l, t] = where(w, h);
    const hit = l < 2 || t < 2 || l + w > S.width - 2 || t + h > S.height - 2 || taken.some((o) => l < o.r + 4 && l + w > o.l - 4 && t < o.b + 4 && t + h > o.t - 4);
    if (hit) return false;
    bubble.dataset.side = side;
    bubble.style.left = `${l}px`;
    bubble.style.top = `${t}px`;
    bubble.style.setProperty("--tx", `${cx - l}px`);
    return true;
  });
  if (!placed) bubble.hidden = true;
}

function Bubbles({ lines, scene }: { lines: LiveMessage[]; scene: RefObject<HTMLDivElement | null> }) {
  const made = useRef(new Map<number, HTMLDivElement>());
  useLayoutEffect(() => {
    for (const line of lines) {
      const bubble = made.current.get(line.id);
      if (scene.current && bubble && bubble.dataset.side === undefined && !bubble.hidden) place(scene.current, bubble, line.playerId);
    }
  }, [lines, scene]);
  // For the eye: the same lines are read out from the page's one live region (src/app/live/room.tsx).
  return (
    <div aria-hidden="true">
      {lines.map((line) => (
        <div
          key={line.id}
          className={c("pbub", "rough")}
          ref={(el) => {
            if (el) made.current.set(line.id, el);
            else made.current.delete(line.id);
          }}
        >
          <Outline fill={SHEET} sw={2.6} r={12} still /* docs/research/mocks/33a/favorites-scribble.html, bubble */ />
          <span>{line.text}</span>
          <svg className={styles.tail} viewBox="0 0 14 10">
            <path d="M1 0L7 9L13 0" />
          </svg>
        </div>
      ))}
    </div>
  );
}

// What every hand is dealt, shown once: the ranks, never which card is which
// (docs/research/mocks/33a/favorites-scribble.html, mixRow).
function Mix() {
  return (
    <div className={styles.mix}>
      <span>Every hand has</span>
      <span className={styles.mixrow} role="img" aria-label="two number 1s, two 2s, two 3s, a 4, a 5 and a hated one">
        {FAVORITES_OPENING.map((rank, i) => (
          <RankChip key={i} rank={rank as Rank} />
        ))}
      </span>
    </div>
  );
}

// The steps the table shows.
export const TABLE_PHASES = ["deal", "trick", "reveal", "objective", "landing", "swap", "stack", "stackReveal"] as const;

export function Play({
  live,
  room,
  match,
  arrived,
  hold,
  timer,
  inbar,
  controls,
}: {
  live: LiveRoom;
  room: Room;
  match: MatchView;
  arrived: number;
  hold: MatchHold;
  timer: ReactNode;
  // Wide enough, the logo, the objective, the timer and the page's buttons sit in the player's own row, and the ring has
  // the top edge too (docs/research/mocks/33a/favorites-scribble.html, placeBars).
  inbar: boolean;
  controls: ReactNode;
}) {
  const { me, nameOf } = useTable();
  const root = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const { w: W, h: H } = useSize(scene);
  const { phase, mine } = match;
  const { draft, change, send } = hold;
  const plan = match.kind ? roundPlan(match.round, match.kind) : null;
  const need = plan?.need ?? 1;

  // Where a reveal is: the server's length for it, less what is left, read again at each beat.
  const shown = match.shown ?? [];
  const total = watchedMs(match);
  const fines = shown.some((s) => s.points < 0);
  const ends = phase === "stackReveal" ? stackEnds(shown) : [];
  const marks = phase === "reveal" ? trickMarks(shown.length, fines) : phase === "stackReveal" ? stackMarks(ends) : [];
  const elapsed = useElapsed(match.step, marks, total === null ? 0 : elapsedOf(total, match.left), arrived);
  const trick = phase === "reveal" ? trickStage(elapsed, shown.length, fines) : null;
  const stack = phase === "stackReveal" ? stackStage(elapsed, ends) : null;
  const scores = shownScores(match, elapsed);

  // The trick going on: who lays in what order, whose turn it is, who is next.
  const laid = match.laying?.laid ?? [];
  const order = match.laying?.order ?? shown.map((s) => s.player);
  const turn = match.laying?.turn ?? null;
  const next = turn === null ? null : (order[order.indexOf(turn) + 1] ?? null);
  const myTurn = turn === me;
  const show: Show = phase === "trick" ? "lay" : phase === "reveal" ? (trick!.ruled ? "reveal" : "lay") : false;
  const whole = phase === "stackReveal";
  // The final: its landing, the swap before it, the Stack and its reveal.
  const final = phase === "stack" || whole || ((phase === "swap" || phase === "landing") && match.trick > 0);
  const kind: ObjName | null = final ? "stack" : phase === "objective" ? null : match.kind;

  const ring = match.players.filter((p) => p.id !== me);
  const watchers = live.players.filter((p) => p.colour === null && !match.players.some((mp) => mp.id === p.id));
  const dbl = laid.some((l) => l.double) || (phase === "reveal" && shown.some((s) => s.double));
  const L = W > 0 && H > 0 ? sceneLayout(W, H, ring.length, { show, dbl, whole, watching: !mine }) : null;
  const S = L && show ? spotsLayout(L.mid, order.length, need === 2, show === "reveal") : null;
  // A seat's centre in the scene; the viewer's own is under it, in their row.
  const seatAt = (id: number): [number, number] => (L && L.seats[ring.findIndex((p) => p.id === id)]) || [W / 2, H + 80]; // docs/research/mocks/33a/favorites-scribble.html, #me: a 50 to 60px portrait under the hand's foot

  // What the player may do now, and what they have already sent in this step.
  const sent = { swap: madeMove(mine, "swap"), stack: madeMove(mine, "stack"), next: madeMove(mine, "next"), play: madeMove(mine, "play") };
  const hand = mine?.hand ?? [];
  const inHand = (ids: string[]) => ids.flatMap((id) => hand.find((card) => card.id === id) ?? []);
  const raised = inHand(draft.raised).map((card) => card.id);
  const row: HandCard[] = phase === "stack" ? inHand(sent.stack?.cards ?? draft.row) : [];
  const mode = !mine ? null : phase === "trick" && !sent.play && !laid.some((l) => l.player === me) ? "play" : phase === "swap" && !sent.swap ? "swap" : phase === "stack" && !sent.stack ? "stack" : null;
  const canDouble = Boolean(mine?.canDouble);
  const play = (cards: string[]) => {
    change({ raised: [], double: false });
    void send({ do: "play", cards, double: draft.double && canDouble });
  };
  // Tap once to raise a card, again to play it. Before the player's turn a card can be raised ready, and a second tap
  // puts it back. With nothing asked, a tap only raises it to read (docs/research/mocks/33a/favorites-scribble.html, tapCard).
  const tap = (id: string) => {
    const has = raised.includes(id);
    if (mode === "stack") return change((was) => ({ row: [...was.row.filter((x) => x !== id), id] }));
    if (mode === "play" && need === 1 && has && myTurn) return play([id]);
    if ((mode === "play" && need === 2) || mode === "swap") {
      return change((was) => ({ raised: has ? was.raised.filter((x) => x !== id) : [...was.raised.filter((x) => hand.some((card) => card.id === x)), id].slice(-FAVORITES_SWAP_MAX) }));
    }
    change({ raised: has ? [] : [id] });
  };

  // The button on the right of the player's seat (docs/research/mocks/33a/favorites-scribble.html, refreshActions).
  const read = trick ? trick.paid && (!fines || trick.fined) : Boolean(stack?.won);
  const go = ((): { label: string; ok: boolean; hidden?: boolean; act?: () => void } => {
    if (phase === "trick") return { label: need === 2 ? "Play 2" : "Play", ok: mode === "play" && myTurn && raised.length === need, act: () => play(raised) };
    if (phase === "swap") {
      const n = sent.swap ? sent.swap.cards.length : raised.length;
      return { label: n ? `Swap ${n}` : "Keep all", ok: mode === "swap", act: () => void send({ do: "swap", cards: raised }) };
    }
    if (phase === "stack") return { label: "Lock in", ok: mode === "stack" && row.length >= FAVORITES_STACK_MIN, act: () => void send({ do: "stack", cards: row.map((card) => card.id) }) };
    // A result stays a moment, or until everyone has pressed Next.
    if (trick || stack) return { label: "Next", ok: !sent.next, hidden: !read, act: () => void send({ do: "next" }) };
    return { label: "Play", ok: false, hidden: true };
  })();

  // The line of words at the top of the middle; loud is for "Your turn".
  const status = ((): { text: string; sub?: string; loud?: boolean } => {
    if (phase === "trick" && turn !== null) {
      if (myTurn) return { text: "Your turn", loud: true };
      return { text: `${nameOf(turn)}'s turn`, sub: next === null ? "last to lay" : next === me ? "then you" : `then ${nameOf(next)}` };
    }
    if (phase === "reveal") return { text: "All in" };
    if (phase === "swap") {
      // docs/milestones/M33-favorites-live-game.md, "The match", 5: the two cards drawn before round 2 are a #1 and a #3.
      const sub = final ? "then everyone draws" : "then everyone draws a #1 and a #3";
      if (!mine) return { text: "Swapping", sub };
      return { text: sent.swap ? (sent.swap.cards.length ? `Swapping ${sent.swap.cards.length}` : "Keeping all") : `Swap up to ${FAVORITES_SWAP_MAX}`, sub };
    }
    if (phase === "stack") return { text: !mine ? "Stacking" : sent.stack ? "Locked in" : `Lay ${FAVORITES_STACK_MIN} to ${STACK_MOST}, most liked first` };
    if (stack) return { text: stackWords(shown, stack, scores, me, nameOf) };
    return { text: "" };
  })();

  const where = final ? "The final" : phase === "swap" ? "Swap" : `Round ${match.round + 1}`;
  const marksOf = (id: number): Marks => {
    const p = match.players.find((mp) => mp.id === id)!;
    const result = trick ? shown.find((s) => s.player === id) : undefined;
    return {
      away: p.away,
      tick: phase === "trick" ? laid.some((l) => l.player === id) : (phase === "swap" || phase === "stack") && p.in,
      turn: turn === id,
      next: next === id,
      gain: result && result.points !== 0 && trickLanded(result.points, trick!) ? result.points : undefined,
    };
  };
  const objChip = (
    <span className={c("obj", "rough", !kind && "hid")} key={kind}>
      <Outline fill={SHEET} sw={2.6} r={10} still /* docs/research/mocks/33a/favorites-scribble.html, #obj */ />
      {kind && <ObjPic name={kind} />}
      <span>{kind ? KINDS[kind].tag : ""}</span>
    </span>
  );
  const whereLine = (
    <span className={styles.where}>
      <span>{where}</span>
      {plan && (phase === "trick" || phase === "reveal") && (
        <span className={styles.pips} role="img" aria-label={`Trick ${match.trick + 1} of ${plan.tricks}`}>
          {Array.from({ length: plan.tricks }, (_, i) => (
            <i key={i} className={i <= match.trick ? styles.on : undefined} />
          ))}
        </span>
      )}
    </span>
  );
  const sceneStyle = L && {
    "--sw": `${L.sw}px`,
    "--sh": `${L.sh}px`,
    "--avs": `${L.avs}px`,
    "--nfs": `${L.nfs}px`,
    "--mx": `${L.mx}px`,
    "--mw": `${L.mid.w}px`,
    "--sy": `${L.sy}px`,
    "--sth": `${L.sth}px`,
    "--my": `${L.mid.y}px`,
    "--mh": `${L.mid.h}px`,
    "--calm": `${L.mid.calm}px`,
    "--ncx": `${L.mx + L.mid.w / 2}px`,
    "--ncy": `${L.mid.y + L.mid.calm / 2}px`,
    ...(S && {
      "--tp": `${S.tp}px`,
      "--rk": `${S.rk}px`,
      "--rkf": `${S.rkf}px`,
      "--cfs": `${S.cfs}px`,
      "--tfs": `${S.tfs}px`,
      "--bfs": `${S.bfs}px`,
      "--wav": `${S.wav}px`,
      "--hh2": `${S.hh}px`,
      "--hav": `${S.hav}px`,
      "--hfs": `${S.hfs}px`,
    }),
  };
  // docs/research/mocks/33a/favorites-scribble.html, landing: a card lands with a bounce of .55 s; a page that arrives
  // after it shows the card where it lies.
  const lands = elapsed < 550;
  const picker = match.objective?.picker;
  const watching = live.players.find((p) => p.id === me)!;
  // A watcher is dealt in next time if a seat is free for them (docs/milestones/M33-33c-match.md, Seats).
  const seatNext = watchers.findIndex((p) => p.id === me) < LIVE_SEATS - match.players.filter((p) => !p.away).length;

  return (
    <section ref={root} className={c("screen", "play", show === "reveal" && "revealing", whole && "stackshow")} aria-label="Play">
      {!inbar && (
        <div className={styles.trickbar}>
          {objChip}
          {whereLine}
          {timer}
        </div>
      )}
      <div ref={scene} className={c("scene", S?.tight && "tight", S?.nocat && "nocat", show === "reveal" && "ranks")} style={(sceneStyle ?? undefined) as CSSProperties | undefined}>
        {L && (
          <>
            <div className={styles.ring}>
              {!whole && ring.map((p, i) => <PSeat key={p.id} id={p.id} score={scores.get(p.id)!} marks={marksOf(p.id)} at={L.seats[i]} />)}
              {!whole && mine && watchers.length > 0 && <WatcherSeat who={watchers[0]} more={watchers.length - 1} at={L.watcher} />}
              {!whole && L.doodles.map((d, i) => <Doodle key={`${i}-${d.name}`} name={d.name} seed={60 + i} className={styles.gd} style={{ width: d.size, left: d.x, top: d.y }} /* docs/research/mocks/33a/favorites-scribble.html, layoutScene: seeds from 60 */ />)}
            </div>
            <p className={c("status", status.loud && "loud")}>
              <span className={styles.sline}>
                <span className={styles.stext} aria-live="polite" key={status.loud ? `loud ${match.step}` : "quiet"}>
                  {status.text}
                </span>
                <span className={styles.ssub}>{status.sub}</span>
              </span>
              {phase === "trick" && plan && (
                <Chip className={styles.pot} label={`${plan.value} ${plan.value === 1 ? "point" : "points"} a trick`}>
                  +{plan.value}
                </Chip>
              )}
            </p>
            <div className={styles.call} aria-live="polite">
              {trick?.ruled && match.kind && <Call shown={shown} kind={match.kind} stage={trick} wide={W >= 700} /* docs/research/mocks/33a/favorites-scribble.html, showCall: 700px */ />}
            </div>
            <div className={c(phase === "trick" && "snap")}>
              {S &&
                order.map((id, i) => {
                  const done = shown.find((s) => s.player === id);
                  const on = laid.find((l) => l.player === id);
                  const result: SpotResult | null = trick && done ? { turned: trick.turned > i, called: trick.called, won: done.won, points: done.points, fined: done.points < 0 && (trick.fining || trick.fined) } : null;
                  return <Spot key={id} id={id} at={S.cells[i]} from={seatAt(id)} spots={S} cards={done?.cards ?? on?.cards ?? null} double={Boolean(done?.double ?? on?.double)} now={turn === id} result={result} />;
                })}
              {phase === "swap" && kind && <ObjCard kind={kind} look="mini" kick="Next" />}
              {phase === "stack" && !mine && <ObjCard kind="stack" look="mini" />}
            </div>
            {phase === "stack" && mine && <Builder row={row} pay={FAVORITES_STACK_PAY[match.settings.final === "small" ? "small" : "big"]} locked={Boolean(sent.stack)} onRow={(ids) => change({ row: ids })} />}
            {stack && <Sky match={match} stage={stack} scores={scores} pay={FAVORITES_STACK_PAY[match.settings.final === "small" ? "small" : "big"]} />}
            {phase === "deal" && (
              <div className={styles.moment}>
                <p className={styles.kick}>Round 1</p>
                <ObjCard kind="best" look="big" land={lands} />
                <Mix />
              </div>
            )}
            {phase === "landing" && kind && (
              <div className={styles.moment}>
                <p className={styles.kick}>{final ? "The final" : "Round 2"}</p>
                <ObjCard kind={kind} look="big" land={lands} />
              </div>
            )}
            {match.objective && picker !== undefined && (
              <div className={styles.moment}>
                <p className={styles.kick} aria-live="polite">
                  <Face id={picker} />
                  <span>{picker === me ? "You pick" : `${nameOf(picker)} picks`}</span>
                </p>
                <div className={styles.two}>
                  {match.objective.offer.map((offer, i) => (
                    <ObjCard key={offer} kind={offer} onPick={picker === me ? () => void send({ do: "objective", which: i as 0 | 1 }) : undefined} />
                  ))}
                </div>
              </div>
            )}
            <Bubbles lines={room.bubbles} scene={scene} />
          </>
        )}
      </div>
      {mine ? (
        <Hand
          cards={phase === "deal" ? [] : hand.filter((card) => !row.includes(card))}
          raised={raised}
          tossed={sent.swap?.cards ?? []}
          scrub={mode !== "swap" && mode !== "stack" && need === 1}
          fling={mode === "play" && myTurn && need === 1 && raised.length === 1}
          onTap={tap}
          onRaise={(id) => change({ raised: [id] })}
          onFling={() => play(raised)}
        />
      ) : (
        <p className={styles.watchnote}>{seatNext ? "You're in next match" : "Watching"}</p>
      )}
      <div className={styles.pbar}>
        <div className={styles.barl}>
          {inbar && (
            <>
              <Wordmark />
              {objChip}
              {whereLine}
            </>
          )}
        </div>
        {mine && phase === "trick" && match.settings.double === "on" ? (
          <Btn main={draft.double && canDouble} aria-pressed={draft.double && canDouble} disabled={!canDouble || mode !== "play"} onClick={() => change((was) => ({ double: !was.double }))}>
            {canDouble ? "Double" : "Double used"}
          </Btn>
        ) : (
          <span />
        )}
        <div className={styles.me}>{mine ? <PSeat id={me} score={scores.get(me)!} marks={marksOf(me)} inRow /> : <WatcherSeat who={watching} more={0} />}</div>
        {mine && !go.hidden ? (
          <Btn main disabled={!go.ok} onClick={go.act}>
            {go.label}
          </Btn>
        ) : (
          <span />
        )}
        <div className={styles.barr}>
          {inbar && (
            <>
              {timer}
              {controls}
            </>
          )}
        </div>
      </div>
      {trick?.paying && <Flyers key="pay" root={root} jobs={shown.filter((s) => s.points > 0).map((s) => ({ id: s.player, d: s.points, from: "cards" as const }))} />}
      {trick?.fining && <Flyers key="fine" root={root} jobs={shown.filter((s) => s.points < 0).map((s) => ({ id: s.player, d: s.points, from: "x2" as const }))} />}
    </section>
  );
}

