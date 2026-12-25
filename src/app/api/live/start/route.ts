import { getPool } from "@/lib/db";
import { handle } from "@/lib/http";
import { start } from "@/live/matches";
import { roomReply, writeFromSeat } from "@/live/requests";

// The host starts a match, or plays again from the end of one (docs/milestones/M33-33c-match.md).
export const POST = handle(async (request) => {
  const { seat } = await writeFromSeat(request);
  await start(getPool(), seat);
  return roomReply(seat);
});
