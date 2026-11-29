// Checks the old-Offbeat wipe migration against seeded data (`npm run wipe:check`; docs/milestones/M23-23f-the-switch.md,
// 23f-3b, step 8). A pgTAP file under supabase/tests cannot do it: those run after every migration, and the wipe drops the
// tables a test would have to seed. So this resets this checkout's local database to the migration before the wipe, seeds an
// old Offbeat day, a Fragments day and a day on a clock with everything that hangs off them, runs the wipe migration's own
// file in the same transaction, asserts what is left, rolls back, and resets the database to every migration.
// Run it before the migration has any statements to see the assertions fail.
import { execSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import pg from "pg";
import { localStack } from "./slot.ts";

const MIGRATIONS = new URL("../supabase/migrations/", import.meta.url);
const files = readdirSync(MIGRATIONS).filter((f) => f.endsWith(".sql")).sort();
const wipeIndex = files.findIndex((f) => f.endsWith("_wipe_old_offbeat.sql"));
if (wipeIndex < 1) throw new Error("wipe-check: no migration named wipe_old_offbeat");
const wipeFile = files[wipeIndex];
const before = files[wipeIndex - 1].split("_")[0];

const U = (n: number) => `'00000000-0000-0000-0000-${n.toString(16).padStart(12, "0")}'`;
const G1 = "'" + "a".repeat(64) + "'";
const G2 = "'" + "b".repeat(64) + "'";
const OLD = "2000-03-01";
const OLD_SECOND = "2000-03-02";
const FRAGMENTS = "2000-03-01";
const CLOCK = "2000-03-03";

// What the human's database held on 2026-11-28, in miniature. Triggers are off while seeding (a row goes in whatever the
// rules say), and back on before the migration runs, so its deletes cascade and fire as they will on a real database.
const SEED = `
set local session_replication_role = replica;
insert into auth.users (id, email) values (${U(1)}, 'wipe1@example.test'), (${U(2)}, 'wipe2@example.test'), (${U(3)}, 'wipe3@example.test');
insert into private.admin (user_id) values (${U(3)});
insert into private.friendship (user_a, user_b) values (${U(1)}, ${U(2)});
insert into private.group_member (group_id, user_id) values ('00000000-0000-0000-0000-00000000a001', ${U(1)});
insert into private.player_group (id, name, creator_id, invite_code) values ('00000000-0000-0000-0000-00000000a001', 'Wipe', ${U(1)}, 'wipewipe12');
select private.import_source('wikidata', 'wipe-test', '[{"id": "wipe-thing", "name": "thing", "aliases": [{"alias": "wipe thing", "kind": "name"}]}]'::jsonb);
select private.define_category('wipe_cat', 'thing', 'wikidata', 'wipe-thing', null);
insert into private.category_extra (category, thing_id, added_by) select 'wipe_cat', id, ${U(3)} from private.thing where name = 'thing' limit 1;

insert into private.puzzle (game_id, puzzle_date, content) values
  ('offbeat', '${OLD}', '{"format": 3, "game_id": "offbeat", "date": "${OLD}", "questions": [{}, {}]}'),
  ('offbeat', '${OLD_SECOND}', '{"format": 3, "game_id": "offbeat", "date": "${OLD_SECOND}", "questions": [{}]}'),
  ('substrings', '${FRAGMENTS}', '{"format": 1, "game_id": "substrings", "date": "${FRAGMENTS}", "rounds": [{}]}'),
  ('offbeat', '${CLOCK}', '{"format": 4, "game_id": "offbeat", "date": "${CLOCK}", "approved_at": "2000-03-02T00:00:00Z", "questions": [{"category": "wipe_cat"}]}');

-- The old day: two runs (the second reacts to the first's comment), answers, an opened question, points, comments, a report,
-- a kept record, a missed text, a review row; a guest run with an answer and a tally; a deleted-comment record.
insert into private.run (user_id, game_id, puzzle_date) values (${U(1)}, 'offbeat', '${OLD}'), (${U(2)}, 'offbeat', '${OLD}'), (${U(1)}, 'offbeat', '${OLD_SECOND}');
insert into private.run_event (user_id, game_id, puzzle_date, question_idx, entry_id, matched) values (${U(1)}, 'offbeat', '${OLD}', 0, 'a', false), (${U(2)}, 'offbeat', '${OLD}', 0, 'b', true);
insert into private.question_open (user_id, game_id, puzzle_date, question_idx) values (${U(1)}, 'offbeat', '${OLD}', 1);
insert into private.points_ledger (user_id, game_id, puzzle_date, points, bonus) values (${U(1)}, 'offbeat', '${OLD}', 100, 5), (${U(1)}, 'offbeat', '${OLD_SECOND}', 50, 0);
insert into private.comment (id, user_id, game_id, puzzle_date, body, group_id) overriding system value values
  (9001, ${U(1)}, 'offbeat', '${OLD}', 'old friends comment', null),
  (9002, ${U(1)}, 'offbeat', '${OLD}', 'old group comment', '00000000-0000-0000-0000-00000000a001');
insert into private.reaction (user_id, game_id, puzzle_date, comment_id, emoji) values (${U(2)}, 'offbeat', '${OLD}', 9001, '👍');
insert into private.reaction (user_id, game_id, puzzle_date, run_user_id, emoji) values (${U(2)}, 'offbeat', '${OLD}', ${U(1)}, '😂');
insert into private.comment_report (comment_id, reporter_id) values (9001, ${U(2)});
insert into private.comment_keep (admin_id, comment_id, author_id, body) values (${U(3)}, 9001, ${U(1)}, 'old friends comment');
insert into private.comment_deletion (admin_id, comment_id, author_id, body) values (${U(3)}, 9999, ${U(2)}, 'a comment deleted long ago');
insert into private.missed_answer (user_id, game_id, puzzle_date, question_idx, typed, normalized) values (${U(1)}, 'offbeat', '${OLD}', 0, 'oops', 'oops');
insert into private.miss_review (category, text, outcome, players, answered) values ('wipe_cat', 'oops', 'held', 3, 9);
insert into private.guest_run (token_hash, game_id, puzzle_date) values (${G1}, 'offbeat', '${OLD}');
insert into private.guest_run_event (token_hash, game_id, puzzle_date, question_idx, entry_id, matched) values (${G1}, 'offbeat', '${OLD}', 0, 'a', false);
insert into private.guest_tally (game_id, puzzle_date, question_idx, entry_id, matched, n) values ('offbeat', '${OLD}', 0, 'a', false, 4);

-- Beside it: a Fragments day with a run, a word, points and a comment; a day on a clock with a run in progress, answers,
-- a finish, a missed text, points, a comment with a kept record, and a guest run.
insert into private.run (user_id, game_id, puzzle_date) values (${U(1)}, 'substrings', '${FRAGMENTS}'), (${U(1)}, 'offbeat', '${CLOCK}'), (${U(2)}, 'offbeat', '${CLOCK}');
insert into private.round_word (user_id, game_id, puzzle_date, round_idx, word_key, word) values (${U(1)}, 'substrings', '${FRAGMENTS}', 0, 'word', 'word');
insert into private.points_ledger (user_id, game_id, puzzle_date, points, bonus) values (${U(1)}, 'substrings', '${FRAGMENTS}', 70, 0), (${U(1)}, 'offbeat', '${CLOCK}', 60, 0);
insert into private.comment (id, user_id, game_id, puzzle_date, body) overriding system value values
  (9003, ${U(1)}, 'substrings', '${FRAGMENTS}', 'fragments comment'), (9004, ${U(1)}, 'offbeat', '${CLOCK}', 'clock comment');
insert into private.reaction (user_id, game_id, puzzle_date, comment_id, emoji) values (${U(2)}, 'offbeat', '${CLOCK}', 9004, '👍');
insert into private.comment_keep (admin_id, comment_id, author_id, body) values (${U(3)}, 9004, ${U(1)}, 'clock comment');
insert into private.clock_answer (user_id, game_id, puzzle_date, question_idx, entry_id, tier, added_ms, points, created_at)
  values (${U(1)}, 'offbeat', '${CLOCK}', 0, 'a', 'common', 3000, 10, now()), (${U(1)}, 'offbeat', '${CLOCK}', 0, 'b', 'rare', 8000, 50, now());
insert into private.clock_finish (user_id, game_id, puzzle_date, finished_at) values (${U(2)}, 'offbeat', '${CLOCK}', now());
insert into private.question_open (user_id, game_id, puzzle_date, question_idx) values (${U(1)}, 'offbeat', '${CLOCK}', 1);
insert into private.missed_answer (user_id, game_id, puzzle_date, question_idx, typed, normalized) values (${U(1)}, 'offbeat', '${CLOCK}', 0, 'nope', 'nope');
insert into private.guest_run (token_hash, game_id, puzzle_date) values (${G2}, 'offbeat', '${CLOCK}');
insert into private.guest_clock_answer (token_hash, game_id, puzzle_date, question_idx, entry_id, tier, added_ms, points, created_at)
  values (${G2}, 'offbeat', '${CLOCK}', 0, 'a', 'common', 3000, 10, now());
set local session_replication_role = origin;

create temp table untouched as
  select 'users' as what, count(*) as n from auth.users union all select 'friendship', count(*) from private.friendship
  union all select 'group', count(*) from private.player_group union all select 'group_member', count(*) from private.group_member
  union all select 'category_extra', count(*) from private.category_extra union all select 'thing_alias', count(*) from private.thing_alias
  union all select 'profile', count(*) from private.profile union all select 'comment_deletion', count(*) from private.comment_deletion
  union all select 'fragments', count(*) from private.puzzle where game_id = 'substrings';
`;

const count = (sql: string) => `(select count(*) from ${sql})`;
const OLD_DAYS = `game_id = 'offbeat' and puzzle_date in ('${OLD}', '${OLD_SECOND}')`;

// Each is a statement that answers true when the database is as the wipe should leave it.
const CHECKS: [string, string][] = [
  ["no old Offbeat day is left", `select ${count(`private.puzzle where ${OLD_DAYS}`)} = 0`],
  ["no signed-in or guest run of an old day is left", `select ${count(`private.run where ${OLD_DAYS}`)} + ${count(`private.guest_run where ${OLD_DAYS}`)} = 0`],
  ["no points of an old day are left", `select ${count(`private.points_ledger where ${OLD_DAYS}`)} = 0`],
  ["no comment, reaction, report or kept record of an old day is left",
    `select ${count(`private.comment where ${OLD_DAYS}`)} + ${count(`private.reaction where ${OLD_DAYS}`)} + ${count(`private.comment_report where comment_id in (9001, 9002)`)} + ${count(`private.comment_keep where comment_id in (9001, 9002)`)} = 0`],
  ["no missed text or opened question of an old day is left", `select ${count(`private.missed_answer where ${OLD_DAYS}`)} + ${count(`private.question_open where ${OLD_DAYS}`)} = 0`],
  ["the old tables are gone", `select to_regclass('private.run_event') is null and to_regclass('private.guest_run_event') is null and to_regclass('private.guest_tally') is null and to_regclass('private.miss_review') is null`],
  ["the deleted-comment record, players, friends, groups, category_extra and Fragments' days are as they were",
    `select not exists (select from untouched u join (
       select 'users' as what, count(*) as n from auth.users union all select 'friendship', count(*) from private.friendship
       union all select 'group', count(*) from private.player_group union all select 'group_member', count(*) from private.group_member
       union all select 'category_extra', count(*) from private.category_extra union all select 'thing_alias', count(*) from private.thing_alias
       union all select 'profile', count(*) from private.profile union all select 'comment_deletion', count(*) from private.comment_deletion
       union all select 'fragments', count(*) from private.puzzle where game_id = 'substrings') now using (what) where u.n <> now.n)`],
  ["Fragments' run, word, points and comment are left",
    `select ${count(`private.run where game_id = 'substrings'`)} = 1 and ${count(`private.round_word where game_id = 'substrings'`)} = 1
       and ${count(`private.points_ledger where game_id = 'substrings'`)} = 1 and ${count(`private.comment where game_id = 'substrings'`)} = 1`],
  ["the day on a clock and everything of it are left",
    `select ${count(`private.puzzle where puzzle_date = '${CLOCK}'`)} = 1 and ${count(`private.run where puzzle_date = '${CLOCK}' and game_id = 'offbeat'`)} = 2
       and ${count(`private.clock_answer where puzzle_date = '${CLOCK}'`)} = 2 and ${count(`private.clock_finish where puzzle_date = '${CLOCK}'`)} = 1
       and ${count(`private.question_open where puzzle_date = '${CLOCK}'`)} = 1 and ${count(`private.missed_answer where puzzle_date = '${CLOCK}'`)} = 1
       and ${count(`private.points_ledger where puzzle_date = '${CLOCK}' and game_id = 'offbeat'`)} = 1 and ${count(`private.comment where puzzle_date = '${CLOCK}' and game_id = 'offbeat'`)} = 1
       and ${count(`private.reaction where puzzle_date = '${CLOCK}'`)} = 1 and ${count(`private.comment_keep where comment_id = 9004`)} = 1
       and ${count(`private.guest_run where puzzle_date = '${CLOCK}'`)} = 1 and ${count(`private.guest_clock_answer where puzzle_date = '${CLOCK}'`)} = 1`],
  ["a run on the clock day reads in progress and then over, as before",
    `select (select status from private.run_status where user_id = ${U(1)} and puzzle_date = '${CLOCK}' and game_id = 'offbeat') = 'in_progress'
       and (select status from private.run_status where user_id = ${U(2)} and puzzle_date = '${CLOCK}' and game_id = 'offbeat') = 'survived'
       and (select status from private.guest_run_status where token_hash = ${G2}) = 'in_progress'`],
  ["a miss on the clock day's open question is logged", `select private.record_miss(${U(1)}, 'offbeat', '${CLOCK}', 1, 'again', 'again')`],
  ["and it is stored", `select ${count(`private.missed_answer where puzzle_date = '${CLOCK}' and normalized = 'again'`)} = 1`],
  ["a day in the old format is refused by approval",
    `select pg_temp.refuses(${U(3)}, '{"format": 3, "game_id": "offbeat", "date": "2099-01-01", "questions": []}')`],
  ["no function or view still names a dropped object",
    `select not exists (select from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'private' and p.prokind = 'f'
       and pg_get_functiondef(p.oid) ~ '\\y(run_event|guest_run_event|guest_tally|miss_review|answer_rule|open_rule|check_run_event|check_guest_run_event|count_guest_answer|search_answers|report_test_miss|resolve_draft_answer|audit_list|audit_decide|audit_near|audit_open_count|category_questions)\\y'
       ) and not exists (select from pg_views where schemaname = 'private' and definition ~ '\\y(run_event|guest_tally|miss_review|guest_run_event)\\y')`],
];

const REFUSES = `
create function pg_temp.refuses(p_user uuid, p_content jsonb) returns boolean language plpgsql as $$
begin
  perform private.approve_puzzle(p_user, p_content);
  return false;
exception when sqlstate 'OB009' then
  return true;
end;
$$;`;

function run(commandLine: string) {
  execSync(commandLine, { stdio: "inherit" });
}

async function main() {
  run(`npx supabase db reset --version ${before}`);
  const db = new pg.Client({ connectionString: localStack().databaseUrl });
  await db.connect();
  let failed = 0;
  try {
    await db.query("begin");
    await db.query(SEED);
    await db.query(REFUSES);
    await db.query(readFileSync(new URL(wipeFile, MIGRATIONS), "utf8"));
    for (const [name, sql] of CHECKS) {
      await db.query("savepoint c");
      try {
        const ok = Object.values((await db.query<Record<string, boolean>>(sql)).rows[0])[0];
        console.log(`${ok ? "ok    " : "FAILED"} ${name}`);
        if (!ok) failed += 1;
      } catch (err) {
        await db.query("rollback to savepoint c");
        console.log(`FAILED ${name}: ${(err as Error).message}`);
        failed += 1;
      }
    }
  } finally {
    await db.query("rollback");
    await db.end();
    run("npx supabase db reset");
  }
  if (failed) {
    console.error(`${failed} of ${CHECKS.length} checks failed against ${wipeFile}`);
    process.exit(1);
  }
  console.log(`all ${CHECKS.length} checks passed against ${wipeFile}`);
}

await main();
