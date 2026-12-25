import { wearFrame } from "@/dabloons/shop";
import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { checkProtocol, handle, readJsonObject } from "@/lib/http";

// Wears a frame the player has bought, or none (docs/milestones/M34-dabloons.md, 34d).
export const POST = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  const { frame } = await readJsonObject(request);
  return Response.json({ ok: true, shop: await wearFrame(getPool(), userId, frame) });
});
