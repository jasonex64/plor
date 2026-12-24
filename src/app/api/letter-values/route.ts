import { letterValuesState, playerLetterSide } from "@/game/letter-values-runs";
import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { checkProtocol, handle } from "@/lib/http";

// Today's run of Tilt for the signed-in player, with only what may be shown (docs/milestones/M28-letter-values.md, 28b); null on a
// day with no puzzle.
export const GET = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  return Response.json({ ok: true, run: await letterValuesState(getPool(), playerLetterSide(userId)) });
});
