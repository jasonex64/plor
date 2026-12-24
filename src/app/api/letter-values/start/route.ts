import { playerLetterSide, startLetterValuesRun } from "@/game/letter-values-runs";
import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { AppError, checkProtocol, handle } from "@/lib/http";
import { getProfile } from "@/lib/profile";
import { STATUS } from "@/lib/status";

// Starts today's run of Tilt. The profile comes first, as for the other games. Starting twice returns the same run.
export const POST = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  const db = getPool();
  if ((await getProfile(db, userId)) === null) throw new AppError("no_profile", STATUS.conflict);
  return Response.json({ ok: true, run: await startLetterValuesRun(db, playerLetterSide(userId)) });
});
