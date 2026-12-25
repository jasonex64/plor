import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { checkProtocol, handle, readJsonObject } from "@/lib/http";
import { readUsername } from "@/friends/requests";
import { readGroupId } from "@/groups/groups";
import { listInvited, listInvites, sendInvite } from "@/groups/invites";

// The group invites waiting for the signed-in player's answer, for the Groups tab (docs/milestones/M37-group-invites.md).
export const GET = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  return Response.json({ ok: true, invites: await listInvites(getPool(), userId) });
});

// A member invites the player a username names; answers with the member's invites to the group that wait.
export const POST = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  const body = await readJsonObject(request);
  const groupId = readGroupId(body.id);
  await sendInvite(getPool(), userId, groupId, readUsername(body.username));
  return Response.json({ ok: true, invited: await listInvited(getPool(), userId, groupId) });
});
