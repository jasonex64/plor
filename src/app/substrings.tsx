"use client";

// Game 2's screen (docs/milestones/M14-14c-9-plain-game-2.md, Plan 1): the round as 16d-2 built it
// (docs/milestones/M16-16d-playing-it.md), inside 14c-8's play frame, in the game's own look, the marker doodle
// (src/app/doodle.tsx; docs/milestones/M20-20o-game-looks.md, 20o-1). Each round: its letters, the clock and a box that stays usable through the lockout, as the
// server enforces it and a player can still type (M16 16b, answer 6). Between rounds the next letters stay hidden until Next
// starts the clock (16d, answer 5). The top row's running score, each word's points and the end's score come from the server
// (16e); the end shows each round's word, and examples for one missed.
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import type { PlayedRound, SubstringRun, TryOutcome } from "@/game/substring-state";
import { ApiError, api } from "@/lib/api-client";
import { substringShareText } from "@/game/share";
import { SUBSTRINGS } from "@/platform/game";
import { Countdown } from "./countdown-bar";
import { Doodle, Drawing, PAGE } from "./doodle";
import { GAME_2_STEPS, HowToPlay } from "./how-to-play";
import kit from "./kit.module.css";
import { Band, BigScore } from "./banner";
import { gameColour } from "./game-colour";
import { errorText, PAUSED_NOTE } from "./messages";
import { ordinal } from "./ordinal";
import { startBody, substringRoutes, type RunFamily } from "./run-routes";
import { GuestPeek } from "./guest-peek";
import { PlayFrame, StatusMessage } from "./play-frame";
import { ShareResult } from "./share";
import { BACK } from "./slide";
import { LoadingStatus } from "./skeleton";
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
  const card = (
    <section aria-label={SUBSTRINGS.name} className={`${kit.card} ${gameColour(SUBSTRINGS.id)} ${inFrame ? styles.onPaper : styles.onSheet}`}>
      {/* Once the run is over, the top of the card is Today's: the band and the big score, as Offbeat's screen is
          (docs/milestones/M20-design-rules-and-clean-up.md, answer 55); the score is in Results, over what made it. */}
      {over && !inFrame ? (
        <Band game={SUBSTRINGS} date={run!.date} />
      ) : run?.status === "not_started" ? (
        // Before the run the card opens with the band too, as Offbeat's does (answer 83).
        <Band game={SUBSTRINGS} date={run.date} />
      ) : (
        <h2 className={styles.title}>{SUBSTRINGS.name}</h2>
      )}
      {error && <p role="alert">{error}</p>}
      {run === undefined ? (
        !error && <LoadingStatus>Loading the game</LoadingStatus>
      ) : run === null ? (
        <p>{PAUSED_NOTE}</p>
      ) : run.status === "not_started" ? (
        <>
          <p>{run.total} rounds. Each gives you a few letters and 20 seconds to type a word that holds them.</p>
          <div className={styles.go}>
            <button type="button" className={kit.primary} disabled={starting} onClick={() => void startRun()}>
              Start
            </button>
            <Drawing of="arrow" />
          </div>
          <HowToPlay steps={GAME_2_STEPS} />
        </>
      ) : run.status === "finished" ? (
        inFrame ? <Between run={run} onNext={() => setDone(true)} /> : <Results run={run} focus={seen && done} share={family === "account" && !test} />
      ) : run.open ? (
        <Round key={run.open.index} run={run} tryWord={source.tryWord} onChange={setRun} onTimeUp={() => settle(() => source.timeUp(run.open!.index))} />
      ) : (
        <Between run={run} onNext={() => send(source.next)} />
      )}
    </section>
  );
  // Each of the three screens wears the look (20o-1): in play the frame is its page of squared paper; out of a run the
  // card lies on a sheet of it.
  return inFrame ? (
    <Doodle>
      <PlayFrame steps={GAME_2_STEPS} out={test ? "Back to Puzzles" : "Back to Today"} onLeave={test ? test.onLeave : () => router.push("/", { transitionTypes: BACK })} className={PAGE}>
        {test?.label}
        {card}
      </PlayFrame>
    </Doodle>
  ) : (
    <>
      <Doodle sheet>{card}</Doodle>
      {/* Under a guest's result (docs/milestones/M18-guest-play.md, answer 2). */}
      {run?.status === "finished" && family === "guest" && <GuestPeek />}
    </>
  );
}

const WHY: Partial<Record<TryOutcome, (letters: string) => string>> = {
  locked: () => "Too quick. Try again in a moment.",
  not_a_word: () => "Not in the dictionary.",
  needs_letters: (letters) => `Needs the letters ${letters}.`,
  already_used: () => "Already used.",
};

function Round({ run, tryWord, onChange, onTimeUp }: { run: SubstringRun; tryWord: SubstringsSource["tryWord"]; onChange: (run: SubstringRun) => void; onTimeUp: () => void }) {
  const open = run.open!;
  const [text, setText] = useState("");
  const [reason, setReason] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  // A ref, not state: two Enters in one tick must see it. One try at a time, or the second comes back "locked" and hides
  // why the first failed (16d, answer 3).
  const trying = useRef(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (trying.current) return;
    if (text.trim() === "") {
      setText("");
      return;
    }
    trying.current = true;
    const sent = text;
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
      setText((now) => (now === sent ? "" : now));
    } catch (err) {
      setError(errorText(err));
    } finally {
      trying.current = false;
    }
  }

  return (
    <>
      <Top round={open.index + 1} total={run.total} score={run.score!.total} />
      <p className={styles.letters}>{open.letters}</p>
      <div className={styles.clock}>
        <Countdown key={open.msLeft} msLeft={open.msLeft} onTimeUp={onTimeUp} />
      </div>
      <p className={styles.bonus}>
        Bonus letter <b>{run.bonusLetter}</b>
      </p>
      <Tracker used={run.score!.used} />
      <form onSubmit={submit} className={styles.form}>
        <label>
          Your word
          {/* Phones shouldn't change what's typed: a corrected word isn't the player's. */}
          <input value={text} onChange={(e) => setText(e.target.value)} autoFocus autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="go" />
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
    </>
  );
}

// The look's star, drawn at the foot of a run in play.
function Foot() {
  return (
    <div className={styles.foot}>
      <Drawing of="star" />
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
  const sentence = last.word === null ? "Time's up." : `You played ${last.word}: ${scored(last)}.`;
  return (
    <>
      <Top round={run.rounds.length} total={run.total} score={run.score!.total} />
      {/* The sentence is a status message for screen readers (WCAG 2.2 4.1.3), as game 1's result is. */}
      {last.word === null ? (
        <p className={`${styles.played} ${styles.missed}`}>{sentence}</p>
      ) : (
        // The same words, the word itself under the highlighter.
        <p className={styles.played}>
          You played <mark>{last.word}</mark>: {scored(last)}.
        </p>
      )}
      <StatusMessage text={sentence} />
      <Tracker used={run.score!.used} />
      {/* Focus moves here as the box goes, so Enter goes on (WCAG 2.2 2.4.3). */}
      <button type="button" className={kit.primary} autoFocus onClick={onNext}>
        {run.status === "finished" ? "See results" : "Next"}
      </button>
      <Foot />
    </>
  );
}

// A word's points, with the bonus letter's when it holds it (M16 16e, answer 20).
const scored = (round: PlayedRound) => `${round.points} points${round.bonus > 0 ? `, and ${round.bonus} for the bonus letter` : ""}`;

// The letters the run has used, cashed in at its end (answer 6). The row of letters is for the eye; the count says it.
function Tracker({ used }: { used: string }) {
  return (
    <div className={styles.tracker}>
      <p className={styles.count}>
        Letters used: {used.length} of {ALPHABET.length}
      </p>
      <p aria-hidden="true" className={styles.alphabet}>
        {[...ALPHABET].map((letter) => (
          <span key={letter} className={used.includes(letter) ? styles.used : undefined}>
            {letter}
          </span>
        ))}
      </p>
    </div>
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
function Results({ run, focus, share }: { run: SubstringRun; focus: boolean; share: boolean }) {
  const score = run.score!;
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (focus) heading.current!.focus();
  }, [focus]);
  const bonusWords = run.rounds.filter((round) => round.bonus > 0).length;
  // Two parts, side by side once the card is wide enough: the score and what made it, then the rounds (the human,
  // 2026-12-25: "the points being same text as the word and the unused space"). The big number is the total, so the lines
  // under it don't say it again.
  return (
    <div className={styles.result}>
      <div>
        <h3 ref={heading} tabIndex={-1} className={styles.heading}>
          Your score
        </h3>
        <div className={styles.big}>
          <BigScore points={score.total} />
          <Drawing of="rays" />
        </div>
        <dl className={styles.score}>
          <dt>Words</dt>
          <dd>{score.words}</dd>
          <dt>Bonus letter {run.bonusLetter}, in {bonusWords === 1 ? "1 word" : `${bonusWords} words`}</dt>
          <dd>{score.bonus}</dd>
          <dt>Different letters, {score.used.length} of {ALPHABET.length}</dt>
          <dd>{score.letters}</dd>
        </dl>
        {run.standing && <Standing standing={run.standing} />}
        {share && <ShareResult text={substringShareText(run)} />}
      </div>
      <div>
        <h3 className={styles.heading}>Your rounds</h3>
        <ol aria-label="Your rounds" className={styles.results}>
          {run.rounds.map((round) => (
            <li key={round.letters}>
              <span className={`${kit.chip} ${styles.fragment}`}>{round.letters}</span>{" "}
              {round.word === null ? <span className={styles.none}>Missed</span> : <b className={styles.word}>{round.word}</b>}{" "}
              {round.word !== null && <Points points={round.points + round.bonus} />}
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
  );
}
