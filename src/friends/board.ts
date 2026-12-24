// Friends today (docs/milestones/M07-friends-and-live-board.md, 7c; docs/milestones/M29-declutter.md): each friend and the games
// they have finished today, in one list for every game. Never a score, a place or an answer: points are the leaderboards'
// (the human, 2026-12-24). That a friend has finished a game shows before the viewer has played it, as the icons on their
// comments do.
import type { Db } from "@/lib/db";
import { FINISHED } from "@/game/status";
import { inOrder, playedSql } from "@/comments/comments";
import { circleSql } from "./circle";
import type { Friend } from "./friends";
import { BOARD_GAMES, type BoardGame } from "./leaderboard";

// played: the games the friend has finished today, in the app's order.
export type BoardFriend = Friend & { played: BoardGame[] };
// games: those with an approved day today, the icons each row shows.
export type Board = { date: string; games: BoardGame[]; friends: BoardFriend[] };

export async function getBoard(db: Db, viewerId: string): Promise<Board> {
  const { rows: today } = await db.query<{ date: string; games: BoardGame[] }>(
    `select private.today()::text as date,
            array(select p.game_id from private.puzzle p where p.puzzle_date = private.today() and p.game_id = any($1::text[])) as games`,
    [BOARD_GAMES],
  );
  const { date, games } = today[0];
  // The viewer's favourites first, then the rest, each part by name (M24 24c, answer 19). The star itself isn't sent:
  // the card only orders by it.
  const { rows: friends } = await db.query<BoardFriend>(
    `select pr.username::text as username, coalesce(pr.display_name, pr.username::text) as name, ${playedSql("c.user_id", "$2::date", "$3")} as played
     from (${circleSql("$1")}) c
     join private.profile pr on pr.user_id = c.user_id
     join private.friendship f on f.user_a = least($1::uuid, c.user_id) and f.user_b = greatest($1::uuid, c.user_id)
     where c.user_id <> $1
     order by case when f.user_a = $1 then f.favourite_of_a else f.favourite_of_b end desc,
              lower(coalesce(pr.display_name, pr.username::text)), pr.username`,
    [viewerId, date, FINISHED],
  );
  return { date, games: inOrder(games), friends: friends.map((f) => ({ ...f, played: inOrder(f.played) })) };
}
