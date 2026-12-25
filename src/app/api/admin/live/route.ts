import { editLiveContent, liveContent } from "@/admin/live-games";
import { isAdmin } from "@/admin/is-admin";
import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { AppError, checkProtocol, handle, readJsonObject } from "@/lib/http";
import { STATUS } from "@/lib/status";

// What the live games are played with (docs/milestones/M33-33d-live-games-admin.md): signed out → 401, not in
// private.admin → 403. GET lists Planted's clippings, Biggest Fan's categories and the ones its players wrote; POST makes
// one change (src/admin/live-games.ts, LiveEdit), 409 if it no longer fits what is there.
export const GET = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  const db = getPool();
  if (!(await isAdmin(db, userId))) throw new AppError("admins_only", STATUS.forbidden);
  return Response.json({ ok: true, ...(await liveContent(db, userId)) });
});

// The admin is checked before the body is read, so a non-admin learns nothing.
export const POST = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  const db = getPool();
  if (!(await isAdmin(db, userId))) throw new AppError("admins_only", STATUS.forbidden);
  await editLiveContent(db, userId, await readJsonObject(request));
  return Response.json({ ok: true });
});
