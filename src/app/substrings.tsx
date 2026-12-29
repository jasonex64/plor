"use client";

// Game 2's screen (docs/milestones/M14-14c-9-plain-game-2.md, Plan 1): the round as 16d-2 built it
// (docs/milestones/M16-16d-playing-it.md), inside 14c-8's play frame, as cut paper (src/app/cut-paper.tsx;
// docs/milestones/M44-bigger-game-screens.md, 44b); the start card and the result are a sheet of the same paper
// (44d). Each round: its letters, the clock and a box that stays usable through the lockout, as the
// server enforces it and a player can still type (M16 16b, answer 6). Between rounds the next letters stay hidden until Next
// starts the clock (16d, answer 5). The top row's running score, each word's points and the end's score come from the server
// (16e); the end shows each round's word, and examples for one missed.
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { SUBSTRING_BONUS_LETTER_POINTS } from "@/config/tunables";
import type { PlayedRound, SubstringRun, TryOutcome } from "@/game/substring-state";
import { ApiError, api } from "@/lib/api-client";
import { substringShareText } from "@/game/share";
import { SUBSTRINGS } from "@/platform/game";
import { Countdown } from "./countdown-bar";
import { CutPaper, CutScore, CutTable, PAGE, Pieces, Scraps } from "./cut-paper";
import { GAME_2_STEPS } from "./how-to-play";
import { lineFor } from "./fragments-lines";
import kit from "./kit.module.css";
import { gameColour } from "./game-colour";
import { errorText, PAUSED_NOTE } from "./messages";
import { ordinal } from "./ordinal";
import { startBody, substringRoutes, type RunFamily } from "./run-routes";
import { GuestPeek } from "./guest-peek";
import { PlayFrame, StatusMessage } from "./play-frame";
import { ShareResult } from "./share";
import { BACK } from "./slide";
import { LoadingStatus } from "./skeleton";
import { GameCard, StartCard } from "./start-card";
import styles from "./substrings.module.css";

type RunResponse = { run: SubstringRun | null };

// What the screen reads a run from and sends its moves to: a player's own run on the server's routes, or an admin's test
// run, which the browser holds and nothing saves (src/app/fragments-test.tsx; docs/milestones/M15-15f-fragments-test-run.md).
// timeUp: a round's clock ran out here; index says which, as a real run's server has it from its own clock and a test run's
// browser must say.
export type SubstringsSource = {
  state: () => Promise<RunResponse>;
  start: (body?: unknown) => Promise<RunResponse>;
  next: () => Promise<RunResponse>;
  tryWord: (text: string) => Promise<RunResponse & { outcome: TryOutcome }>;
  timeUp: (index: number) => Promise<RunResponse>;
};

function routesSource(family: RunFamily): SubstringsSource {
  const routes = substringRoutes(family);
  return {
    state: () => api<RunResponse>(routes.state, { method: "GET" }),
    start: (body) => api<RunResponse>(routes.start, { method: "POST", body }),
    next: () => api<RunResponse>(routes.next, { method: "POST" }),
    tryWord: (text) => api<RunResponse & { outcome: TryOutcome }>(routes.try, { method: "POST", body: { text } }),
    timeUp: () => api<RunResponse>(routes.state, { method: "GET" }),
  };
}

// A test run's way in: its source, and what the frame keeps above the round, with where the × goes.
export type SubstringsTest = { source: SubstringsSource; label: ReactNode; onLeave: () => void };

// A refusal that means this screen is behind the server: a tab left between rounds overnight has no clock to bring it
// back, and its run isn't today's. Anything else is a failure, and is shown.
const BEHIND = ["no_run", "no_puzzle_today", "run_over", "round_running"];

// family: which routes it plays (src/app/run-routes.ts); a guest's Start runs botCheck first and sends its token (as game.tsx).
// onPlaying: whether the play frame is up, when the screen shows only the game (src/app/guest-game.tsx). onOver: whether the
// run is over, which opens the day's comments (src/app/fragments.tsx). test: an admin's test run in place of a player's, with
// no Share.
export function SubstringsScreen({
  family = "account",
  botCheck,
  onPlaying,
  onOver,
  test,
}: {
  family?: RunFamily;
  botCheck?: () => Promise<string>;
  onPlaying?: (playing: boolean) => void;
  onOver?: (over: boolean) => void;
  test?: SubstringsTest;
}) {
  const own = useMemo(() => routesSource(family), [family]);
  const source = test?.source ?? own;
  const router = useRouter();
  const [run, setRun] = useState<SubstringRun | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  const settle = useCallback((read: () => Promise<RunResponse>) => {
    read().then(
      (r) => {
        setRun(r.run);
        setError(null);
      },
      (err) => setError(errorText(err)),
    );
  }, []);
  const load = useCallback(() => settle(source.state), [settle, source]);
  useEffect(load, [load]);

  const send = async (go: () => Promise<RunResponse>) => {
    try {
      setRun((await go()).run);
      setError(null);
    } catch (err) {
      if (err instanceof ApiError && BEHIND.includes(err.code)) load();
      else setError(errorText(err));
    }
  };

  // A guest's start is checked first, and the check's token goes with it; the button waits meanwhile, as one check runs at a time.
  const [starting, setStarting] = useState(false);
  const startRun = async () => {
    setStarting(true);
    try {
      let body: unknown;
      if (family === "guest") {
        try {
          body = startBody(family, await botCheck!());
        } catch (err) {
          setError(errorText(err));
          return;
        }
      }
      await send(() => source.start(body));
    } finally {
      setStarting(false);
    }
  };

  // A run in play, and round 7's sentence, fill the frame, with the × back to Today as game 1's; before it and after it the page shows its card.
  const playing = run?.status === "in_progress";
  // Round 7 ends the server's run, so its word or time-up would land on the cards with its sentence never shown; the
  // frame stays up after a run played here is over, until See results or the ×, as game 1's does (answer 9). A page
  // opened on a finished run, or reloaded on it, never saw the run in play and goes straight to the cards.
  const [seen, setSeen] = useState(false);
  const [done, setDone] = useState(false);
  if (playing && !seen) setSeen(true);
  const inFrame = playing || (seen && run?.status === "finished" && !done);
  useEffect(() => onPlaying?.(inFrame), [onPlaying, inFrame]);
  const over = run?.status === "finished";
  useEffect(() => onOver?.(over), [onOver, over]);
  if (run?.status === "not_started")
    return (
      <CutPaper as="card">
        <StartCard
          name={SUBSTRINGS.name}
          stage={<CutTable name={SUBSTRINGS.name} />}
          lead={`${run.total} rounds, 20 seconds each.`}
          rules={["Each gives you a few letters. Type a word that holds them."]}
          error={error}
          busy={starting}
          onStart={() => void startRun()}
          steps={GAME_2_STEPS}
        />
      </CutPaper>
    );
  // In play the frame is a page of blue paper (44b); out of a run the game is a card, the same paper with the cream sheet
  // on it (44f).
  if (inFrame)
    return (
      <CutPaper as="play">
        <PlayFrame steps={GAME_2_STEPS} out={test ? "Back to Puzzles" : "Back to Today"} onLeave={test ? test.onLeave : () => router.push("/", { transitionTypes: BACK })} className={PAGE}>
          {test?.label}
          <section aria-label={SUBSTRINGS.name} className={`${kit.card} ${gameColour(SUBSTRINGS.id)} ${styles.onPaper}`}>
            <h2 className={styles.title}>{SUBSTRINGS.name}</h2>
            {error && <p role="alert">{error}</p>}
            {run!.status === "finished" ? (
              <Between run={run!} onNext={() => setDone(true)} />
            ) : run!.open ? (
              <Round key={run!.open.index} run={run!} tryWord={source.tryWord} onChange={setRun} onTimeUp={() => settle(() => source.timeUp(run!.open!.index))} />
            ) : (
              <Between run={run!} onNext={() => send(source.next)} />
            )}
          </section>
        </PlayFrame>
      </CutPaper>
    );
  if (run)
    return (
      <>
        <CutPaper as="card">
          <Results run={run} focus={seen && done} share={family === "account" && !test} error={error} />
        </CutPaper>
        {/* Under a guest's result (docs/milestones/M18-guest-play.md, answer 2). */}
        {family === "guest" && <GuestPeek />}
      </>
    );
  // The day's run before it is known, or a day with none: the same card, so nothing changes size as it loads.
  return (
    <CutPaper as="card">
      <GameCard name={SUBSTRINGS.name} stage={<CutTable name={SUBSTRINGS.name} />}>
        {error ? <p role="alert">{error}</p> : run === null ? <p>{PAUSED_NOTE}</p> : <LoadingStatus>Loading the game</LoadingStatus>}
      </GameCard>
    </CutPaper>
  );
}

const WHY: Partial<Record<TryOutcome, (letters: string) => string>> = {
  locked: () => "Too quick. Try again in a moment.",
  not_a_word: () => "Not in the dictionary.",
  needs_letters: (letters) => `Needs the letters ${letters}.`,
  already_used: () => "Already used.",
};

// What is typed as the pieces show it: its letters in lower case, with no spaces.
const typedOf = (text: string) => [...text.toLowerCase()].filter((c) => c.trim() !== "").join("");

// The word box and the letters just deleted from its end, which drop off while something is still typed: those still
// dropping stay as more are deleted, and an emptied box shows the round's letters alone.
type Slip = { text: string; gone: string };
function written(was: Slip, text: string): Slip {
  const [before, now] = [typedOf(was.text), typedOf(text)];
  return { text, gone: now !== "" && before.startsWith(now) ? before.slice(now.length) + was.gone : "" };
}

function Round({ run, tryWord, onChange, onTimeUp }: { run: SubstringRun; tryWord: SubstringsSource["tryWord"]; onChange: (run: SubstringRun) => void; onTimeUp: () => void }) {
  const open = run.open!;
  const [slip, setSlip] = useState<Slip>({ text: "", gone: "" });
  const [reason, setReason] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  // A ref, not state: two Enters in one tick must see it. One try at a time, or the second comes back "locked" and hides
  // why the first failed (16d, answer 3).
  const trying = useRef(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (trying.current) return;
    if (slip.text.trim() === "") {
      setSlip((was) => written(was, ""));
      return;
    }
    trying.current = true;
    const sent = slip.text;
    try {
      const result = await tryWord(sent);
      setError(null);
      const why = WHY[result.outcome];
      if (why) {
        setReason(why(open.letters));
      } else if (result.outcome !== "empty") {
        onChange(result.run!);
        return;
      }
      // A try that didn't count leaves the box empty for the next word, unless they've typed on since (DECISIONS.md, Game 2).
      setSlip((was) => (was.text === sent ? written(was, "") : was));
    } catch (err) {
      setError(errorText(err));
    } finally {
      trying.current = false;
    }
  }

  // The word as it is typed, in pieces; before anything is typed, the round's letters alone.
  const typed = typedOf(slip.text);
  const holds = typed.includes(open.letters);
  return (
    <>
      <Top round={open.index + 1} total={run.total} score={run.score!.total} />
      <div className={styles.cols}>
        <div className={styles.left}>
          <div className={styles.slip}>
            <p className={styles.need} data-show={typed !== "" && !holds}>
              needs <b>{open.letters}</b>
            </p>
            <Bonus letter={run.bonusLetter} held={run.bonusLetter !== null && typed.includes(run.bonusLetter)} />
            <div className={styles.lie}>
              <Pieces
                word={typed || open.letters}
                fragment={open.letters}
                bonus={run.bonusLetter}
                open
                typed={typed !== ""}
                gone={slip.gone}
                onGone={() => setSlip((was) => ({ ...was, gone: was.gone.slice(0, -1) }))}
              />
            </div>
          </div>
          <div className={styles.clock}>
            <Countdown key={open.msLeft} msLeft={open.msLeft} onTimeUp={onTimeUp} />
          </div>
          <form onSubmit={submit} className={styles.form}>
            <label>
              Your word
              {/* Phones shouldn't change what's typed: a corrected word isn't the player's. */}
              <input value={slip.text} onChange={(e) => setSlip((was) => written(was, e.target.value))} autoFocus autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="go" />
            </label>
            <button type="submit" className={kit.primary}>
              Try
            </button>
          </form>
          <p role="status" className={styles.reason}>
            {reason}
          </p>
          {error && <p role="alert">{error}</p>}
          <Foot />
        </div>
        <Sheet run={run} />
      </div>
    </>
  );
}

// The day's bonus letter, on its own piece of paper (substrings.module.css, .bonus). held: the word on the slip has the
// letter in it, so the piece jumps and says what the letter pays (M16 16e, answer 12).
function Bonus({ letter, held }: { letter: string | null; held: boolean }) {
  // A day drafted before the bonus letter has none (src/game/substring-state.ts).
  if (letter === null) return null;
  return (
    <p className={styles.bonus} data-in={held}>
      <span className={styles.face}>
        Bonus letter <b>{letter}</b>
      </span>
      {held && (
        <span role="img" aria-label={`${SUBSTRING_BONUS_LETTER_POINTS} points`} className={styles.pays}>
          +{SUBSTRING_BONUS_LETTER_POINTS}
        </span>
      )}
    </p>
  );
}

// The look's scraps of paper, at the foot of a run in play.
function Foot() {
  return (
    <div className={styles.foot}>
      <Scraps />
    </div>
  );
}

// The round and the running score, above every state of a run in play (docs/milestones/M14-14c-9-plain-game-2.md,
// answers 6 and 7). The score is the server's total so far.
function Top({ round, total, score }: { round: number; total: number; score: number }) {
  return (
    <div className={styles.top}>
      <p className={styles.round}>
        Round {round} of {total}
      </p>
      <p className={styles.topScore}>
        <small>Score</small>
        <b>{score}</b>
      </p>
    </div>
  );
}

function Between({ run, onNext }: { run: SubstringRun; onNext: () => void }) {
  const last = run.rounds[run.rounds.length - 1];
  const { tier, line } = lineFor(run.rounds);
  // For a screen reader, the same line after what happened in plain words, as the pieces and the tag say it to the eye.
  const sentence = `${last.word === null ? "Time's up." : `You played ${last.word}: ${scored(last)}.`} ${line}`;
  return (
    <>
      <Top round={run.rounds.length} total={run.total} score={run.score!.total} />
      <div className={styles.cols}>
        <div className={styles.left}>
          {/* The sentence is a status message for screen readers (WCAG 2.2 4.1.3), as game 1's result is. */}
          {last.word === null ? (
            <div className={styles.slip}>
              <Bonus letter={run.bonusLetter} held={false} />
              <p data-tier={tier} className={styles.line}>
                {line}
              </p>
            </div>
          ) : (
            <>
              {/* The word that counted, its pieces snapped together, then its line and what it made. */}
              <div className={styles.slip}>
                <Bonus letter={run.bonusLetter} held={last.bonus > 0} />
                <div className={styles.lie}>
                  <Pieces word={typedOf(last.word)} fragment={last.letters} bonus={run.bonusLetter} open={false} />
                </div>
              </div>
              <p data-tier={tier} className={styles.line}>
                {line}
              </p>
              <p className={styles.played}>
                <mark>{last.word}</mark> +{last.points + last.bonus}
                {last.bonus > 0 && " with the bonus letter"}
              </p>
            </>
          )}
          <StatusMessage text={sentence} />
          {/* Focus moves here as the box goes, so Enter goes on (WCAG 2.2 2.4.3). */}
          <button type="button" className={kit.primary} autoFocus onClick={onNext}>
            {run.status === "finished" ? "See results" : "Next"}
          </button>
          <Foot />
        </div>
        <Sheet run={run} />
      </div>
    </>
  );
}

// A word's points, with the bonus letter's when it holds it (M16 16e, answer 20).
const scored = (round: PlayedRound) => `${round.points} points${round.bonus > 0 ? `, and ${round.bonus} for the bonus letter` : ""}`;

// Beside the word in play (44b): the letters the run has used, and its rounds so far. A round to come is only its number,
// as its letters stay hidden until Next opens it (16d, answer 5), and the open round's are on the slip.
function Sheet({ run }: { run: SubstringRun }) {
  return (
    <div className={styles.sheet}>
      <Tracker used={run.score!.used} bonus={run.bonusLetter} />
      <ol aria-label="Rounds so far" className={styles.rounds}>
        {Array.from({ length: run.total }, (_, i) => {
          const round = run.rounds.at(i);
          return (
            <li key={i}>
              {round ? (
                <>
                  <span className={styles.chip}>{round.letters}</span>
                  {round.word === null ? <span className={styles.none}>Missed</span> : <b>{round.word}</b>}
                  {round.word !== null && <Points points={round.points + round.bonus} />}
                </>
              ) : (
                <span className={styles.wait}>{i + 1}</span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

// The letters the run has used, cashed in at its end (answer 6). The row of letters is for the eye; the count says it.
// The day's bonus letter is marked in the row.
function Tracker({ used, bonus }: { used: string; bonus: string | null }) {
  return (
    <>
      <p className={styles.count}>
        Letters used: {used.length} of {ALPHABET.length}
      </p>
      <Alphabet used={used} bonus={bonus} />
    </>
  );
}

// The 26 letters, those used on their squares and the bonus letter on its own, in play and on the result.
function Alphabet({ used, bonus }: { used: string; bonus: string | null }) {
  return (
    <p aria-hidden="true" className={styles.alphabet}>
      {[...ALPHABET].map((letter) => (
        <span key={letter} className={used.includes(letter) ? styles.used : undefined} data-bonus={letter === bonus || undefined}>
          {letter}
        </span>
      ))}
    </p>
  );
}

const ALPHABET = "abcdefghijklmnopqrstuvwxyz";

// Where the run stands so far today (M16 16e-2, answers 3 and 19): among the day's finished players once there are
// enough, and among the player's friends who've finished.
function Standing({ standing }: { standing: NonNullable<SubstringRun["standing"]> }) {
  return (
    <>
      {standing.percent !== null && <p>Better than {standing.percent}% of players so far today.</p>}
      {standing.friends && (
        <p>
          {ordinal(standing.friends.rank)} of {standing.friends.of} with your friends so far today.
        </p>
      )}
    </>
  );
}

// A round's points at its row's end, "+75", read as "75 points".
function Points({ points }: { points: number }) {
  return (
    <span role="img" aria-label={`${points} points`} className={styles.points}>
      +{points}
    </span>
  );
}

// share: a signed-in player's result has Share; a guest's has none, as before 16f-3 (e2e/guest-play.e2e.ts), until the human
// says a guest's should.
// focus: coming from round 7's sentence, whose See results had focus and is gone with the frame (WCAG 2.2 2.4.3), as game 1's
// results heading takes it.
function Results({ run, focus, share, error }: { run: SubstringRun; focus: boolean; share: boolean; error: string | null }) {
  const score = run.score!;
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (focus) heading.current!.focus();
  }, [focus]);
  const bonusWords = run.rounds.filter((round) => round.bonus > 0).length;
  // The points on the table; on the sheet, two parts, side by side once the card is wide enough: what made the points, then
  // the rounds (the human, 2026-12-25: "the points being same text as the word and the unused space").
  return (
    <GameCard
      name={SUBSTRINGS.name}
      stage={
        <CutScore points={score.total}>
          <h2 className="sr-only">{SUBSTRINGS.name}</h2>
          <h3 ref={heading} tabIndex={-1}>
            Your score
          </h3>
        </CutScore>
      }
    >
      {error && <p role="alert">{error}</p>}
      <div className={styles.result}>
        <div>
          <dl className={styles.score}>
            <dt>Words</dt>
            <dd>{score.words}</dd>
            <dt>
              Bonus letter {run.bonusLetter}, in {bonusWords === 1 ? "1 word" : `${bonusWords} words`}
            </dt>
            <dd>{score.bonus}</dd>
            <dt>
              Different letters, {score.used.length} of {ALPHABET.length}
            </dt>
            <dd>{score.letters}</dd>
          </dl>
          <Alphabet used={score.used} bonus={run.bonusLetter} />
          {run.standing && <Standing standing={run.standing} />}
          {share && <ShareResult text={substringShareText(run)} />}
        </div>
        <div>
          <h3 className={styles.heading}>Your rounds</h3>
          {/* Each word in its pieces, the round's letters the yellow ones, as it was played; a missed round is its letters alone. */}
          <ol aria-label="Your rounds" className={styles.results}>
            {run.rounds.map((round) => (
              <li key={round.letters}>
                <span className="sr-only">{round.letters}</span>{" "}
                <b className={styles.word}>
                  {round.word !== null && <span className="sr-only">{round.word}</span>}
                  <Pieces word={round.word ?? round.letters} fragment={round.letters} bonus={run.bonusLetter} open={false} start />
                </b>{" "}
                {round.word === null ? <span className={styles.none}>Missed</span> : <Points points={round.points + round.bonus} />}
                {round.bonus > 0 && (
                  <p className={styles.under}>
                    {round.points} and {round.bonus} for the bonus letter
                  </p>
                )}
                {round.examples.length > 0 && <p className={styles.under}>You could have played {round.examples.join(", ")}</p>}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </GameCard>
  );
}
