import { approvePuzzle } from "@/admin/puzzles";
import { drawProblems, parseSubstringDay } from "@/admin/substrings";
import { isAdmin } from "@/admin/is-admin";
import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { AppError, checkProtocol, handle, readJsonObject } from "@/lib/http";
import { STATUS } from "@/lib/status";

// Approves the day of Fragments the page holds (docs/milestones/M16-16c-a-day-of-game-2.md, 16c-2; M40-draft-days-on-the-site.md). The
// day comes from the page, so it is held here to its format and to the picker's rules; private.approve_puzzle checks the admin
// itself, and refuses a day that is over or has started.
export const POST = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  const db = getPool();
  // Checked here too, before the day is read, so a non-admin learns nothing.
  if (!(await isAdmin(db, userId))) throw new AppError("admins_only", STATUS.forbidden);
  const { day } = await readJsonObject(request);
  const parsed = parseSubstringDay(day);
  const broken = "problems" in parsed ? parsed.problems : await drawProblems(db, parsed.day);
  const problems = broken.length || "problems" in parsed ? broken : await approvePuzzle(db, userId, parsed.day);
  if (problems.length) return Response.json({ ok: false, error: "puzzle_invalid", problems }, { status: STATUS.unprocessableContent });
  return Response.json({ ok: true });
});
