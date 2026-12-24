// What Tilt's screen works out by itself (docs/milestones/M28-letter-values.md, "A run"): a player's notes, 1 to 9 on any letter, which
// stay in this browser and never reach the server; the running total of the word being typed; and the board's rows and tilt.
import { LETTER_VALUES_DAY } from "@/config/tunables";

export type Notes = Record<string, number[]>;

export const ALPHABET = "abcdefghijklmnopqrstuvwxyz";
// What a letter can be worth: 1 to 9.
export const VALUES = Array.from({ length: LETTER_VALUES_DAY.maxValue }, (_, i) => i + 1);

export function toggleNote(notes: Notes, letter: string, value: number): Notes {
  const before = notes[letter] ?? [];
  return { ...notes, [letter]: before.includes(value) ? before.filter((v) => v !== value) : [...before, value].sort((a, b) => a - b) };
}

// The saved copy holds one day's notes, so a new day's take its place and none pile up.
const KEY = "plor.letter-values.notes";
export const savedNotes = (date: string, notes: Notes): string => JSON.stringify({ date, notes });

const isNotes = (notes: unknown): notes is Notes =>
  typeof notes === "object" && notes !== null && Object.entries(notes).every(([letter, marks]) => letter.length === 1 && ALPHABET.includes(letter) && Array.isArray(marks) && marks.every((v) => VALUES.includes(v)));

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

// What a letter is worth as far as the player can tell, and where that is from, as each is drawn its own way (28e): given, their
// only note, or, once the run is won, what the win told.
export type LetterValue = { value: number; from: "given" | "note" | "win" };
export function letterValue(letter: string, run: { given: Record<string, number> | null; values: Record<string, number> | null }, notes: Notes): LetterValue | null {
  const given = run.given?.[letter];
  if (given !== undefined) return { value: given, from: "given" };
  const told = run.values?.[letter];
  if (told !== undefined) return { value: told, from: "win" };
  const marks = notes[letter] ?? [];
  return marks.length === 1 ? { value: marks[0], from: "note" } : null;
}

// "18", "18+" while some of its letters aren't known, or nothing while none is.
export function runningTotal(word: string, value: (letter: string) => number | null): string {
  const known = [...word].map(value).filter((v) => v !== null);
  return known.length === 0 ? "" : `${known.reduce((sum, v) => sum + v, 0)}${known.length < word.length ? "+" : ""}`;
}

// The guesses as the list shows them, each with its number: as they were made, or the shortest first (28e). The sort
// keeps the order made within a length (ECMAScript's sort is stable: https://tc39.es/ecma262/#sec-array.prototype.sort).
export type GuessOrder = "order" | "length";
export function listed(guesses: readonly { word: string; total: number }[], by: GuessOrder) {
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

// The board's tilt in degrees, the guess's side down when it is the heavier.
const DEGREES_A_POINT = 0.7; // docs/research/mocks/m28/balance.html, angle
const MOST_DEGREES = 8; // docs/research/mocks/m28/balance.html, angle
export const boardAngle = (total: number, target: number): number => Math.max(-MOST_DEGREES, Math.min(MOST_DEGREES, (total - target) * DEGREES_A_POINT));
