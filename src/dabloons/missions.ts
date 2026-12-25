// The weekly missions (docs/milestones/M34-34f-missions.md): three a week, the same for every player, done in live games.
// A live game pays nothing itself (the human, 2026-12-25). Which three follows from the week alone, and how far a player
// is from how their matches ended (private.live_result), so nothing about missions is stored but what they paid
// (dabloons.ts). A match counts for a player signed in and still in the room at its end, as on their profile.
import { DABLOONS, MISSIONS } from "@/config/tunables";
import { circleSql } from "@/friends/circle";
import { getStreak } from "@/game/streak";
import { FINISHED } from "@/game/status";
import type { Db } from "@/lib/db";
import { GAMES as LIVE_GAMES, type Game as LiveGame } from "@/live/game-ids";
import { GAMES, type GameRecord } from "@/platform/game";

// A match the player finished: its puzzle day, and whether someone who was their friend by the end of that week finished it too.
export type Result = { day: string; game: LiveGame; place: number; players: number; friend: boolean };

// need: how many it takes; have: how many of them these results make.
type Rule = { need: number; have: (results: Result[]) => number };
const count = (counts: (result: Result) => boolean, need = 1): Rule => ({ need, have: (results) => results.filter(counts).length });
const different = (what: (result: Result) => string, need: number): Rule => ({ need, have: (results) => new Set(results.map(what)).size });

// Each kind gives the week one mission. A mission that has paid keeps its name, which its payments carry. Adding, removing or
// moving one changes which a week has, last week and this one too, so a player already paid for them may be paid once more.
const KINDS = {
  play: {
    two: count(() => true, 2), // docs/milestones/M34-34f-missions.md, The missions
    days: different((r) => r.day, 2), // docs/milestones/M34-34f-missions.md, The missions
  },
  game: {
    fan: count((r) => r.game === "favorites"),
    planted: count((r) => r.game === "planted"),
    each: different((r) => r.game, LIVE_GAMES.length),
  },
  stretch: {
    friend: count((r) => r.friend),
    podium: count((r) => r.place <= 2), // docs/milestones/M34-34f-missions.md, The missions
    full: count((r) => r.players >= MISSIONS.fullRoom),
    win: count((r) => r.place === 1),
  },
} satisfies Record<keyof typeof MISSIONS.pay, Record<string, Rule>>;
type Kinds = typeof KINDS;
export type MissionId = { [K in keyof Kinds]: keyof Kinds[K] }[keyof Kinds];

const WEEK_MS = 604_800_000; // seven days in ms (docs/DECISIONS.md, Log 2026-10-22: weeks run Monday to Sunday)
type Mission = Rule & { id: MissionId; pay: number };

// The missions of the week that starts on this Monday: each kind takes its own in turn, so none comes two weeks running, and
// as the kinds have 2, 3 and 4 of them, the same three come back after 12 weeks.
export function missionsOf(monday: string): Mission[] {
  const week = Math.floor(Date.parse(`${monday}T00:00:00Z`) / WEEK_MS);
  return (Object.keys(KINDS) as (keyof Kinds)[]).map((kind) => {
    const rules = Object.entries(KINDS[kind]) as [MissionId, Rule][];
    const [id, rule] = rules[week % rules.length];
    return { id, pay: MISSIONS.pay[kind], ...rule };
  });
}

type Week = { monday: string; results: Result[] };

// This week, Monday to Sunday by the site's day, and the one before it, with the matches the player finished in each. Last week's
// is there because a mission done on its last evening may first be asked for after it.
export async function weeksOf(db: Db, userId: string): Promise<{ today: string; left: number; weeks: [Week, Week] }> {
  const { rows } = await db.query<{ today: string; left: number; weeks: [Week, Week] }>(
    // docs/DECISIONS.md, Log 2026-10-22: weeks run Monday to Sunday
    `with this as (select private.today() as today, date_trunc('week', private.today()::timestamp)::date as monday),
     finished as (
       select r.match_id, private.day_of(r.at) as day, date_trunc('week', private.day_of(r.at)::timestamp)::date + 7 as next, r.game, r.place, r.players
       from private.live_result r where r.user_id = $1
     ), result as (
       select m.day, m.game, m.place, m.players,
              exists (select from (${circleSql("$1", "m.next")}) c join private.live_result o on o.user_id = c.user_id and o.match_id = m.match_id
                      where c.user_id <> $1) as friend
       from finished m
     )
     select this.today::text as today, this.monday + 7 - this.today as left,
            (select jsonb_agg(jsonb_build_object('monday', w.monday, 'results',
                      (select coalesce(jsonb_agg(to_jsonb(r)), '[]') from result r where r.day >= w.monday and r.day < w.monday + 7)) order by w.n)
             from (values (0, this.monday), (1, this.monday - 7)) w(n, monday)) as weeks
     from this`,
    [userId],
  );
  return rows[0];
}

// The missions the player has done last week and this one, in that order, paid already or not. from: a week that ended before it pays nothing.
export async function doneMissions(db: Db, userId: string, from: string): Promise<(Mission & { monday: string })[]> {
  const { weeks } = await weeksOf(db, userId);
  return weeks
    .toReversed()
    .filter(({ monday }) => Date.parse(monday) + WEEK_MS > Date.parse(from))
    .flatMap(({ monday, results }) => missionsOf(monday).map((mission) => ({ ...mission, monday, results })))
    .filter(({ have, need, results }) => have(results) >= need);
}

// What the Missions page shows. left: the days until new missions, today one of them. have never goes past need. daily: what
// today's games pay, or null on a day without a puzzle; allGames: the same for finishing every one, null when one has no puzzle.
export type MissionsNow = {
  missions: { id: MissionId; have: number; need: number; pay: number }[];
  left: number;
  daily: { pay: number; played: GameRecord["id"][]; allGames: number | null } | null;
};

export async function readMissions(db: Db, userId: string): Promise<MissionsNow> {
  const { today, left, weeks } = await weeksOf(db, userId);
  const [{ monday, results }] = weeks;
  const { rows } = await db.query<{ puzzles: number; started: boolean; played: GameRecord["id"][] }>(
    `select (select count(*)::int from private.puzzle where puzzle_date = $2::date) as puzzles, count(*) > 0 as started,
            coalesce(array_agg(s.game_id) filter (where s.status = any($3::text[])), '{}') as played
     from private.run_status s where s.user_id = $1 and s.puzzle_date = $2::date`,
    [userId, today, FINISHED],
  );
  const { puzzles, started, played } = rows[0];
  // The streak counts a day once it is started (src/game/streak.ts); before that, finishing a game makes today its next day.
  const streak = (await getStreak(db, userId, today)) + (started ? 0 : 1);
  return {
    missions: missionsOf(monday).map(({ id, need, pay, have }) => ({ id, need, pay, have: Math.min(have(results), need) })),
    left,
    daily:
      puzzles === 0
        ? null
        : { pay: DABLOONS.daily[Math.min(streak, DABLOONS.daily.length) - 1], played, allGames: puzzles === GAMES.length ? DABLOONS.allGames : null },
  };
}
