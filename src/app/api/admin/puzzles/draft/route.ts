import { clockContext, draftClockDays, readHeld } from "@/admin/clock-days";
import { isAdmin } from "@/admin/is-admin";
import { draftLetterValuesDays } from "@/admin/letter-values";
import { draftSubstringDays } from "@/admin/substrings";
import { DRAFT_DAYS_AHEAD } from "@/config/tunables";
import { isCalendarDate } from "@/content/puzzle";
import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { AppError, checkProtocol, handle, readJsonObject } from "@/lib/http";
import { STATUS } from "@/lib/status";
import { GAME_ID, LETTER_VALUES, SUBSTRINGS_ID } from "@/platform/game";

// Drafts a day of one game for each of the dates (docs/milestones/M40-draft-days-on-the-site.md), for an admin to look at. Nothing is
// stored: the page holds the days, sends the ones it already holds as `held` so that new ones use other lists and letters, and
// sends each back to be approved.
export const POST = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  const db = getPool();
  if (!(await isAdmin(db, userId))) throw new AppError("admins_only", STATUS.forbidden);
  const { game, dates, held: sent } = await readJsonObject(request);
  // Today and the days ahead: the most the page asks for.
  if (!Array.isArray(dates) || dates.length === 0 || dates.length > DRAFT_DAYS_AHEAD + 1 || new Set(dates).size !== dates.length || !dates.every(isCalendarDate)) {
    throw new AppError("bad_request", STATUS.badRequest, "dates");
  }
  const held = readHeld(sent);
  switch (game) {
    case GAME_ID:
      return Response.json({ ok: true, days: draftClockDays(dates, await clockContext(db, userId, held)) });
    case SUBSTRINGS_ID:
      return Response.json({ ok: true, days: await draftSubstringDays(db, dates, held) });
    case LETTER_VALUES.id:
      return Response.json({ ok: true, days: await draftLetterValuesDays(db, userId, dates) });
    default:
      throw new AppError("bad_request", STATUS.badRequest, "game");
  }
});
