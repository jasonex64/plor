// Dabloons, Plor's currency (docs/milestones/M34-dabloons.md): what a player is due, written once into
// private.dabloon_ledger, whose sum is their balance. The server alone decides what is paid, from the runs; nothing
// schedules it, as nothing schedules the points ledger (DECISIONS.md, Points ledger): the app asks on opening and after a game.
import { DABLOONS } from "@/config/tunables";
import { getStreak } from "@/game/streak";
import { FINISHED } from "@/game/status";
import type { Db } from "@/lib/db";
import { GAMES } from "@/platform/game";

export type PaymentReason = "daily" | "all_games";
export type Payment = { id: number; reason: PaymentReason; day: string; amount: number };
// unseen: the payments no pop-up has shown yet, oldest first; the balance has them in it already.
export type Dabloons = { balance: number; unseen: Payment[] };

// Pays what is due and reads the balance. A day's daily amount follows the streak as it stood on that day, so it comes out the
// same whenever it is asked for. from: the first day that pays.
export async function collectDabloons(db: Db, userId: string, from: string = DABLOONS.from): Promise<Dabloons> {
  const { rows: days } = await db.query<{ day: string; daily: boolean; all_games: boolean }>(
    `select s.puzzle_date::text as day,
            not coalesce(bool_or(l.reason = 'daily'), false) as daily,
            count(distinct s.game_id) = $4 and not coalesce(bool_or(l.reason = 'all_games'), false) as all_games
     from private.run_status s
     left join private.dabloon_ledger l on l.user_id = s.user_id and l.day = s.puzzle_date and l.reason in ('daily', 'all_games')
     where s.user_id = $1 and s.puzzle_date >= $2::date and s.status = any($3::text[])
     group by s.puzzle_date order by s.puzzle_date`,
    [userId, from, FINISHED, GAMES.length],
  );
  const due: Omit<Payment, "id">[] = [];
  for (const { day, daily, all_games } of days) {
    if (daily) {
      const streak = await getStreak(db, userId, day);
      due.push({ reason: "daily", day, amount: DABLOONS.daily[Math.min(streak, DABLOONS.daily.length) - 1] });
    }
    if (all_games) due.push({ reason: "all_games", day, amount: DABLOONS.allGames });
  }
  // One statement, oldest first: a second request at the same moment waits here for the first, then adds nothing.
  if (due.length > 0) {
    await db.query(
      `insert into private.dabloon_ledger (user_id, reason, day, amount)
       select $1, d.reason, d.day, d.amount from jsonb_to_recordset($2::jsonb) as d(reason text, day date, amount integer)
       on conflict (user_id, reason, day) do nothing`,
      [userId, JSON.stringify(due)],
    );
  }
  const { rows } = await db.query<Dabloons>(
    `select coalesce(sum(l.amount), 0)::int as balance,
            coalesce(jsonb_agg(jsonb_build_object('id', l.id, 'reason', l.reason, 'day', l.day, 'amount', l.amount) order by l.id)
              filter (where l.id > coalesce((select payment_id from private.dabloon_seen where user_id = $1), 0)), '[]') as unseen
     from private.dabloon_ledger l where l.user_id = $1`,
    [userId],
  );
  return rows[0];
}

// A pop-up has shown the player's payments up to this one. Only their own count, and what they've seen never goes back.
export async function markDabloonsSeen(db: Db, userId: string, paymentId: number): Promise<void> {
  await db.query(
    `insert into private.dabloon_seen (user_id, payment_id)
     select user_id, max(id) from private.dabloon_ledger where user_id = $1 and id <= $2 group by user_id
     on conflict (user_id) do update set payment_id = greatest(dabloon_seen.payment_id, excluded.payment_id)`,
    [userId, paymentId],
  );
}
