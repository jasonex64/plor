// The match page's small decisions, kept apart from the screens so they can be tested (docs/milestones/M33-33c-match.md,
// 33c-2): where a step's clock stands, which beat of a reveal a page is at, what a score shows before its points land,
// and what a half-made step sends when its clock ends. The beats are the fourth mock's
// (docs/research/mocks/33a/favorites-scribble.html, revealTrick and stackPhase), laid over the lengths the server gives a
// reveal (src/config/tunables.ts, FAVORITES_TRICK_REVEAL_MS and FAVORITES_STACK_REVEAL_MS).
import {
  FAVORITES_LISTS,
  FAVORITES_STACK_MIN,
  FAVORITES_STACK_REVEAL_MS,
  FAVORITES_STEP_MS,
  FAVORITES_SWAP_MAX,
  FAVORITES_TEXT_MAX_LENGTH,
  FAVORITES_TIMER,
  FAVORITES_TRICK_REVEAL_MS,
} from "@/config/tunables";
import { HATED, roundPlan, stackFall, type Rank } from "@/live/favorites/rules";
import type { MatchView, Move, Phase, Shown } from "@/live/favorites/state";

// ---------- the clock ----------

// Milliseconds left on a step's clock: what the server said was left when its reply arrived, less the time since.
export const leftAt = (left: number, arrived: number, now: number): number => Math.max(0, left - (now - arrived));

// The steps a player acts in, whose clock is shown and counts down; the others are watched.
const ACTED = ["write", "pick", "answer", "trick", "objective", "swap", "stack"] as const;
type Acted = (typeof ACTED)[number];
export const isActed = (phase: Phase): phase is Acted => (ACTED as readonly Phase[]).includes(phase);

// How long an acted step's shown clock runs in all, for the bar that shortens.
export const clockTotal = (phase: Acted, timer: MatchView["settings"]["timer"]): number => Math.round(FAVORITES_STEP_MS[phase] * FAVORITES_TIMER[timer]);

// The clock's number: seconds, or minutes and seconds for a step of a minute or more
// (docs/research/mocks/33a/favorites-scribble.html, startTimer).
export function clockText(left: number, total: number): string {
  const s = Math.ceil(left / 1000);
  return total >= 60_000 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : String(s);
}

// ---------- a reveal's beats ----------

// How far into a watched step a page is: its whole length, less what is left.
export const elapsedOf = (total: number, left: number | null): number => Math.max(0, total - (left ?? 0));

// When each beat of a trick's reveal starts, in milliseconds from its start, for n plays
// (docs/research/mocks/33a/favorites-scribble.html, revealTrick): "All in"; the rule and the cards across the whole middle;
// each play's rank in the order laid; the call; the winners' points leave their cards and land on their seats; a wrong
// Double's ticket, and its points land; the rest is to read, or until everyone presses Next.
export function trickBeats(n: number) {
  const { before, card, after } = FAVORITES_TRICK_REVEAL_MS;
  const rule = 600;
  const turned = before + n * card;
  const call = turned + 800;
  const pay = call + 1300;
  const paid = pay + 1200;
  const fine = paid + 900;
  const fined = fine + 1200;
  return { rule, ranks: Array.from({ length: n }, (_, i) => before + i * card), call, pay, paid, fine, fined, total: turned + after };
}

export type TrickStage = {
  // The rule is up and the cards have the whole middle.
  ruled: boolean;
  // How many plays' ranks have turned, in the order laid.
  turned: number;
  called: boolean;
  // The winners' points are on their way; then on their seats.
  paying: boolean;
  paid: boolean;
  // The same for a wrong Double, when there is one.
  fining: boolean;
  fined: boolean;
};

export function trickStage(elapsed: number, n: number, fines: boolean): TrickStage {
  const at = trickBeats(n);
  return {
    ruled: elapsed >= at.rule,
    turned: at.ranks.filter((t) => elapsed >= t).length,
    called: elapsed >= at.call,
    paying: elapsed >= at.pay && elapsed < at.paid,
    paid: elapsed >= at.paid,
    fining: fines && elapsed >= at.fine && elapsed < at.fined,
    fined: fines && elapsed >= at.fined,
  };
}

// Every moment a trick's reveal changes, for the page to wake at.
export function trickMarks(n: number, fines: boolean): number[] {
  const at = trickBeats(n);
  return [at.rule, ...at.ranks, at.call, at.pay, at.paid, ...(fines ? [at.fine, at.fined] : [])];
}

// Where each stack's turning ends: the card that makes it fall, or its last. A card after a fall is never turned and has
// no rank (src/live/favorites/state.ts, Shown).
export function stackEnds(stacks: Pick<Shown, "cards">[]): number[] {
  return stacks.map(({ cards }) => {
    const ranks = cards.flatMap((c) => (c.rank === null ? [] : [c.rank]));
    return stackFall(ranks) ?? cards.length - 1;
  });
}

// When each card of the Stack's reveal turns and when its result shows, in milliseconds from the reveal's start
// (docs/research/mocks/33a/favorites-scribble.html, stackPhase; the same sum as src/live/favorites/rules.ts, stackRevealMs).
export function stackBeats(ends: number[]) {
  const { before, card, more, turn, settle, after } = FAVORITES_STACK_REVEAL_MS;
  const flips: number[] = [];
  const results: number[] = [];
  let t = before;
  for (let k = 0; k <= Math.max(...ends); k++) {
    t += card + k * more;
    flips.push(t);
    t += turn;
    results.push(t);
    if (ends.includes(k)) t += settle;
  }
  return { flips, results, won: t, total: t + after };
}

export type StackStage = {
  // How many cards of each standing stack have turned, and of how many the result (a fall, a stack that stands) shows.
  flipped: number;
  settled: number;
  // Every stack is done: the winner is named.
  won: boolean;
};

export function stackStage(elapsed: number, ends: number[]): StackStage {
  const at = stackBeats(ends);
  return { flipped: at.flips.filter((t) => elapsed >= t).length, settled: at.results.filter((t) => elapsed >= t).length, won: elapsed >= at.won };
}

export function stackMarks(ends: number[]): number[] {
  const at = stackBeats(ends);
  return [...at.flips, ...at.results, at.won];
}

// How long a watched step runs, as the server counts it (src/live/favorites/match.ts, stepMs), or null for a step with a
// player's clock or none.
export function watchedMs(match: Pick<MatchView, "phase" | "players" | "shown">): number | null {
  switch (match.phase) {
    case "deal":
    case "landing":
      return FAVORITES_STEP_MS[match.phase];
    case "reveal":
      return trickBeats(match.players.length).total;
    case "stackReveal":
      return stackBeats(stackEnds(match.shown ?? [])).total;
    default:
      return null;
  }
}

// How many of the marks have passed, and how long until the next one, or null after the last.
export function beatAt(marks: number[], elapsed: number): { passed: number; wait: number | null } {
  const ahead = marks.filter((t) => t > elapsed);
  return { passed: marks.length - ahead.length, wait: ahead.length ? Math.min(...ahead) - elapsed : null };
}

// ---------- scores ----------

// A player's score as the table shows it. The server's score already holds the points of the reveal being shown
// (src/live/favorites/state.ts, Shown), so until they land the page shows it without them.
export const heldScore = (score: number, points: number, landed: boolean): number => (landed ? score : score - points);

// Whether a play's points have landed in a trick's reveal: a win's with the winners', a wrong Double's after them.
export const trickLanded = (points: number, stage: TrickStage): boolean => (points > 0 ? stage.paid : points < 0 ? stage.fined : true);

// Whether a stack's points have landed: once its last card's result shows.
export const stackLanded = (end: number, stage: StackStage): boolean => stage.settled > end;

// Every player's score as shown now, by player ID.
export function shownScores(match: Pick<MatchView, "phase" | "players" | "shown">, elapsed: number): Map<number, number> {
  const scores = new Map(match.players.map((p) => [p.id, p.score]));
  const shown = match.shown ?? [];
  if (match.phase === "reveal") {
    const stage = trickStage(elapsed, shown.length, shown.some((s) => s.points < 0));
    for (const s of shown) scores.set(s.player, heldScore(scores.get(s.player)!, s.points, trickLanded(s.points, stage)));
  } else if (match.phase === "stackReveal") {
    const ends = stackEnds(shown);
    const stage = stackStage(elapsed, ends);
    shown.forEach((s, i) => scores.set(s.player, heldScore(scores.get(s.player)!, s.points, stackLanded(ends[i], stage))));
  }
  return scores;
}

// ---------- what is typed and chosen ----------

// A typed line as the server will keep it: one line, FAVORITES_TEXT_MAX_LENGTH characters at most (src/live/read.ts).
export const cleanText = (typed: string): string =>
  [...typed.normalize("NFC").replace(/\s+/g, " ").trim()].slice(0, FAVORITES_TEXT_MAX_LENGTH).join("").trim();

// What a player has typed and chosen in the step on screen, before any of it is sent.
export type Draft = {
  // FAVORITES_LISTS categories.
  write: string[];
  // FAVORITES_LISTS lists of HATED lines: a top 5 in order, then the one they hate.
  answer: string[][];
  // The cards raised in the hand, by ID, for a play or a swap, and whether Double is called.
  raised: string[];
  double: boolean;
  // The Stack being built, most liked first.
  row: string[];
};

export const emptyDraft = (): Draft => ({
  write: Array<string>(FAVORITES_LISTS).fill(""),
  answer: Array.from({ length: FAVORITES_LISTS }, () => Array<string>(HATED).fill("")),
  raised: [],
  double: false,
  row: [],
});

export const writeMove = (typed: string[]): Move => ({ do: "write", categories: typed.map(cleanText) });
export const answerMove = (lists: string[][]): Move => ({ do: "answer", lists: lists.map((list) => list.map(cleanText)) });

// How many cards a play takes now: two in Pairs.
export const needOf = (match: Pick<MatchView, "round" | "kind">): 1 | 2 => (match.kind ? roundPlan(match.round, match.kind).need : 1);

// What the page sends for a player when a step's shown clock ends: what is typed or chosen so far, or nothing when the
// server should play for them (docs/milestones/M33-33c-match.md, "How it runs", 6). A pick is sent as it is made, so none
// is ever left; a card is laid only if enough are raised and it is this player's turn; a Stack of one card gets a second,
// the next in the hand, and one of none is left to the server.
export function lastMove(match: Pick<MatchView, "phase" | "round" | "kind" | "laying" | "mine">, me: number, draft: Draft): Move | null {
  const { mine } = match;
  if (!mine || mine.moves.length > 0) return null;
  const held = (ids: string[]) => ids.filter((id) => mine.hand.some((c) => c.id === id));
  switch (match.phase) {
    case "write":
      return writeMove(draft.write);
    case "answer":
      return answerMove(draft.answer);
    case "trick": {
      const cards = held(draft.raised);
      if (match.laying?.turn !== me || cards.length !== needOf(match)) return null;
      return { do: "play", cards, double: draft.double && mine.canDouble };
    }
    case "swap":
      return { do: "swap", cards: held(draft.raised).slice(0, FAVORITES_SWAP_MAX) };
    case "stack": {
      const row = held(draft.row);
      if (row.length === 0) return null;
      const spare = mine.hand.map((c) => c.id).filter((id) => !row.includes(id));
      return { do: "stack", cards: [...row, ...spare.slice(0, Math.max(0, FAVORITES_STACK_MIN - row.length))] };
    }
    default:
      return null;
  }
}

// The moves a player has already made in this step, read back for a page that reloads.
export function madeMove<D extends Move["do"]>(mine: MatchView["mine"], does: D): Extract<Move, { do: D }> | undefined {
  return mine?.moves.find((m): m is Extract<Move, { do: D }> => m.do === does);
}

// Which of the three picks is next: the first one not made yet, or FAVORITES_LISTS when all are.
export function nextPick(mine: MatchView["mine"]): number {
  const made = new Set((mine?.moves ?? []).flatMap((m) => (m.do === "pick" ? [m.n] : [])));
  for (let n = 0; n < FAVORITES_LISTS; n++) if (!made.has(n)) return n;
  return FAVORITES_LISTS;
}

// ---------- words ----------

// Names in a line: "Mina", "Mina and Theo", "Mina, Theo and you" (docs/research/mocks/33a/favorites-scribble.html, listNames).
export function listNames(names: string[]): string {
  return names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

// A score or a change as it is written: a real minus sign (docs/research/mocks/33a/favorites-scribble.html, minus).
export const minus = (n: number): string => (n < 0 ? `\u2212${Math.abs(n)}` : String(n));

// The call of a trick, in words: who takes it, for how many points, and one plain reason
// (docs/research/mocks/33a/favorites-scribble.html, verdict).
export function verdict(plays: Shown[], kind: NonNullable<MatchView["kind"]>, me: number, nameOf: (player: number) => string) {
  const wins = plays.filter((p) => p.won);
  const ids = wins.map((p) => p.player);
  const n = wins.length;
  if (!n) return { ids, call: "Nobody takes it", why: kind === "pairs" ? "no two cards matched" : "every rank was matched", more: "", verb: "", pts: "" };
  const ranks = plays.map((p) => p.cards[0].rank as Rank);
  const top = wins[0].cards[0].rank;
  let why = "best rank on the table";
  if (kind === "pairs") why = "two cards of the same rank";
  else if (kind === "middle") why = "closest to 3"; // docs/milestones/M33-favorites-live-game.md, "Rules of the cards"
  else if (kind === "odd") why = "best rank nobody else played";
  else if (kind === "worst") why = top === HATED ? "hated is the lowest of all" : "lowest rank on the table";
  else if (ranks.includes(1) && ranks.includes(HATED)) why = "hated beats a #1";
  if (n === 1 && wins[0].double) why += ", and a right Double pays twice";
  const gains = wins.map((p) => p.points);
  const low = Math.min(...gains);
  const said = listNames(ids.map((id, k) => (id === me ? (k ? "you" : "You") : nameOf(id))));
  const verb = `${kind === "pairs" ? " match" : " tie"},`;
  return {
    ids,
    why,
    verb,
    more: n > 1 ? "everyone tied gets the full points" : "",
    // docs/research/mocks/33a/favorites-scribble.html, verdict: more than three winners are counted, not named.
    call: n === 1 ? `${said}${ids[0] === me ? " take it!" : " takes it!"}` : `${n > 3 ? `${n} players` : said}${verb}`,
    pts: n === 1 ? `+${gains[0]}` : gains.every((g) => g === low) ? `+${low} each` : `+${low}, Double +${low * 2}`,
  };
}

// What the reveal says under the towers, beat by beat (docs/research/mocks/33a/favorites-scribble.html, stackPhase): the
// card being turned, who falls, who stands and for how much, and at the end who wins.
export function stackWords(shown: Shown[], stage: StackStage, scores: Map<number, number>, me: number, nameOf: (id: number) => string): string {
  const named = (ids: number[]) => listNames(ids.map((id, k) => (id === me ? (k ? "you" : "You") : nameOf(id))));
  // docs/research/mocks/33a/favorites-scribble.html, stackPhase: more than three stacks are counted, not named.
  const some = (ids: number[]) => (ids.length > 3 ? `${ids.length} stacks` : named(ids));
  if (stage.won) {
    const top = Math.max(...scores.values());
    const winners = [...scores].filter(([, score]) => score === top).map(([id]) => id);
    return `${named(winners)}${winners.length === 1 && winners[0] !== me ? " wins!" : " win!"}`;
  }
  if (stage.flipped === 0) return "";
  const k = stage.flipped - 1;
  const ends = stackEnds(shown);
  const ended = stage.settled > k ? shown.filter((_, i) => ends[i] === k) : [];
  const fell = ended.filter((s) => !s.won).map((s) => s.player);
  const stood = ended.filter((s) => s.won);
  if (fell.length) return `${some(fell)}${fell.length === 1 && fell[0] !== me ? " falls" : " fall"}`;
  if (stood.length === 1) return `${named([stood[0].player])} +${stood[0].points}`;
  if (stood.length) return `${some(stood.map((s) => s.player))} stand`;
  return `Card ${k + 1}`;
}
