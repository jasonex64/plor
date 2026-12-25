import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { checkProtocol, handle, readJsonObject } from "@/lib/http";
import { readUsername } from "@/friends/requests";
import { readGroupId } from "@/groups/groups";
import { cancelInvite, listInvited } from "@/groups/invites";

// Takes back the signed-in player's own invite (docs/milestones/M37-group-invites.md); answers with those still waiting.
export const POST = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  const body = await readJsonObject(request);
  const groupId = readGroupId(body.id);
  await cancelInvite(getPool(), userId, groupId, readUsername(body.username));
  return Response.json({ ok: true, invited: await listInvited(getPool(), userId, groupId) });
});
