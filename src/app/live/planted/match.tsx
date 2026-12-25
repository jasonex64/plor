"use client";

// A Planted match in its room's page (docs/milestones/M36-36b-match.md, "The screens"): the step the server says, drawn
// as the fourth mock draws it (docs/research/mocks/36a/index.html, VIEWS). Nothing here moves the match on: the server's
// clock does, so there is no Next anywhere ("How it runs"). Whoever watches sees it all, without controls.
import type { CSSProperties, ReactNode } from "react";
import { PLANTED_CUSTOM_LETTERS, PLANTED_CUSTOM_VALUE, PLANTED_PAY, PLANTED_ROUNDS } from "@/config/tunables";
import { customProblem, matches, pieces, reviewMs, type Mark, type Word } from "@/live/planted/rules";
import type { Clipping, PlantedPlayer, PlantedView } from "@/live/planted/state";
import type { LiveRoom } from "@/live/state";
import { beatAt } from "../match-play";
import { useElapsed } from "../match-parts";
import type { Room } from "../use-room";
import { Btn, Clip, Face, Faces, Note, Ransom, Scribble, Strip, Tally, c, hueOf } from "./look";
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
      {word.w} <i>{word.v}</i>
    </button>
  ) : (
    <span className={c("wordchip", on && "on")} data-word={word.w}>
      {word.w} <i>{word.v}</i>
    </span>
  );

// The round, and for a player their rival: the one they share a clipping with, or the two.
function RoundNote({ ctx }: { ctx: Ctx }) {
  const { match } = ctx;
  const group = match.mine?.write?.clipping.parts.flatMap((p) => ("writer" in p && p.writer !== ctx.me ? [p.writer] : [])) ?? [];
  return (
    <Note pop>
      <h3>
        Round {match.round + 1}: {KIND[match.round]}
      </h3>
      <p>{WHAT[match.round]}</p>
      {group.length > 0 && (
        <p className={styles.row}>
          <Faces players={players(match, group)} size={34} /* docs/research/mocks/36a/index.html, intro */ />
          <span>
            <b>
              {group.length > 1 ? "Rivals" : "Rival"}: {names(ctx, group)}.
            </b>{" "}
            Fool more readers than them for +{PLANTED_PAY.rival}.
          </span>
        </p>
      )}
    </Note>
  );
}

// Who is still at it, as faces with a scribble or "done".
function Waiting({ ctx, ids }: { ctx: Ctx; ids: number[] }) {
  return (
    <div className={styles.row}>
      {players(ctx.match, ids).map((p) => (
        <span key={p.id} className={c("reader", p.away && "gone")}>
          <Face player={p} size={34} /* docs/research/mocks/36a/index.html, wait */ />
          <span>{p.in ? "done" : <Scribble />}</span>
        </span>
      ))}
    </div>
  );
}

// The hand-picked round's first step: the word the next player in the clipping gets.
function Give({ ctx }: { ctx: Ctx }) {
  const { match, hold } = ctx;
  const give = match.mine?.give;
  const { draft } = hold;
  const typed = draft.typed.trim();
  const bad = typed ? customProblem(typed) : null;
  const move = moveOf(match, ctx.me, draft);
  return (
    <>
      <Note pop>
        <h3>
          Round {match.round + 1}: {KIND[match.round]}
        </h3>
        <p>{WHAT[match.round]}</p>
      </Note>
      {give && !give.gave && (
        <Note>
          <h3>Pick {playerOf(match, give.to).name}&apos;s word</h3>
          <div className={styles.row}>
            {give.offer.map((word, i) => (
              <Chip key={word.w} word={word} on={draft.give === i} onClick={() => hold.change({ give: i })} />
            ))}
          </div>
          <label className={styles.small} htmlFor="planted-typed">
            Or type your own. It pays them {PLANTED_CUSTOM_VALUE}, and they&apos;ll see you typed it.
          </label>
          <div className={styles.row}>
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
            <span className={c("wordchip", draft.give === "typed" && "on")}>
              <i>{PLANTED_CUSTOM_VALUE}</i>
            </span>
          </div>
          <p className={c("small", "bad")} role="status">
            {bad ?? ""}
          </p>
          <Btn go disabled={!move} onClick={() => move && void hold.send(move)}>
            Hand it over
          </Btn>
        </Note>
      )}
      <Note>
        <h3>{give?.gave ? "Handed over. Waiting for the others" : "Everyone is picking a word"}</h3>
        <Waiting ctx={ctx} ids={match.players.map((p) => p.id)} />
      </Note>
    </>
  );
}

// A sentence with its code words marked as they are typed.
function Marked({ text, codes }: { text: string; codes: string[] }) {
  return pieces(text).map((piece, i) => (piece.word && codes.some((code) => matches(code, piece.t)) ? <mark key={i}>{piece.t}</mark> : <span key={i}>{piece.t}</span>));
}

function Write({ ctx }: { ctx: Ctx }) {
  const { match, hold, me } = ctx;
  const write = match.mine?.write;
  if (!write) {
    // Watching: nothing of what is being written is shown to anyone.
    return (
      <>
        <RoundNote ctx={ctx} />
        <Note>
          <h3>Everyone is writing</h3>
          <Waiting ctx={ctx} ids={match.players.map((p) => p.id)} />
        </Note>
      </>
    );
  }
  const { draft } = hold;
  const codes = codesOf(write, draft.chosen);
  const wrong = writeProblem(match, write, draft);
  const move = moveOf(match, me, draft);
  const giver = write.giver === null ? null : playerOf(match, write.giver);
  const own = playerOf(match, me);
  return (
    <>
      <RoundNote ctx={ctx} />
      <Story
        clipping={write.clipping}
        gap={(writer) =>
          writer === me ? (
            <Strip player={own} label="You" className={styles.live}>
              {write.written !== null ? (
                <Marked text={write.written} codes={codes} />
              ) : draft.text.trim() ? (
                <Marked text={draft.text} codes={codes} />
              ) : (
                <span className={styles.small}>Your sentence goes here.</span>
              )}
              {write.written === null && <span className={styles.caret} />}
            </Strip>
          ) : (
            <Strip player={playerOf(match, writer)} label={playerOf(match, writer).name} className={styles.empty}>
              {playerOf(match, writer).in ? (
                `${playerOf(match, writer).name} is done`
              ) : (
                <>
                  {playerOf(match, writer).name} is writing <Scribble />
                </>
              )}
            </Strip>
          )
        }
      />
      {write.written !== null ? (
        <Note>
          <h3>Pasted in. Waiting for the others</h3>
          <Waiting ctx={ctx} ids={match.players.map((p) => p.id)} />
        </Note>
      ) : (
        <Note>
          <h3>Write your sentence</h3>
          {write.clean ? (
            <>
              <p>
                <span className={styles.stamp}>You are clean</span>
              </p>
              <p>No word this round. Write something that looks planted: {PLANTED_PAY.clean} points for every reader who circles a word.</p>
            </>
          ) : giver ? (
            <>
              <p className={styles.row}>
                <Face player={giver} size={26} /* docs/research/mocks/36a/index.html, write */ /> {giver.name} {write.offer[0].typed ? "typed a word for you" : "picked your word"}:
              </p>
              <div className={styles.row}>
                <Chip word={write.offer[0]} on />
              </div>
            </>
          ) : (
            <>
              <p>{write.need > 1 ? "Pick two words. Both go in the same sentence." : "Pick your word."}</p>
              <div className={styles.row}>
                {write.offer.map((word, i) => (
                  <Chip key={word.w} word={word} on={draft.chosen.includes(i)} onClick={() => hold.change((was) => ({ chosen: toggled(was.chosen, i, write.need) }))} />
                ))}
              </div>
            </>
          )}
          <label className={styles.small} htmlFor="planted-mine">
            One sentence, {write.maxChars} characters at most. Your word can take an ending: light, lights, lighting.
          </label>
          <textarea
            id="planted-mine"
            style={{ "--hue": hueOf(own) } as CSSProperties}
            // Room to type past the limit and see it said (docs/research/mocks/36a/index.html, write: 40 more).
            maxLength={write.maxChars + 40}
            placeholder="Type a sentence that fits the story."
            value={draft.text}
            onChange={(event) => hold.change({ text: event.target.value })}
          />
          <p className={c("small", wrong ? "bad" : null)} role="status">
            {wrong ? `${wrong} ` : ""}
            {[...draft.text.trim()].length} / {write.maxChars}
          </p>
          <Btn go disabled={!move} onClick={() => move && void hold.send(move)}>
            Paste it in
          </Btn>
        </Note>
      )}
    </>
  );
}

// Who is calling a sentence nonsense, for everyone to see.
function Callers({ ctx, writer }: { ctx: Ctx; writer: number }) {
  const { guess } = ctx.match;
  const calling = guess!.calling[writer] ?? [];
  if (!calling.length) return null;
  return (
    <span className={styles.callers}>
      <Faces players={players(ctx.match, calling)} size={20} slam /* docs/research/mocks/36a/index.html, callers */ />{" "}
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
    <button type="button" className={c("call", "kudo", on && "on")} aria-pressed={on} onClick={() => void ctx.room.move(step, { do: "kudos", to: on ? null : to })}>
      ★ {on ? "Kudos given" : "Kudos"}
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
  if (!reading) {
    const mates = writers.filter((w) => w !== me);
    const mine = writers.includes(me);
    return (
      <>
        <Note>
          <h3>{mine ? "The others are reading your clipping" : "The readers are at it"}</h3>
          <Waiting ctx={ctx} ids={guess.readers} />
          {mine &&
            mates.map((mate) => (
              <div key={mate} className={styles.calls}>
                <span className={styles.small}>{playerOf(match, mate).name}&apos;s sentence:</span>
                <KudosButton ctx={ctx} to={mate} />
              </div>
            ))}
        </Note>
        <Story
          clipping={guess.clipping}
          right={count}
          gap={(writer, text) => (
            <Strip player={playerOf(match, writer)} label={who(ctx, writer)}>
              {text}
              <span className={styles.callrow}>
                <Callers ctx={ctx} writer={writer} />
              </span>
            </Strip>
          )}
        />
      </>
    );
  }
  return (
    <>
      <Note>
        <h3>Which word was planted?</h3>
        <p>
          Tap {guess.taps > 1 ? "the two words" : "the one word"} in each taped sentence.{guess.canClean ? " One player this round has no word." : ""} {count}.
        </p>
      </Note>
      <Story
        clipping={guess.clipping}
        right={count}
        gap={(writer, text) => {
          const mark = marks[writer];
          return (
            <Strip player={playerOf(match, writer)} label={playerOf(match, writer).name}>
              {pieces(text!).map((piece, i) => {
                if (!piece.word) return <span key={i}>{piece.t}</span>;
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
            </Strip>
          );
        }}
      />
      <Note>
        {writers.map((writer) => {
          const mark = marks[writer];
          const state = !mark ? "not marked yet" : mark.type !== "tap" ? `called ${mark.type}` : mark.taps.length < guess.taps ? "circle one more word" : "marked";
          return (
            <div key={writer}>
              <p className={`${styles.small} ${styles.row}`}>
                <Face player={playerOf(match, writer)} size={22} /* docs/research/mocks/36a/index.html, guess */ /> {playerOf(match, writer).name}&apos;s sentence: {state}
              </p>
              <div className={styles.calls}>
                <button type="button" className={c("call", mark?.type === "nonsense" && "on")} aria-pressed={mark?.type === "nonsense"} disabled={locked} onClick={() => set(called(marks, writer, "nonsense"))}>
                  That&apos;s nonsense
                </button>
                {guess.canClean && (
                  <button type="button" className={c("call", mark?.type === "clean" && "on")} aria-pressed={mark?.type === "clean"} disabled={locked} onClick={() => set(called(marks, writer, "clean"))}>
                    No word here, they&apos;re clean
                  </button>
                )}
                <KudosButton ctx={ctx} to={writer} />
                <Callers ctx={ctx} writer={writer} />
              </div>
            </div>
          );
        })}
        <p className={styles.small}>
          Everyone sees who calls nonsense. More than half of the {guess.readers.length} readers throws the sentence out. You have one kudos a round for the sentence you like best.
        </p>
        {locked ? (
          <>
            <p className={styles.pen}>Locked in. Waiting for the other readers.</p>
            <Waiting ctx={ctx} ids={guess.readers} />
          </>
        ) : (
          <Btn go onClick={() => void hold.send({ do: "guess", marks, lock: true })}>
            Lock in my guesses
          </Btn>
        )}
      </Note>
    </>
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
          <span className={c("gs", mark.verdict === true && "right", mark.fresh && "slam")}>
            {mark.faces.map((f) => (
              <Face key={f.reader} player={playerOf(match, f.reader)} size={17} slam={f.slam} /* docs/research/mocks/36a/index.html, reveal */ />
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
  const crowd = (ids: number[]) => (
    <>
      <Faces players={players(match, ids)} size={26} /* docs/research/mocks/36a/index.html, reveal */ /> {names(ctx, ids)}
    </>
  );
  let say: ReactNode;
  let body: ReactNode = null;
  if (!cur) {
    say = (
      <>
        <Face player={author} size={30} /* docs/research/mocks/36a/index.html, reveal */ /> {whose(ctx, writer)} sentence. Who circled what?
      </>
    );
  } else if (cur.k === "word") say = `Who circled ${quote(cur.i)}?`;
  else if (cur.k === "face") {
    say = (
      <>
        {crowd(circled(cur.i))} circled {quote(cur.i)}
      </>
    );
  } else if (cur.k === "verdict" && !cur.right) {
    say = (
      <>
        {crowd(circled(cur.i))} circled {quote(cur.i)}. <span className={c("stamp", "slam")}>Wrong</span>
      </>
    );
  } else if (cur.k === "verdict") {
    say = circled(cur.i).length ? (
      <>
        {crowd(circled(cur.i))} caught {quote(cur.i)}. <span className={c("stamp", "good", "slam")}>Caught</span>
      </>
    ) : (
      <>
        Nobody circled {quote(cur.i)}. <span className={c("stamp", "good", "slam")}>Got away</span>
      </>
    );
  } else if (cur.k === "call") {
    say = (
      <>
        {crowd(cur.readers)} called it {cur.what}. {cur.what === "clean" ? <span className={c("stamp", "slam")}>Wrong</span> : "Not enough readers agreed."}
      </>
    );
  } else if (cur.k === "thrown") {
    say = (
      <>
        {crowd(cur.readers)} called it nonsense. That&apos;s more than half. <span className={c("stamp", "good", "slam")}>Thrown out</span>
      </>
    );
  } else if (cur.k === "clean") {
    say = (
      <>
        <span className={c("stamp", "good", "slam")}>Clean</span> {who(ctx, writer)} had no word. {cur.readers.length ? <>{crowd(cur.readers)} called it.</> : "Nobody called it."}
      </>
    );
  } else {
    const readers = Object.keys(review.from).map(Number);
    const by = (...results: string[]) => readers.filter((q) => results.includes(review.from[q].result));
    const row = (label: string, ids: number[], pay?: string) => (
      <div className={styles.trow}>
        <span>{label}</span>
        <Tally n={ids.length} />
        <span className={styles.faces}>
          <Faces players={players(match, ids)} size={22} /* docs/research/mocks/36a/index.html, reveal */ />
        </span>
        <span className={styles.pen}>{ids.length && pay ? pay : ""}</span>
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
            {by("no guess").length > 0 && row("No guess", by("no guess"))}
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
          <Face player={author} size={34} /* docs/research/mocks/36a/index.html, reveal */ /> {who(ctx, writer)} +{review.got}
        </p>
        {review.rival && (
          <p className={styles.row}>
            <b>Rivals:</b>{" "}
            {best.length === 1 ? (
              <>
                <Face player={playerOf(match, best[0])} size={26} /* docs/research/mocks/36a/index.html, reveal */ /> {who(ctx, best[0])} fooled more. <span className={styles.pen}>+{PLANTED_PAY.rival}</span>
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
    <>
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
      <div className={styles.cap}>
        <p className={styles.say} role="status">
          {say}
        </p>
        {body}
        {match.mine && writer !== ctx.me && (
          <div className={styles.calls}>
            <KudosButton ctx={ctx} to={writer} />
          </div>
        )}
      </div>
    </>
  );
}

const ranked = (match: PlantedView): PlantedPlayer[] => [...match.players].sort((a, b) => b.score - a.score || a.id - b.id);

// The scores between rounds. Kudos stay secret until the end.
function Board({ ctx }: { ctx: Ctx }) {
  const { match } = ctx;
  const kudos = match.mine?.kudos ?? null;
  return (
    <Note pop>
      <h3>After round {match.round + 1}</h3>
      <ol className={styles.board}>
        {ranked(match).map((p, i) => (
          <li key={p.id} className={p.away ? styles.gone : undefined}>
            <span className={styles.rank}>{i + 1}</span>
            <Face player={p} size={32} /* docs/research/mocks/36a/index.html, board */ />
            <span>{who(ctx, p.id)}</span>
            <span className={styles.gain}>+{match.board![p.id]}</span>
            <b>{p.score}</b>
          </li>
        ))}
      </ol>
      <p className={styles.small}>
        {match.mine ? (kudos === null ? "You gave no kudos this round. " : `Your kudos went to ${playerOf(match, kudos).name}. `) : ""}Kudos stay secret until the end. Round {match.round + 2} of {PLANTED_ROUNDS} starts in a moment.
      </p>
    </Note>
  );
}

function End({ ctx }: { ctx: Ctx }) {
  const { match, room, hosting } = ctx;
  const end = match.end!;
  const order = ranked(match);
  const winners = order.filter((p) => p.score === order[0].score).map((p) => p.id);
  const line = `${names(ctx, winners)} ${winners.length === 1 && winners[0] !== ctx.me ? "wins" : "win"}`;
  return (
    <>
      <Ransom as="h1" text={line} className={styles.wins} />
      <Note pop>
        <h3>Final scores</h3>
        <ol className={styles.board}>
          {order.map((p, i) => (
            <li key={p.id} className={p.away ? styles.gone : undefined}>
              <span className={styles.rank}>{i + 1}</span>
              <Face player={p} size={32} /* docs/research/mocks/36a/index.html, end */ />
              <span>
                {who(ctx, p.id)} {end.best.includes(p.id) && <span className={styles.stamp}>Best writer</span>}
              </span>
              <span className={styles.gain}>
                {p.score - end.kudos[p.id] * PLANTED_PAY.kudos} {end.kudos[p.id] ? `+ ${end.kudos[p.id]} kudos` : ""}
              </span>
              <b>{p.score}</b>
            </li>
          ))}
        </ol>
      </Note>
      {end.featured.length > 0 && (
        <Clip head="The sneakiest sentences" right="Hall of fame">
          {end.featured.map((f, i) => (
            <span key={i}>
              <Strip player={playerOf(match, f.writer)} label={who(ctx, f.writer)}>
                {pieces(f.text).map((piece, k) =>
                  piece.word && f.codes.some((code) => matches(code.w, piece.t)) ? (
                    <span key={k} className={c("w", "code")}>
                      {piece.t}
                    </span>
                  ) : (
                    <span key={k}>{piece.t}</span>
                  ),
                )}
              </Strip>
              <span className={styles.feat}>
                <Tally n={f.fooled} />
                <span>
                  {f.clean ? "Clean, and baited" : "Fooled"} {f.fooled} of {f.readers} readers in round {f.round + 1}
                </span>
              </span>
            </span>
          ))}
        </Clip>
      )}
      {hosting ? (
        <div className={styles.row}>
          <Btn go onClick={() => void room.start()}>
            Play again
          </Btn>
          <Btn quiet onClick={() => void room.toLobby()}>
            Back to the lobby
          </Btn>
        </div>
      ) : (
        <p className={styles.where}>Waiting for the host to play again.</p>
      )}
    </>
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
