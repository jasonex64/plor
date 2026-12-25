import { getPool } from "@/lib/db";
import { handle } from "@/lib/http";
import { fromSeat, roomReply } from "@/live/requests";
import { stillHere } from "@/live/rooms";

// The room as this seat may see it, and the page's word that it is still here (docs/milestones/M33-33b-rooms.md).
export const POST = handle(async (request) => {
  const { seat } = await fromSeat(request);
  await stillHere(getPool(), seat);
  return roomReply(seat);
});
