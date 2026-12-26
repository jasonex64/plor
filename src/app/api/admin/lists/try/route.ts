import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { AppError, checkProtocol, handle } from "@/lib/http";
import { isAdmin } from "@/admin/is-admin";
import { tryTyped } from "@/admin/lists";
import { STATUS } from "@/lib/status";

// A typed text tried on a researched list (docs/milestones/M43-faster-admin.md): signed out → 401, not in private.admin → 403.
// GET ?category=<key>&typed=<text> says what the game would make of it. It stores nothing.
export const GET = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  const db = getPool();
  if (!(await isAdmin(db, userId))) throw new AppError("admins_only", STATUS.forbidden);
  const params = new URL(request.url).searchParams;
  return Response.json({ ok: true, tried: await tryTyped(db, userId, params.get("category") ?? "", params.get("typed") ?? "") });
});
