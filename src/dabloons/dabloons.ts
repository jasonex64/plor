// Dabloons, Plor's currency (docs/milestones/M34-dabloons.md): what a player is due, written once into
// private.dabloon_ledger, whose sum, less what they have spent (shop.ts), is their balance. The server alone decides what is paid, from the runs; nothing
// schedules it, as nothing schedules the points ledger (DECISIONS.md, Points ledger): the app asks on opening and after a game.
import { DABLOONS } from "@/config/tunables";
import { circleSql, memberSql } from "@/friends/circle";
import { settleRuns } from "@/game/ledger";
import { settleLetterValuesRuns } from "@/game/letter-values-places";
import { getStreak } from "@/game/streak";
import { FINISHED } from "@/game/status";
import { settleSubstringRuns } from "@/game/substring-places";
import type { Db } from "@/lib/db";
import { GAMES } from "@/platform/game";
import { doneMissions, type MissionId } from "./missions";
import { balanceSql } from "./shop";

export type PaymentReason = "daily" | "all_games" | WeeklyReason | `mission_${MissionId}`;
type WeeklyReason = "weekly_friends" | "weekly_group";
// A weekly payment's day, and a mission's (missions.ts), is its week's Monday.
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
  due.push(...(await weeklyPay(db, userId, from)));
  for (const { id, monday, pay } of await doneMissions(db, userId, from)) due.push({ reason: `mission_${id}`, day: monday, amount: pay });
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
    `select ${balanceSql("$1")} as balance,
            coalesce(jsonb_agg(jsonb_build_object('id', l.id, 'reason', l.reason, 'day', l.day, 'amount', l.amount) order by l.id)
              filter (where l.id > coalesce((select payment_id from private.dabloon_seen where user_id = $1), 0)), '[]') as unseen
     from private.dabloon_ledger l where l.user_id = $1`,
    [userId],
  );
  return rows[0];
}

// What the last closed week, Monday to Sunday by puzzle day, pays the player, paid already or not (34c): one payment for their best place on
// any friends board, one game's week, and one for their best on any group's, however many groups they are in. A board counts
// who scored on it, and pays only with enough of them; equal points share the better place. A friend made after the week ended
// isn't on it, and a group's member has only the points from the day they joined (M12 12d). from: a week that ended before it pays nothing.
async function weeklyPay(db: Db, userId: string, from: string): Promise<Omit<Payment, "id">[]> {
  const { rows: weeks } = await db.query<{ monday: string; next: string }>(
    // docs/DECISIONS.md, Log 2026-10-22: weeks run Monday to Sunday
    "select (this.monday - 7)::text as monday, this.monday::text as next from (select date_trunc('week', private.today()::timestamp)::date as monday) this where this.monday > $1::date",
    [from],
  );
  if (weeks.length === 0) return [];
  const { monday, next } = weeks[0];
  // Every player's runs have their points before the places are read; the week is read first, so it is closed for these too.
  await settleRuns(db);
  await settleSubstringRuns(db);
  await settleLetterValuesRuns(db);
  const { rows } = await db.query<{ reason: WeeklyReason; place: number }>(
    `with player as (
       select 'weekly_friends' as reason, null::uuid as board, c.user_id, $2::date as since from (${circleSql("$1", "$3")}) c
       union all
       select 'weekly_group', m.group_id, m.user_id, private.day_of(m.joined_at) from private.group_member m where ${memberSql("$1", "m.group_id")}
     ), scored as (
       select p.reason, p.board, l.game_id, p.user_id, sum(l.points) as points
       from player p join private.points_ledger l on l.user_id = p.user_id and l.puzzle_date >= greatest(p.since, $2::date) and l.puzzle_date < $3::date
       group by p.reason, p.board, l.game_id, p.user_id having sum(l.points) > 0
     ), placed as (
       select s.reason, s.user_id, rank() over (partition by s.reason, s.board, s.game_id order by s.points desc) as place,
              count(*) over (partition by s.reason, s.board, s.game_id) as players
       from scored s
     )
     select p.reason, min(p.place)::int as place from placed p
     where p.user_id = $1 and p.players >= $4
     group by p.reason order by p.reason`,
    [userId, monday, next, DABLOONS.weeklyPlayers],
  );
  return rows.map(({ reason, place }) => ({ reason, day: monday, amount: DABLOONS.weekly[Math.min(place, DABLOONS.weekly.length) - 1] }));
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
