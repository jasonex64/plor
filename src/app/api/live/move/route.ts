import { takeAttempt } from "@/lib/auth-limits";
import { getPool } from "@/lib/db";
import { handle } from "@/lib/http";
import { playMove } from "@/live/matches";
import { readMove, readStep } from "@/live/read";
import { fromSeat, roomReply } from "@/live/requests";

// A player's move in the match (docs/milestones/M33-33c-match.md), counted apart from what the seat writes, so a chatty
// player's card is never refused.
export const POST = handle(async (request) => {
  const { body, seat } = await fromSeat(request);
  await takeAttempt(getPool(), "live_move", String(seat.playerId));
  return roomReply(seat, await playMove(getPool(), seat, readStep(body.step), readMove(seat.game, body.move)));
});
