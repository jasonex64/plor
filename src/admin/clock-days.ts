// The admin's side of a day on a clock (docs/milestones/M23-23e-drafting-and-approving.md, 23e-1): the day built from the
// researched lists for the picks the approval page holds, shown as the page shows it, and approved. Everything the page shows of a
// list comes from here, built by one function (src/content/clock-day.ts); the page never works from a list it
// holds itself. The routes check the admin first; private.build_puzzle checks again.
import { approvedDays, buildChecked, pickLists, rankLists, whenText, type ClockPick, type ClockSource, type UseDay } from "@/content/clock-day";
import { CATEGORY_KEY, isCalendarDate, isObject, type ClockDraft } from "@/content/puzzle";
import { QUESTIONS_PER_CLOCK_DAY } from "@/config/tunables";
import { shownName, thingNames } from "@/game/payload";
import type { Db } from "@/lib/db";
import { AppError } from "@/lib/http";
import { STATUS } from "@/lib/status";
import { promptsOf, readLists, readReview } from "./lists";

// A question as the page shows it: its wording, its list's answers by tier (rare is the rest of the list's count) and the six rare
// examples, named.
export type ClockQuestionView = { category: string; prompt: string; common: number; uncommon: number; rare: number; examples: string[] };
// Every list, longest unused first, for the swap menu: its wording and when it last appeared (answer 55).
export type ClockMenuItem = { category: string; prompt: string; when: string };
// A day as built for some picks: the picks themselves, so the page can send them back with a change, and the lists of its questions and
// menu that no admin has looked through (docs/milestones/M40-draft-days-on-the-site.md, answer 2: they may be asked, and say so).
export type ClockDayView = { date: string; picks: ClockPick[]; questions: ClockQuestionView[]; menu: ClockMenuItem[]; unseen: string[] };

// What a day is built from, the days already asked and the lists not looked through, read once for a request.
export type ClockContext = { source: ClockSource; used: UseDay[]; unseen: Set<string> };

// held: the days the page has drafted and not approved, which stand in for the approved ones of their dates. A list whose answers
// this database doesn't have is left out: its file reaches the site before they are loaded (scripts/base.ts).
export async function clockContext(db: Db, adminId: string, held: HeldDay[]): Promise<ClockContext> {
  const review = await readReview(db, adminId);
  const { rows } = await db.query<{ loaded: string[] }>("select private.loaded_lists() as loaded");
  const lists = readLists().filter((l) => rows[0].loaded.includes(l.category));
  const seen = new Set(review.seen.map((s) => s.category));
  const drafts = held.map((h): UseDay => ({ date: h.date, questions: h.used.map((category) => ({ category })) }));
  return {
    source: { lists, edits: review.edits, prompts: promptsOf() },
    used: [...(await approvedDays(db)).filter((d) => !held.some((h) => h.date === d.date)), ...drafts],
    unseen: new Set(lists.filter((l) => l.borderline_seen === null && !seen.has(l.category)).map((l) => l.category)),
  };
}

// A day the page holds and nobody has approved: what it uses (Offbeat's lists, or Fragments' sets of letters), so that the days
// drafted around it use others.
export type HeldDay = { date: string; used: string[] };

export function readHeld(v: unknown): HeldDay[] {
  const good = (h: unknown): h is HeldDay => isObject(h) && isCalendarDate(h.date) && Array.isArray(h.used) && h.used.every((u) => typeof u === "string");
  if (!Array.isArray(v) || !v.every(good)) throw new AppError("bad_request", STATUS.badRequest, "held");
  return v;
}

function questionView(q: { prompt: string; category: string; levels: Record<string, string>; size: number }, examples: string[]): ClockQuestionView {
  const tiers = Object.values(q.levels);
  const common = tiers.filter((t) => t === "common").length;
  const uncommon = tiers.length - common;
  return { category: q.category, prompt: q.prompt, common, uncommon, rare: q.size - common - uncommon, examples };
}

function menuOf(date: string, source: ClockSource, used: UseDay[]): ClockMenuItem[] {
  return rankLists(date, source.lists.map((l) => l.category), used).map((r) => ({ category: r.category, prompt: source.prompts.get(r.category) ?? r.category, when: whenText(date, r.last) }));
}

function viewOf(date: string, picks: ClockPick[], { source, used, unseen }: ClockContext): ClockDayView | { problems: string[] } {
  const result = buildChecked(date, picks, source);
  if ("problems" in result) return result;
  const { day, examples } = result.built;
  return { date, picks, questions: day.questions.map((q, i) => questionView(q, examples[i].map(shownName))), menu: menuOf(date, source, used), unseen: [...unseen] };
}

// The day to show for these picks (the page's change), or its problems.
export const previewDay = viewOf;

// A fresh day (Redraft): the lists longest unused, leaving out the ones the page has shown so far, so each Redraft is
// another three. Refused when fewer than three lists are left.
export function redraftDay(date: string, skip: string[], context: ClockContext): ClockDayView | { problems: string[] } {
  const lists = pickLists(date, context.source.lists.map((l) => l.category), context.used, skip);
  if (lists.length < QUESTIONS_PER_CLOCK_DAY) throw new AppError("no_lists_left", STATUS.conflict);
  return viewOf(date, lists.map((l) => ({ category: l.category, reroll: 0 })), context);
}

// A day for each date, oldest first, each picked with the ones before it counted as used.
export function draftClockDays(dates: string[], context: ClockContext): ClockDayView[] {
  let used = context.used;
  return [...dates].sort().map((date) => {
    const view = redraftDay(date, [], { ...context, used });
    // Lists CI validated that no longer build a day (struck below six rare answers) are for the admin to hear about, by name.
    if ("problems" in view) throw new Error(`${date} doesn't build: ${view.problems.join("; ")}`);
    used = [...used.filter((d) => d.date !== date), { date, questions: view.picks }];
    return view;
  });
}

// An approved day on a clock as the page shows it: the counts its levels and size give, and the names of the six it holds.
export async function liveSide(db: Db, day: ClockDraft): Promise<ClockQuestionView[]> {
  const names = await thingNames(db, day.questions.flatMap((q) => q.rare));
  return day.questions.map((q) => questionView(q, q.rare.map((id) => names.get(id) ?? id)));
}

// The request's picks are user input: three objects with a category key, an optional wording and a count of re-rolls.
export function readPicks(v: unknown): ClockPick[] {
  if (!Array.isArray(v) || v.length !== QUESTIONS_PER_CLOCK_DAY) throw new AppError("bad_request", STATUS.badRequest, "questions");
  return v.map((p) => {
    if (typeof p !== "object" || p === null || Array.isArray(p)) throw new AppError("bad_request", STATUS.badRequest, "questions");
    const { category, wording, reroll } = p as Record<string, unknown>;
    if (typeof category !== "string" || !CATEGORY_KEY.test(category)) throw new AppError("bad_request", STATUS.badRequest, "category");
    if (wording !== undefined && typeof wording !== "string") throw new AppError("bad_request", STATUS.badRequest, "wording");
    if (!Number.isSafeInteger(reroll) || (reroll as number) < 0) throw new AppError("bad_request", STATUS.badRequest, "reroll");
    return { category, ...(wording === undefined ? {} : { wording: wording.trim() }), reroll: reroll as number };
  });
}
