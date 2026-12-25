import { getPool } from "@/lib/db";
import { handle } from "@/lib/http";
import { fromSeat } from "@/live/requests";
import { leave } from "@/live/rooms";

// Gives up this browser's seat in the room (docs/milestones/M33-33b-rooms.md). It may join again.
export const POST = handle(async (request) => {
  const { seat } = await fromSeat(request);
  await leave(getPool(), seat);
  return Response.json({ ok: true });
});
