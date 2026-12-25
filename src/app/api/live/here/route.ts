import { getPool } from "@/lib/db";
import { handle } from "@/lib/http";
import { fromSeat, roomReply } from "@/live/requests";
import { advance } from "@/live/matches";
import { stillHere } from "@/live/rooms";

// The room as this seat may see it, and the page's word that it is still here (docs/milestones/M33-33b-rooms.md).
// With no scheduler, it is also what moves a match on when a step's time is up (docs/milestones/M33-33c-match.md).
export const POST = handle(async (request) => {
  const { seat } = await fromSeat(request);
  await stillHere(getPool(), seat);
  await advance(getPool(), seat);
  return roomReply(seat);
});
