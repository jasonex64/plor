import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { AppError, checkProtocol, handle } from "@/lib/http";
import { isAdmin } from "@/admin/is-admin";
import { listDecisions, listReportedProfiles, listReports } from "@/admin/reports";
import { STATUS } from "@/lib/status";

// Every reported comment and profile (docs/milestones/M39-report-a-profile.md), and every admin's decision on one, for admins only
// (docs/milestones/M08-comments-and-reactions.md, 8c and D5): signed out → 401, not in private.admin → 403.
export const GET = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  const db = getPool();
  if (!(await isAdmin(db, userId))) throw new AppError("admins_only", STATUS.forbidden);
  return Response.json({ ok: true, reports: await listReports(db), profiles: await listReportedProfiles(db), decisions: await listDecisions(db) });
});
