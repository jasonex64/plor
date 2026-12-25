import { getPool } from "@/lib/db";
import { handle } from "@/lib/http";
import { fromSeat } from "@/live/requests";
import { drawingsFor } from "@/live/rooms";

// The room's drawings, apart from the room so that a chat message doesn't resend them (docs/milestones/M33-33b-rooms.md).
export const POST = handle(async (request) => {
  const { seat } = await fromSeat(request);
  return Response.json({ ok: true, drawings: await drawingsFor(getPool(), seat) });
});
