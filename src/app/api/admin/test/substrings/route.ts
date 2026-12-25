import { isCalendarDate } from "@/content/puzzle";
import type { SubstringDay } from "@/content/substrings";
import { substringTestRun } from "@/game/substring-test-run";
import { isAdmin } from "@/admin/is-admin";
import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { AppError, checkProtocol, handle, readJsonObject } from "@/lib/http";
import { SUBSTRINGS_ID } from "@/platform/game";
import { STATUS } from "@/lib/status";

// One step of a Fragments test run (docs/milestones/M15-15f-fragments-test-run.md, 15f-2), as /api/admin/test is game 1's:
// an admin plays any day and nothing is saved; the browser sends the whole run each time (src/game/substring-test-run.ts).
// The date's approved day is what is played: a draft is only on the page that made it (docs/milestones/M40-draft-days-on-the-site.md).
export const POST = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  const db = getPool();
  // Before anything about dates is read, so a non-admin learns nothing, as the approve routes do.
  if (!(await isAdmin(db, userId))) throw new AppError("admins_only", STATUS.forbidden);
  const { date, words, open, text } = await readJsonObject(request);
  if (!isCalendarDate(date)) throw new AppError("bad_request", STATUS.badRequest, "date");
  if (!Array.isArray(words) || !words.every((w) => w === null || typeof w === "string")) throw new AppError("bad_request", STATUS.badRequest, "words");
  if (typeof open !== "boolean") throw new AppError("bad_request", STATUS.badRequest, "open");
  if (text !== null && typeof text !== "string") throw new AppError("bad_request", STATUS.badRequest, "text");

  const { rows } = await db.query<{ content: SubstringDay }>("select content from private.puzzle where game_id = $1 and puzzle_date = $2::date", [SUBSTRINGS_ID, date]);
  if (rows.length === 0) throw new AppError("no_puzzle", STATUS.notFound);
  return Response.json({ ok: true, ...(await substringTestRun(db, userId, rows[0].content, { words, open, text })) });
});
