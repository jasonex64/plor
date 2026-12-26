// Tilt's day, format 1, its validator and its draw (docs/milestones/M28-letter-values.md, "A day"; DECISIONS.md, Game 3).
// Every letter has a value, and the day's word is worth its letters added up. A day's values are its whole answer, so no
// day is ever a file in this public repo: an admin draws one on /admin/puzzles and approves it there.
import { createHash } from "node:crypto";
import { LETTER_VALUES_DAY, LETTER_VALUES_DRAW_TRIES } from "../config/tunables.ts";
import { isListedWord } from "../game/misses.ts";
import { LETTER_VALUES } from "../platform/game.ts";
import { checkKeys, isCalendarDate, isObject } from "./puzzle.ts";

export type LetterValuesDay = {
  format: 1;
  game_id: typeof LETTER_VALUES.id;
  date: string;
  clue: string;
  // The most a letter can be worth, for the player's notes.
  top: number;
  values: Record<string, number>;
  given: string[];
};
// works: how many everyday words are worth the same as the day's word, it and its anagrams left out.
export type DrawnDay = { day: LetterValuesDay; works: number };

const ALPHABET = "abcdefghijklmnopqrstuvwxyz";
const VOWELS = "aeiou";
// The given letters besides the vowel come from these, as docs/research/m28/guess-sim.py measured them: a given Q or X
// would help nobody.
const FREQUENT = "etaoinshrdlucmfwyp";

const { maxValue, given: GIVEN, minLetters, maxLetters, differentLetters, everydayFloor } = LETTER_VALUES_DAY;
const isLetter = (v: unknown): v is string => typeof v === "string" && /^[a-z]$/.test(v);
const isValue = (v: unknown) => Number.isInteger(v) && (v as number) >= 1 && (v as number) <= maxValue;
const longEnough = (word: string) => word.length >= minLetters && word.length <= maxLetters;
const variedEnough = (word: string) => new Set(word).size >= differentLetters;

// Every rule the format has, for a day from the admin page: an empty list for a good day.
export function checkLetterValuesDay(data: unknown): string[] {
  if (!isObject(data)) return ["the day must be a JSON object"];
  const out: string[] = [];
  checkKeys(out, "the day", data, ["format", "game_id", "date", "clue", "top", "values", "given"]);
  if (data.format !== 1) out.push('"format" must be 1');
  if (data.game_id !== LETTER_VALUES.id) out.push(`"game_id" must be "${LETTER_VALUES.id}"`);
  if (!isCalendarDate(data.date)) out.push('"date" must be a calendar date YYYY-MM-DD');
  if (data.top !== maxValue) out.push(`"top" must be ${maxValue}`);
  const { clue, values, given } = data;
  if (typeof clue !== "string" || !/^[a-z]+$/.test(clue)) out.push('"clue" must be lower-case letters');
  else {
    if (!longEnough(clue)) out.push(`"${clue}" must be ${minLetters} to ${maxLetters} letters`);
    if (!variedEnough(clue)) out.push(`"${clue}" must have at least ${differentLetters} different letters`);
  }
  if (!isObject(values) || Object.keys(values).sort().join("") !== ALPHABET || !Object.values(values).every((v) => v !== undefined)) {
    out.push('"values" must give every letter a to z a value, and nothing else');
  } else if (!Object.values(values).every(isValue)) out.push(`every value must be a whole number, 1 to ${maxValue}`);
  if (!Array.isArray(given) || !given.every(isLetter) || given.length !== GIVEN || new Set(given).size !== GIVEN) {
    out.push(`"given" must be ${GIVEN} different letters`);
  } else if (!given.some((l) => VOWELS.includes(l))) out.push('"given" must hold a vowel');
  return out;
}

export const wordWorth = (word: string, values: Record<string, number>): number => [...word].reduce((sum, letter) => sum + values[letter], 0);

const lettersOf = (word: string) => [...word].sort().join("");

// One day from a seed: the same seed and words, in the same order, always give the same day. words are the dictionary's
// everyday ones. Null when no try finds a word that enough others match.
export function drawLetterValuesDay(seed: string, date: string, words: string[]): DrawnDay | null {
  const clues = words.filter((w) => longEnough(w) && variedEnough(w) && !isListedWord(w));
  if (clues.length === 0) return null;
  for (let attempt = 0; attempt < LETTER_VALUES_DRAW_TRIES; attempt++) {
    // One of n, by a hash of what is being picked, as src/content/clock-day.ts orders its picks.
    const pick = (what: string, n: number) => createHash("sha256").update(`${seed}:${attempt}:${what}`).digest().readUInt32BE() % n;
    const values = Object.fromEntries([...ALPHABET].map((letter) => [letter, 1 + pick(`value:${letter}`, maxValue)]));
    const clue = clues[pick("clue", clues.length)];
    const given = [VOWELS[pick("vowel", VOWELS.length)]];
    while (given.length < GIVEN) {
      const left = [...FREQUENT].filter((letter) => !given.includes(letter));
      given.push(left[pick(`given:${given.length}`, left.length)]);
    }
    const target = wordWorth(clue, values);
    const works = words.filter((w) => wordWorth(w, values) === target && lettersOf(w) !== lettersOf(clue)).length;
    if (works >= everydayFloor) return { day: { format: 1, game_id: LETTER_VALUES.id, date, clue, top: maxValue, values, given: given.sort() }, works };
  }
  return null;
}
