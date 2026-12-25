// A Planted match's small decisions on the page, kept apart from the screens so they can be tested
// (docs/milestones/M36-36b-match.md, "How it runs"): what a player has typed and chosen in a step, the move the page
// sends when the clock ends, when a review's beats land, and the scores as far as the review has shown them.
import { PLANTED_REVIEW_MS } from "@/config/tunables";
import { beatMs, customProblem, problem, type Beat, type Mark } from "@/live/planted/rules";
import type { Move, PlantedView } from "@/live/planted/state";

// give: which of the three words is picked for the next player, or the typed one. chosen: which of a player's own words
// go in their sentence. marks: a reader's marks on the clipping, by writer.
export type Draft = { give: number | "typed" | null; typed: string; chosen: number[]; text: string; marks: Record<string, Mark> };
// A step starts from nothing, but for the marks the server holds already: a page loaded again keeps them.
export const emptyDraft = (match: PlantedView): Draft => ({ give: null, typed: "", chosen: [], text: "", marks: match.mine?.marks ?? {} });

// A choice of up to `max` things: a second tap takes one back, and one more than fit pushes the oldest out
// (docs/research/mocks/36a/index.html, "choose" and "tap").
export function toggled(list: number[], i: number, max: number): number[] {
  if (list.includes(i)) return list.filter((x) => x !== i);
  return [...list, i].slice(-max);
}

// A tap on a word of a writer's sentence, and a call on the whole of it: either replaces the other.
export function tapped(marks: Record<string, Mark>, writer: number, i: number, max: number): Record<string, Mark> {
  const { [writer]: was, ...rest } = marks;
  const taps = toggled(was?.type === "tap" ? was.taps : [], i, max);
  return taps.length ? { ...rest, [writer]: { type: "tap", taps } } : rest;
}
export function called(marks: Record<string, Mark>, writer: number, type: "nonsense" | "clean"): Record<string, Mark> {
  const { [writer]: was, ...rest } = marks;
  return was?.type === type ? rest : { ...rest, [writer]: { type } };
}
// The sentences a reader calls nonsense: everyone sees those as they are made, so a change in them is sent at once.
export const nonsenseOf = (marks: Record<string, Mark>): string =>
  Object.keys(marks)
    .filter((writer) => marks[writer].type === "nonsense")
    .sort()
    .join();

type Writing = NonNullable<NonNullable<PlantedView["mine"]>["write"]>;
// The code words a sentence must hold: none for the clean player, the one a rival gave, or the ones chosen.
export const codesOf = (write: Writing, chosen: number[]): string[] => (write.need ? chosen.map((i) => write.offer[i].w) : write.offer.map((o) => o.w));

// Why the sentence can't be pasted in yet, "" for nothing typed, or null when it can.
export function writeProblem(match: PlantedView, write: Writing, draft: Draft): string | null {
  if (draft.chosen.length < write.need) return write.need > 1 ? "Pick two words first." : "Pick a word first.";
  if (!draft.text.trim()) return "";
  return problem(draft.text, codesOf(write, draft.chosen), match.round);
}

// The move a draft makes now, or null when it makes none: there is nothing to give, the sentence breaks a rule, or the
// player has made the step's move already. A guess is always one: an unmarked sentence counts as fooled.
export function moveOf(match: PlantedView, me: number, draft: Draft): Move | null {
  const { mine } = match;
  if (!mine) return null;
  if (match.phase === "give") {
    if (!mine.give || mine.give.gave || draft.give === null) return null;
    if (draft.give !== "typed") return { do: "give", which: draft.give };
    return customProblem(draft.typed.trim()) ? null : { do: "give", word: draft.typed.trim() };
  }
  if (match.phase === "write") {
    if (!mine.write || mine.write.written !== null || writeProblem(match, mine.write, draft) !== null) return null;
    return { do: "write", words: mine.write.need ? draft.chosen : [], text: draft.text.trim() };
  }
  if (match.phase === "guess") return match.guess!.readers.includes(me) && !mine.locked ? { do: "guess", marks: draft.marks, lock: true } : null;
  return null;
}

// When each beat of a review lands, in milliseconds from the step's start (src/live/planted/rules.ts, reviewMs: the
// step runs until the last one has been held).
export function beatTimes(beats: Beat[]): number[] {
  let at: number = PLANTED_REVIEW_MS.start;
  return beats.map((_, n) => {
    const time = at;
    at += beatMs(beats, n);
    return time;
  });
}

// The scores as the page shows them. The server's hold a sentence's points from the start of its review
// (src/live/planted/match.ts, toSentence); until the review's tally is shown the page leaves them out.
export function shownScores(match: PlantedView, tallied: boolean): Record<string, number> {
  const scores = Object.fromEntries(match.players.map((p) => [p.id, p.score]));
  const { review } = match;
  if (!review || tallied) return scores;
  scores[review.writer] -= review.got;
  for (const [reader, from] of Object.entries(review.from)) scores[reader] -= from.reader;
  for (const [id, bonus] of Object.entries(review.rival ?? {})) scores[id] -= bonus;
  return scores;
}
