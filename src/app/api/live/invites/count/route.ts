import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { checkProtocol, handle } from "@/lib/http";
import { countInvites } from "@/live/friends";

// How many rooms the signed-in player is asked into, for the Live tab on every page (docs/milestones/M33-33f-friends-in-live.md).
export const GET = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  return Response.json({ ok: true, count: await countInvites(getPool(), userId) });
});
