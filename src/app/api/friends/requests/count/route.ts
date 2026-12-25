import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { checkProtocol, handle } from "@/lib/http";
import { countReceived } from "@/friends/requests";
import { listInvites } from "@/groups/invites";

// How many friend requests wait for the signed-in player's answer, for the Friends tab on every page
// (docs/milestones/M17-profiles-and-friend-requests.md, 17a; answer 14, D6),
// and how many groups they are invited to, for the Groups tab's (docs/milestones/M37-group-invites.md): one call for both tabs.
export const GET = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  const [count, invites] = await Promise.all([countReceived(getPool(), userId), listInvites(getPool(), userId)]);
  return Response.json({ ok: true, count, groupInvites: invites.length });
});
