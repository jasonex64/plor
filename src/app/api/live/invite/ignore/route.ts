import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { checkProtocol, handle, readJsonObject } from "@/lib/http";
import { ignoreInvite } from "@/live/friends";
import { readCode } from "@/live/read";

// The signed-in player takes away their invite to a room; whoever sent it isn't told (docs/milestones/M33-33f-friends-in-live.md).
export const POST = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  await ignoreInvite(getPool(), userId, readCode((await readJsonObject(request)).code));
  return Response.json({ ok: true });
});
