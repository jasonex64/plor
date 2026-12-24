import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { checkProtocol, handle } from "@/lib/http";
import { getFeedPage, readFeedCursor } from "@/comments/feed-page";

// A page of the endless feed: comments, newest first (docs/milestones/M16-16f-the-shared-pieces.md, 16f-4;
// docs/milestones/M29-declutter.md). `?cursor=` is the previous page's `next`, kept as it came; none gives the first page. Today's feed and the
// right column's read it (src/app/feed.tsx, 16f-5), which replaced the whole-day /api/feed.
export const GET = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  const cursor = readFeedCursor(new URL(request.url).searchParams.get("cursor"));
  return Response.json({ ok: true, feed: await getFeedPage(getPool(), userId, cursor) });
});
