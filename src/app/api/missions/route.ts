import { readMissions } from "@/dabloons/missions";
import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { checkProtocol, handle } from "@/lib/http";

// This week's missions, how far the player is, and what today's games pay (docs/milestones/M34-34f-missions.md). It only
// reads: paying is POST /api/dabloons's.
export const GET = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  return Response.json({ ok: true, ...(await readMissions(getPool(), userId)) });
});
