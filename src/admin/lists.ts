// The admin's review of the researched lists (docs/milestones/M23-23b-research-and-review.md, 23b-2): each list as the
// page shows it, and an admin's strike, undo, add, seen mark, tier change or dismissal of a text typed on no list, through private.list_strike,
// list_unstrike, list_add, list_mark_seen, list_set_tier, list_unset_tier, list_dismiss, list_unlisted, list_try and list_edits. The answers and their marks (tier, brand, borderline) live only in content/lists/, which
// the routes read (next.config.ts traces the folder); the database holds what the admin did to them. The routes check the
// admin first; the functions check again.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseError } from "pg";
import { TYPED_ANSWER_MAX_LENGTH } from "@/config/tunables";
import { formsOf, type ListEdit, type Review } from "@/content/list-edits";
import { parseBank, type Bank } from "@/content/bank";
import { listAnswers } from "@/content/clock-day";
import { LISTS_DIR, TIERS, parseList, type ListTier, type ResearchList } from "@/content/list";
import { CATEGORY_KEY, normalize, tierOf } from "@/content/puzzle";
import { judgeTyped, type Candidate } from "@/game/matching";
import { named, thingNames } from "@/game/payload";
import { assertTypedLength } from "@/game/run-shared";
import type { Db } from "@/lib/db";
import { AppError } from "@/lib/http";
import { STATUS } from "@/lib/status";

// seen: the date the list was looked through, from the database or else the file. answers: its answers now, with the
// edits waiting to be written into the file counted in.
export type ListRow = { category: string; prompt: string; answers: number; borderline: number; brand: number; passes: 0 | 1 | 2; seen: string | null };
// struck: an answer struck and not yet gone from the file; undoUntil is when Undo stops working (the next midnight), or
// null once it has passed. added: an answer an admin added that the file doesn't have yet. tierWas: only on an answer an admin
// gave another tier that the file doesn't hold yet (tier is then the new one): the tier the file gives it.
export type AnswerView = { name: string; tier: ListTier; tierWas?: ListTier; brand: boolean; borderline: boolean; added: boolean; struck: { undoUntil: string | null } | null };
// A text typed on the list's clock days that is on no list: as normalized, as most players typed it, and how many players typed it.
export type Unlisted = { text: string; name: string; players: number };
export type ListView = { list: ListRow; answers: AnswerView[]; unlisted: Unlisted[] };

export const ACTIONS = ["strike", "unstrike", "add", "seen", "dismiss", "tier", "untier"] as const;
type Action = (typeof ACTIONS)[number];

// The functions' own admin check (OB007), and an edit that doesn't fit the list (OB012).
function mapError(err: unknown): never {
  if (err instanceof DatabaseError && err.code === "OB007") throw new AppError("admins_only", STATUS.forbidden);
  if (err instanceof DatabaseError && err.code === "OB012") throw new AppError("list_invalid", STATUS.conflict, err.message);
  throw err;
}

// CI validates every list, so one that fails here is a bug: it throws. The path is written out in full,
// so the build traces the files (next.config.ts).
export function readLists(): ResearchList[] {
  const dir = join(process.cwd(), "content", "lists");
  return readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((f) => {
    const { list, errors } = parseList(`${LISTS_DIR}/${f}`, readFileSync(join(dir, f), "utf8"), null);
    if (!list) throw new Error(`content/${LISTS_DIR}/${f} is invalid:\n${errors.join("\n")}`);
    return list;
  });
}

// What the admin has done that no load has folded into the files yet, and the lists seen. A day built from the lists counts the
// edits in (src/content/clock-day.ts). The function checks the admin.
export async function readReview(db: Db, adminId: string): Promise<Review> {
  try {
    return (await db.query<{ review: Review }>("select private.list_edits($1) as review", [adminId])).rows[0].review;
  } catch (err) {
    mapError(err);
  }
}

type Doing = { edits: (ListEdit & { undoUntil: string | null })[]; seen: { category: string; on: string }[] };

// What the admin has done that no load has marked folded. A strike can be undone until the midnight after it was made,
// which the database counts (private.day_of, private.next_reset); a list was seen on its day there too.
async function doing(db: Db, adminId: string): Promise<Doing> {
  try {
    const { edits, seen } = await readReview(db, adminId);
    const { rows: day } = await db.query<{ today: string; ends: string; days: string[] }>(
      `select private.today()::text as today, private.next_reset() as ends,
        array(select private.day_of(t)::text from unnest($1::timestamptz[]) with ordinality as u(t, n) order by n) as days`,
      [[...edits, ...seen].map((e) => e.at)],
    );
    const { today, ends, days } = day[0];
    return {
      edits: edits.map((e, i) => ({ ...e, undoUntil: e.kind === "strike" && days[i] === today ? new Date(ends).toISOString() : null })),
      seen: seen.map((s, i) => ({ category: s.category, on: days[edits.length + i] })),
    };
  } catch (err) {
    mapError(err);
  }
}

// A list's answers with the admin's edits in. A struck answer is the one that bears the struck typed form, and so is one given
// another tier; an add the file already holds is the file's line now.
function answersOf(list: ResearchList, edits: Doing["edits"]): AnswerView[] {
  const struck = edits.filter((e) => e.kind === "strike");
  const retiered = edits.flatMap((e) => (e.kind === "tier" ? [{ form: normalize(e.name), tier: e.tier }] : []));
  const rows = list.answers.map((a): AnswerView => {
    const hit = struck.find((e) => formsOf(a).includes(normalize(e.name)));
    const other = retiered.find((t) => formsOf(a).includes(t.form) && t.tier !== a.tier);
    return {
      name: a.name,
      tier: other?.tier ?? a.tier,
      ...(other ? { tierWas: a.tier } : {}),
      brand: a.brand === true,
      borderline: a.borderline === true,
      added: false,
      struck: hit ? { undoUntil: hit.undoUntil } : null,
    };
  });
  const added = edits
    .filter((e) => e.kind === "add" && !list.answers.some((a) => formsOf(a).includes(normalize(e.name))))
    .map((e): AnswerView => ({ name: e.name, tier: "rare", brand: false, borderline: false, added: true, struck: null }));
  return [...rows, ...added];
}

function rowOf(list: ResearchList, answers: AnswerView[], prompts: Map<string, string>, seen: Doing["seen"]): ListRow {
  const standing = answers.filter((a) => !a.struck);
  const done = seen.find((s) => s.category === list.category)?.on ?? list.borderline_seen;
  return {
    category: list.category,
    prompt: prompts.get(list.category) ?? list.category.replaceAll("_", " "),
    answers: standing.length,
    borderline: standing.filter((a) => a.borderline).length,
    brand: standing.filter((a) => a.brand).length,
    passes: list.passes,
    seen: done,
  };
}

// CI validates the bank, so one that fails here is a bug: it throws. The path is written out in full so the build traces the
// file (next.config.ts).
export function readBank(): Bank {
  const { bank, errors } = parseBank("bank.json", readFileSync(join(process.cwd(), "content", "bank.json"), "utf8"));
  if (!bank) throw new Error(`content/bank.json is invalid:\n${errors.join("\n")}`);
  return bank;
}

export const promptsOf = () => new Map(readBank().questions.map((q) => [q.category, q.prompt]));

export async function listRows(db: Db, adminId: string): Promise<ListRow[]> {
  const { edits, seen } = await doing(db, adminId);
  const prompts = promptsOf();
  return readLists().map((list) => rowOf(list, answersOf(list, edits.filter((e) => e.category === list.category)), prompts, seen));
}

// The texts players typed on the list's clock days that are on no list and not dismissed, most players first. The function checks the admin.
async function unlisted(db: Db, adminId: string, category: string): Promise<Unlisted[]> {
  try {
    return (await db.query<{ unlisted: Unlisted[] }>("select private.list_unlisted($1, $2) as unlisted", [adminId, category])).rows[0].unlisted;
  } catch (err) {
    mapError(err);
  }
}

// The category is user input: one of the lists' files.
export async function listView(db: Db, adminId: string, category: string): Promise<ListView> {
  const { edits, seen } = await doing(db, adminId);
  const list = readLists().find((l) => l.category === category);
  if (!list) throw new AppError("bad_request", STATUS.badRequest, "category");
  const answers = answersOf(list, edits.filter((e) => e.category === category));
  return { list: rowOf(list, answers, promptsOf(), seen), answers, unlisted: await unlisted(db, adminId, category) };
}

// What the game would make of a typed text: the answer it counts as, with its tier (exact: typed as one of its names; typo: read as
// `read`, one of its names); the answers it is as close to, when that is why the game refuses it; or nothing.
export type Tried = { how: "exact" | "typo"; name: string; read: string; tier: ListTier } | { how: "tied"; names: string[] } | { how: "none" };

// A typed text tried on a list, by the rule a run is judged by (judgeTyped), on the list as it stands from the next midnight.
export async function tryTyped(db: Db, adminId: string, category: string, typed: string): Promise<Tried> {
  const list = readLists().find((l) => l.category === category);
  if (!list) throw new AppError("bad_request", STATUS.badRequest, "category");
  assertTypedLength(typed);
  const { edits } = await readReview(db, adminId);
  const { levels } = listAnswers(list, edits);
  const lookup = async (texts: string[]) => {
    try {
      return (await db.query<Candidate>("select alias, thing_id::text, ancestors::text[] from private.list_try($1, $2, $3)", [adminId, category, texts])).rows;
    } catch (err) {
      mapError(err);
    }
  };
  const judged = await judgeTyped(lookup, levels, typed);
  if (judged.how === "none") return judged;
  const ids = judged.how === "tied" ? [...new Set(judged.tied.map((c) => c.thing_id))] : [judged.thingId];
  const names = await thingNames(db, ids);
  if (judged.how === "tied") return { how: "tied", names: ids.map((id) => named(names, id).name).sort((a, b) => a.localeCompare(b)) };
  return { how: judged.how, name: named(names, judged.thingId).name, read: judged.alias, tier: tierOf(levels, judged.thingId) };
}

// The request body is user input: one of ACTIONS, a category (for seen, the categories: the page approves several lists at once, all or
// none), for all but seen the answer's name (or, for dismiss, the text), and for tier the tier. A typed form is what the database keeps, and an added name can be no longer than a player can type.
export async function edit(db: Db, adminId: string, body: Record<string, unknown>): Promise<void> {
  const { action, category, categories, name, tier } = body;
  const isKey = (v: unknown): v is string => typeof v === "string" && CATEGORY_KEY.test(v);
  if (typeof action !== "string" || !(ACTIONS as readonly string[]).includes(action)) throw new AppError("bad_request", STATUS.badRequest, "action");
  const answers = action !== "seen";
  if (answers ? !isKey(category) || categories !== undefined : category !== undefined || !Array.isArray(categories) || categories.length === 0 || !categories.every(isKey)) {
    throw new AppError("bad_request", STATUS.badRequest, "category");
  }
  if (answers ? typeof name !== "string" || name.includes("\0") || normalize(name) === "" : name !== undefined) throw new AppError("bad_request", STATUS.badRequest, "name");
  if (action === "tier" ? typeof tier !== "string" || !TIERS.includes(tier) : tier !== undefined) throw new AppError("bad_request", STATUS.badRequest, "tier");
  const typed = typeof name === "string" ? name.trim() : "";
  if (action === "add" && typed.length > TYPED_ANSWER_MAX_LENGTH) throw new AppError("bad_request", STATUS.badRequest, "name");
  const call: Record<Action, [string, unknown[]]> = {
    strike: ["private.list_strike($1, $2, $3)", [adminId, category, normalize(typed)]],
    unstrike: ["private.list_unstrike($1, $2, $3)", [adminId, category, normalize(typed)]],
    add: ["private.list_add($1, $2, $3, $4)", [adminId, category, typed, normalize(typed)]],
    seen: ["private.list_mark_seen($1, c) from unnest($2::text[]) as c", [adminId, categories]],
    dismiss: ["private.list_dismiss($1, $2, $3)", [adminId, category, normalize(typed)]],
    tier: ["private.list_set_tier($1, $2, $3, $4)", [adminId, category, normalize(typed), tier]],
    untier: ["private.list_unset_tier($1, $2, $3)", [adminId, category, normalize(typed)]],
  };
  const [sql, params] = call[action as Action];
  try {
    await db.query(`select ${sql}`, params);
  } catch (err) {
    mapError(err);
  }
}
