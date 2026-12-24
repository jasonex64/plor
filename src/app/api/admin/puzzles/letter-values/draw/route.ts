import { isAdmin } from "@/admin/is-admin";
import { drawDay } from "@/admin/letter-values";
import { isCalendarDate } from "@/content/puzzle";
import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { AppError, checkProtocol, handle, readJsonObject } from "@/lib/http";
import { STATUS } from "@/lib/status";

// Draws a day of Tilt for an admin to look at (docs/milestones/M28-letter-values.md, 28a). Nothing is stored: the page sends the
// day back to be approved.
export const POST = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  if (!(await isAdmin(getPool(), userId))) throw new AppError("admins_only", STATUS.forbidden);
  const { date } = await readJsonObject(request);
  if (!isCalendarDate(date)) throw new AppError("bad_request", STATUS.badRequest, "date");
  return Response.json({ ok: true, ...(await drawDay(getPool(), userId, date)) });
});
