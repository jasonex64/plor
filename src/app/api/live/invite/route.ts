import { readUserId } from "@/friends/friends";
import { readGroupId } from "@/groups/groups";
import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { handle } from "@/lib/http";
import { askFriend, askGroup } from "@/live/friends";
import { writeFromSeat } from "@/live/requests";

// Asks a friend, or everyone in a group of the player's, into the room (docs/milestones/M33-33f-friends-in-live.md).
export const POST = handle(async (request) => {
  const { body, seat } = await writeFromSeat(request);
  const userId = await requireUserId(await createAuthClient());
  if (body.groupId === undefined) await askFriend(getPool(), seat, userId, readUserId(body.userId));
  else await askGroup(getPool(), seat, userId, readGroupId(body.groupId));
  return Response.json({ ok: true });
});
