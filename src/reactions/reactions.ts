// Reactions on comments (docs/milestones/M08-comments-and-reactions.md, 8b; D2, D3; docs/milestones/M29-declutter.md): one per
// player per comment, from a fixed set. Like posting, a player reacts only on today, once they have finished a game (D6),
// whichever game the comment's author played, and sees only their own reactions and their friends', or on a group's comment
// its members' (M10 10d, G4).
import { DatabaseError, type Pool } from "pg";
import { REACTIONS } from "@/config/tunables";
import { seesCommentReactionSql, seesCommentSql } from "@/friends/circle";
import { FINISHED } from "@/game/status";
import type { Db } from "@/lib/db";
import { AppError } from "@/lib/http";
import { log } from "@/lib/log";
import { STATUS } from "@/lib/status";

export type Emoji = (typeof REACTIONS)[number];

// What the viewer sees on one comment: how many of each emoji, in the set's order and only those used, and their own.
// names: the others who used that emoji, by the name the app shows them by, A to Z; the viewer's own is mine
// (docs/milestones/M20-design-rules-and-clean-up.md, 20j, answers 28 and 52).
export type Reactions = { counts: { emoji: Emoji; count: number; names: string[] }[]; mine: Emoji | null };

export const NO_REACTIONS: Reactions = { counts: [], mine: null };

// null removes the player's reaction; the page sends it when they tap the one they already chose.
export function readEmoji(input: unknown): Emoji | null {
  if (input === null) return null;
  if (!REACTIONS.includes(input as Emoji)) throw new AppError("bad_request", STATUS.badRequest, "emoji");
  return input as Emoji;
}

// Sets the player's reaction on a comment, replacing any other they had there, or removes it (emoji null). The page
// names the day it shows, as when posting a comment. One transaction, because plor_app can't update a reaction: a
// replace deletes the old one and inserts the new one.
export async function setReaction(pool: Pool, userId: string, date: string, commentId: string, emoji: Emoji | null): Promise<void> {
  const client = await pool.connect();
  let broken = false;
  try {
    await client.query("begin");
    // The day, the finished game and the comment are checked in the statement that deletes, so midnight can't fall
    // between a check and the delete. The comment is one the player can see (their own or a friend's, or one in a group
    // they're in), on that day.
    const { rows } = await client.query<{ today: string; past: boolean; finished: boolean; comment_id: string | null }>(
      `with day as (
         select private.today() as today,
                exists (select from private.run_status s where s.user_id = $1 and s.puzzle_date = private.today() and s.status = any($4::text[])) as finished
       ), target as (
         select c.id from private.comment c where c.id = $3::bigint and c.puzzle_date = $2::date and ${seesCommentSql("$1", "c")}
       ), removed as (
         delete from private.reaction r using day, target t
         where day.today = $2::date and day.finished and r.user_id = $1 and r.comment_id = t.id
       )
       select day.today::text as today, $2::date < day.today as past, day.finished, t.id::text as comment_id
       from day left join target t on true`,
      [userId, date, commentId, FINISHED],
    );
    const row = rows[0];
    if (row.past) throw new AppError("day_past", STATUS.conflict);
    if (date !== row.today) throw new AppError("bad_request", STATUS.badRequest, "date");
    if (!row.finished) throw new AppError("not_finished", STATUS.conflict);
    // Someone else's comment the player can't see is the same 404 as a missing one, like deleting (8a).
    if (row.comment_id === null) throw new AppError("comment_not_found", STATUS.notFound);

    if (emoji !== null) {
      // Still today: midnight may have passed since the check above. The game is the comment's own, as the table asks.
      const { rowCount } = await client.query(
        `insert into private.reaction (user_id, game_id, puzzle_date, comment_id, emoji)
         select $1, c.game_id, c.puzzle_date, c.id, $3 from private.comment c where c.id = $2::bigint and private.today() = c.puzzle_date`,
        [userId, row.comment_id, emoji],
      );
      if (rowCount === 0) throw new AppError("day_past", STATUS.conflict);
    }
    await client.query("commit");
  } catch (err) {
    // A rollback that fails too leaves the connection in an unknown state: it's logged and the client destroyed rather
    // than returned to the pool (node-postgres, Pool: release(true)), and the original error is the one thrown.
    try {
      await client.query("rollback");
    } catch (rollbackErr) {
      broken = true;
      log.error("rollback failed", { error: String(rollbackErr) });
    }
    // Another tab stored this player's reaction first (the unique index), or a member's leaving took the comment's rows
    // while this replaced one (a deadlock the database broke): a message to try again, not a 500 (19b).
    if (err instanceof DatabaseError && err.code === "23505" && err.constraint === "reaction_one_per_comment") {
      throw new AppError("reaction_changed", STATUS.conflict);
    }
    if (err instanceof DatabaseError && err.code === "40P01") throw new AppError("busy", STATUS.conflict);
    throw err;
  } finally {
    client.release(broken);
  }
}

type CountRow = { target: string; emoji: Emoji; count: number; mine: boolean; names: string[] };

// The others who used an emoji, from the same rows as its count, so only people the viewer can see: by the name the app
// shows (a display name, else the username), A to Z (M20 20j, answers 28 and 52).
const NAMES_SQL = `coalesce(array_agg(coalesce(p.display_name, p.username::text) order by lower(coalesce(p.display_name, p.username::text)))
                    filter (where r.user_id <> $1), '{}') as names`;

// Reactions on each of these comments, by comment ID.
export async function commentReactions(db: Db, viewerId: string, commentIds: string[]): Promise<Map<string, Reactions>> {
  const { rows } = await db.query<CountRow>(
    `select r.comment_id::text as target, r.emoji, count(*)::int as count, bool_or(r.user_id = $1) as mine, ${NAMES_SQL}
     from private.reaction r join private.comment c on c.id = r.comment_id join private.profile p on p.user_id = r.user_id
     where r.comment_id = any($2::bigint[]) and ${seesCommentReactionSql("$1", "c", "r.user_id")}
     group by r.comment_id, r.emoji`,
    [viewerId, commentIds],
  );
  return summarize(rows);
}

function summarize(rows: CountRow[]): Map<string, Reactions> {
  const byTarget = new Map<string, Reactions>();
  const sorted = rows.toSorted((x, y) => REACTIONS.indexOf(x.emoji) - REACTIONS.indexOf(y.emoji));
  for (const r of sorted) {
    const reactions = byTarget.get(r.target) ?? { counts: [], mine: null };
    reactions.counts.push({ emoji: r.emoji, count: r.count, names: r.names });
    if (r.mine) reactions.mine = r.emoji;
    byTarget.set(r.target, reactions);
  }
  return byTarget;
}
