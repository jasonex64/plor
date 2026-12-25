import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { checkProtocol, handle } from "@/lib/http";
import { msToReset } from "@/game/run-shared";
import { getGroup, readGroupId } from "@/groups/groups";
import { listInvited } from "@/groups/invites";

// A group's page: its name, members and invite link, for members only (M10 10b; G1, G3, G7), and the time to the reset,
// when the page's thread and board move to the new day (M11 H6). invited: the player's own invites to it that wait (M37).
export const GET = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  const groupId = readGroupId(new URL(request.url).searchParams.get("id"));
  const group = await getGroup(getPool(), userId, groupId);
  const invited = await listInvited(getPool(), userId, groupId);
  return Response.json({ ok: true, group, invited, msToReset: await msToReset(getPool()) });
});
