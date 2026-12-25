// The endless feed's data (docs/milestones/M16-16f-the-shared-pieces.md, 16f-4; docs/milestones/M29-declutter.md, the human,
// 2026-12-24: "The feed should just be like comments"): the friends thread's comments and each of the viewer's groups'
// (the reports filter, seesCommentSql), newest first, a page at a time from today back through earlier days, each with the
// games its author finished that day. Never a score. Today's feed screen reads it (src/app/feed.tsx).
import { FEED_PAGE_SIZE } from "@/config/tunables";
import type { FrameId } from "@/dabloons/frames";
import { seesCommentSql } from "@/friends/circle";
import type { BoardGame } from "@/friends/leaderboard";
import { FINISHED } from "@/game/status";
import type { Db } from "@/lib/db";
import { AppError } from "@/lib/http";
import { NO_REACTIONS, commentReactions, type Reactions } from "@/reactions/reactions";
import { STATUS } from "@/lib/status";
import { inOrder, playedSql } from "./comments";

// at is when it was posted, as the cursor holds it; date is its puzzle day, for the date lines. mine: the viewer's own.
export type FeedItem = {
  id: string;
  date: string;
  at: string;
  username: string;
  name: string;
  // The shop's frame the author wears, round the comment (M34 34i).
  frame: FrameId | null;
  mine: boolean;
  body: string;
  // The games the author finished that day.
  played: BoardGame[];
  // The group whose thread the comment is in, or null for the friends thread.
  group: { id: string; name: string } | null;
  reactions: Reactions;
};

// next is the cursor for the page after this one, or null when there is none. The client holds it as it is. today and
// playedToday are the server's day and the games the viewer has finished on it, so the screen knows where the date lines
// start, whether the viewer may post and react (one finished game or more), and what icons a comment they post will
// have, without guessing from its own clock or from what it has loaded.
export type FeedPage = { items: FeedItem[]; next: string | null; today: string; playedToday: BoardGame[] };

// Where a page starts: after the comment with this time and ID, in the feed's order; the ID keeps two with one time apart.
type Cursor = { at: string; id: string };

const AT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/;
const ID = /^[1-9]\d{0,17}$/;

export function encodeCursor(c: Cursor): string {
  return Buffer.from(JSON.stringify([c.at, c.id])).toString("base64url");
}

// The cursor as the client sent it back; anything else is refused before the database.
export function readFeedCursor(input: string | null): Cursor | null {
  if (input === null) return null;
  let parts: unknown;
  try {
    parts = JSON.parse(Buffer.from(input, "base64url").toString("utf8"));
  } catch {
    throw new AppError("bad_request", STATUS.badRequest, "cursor");
  }
  if (!Array.isArray(parts)) throw new AppError("bad_request", STATUS.badRequest, "cursor");
  // Exactly these two parts: a missing one fails its own check below, an extra one fails here.
  const [at, id, ...extra] = parts;
  if (extra.length > 0) throw new AppError("bad_request", STATUS.badRequest, "cursor");
  if (typeof at !== "string" || !AT.test(at) || Number.isNaN(Date.parse(at))) throw new AppError("bad_request", STATUS.badRequest, "cursor");
  if (typeof id !== "string" || !ID.test(id)) throw new AppError("bad_request", STATUS.badRequest, "cursor");
  return { at, id };
}

type Row = Omit<FeedItem, "group" | "reactions"> & { group_id: string | null; group_name: string | null };

// One page, in a single statement so the database decides where it ends. $1 viewer, $2 the finished statuses, $3 and $4
// the cursor (null for the first page), $5 how many rows to read: one more than a page, to know whether another exists.
// The page is cut before each author's games are looked up. The day bound is only to skip what can't come before the
// cursor: a comment is posted on or after the start of its puzzle day, so its day is no later than the cursor's.
const PAGE_SQL = `
  select c.id::text as id, c.puzzle_date::text as date,
         to_char(c.created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') as at,
         p.username::text as username, coalesce(p.display_name, p.username::text) as name, p.frame, c.user_id = $1::uuid as mine,
         c.body, ${playedSql("c.user_id", "c.puzzle_date", "$2")} as played, g.id::text as group_id, g.name as group_name
  from (
    select c.* from private.comment c
    where ${seesCommentSql("$1", "c")}
      and not exists (select from private.comment_report r where r.comment_id = c.id and r.reporter_id = $1)
      and ($3::timestamptz is null
           or (c.puzzle_date <= private.day_of($3::timestamptz) and (c.created_at, c.id) < ($3::timestamptz, $4::bigint)))
    order by c.created_at desc, c.id desc
    limit $5
  ) c
  join private.profile p on p.user_id = c.user_id
  left join private.player_group g on g.id = c.group_id
  order by c.created_at desc, c.id desc`;

export async function getFeedPage(db: Db, viewerId: string, cursor: Cursor | null): Promise<FeedPage> {
  const { rows: read } = await db.query<Row>(PAGE_SQL, [viewerId, FINISHED, cursor?.at ?? null, cursor?.id ?? null, FEED_PAGE_SIZE + 1]);
  const rows = read.slice(0, FEED_PAGE_SIZE);
  const { rows: day } = await db.query<{ today: string; played: BoardGame[] }>(
    `select private.today()::text as today, ${playedSql("$1", "private.today()", "$2")} as played`,
    [viewerId, FINISHED],
  );
  const last = rows.at(-1);
  const next = read.length > FEED_PAGE_SIZE ? encodeCursor({ at: last!.at, id: last!.id }) : null;
  const reactions = await commentReactions(db, viewerId, rows.map((r) => r.id));
  const items = rows.map(
    ({ group_id, group_name, played, ...r }): FeedItem => ({
      ...r,
      played: inOrder(played),
      group: group_id === null ? null : { id: group_id, name: group_name! },
      reactions: reactions.get(r.id) ?? NO_REACTIONS,
    }),
  );
  return { items, next, today: day[0].today, playedToday: inOrder(day[0].played) };
}
