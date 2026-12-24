// Comments on a day of a game (docs/milestones/M08-comments-and-reactions.md, 8a; each game has its own thread, M16 16f-3): seen by the author and their
// friends; a day's thread only once the viewer's own run that day is over, since comments talk about answers; past
// days read-only, and shown even if the viewer never played them (D6). The length rule is the database's check (D1).
// A comment the viewer reported is hidden from them (8c, D5). Each group has its own thread per day, which its members
// share, with the same rules (docs/milestones/M10-groups.md, 10d; G4).
import { DatabaseError } from "pg";
import { memberSql, seesCommentSql } from "@/friends/circle";
import { FINISHED, type RunStatus } from "@/game/status";
import type { BoardGame } from "@/friends/leaderboard";
import type { Db } from "@/lib/db";
import { AppError } from "@/lib/http";
import { LETTER_VALUES } from "@/platform/game";
import { NO_REACTIONS, commentReactions, type Reactions } from "@/reactions/reactions";
import { STATUS } from "@/lib/status";

// username identifies the author (the page offers Delete on the viewer's own); name is the display name if set,
// else the username (M07 7a). reactions are the viewer's own and their friends' (8b).
export type Comment = { id: string; username: string; name: string; body: string; createdAt: string; reactions: Reactions };

// comments is null while the thread is hidden from the viewer. canPost: the day is today and the viewer's run
// is over.
export type Thread = { date: string; canPost: boolean; comments: Comment[] | null };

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

export type CommentRow = { id: string; username: string; name: string; body: string; created_at: Date };

// True when the thread is the friends thread (the parameter is null) or a group the player ($1) is in.
const inThreadSql = (group: string) => `(${group}::uuid is null or ${memberSql("$1", `${group}::uuid`)})`;

// A day's thread of a game, oldest first: the friends thread, or a group's (its ID, which the route checks). date is a
// calendar date (the route checks it); none means today. A group the viewer isn't in is the group page's 404.
export async function getThread(db: Db, viewerId: string, game: BoardGame, date: string | null, group: string | null): Promise<Thread> {
  const { rows: day } = await db.query<{ date: string; today: boolean; future: boolean; status: RunStatus | null; member: boolean }>(
    `select d::text as date, d = private.today() as today, d > private.today() as future,
            (select status from private.run_status where user_id = $1 and game_id = $2 and puzzle_date = d) as status,
            ${inThreadSql("$4")} as member
     from (select coalesce($3::date, private.today()) as d) as day`,
    [viewerId, game, date, group],
  );
  const { today, future, status, member } = day[0];
  if (!member) throw new AppError("group_not_found", STATUS.notFound);
  if (future) throw new AppError("bad_request", STATUS.badRequest, "date");
  const finished = status !== null && FINISHED.includes(status);
  // Today's thread waits for the viewer's run to end. So does a past day's while the viewer's run that day is still
  // going, since a run started before midnight can be played to its end after it (DECISIONS.md, Game 1, Timer); a
  // past day the viewer never played is shown (D6). A run of Tilt that wasn't won is never over and can't be found again
  // after its midnight, so its past day is shown too (M28 28d).
  const playable = status !== null && !finished && game !== LETTER_VALUES.id;
  if (today ? !finished : playable) return { date: day[0].date, canPost: false, comments: null };

  const { rows } = await db.query<CommentRow>(
    `select c.id::text as id, p.username::text as username, coalesce(p.display_name, p.username::text) as name, c.body, c.created_at
     from private.comment c
     join private.profile p on p.user_id = c.user_id
     where c.game_id = $2 and c.puzzle_date = $3::date and c.group_id is not distinct from $4::uuid
       and ${seesCommentSql("$1", "c")}
       and not exists (select from private.comment_report r where r.comment_id = c.id and r.reporter_id = $1)
     order by c.created_at, c.id`,
    [viewerId, game, day[0].date, group],
  );
  const reactions = await commentReactions(db, viewerId, rows.map((r) => r.id));
  return { date: day[0].date, canPost: today, comments: rows.map((r) => toComment(r, reactions.get(r.id) ?? NO_REACTIONS)) };
}

// Posts to today's thread of a game: the friends thread, or a group's (its ID, which the route checks). The page names the day
// it shows, so a page left open past midnight can't post to the new day by mistake. The day, the finished run and the
// membership are checked in the insert itself, so midnight can't slip between a check and the write; a member removed
// in between fails the database's membership check (G4).
export async function postComment(db: Db, userId: string, game: BoardGame, date: string, body: string, group: string | null): Promise<Comment> {
  let rows: (CommentRow & { today: string; past: boolean; member: boolean })[];
  try {
    ({ rows } = await db.query<CommentRow & { today: string; past: boolean; member: boolean }>(
      `with day as (
         select private.today() as today,
                (select status from private.run_status where user_id = $1 and game_id = $2 and puzzle_date = private.today()) as status,
                ${inThreadSql("$6")} as member
       ), added as (
         insert into private.comment (user_id, game_id, puzzle_date, body, group_id)
         select $1, $2, day.today, $4, $6::uuid from day where day.member and day.today = $3::date and day.status = any($5::text[])
         returning id, user_id, body, created_at
       )
       select day.today::text as today, $3::date < day.today as past, day.member, a.id::text as id, p.username::text as username,
              coalesce(p.display_name, p.username::text) as name, a.body, a.created_at
       from day
       left join added a on true
       left join private.profile p on p.user_id = a.user_id`,
      [userId, game, date, body, FINISHED, group],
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
  if (row.id !== null) return toComment(row, NO_REACTIONS);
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

// Reports someone else's comment that the player can see now: a friend's, or one in a group they're in, on a day whose
// thread is open to them (as in getThread). It's hidden from them at once, and listed for admins (D5). Reporting it
// again changes nothing. Reporting works on past days too: D6 makes them read-only for talking, and a report isn't
// talking.
export async function reportComment(db: Db, userId: string, id: string): Promise<void> {
  let rows: { own: boolean; visible: boolean }[];
  try {
    ({ rows } = await db.query<{ own: boolean; visible: boolean }>(
      `with target as (
         select c.id, c.user_id = $1 as own,
                case when c.puzzle_date = private.today() then coalesce(s.status = any($3::text[]), false)
                     else s.status is null or s.status = any($3::text[]) or c.game_id = $4 end as visible
         from private.comment c
         left join private.run_status s on s.user_id = $1 and s.game_id = c.game_id and s.puzzle_date = c.puzzle_date
         where c.id = $2 and ${seesCommentSql("$1", "c")}
       ), added as (
         insert into private.comment_report (comment_id, reporter_id)
         select id, $1 from target where not own and visible
         on conflict do nothing
       )
       select own, visible from target`,
      [userId, id, FINISHED, LETTER_VALUES.id],
    ));
  } catch (err) {
    // The comment was deleted between the read and the insert (19b): the same reply as a comment that was already gone.
    if (err instanceof DatabaseError && err.code === "23503" && err.constraint === "comment_report_comment_id_fkey") {
      throw new AppError("comment_not_found", STATUS.notFound);
    }
    throw err;
  }
  // A comment the player can't see is the same 404 as a missing one, like deleting.
  if (!rows[0]?.visible) throw new AppError("comment_not_found", STATUS.notFound);
  if (rows[0].own) throw new AppError("report_own", STATUS.conflict);
}

export function toComment(r: CommentRow, reactions: Reactions): Comment {
  return { id: r.id, username: r.username, name: r.name, body: r.body, createdAt: r.created_at.toISOString(), reactions };
}
