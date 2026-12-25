import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { checkProtocol, handle, readJsonObject } from "@/lib/http";
import { readGroupId } from "@/groups/groups";
import { declineInvite } from "@/groups/invites";

// Turns down every invite to one group that the signed-in player can see (docs/milestones/M37-group-invites.md).
export const POST = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  await declineInvite(getPool(), userId, readGroupId((await readJsonObject(request)).id));
  return Response.json({ ok: true });
});
