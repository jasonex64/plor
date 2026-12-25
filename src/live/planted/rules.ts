// Planted's rules (docs/milestones/M36-planted-live-game.md, The match and Scoring), with no match, page or database in
// them: who is grouped with whom, what counts as a code word, what is wrong with a sentence, and what a clipping pays.
// Ported from the mock's rules (docs/research/mocks/36a/rules.js), whose tests came with it. No server imports, so the
// page checks a sentence with the same code as the server.
import {
  PLANTED_CUSTOM_LETTERS,
  PLANTED_ENDINGS,
  PLANTED_MAX_CHARS,
  PLANTED_MIN_PLAYERS,
  PLANTED_MIN_WORDS,
  PLANTED_PAY,
  PLANTED_REVIEW_MS,
} from "@/config/tunables";

export type Round = 0 | 1 | 2;
// A code word and what it pays per reader fooled. typed: a rival typed it.
export type Word = { w: string; v: number; typed?: true };
export type Play = { text: string; clean: boolean; codes: Word[] };
// What a reader does with a sentence: taps one of its words (two in the double plant) by their place among its words,
// calls it nonsense, or calls it clean.
export type Mark = { type: "tap"; taps: number[] } | { type: "nonsense" } | { type: "clean" };
export type Result = "called nonsense" | "thrown out" | "called clean" | "baited" | "no guess" | "caught" | "caught one" | "fooled";
// A sentence scored: what each reader did and got, and what the writer got from them.
export type Scored = {
  thrown: boolean;
  fooled: number;
  readers: number;
  got: number;
  from: Record<string, { result: Result; writer: number; reader: number }>;
};

// Pairs, in the order given; with an odd count the last group is three.
export function groupsOf(order: number[]): number[][] {
  if (order.length < PLANTED_MIN_PLAYERS) throw new Error("Planted needs 4 players or more");
  const groups: number[][] = [];
  for (let i = 0; i + 1 < order.length - (order.length % 2); i += 2) groups.push([order[i], order[i + 1]]);
  if (order.length % 2) groups[groups.length - 1].push(order[order.length - 1]);
  return groups;
}

// In the hand-picked round each player is given their word by the one before them in their group.
export function giverOf(group: number[], player: number): number {
  return group[(group.indexOf(player) + group.length - 1) % group.length];
}
export function takerOf(group: number[], player: number): number {
  return group[(group.indexOf(player) + 1) % group.length];
}

export type Piece = { t: string; word: boolean };
// A sentence as pieces: words that can be tapped, and what lies between them.
export function pieces(text: string): Piece[] {
  const out: Piece[] = [];
  let at = 0;
  for (const m of text.matchAll(/[A-Za-z']+/g)) {
    if (m.index > at) out.push({ t: text.slice(at, m.index), word: false });
    out.push({ t: m[0], word: true });
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push({ t: text.slice(at), word: false });
  return out;
}
export const wordsOf = (text: string): string[] => pieces(text).flatMap((x) => (x.word ? [x.t.toLowerCase()] : []));

// Whether a word of a sentence counts as the code word: the word itself, or with one ending added, with the usual spelling
// changes (bake, baking; run, running; carry, carried; happy, happily). No irregular forms (eat, ate), nothing in front.
export function matches(code: string, word: string): boolean {
  const c = code.toLowerCase();
  const w = word.toLowerCase();
  if (w === c) return true;
  const stems = [c, c + c[c.length - 1]];
  if (c.endsWith("e")) stems.push(c.slice(0, -1));
  if (c.endsWith("y")) stems.push(c.slice(0, -1) + "i");
  return PLANTED_ENDINGS.some((e) => stems.some((stem) => w === stem + e));
}
const holds = (words: string[], code: string) => words.some((w) => matches(code, w));

// What is wrong with a sentence, in words for its writer, or null.
export function problem(text: string, codes: string[], round: Round): string | null {
  const max = PLANTED_MAX_CHARS[round];
  const words = wordsOf(text);
  if ([...text.trim()].length > max) return `Too long: ${max} characters at most.`;
  if (words.length < PLANTED_MIN_WORDS) return `Write a whole sentence: ${PLANTED_MIN_WORDS} words or more.`;
  for (const code of codes) if (!holds(words, code)) return `Your sentence needs the word ${code}. An ending like -s, -ed, -ing or -ly is fine.`;
  return null;
}

// What is wrong with a word typed for a rival, or null. (The route also runs it through the bad-word list.)
export function customProblem(word: string): string | null {
  const [min, max] = PLANTED_CUSTOM_LETTERS;
  if (!/^[A-Za-z]+$/.test(word)) return "One word, letters only.";
  if (word.length < min || word.length > max) return `Between ${min} and ${max} letters.`;
  return null;
}

// The sentence the server writes for a player with none when the time runs out (M36, Assumptions).
export function fallback(codes: string[]): string {
  if (codes.length === 0) return "Nobody mentioned anything at all.";
  return `Nobody mentioned the ${codes.join(" or the ")} at all.`;
}

// One sentence against its readers' marks. marks[reader] is what that reader did, or nothing: out of time.
export function scoreSentence(play: Play, readers: number[], marks: Record<string, Mark | undefined>): Scored {
  const words = wordsOf(play.text);
  const calls = readers.filter((q) => marks[q]?.type === "nonsense").length;
  const scored: Scored = { thrown: calls * 2 > readers.length, fooled: 0, readers: readers.length, got: 0, from: {} };
  for (const q of readers) {
    const mark = marks[q];
    const taps = mark?.type === "tap" ? mark.taps.map((i) => words[i]) : [];
    let result: Result;
    let writer = 0;
    let reader = 0;
    if (scored.thrown) {
      result = mark?.type === "nonsense" ? "called nonsense" : "thrown out";
      if (mark?.type === "nonsense") reader = PLANTED_PAY.nonsenseCall;
    } else if (play.clean) {
      if (mark?.type === "clean") {
        result = "called clean";
        reader = PLANTED_PAY.cleanCall;
      } else if (taps.length) {
        result = "baited";
        writer = PLANTED_PAY.clean;
        scored.fooled++;
      } else result = "no guess";
    } else {
      const hits = play.codes.filter((c) => holds(taps, c.w)).length;
      if (hits) {
        result = hits === play.codes.length ? "caught" : "caught one";
        reader = hits * PLANTED_PAY.catch + (hits === 2 ? PLANTED_PAY.both : 0);
      } else {
        result = "fooled";
        scored.fooled++;
        const sum = play.codes.reduce((s, c) => s + c.v, 0);
        writer = play.codes.length === 2 ? sum * PLANTED_PAY.doubleTimes : sum;
      }
    }
    scored.from[q] = { result, writer, reader };
    scored.got += writer;
  }
  return scored;
}

// The rival bonus of a group: whoever fooled the biggest share of readers; tied, less each; nobody fooled, none.
export function rivalBonus(group: number[], scored: Record<string, Scored>): Record<string, number> {
  const top = Math.max(...group.map((p) => scored[p].fooled));
  const best = top > 0 ? group.filter((p) => scored[p].fooled === top) : [];
  return Object.fromEntries(best.map((p) => [p, best.length === 1 ? PLANTED_PAY.rival : PLANTED_PAY.rivalTied]));
}

// Whoever has the most kudos is the best writer: all of them if tied, nobody at zero.
export function bestWriters(kudos: { id: number; kudos: number }[]): number[] {
  const top = Math.max(0, ...kudos.map((k) => k.kudos));
  return top ? kudos.filter((k) => k.kudos === top).map((k) => k.id) : [];
}

// A review's beats, in the order the page plays them (docs/research/mocks/36a/index.html, beatsFor): wrong words first,
// each lit, its faces landing one by one, then struck; calls that changed nothing; the planted words last; or the one
// stamp of a thrown-out or a clean sentence. The server's clock for the step is their sum (reviewMs).
export type Beat =
  | { k: "word"; i: number }
  | { k: "face"; i: number; reader: number }
  | { k: "verdict"; i: number; right: boolean }
  | { k: "call"; what: "nonsense" | "clean"; readers: number[] }
  | { k: "thrown"; readers: number[] }
  | { k: "clean"; readers: number[] }
  | { k: "tally" };

export function beatsOf(play: Play, scored: Scored, marks: Record<string, Mark | undefined>): Beat[] {
  const words = wordsOf(play.text);
  const readers = Object.keys(scored.from).map(Number);
  const at: Record<number, number[]> = {};
  for (const q of readers) {
    const mark = marks[q];
    if (mark?.type === "tap") for (const i of mark.taps) (at[i] ??= []).push(q);
  }
  const isCode = (i: number) => play.codes.some((c) => matches(c.w, words[i]));
  const callers = (what: "nonsense" | "clean") => readers.filter((q) => marks[q]?.type === what);
  const beats: Beat[] = [];
  const word = (i: number, verdict: boolean | null) => {
    beats.push({ k: "word", i });
    for (const reader of at[i] ?? []) beats.push({ k: "face", i, reader });
    if (verdict !== null) beats.push({ k: "verdict", i, right: verdict });
  };
  const tapped = Object.keys(at)
    .map(Number)
    .sort((a, b) => a - b);
  const open = !scored.thrown && !play.clean;
  for (const i of tapped) if (!isCode(i)) word(i, open ? false : null);
  if (scored.thrown) beats.push({ k: "thrown", readers: callers("nonsense") });
  else {
    if (callers("nonsense").length) beats.push({ k: "call", what: "nonsense", readers: callers("nonsense") });
    if (play.clean) beats.push({ k: "clean", readers: callers("clean") });
    else {
      if (callers("clean").length) beats.push({ k: "call", what: "clean", readers: callers("clean") });
      words.forEach((_, i) => {
        if (isCode(i)) word(i, true);
      });
    }
  }
  beats.push({ k: "tally" });
  return beats;
}

// How long a beat is held before the next. A face is held longer when the next beat isn't another face.
export function beatMs(beats: Beat[], n: number): number {
  const beat = beats[n];
  if (beat.k === "face") return beats[n + 1]?.k === "face" ? PLANTED_REVIEW_MS.face : PLANTED_REVIEW_MS.lastFace;
  return PLANTED_REVIEW_MS[beat.k];
}
export const reviewMs = (beats: Beat[]): number => beats.reduce<number>((sum, _, n) => sum + beatMs(beats, n), PLANTED_REVIEW_MS.start);
