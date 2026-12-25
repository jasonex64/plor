import { listGroups } from "@/groups/groups";
import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { handle } from "@/lib/http";
import { askable } from "@/live/friends";
import { fromSeat } from "@/live/requests";

// Whom a player in the room may ask in: their friends and their groups (docs/milestones/M33-33f-friends-in-live.md).
export const POST = handle(async (request) => {
  const { seat } = await fromSeat(request);
  const userId = await requireUserId(await createAuthClient());
  return Response.json({ ok: true, friends: await askable(getPool(), seat, userId), groups: await listGroups(getPool(), userId) });
});
