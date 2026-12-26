"use client";

// A Planted match in its room's page (docs/milestones/M36-36b-match.md, "The screens"): the step the server says, laid
// out as docs/research/mocks/36d/index.html lays it out: the paper on the left, what a player does on the right. Nothing here moves the match on: the server's
// clock does, so there is no Next anywhere ("How it runs"). Whoever watches sees it all, without controls.
import { useEffect, useRef, type ReactNode } from "react";
import { PLANTED_CUSTOM_LETTERS, PLANTED_CUSTOM_VALUE, PLANTED_PAY, PLANTED_ROUNDS } from "@/config/tunables";
import { customProblem, matches, pieces, reviewMs, type Mark, type Word } from "@/live/planted/rules";
import type { Clipping, PlantedPlayer, PlantedView } from "@/live/planted/state";
import type { LiveRoom } from "@/live/state";
import { beatAt } from "../match-play";
import { useElapsed } from "../match-parts";
import type { Room } from "../use-room";
import { Btn, Clip, Desk, Face, Faces, Figure, Lead, Photo, Prop, Ransom, Scribble, Strip, c } from "./look";
import { beatTimes, called, codesOf, moveOf, nonsenseOf, tapped, toggled, writeProblem } from "./play";
import type { PlantedHold } from "./use-planted";
import styles from "./planted.module.css";

export const KIND = ["Plain plant", "Hand-picked", "Double plant"] as const;
// What a round asks, in a line (docs/research/mocks/36a/index.html, intro).
const WHAT = [
  "Pick one of three words. The weirder the word, the more it pays for each reader it gets past: 1, 2 or 3.",
  "Your rival picks your word, and you pick theirs. One player is secretly clean: no word at all.",
  "Plant two words in one sentence. It pays double, but only from readers who circle neither. One player is clean.",
] as const;

type Live = LiveRoom & { game: "planted" };
// What every screen is given: the match, who is looking, and the names.
type Ctx = { match: PlantedView; me: number; hold: PlantedHold; room: Room; hosting: boolean };
const playerOf = (match: PlantedView, id: number): PlantedPlayer => match.players.find((p) => p.id === id)!;
const players = (match: PlantedView, ids: (number | string)[]): PlantedPlayer[] => ids.map((id) => playerOf(match, Number(id)));
const who = ({ match, me }: Ctx, id: number): string => (id === me ? "You" : playerOf(match, id).name);
const whose = (ctx: Ctx, id: number): string => (id === ctx.me ? "Your" : `${playerOf(ctx.match, id).name}'s`);
const list = (names: string[]): string => names.join(", ").replace(/, ([^,]*)$/, " and $1");
const names = (ctx: Ctx, ids: number[]): string => list(ids.map((id) => who(ctx, id)));

// A clipping, each gap drawn by `gap`.
function Story({ clipping, torn = false, left, right, gap }: { clipping: Clipping; torn?: boolean; left?: string; right?: string; gap: (writer: number, text: string | null) => ReactNode }) {
  return (
    <Clip head={clipping.head} torn={torn} left={left} right={right}>
      {clipping.parts.map((part, i) => ("writer" in part ? <span key={i}>{gap(part.writer, part.text)}</span> : <span key={i}>{part.text} </span>))}
    </Clip>
  );
}

const Chip = ({ word, on = false, onClick }: { word: Word; on?: boolean; onClick?: () => void }) =>
  onClick ? (
    <button type="button" className={c("wordchip", on && "on")} data-word={word.w} aria-pressed={on} onClick={onClick}>
      {word.w} <i>pays {word.v}</i>
    </button>
  ) : (
    <span className={c("wordchip", on && "on")} data-word={word.w}>
      {word.w} <i>pays {word.v}</i>
    </span>
  );

// What the round asks, on the mat over the clipping.
// A phone's bar has no room for the round, so it is
// said here there.
const Ask = ({ match }: { match: PlantedView }) => (
  <p className={styles.ask}>
    <b>
      Round {match.round + 1} of {PLANTED_ROUNDS}: {KIND[match.round]}.
    </b>{" "}
    {WHAT[match.round]}
  </p>
);

// The hand-picked round's first step: the word the next player in the clipping gets.
function Give({ ctx }: { ctx: Ctx }) {
  const { match, hold } = ctx;
  const give = match.mine?.give;
  const { draft } = hold;
  const typed = draft.typed.trim();
  const bad = typed ? customProblem(typed) : null;
  const move = moveOf(match, ctx.me, draft);
  const shown = give ? [playerOf(match, give.to)] : match.players;
  return (
    <Desk
      on="scissors"
      side={
        give && !give.gave ? (
          <>
            <Lead prop="typewriter">Pick {playerOf(match, give.to).name}&apos;s word</Lead>
            <div className={styles.words}>
              {give.offer.map((word, i) => (
                <Chip key={word.w} word={word} on={draft.give === i} onClick={() => hold.change({ give: i })} />
              ))}
            </div>
            <label className={styles.small} htmlFor="planted-typed">
              Or type your own. It pays them {PLANTED_CUSTOM_VALUE}, and they&apos;ll see you typed it.
            </label>
            <input
              id="planted-typed"
              className={c("typed", draft.give === "typed" && "on")}
              maxLength={PLANTED_CUSTOM_LETTERS[1]}
              value={draft.typed}
              placeholder="any one word"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              onChange={(event) => {
                const word = event.target.value;
                hold.change((was) => ({ typed: word, give: word.trim() && !customProblem(word.trim()) ? "typed" : was.give === "typed" ? null : was.give }));
              }}
            />
            <p className={c("small", "bad")} role="status">
              {bad ?? ""}
            </p>
            <Btn go disabled={!move} onClick={() => move && void hold.send(move)}>
              Hand it over
            </Btn>
          </>
        ) : (
          <Lead prop="typewriter">{give ? "Handed over. Waiting for the others" : "Everyone is picking a word"}</Lead>
        )
      }
    >
      <Clip head={`Round ${match.round + 1}: ${KIND[match.round]}`}>
        <Photo large={shown.length === 1}>
          {shown.map((p) => (
            <li key={p.id}>
              <Figure player={p} />
              {p.name}
            </li>
          ))}
        </Photo>
        <p>{WHAT[match.round]}</p>
      </Clip>
    </Desk>
  );
}

// A sentence with its code words marked as they are typed.
function Marked({ text, codes }: { text: string; codes: string[] }) {
  return pieces(text).map((piece, i) => (piece.word && codes.some((code) => matches(code, piece.t)) ? <mark key={i}>{piece.t}</mark> : <span key={i}>{piece.t}</span>));
}

// The player's own sentence, typed where it will stand. The text under the field marks the code words as they are typed
// (docs/research/mocks/36d/index.html, .type), and gives the field its height.
function Typing({ text, codes, max, onChange }: { text: string; codes: string[]; max: number; onChange: (text: string) => void }) {
  // The gap may be below the fold: it comes into view with the step (planted.module.css, .typing, has the room kept for
  // what stands over the foot of the page).
  const place = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    place.current!.scrollIntoView({ block: "nearest" });
  }, []);
  return (
    <span ref={place} className={styles.typing}>
      <span className={styles.ghost} aria-hidden="true">
        <Marked text={text} codes={codes} />{" "}
      </span>
      <textarea aria-label="Your sentence" maxLength={max} placeholder="Type a sentence that fits the story." spellCheck={false} value={text} onChange={(event) => onChange(event.target.value)} />
    </span>
  );
}

function Write({ ctx }: { ctx: Ctx }) {
  const { match, hold, me } = ctx;
  const write = match.mine?.write;
  if (!write) {
    // Watching: nothing of what is being written is shown to anyone.
    return (
      <Desk on="scissors" side={<Lead prop="typewriter">Everyone is writing</Lead>}>
        <Clip head={`Round ${match.round + 1}: ${KIND[match.round]}`}>
          <p>{WHAT[match.round]}</p>
        </Clip>
      </Desk>
    );
  }
  const { draft } = hold;
  const codes = codesOf(write, draft.chosen);
  const wrong = writeProblem(match, write, draft);
  const move = moveOf(match, me, draft);
  const giver = write.giver === null ? null : playerOf(match, write.giver);
  // Those they share the clipping with.
  const rivals = write.clipping.parts.flatMap((p) => ("writer" in p && p.writer !== me ? [p.writer] : []));
  const rival = rivals.length > 0 && (
    <div className={styles.rival}>
      <Faces players={players(match, rivals)} size={56} /* docs/research/mocks/36d/index.html, .rival */ />
      <span>
        <b>
          {rivals.length > 1 ? "Rivals" : "Rival"}: {names(ctx, rivals)}.
        </b>{" "}
        Fool more readers than them for +{PLANTED_PAY.rival}.
      </span>
    </div>
  );
  return (
    <Desk
      on="scissors"
      bar
      side={
        write.written !== null ? (
          <>
            <Lead prop="typewriter">Pasted in. Waiting for the others</Lead>
            {rival}
          </>
        ) : (
          <>
            <Lead prop="typewriter">Write your sentence</Lead>
            {write.clean ? (
              <>
                <p className={styles.stamp}>You are clean</p>
                <p>
                  No word this round. Write something that looks planted: every reader who circles a word pays you {PLANTED_PAY.clean}.
                </p>
              </>
            ) : giver ? (
              <>
                <p className={styles.row}>
                  <Face player={giver} size={32} /* docs/research/mocks/36d/index.html, .by */ /> {giver.name} {write.offer[0].typed ? "typed a word for you" : "picked your word"}:
                </p>
                <div className={styles.words}>
                  <Chip word={write.offer[0]} on />
                </div>
              </>
            ) : (
              <>
                {write.need > 1 && <p>Pick two words. Both go in the same sentence.</p>}
                <div className={styles.words}>
                  {write.offer.map((word, i) => (
                    <Chip key={word.w} word={word} on={draft.chosen.includes(i)} onClick={() => hold.change((was) => ({ chosen: toggled(was.chosen, i, write.need) }))} />
                  ))}
                </div>
              </>
            )}
            <p className={c("small", wrong ? "bad" : null)} role="status">
              {wrong ? `${wrong} ` : ""}
              {[...draft.text.trim()].length} / {write.maxChars}
            </p>
            <Btn go disabled={!move} onClick={() => move && void hold.send(move)}>
              Paste it in
            </Btn>
            <p className={c("small", "extra")}>Your word can take an ending: light, lights, lighting.</p>
            {rival}
          </>
        )
      }
    >
      <Ask match={match} />
      <Story
        clipping={write.clipping}
        gap={(writer) => {
          const p = playerOf(match, writer);
          if (writer !== me) {
            return (
              <Strip player={p} label={p.name} className={styles.empty}>
                {p.in ? (
                  "is done"
                ) : (
                  <>
                    <span className={styles.vh}>is writing</span>
                    <Scribble />
                  </>
                )}
              </Strip>
            );
          }
          return (
            <Strip player={p} label="Your sentence" className={write.written === null ? styles.live : ""}>
              {write.written === null ? (
                // Room to type past the limit and see it said (docs/research/mocks/36a/index.html, write: 40 more).
                <Typing text={draft.text} codes={codes} max={write.maxChars + 40} onChange={(text) => hold.change({ text })} />
              ) : (
                <Marked text={write.written} codes={codes} />
              )}
            </Strip>
          );
        }}
      />
    </Desk>
  );
}

// Who is calling a sentence nonsense, for everyone to see.
function Callers({ ctx, writer }: { ctx: Ctx; writer: number }) {
  const { guess } = ctx.match;
  const calling = guess!.calling[writer] ?? [];
  if (!calling.length) return null;
  return (
    <span className={styles.callers}>
      <Faces players={players(ctx.match, calling)} size={24} /* docs/research/mocks/36d/index.html, .tag */ />{" "}
      <b>
        {calling.length} of {guess!.readers.length}
      </b>{" "}
      calling nonsense
    </span>
  );
}

function KudosButton({ ctx, to }: { ctx: Ctx; to: number }) {
  const { mine, step } = ctx.match;
  if (!mine?.canKudos.includes(to)) return null;
  const on = mine.kudos === to;
  return (
    <button type="button" className={c("tag", "kudo")} aria-pressed={on} onClick={() => void ctx.room.move(step, { do: "kudos", to: on ? null : to })}>
      <Prop name="star" />
      Kudos
    </button>
  );
}

function Guess({ ctx }: { ctx: Ctx }) {
  const { match, hold, me, room } = ctx;
  const guess = match.guess!;
  const { draft } = hold;
  const writers = guess.clipping.parts.flatMap((p) => ("writer" in p ? [p.writer] : []));
  const reading = match.mine !== null && guess.readers.includes(me);
  const locked = match.mine?.locked ?? false;
  const marks = locked ? match.mine!.marks : draft.marks;
  const count = `Clipping ${match.clipping + 1} of ${match.clippings}`;
  // A change in who this reader calls nonsense goes to everyone as it is made.
  const set = (next: Record<string, Mark>) => {
    hold.change({ marks: next });
    if (nonsenseOf(next) !== nonsenseOf(draft.marks)) void room.move(match.step, { do: "guess", marks: next, lock: false });
  };
  const calls = (writer: number) => (
    <span className={styles.callrow}>
      <Callers ctx={ctx} writer={writer} />
    </span>
  );
  if (!reading) {
    return (
      <Desk
        on="pencil"
        side={
          <>
            <Lead prop="lens">{writers.includes(me) ? "The others are reading your clipping" : "The readers are at it"}</Lead>
            <p>More than half of the {guess.readers.length} readers calling nonsense throws a sentence out.</p>
          </>
        }
      >
        <Story
          clipping={guess.clipping}
          right={count}
          gap={(writer, text) => (
            <Strip player={playerOf(match, writer)} label={who(ctx, writer)} foot={<KudosButton ctx={ctx} to={writer} />}>
              {text}
              {calls(writer)}
            </Strip>
          )}
        />
      </Desk>
    );
  }
  const textOf = (writer: number): string => guess.clipping.parts.flatMap((p) => ("writer" in p && p.writer === writer ? [p.text!] : []))[0];
  // What a reader has marked on a sentence, as their side of the desk says it.
  const pick = (writer: number): ReactNode => {
    const mark = marks[writer];
    if (!mark) return <em>{guess.taps > 1 ? "tap two words" : "tap a word"}</em>;
    if (mark.type !== "tap") return mark.type;
    const words = pieces(textOf(writer)).filter((p) => p.word);
    return (
      <>
        {mark.taps.map((n) => (
          <span key={n}>{words[n].t}</span>
        ))}
        {mark.taps.length < guess.taps && <em>one more</em>}
      </>
    );
  };
  const call = (writer: number, type: "nonsense" | "clean", children: ReactNode) => (
    <button type="button" className={styles.tag} aria-pressed={marks[writer]?.type === type} disabled={locked} onClick={() => set(called(marks, writer, type))}>
      {children}
    </button>
  );
  return (
    <Desk
      on="pencil"
      bar
      side={
        <>
          <Lead prop="lens">Which word was planted?</Lead>
          <p className={guess.canClean ? undefined : styles.extra}>
            Tap {guess.taps > 1 ? "the two words" : "the one word"} in each taped sentence.{guess.canClean ? " One player this round is clean: no word at all." : ""}
          </p>
          <div className={styles.picks}>
            {writers.map((writer) => (
              <div key={writer} className={styles.pick}>
                <Face player={playerOf(match, writer)} size={72} /* docs/research/mocks/36d/index.html, .pick */ />
                <div>
                  <span className={styles.for}>Your pick for {playerOf(match, writer).name}</span>
                  <b>{pick(writer)}</b>
                </div>
              </div>
            ))}
          </div>
          {locked ? (
            <p className={styles.pen}>Locked in. Waiting for the other readers.</p>
          ) : (
            <Btn go onClick={() => void hold.send({ do: "guess", marks, lock: true })}>
              Lock in my guesses
            </Btn>
          )}
          <p className={c("small", "extra")}>
            Everyone sees who calls nonsense. More than half of the {guess.readers.length} readers throws the sentence out. You have one kudos a round.
          </p>
        </>
      }
    >
      <Story
        clipping={guess.clipping}
        right={count}
        gap={(writer, text) => {
          const mark = marks[writer];
          return (
            <Strip
              player={playerOf(match, writer)}
              label={playerOf(match, writer).name}
              foot={
                <>
                  {call(
                    writer,
                    "nonsense",
                    <>
                      <Prop name="stamp" />
                      Nonsense
                    </>,
                  )}
                  {guess.canClean && call(writer, "clean", "Clean")}
                  <KudosButton ctx={ctx} to={writer} />
                </>
              }
            >
              {pieces(text!).map((piece, i) => {
                // A word joiner keeps a comma or full stop on its word's line: the word is a button, which a line may end after.
                if (!piece.word) return <span key={i}>{/^\s/.test(piece.t) ? piece.t : `\u2060${piece.t}`}</span>;
                // The word's place among the sentence's words, which a tap names (src/live/planted/rules.ts, wordsOf).
                const n = pieces(text!)
                  .slice(0, i)
                  .filter((p) => p.word).length;
                const on = mark?.type === "tap" && mark.taps.includes(n);
                return (
                  <button key={i} type="button" className={c("w", on && "on")} aria-pressed={on} disabled={locked} onClick={() => set(tapped(marks, writer, n, guess.taps))}>
                    {piece.t}
                  </button>
                );
              })}
              {calls(writer)}
            </Strip>
          );
        }}
      />
    </Desk>
  );
}

// How many of a review's beats have landed by now, counted on the page's clock from where the server said the step was.
export function useBeats(match: PlantedView, arrived: number): number {
  const beats = match.review?.beats ?? [];
  const times = beatTimes(beats);
  const elapsed = match.review && match.left !== null ? reviewMs(beats) - match.left : 0;
  const now = useElapsed(match.step, times, elapsed, arrived);
  return match.review ? beatAt(times, now).passed : 0;
}

// A sentence's review, played as its beats: a word lights up, the faces of who circled it land one by one, then the
// verdict; the planted word last; then who got what.
function Review({ ctx, shown }: { ctx: Ctx; shown: number }) {
  const { match } = ctx;
  const review = match.review!;
  const { writer, codes } = review;
  const author = playerOf(match, writer);
  const done = review.beats.slice(0, shown);
  const last = done.length - 1;
  const cur = done[last];
  const at: Record<number, { faces: { reader: number; slam: boolean }[]; verdict: boolean | null; fresh: boolean }> = {};
  let over: ReactNode = null;
  let struck = "";
  done.forEach((beat, k) => {
    // The newest beat is the one that lands. React keeps a drawn beat's element, so its animation plays once, not at
    // every new reply.
    const now = k === last;
    if (beat.k === "word" || beat.k === "face" || beat.k === "verdict") {
      const mark = (at[beat.i] ??= { faces: [], verdict: null, fresh: false });
      if (beat.k === "face") mark.faces.push({ reader: beat.reader, slam: now });
      if (beat.k === "verdict") {
        mark.verdict = beat.right;
        mark.fresh = now;
      }
    }
    if (beat.k === "thrown") {
      struck = c("struck", now && "fresh");
      over = <span className={c("bigstamp", now && "slam")}>Thrown out</span>;
    }
    if (beat.k === "clean") over = <span className={c("bigstamp", now && "slam")}>Clean</span>;
  });
  const parts = pieces(review.text);
  const wordAt = (i: number) => parts.filter((p) => p.word)[i].t;
  let n = -1;
  const words = parts.map((piece, i) => {
    if (!piece.word) return <span key={i}>{piece.t}</span>;
    n++;
    const mark = at[n];
    if (!mark) {
      return (
        <span key={i} className={styles.w}>
          {piece.t}
        </span>
      );
    }
    const tag = mark.verdict === true ? (mark.faces.length ? "caught" : "got away") : mark.verdict === false ? "✗" : "";
    return (
      <span key={i} className={c("w", mark.verdict === true ? "code" : mark.verdict === false ? "miss" : "hl", mark.fresh && "hit")}>
        {(mark.faces.length > 0 || tag) && (
          <span className={c("gs", mark.fresh && "slam")}>
            {mark.faces.map((f) => (
              <Face key={f.reader} player={playerOf(match, f.reader)} size={24} slam={f.slam} /* docs/research/mocks/36d/index.html, review */ />
            ))}
            {tag}
          </span>
        )}
        {piece.t}
      </span>
    );
  });
  const quote = (i: number) => `“${wordAt(i)}”`;
  const circled = (i: number) => done.flatMap((b) => (b.k === "face" && b.i === i ? [b.reader] : []));
  let say: ReactNode;
  let body: ReactNode = null;
  if (!cur) {
    say = `${whose(ctx, writer)} sentence. Who circled what?`;
  } else if (cur.k === "word") say = `Who circled ${quote(cur.i)}?`;
  else if (cur.k === "face") {
    say = (
      <>
        {names(ctx, circled(cur.i))} circled {quote(cur.i)}
      </>
    );
  } else if (cur.k === "verdict" && !cur.right) {
    say = (
      <>
        {names(ctx, circled(cur.i))} circled {quote(cur.i)}. <span className={c("stamp", "slam")}>Wrong</span>
      </>
    );
  } else if (cur.k === "verdict") {
    say = circled(cur.i).length ? (
      <>
        {names(ctx, circled(cur.i))} caught {quote(cur.i)}. <span className={c("stamp", "good", "slam")}>Caught</span>
      </>
    ) : (
      <>
        Nobody circled {quote(cur.i)}. <span className={c("stamp", "good", "slam")}>Got away</span>
      </>
    );
  } else if (cur.k === "call") {
    say = (
      <>
        {names(ctx, cur.readers)} called it {cur.what}. {cur.what === "clean" ? <span className={c("stamp", "slam")}>Wrong</span> : "Not enough readers agreed."}
      </>
    );
  } else if (cur.k === "thrown") {
    say = (
      <>
        {names(ctx, cur.readers)} called it nonsense. That&apos;s more than half. <span className={c("stamp", "good", "slam")}>Thrown out</span>
      </>
    );
  } else if (cur.k === "clean") {
    say = (
      <>
        <span className={c("stamp", "good", "slam")}>Clean</span> {who(ctx, writer)} had no word. {cur.readers.length ? `${names(ctx, cur.readers)} called it.` : "Nobody called it."}
      </>
    );
  } else {
    const readers = Object.keys(review.from).map(Number);
    const by = (...results: string[]) => readers.filter((q) => results.includes(review.from[q].result));
    // No row for a thing nobody did.
    const row = (label: string, ids: number[], pay?: string) => ids.length > 0 && (
      <div className={styles.trow}>
        <span>{label}</span>
        <span className={styles.faces}>
          <Faces players={players(match, ids)} size={34} /* docs/research/mocks/36d/index.html, .tally */ />
        </span>
        <span className={styles.pen}>{pay}</span>
      </div>
    );
    const both = 2 * PLANTED_PAY.catch + PLANTED_PAY.both;
    const best = Object.keys(review.rival ?? {}).map(Number);
    say = review.thrown ? (
      `${who(ctx, writer)} wrote nonsense.`
    ) : review.clean ? (
      `${who(ctx, writer)} ${writer === ctx.me ? "were" : "was"} clean.`
    ) : (
      <>
        {who(ctx, writer)} planted{" "}
        {codes.map((code, i) => (
          <span key={code.w}>
            {i > 0 && "and "}
            <span className={c("w", "code")}>{code.w}</span>{" "}
            <span className={styles.small}>
              {code.typed ? "typed, " : ""}
              {code.v}
            </span>{" "}
          </span>
        ))}
      </>
    );
    body = (
      <>
        {review.thrown ? (
          <>
            {row("Called nonsense", by("called nonsense"), `+${PLANTED_PAY.nonsenseCall} each`)}
            {row("Didn't", by("thrown out"))}
          </>
        ) : review.clean ? (
          <>
            {row("Called clean", by("called clean"), `+${PLANTED_PAY.cleanCall} each`)}
            {row("Took the bait", by("baited"))}
            {row("No guess", by("no guess"))}
          </>
        ) : (
          <>
            {codes.length > 1 ? (
              <>
                {row("Caught both", by("caught"), `+${both} each`)}
                {row("Caught one", by("caught one"), `+${PLANTED_PAY.catch} each`)}
              </>
            ) : (
              row("Caught it", by("caught"), `+${PLANTED_PAY.catch} each`)
            )}
            {row("Fooled", by("fooled"))}
          </>
        )}
        <p className={c("got", "slam")}>
          {who(ctx, writer)} +{review.got}
        </p>
        {review.rival && (
          <p className={styles.row}>
            <b>Rivals:</b>{" "}
            {best.length === 1 ? (
              <>
                {who(ctx, best[0])} fooled more. <span className={styles.pen}>+{PLANTED_PAY.rival}</span>
              </>
            ) : best.length ? (
              <>
                a tie. <span className={styles.pen}>+{PLANTED_PAY.rivalTied} each</span>
              </>
            ) : (
              "nobody fooled anyone, so no bonus."
            )}
          </p>
        )}
      </>
    );
  }
  return (
    <Desk
      on="stamp"
      className={styles.reviewing}
      side={
        <>
          <div className={styles.star}>
            <Figure player={author} />
            <p className={styles.say} role="status">
              {say}
            </p>
          </div>
          {body}
          {match.mine && writer !== ctx.me && <KudosButton ctx={ctx} to={writer} />}
        </>
      }
    >
      <Story
        clipping={{ head: review.clipping.head, parts: [{ writer, text: review.text }] }}
        torn
        left={`Clipping ${match.clipping + 1} of ${match.clippings}`}
        right={`Sentence ${review.sentence + 1} of ${review.sentences}`}
        gap={() => (
          <Strip player={author} label={who(ctx, writer)} className={styles.big}>
            {struck ? <span className={struck}>{words}</span> : words}
            {over}
          </Strip>
        )}
      />
    </Desk>
  );
}

const ranked = (match: PlantedView): PlantedPlayer[] => [...match.players].sort((a, b) => b.score - a.score || a.id - b.id);

// Everyone's place, points and name, the best first. made: what else is said of a player's points.
function Places({ ctx, made, best = [] }: { ctx: Ctx; made: (player: PlantedPlayer) => string; best?: number[] }) {
  return (
    <ol className={styles.board}>
      {ranked(ctx.match).map((p, i) => (
        <li key={p.id} className={p.away ? styles.gone : undefined}>
          <span className={styles.rank}>{i + 1}</span>
          <Face player={p} size={40} /* docs/research/mocks/36d/index.html, .staff .face, a little larger */ />
          <span>
            {who(ctx, p.id)} {best.includes(p.id) && <span className={styles.stamp}>Best writer</span>}
          </span>
          <span className={styles.gain}>{made(p)}</span>
          <b>{p.score}</b>
        </li>
      ))}
    </ol>
  );
}

// Whoever has the most points, in the front page's photograph.
const leaders = (match: PlantedView): PlantedPlayer[] => ranked(match).filter((p, _, all) => p.score === all[0].score);
const Leaders = ({ match }: { match: PlantedView }) => (
  <Photo large>
    {leaders(match).map((p) => (
      <li key={p.id}>
        <Figure player={p} />
        {p.name}
      </li>
    ))}
  </Photo>
);

// The scores between rounds. Kudos stay secret until the end.
function Board({ ctx }: { ctx: Ctx }) {
  const { match } = ctx;
  const kudos = match.mine?.kudos ?? null;
  const first = leaders(match);
  return (
    <Desk
      on="gluepot"
      side={
        <>
          <Lead>After round {match.round + 1}</Lead>
          <Places ctx={ctx} made={(p) => `+${match.board![p.id]}`} />
        </>
      }
    >
      <Clip right={`Round ${match.round + 2} of ${PLANTED_ROUNDS} is next`} head={`${names(ctx, first.map((p) => p.id))} ${first.length === 1 && first[0].id !== ctx.me ? "leads" : "lead"}`}>
        <Leaders match={match} />
        <p>
          {match.mine ? (kudos === null ? "You gave no kudos this round. " : `Your kudos went to ${playerOf(match, kudos).name}. `) : ""}Kudos stay secret until the end.
        </p>
      </Clip>
    </Desk>
  );
}

function End({ ctx }: { ctx: Ctx }) {
  const { match, room, hosting } = ctx;
  const end = match.end!;
  const winners = leaders(match).map((p) => p.id);
  const line = `${names(ctx, winners)} ${winners.length === 1 && winners[0] !== ctx.me ? "wins" : "win"}`;
  return (
    <Desk
      on="gluepot"
      side={
        <>
          <Lead>Final scores</Lead>
          <Places ctx={ctx} best={end.best} made={(p) => (end.kudos[p.id] ? `${p.score - end.kudos[p.id] * PLANTED_PAY.kudos} + ${end.kudos[p.id]} kudos` : "")} />
          {hosting ? (
            <>
              <Btn go onClick={() => void room.start()}>
                Play again
              </Btn>
              <Btn quiet onClick={() => void room.toLobby()}>
                Back to the lobby
              </Btn>
            </>
          ) : (
            <p className={styles.small}>Waiting for the host to play again.</p>
          )}
        </>
      }
    >
      <Ransom as="h1" text={line} className={styles.wins} />
      <Clip head={end.featured.length > 0 ? "The sneakiest sentences" : "Nobody was fooled"} right="Final edition">
        <Leaders match={match} />
        {end.featured.map((f, i) => (
          <Strip key={i} player={playerOf(match, f.writer)} label={who(ctx, f.writer)}>
            {pieces(f.text).map((piece, k) =>
              piece.word && f.codes.some((code) => matches(code.w, piece.t)) ? (
                <span key={k} className={c("w", "code")}>
                  {piece.t}
                </span>
              ) : (
                <span key={k}>{piece.t}</span>
              ),
            )}
            <span className={styles.feat}>
              {f.clean ? "Clean, and baited" : "Fooled"} {f.fooled} of {f.readers} readers in round {f.round + 1}
            </span>
          </Strip>
        ))}
      </Clip>
    </Desk>
  );
}

export function PlantedMatch({ live, room, match, hold, shown }: { live: Live; room: Room; match: PlantedView; hold: PlantedHold; shown: number }) {
  const ctx: Ctx = { match, me: live.me, hold, room, hosting: live.me === live.hostId };
  switch (match.phase) {
    case "give":
      return <Give ctx={ctx} />;
    case "write":
      return <Write ctx={ctx} />;
    case "guess":
      return <Guess ctx={ctx} />;
    case "review":
      return <Review ctx={ctx} shown={shown} />;
    case "board":
      return <Board ctx={ctx} />;
    case "end":
      return <End ctx={ctx} />;
  }
}
