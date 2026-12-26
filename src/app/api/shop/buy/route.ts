import { buyFrame } from "@/dabloons/shop";
import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { checkProtocol, handle, readJsonObject } from "@/lib/http";

// Buys a frame; wearing it is /api/shop/wear (34l). The server knows its price (docs/milestones/M34-dabloons.md, 34d).
export const POST = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  const { frame } = await readJsonObject(request);
  return Response.json({ ok: true, shop: await buyFrame(getPool(), userId, frame) });
});
