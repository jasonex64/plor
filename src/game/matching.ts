// Typed answers (DECISIONS.md: Answer model; docs/milestones/M13-13a-the-base.md, "13a-2 and 13a-3").
// The player types free text and the server alone turns it into a thing of the question's category, as the answer
// database stood when the day was approved (private.resolve_answer). The only runtime rule is the deterministic
// one-typo auto-correct (human, 2026-10-21; M04 "Rules to build", rule 2).
import { normalize, tierOf, type ClockPuzzle, type Level, type Tier } from "../content/puzzle.ts";
import { TYPO_MAX_EDITS, TYPO_MIN_LETTERS } from "../config/tunables.ts";
import type { Db } from "../lib/db.ts";

// A member some typed text can name: the alias it bears and its ancestors.
export type Candidate = { alias: string; thing_id: string; ancestors: string[] };
export type Resolved = { thingId: string };

// The characters a typo edit may insert or substitute: plain letters, digits and space, plus whatever the player
// typed. A normalized alias can hold others ("ø", "&"), which a typo reaches only if the player typed them
// (ROADMAP Next revision, 13a-2 review).
const ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789 ";

// Every text one edit from `text`: a letter missing, extra or wrong, or two neighbours swapped (optimal string
// alignment, as the typo rule always counted), normalized as aliases are.
export function oneEditAway(text: string): string[] {
  const letters = [...new Set([...ALPHABET, ...text])];
  const out = new Set<string>();
  for (let i = 0; i <= text.length; i++) {
    for (const c of letters) out.add(text.slice(0, i) + c + text.slice(i));
    if (i === text.length) continue;
    out.add(text.slice(0, i) + text.slice(i + 1));
    for (const c of letters) out.add(text.slice(0, i) + c + text.slice(i + 1));
    if (i + 1 < text.length) out.add(text.slice(0, i) + text[i + 1] + text[i] + text.slice(i + 2));
  }
  out.delete(text);
  return [...new Set([...out].map(normalize))].filter((t) => t && t !== text);
}

// Every text within TYPO_MAX_EDITS edits of `text`.
function withinTypo(text: string): string[] {
  let frontier = [text];
  const all = new Set<string>();
  for (let edit = 0; edit < TYPO_MAX_EDITS; edit++) {
    frontier = frontier.flatMap(oneEditAway).filter((t) => !all.has(t));
    for (const t of frontier) all.add(t);
  }
  all.delete(text);
  return [...all];
}

const RANK: Record<Tier, number> = { common: 0, uncommon: 1, rare: 2 };

// The one answer some candidates of the same alias are: a name on one line of the tree is its highest member, which
// covers the rest; then the drafting session's level, then the smallest ID, so counts always agree.
export function pickAnswer(candidates: Candidate[], levels: Record<string, Level>): Resolved | null {
  if (candidates.length === 0) return null;
  const ids = new Set(candidates.map((c) => c.thing_id));
  const tops = candidates.filter((c) => !c.ancestors.some((a) => a !== c.thing_id && ids.has(a)));
  const [best] = tops.sort(
    (a, b) => RANK[tierOf(levels, a.thing_id)] - RANK[tierOf(levels, b.thing_id)] || a.thing_id.localeCompare(b.thing_id),
  );
  return { thingId: best.thing_id };
}

// How many separate answers some candidates are: names of one thing are one answer, and so is one name several things
// share (pickAnswer makes it one), so candidates linked by a thing or a name count once.
export function answersAmong(candidates: Candidate[]): number {
  const parent = new Map<string, string>();
  const find = (x: string): string => {
    const p = parent.get(x) ?? x;
    if (p === x) return x;
    const root = find(p);
    parent.set(x, root);
    return root;
  };
  for (const c of candidates) parent.set(find(`thing:${c.thing_id}`), find(`alias:${c.alias}`));
  return new Set(candidates.map((c) => find(`thing:${c.thing_id}`))).size;
}

// Where a question's members are looked up for some texts: a published day's, through private.resolve_answer.
export type Lookup = (index: number, texts: string[]) => Promise<Candidate[]>;

const COLUMNS = "alias, thing_id::text, ancestors::text[]";

export function dayLookup(db: Db, puzzle: Pick<ClockPuzzle, "game_id" | "date">): Lookup {
  return async (index, texts) =>
    (await db.query<Candidate>(`select ${COLUMNS} from private.resolve_answer($1, $2::date, $3, $4)`, [puzzle.game_id, puzzle.date, index, texts])).rows;
}

// What typed text is to a question's answers: an answer by one of its names, or by a typo of the name `alias`; as close to
// several answers (`tied`, every name that close), which the game refuses; or none.
export type Judged = { how: "exact" | "typo"; thingId: string; alias: string } | { how: "tied"; tied: Candidate[] } | { how: "none" };

// An exact name or alias wins before any typo, so "moose" is never read as a typo of "mouse". A typo counts only for text of 4+
// letters (spaces and digits aren't letters: M02 2f B4; ROADMAP Next revision, M13), and only when exactly one answer is that close
// (answersAmong): when two are, the server would be guessing which one the player meant.
export async function judgeTyped(lookup: (texts: string[]) => Promise<Candidate[]>, levels: Record<string, Level>, typed: string): Promise<Judged> {
  const query = normalize(typed);
  if (!query) return { how: "none" };
  const named = (how: "exact" | "typo", candidates: Candidate[]): Judged => {
    const { thingId } = pickAnswer(candidates, levels)!;
    return { how, thingId, alias: candidates.find((c) => c.thing_id === thingId)!.alias };
  };
  const exact = await lookup([query]);
  if (exact.length) return named("exact", exact);
  if (query.replace(/[^\p{L}]/gu, "").length < TYPO_MIN_LETTERS) return { how: "none" };
  const close = await lookup(withinTypo(query));
  if (close.length === 0) return { how: "none" };
  return answersAmong(close) === 1 ? named("typo", close) : { how: "tied", tied: close };
}

// The answer the typed text names, or null when it names none ("not in our list, try again").
export async function resolveTyped(
  lookup: Lookup,
  puzzle: { questions: { levels: Record<string, Level> }[] },
  index: number,
  typed: string,
): Promise<Resolved | null> {
  const judged = await judgeTyped((texts) => lookup(index, texts), puzzle.questions[index].levels, typed);
  return "thingId" in judged ? { thingId: judged.thingId } : null;
}
