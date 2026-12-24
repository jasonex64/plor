import { guessLetterValues, playerLetterSide } from "@/game/letter-values-runs";
import { readGuess } from "@/game/letter-values-guess";
import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { checkProtocol, handle } from "@/lib/http";

// One guess at the day the page shows. The database judges it; a guess that doesn't count is an outcome, not an error.
export const POST = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  const { date, text } = await readGuess(request);
  return Response.json({ ok: true, ...(await guessLetterValues(getPool(), playerLetterSide(userId), date, text)) });
});
