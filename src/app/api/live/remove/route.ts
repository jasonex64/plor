import { getPool } from "@/lib/db";
import { AppError, handle } from "@/lib/http";
import { STATUS } from "@/lib/status";
import { fromSeat, roomReply } from "@/live/requests";
import { removePlayer } from "@/live/rooms";

// The host removes someone, who can't come back to this room (docs/milestones/M33-33b-rooms.md).
export const POST = handle(async (request) => {
  const { body, seat } = await fromSeat(request);
  if (!Number.isSafeInteger(body.player)) throw new AppError("bad_request", STATUS.badRequest, "player is not an ID");
  await removePlayer(getPool(), seat, body.player as number);
  return roomReply(seat);
});
