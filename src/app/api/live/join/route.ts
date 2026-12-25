import { clientIp, takeAttempt } from "@/lib/auth-limits";
import { getPool } from "@/lib/db";
import { checkProtocol, handle, readJsonObject } from "@/lib/http";
import { readCode, readName } from "@/live/read";
import { newcomer, roomReply } from "@/live/requests";
import { joinRoom } from "@/live/rooms";
import { setSeatCookie } from "@/live/seat-token";

// Joins a live room by its code (docs/milestones/M33-33b-rooms.md). The one route that tells whether a code is a room, so
// each try is counted against the IP before the code is looked up.
export const POST = handle(async (request) => {
  checkProtocol(request);
  const body = await readJsonObject(request);
  const name = readName(body.name);
  const { token, visitor } = await newcomer(body);
  await takeAttempt(getPool(), "live_try", clientIp(request));
  const seat = await joinRoom(getPool(), visitor, readCode(body.code), name);
  await setSeatCookie(token);
  return roomReply(seat);
});
