import { getPool } from "@/lib/db";
import { handle } from "@/lib/http";
import { setSettings } from "@/live/matches";
import { readSettings } from "@/live/read";
import { roomReply, writeFromSeat } from "@/live/requests";

// The host sets how the next match is played (docs/milestones/M33-33c-match.md, Host settings).
export const POST = handle(async (request) => {
  const { body, seat } = await writeFromSeat(request);
  await setSettings(getPool(), seat, readSettings(seat.game, body.settings));
  return roomReply(seat);
});
