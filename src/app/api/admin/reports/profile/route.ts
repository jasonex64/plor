import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { AppError, checkProtocol, handle, readJsonObject } from "@/lib/http";
import { isAdmin } from "@/admin/is-admin";
import { decideReportedProfile } from "@/admin/reports";
import { readUserId } from "@/friends/friends";
import { STATUS } from "@/lib/status";

// Decides a reported profile, for admins only: clear removes its display name and bio, otherwise it is kept
// (docs/milestones/M39-report-a-profile.md). As the other reports routes, the admin is checked before the body is read, so a
// non-admin learns nothing.
export const POST = handle(async (request) => {
  checkProtocol(request);
  const adminId = await requireUserId(await createAuthClient());
  const db = getPool();
  if (!(await isAdmin(db, adminId))) throw new AppError("admins_only", STATUS.forbidden);
  const { userId, clear } = await readJsonObject(request);
  if (typeof clear !== "boolean") throw new AppError("bad_request", STATUS.badRequest, "clear");
  await decideReportedProfile(db, adminId, readUserId(userId), clear);
  return Response.json({ ok: true });
});
