import { readHeld } from "@/admin/clock-days";
import { isAdmin } from "@/admin/is-admin";
import { parseSubstringDay, redrawSubstringDay } from "@/admin/substrings";
import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { AppError, checkProtocol, handle, readJsonObject } from "@/lib/http";
import { STATUS } from "@/lib/status";

// The day of Fragments the page holds with one round's letters (`which`, from 0) or its bonus letter ("bonus") drawn again
// (docs/milestones/M40-draft-days-on-the-site.md). It saves nothing.
export const POST = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  const db = getPool();
  if (!(await isAdmin(db, userId))) throw new AppError("admins_only", STATUS.forbidden);
  const { day, which, held } = await readJsonObject(request);
  const parsed = parseSubstringDay(day);
  if ("problems" in parsed) return Response.json({ ok: false, error: "puzzle_invalid", problems: parsed.problems }, { status: STATUS.unprocessableContent });
  const round = typeof which === "number" && which in parsed.day.rounds;
  if (which !== "bonus" && !round) throw new AppError("bad_request", STATUS.badRequest, "which");
  return Response.json({ ok: true, day: await redrawSubstringDay(db, parsed.day, which as number | "bonus", readHeld(held)) });
});
