"use client";

// Speed Dial in play, as a radio (docs/milestones/M44-bigger-game-screens.md, 44c; the mock, docs/research/mocks/44a/
// big-screens.html, Speed Dial's setup C): a walnut set with a dial, a screen that shows the signal as a moving line, a
// scale from 88 to 108 with a needle, and three lit bands, one a tier, where each answer of the question in play is
// listed as a station. The wrapper marks the screen with data-look="radio" and carries the look's colours and font (radio.module.css);
// inside it the kit's pieces draw in the look's colours, as in the other looks. Out of a run the same look is a slab of
// the wood round the game's cream card (44d): the start card shows the three bands, the result the lamps the run lit
// and a scale with a mark for each answer. The mock drew neither, so both are this ticket's judgement, in the set's parts.
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { Tier } from "@/content/puzzle";
import type { AlbumStep } from "./album-step";
import { TIER_WORD } from "./clock-text";
import { lilitaOneRadio } from "./look-fonts";
import { NAME } from "./start-card";
import styles from "./radio.module.css";

// play: the look covers the window, as the play frame inside it does. sheet: out of a run, a slab of the wood in the
// page's flow round the game's result, which is the cream card. card: the start screen's card (44f). step: how many of the set's signal lamps the run's points
// have lit (src/app/album-step.ts), which the lamps and the tests read.
export function Radio({ step, as, children }: { step: AlbumStep; as: "play" | "sheet" | "card"; children: ReactNode }) {
  return (
    <div data-look="radio" data-step={step} className={`${lilitaOneRadio.variable} ${styles.look} ${styles[as]}`}>
      {as === "sheet" ? <div className={styles.leaf}>{children}</div> : children}
    </div>
  );
}

// The wood as the play frame's own page (src/app/play-frame.tsx).
export const PAGE = styles.page;

const TIERS: Tier[] = ["common", "uncommon", "rare"];

// The bands, one a tier: a name that says how often people give its answers (44g; the human, 2026-12-27: "make it obvious
// that its to categorize it [...] a little more informative and stll playful"), its stars, more for a rarer tier, and its
// stretch of the scale in MHz, for flavour only (human, 2026-12-25: "it should be like a HZ range for each of the tiers
// (just for flavor)"; the ranges are the mock's, docs/research/mocks/44a/big-screens.html, `BAND`).
const BANDS: Record<Tier, { name: string; stars: number; from: number; to: number }> = {
  common: { name: "Overplayed", stars: 1, from: 88, to: 96 },
  uncommon: { name: "Underrated", stars: 2, from: 96, to: 104 },
  rare: { name: "Unheard Of", stars: 3, from: 104, to: 108 },
};
const SCALE = { from: BANDS.common.from, to: BANDS.rare.to };

// A made-up spot on its tier's band for an answer, to a tenth of a MHz, always the same for the same answer
// (docs/research/mocks/44a/big-screens.html, `station`).
export function station(name: string, tier: Tier): number {
  const { from, to } = BANDS[tier];
  const tenths = [...name].reduce((hash, letter) => (hash * 31 + letter.charCodeAt(0)) % ((to - from) * 10), 7);
  return from + tenths / 10;
}

export type Station = { id: string; name: string; tier: Tier; points: number; mhz: number };

// The dial's turn for a spot on the scale: its start hard left, its end hard right, 270 degrees apart; and how far
// typing rocks it either side of where it stands (docs/research/mocks/44a/big-screens.html, `turnFor` and `rock`, whose
// rock is up to 15 degrees by chance; here it is 15 one way, then the other).
const DIAL = { sweep: 270, rock: 15 };
const along = (mhz: number) => (mhz - SCALE.from) / (SCALE.to - SCALE.from);

// The custom property that holds each tier's colour for the question in play (radio.module.css, .channel), which the
// line on the screen is drawn in: read from the page, so the colours are written once.
const LIT: Record<Tier, string> = { common: "--c", uncommon: "--u", rare: "--r" };
// The class that carries a question's three colours; the play screen sets it with data-channel on what holds both the
// card and the set (src/app/clock-game.tsx).
export const CHANNEL = styles.channel;
// How many sets of colours there are (radio.module.css, .channel and its data-channel 1 and 2;
// docs/milestones/M44-bigger-game-screens.md, 44d, criterion 8).
export const CHANNELS = 3;

// The line on the screen (docs/research/mocks/44a/big-screens.html, `wave`, `kick` and `drawWave`): how tall it is at
// rest, as typing swells it and as an answer lands; how fast its height nears where it is headed and falls back to
// rest; how fast static dies away; how fast it runs; its width and glow; the room over it for the screen's words (one 12px line and 8px under the screen's edge, Claude's choice: M48); and the two waves it is made of.
const WAVE = {
  calm: 0.12,
  typing: 0.45,
  heard: 1,
  static: 0.9,
  near: 0.18,
  rest: 0.035,
  fade: 0.93,
  run: 0.05,
  runMore: 0.14,
  width: 3,
  glow: 10,
  step: 3,
  edge: 8,
  top: 20,
  first: { share: 0.6, turns: 24, speed: 2.1 },
  second: { share: 0.4, turns: 9, speed: 1.3 },
  noise: 0.5,
};

type Wave = { amp: number; to: number; hue: string; noise: number; t: number; frame: number };

// A number from 0 to 1 that is always the same for the same spot and moment, for the static, where the mock's is by
// chance (docs/research/mocks/44a/big-screens.html, `rnd`, as src/app/cut-paper.tsx has it).
const rnd = (i: number, k: number) => {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

// One frame of the line. still: the player asked for less motion, so the line is drawn where it was headed and stays.
function paint(canvas: HTMLCanvasElement, wave: Wave, still: boolean) {
  const [width, height, ratio] = [canvas.clientWidth, canvas.clientHeight, devicePixelRatio];
  if (canvas.width !== Math.round(width * ratio)) {
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  }
  const pen = canvas.getContext("2d")!;
  pen.setTransform(ratio, 0, 0, ratio, 0, 0);
  pen.clearRect(0, 0, width, height);
  if (still) wave.amp = wave.to;
  else {
    wave.amp += (wave.to - wave.amp) * WAVE.near;
    wave.to += (WAVE.calm - wave.to) * WAVE.rest;
    wave.t += WAVE.run + wave.amp * WAVE.runMore;
  }
  const tall = height - WAVE.top;
  pen.lineWidth = WAVE.width;
  pen.lineJoin = "round";
  pen.strokeStyle = wave.hue;
  pen.shadowColor = wave.hue;
  pen.shadowBlur = WAVE.glow;
  pen.beginPath();
  for (let x = 0; x <= width; x += WAVE.step) {
    const u = x / width;
    const swell = Math.sin(Math.PI * u) * wave.amp * (tall / 2 - WAVE.edge);
    const shape = Math.sin(u * WAVE.first.turns + wave.t * WAVE.first.speed) * WAVE.first.share + Math.sin(u * WAVE.second.turns - wave.t * WAVE.second.speed) * WAVE.second.share;
    const y = WAVE.top + tall / 2 + swell * shape + (rnd(x, wave.t) - 1 / 2) * wave.noise * tall * WAVE.noise;
    if (x) pen.lineTo(x, y);
    else pen.moveTo(x, y);
  }
  pen.stroke();
  if (still) {
    wave.to = WAVE.calm;
    wave.noise = 0;
  } else wave.noise *= WAVE.fade;
}

// The set: the dial, the screen, the scale with its needle and the three bands with this question's stations. The
// bands list the answers given on this question, each under its tier and in the alphabet's order within it (human,
// 2026-12-26: "the guesses should be listed and sorted/categorized"; docs/milestones/M44-bigger-game-screens.md, answer
// 8, which replaces M23's answer 41). The dial, the screen and the scale are for the eye only.
// typed: how many times the box has changed since the last answer landed. beat: counts the outcomes, so each is
// drawn once. heard: the last outcome, an accepted answer's tier or "static" for one refused. fresh: the station that
// has just landed, if any. retune: the player has just moved on to this question, so the set changes station as it
// opens: static on the line, the dial spun once round, the needle run along the scale and back, the bands in the new
// question's colours (the human, 2026-12-26: "an animation like chanign the channel"; docs/milestones/M44-bigger-game-screens.md, 44d).
export function RadioSet({ stations, typed, beat, heard, fresh, retune, presets, on }: { stations: Station[]; typed: number; beat: number; heard: Tier | "static" | null; fresh: string | null; retune: boolean; presets: Preset[]; on: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  // Changing station, the line starts as static, as tall as typing makes it.
  const wave = useRef<Wave>({ amp: WAVE.calm, to: retune ? WAVE.typing : WAVE.calm, hue: "", noise: retune ? WAVE.static : 0, t: 0, frame: 0 });
  const redraw = useRef(() => {});

  // The line runs while the page shows; for a player who asks for less motion it is drawn once at each change.
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const line = wave.current;
    const frame = () => {
      line.frame = 0;
      paint(canvas.current!, line, still.matches);
      if (!still.matches) line.frame = requestAnimationFrame(frame);
    };
    const again = () => {
      if (!line.frame) frame();
    };
    redraw.current = again;
    // At rest the line is the first band's colour.
    line.hue ||= getComputedStyle(canvas.current!).getPropertyValue(LIT.common).trim();
    // With less motion asked for, a new station opens on the calm line, not on a still of the static.
    if (still.matches) Object.assign(line, { to: WAVE.calm, noise: 0 });
    again();
    still.addEventListener("change", again);
    addEventListener("resize", again);
    return () => {
      cancelAnimationFrame(line.frame);
      line.frame = 0;
      still.removeEventListener("change", again);
      removeEventListener("resize", again);
    };
  }, []);

  // Typing swells the line.
  useEffect(() => {
    if (typed === 0) return;
    wave.current.to = Math.max(wave.current.to, WAVE.typing);
    redraw.current();
  }, [typed]);

  // An answer jumps it in its tier's colour; one refused breaks it into static.
  useEffect(() => {
    if (beat === 0 || !heard) return;
    const line = wave.current;
    if (heard === "static") {
      line.to = Math.max(line.to, WAVE.typing);
      line.noise = WAVE.static;
    } else {
      line.to = WAVE.heard;
      line.hue = getComputedStyle(canvas.current!).getPropertyValue(LIT[heard]).trim();
    }
    redraw.current();
  }, [beat, heard]);

  // The newest station is the last answer given; the bands list theirs by name.
  const tuned = stations.at(-1);
  const listed = [...stations].sort((a, b) => a.name.localeCompare(b.name));
  const at = tuned ? along(tuned.mhz) : 0;
  const rock = typed === 0 ? 0 : typed % 2 ? DIAL.rock : -DIAL.rock;
  return (
    <div data-radio="set" data-retune={retune || undefined} className={retune ? `${styles.set} ${styles.retune}` : styles.set}>
      <div aria-hidden="true" className={styles.deck}>
        <i data-radio="dial" className={styles.dial} style={{ rotate: `${(at - 1 / 2) * DIAL.sweep + rock}deg` }} />
        <div className={styles.scope}>
          <canvas ref={canvas} data-radio="line" />
          <p>{tuned ? `Tuned in · ${tuned.mhz.toFixed(1)} MHz` : "Scanning…"}</p>
        </div>
      </div>
      <div aria-hidden="true" className={styles.scale}>
        <Stretches />
        <i data-radio="needle" className={styles.needle} style={{ "--at": at } as CSSProperties} />
      </div>
      {/* Each band's stretch in MHz, its numbers where it starts and ends (44g: they stood in the bands' heads). */}
      <p aria-hidden="true" className={styles.edges}>
        {[SCALE.from, BANDS.uncommon.from, BANDS.rare.from, SCALE.to].map((mhz) => (
          <span key={mhz} style={{ "--at": along(mhz) } as CSSProperties}>
            {mhz}
          </span>
        ))}
      </p>
      {/* The presets: a button of the set for each question of the run, holding what the questions before this one and
          this one have scored, in each question's own colours (docs/milestones/M44-bigger-game-screens.md, 44e; the
          human, 2026-12-26: "it keeps a score somewhere of what the previous questions got u score wise and number
          of hits so it builds as u keep playing"). A question not reached yet is an unlit button. */}
      <ol aria-label="Each question so far" data-radio="presets" className={styles.presets}>
        {presets.map((preset, i) => (
          <li key={i} data-channel={i % CHANNELS} data-state={i < on ? "played" : i === on ? "on" : "ahead"} aria-current={i === on ? "step" : undefined} className={`${styles.preset} ${styles.channel}`}>
            <b>
              <span className="sr-only">Question </span>
              {i + 1}
            </b>
            {i <= on ? (
              <span>
                {preset.points} pts
                <br />
                {preset.hits} {preset.hits === 1 ? "hit" : "hits"}
              </span>
            ) : (
              <span className="sr-only">not reached</span>
            )}
          </li>
        ))}
      </ol>
      <ul aria-label="Your answers" className={styles.bands}>
        {TIERS.map((tier) => {
          const landed = listed.filter((s) => s.tier === tier);
          return (
            <li key={tier} className={styles.band} data-tier={tier}>
              <p>
                <Stars tier={tier} />
                <b>{BANDS[tier].name}</b>
                <span>{TIER_WORD[tier]} answers</span>
                {/* What the band has paid on this question. */}
                {landed.length > 0 && <strong>+{landed.reduce((sum, s) => sum + s.points, 0)}</strong>}
              </p>
              <ul aria-label={`${BANDS[tier].name}, ${TIER_WORD[tier].toLowerCase()} answers`}>
                {landed.map((s) => (
                  <li key={s.id} data-radio="station" data-tier={tier} className={s.id === fresh ? `${styles.station} ${styles.fresh}` : styles.station}>
                    {s.name}
                    <small aria-hidden="true">{s.mhz.toFixed(1)}</small>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// A tier's stars on a dark label, in its band's colour: one for common, two for uncommon, three for rare (44g).
const STAR = "M8 .8l2.2 4.7 5.1.6-3.8 3.5 1 5.1L8 12.2l-4.5 2.5 1-5.1L.7 6.1l5.1-.6z";
function Stars({ tier }: { tier: Tier }) {
  return (
    <i aria-hidden="true" className={styles.stars}>
      {Array.from({ length: BANDS[tier].stars }, (_, i) => (
        <svg key={i} viewBox="0 0 16 16">
          <path d={STAR} />
        </svg>
      ))}
    </i>
  );
}

// What a question of the run has scored so far: its points and how many answers landed.
export type Preset = { points: number; hits: number };

// The set's three signal lamps, one lit for each threshold of points the run has reached (src/app/album-step.ts: 100,
// 175 and 250, as the album's page was dressed; docs/milestones/M44-bigger-game-screens.md, 44c).
export function Lamps({ step }: { step: AlbumStep }) {
  return (
    <span role="img" aria-label={`Signal ${step} of ${TIERS.length}`} data-radio="lamps" className={styles.lamps}>
      {TIERS.map((tier, i) => (
        <i key={tier} data-on={i < step} />
      ))}
    </span>
  );
}

// The scale's three stretches, each as wide as its band's MHz.
function Stretches() {
  return (
    <>
      {TIERS.map((tier) => (
        <span key={tier} data-tier={tier} style={{ flexGrow: BANDS[tier].to - BANDS[tier].from }} />
      ))}
    </>
  );
}

// The start screen's drawing (docs/milestones/M44-bigger-game-screens.md, 44f): the front of the set, with the game's name
// lit on its glass over the line and a scale with a needle, a loudspeaker and the dial, and under them the three bands as
// its preset keys, each with its stars, its name and its tier. As it opens, the needle and the dial tune in once.
const FRONT = { width: 600, height: 60, step: 6 }; // docs/milestones/M44-bigger-game-screens.md, 44f, Numbers
const FRONT_LINE = Array.from({ length: FRONT.width / FRONT.step + 1 }, (_, i) => {
  const u = (i * FRONT.step) / FRONT.width;
  const shape = Math.sin(u * WAVE.first.turns * 2) * WAVE.first.share + Math.sin(u * WAVE.second.turns * 2) * WAVE.second.share;
  return `${i * FRONT.step} ${(FRONT.height / 2 + Math.sin(Math.PI * u) * shape * (FRONT.height / 2 - WAVE.width)).toFixed(1)}`;
}).join("L");

const FRONT_NUMBERS = [88, 92, 96, 100, 104, 108]; // docs/milestones/M44-bigger-game-screens.md, 44f, Numbers

export function RadioFront({ name }: { name: string }) {
  return (
    <div className={styles.front}>
      <i aria-hidden="true" data-radio="speaker" className={styles.speaker} />
      <div className={styles.glass}>
        <h2 className={NAME}>{name}</h2>
        <svg aria-hidden="true" data-radio="front-line" className={styles.frontLine} viewBox={`0 0 ${FRONT.width} ${FRONT.height}`} preserveAspectRatio="none">
          <path d={`M${FRONT_LINE}`} />
        </svg>
        <div aria-hidden="true" className={styles.numbers}>
          {FRONT_NUMBERS.map((mhz) => (
            <span key={mhz}>{mhz}</span>
          ))}
          <i data-radio="front-needle" className={styles.frontNeedle} />
        </div>
      </div>
      <i aria-hidden="true" data-radio="front-dial" className={`${styles.dial} ${styles.frontDial}`} />
      <div aria-hidden="true" data-radio="sample" className={styles.sample}>
        {TIERS.map((tier) => (
          <p key={tier} data-tier={tier}>
            <Stars tier={tier} />
            <b>{BANDS[tier].name}</b>
            <span>{TIER_WORD[tier]}</span>
          </p>
        ))}
      </div>
    </div>
  );
}

// On the result: the scale from 88 to 108 with a mark at each answer's own spot, in the order given, where the album
// had a sticker for each. For the eye only; the answers are read out in the list under it.
export function Dialled({ answers }: { answers: { name: string; tier: Tier }[] }) {
  return (
    <div aria-hidden="true" data-radio="dialled" className={styles.dialled}>
      <div className={styles.scale}>
        <Stretches />
        {answers.map((answer, i) => (
          <i key={i} data-radio="mark" data-tier={answer.tier} className={styles.mark} style={{ "--at": along(station(answer.name, answer.tier)) } as CSSProperties} />
        ))}
      </div>
      <p>
        <span>{SCALE.from}</span>
        <span>MHz</span>
        <span>{SCALE.to}</span>
      </p>
    </div>
  );
}

// The game's band on its card on Today (src/app/banner.tsx, Band; M20 20o-3): the class that gives the band the look's
// colours and none of the theme's slots, and its two drawings, the dial at the left end and a short stretch of the
// scale with its needle at the right.
export const BAND = styles.todayBand;

export function BandArt() {
  return (
    <>
      <i aria-hidden="true" data-radio="band-dial" className={styles.bandDial} />
      <i aria-hidden="true" data-radio="band-scale" className={styles.bandScale} />
    </>
  );
}
