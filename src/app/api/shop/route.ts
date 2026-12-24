import { collectDabloons } from "@/dabloons/dabloons";
import { getShop } from "@/dabloons/shop";
import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { checkProtocol, handle } from "@/lib/http";

// The player's dabloons, the frames they've bought and the one they wear (docs/milestones/M34-dabloons.md, 34d).
// What is due is paid first, so a page opened here offers what the player can buy.
export const GET = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  await collectDabloons(getPool(), userId);
  return Response.json({ ok: true, shop: await getShop(getPool(), userId) });
});
