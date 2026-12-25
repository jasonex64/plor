import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { AppError, checkProtocol, handle } from "@/lib/http";
import { isAdmin } from "@/admin/is-admin";
import { listLetterValuesDays } from "@/admin/letter-values";
import { listDays } from "@/admin/puzzles";
import { listSubstringDays } from "@/admin/substrings";
import { STATUS } from "@/lib/status";

// Every game's approved days from today on, for admins only (docs/milestones/M06-puzzle-entry.md): signed out → 401, not in private.admin → 403.
export const GET = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  const db = getPool();
  if (!(await isAdmin(db, userId))) throw new AppError("admins_only", STATUS.forbidden);
  return Response.json({
    ok: true,
    today: (await db.query<{ today: string }>("select private.today()::text as today")).rows[0].today,
    days: await listDays(db),
    substringDays: await listSubstringDays(db),
    letterValuesDays: await listLetterValuesDays(db),
  });
});
