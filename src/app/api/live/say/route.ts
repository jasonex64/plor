import { getPool } from "@/lib/db";
import { handle } from "@/lib/http";
import { readChat } from "@/live/read";
import { roomReply, writeFromSeat } from "@/live/requests";
import { say } from "@/live/rooms";

// A chat message to the room (docs/milestones/M33-33b-rooms.md). The bad-word list isn't for chat (the human,
// docs/milestones/M33-favorites-live-game.md).
export const POST = handle(async (request) => {
  const { body, seat } = await writeFromSeat(request);
  await say(getPool(), seat, readChat(body.text));
  return roomReply(seat);
});
