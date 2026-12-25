import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { checkProtocol, handle, readJsonObject } from "@/lib/http";
import { readGroupId } from "@/groups/groups";
import { acceptInvite } from "@/groups/invites";

// Joins the group on an invite to the signed-in player (docs/milestones/M37-group-invites.md).
export const POST = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  const groupId = readGroupId((await readJsonObject(request)).id);
  return Response.json({ ok: true, group: await acceptInvite(getPool(), userId, groupId) });
});
