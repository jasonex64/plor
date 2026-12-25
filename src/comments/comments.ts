// A day's comments (docs/milestones/M08-comments-and-reactions.md, 8a; docs/milestones/M29-declutter.md): the friends'
// thread, seen by the author and their friends, and each group's own, which its members share (M10 10d; G4). A comment is
// the day's, not a game's, and shows which games its author has finished that day. Anyone who may see a thread reads it
// before playing (the human, 2026-12-24: "you should be able to see comments for all the games"); posting waits until the
// player has finished a game today, and past days take no new comments (D6), only reactions (canReact). The length rule is the database's check (D1). A
// comment the viewer reported is hidden from them (8c, D5).
import { DatabaseError } from "pg";
import type { FrameId } from "@/dabloons/frames";
import { memberSql, seesCommentSql } from "@/friends/circle";
import type { BoardGame } from "@/friends/leaderboard";
import { FINISHED } from "@/game/status";
import type { Db } from "@/lib/db";
import { AppError } from "@/lib/http";
import { GAMES } from "@/platform/game";
import { NO_REACTIONS, commentReactions, type Reactions } from "@/reactions/reactions";
import { STATUS } from "@/lib/status";

// frame is the shop's frame the author wears, round the comment (M34 34i; a comment just posted has none until the
// thread is read again).
// username identifies the author (the page offers Delete on the viewer's own); name is the display name if set,
// else the username (M07 7a). played: the games the author has finished that day, in the app's order. reactions are the
// viewer's own and their friends' (8b).
export type Comment = { id: string; username: string; name: string; frame: FrameId | null; body: string; createdAt: string; played: BoardGame[]; reactions: Reactions };

// played: the games the viewer has finished that day, so a comment they post shows its icons before the server has it.
// canReact: they have finished one of today's games, whatever day this is. canPost: the same, and the day is today.
export type Thread = { date: string; played: BoardGame[]; canPost: boolean; canReact: boolean; comments: Comment[] };

// The games a player has finished on a day, each an SQL expression; statuses is the parameter holding FINISHED.
export const playedSql = (userId: string, date: string, statuses: string) =>
  `array(select s.game_id from private.run_status s where s.user_id = ${userId} and s.puzzle_date = ${date} and s.status = any(${statuses}::text[]))`;

// Those games in the order the app shows them.
export const inOrder = (played: BoardGame[]): BoardGame[] => GAMES.map((g) => g.id).filter((id) => played.includes(id));

// The text as sent by the browser, trimmed, the form the database requires. Anything that isn't text gets 400, and so
// does text with a NUL character, which Postgres text can't hold (it fails with 22021; 19b).
export function readCommentBody(input: unknown): string {
  if (typeof input !== "string" || input.includes("\0")) throw new AppError("comment_invalid", STATUS.badRequest);
  return input.trim();
}

// A comment ID as the API gives it: a bigint, written in decimal. Anything else is refused before the database.
export function readCommentId(input: unknown): string {
  if (typeof input !== "string" || !/^[1-9]\d{0,17}$/.test(input)) throw new AppError("bad_request", STATUS.badRequest, "id");
  return input;
}

type CommentRow = { id: string; username: string; name: string; frame: FrameId | null; body: string; created_at: Date; played: BoardGame[] };

// True when the thread is the friends thread (the parameter is null) or a group the player ($1) is in.
const inThreadSql = (group: string) => `(${group}::uuid is null or ${memberSql("$1", `${group}::uuid`)})`;

// A day's thread, oldest first: the friends thread, or a group's (its ID, which the route checks). date is a calendar
// date (the route checks it); none means today. A group the viewer isn't in is the group page's 404.
export async function getThread(db: Db, viewerId: string, date: string | null, group: string | null): Promise<Thread> {
  const { rows: day } = await db.query<{ date: string; today: boolean; future: boolean; played: BoardGame[]; can_react: boolean; member: boolean }>(
    `select d::text as date, d = private.today() as today, d > private.today() as future,
            ${playedSql("$1", "d", "$4")} as played,
            cardinality(${playedSql("$1", "private.today()", "$4")}) > 0 as can_react, ${inThreadSql("$3")} as member
     from (select coalesce($2::date, private.today()) as d) as day`,
    [viewerId, date, group, FINISHED],
  );
  const { today, future, played, can_react: canReact, member } = day[0];
  if (!member) throw new AppError("group_not_found", STATUS.notFound);
  if (future) throw new AppError("bad_request", STATUS.badRequest, "date");

  const { rows } = await db.query<CommentRow>(
    `select c.id::text as id, p.username::text as username, coalesce(p.display_name, p.username::text) as name, p.frame, c.body, c.created_at,
            ${playedSql("c.user_id", "c.puzzle_date", "$4")} as played
     from private.comment c
     join private.profile p on p.user_id = c.user_id
     where c.puzzle_date = $2::date and c.group_id is not distinct from $3::uuid
       and ${seesCommentSql("$1", "c")}
       and not exists (select from private.comment_report r where r.comment_id = c.id and r.reporter_id = $1)
     order by c.created_at, c.id`,
    [viewerId, day[0].date, group, FINISHED],
  );
  const reactions = await commentReactions(db, viewerId, rows.map((r) => r.id));
  return { date: day[0].date, played: inOrder(played), canPost: today && canReact, canReact, comments: rows.map((r) => toComment(r, reactions.get(r.id) ?? NO_REACTIONS)) };
}

// Posts to today's thread: the friends thread, or a group's (its ID, which the route checks). The page names the day it
// shows, so a page left open past midnight can't post to the new day by mistake. The day, a finished game and the
// membership are checked in the insert itself, so midnight can't slip between a check and the write; a member removed
// in between fails the database's membership check (G4). The row is tied to one of the author's finished runs, the first
// by ID, as the table asks for a run; nothing shows which.
export async function postComment(db: Db, userId: string, date: string, body: string, group: string | null): Promise<Comment> {
  let rows: (Omit<CommentRow, "id"> & { id: string | null; today: string; past: boolean; member: boolean })[];
  try {
    ({ rows } = await db.query(
      `with day as (
         select private.today() as today, ${playedSql("$1", "private.today()", "$4")} as played, ${inThreadSql("$5")} as member
       ), added as (
         insert into private.comment (user_id, game_id, puzzle_date, body, group_id)
         select $1, (select min(g) from unnest(day.played) as g), day.today, $3, $5::uuid
         from day where day.member and day.today = $2::date and cardinality(day.played) > 0
         returning id, user_id, body, created_at
       )
       select day.today::text as today, $2::date < day.today as past, day.member, day.played, a.id::text as id, p.username::text as username,
              coalesce(p.display_name, p.username::text) as name, p.frame, a.body, a.created_at
       from day
       left join added a on true
       left join private.profile p on p.user_id = a.user_id`,
      [userId, date, body, FINISHED, group],
    ));
  } catch (err) {
    if (err instanceof DatabaseError && err.code === "23514" && err.constraint === "comment_body_format") {
      throw new AppError("comment_invalid", STATUS.badRequest);
    }
    if (err instanceof DatabaseError && err.code === "23503" && err.constraint === "comment_group_member") {
      throw new AppError("group_not_found", STATUS.notFound);
    }
    throw err;
  }
  const row = rows[0];
  if (row.id !== null) return toComment({ ...row, id: row.id }, NO_REACTIONS);
  if (!row.member) throw new AppError("group_not_found", STATUS.notFound);
  if (row.past) throw new AppError("day_past", STATUS.conflict);
  if (date !== row.today) throw new AppError("bad_request", STATUS.badRequest, "date");
  throw new AppError("not_finished", STATUS.conflict);
}

// Deletes the signed-in player's own comment, for everyone and for good (D4). Someone else's is the same 404 as a
// missing one.
export async function deleteComment(db: Db, userId: string, id: string): Promise<void> {
  const { rowCount } = await db.query("delete from private.comment where id = $1 and user_id = $2", [id, userId]);
  if (rowCount === 0) throw new AppError("comment_not_found", STATUS.notFound);
}

// Reports someone else's comment that the player can see: a friend's, or one in a group they're in. It's hidden from
// them at once, and listed for admins (D5). Reporting it again changes nothing. Past days too: D6 closes them
// to new comments, and a report isn't one.
export async function reportComment(db: Db, userId: string, id: string): Promise<void> {
  let rows: { own: boolean }[];
  try {
    ({ rows } = await db.query<{ own: boolean }>(
      `with target as (
         select c.id, c.user_id = $1 as own from private.comment c where c.id = $2 and ${seesCommentSql("$1", "c")}
       ), added as (
         insert into private.comment_report (comment_id, reporter_id)
         select id, $1 from target where not own
         on conflict do nothing
       )
       select own from target`,
      [userId, id],
    ));
  } catch (err) {
    // The comment was deleted between the read and the insert (19b): the same reply as a comment that was already gone.
    if (err instanceof DatabaseError && err.code === "23503" && err.constraint === "comment_report_comment_id_fkey") {
      throw new AppError("comment_not_found", STATUS.notFound);
    }
    throw err;
  }
  // A comment the player can't see is the same 404 as a missing one, like deleting.
  if (!rows[0]) throw new AppError("comment_not_found", STATUS.notFound);
  if (rows[0].own) throw new AppError("report_own", STATUS.conflict);
}

function toComment(r: CommentRow, reactions: Reactions): Comment {
  return { id: r.id, username: r.username, name: r.name, frame: r.frame, body: r.body, createdAt: r.created_at.toISOString(), played: inOrder(r.played), reactions };
}
