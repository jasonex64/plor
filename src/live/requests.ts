// What the live routes share (docs/milestones/M33-33b-rooms.md).
import { readServerEnv } from "@/config/env";
import { createAuthClient, currentUserId } from "@/lib/auth";
import { hashKey, takeAttempt } from "@/lib/auth-limits";
import { getPool } from "@/lib/db";
import { checkProtocol, readJsonObject } from "@/lib/http";
import { verifyTurnstile } from "@/lib/turnstile";
import { matchFor, type Row } from "./matches";
import { readCode } from "./read";
import { requireSeat, roomFor, type Seat, type Visitor } from "./rooms";
import { requireSeatHash, seatToken } from "./seat-token";

// Someone making or joining a room: their seat token, and their account when signed in. Signed out, the bot check runs
// first and fails closed, so no room or seat is made without one or the other.
export async function newcomer(body: Record<string, unknown>): Promise<{ token: string; visitor: Visitor }> {
  const userId = await currentUserId(await createAuthClient());
  if (!userId) {
    const { secretKey, allowedHostnames } = readServerEnv().turnstile;
    await verifyTurnstile(typeof body.turnstileToken === "string" ? body.turnstileToken : null, secretKey, allowedHostnames);
  }
  const token = await seatToken();
  return { token, visitor: { hash: hashKey(token), userId } };
}

// A request from someone in the room it names.
export async function fromSeat(request: Request): Promise<{ body: Record<string, unknown>; seat: Seat }> {
  checkProtocol(request);
  const body = await readJsonObject(request);
  const seat = await requireSeat(getPool(), await requireSeatHash(), readCode(body.code));
  return { body, seat };
}

// The same, for one that writes: a seat's messages, names and drawings are counted together.
export async function writeFromSeat(request: Request): Promise<{ body: Record<string, unknown>; seat: Seat }> {
  const from = await fromSeat(request);
  await takeAttempt(getPool(), "live_write", String(from.seat.playerId));
  return from;
}

// The room as this seat may see it. held: its match, where the request has just read or changed it: a match's state is most
// of what a reply reads from the database, and every page asks again at every change.
export async function roomReply(seat: Seat, held?: Row | null): Promise<Response> {
  const { url, publishableKey } = readServerEnv().supabase;
  const [room, match] = await Promise.all([roomFor(getPool(), seat, { url, publishableKey }), matchFor(getPool(), seat, held)]);
  return Response.json({ ok: true, room: { ...room, match } });
}
