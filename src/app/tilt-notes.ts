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

// What a letter is worth as far as the player can tell: given, or their only note; once the run is won, what it is.
export function knownValue(letter: string, run: { given: Record<string, number> | null; values: Record<string, number> | null }, notes: Notes): number | null {
  const marks = notes[letter] ?? [];
  return run.values?.[letter] ?? run.given?.[letter] ?? (marks.length === 1 ? marks[0] : null);
}

// "18", or "18+?" while some of its letters aren't known.
export function runningTotal(word: string, known: (letter: string) => number | null): string {
  const values = [...word].map(known);
  return `${values.reduce<number>((sum, v) => sum + (v ?? 0), 0)}${values.includes(null) ? "+?" : ""}`;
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
