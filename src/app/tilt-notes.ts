// What Tilt's screen works out by itself (docs/milestones/M28-letter-values.md, "A run"): a player's notes, 1 to the day's highest value on any letter, which
// stay in this browser and never reach the server; the running total of the word being typed; and the board's rows and tilt.
import { LETTER_VALUES_OLD_MAX } from "@/config/tunables";
import type { LetterValuesRun } from "@/game/letter-values-state";
import { tryKey } from "@/game/substring-try";

export type Notes = Record<string, number[]>;

export const ALPHABET = "abcdefghijklmnopqrstuvwxyz";
// What a letter can be worth on a day whose highest value is top.
export const valuesTo = (top: number): number[] => Array.from({ length: top }, (_, i) => i + 1);

export function toggleNote(notes: Notes, letter: string, value: number): Notes {
  const before = notes[letter] ?? [];
  return { ...notes, [letter]: before.includes(value) ? before.filter((v) => v !== value) : [...before, value].sort((a, b) => a - b) };
}

// The saved copy holds one day's notes, so a new day's take its place and none pile up.
const KEY = "plor.letter-values.notes";
export const savedNotes = (date: string, notes: Notes): string => JSON.stringify({ date, notes });

const isNotes = (notes: unknown): notes is Notes =>
  typeof notes === "object" && notes !== null && Object.entries(notes).every(([letter, marks]) => letter.length === 1 && ALPHABET.includes(letter) && Array.isArray(marks) && marks.every((v) => valuesTo(LETTER_VALUES_OLD_MAX).includes(v)));

// The day's notes in a saved copy: none from another day's, or from text this screen didn't write.
export function readNotes(saved: string | null, date: string): Notes {
  if (saved === null) return {};
  let copy: { date?: unknown; notes?: unknown } | null;
  try {
    copy = JSON.parse(saved);
  } catch {
    // Expected: something else wrote it; the notes start empty.
    return {};
  }
  return copy?.date === date && isNotes(copy.notes) ? copy.notes : {};
}

// Storage that can't be read or written keeps no notes past a reload (src/app/theme.ts's way).
export function loadNotes(date: string): Notes {
  try {
    return readNotes(window.localStorage.getItem(KEY), date);
  } catch {
    return {};
  }
}

export function keepNotes(date: string, notes: Notes): void {
  try {
    window.localStorage.setItem(KEY, savedNotes(date, notes));
  } catch {
    // Expected: no copy kept; the notes last until the page is left.
  }
}

// A letter's notes on its key, which has room for three numbers (docs/research/mocks/m28/balance.html, pad).
const ROOM = 3;
export const noted = (marks: number[]): string => (marks.length > ROOM ? `${marks.slice(0, 2).join("")}…` : marks.join(""));

// The values the game has told, apart from the given ones: every one once the run is over; before that the letters misses
// revealed (28f), and those the totals already tell (28h): the only letter not known in a guess or in the day's word, or the
// only one left when one word is taken from another ("guns" less "gun" is S). Each one worked out can leave another word with
// only one, so it goes round until nothing new comes. A player's notes are guesses, so they are never counted on.
type Told = Pick<LetterValuesRun, "clue" | "target" | "given" | "values" | "guesses">;
export function toldValues(run: Told): Record<string, number> {
  if (run.values) return run.values;
  const told: Record<string, number> = {};
  for (const { revealed } of run.guesses) if (revealed) told[revealed.letter] = revealed.value;
  const words = [{ word: run.clue!, total: run.target! }, ...run.guesses];
  for (let found = true; found; ) {
    found = false;
    // Taking no word away leaves a word as it is, so its only unknown letter is found the same way.
    const left = [{ total: 0, unknown: {} }, ...words.map((w) => unknownPart(w, { ...told, ...run.given }))];
    for (const [i, a] of left.entries()) {
      for (const b of left.slice(0, i)) {
        const only = onlyLetterBetween(a.unknown, b.unknown);
        if (only === null || told[only.letter] !== undefined) continue;
        told[only.letter] = (a.total - b.total) / only.times;
        found = true;
      }
    }
  }
  return told;
}

// How often each letter not known is in a word, and what those letters add up to.
type Counts = Record<string, number>;
function unknownPart({ word, total }: { word: string; total: number }, known: Record<string, number>): { total: number; unknown: Counts } {
  const unknown: Counts = {};
  let rest = total;
  for (const letter of tryKey(word)) {
    if (known[letter] === undefined) unknown[letter] = (unknown[letter] ?? 0) + 1;
    else rest -= known[letter];
  }
  return { total: rest, unknown };
}

// The one letter that is in a more or fewer times than in b, and how many more; null when there is none, or more than one.
function onlyLetterBetween(a: Counts, b: Counts): { letter: string; times: number } | null {
  const apart = Object.keys({ ...a, ...b }).filter((letter) => (a[letter] ?? 0) !== (b[letter] ?? 0));
  return apart.length === 1 ? { letter: apart[0], times: (a[apart[0]] ?? 0) - (b[apart[0]] ?? 0) } : null;
}

// What a letter is worth as far as the player can tell, and where that is from, as each is drawn its own way (28e): given, told
// by the game (toldValues), or their only note.
export type LetterValue = { value: number; from: "given" | "note" | "told" };
export function letterValue(letter: string, given: Record<string, number>, told: Record<string, number>, notes: Notes): LetterValue | null {
  if (given[letter] !== undefined) return { value: given[letter], from: "given" };
  if (told[letter] !== undefined) return { value: told[letter], from: "told" };
  const marks = notes[letter] ?? [];
  return marks.length === 1 ? { value: marks[0], from: "note" } : null;
}

// "18", "18+" while some of its letters aren't known, or nothing while none is. A word already guessed has its told total, even
// where a wrong note adds up to another (human, 2026-12-27).
export function runningTotal(word: string, value: (letter: string) => number | null, guesses: readonly { word: string; total: number }[]): string {
  const before = guesses.find((g) => tryKey(g.word) === word);
  if (before) return String(before.total);
  const known = [...word].map(value).filter((v) => v !== null);
  return known.length === 0 ? "" : `${known.reduce((sum, v) => sum + v, 0)}${known.length < word.length ? "+" : ""}`;
}

// The guesses as the list shows them, each with its number: as they were made, or the shortest first (28e). The sort
// keeps the order made within a length (ECMAScript's sort is stable: https://tc39.es/ecma262/#sec-array.prototype.sort).
export type GuessOrder = "order" | "length";
export function listed<Guess extends { word: string }>(guesses: readonly Guess[], by: GuessOrder) {
  const numbered = guesses.map((g, i) => ({ ...g, no: i + 1 }));
  return by === "order" ? numbered : numbered.sort((a, b) => a.word.length - b.word.length);
}

// A word's tiles on the board, read from the top row down: five to a row at most, as the mock draws them
// (docs/research/mocks/m28/balance.html, blocks).
const ROW = 5;
export function tileRows(word: string): string[] {
  const rows = Math.ceil(word.length / ROW);
  return Array.from({ length: rows }, (_, i) => word.slice(Math.floor((i * word.length) / rows), Math.floor(((i + 1) * word.length) / rows)));
}

// When the letter in place i of a word lands, in seconds after the first: one after another, the bottom row first, and a long
// word's closer together, so all are down as the board comes level (docs/milestones/M28-letter-values.md, 28g).
const APART = 0.07; // docs/milestones/M28-letter-values.md, 28g
const ALL_DOWN = 0.42; // docs/milestones/M28-letter-values.md, 28g
export const landsAt = (i: number, letters: number): number => i * Math.min(APART, ALL_DOWN / letters);

// The board's tilt in degrees, the guess's side down when it is the heavier.
const DEGREES_A_POINT = 0.7; // docs/research/mocks/m28/balance.html, angle
const MOST_DEGREES = 8; // docs/research/mocks/m28/balance.html, angle
export const boardAngle = (total: number, target: number): number => Math.max(-MOST_DEGREES, Math.min(MOST_DEGREES, (total - target) * DEGREES_A_POINT));
