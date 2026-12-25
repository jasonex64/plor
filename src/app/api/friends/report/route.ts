import { createAuthClient, requireUserId } from "@/lib/auth";
import { takeAttempt } from "@/lib/auth-limits";
import { getPool } from "@/lib/db";
import { checkProtocol, handle, readJsonObject } from "@/lib/http";
import { readUsername, reportProfile } from "@/friends/requests";

// Reports a player's profile to the admins; the player isn't told (docs/milestones/M39-report-a-profile.md). The reporter
// comes from the verified session, never from the body. A report tells whether a username exists, so each one counts against the
// player's lookups, as a friend request does.
export const POST = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  const username = readUsername((await readJsonObject(request)).username);
  const pool = getPool();
  await takeAttempt(pool, "lookup", userId);
  await reportProfile(pool, userId, username);
  return Response.json({ ok: true });
});
