import { readGuess } from "@/game/letter-values-guess";
import { guessLetterValues, guestLetterSide } from "@/game/letter-values-runs";
import { hashKey } from "@/lib/auth-limits";
import { getPool } from "@/lib/db";
import { requireGuestToken } from "@/lib/guest-token";
import { checkProtocol, handle } from "@/lib/http";

// One guess at the guest's run, as POST /api/letter-values/guess.
export const POST = handle(async (request) => {
  checkProtocol(request);
  const token = await requireGuestToken();
  const { date, text } = await readGuess(request);
  return Response.json({ ok: true, ...(await guessLetterValues(getPool(), guestLetterSide(hashKey(token)), date, text)) });
});
