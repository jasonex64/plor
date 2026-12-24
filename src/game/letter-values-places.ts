// What runs of Tilt scored (docs/milestones/M28-letter-values.md, 28d): their ledger rows once their day is closed, and the points
// the boards and the feed show. The points are always letterValuesPoints', from how many guesses the win took; a run not
// won, or won only after its day's midnight, scores 0 (DECISIONS.md, Points ledger).
import type { Db } from "@/lib/db";
import { LETTER_VALUES } from "@/platform/game";
import { letterValuesPoints } from "./letter-values-scoring";

type RunGuesses = { user_id: string; date: string; guesses: number; won: boolean };

// Each run's counted guesses, and whether one won it in time; where picks the runs. No guess follows a win, so a won run's
// count is how many the win took.
const runsSql = (where: string) => `
  select r.user_id::text, r.puzzle_date::text as date, count(g.guess_no)::int as guesses,
         coalesce(bool_or(g.total = (p.content -> 'target')::int and private.day_of(g.created_at) = r.puzzle_date), false) as won
  from private.run r
  join private.puzzle p on p.game_id = r.game_id and p.puzzle_date = r.puzzle_date
  left join private.letter_guess g on g.user_id = r.user_id and g.game_id = r.game_id and g.puzzle_date = r.puzzle_date
  where r.game_id = $1 and ${where}
  group by r.user_id, r.puzzle_date`;

const points = (run: RunGuesses) => (run.won ? letterValuesPoints(run.guesses) : 0);

// Writes the missing rows for every run on a closed day, and returns how many it wrote. A run still open at its midnight can be
// won later, but scores 0 for its day, so its row is final. bonus is 0, as Fragments' (src/game/substring-places.ts).
export async function settleLetterValuesRuns(db: Db): Promise<number> {
  const { rows } = await db.query<RunGuesses>(
    runsSql(`r.puzzle_date < private.today()
       and not exists (select from private.points_ledger l
                       where l.user_id = r.user_id and l.game_id = r.game_id and l.puzzle_date = r.puzzle_date)`),
    [LETTER_VALUES.id],
  );
  if (rows.length === 0) return 0;
  const { rowCount } = await db.query(
    `insert into private.points_ledger (user_id, game_id, puzzle_date, points, bonus)
     select r.user_id, $1, r.puzzle_date, r.points, 0
     from unnest($2::uuid[], $3::date[], $4::int[]) as r(user_id, puzzle_date, points)
     on conflict (user_id, game_id, puzzle_date) do nothing`,
    [LETTER_VALUES.id, rows.map((r) => r.user_id), rows.map((r) => r.date), rows.map(points)],
  );
  return rowCount!;
}

// The points of these runs (their players and days, in step), by "userId:date", as runTotals gives Fragments'.
export async function letterValuesTotals(db: Db, userIds: string[], dates: string[]): Promise<Map<string, number>> {
  const { rows } = await db.query<RunGuesses>(runsSql("(r.user_id, r.puzzle_date) in (select * from unnest($2::uuid[], $3::date[]))"), [LETTER_VALUES.id, userIds, dates]);
  return new Map(rows.map((r) => [`${r.user_id}:${r.date}`, points(r)]));
}
