// The admin's page of live games (docs/milestones/M33-33d-live-games-admin.md): Planted's clippings, Biggest Fan's
// categories and the ones its players wrote, and an admin's changes to them, through the functions of
// supabase/migrations/20261225200000_live_games_admin.sql. The route checks the admin first; the functions check again.
import { DatabaseError } from "pg";
import { FAVORITES_TEXT_MAX_LENGTH, PLANTED_BODY_MAX_LENGTH, PLANTED_HEAD_MAX_LENGTH } from "@/config/tunables";
import type { Db } from "@/lib/db";
import { AppError } from "@/lib/http";
import { STATUS } from "@/lib/status";
import { longerThan, oneLine } from "@/live/read";

export type ClippingRow = { id: number; head: string; body: string };
export type CategoryRow = { id: number; text: string };
// A category players wrote that no admin has added or dismissed: how many times it was written, and picked when offered.
export type Suggestion = { text: string; written: number; picked: number };
export type LiveContent = { clippings: ClippingRow[]; categories: CategoryRow[]; suggestions: Suggestion[] };

// What the page sends. A suggestion is added as a category: as it is, or with other words.
export type LiveEdit =
  | { action: "add_category"; text: string; suggestion?: string }
  | { action: "edit_category"; id: number; text: string }
  | { action: "remove_category"; id: number }
  | { action: "dismiss_suggestion"; text: string }
  | { action: "add_clipping"; head: string; body: string }
  | { action: "edit_clipping"; id: number; head: string; body: string }
  | { action: "remove_clipping"; id: number };

const UNIQUE_VIOLATION = "23505"; // postgresql.org/docs/17/errcodes-appendix.html
const ERRORS: Record<string, [string, number]> = {
  OB007: ["admins_only", STATUS.forbidden],
  OB020: ["live_gone", STATUS.conflict],
  OB021: ["live_too_few", STATUS.conflict],
  [UNIQUE_VIOLATION]: ["live_taken", STATUS.conflict],
};

async function call<T>(db: Db, sql: string, params: unknown[]): Promise<T> {
  try {
    return (await db.query<{ made: T }>(`select ${sql} as made`, params)).rows[0].made;
  } catch (err) {
    const known = err instanceof DatabaseError && err.code ? ERRORS[err.code] : undefined;
    throw known ? new AppError(...known) : err;
  }
}

export const liveContent = (db: Db, adminId: string) => call<LiveContent>(db, "private.live_content($1)", [adminId]);

const bad = (detail: string) => new AppError("bad_request", STATUS.badRequest, detail);

function readCategory(input: unknown): string {
  const text = oneLine(input);
  if (!text || longerThan(text, FAVORITES_TEXT_MAX_LENGTH)) throw new AppError("category_invalid", STATUS.badRequest);
  return text;
}

const GAPS = /^[^{}]*\{A\}[^{}]*\{B\}[^{}]*\{C\}[^{}]*$/;
function readClipping(head: unknown, body: unknown): [string, string] {
  const [title, story] = [oneLine(head), oneLine(body)];
  if (!title || longerThan(title, PLANTED_HEAD_MAX_LENGTH) || !story || longerThan(story, PLANTED_BODY_MAX_LENGTH) || !GAPS.test(story)) {
    throw new AppError("clipping_invalid", STATUS.badRequest);
  }
  return [title, story];
}

const ID_MAX = 2 ** 31 - 1; // postgresql.org/docs/17/datatype-numeric.html: an integer's greatest value

// The request body is user input.
export async function editLiveContent(db: Db, adminId: string, body: Record<string, unknown>): Promise<void> {
  const id = () => {
    if (!Number.isInteger(body.id) || (body.id as number) < 0 || (body.id as number) > ID_MAX) throw bad("id");
    return body.id;
  };
  switch (body.action) {
    case "add_category":
      return call(db, "private.live_category_add($1, $2, $3)", [adminId, readCategory(body.text), body.suggestion === undefined ? null : readCategory(body.suggestion)]);
    case "edit_category":
      return call(db, "private.live_category_edit($1, $2, $3)", [adminId, id(), readCategory(body.text)]);
    case "remove_category":
      return call(db, "private.live_category_remove($1, $2)", [adminId, id()]);
    case "dismiss_suggestion":
      return call(db, "private.live_suggestion_dismiss($1, $2)", [adminId, readCategory(body.text)]);
    case "add_clipping":
      return call(db, "private.planted_clipping_save($1, null, $2, $3)", [adminId, ...readClipping(body.head, body.body)]);
    case "edit_clipping":
      return call(db, "private.planted_clipping_save($1, $2, $3, $4)", [adminId, id(), ...readClipping(body.head, body.body)]);
    case "remove_clipping":
      return call(db, "private.planted_clipping_remove($1, $2)", [adminId, id()]);
    default:
      throw bad("action");
  }
}
