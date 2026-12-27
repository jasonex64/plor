"use client";

// Tilt's screen (docs/milestones/M28-letter-values.md, 28c), in its own look, the wooden toy (src/app/toy.tsx): the board, the word
// box, the 26 letters with the player's notes, and the guesses. The server judges each guess and says its total; the page
// is sent a value that isn't given only once a miss reveals it or the run is over, and works out what the totals already tell. No clock, so the run waits as long as the player likes; it ends with a win or the last guess.
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useEffectEvent, useId, useMemo, useRef, useState, type FormEvent } from "react";
import type { GuessOutcome, LetterValuesRun } from "@/game/letter-values-state";
import { freeMissesLeft, guessesLeft } from "@/game/letter-values-scoring";
import { letterValuesShareText } from "@/game/share";
import { tryKey } from "@/game/substring-try";
import { ApiError, api } from "@/lib/api-client";
import { LETTER_VALUES_POINTS as POINTS } from "@/config/tunables";
import { LETTER_VALUES } from "@/platform/game";
import { PAYLOAD_VERSION, changesThread, useBoardChannel } from "./board-channel";
import { Comments } from "./comments";
import { GuestPeek } from "./guest-peek";
import { HowToPlay, TILT_STEPS } from "./how-to-play";
import { BackTo } from "./home";
import { BACK } from "./slide";
import kit from "./kit.module.css";
import switches from "./leaderboard.module.css";
import { LiveStatus } from "./live-status";
import { errorText } from "./messages";
import offbeat from "./offbeat.module.css";
import { PlayFrame } from "./play-frame";
import { letterValuesRoutes, startBody, type RunFamily } from "./run-routes";
import { ShareResult } from "./share";
import { SideColumn } from "./side-column";
import { lessMotion } from "./shown";
import { LoadingStatus } from "./skeleton";
import { ALPHABET, keepNotes, letterValue, listed, loadNotes, noted, runningTotal, toggleNote, toldValues, valuesTo, type GuessOrder, type Notes } from "./tilt-notes";
import { hopping, keepSoundOn, landing as landingHits, loadSoundOn, play, tipping, typing, wakeSound, type Hit } from "./tilt-sound";
import styles from "./tilt.module.css";
import { Balance, StartBalance, Toy, Way, type Step } from "./toy";

type RunResponse = { run: LetterValuesRun | null };

// From a word that counts leaving its place over the board to its total being told: 0.18 seconds' fall, the board coming level
// by 0.6, then a held breath (toy.module.css, "A guess's drop").
const BEAT_MS = 1200; // docs/milestones/M28-letter-values.md, 28e, Numbers
// From a win or a last guess being told to the result taking the frame's place by itself (human, 2026-12-27: "u shouldnt have to
// click done it should autotransition"): a win's blocks are done jumping by about 2 seconds, then a moment to look (Claude's pick).
const END_MS = 2500;

// The signed-in player's page: Back to Today, the game, then the day's comments, as Fragments' page is laid out and for its
// reasons (src/app/fragments.tsx): the thread follows the board's channel, and stays mounted but
// hidden while the run is in play. onStarted: today's run counts in the streak from its start.
export function TiltScreen({ username, name, onStarted }: { username: string; name: string; onStarted: () => void }) {
  const [playing, setPlaying] = useState(false);
  const [runOver, setRunOver] = useState(false);
  const [commentsNudge, setCommentsNudge] = useState(0);
  const nudgeComments = useCallback(() => setCommentsNudge((n) => n + 1), []);
  const channel = useBoardChannel({
    joined: nudgeComments,
    changed: (message) => {
      if (message.v !== PAYLOAD_VERSION) console.error("board message with unknown version", message.v);
      if (changesThread(message, "feed")) nudgeComments();
    },
  });
  return (
    <div className={offbeat.screen}>
      {!playing && <BackTo href="/">Today</BackTo>}
      <div className={offbeat.game}>
        <TiltGame family="account" onPlaying={setPlaying} onOver={setRunOver} onStarted={onStarted} />
      </div>
      <SideColumn label="Feed" inPlace className={offbeat.feed} hidden={playing}>
        <LiveStatus channel={channel} />
        <Comments username={username} name={name} runOver={runOver} nudge={commentsNudge} />
      </SideColumn>
    </div>
  );
}

// A refusal that means this page is behind the server, such as a guest's left open past midnight, whose run is deleted.
const BEHIND = ["no_run", "run_over", "no_puzzle_today"];

// family, botCheck, onPlaying and onOver as Fragments' screen takes them (src/app/substrings.tsx).
export function TiltGame({
  family,
  botCheck,
  onPlaying,
  onOver,
  onStarted,
}: {
  family: RunFamily;
  botCheck?: () => Promise<string>;
  onPlaying: (playing: boolean) => void;
  onOver?: (over: boolean) => void;
  onStarted?: () => void;
}) {
  const routes = letterValuesRoutes(family);
  const router = useRouter();
  const [run, setRun] = useState<LetterValuesRun | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    api<RunResponse>(routes.state, { method: "GET" }).then(
      (r) => {
        setRun(r.run);
        setError(null);
      },
      (err) => setError(errorText(err)),
    );
  }, [routes.state]);
  useEffect(load, [load]);
  const failed = (err: unknown) => {
    if (err instanceof ApiError && BEHIND.includes(err.code)) load();
    else setError(errorText(err));
  };

  const [starting, setStarting] = useState(false);
  const start = async () => {
    setStarting(true);
    wakeSound();
    try {
      const token = family === "guest" ? await botCheck!() : null;
      setRun((await api<RunResponse>(routes.start, { method: "POST", body: startBody(family, token) })).run);
      setError(null);
      onStarted?.();
    } catch (err) {
      failed(err);
    } finally {
      setStarting(false);
    }
  };

  // beat: waited for before a counted guess's result shows anywhere on the page.
  const guess = async (text: string, beat: () => Promise<void>): Promise<GuessOutcome | null> => {
    try {
      const result = await api<RunResponse & { outcome: GuessOutcome }>(routes.guess, { method: "POST", body: { date: run!.date, text } });
      if (result.outcome === "counted") await beat();
      setRun(result.run);
      setError(null);
      return result.outcome;
    } catch (err) {
      failed(err);
      return null;
    }
  };

  // The frame stays up for END_MS after a win or a last guess made here, so the board is seen to answer it (anew if the player leaves and
  // comes back before it is up); a page opened on an over run goes straight to its result.
  const playing = run?.status === "in_progress";
  // Each is kept as the day it is true of, as the app keeps this page when the player leaves it and it can open on a new day.
  const [seenOn, setSeenOn] = useState<string | null>(null);
  const [doneOn, setDoneOn] = useState<string | null>(null);
  if (playing && seenOn !== run.date) setSeenOn(run.date);
  const over = run?.status === "won" || run?.status === "lost";
  const endedHere = over && seenOn === run.date;
  const ending = endedHere && doneOn !== run.date ? run.date : null;
  const inFrame = playing || ending !== null;
  useEffect(() => {
    if (ending === null) return;
    const timer = setTimeout(() => setDoneOn(ending), END_MS);
    return () => clearTimeout(timer);
  }, [ending]);
  useEffect(() => onPlaying(inFrame), [onPlaying, inFrame]);
  useEffect(() => onOver?.(over), [onOver, over]);

  const game = (
    <section aria-label={LETTER_VALUES.name} className={endedHere && !inFrame ? `${styles.game} ${styles.arriving}` : styles.game}>
      {error && <p role="alert">{error}</p>}
      {run === undefined ? (
        !error && <LoadingStatus>Loading the game</LoadingStatus>
      ) : run === null ? (
        <>
          <h2 className={styles.title}>{LETTER_VALUES.name}</h2>
          <p>{"There's no puzzle today."}</p>
        </>
      ) : run.status === "not_started" ? (
        <div className={styles.start}>
          <h2 className={styles.title}>{LETTER_VALUES.name}</h2>
          <StartBalance />
          <p>Every letter has a secret weight. Find a word that balances.</p>
          <p>
            Win for {POINTS.first.toLocaleString("en-US")} points. After {POINTS.freeMisses} free misses, each miss costs {POINTS.step} but shows you a letter.
          </p>
          <button type="button" className={kit.primary} disabled={starting} onClick={() => void start()}>
            Start
          </button>
          <HowToPlay steps={TILT_STEPS} />
        </div>
      ) : (
        // Its own component per day, so a new day's run starts with that day's notes and an empty box.
        <Run key={run.date} run={run} onGuess={guess} inFrame={inFrame} focus={endedHere} share={family === "account"} />
      )}
    </section>
  );
  return inFrame ? (
    <Toy>
      <PlayFrame steps={TILT_STEPS} out="Back to Today" onLeave={() => router.push("/", { transitionTypes: BACK })}>
        {game}
      </PlayFrame>
    </Toy>
  ) : (
    <>
      <Toy sheet>{game}</Toy>
      {over && family === "guest" && <GuestPeek />}
    </>
  );
}

// Why a guess didn't count, in a few words (human, 2026-12-24, answer 6: "too much text on screen").
const WHY: Partial<Record<GuessOutcome, string>> = {
  not_a_word: "not a word",
  repeat: "already tried",
  clue: "that's today's word",
  anagram: "same letters",
  locked: "too quick, try again",
};

// inFrame: in the play frame, not yet on the result. focus: the run ended here, which takes away the word box that had the focus,
// and then the frame (WCAG 2.2 2.4.3), so the title takes it both times. share: a player's result has Share; a guest's has the peek instead.
function Run({ run, onGuess, inFrame, focus, share }: { run: LetterValuesRun; onGuess: (text: string, beat: () => Promise<void>) => Promise<GuessOutcome | null>; inFrame: boolean; focus: boolean; share: boolean }) {
  const [text, setText] = useState("");
  const [why, setWhy] = useState<string | null>(null);
  const [notes, setNotes] = useState<Notes>(() => loadNotes(run.date));
  // The word on its way down, until its total is told.
  const [landing, setLanding] = useState<string | null>(null);
  const hurry = useRef<(() => void) | null>(null);
  const [order, setOrder] = useState<GuessOrder>("order");
  const orderName = useId();
  const [soundOn, setSoundOn] = useState(loadSoundOn);
  const sound = (hits: Hit[]) => {
    if (soundOn) play(hits);
  };
  const box = useRef<HTMLInputElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  // One guess at a time: a ref, as two Enters in one tick must see it.
  const trying = useRef(false);
  // A guess made here counts and its total is still to be told: guesses that arrive any other way, such as from another
  // device, make no sound.
  const counted = useRef(false);
  useEffect(() => {
    if (focus) title.current!.focus();
  }, [focus]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (trying.current) return;
    trying.current = true;
    const sent = text;
    const outcome = await onGuess(sent, () => beat(sent));
    trying.current = false;
    setLanding(null);
    if (outcome === null) return;
    setWhy(WHY[outcome] ?? null);
    // A word sent too quickly stays, to send again; any other leaves the box empty, unless they've typed on since.
    if (outcome !== "locked") setText((now) => (now === sent ? "" : now));
    // Gone from the page once the run is over.
    box.current?.focus({ preventScroll: true });
  }

  // The word drops and the board trembles before the result shows. Typing the next word cuts it short, and with Reduce motion
  // on there is none.
  function beat(sent: string): Promise<void> {
    counted.current = true;
    if (box.current?.value !== sent) return Promise.resolve();
    sound(landingHits(tryKey(sent).length, !lessMotion()));
    if (lessMotion()) return Promise.resolve();
    setWhy(null);
    setLanding(tryKey(sent));
    setText("");
    return new Promise((resolve) => {
      hurry.current = resolve;
      setTimeout(resolve, BEAT_MS);
    });
  }

  // A guess made here has just had its total told: the board tips, or the blocks jump for a win. While the next word is
  // already typed the board waits under it (step "held"), so there is nothing to hear.
  const tell = useEffectEvent(() => {
    if (run.status !== "won") {
      if (tryKey(text) === "") sound(tipping());
    } else if (!lessMotion()) sound(hopping([run.clue!, tryKey(run.guesses.at(-1)!.word)]));
  });
  useEffect(() => {
    if (!counted.current) return;
    counted.current = false;
    tell();
  }, [run.guesses.length]);

  const toggleSound = () => {
    setSoundOn(!soundOn);
    keepSoundOn(!soundOn);
    wakeSound();
    if (!soundOn) play(typing(1));
  };

  const mark = (letter: string, value: number) => {
    const next = toggleNote(notes, letter, value);
    setNotes(next);
    keepNotes(run.date, next);
  };

  const won = run.status === "won";
  const over = won || run.status === "lost";
  const told = useMemo(() => toldValues(run), [run]);
  const known = (letter: string) => letterValue(letter, run.given!, told, notes);
  // The letters the last guess told, by a reveal or by its total; the run's end tells them all at once, so it has none to point out.
  const fresh = useMemo(() => {
    const before = toldValues({ ...run, guesses: run.guesses.slice(0, -1) });
    return Object.keys(told).filter((letter) => before[letter] === undefined);
  }, [run, told]);
  const target = run.target!;
  const last = run.guesses.at(-1);
  // None to speak of once the run is over, or once the day is over and a win earns nothing.
  const free = over || run.points === 0 ? 0 : freeMissesLeft(run.guesses.length);
  const left = guessesLeft(run.guesses.length);
  // Letters typed on while the last word was being judged don't count for anything.
  const typed = over ? "" : tryKey(text);
  const step: Step = typed ? "held" : landing !== null ? "landing" : "down";
  const above = typed || (landing ?? "");
  const guess = above || !last ? { word: above, total: null, running: runningTotal(above, (letter) => known(letter)?.value ?? null) } : { word: tryKey(last.word), total: last.total, running: "" };
  const compared = last && (last.total === target ? "balanced" : last.total < target ? "too low" : "too high");
  const lastSaid = last && `${last.word} weighs ${last.total}, ${compared}.`;
  // What the last miss cost comes before what it told, so the trade is seen as one (28k); nothing earns or costs once the day is over.
  const scoring = !over && run.points !== 0;
  const paidNext = scoring && run.guesses.length === POINTS.freeMisses;
  // Gone when a word is refused, which costs nothing.
  const cost = scoring && why === null && run.guesses.length > POINTS.freeMisses ? [`−${POINTS.step} points`] : [];
  const worth = [...cost, ...fresh.map((letter) => `${letter.toUpperCase()} is worth ${told[letter]}`)].join(", ");
  return (
    <div onClick={wakeSound} onKeyDown={wakeSound}>
      <div className={styles.top}>
        <h2 ref={title} tabIndex={-1} className={styles.title}>
          {LETTER_VALUES.name}
        </h2>
        {/* Said while there are any, as a guess made only to learn something costs nothing then (28f). */}
        {free > 0 && (
          <p className={styles.free}>
            {free} free {free === 1 ? "miss" : "misses"}
          </p>
        )}
        {free === 0 && !over && (
          <p className={styles.free}>
            {left} {left === 1 ? "guess" : "guesses"} left
          </p>
        )}
        <p className={styles.points}>
          <span aria-hidden="true">★ </span>
          {run.points}
          <span className="sr-only"> points</span>
        </p>
        {/* Nothing sounds on the result. */}
        {inFrame && (
          <button type="button" className={`${kit.close} ${styles.sound}`} aria-label="Sound" aria-pressed={soundOn} onClick={toggleSound}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor" />
              <path d={soundOn ? "M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" : "M16 9.5l5 5M21 9.5l-5 5"} />
            </svg>
          </button>
        )}
      </div>
      <div className={styles.columns}>
        <div>
          {/* What the last guess told, over the board where the eyes are (28h). The status line under the word box reads it out. It keeps
              its line when empty, so the board doesn't move. */}
          {inFrame && (
            <p aria-hidden="true" className={styles.worth}>
              {landing === null && worth}
            </p>
          )}
          <Balance clue={run.clue!} target={target} guess={guess} step={step} given={run.given!} known={known} cheer={won && inFrame} label={`${run.clue} weighs ${target}. ${lastSaid ?? ""}`.trim()} />
          {!over && (
            <form onSubmit={submit} className={styles.form}>
              {/* Phones shouldn't change what's typed, and the keyboard waits for a tap, as it would cover the letters. */}
              <input
                ref={box}
                value={text}
                onChange={(e) => {
                  const letters = tryKey(e.target.value).length;
                  if (letters > tryKey(text).length) sound(typing(letters));
                  setText(e.target.value);
                  hurry.current?.();
                }}
                aria-label="Your word"
                placeholder="your word"
                autoCapitalize="none"
                autoCorrect="off"
                autoComplete="off"
                spellCheck={false}
                enterKeyHint="go"
              />
              <button type="submit" className={kit.primary}>
                Try
              </button>
            </form>
          )}
          {/* Why a guess didn't count is shown; how a counted one went, and what it told, is on the page already, so it is only read out. All of it once it is told: while a word lands the line is empty. */}
          <p role="status" className={styles.why}>
            {why ??
              (landing === null && (run.status === "lost" ? (
                <>
                  <span className="sr-only">{lastSaid} </span>
                  Out of guesses. Here is what every letter was worth.
                </>
              ) : (
                <>
                  <span className="sr-only">
                    {lastSaid}{" "}
                    {worth}
                    {worth && paidNext && "."}
                  </span>
                  {paidNext && ` Now each miss costs ${POINTS.step} points but shows you a letter.`}
                </>
              )))}
          </p>
          {over && !inFrame && share && <ShareResult text={letterValuesShareText(run)} />}
        </div>
        <div>
          <Letters top={run.top} given={run.given!} told={told} fresh={fresh} notes={notes} onMark={mark} />
          {/* Nothing to sort with one guess. */}
          {run.guesses.length > 1 && (
            <div role="radiogroup" aria-label="Sort guesses" className={`${switches.switch} ${styles.sort}`}>
              {(["order", "length"] as const).map((by) => (
                <label key={by} className={order === by ? `${switches.choice} ${switches.on}` : switches.choice}>
                  <input type="radio" name={orderName} checked={order === by} onChange={() => setOrder(by)} />
                  {by === "order" ? "In order" : "By length"}
                </label>
              ))}
            </div>
          )}
          {/* The number is the guess's own, whatever the sort, so it is text and not the list's marker. */}
          <ul aria-label="Your guesses" className={styles.guesses}>
            {listed(run.guesses, order).map((g) => (
              <li key={g.word}>
                <small>{g.no}</small> <span>{g.word}</span>{" "}
                {g.revealed && (
                  <i>
                    <span className="sr-only">revealed</span> {g.revealed.letter.toUpperCase()} {g.revealed.value}
                  </i>
                )}{" "}
                <b>{g.total}</b> <Way total={g.total} target={target} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

// The 26 letters: one given, or told by the game, shows its value, any other its notes, and a tap on it opens what it can be worth to
// note. Once the run is over all show their values and none can be noted. The letters just told pop.
function Letters({ top, given, told, fresh, notes, onMark }: { top: number; given: Record<string, number>; told: Record<string, number>; fresh: string[]; notes: Notes; onMark: (letter: string, value: number) => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const real = (letter: string) => letterValue(letter, given, told, {});
  return (
    <>
      <div role="group" aria-label="Letters" className={styles.letters}>
        {[...ALPHABET].map((letter) => {
          const value = real(letter);
          const marks = notes[letter] ?? [];
          if (value !== null) {
            const kind = value.from === "given" ? styles.given : fresh.includes(letter) ? styles.fresh : "";
            return (
              <p key={letter} className={`${styles.key} ${kind}`}>
                <span>{letter.toUpperCase()}</span> <b className={styles.told}>{value.value}</b>
              </p>
            );
          }
          return (
            <button key={letter} type="button" className={styles.key} aria-expanded={open === letter} aria-label={`${letter}, ${marks.length > 0 ? `noted ${marks.join(", ")}` : "no notes"}`} onClick={() => setOpen(open === letter ? null : letter)}>
              <span>{letter.toUpperCase()}</span> <b className={marks.length > 1 ? styles.several : undefined}>{noted(marks)}</b>
            </button>
          );
        })}
      </div>
      {open !== null && real(open) === null && (
        <div role="group" aria-label={`Notes for ${open}`} className={styles.marks}>
          {valuesTo(top).map((value) => (
            <button key={value} type="button" aria-pressed={(notes[open] ?? []).includes(value)} onClick={() => onMark(open, value)}>
              {value}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
