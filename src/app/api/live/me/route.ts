import { getPool } from "@/lib/db";
import { AppError, handle } from "@/lib/http";
import { STATUS } from "@/lib/status";
import { readDrawing, readName } from "@/live/read";
import { roomReply, writeFromSeat } from "@/live/requests";
import { draw, rename } from "@/live/rooms";

// Changes this seat's own name or drawing, one a request (docs/milestones/M33-33b-rooms.md).
export const POST = handle(async (request) => {
  const { body, seat } = await writeFromSeat(request);
  if ("name" in body === "drawing" in body) throw new AppError("bad_request", STATUS.badRequest, "one of name or drawing");
  if ("name" in body) await rename(getPool(), seat, readName(body.name));
  else await draw(getPool(), seat, readDrawing(body.drawing));
  return roomReply(seat);
});
