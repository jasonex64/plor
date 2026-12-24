import { guestLetterSide, startLetterValuesRun } from "@/game/letter-values-runs";
import { hashKey } from "@/lib/auth-limits";
import { getPool } from "@/lib/db";
import { checkedGuestToken } from "@/lib/guest-start";
import { setGuestCookie } from "@/lib/guest-token";
import { checkProtocol, handle } from "@/lib/http";

// Starts a guest's run of Tilt, or returns today's. The same bot check as the other games' starts, first and failing
// closed, and the same clearing of closed days' guest runs (docs/milestones/M18-guest-play.md, Design).
export const POST = handle(async (request) => {
  checkProtocol(request);
  const token = await checkedGuestToken(request);
  const db = getPool();
  await db.query("select private.purge_guest_days()");
  const run = await startLetterValuesRun(db, guestLetterSide(hashKey(token)));
  await setGuestCookie(token);
  return Response.json({ ok: true, run });
});
