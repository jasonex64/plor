import { isAdmin } from "@/admin/is-admin";
import { approveLetterValuesDay } from "@/admin/letter-values";
import { checkLetterValuesDay, type LetterValuesDay } from "@/content/letter-values";
import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { AppError, checkProtocol, handle, readJsonObject } from "@/lib/http";
import { STATUS } from "@/lib/status";

// Approves the day of Tilt the admin drew (docs/milestones/M28-letter-values.md, 28a). The day comes from the page, so it's held to
// every rule of its format here; private.approve_puzzle checks the admin itself, and refuses a day that is over or has
// started.
export const POST = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  if (!(await isAdmin(getPool(), userId))) throw new AppError("admins_only", STATUS.forbidden);
  const { day } = await readJsonObject(request);
  const broken = checkLetterValuesDay(day);
  const problems = broken.length ? broken : await approveLetterValuesDay(getPool(), userId, day as LetterValuesDay);
  if (problems.length) return Response.json({ ok: false, error: "puzzle_invalid", problems }, { status: STATUS.unprocessableContent });
  return Response.json({ ok: true });
});
