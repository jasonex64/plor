"use client";

// Tilt's sounds (docs/milestones/M28-letter-values.md, 28g): a wooden knock as each block lands, a small one for each letter
// typed, a creak when the board tips, and knocks as the blocks jump for a win. Played with the Web Audio API (MDN,
// SOURCES.md), which can start several sounds each at its own moment. The recordings are in public/sounds/tilt.
import { landsAt, tileRows } from "./tilt-notes";

const BLOCKS = ["block-1", "block-2", "block-3", "block-4", "block-5"];
const CREAK = "creak";

// How loud each is, 1 being the file as it is: the listening page's levels at the volume it opened with (docs/milestones/M28-letter-values.md, 28g, Numbers).
const LEVEL = { land: 0.43, type: 0.19, hop: 0.26, creak: 0.125 } as const; // docs/milestones/M28-letter-values.md, 28g
// A block past the fifth plays the same recordings a little faster, so higher (docs/milestones/M28-letter-values.md, 28g).
const HIGHER = 0.05; // docs/milestones/M28-letter-values.md, 28g
// A win's jump as toy.module.css draws it (.hop): it starts after `wait`, each block `turn` after the one before, twice.
const HOP = { wait: 0.25, turn: 0.07, length: 0.45 } as const; // docs/milestones/M28-letter-values.md, 28e
export const FALL_S = 0.18; // docs/milestones/M28-letter-values.md, 28e: toy.module.css, .landing

// One sound: which recording, when in seconds from now, how loud and how fast.
export type Hit = { sound: string; at: number; level: number; speed: number };
const block = (i: number, at: number, level: number): Hit => ({ sound: BLOCKS[i % BLOCKS.length], at, level, speed: 1 + HIGHER * Math.floor(i / BLOCKS.length) });

// A word's landing. It takes the number of letters and nothing else, as the total is a secret until the board tips.
// falling: false with Reduce motion on, where the blocks are simply there.
export const landing = (letters: number, falling: boolean): Hit[] => Array.from({ length: letters }, (_, i) => block(i, (falling ? FALL_S : 0) + landsAt(i, letters), LEVEL.land));
export const typing = (letters: number): Hit[] => [block(letters - 1, 0, LEVEL.type)];
export const tipping = (): Hit[] => [{ sound: CREAK, at: 0, level: LEVEL.creak, speed: 1 }];
// The two words' blocks jump together, row by row, so there is a knock for each place in the widest row.
export function hopping(words: string[]): Hit[] {
  const widest = Math.max(...words.flatMap(tileRows).map((row) => row.length));
  return [1, 2].flatMap((jump) => Array.from({ length: widest }, (_, i) => block(i, HOP.wait + i * HOP.turn + jump * HOP.length, LEVEL.hop)));
}

// Whether this device plays them: on until the player turns them off. Storage that can't be read or written keeps no choice
// past a reload (src/app/theme.ts's way).
const KEY = "plor.letter-values.sound";
export function loadSoundOn(): boolean {
  try {
    return window.localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}
export function keepSoundOn(on: boolean): void {
  try {
    window.localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // Expected: no copy kept; the choice lasts until the page is left.
  }
}

let context: AudioContext | null = null;
const recordings = new Map<string, AudioBuffer>();

async function load(into: AudioContext, sound: string): Promise<void> {
  const response = await fetch(`/sounds/tilt/${sound}.wav`);
  if (!response.ok) throw new Error(`${sound}.wav: HTTP ${response.status}`);
  recordings.set(sound, await into.decodeAudioData(await response.arrayBuffer()));
}

// Called from the player's own taps and keys, as a browser lets a page make sound only after one (MDN, Web Audio API best
// practices). Loads the recordings the first time; also brings sound back after a phone took it away, for a call say.
export function wakeSound(): void {
  if (context === null) {
    const made = new AudioContext();
    context = made;
    // The game plays the same without its sounds, so a recording that can't be had is only logged.
    for (const sound of [...BLOCKS, CREAK]) load(made, sound).catch((err) => console.error("a Tilt sound didn't load", err));
  }
  if (context.state !== "running") context.resume().catch((err) => console.error("Tilt's sound didn't start", err));
}

// Plays them, or nothing while sound isn't running: held back, they would all come at once when it is.
export function play(hits: Hit[]): void {
  if (context?.state !== "running") return;
  for (const { sound, at, level, speed } of hits) {
    const recording = recordings.get(sound);
    if (!recording) continue;
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = recording;
    source.playbackRate.value = speed;
    gain.gain.value = level;
    source.connect(gain).connect(context.destination);
    source.start(context.currentTime + at);
  }
}
