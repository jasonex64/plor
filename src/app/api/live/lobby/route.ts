import { getPool } from "@/lib/db";
import { handle } from "@/lib/http";
import { toLobby } from "@/live/matches";
import { roomReply, writeFromSeat } from "@/live/requests";

// The host takes the room back to its lobby, from the end of a match or in the middle of one
// (docs/milestones/M33-33c-match.md).
export const POST = handle(async (request) => {
  const { seat } = await writeFromSeat(request);
  await toLobby(getPool(), seat);
  return roomReply(seat);
});
