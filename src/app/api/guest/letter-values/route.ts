import { guestLetterSide, letterValuesState } from "@/game/letter-values-runs";
import { hashKey } from "@/lib/auth-limits";
import { getPool } from "@/lib/db";
import { readGuestToken } from "@/lib/guest-token";
import { checkProtocol, handle } from "@/lib/http";

// The guest's run of Tilt today, or not started; no cookie is a visitor with no run. null on a day with no puzzle.
export const GET = handle(async (request) => {
  checkProtocol(request);
  const token = await readGuestToken();
  return Response.json({ ok: true, run: await letterValuesState(getPool(), guestLetterSide(token === null ? null : hashKey(token))) });
});
