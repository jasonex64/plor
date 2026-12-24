// The endless feed's data (docs/milestones/M16-16f-the-shared-pieces.md, 16f-4; the human's answers 9 to 15, 21, 22, 30,
// 44 and 45): comments and finished runs of every game in one list, newest first, a page at a time from today back
// through earlier days. Comments are the friends thread's and each of the viewer's groups' (the reports filter,
// seesCommentSql), as the old whole-day feed listed them; results are the viewer's own finished runs and their friends'. Today's results of a
// game the viewer hasn't finished come with the name, the game and the time and nothing of the run, not even a reaction
// (the board withholds both too, src/friends/board.ts); comments come whole (answer 21); earlier days never blur.
// Today's feed screen reads it (src/app/feed.tsx).
import { FEED_PAGE_SIZE } from "@/config/tunables";
import { blockedSql, circleSql, seesCommentSql } from "@/friends/circle";
import type { Scored } from "@/friends/board";
import { letterValuesTotals } from "@/game/letter-values-places";
import { runTotals } from "@/game/substring-places";
import { FINISHED } from "@/game/status";
import type { Db } from "@/lib/db";
import { AppError } from "@/lib/http";
import { GAME_ID, LETTER_VALUES, SUBSTRINGS_ID } from "@/platform/game";
import { NO_REACTIONS, commentReactions, runReactions, type Reactions } from "@/reactions/reactions";
import type { BoardGame } from "@/friends/leaderboard";
import { STATUS } from "@/lib/status";

// The item's own part, whatever its kind. at is when it happened, as the cursor holds it; date is its puzzle day, for
// the date lines. mine: the viewer's own.
type Base = { game: BoardGame; date: string; at: string; username: string; name: string; mine: boolean };

export type FeedCommentItem = Base & {
  kind: "comment";
  id: string;
  body: string;
  // The group whose thread the comment is in, or null for the friends thread.
  group: { id: string; name: string } | null;
  reactions: Reactions;
};

// userId is what a reaction on the run names (M19 19e); results are only the viewer's own and friends'.
type ResultBase = Base & { kind: "result"; userId: string };
export type FeedResultItem =
  | (ResultBase & { game: typeof GAME_ID; blurred: false; ended: Scored; reactions: Reactions })
  | (ResultBase & { game: typeof SUBSTRINGS_ID | typeof LETTER_VALUES.id; blurred: false; score: number; reactions: Reactions })
  | (ResultBase & { blurred: true });

export type FeedItem = FeedCommentItem | FeedResultItem;

// next is the cursor for the page after this one, or null when there is none. The client holds it as it is. today and
// finishedToday are the server's day and the games the viewer has finished on it, so the screen knows where the date
// lines start, which items it may react to, and which games the comment box offers (answers 23 and 49), without
// guessing from its own clock or from what it has loaded.
export type FeedPage = { items: FeedItem[]; next: string | null; today: string; finishedToday: BoardGame[] };

// Where a page starts: after the item with this time, kind and tie, in the feed's order. kind and tie are what keep two
// items with one time apart: a comment is 0 and its tie its ID, a result is 1 and its tie its game, player and day.
type Cursor = { at: string; kind: 0 | 1; tie: string };

const AT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/;

export function encodeCursor(c: Cursor): string {
  return Buffer.from(JSON.stringify([c.at, c.kind, c.tie])).toString("base64url");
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
  // Exactly these three parts: a missing one fails its own check below, an extra one fails here.
  const [at, kind, tie, ...extra] = parts;
  if (extra.length > 0) throw new AppError("bad_request", STATUS.badRequest, "cursor");
  if (typeof at !== "string" || !AT.test(at) || Number.isNaN(Date.parse(at))) throw new AppError("bad_request", STATUS.badRequest, "cursor");
  if (kind !== 0 && kind !== 1) throw new AppError("bad_request", STATUS.badRequest, "cursor");
  if (typeof tie !== "string" || tie.length === 0 || tie.length > 100 || tie.includes("\0")) throw new AppError("bad_request", STATUS.badRequest, "cursor");
  return { at, kind, tie };
}

type Row = {
  kind: 0 | 1;
  tie: string;
  game: BoardGame;
  date: string;
  at: string;
  user_id: string;
  username: string;
  name: string;
  mine: boolean;
  comment_id: string | null;
  body: string | null;
  group_id: string | null;
  group_name: string | null;
  blurred: boolean;
};

// One page, in a single statement so the database decides where it ends. $1 viewer, $2 the finished statuses, $3 to $5
// the cursor (all null for the first page), $6 how many rows to read: one more than a page, to know whether another
// exists. The day bound beside each branch is only to skip what can't come before the cursor: an item happens on or
// after the start of its puzzle day, so its day is no later than the cursor's.
//
// When a result is at: an Offbeat run is finished at its Finish, or at the clock's end, the start plus the clock's own time
// and every answer's added time (M23 23d-2). A game 2 run is finished when its last round
// is done, so at that round's word, or at that round's deadline when it had none. A run of Tilt is finished at its winning guess,
// its last.
const PAGE_SQL = `
  select i.kind, i.tie, i.game_id as game, i.puzzle_date::text as date,
         to_char(i.at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') as at,
         i.user_id::text as user_id, i.username, i.name, i.user_id = $1::uuid as mine,
         i.comment_id, i.body, i.group_id, i.group_name, i.blurred
  from (
    select 0 as kind, lpad(c.id::text, 19, '0') as tie, c.game_id, c.puzzle_date, c.created_at as at, c.user_id,
           p.username::text as username, coalesce(p.display_name, p.username::text) as name,
           c.id::text as comment_id, c.body, g.id::text as group_id, g.name as group_name,
           false as blurred
    from private.comment c
    join private.profile p on p.user_id = c.user_id
    left join private.player_group g on g.id = c.group_id
    where ${seesCommentSql("$1", "c")}
      and not exists (select from private.comment_report r where r.comment_id = c.id and r.reporter_id = $1)
      and ($3::timestamptz is null or c.puzzle_date <= private.day_of($3::timestamptz))
    union all
    select 1, s.game_id || ':' || s.user_id::text || ':' || s.puzzle_date::text, s.game_id, s.puzzle_date, t.at, s.user_id,
           p.username::text, coalesce(p.display_name, p.username::text),
           null, null, null, null,
           s.puzzle_date = private.today() and not exists (
             select from private.run_status v
             where v.user_id = $1 and v.game_id = s.game_id and v.puzzle_date = s.puzzle_date and v.status = any($2::text[]))
    from private.run_status s
    join private.profile p on p.user_id = s.user_id
    cross join lateral (
      select case
        when s.game_id = '${SUBSTRINGS_ID}' then coalesce(
          (select w.created_at from private.round_word w
           where w.user_id = s.user_id and w.game_id = s.game_id and w.puzzle_date = s.puzzle_date and w.round_idx = s.questions - 1),
          private.question_deadline(private.question_started_at(s.user_id, s.game_id, s.puzzle_date, s.questions - 1)))
        when s.game_id = '${LETTER_VALUES.id}' then
          (select max(g.created_at) from private.letter_guess g where g.user_id = s.user_id and g.game_id = s.game_id and g.puzzle_date = s.puzzle_date)
        else
          (select least(
             coalesce((select f.finished_at from private.clock_finish f
                       where f.user_id = s.user_id and f.game_id = s.game_id and f.puzzle_date = s.puzzle_date), 'infinity'),
             r.started_at + (private.clock_start_ms() + coalesce((select sum(a.added_ms) from private.clock_answer a
                       where a.user_id = s.user_id and a.game_id = s.game_id and a.puzzle_date = s.puzzle_date), 0)) * interval '1 millisecond')
           from private.run r where r.user_id = s.user_id and r.game_id = s.game_id and r.puzzle_date = s.puzzle_date)
      end as at
    ) t
    where s.user_id = any(array(select x.user_id from (${circleSql("$1")}) x))
      and s.status = any($2::text[])
      and not ${blockedSql("$1", "s.user_id")}
      and ($3::timestamptz is null or s.puzzle_date <= private.day_of($3::timestamptz))
  ) i
  where $3::timestamptz is null or (i.at, i.kind, i.tie) < ($3::timestamptz, $4::int, $5::text)
  order by i.at desc, i.kind desc, i.tie desc
  limit $6`;

export async function getFeedPage(db: Db, viewerId: string, cursor: Cursor | null): Promise<FeedPage> {
  const { rows: read } = await db.query<Row>(PAGE_SQL, [viewerId, FINISHED, cursor?.at ?? null, cursor?.kind ?? null, cursor?.tie ?? null, FEED_PAGE_SIZE + 1]);
  const rows = read.slice(0, FEED_PAGE_SIZE);
  const { rows: day } = await db.query<{ today: string; finished: BoardGame[] }>(
    `select private.today()::text as today,
            array(select game_id from private.run_status where user_id = $1 and puzzle_date = private.today() and status = any($2::text[]) order by game_id) as finished`,
    [viewerId, FINISHED],
  );
  const last = rows.at(-1);
  const next = read.length > FEED_PAGE_SIZE ? encodeCursor({ at: last!.at, kind: last!.kind, tie: last!.tie }) : null;

  // Everything below is read only for what the page shows: a blurred result's run is never looked at.
  const whole = rows.filter((r) => r.kind === 1 && !r.blurred);
  const wholeOf = (game: BoardGame) => whole.filter((r) => r.game === game);

  const commentReacts = await commentReactions(
    db,
    viewerId,
    rows.flatMap((r) => (r.comment_id === null ? [] : [r.comment_id])),
  );

  // An Offbeat run says what it scored and how many answers it gave, by the answers given before the day's midnight, as the
  // ledger counts them (src/game/ledger.ts); a run with none has no rows, so 0 and 0.
  const offbeat = wholeOf(GAME_ID);
  const clockRuns = offbeat.length === 0 ? [] : (await db.query<{ key: string; points: number; answers: number }>(
    `select a.user_id::text || ':' || a.puzzle_date::text as key, sum(a.points)::int as points, count(*)::int as answers
     from private.clock_answer a
     where a.game_id = $1 and (a.user_id, a.puzzle_date) in (select * from unnest($2::uuid[], $3::date[]))
       and private.day_of(a.created_at) = a.puzzle_date
     group by a.user_id, a.puzzle_date`,
    [GAME_ID, offbeat.map((r) => r.user_id), offbeat.map((r) => r.date)],
  )).rows;

  // A Fragments or Tilt run says its score, as its ledger row has it.
  const scores = new Map<string, number>();
  for (const [game, totals] of [[SUBSTRINGS_ID, runTotals], [LETTER_VALUES.id, letterValuesTotals]] as const) {
    const runs = wholeOf(game);
    if (runs.length === 0) continue;
    for (const [run, score] of await totals(db, runs.map((r) => r.user_id), runs.map((r) => r.date))) scores.set(`${game}:${run}`, score);
  }

  // Reactions on runs come by game and day.
  const runReacts = new Map<string, Reactions>();
  const days = new Map<string, { game: BoardGame; date: string; userIds: string[] }>();
  for (const r of whole) {
    const day = days.get(`${r.game}:${r.date}`) ?? { game: r.game, date: r.date, userIds: [] };
    day.userIds.push(r.user_id);
    days.set(`${r.game}:${r.date}`, day);
  }
  for (const d of days.values()) {
    for (const [userId, reactions] of await runReactions(db, viewerId, d.game, d.date, d.userIds)) runReacts.set(`${d.game}:${d.date}:${userId}`, reactions);
  }
  const reactionsOf = (r: Row): Reactions => runReacts.get(`${r.game}:${r.date}:${r.user_id}`) ?? NO_REACTIONS;

  const items = rows.map((r): FeedItem => {
    const base = { game: r.game, date: r.date, at: r.at, username: r.username, name: r.name, mine: r.mine };
    if (r.kind === 0) {
      return {
        ...base,
        kind: "comment",
        id: r.comment_id!,
        body: r.body!,
        group: r.group_id === null ? null : { id: r.group_id, name: r.group_name! },
        reactions: commentReacts.get(r.comment_id!) ?? NO_REACTIONS,
      };
    }
    const result = { ...base, kind: "result" as const, userId: r.user_id };
    if (r.blurred) return { ...result, blurred: true };
    if (r.game !== GAME_ID) return { ...result, game: r.game, blurred: false, score: scores.get(`${r.game}:${r.user_id}:${r.date}`)!, reactions: reactionsOf(r) };
    const run = clockRuns.find((c) => c.key === `${r.user_id}:${r.date}`);
    return { ...result, game: GAME_ID, blurred: false, ended: { result: "scored", points: run?.points ?? 0, answers: run?.answers ?? 0 }, reactions: reactionsOf(r) };
  });
  return { items, next, today: day[0].today, finishedToday: day[0].finished };
}
