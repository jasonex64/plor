import { markDabloonsSeen } from "@/dabloons/dabloons";
import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { AppError, checkProtocol, handle, readJsonObject } from "@/lib/http";
import { STATUS } from "@/lib/status";

// The player's pop-up has shown this payment, and with it every one before it (docs/milestones/M34-dabloons.md, 34b).
export const POST = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  const { payment } = await readJsonObject(request);
  if (typeof payment !== "number" || !Number.isSafeInteger(payment) || payment < 1) throw new AppError("bad_request", STATUS.badRequest, "payment");
  await markDabloonsSeen(getPool(), userId, payment);
  return Response.json({ ok: true });
});
