-- Puzzle entry's guarded function (docs/milestones/M06-puzzle-entry.md; the baseline migration), whoever calls it: only an admin
-- may approve a day, a past day is refused, and since M23 23f-3b a day of Offbeat that is not on a clock (format 4) is refused
-- and nothing is stored. A day on a clock is built and stored as clock_day_approval.test.sql tests; one that has started
-- can't change, as game.test.sql tests. They're called as the test's own role, which can't SET ROLE plor_app locally; that
-- plor_app may only execute them, never write the tables, is checked by plor_app_role.test.sql and game.test.sql.
begin;
-- Same preamble as plor_app_role.test.sql: remote runs log in as cli_login_postgres.
set local role postgres;
set local search_path to extensions, public;
create extension if not exists pgtap with schema extensions;
select plan(6);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000e601', 'm06-admin@example.test'),
  ('00000000-0000-0000-0000-00000000e602', 'm06-player@example.test');
insert into private.admin (user_id) values ('00000000-0000-0000-0000-00000000e601');
-- A fixed day far ahead, so local runs and other tests never collide with it.
create temp table d as select private.today() + 400 as ahead, private.today() - 1 as past;
create function pg_temp.day(p_format int, p_date date) returns jsonb language sql
  return jsonb_build_object('format', p_format, 'game_id', 'offbeat', 'date', p_date::text, 'questions', '[]'::jsonb);

select throws_ok($$select private.approve_puzzle('00000000-0000-0000-0000-00000000e602', pg_temp.day(4, (select ahead from d)))$$,
  'OB007', null, 'a player who is not an admin cannot approve a day');
select throws_ok($$select private.approve_puzzle('00000000-0000-0000-0000-00000000e601', pg_temp.day(4, (select past from d)))$$,
  'OB008', null, 'a day that is over cannot be approved');
select throws_ok($$select private.approve_puzzle('00000000-0000-0000-0000-00000000e601', pg_temp.day(3, (select ahead from d)))$$,
  'OB009', 'puzzle_invalid: format 4 expected', 'a day in the old format, seven questions, is refused');
select throws_ok($$select private.approve_puzzle('00000000-0000-0000-0000-00000000e601', pg_temp.day(2, (select ahead from d)))$$,
  'OB009', 'puzzle_invalid: format 4 expected', 'and any other format');
select throws_ok($$select private.approve_puzzle('00000000-0000-0000-0000-00000000e601',
    jsonb_build_object('game_id', 'offbeat', 'date', (select ahead from d)::text, 'questions', '[]'::jsonb))$$,
  'OB009', 'puzzle_invalid: format 4 expected', 'and a day with no format');
select is((select count(*)::int from private.puzzle where game_id = 'offbeat' and puzzle_date = (select ahead from d)), 0, 'nothing of a refused day is stored');

select * from finish();
rollback;
