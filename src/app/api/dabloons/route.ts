import { collectDabloons } from "@/dabloons/dabloons";
import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { checkProtocol, handle } from "@/lib/http";

// Pays the player what they are due and gives their balance, with the payments their pop-up hasn't shown yet
// (docs/milestones/M34-dabloons.md, 34b). A POST, since it writes; it reads nothing from the request but who is asking.
export const POST = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  return Response.json({ ok: true, ...(await collectDabloons(getPool(), userId)) });
});
