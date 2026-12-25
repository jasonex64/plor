// A browser's seat in live rooms (docs/milestones/M33-33b-rooms.md, "How a player without an account is let in", 1): a
// random token in a cookie sent only to /api/live, made and shaped as guest play's is, and gone after a day. Only its hash
// reaches the database. It gives nothing but the seats it was used to take; signed-in players hold one too.
import { cookies } from "next/headers";
import { LIVE_COOKIE_SECONDS } from "@/config/tunables";
import { hashKey } from "@/lib/auth-limits";
import { newGuestToken, readTokenCookie } from "@/lib/guest-token";
import { AppError } from "@/lib/http";
import { STATUS } from "@/lib/status";

const SEAT_COOKIE = "plor_seat";

// The hash of the token this browser holds. Without one it has no seat in any room.
export async function requireSeatHash(): Promise<string> {
  const token = await readTokenCookie(SEAT_COOKIE);
  if (!token) throw new AppError("no_seat", STATUS.notFound);
  return hashKey(token);
}

// For making or joining: the browser's own token, or a new one.
export const seatToken = async (): Promise<string> => (await readTokenCookie(SEAT_COOKIE)) ?? newGuestToken();

export async function setSeatCookie(token: string): Promise<void> {
  (await cookies()).set(SEAT_COOKIE, token, { httpOnly: true, secure: true, sameSite: "lax", path: "/api/live", maxAge: LIVE_COOKIE_SECONDS });
}
