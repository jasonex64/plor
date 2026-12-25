// How live matches ended for the accounts in them, for a profile's "Live games" (docs/milestones/M33-33f-friends-in-live.md).
import type { Db } from "@/lib/db";

// won: first, or tied for it.
export type LiveRecord = { played: number; won: number };

// Keeps a match that has reached its end: everyone signed in and still in the room, by the place their score gives, as the
// final scores show it (src/app/live/match-end.tsx). One account in two seats has the better one.
export async function keepResult(db: Db, matchId: string, game: string, players: { id: number; score: number }[]): Promise<void> {
  const places = players.map((p) => 1 + players.filter((o) => o.score > p.score).length);
  await db.query(
    `insert into private.live_result (match_id, user_id, game, place, players)
     select $1, p.user_id, $2, min(s.place), $5 from unnest($3::bigint[], $4::int[]) as s (id, place)
     join private.live_player p on p.id = s.id where p.user_id is not null and p.gone is null group by p.user_id`,
    [matchId, game, players.map((p) => p.id), places, players.length],
  );
}

export async function liveRecord(db: Db, userId: string): Promise<LiveRecord> {
  const { rows } = await db.query<LiveRecord>(
    "select count(*)::int as played, count(*) filter (where place = 1)::int as won from private.live_result where user_id = $1",
    [userId],
  );
  return rows[0];
}
