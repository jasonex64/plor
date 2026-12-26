"use client";

// The clock game's screens (docs/milestones/M23-23d-the-screens.md, 23d-1; M23-23c-the-run-on-a-clock.md for the state and the
// routes): today's one card before the run, the full-screen play on the run's clock, and the result with the points, the answers
// given and the ones missed, and Share. Game (src/app/game.tsx) hands over to it when today's state says `format: 4`. The server decides every
// move, so this screen holds only the state it was last given and the last thing typed's outcome; a reload or a second tab
// reads the same run from the server (answer 32), and a tab that is behind is brought up to date by asking again.
// Every screen wears the radio (src/app/radio.tsx; docs/milestones/M44-bigger-game-screens.md, 44c and 44d), a slab of
// its wood round the card out of a run and the whole window in play: what is drawn
// comes from the run's points and its answers' tiers, as this screen already holds them.
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import type { Tier } from "@/content/puzzle";
import type { ClockAnswer, ClockState, MissedQuestion } from "@/game/clock-state";
import { clockShareText } from "@/game/share";
import { api, ApiError } from "@/lib/api-client";
import { albumStep, type AlbumStep } from "./album-step";
import { GuestPeek } from "./guest-peek";
import { Banner, BigScore, Facts, pointsText, ResetCountdown } from "./banner";
import { Countdown } from "./countdown-bar";
import { answersText, addedText, TIER_WORD } from "./clock-text";
import { CLOCK_STEPS, HowToPlay } from "./how-to-play";
import { PlayFrame } from "./play-frame";
import { Bands, CHANNEL, CHANNELS, Dialled, Lamps, PAGE, Radio, RadioSet, station } from "./radio";
import { ShareResult } from "./share";
import { errorText } from "./messages";
import { startBody, runRoutes, type RunFamily } from "./run-routes";
import { BACK } from "./slide";
import { spendToPlay } from "./to-play";
import styles from "./clock-game.module.css";
import game from "./game.module.css";
import kit from "./kit.module.css";

type Reply = { run: ClockState; notInList?: boolean; repeat?: boolean };

// What the last thing typed came to: an accepted answer, one already said, or text that names nothing (answers 41 and 44).
type Outcome = { kind: "accepted"; answer: ClockAnswer } | { kind: "repeat" } | { kind: "miss" };

// Refusals that mean this tab is behind the server (another tab opened the next question, or the run ended): the state is
// read again, not shown as a failure.
const BEHIND = ["not_open", "out_of_order", "run_over"];

// run, setRun: the state Game's useRun holds (src/app/game.tsx), which reports the run's end and times the reset from it.
export function ClockGame({
  family,
  botCheck,
  run,
  setRun,
  onStarted,
  onPlaying,
}: {
  family: RunFamily;
  botCheck?: () => Promise<string>;
  run: ClockState;
  setRun: (run: ClockState) => void;
  onStarted?: () => void;
  onPlaying: (playing: boolean) => void;
}) {
  const router = useRouter();
  const routes = runRoutes(family);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // A Next or Finish on its way: an answer typed meanwhile stays in the box, as it could land after the move.
  const [moving, setMoving] = useState(false);
  const playing = run.status === "in_progress";
  const over = run.status === "over";
  // Whether this screen saw the run in play, so its end takes focus as the play frame leaves (WCAG 2.2 2.4.3); a run found
  // over, on a reload, leaves focus where it is.
  const [seen, setSeen] = useState(false);
  if (playing && !seen) setSeen(true);

  // The run as the server has it: on show again (the effect runs each time a kept page shows), and at zero on the clock.
  const load = useCallback(() => {
    api<{ run: ClockState | null }>(routes.state, { method: "GET" })
      .then((response) => {
        if (!response.run) throw new Error("the run in play is gone");
        return response.run;
      })
      .then(
        (state) => {
          setRun(state);
          setError(null);
        },
        (err) => setError(errorText(err)),
      );
  }, [routes.state, setRun]);
  useEffect(load, [load]);

  useEffect(spendToPlay, []);
  useEffect(() => onPlaying(playing), [onPlaying, playing]);

  async function send<T extends { run: ClockState }>(path: string, body?: unknown): Promise<T | null> {
    setBusy(true);
    setError(null);
    try {
      const response = await api<T>(path, { method: "POST", body });
      setRun(response.run);
      return response;
    } catch (err) {
      if (err instanceof ApiError && BEHIND.includes(err.code)) load();
      else setError(errorText(err));
      return null;
    } finally {
      setBusy(false);
    }
  }

  // A guest's Start runs the bot check first and sends its token, as Game's does.
  async function start() {
    let body;
    if (family === "guest") {
      setBusy(true);
      setError(null);
      try {
        body = startBody(family, await botCheck!());
      } catch (err) {
        setError(errorText(err));
        setBusy(false);
        return;
      }
    }
    if (await send(routes.start, body)) onStarted?.();
  }

  // null when the answer did not land as a move: it failed (error says why), or the run ended first and its end is shown.
  async function answer(text: string): Promise<Outcome | null> {
    const reply = await send<Reply>(routes.answer, { index: run.question!.index, text });
    if (!reply) return null;
    if (reply.notInList) return { kind: "miss" };
    if (reply.repeat) return { kind: "repeat" };
    if (reply.run.status !== "in_progress") return null;
    return { kind: "accepted", answer: reply.run.answers[reply.run.answers.length - 1] };
  }

  async function move(path: string, body?: unknown) {
    setMoving(true);
    await send(path, body);
    setMoving(false);
  }

  const leave = () => router.push("/", { transitionTypes: BACK });
  // The question this player last pressed Next question on here: the radio changes station as a later question opens
  // (the human, 2026-12-26: "an animation like chanign the channel"), not while the one being left still shows. A
  // reload opens the question with nothing moving.
  const [left, setLeft] = useState<number | null>(null);
  // One step for each threshold of points the run has reached (src/app/album-step.ts): a signal lamp lit on the radio, in
  // play and on the result.
  const step = albumStep(run.points);

  if (playing)
    return (
      <Radio step={step}>
        <PlayFrame steps={CLOCK_STEPS} out="Back to Today" onLeave={leave} className={PAGE}>
          {error && <p role="alert">{error}</p>}
          <Play
            key={run.question!.index}
            run={run}
            step={step}
            busy={busy}
            moving={moving}
            onAnswer={answer}
            retune={left !== null && run.question!.index !== left}
            onNext={() => {
              setLeft(run.question!.index);
              void move(routes.next, { index: run.question!.index });
            }}
            onFinish={() => void move(routes.finish)}
            onTimeUp={() => load()}
          />
        </PlayFrame>
      </Radio>
    );
  return (
    <div className={game.game}>
      <Radio step={step} sheet>
        {/* One card, as the other games' (docs/milestones/M20-design-rules-and-clean-up.md, 20n-4). */}
        <Banner date={run.date} page>
          {run.status === "not_started" ? (
            <>
              {/* The seconds on the clock, the time each tier adds and its points are judged in SQL (private.clock_start_ms,
                  clock_added_ms, clock_points), so the rules say them without numbers. */}
              <div className={styles.intro}>
                <div className={styles.rules}>
                  <p>
                    <strong>{run.total} questions, one clock.</strong>
                  </p>
                  <p>Every answer adds time.</p>
                  <p>Rarer answers add more time and more points.</p>
                  {/* The human, 2026-12-26: a player spent the whole clock on one question, not knowing they could move on. */}
                  <p>Stuck? Go to the next question. The clock comes with you.</p>
                </div>
                <Bands />
              </div>
              <button type="button" className={`${kit.primary} ${game.start}`} disabled={busy} onClick={() => void start()}>
                Start
              </button>
              <HowToPlay steps={CLOCK_STEPS} />
            </>
          ) : (
            <End run={run} focus={seen} />
          )}
        </Banner>
      </Radio>
      {over && family === "guest" && <GuestPeek />}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

// The full-screen play: on the card the question's place, the signal lamps and the running points, the prompt, the clock,
// one input in one place, the last thing typed's outcome with the count of this question's answers beside it, and Next or
// Finish; beside the card the radio's set, where each answer of this question is listed as a station on its tier's band.
function Play({
  run,
  step,
  retune,
  busy,
  moving,
  onAnswer,
  onNext,
  onFinish,
  onTimeUp,
}: {
  run: ClockState;
  step: AlbumStep;
  retune: boolean;
  busy: boolean;
  moving: boolean;
  onAnswer: (text: string) => Promise<Outcome | null>;
  onNext: () => void;
  onFinish: () => void;
  onTimeUp: () => void;
}) {
  const question = run.question!;
  const last = question.index === run.total - 1;
  const given = run.answers.filter((a) => a.index === question.index);
  const [text, setText] = useState("");
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  // What the set draws from: the changes to the box since the last answer landed, and a count of the outcomes.
  const [typed, setTyped] = useState(0);
  const [beat, setBeat] = useState(0);
  // The answers entered and not yet replied to, sent one at a time in the order typed: Enter empties the box at once, so
  // typing on never joins the next answer to the last (the human, 2026-12-26: "ur previous answer lingers if u type too
  // fast and press enter"). Refs, not state: two Enters in one tick must see them. When one doesn't land the sending stops
  // there: those left are named where the last answer shows (unsent), and the next Enter sends them first.
  const queue = useRef<string[]>([]);
  const running = useRef(false);
  const [sending, setSending] = useState(false);
  const [unsent, setUnsent] = useState<string[]>([]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (moving) return;
    const entered = text.trim();
    if (entered !== "") queue.current.push(entered);
    setText("");
    if (running.current || queue.current.length === 0) return;
    running.current = true;
    setSending(true);
    setUnsent([]);
    while (queue.current.length > 0) {
      const result = await onAnswer(queue.current[0]);
      if (!result) break;
      queue.current.shift();
      setOutcome(result);
      setBeat((n) => n + 1);
      if (result.kind === "accepted") setTyped(0);
    }
    setUnsent([...queue.current]);
    running.current = false;
    setSending(false);
  }

  return (
    <div className={`${kit.card} ${kit.soft} ${styles.play} ${CHANNEL}`} data-channel={question.index % CHANNELS}>
      <div className={styles.cols}>
        <div className={styles.panel}>
          <p className={`${kit.head} ${styles.head}`}>
            <span className={`${kit.chip} ${kit.dark} ${styles.place}`}>
              Question {question.index + 1} of {run.total}
            </span>
            <Lamps step={step} />
            <span className={`${kit.chip} ${styles.points}`}>{pointsText(run.points)}</span>
          </p>
          <h2 className={`${game.prompt} ${styles.question}`}>{question.prompt}</h2>
          {/* Keyed by each state the server sent, so the count restarts from that state's own time left; at zero the server is
              asked again and decides (the same as the other games'). */}
          <div className={styles.clock}>
            <Countdown key={`${question.index}:${run.msLeft}`} msLeft={run.msLeft!} onTimeUp={onTimeUp} />
          </div>
          <form onSubmit={submit} className={styles.entry}>
            <label>
              Your answer
              <input
                value={text}
                autoFocus
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="send"
                onChange={(e) => {
                  setText(e.target.value);
                  setTyped((n) => n + 1);
                }}
              />
            </label>
          </form>
          <div className={styles.last}>
            {/* Always on the page, its text put in: a polite live region, so each outcome is announced. */}
            <p role="status" aria-label="Last answer" className={styles.outcome}>
              {unsent.length > 0 ? <span className={styles.unsent}>Not sent: {unsent.join(", ")}. Press Enter to try again.</span> : <Said outcome={outcome} />}
            </p>
            <span className={`${kit.chip} ${styles.count}`}>{answersText(given.length)}</span>
          </div>
          {/* Said on the screen itself, where the button is, as the rules before the run are skipped (the human, 2026-12-26:
              "they dont know they can swtich qudestions i had a person just do all of the time on one question"). */}
          <p className={styles.hint}>{last ? "Last question. Keep going until the clock runs out." : "Stuck? Move on. The clock comes with you."}</p>
          {last ? (
            <button type="button" className={kit.primary} disabled={busy || sending} onClick={onFinish}>
              Finish
            </button>
          ) : (
            <button type="button" className={kit.primary} disabled={busy || sending} onClick={onNext}>
              Next question
            </button>
          )}
        </div>
        <RadioSet
          stations={given.map((a) => ({ id: a.answer.id, name: a.answer.name, tier: a.tier, mhz: station(a.answer.name, a.tier) }))}
          typed={typed}
          beat={beat}
          heard={!outcome ? null : outcome.kind === "accepted" ? outcome.answer.tier : "static"}
          fresh={outcome?.kind === "accepted" ? outcome.answer.answer.id : null}
          retune={retune}
          presets={Array.from({ length: run.total }, (_, i) => {
            const landed = run.answers.filter((a) => a.index === i);
            return { points: landed.reduce((sum, a) => sum + a.points, 0), hits: landed.length };
          })}
          on={question.index}
        />
      </div>
    </div>
  );
}

function Said({ outcome }: { outcome: Outcome | null }) {
  if (!outcome) return null;
  // The look: a refusal is written in red on the glass, and an accepted answer is read out on it: its name, its tier,
  // the seconds it added and its points.
  if (outcome.kind === "repeat") return <span className={styles.refused}>Already said</span>;
  if (outcome.kind === "miss") return <span className={styles.refused}>Not on the list</span>;
  const { answer, tier, addedMs, points } = outcome.answer;
  return (
    <span className={styles.heard}>
      <span className={styles.name}>{answer.name}</span>
      <span className={kit.chip} data-tier={tier}>
        {TIER_WORD[tier]}
      </span>
      <span>{addedText(addedMs)}</span>
      <span>+{pointsText(points)}</span>
    </span>
  );
}

// The result, in the card (docs/milestones/M23-23d-the-screens.md, "The result"): the points, the count of answers, Share, and per
// question a stacked row (M20 20n-5's shape): the question, its count and points, the answers given each with its tier, and the
// answers missed, then the time to the next puzzle.
function End({ run, focus }: { run: ClockState; focus: boolean }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (focus) heading.current!.focus();
  }, [focus]);
  return (
    <>
      <div className={styles.big}>
        <BigScore points={run.points} />
        <Facts facts={[answersText(run.answers.length)]} />
        <Lamps step={albumStep(run.points)} />
      </div>
      <Dialled answers={run.answers.map((a) => ({ name: a.answer.name, tier: a.tier }))} />
      <div id="result" className={game.result}>
        <h2 ref={heading} tabIndex={-1}>
          Your answers
        </h2>
        <ShareResult text={clockShareText(run)} />
        <ol className={kit.rows}>
          {run.missed!.map((q) => {
            const answers = run.answers.filter((a) => a.index === q.index);
            return (
              <li key={q.index} className={kit.row}>
                <div className={`${kit.grow} ${game.answered}`}>
                  <strong>{q.prompt}</strong>
                  <span className={game.small}>
                    {answersText(answers.length)} · {pointsText(answers.reduce((sum, a) => sum + a.points, 0))}
                  </span>
                  {answers.length > 0 && (
                    <div className={styles.group}>
                      <span className={game.small}>You got</span>
                      <ByTier answers={answers.map((a) => ({ id: a.answer.id, name: a.answer.name, tier: a.tier })).sort((a, b) => a.name.localeCompare(b.name))} />
                    </div>
                  )}
                  <Missed question={q} />
                </div>
              </li>
            );
          })}
        </ol>
      </div>
      <ResetCountdown label="Next puzzle in" msToReset={run.msToReset} />
    </>
  );
}

const TIERS: Tier[] = ["common", "uncommon", "rare"];

// What the player missed on a question: up to three of each tier, the same for every player (answer 45), and the count of the rest.
function Missed({ question }: { question: MissedQuestion }) {
  if (question.answers.length === 0 && question.more <= 0) return null;
  return (
    <div className={styles.group}>
      <span className={game.small}>You missed</span>
      <ByTier answers={question.answers} />
      {question.more > 0 && <span className={game.small}>and {question.more} more</span>}
    </div>
  );
}

// Answers in a row per tier that has any: the tier's label, then the names in columns that every row on the result
// shares, given and missed alike (the human, 2026-12-26: "lets have everythign line up properly").
function ByTier({ answers }: { answers: { id: string; name: string; tier: Tier }[] }) {
  return (
    <ul className={styles.tiers}>
      {TIERS.map((tier) => ({ tier, named: answers.filter((a) => a.tier === tier) }))
        .filter((g) => g.named.length > 0)
        .map((g) => (
          <li key={g.tier}>
            <span className={kit.chip} data-tier={g.tier}>
              {TIER_WORD[g.tier]}
            </span>
            <ul aria-label={TIER_WORD[g.tier]}>
              {g.named.map((a) => (
                <li key={a.id} data-answer>
                  {a.name}
                </li>
              ))}
            </ul>
          </li>
        ))}
    </ul>
  );
}
