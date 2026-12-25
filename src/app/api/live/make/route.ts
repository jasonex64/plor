import { clientIp, takeAttempt } from "@/lib/auth-limits";
import { getPool } from "@/lib/db";
import { checkProtocol, handle, readJsonObject } from "@/lib/http";
import { STATUS } from "@/lib/status";
import { readName } from "@/live/read";
import { newcomer } from "@/live/requests";
import { makeRoom } from "@/live/rooms";
import { setSeatCookie } from "@/live/seat-token";

// Makes a live room, its maker seated and host (docs/milestones/M33-33b-rooms.md).
export const POST = handle(async (request) => {
  checkProtocol(request);
  const body = await readJsonObject(request);
  const name = readName(body.name);
  const { token, visitor } = await newcomer(body);
  await takeAttempt(getPool(), "live_make", clientIp(request));
  const code = await makeRoom(getPool(), visitor, name);
  await setSeatCookie(token);
  return Response.json({ ok: true, code }, { status: STATUS.created });
});
