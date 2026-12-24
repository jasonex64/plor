import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { AppError, checkProtocol, handle, readJsonObject } from "@/lib/http";
import { readCommentId } from "@/comments/comments";
import { isCalendarDate } from "@/content/puzzle";
import { readEmoji, setReaction } from "@/reactions/reactions";
import { STATUS } from "@/lib/status";

// Sets, replaces or removes (emoji null) the signed-in player's reaction on a comment (docs/milestones/
// M08-comments-and-reactions.md, 8b): on the day the page shows, which must be today, once the player has finished a
// game. The reactor comes from the verified session, never from the body.
export const POST = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  const { date, comment, emoji } = await readJsonObject(request);
  if (!isCalendarDate(date)) throw new AppError("bad_request", STATUS.badRequest, "date");
  await setReaction(getPool(), userId, date, readCommentId(comment), readEmoji(emoji));
  return Response.json({ ok: true });
});
