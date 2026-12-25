import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { checkProtocol, handle } from "@/lib/http";
import { friendsRooms, invitesFor } from "@/live/friends";

// The rooms the signed-in player is asked into, and the ones their friends are in, for the Live tab
// (docs/milestones/M33-33f-friends-in-live.md).
export const GET = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  const [invites, rooms] = await Promise.all([invitesFor(getPool(), userId), friendsRooms(getPool(), userId)]);
  return Response.json({ ok: true, invites, rooms });
});
