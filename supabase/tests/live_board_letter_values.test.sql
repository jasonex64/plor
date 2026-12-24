-- Tilt's run status and live board (docs/milestones/M28-letter-values.md, 28d; docs/DECISIONS.md, Log 2026-12-24, "Tilt's live board:
-- what is broadcast"): in progress until a guess is worth the day's word, for a player and a guest; and each run and counted
-- guess reach the player's own board and their friends', with Fragments' gate (live_board_game_2.test.sql): a friend who
-- hasn't won gets only the start. No word, total or value is in a payload. Run with `npm run test:sql`. Needs the Realtime
-- service running, which creates realtime.messages' daily partitions.
begin;
-- Same preamble as plor_app_role.test.sql: remote runs log in as cli_login_postgres.
set local role postgres;
set local search_path to extensions, public;
create extension if not exists pgtap with schema extensions;
select plan(15);

create temp table d as select private.today() + 451 as day;
insert into private.puzzle (game_id, puzzle_date, content)
select 'letter-values', day, jsonb_build_object('format', 1, 'game_id', 'letter-values', 'date', day, 'clue', 'triangle', 'target', 16, 'given', '{"a": 2, "n": 2, "t": 2}'::jsonb)
from d;

-- Player p; friend f, who hasn't won; friend g, who has; stranger s.
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000028d1', 'p28d@example.test'),
  ('00000000-0000-0000-0000-0000000028d2', 'f28d@example.test'),
  ('00000000-0000-0000-0000-0000000028d3', 's28d@example.test'),
  ('00000000-0000-0000-0000-0000000028d4', 'g28d@example.test');
insert into private.profile (user_id, username) values
  ('00000000-0000-0000-0000-0000000028d1', 'p28d'),
  ('00000000-0000-0000-0000-0000000028d2', 'f28d'),
  ('00000000-0000-0000-0000-0000000028d3', 's28d'),
  ('00000000-0000-0000-0000-0000000028d4', 'g28d');
insert into private.friendship (user_a, user_b) values
  ('00000000-0000-0000-0000-0000000028d1', '00000000-0000-0000-0000-0000000028d2'),
  ('00000000-0000-0000-0000-0000000028d1', '00000000-0000-0000-0000-0000000028d4');

create function pg_temp.guess(who text, n int, w text, t int) returns void language sql as $$
  insert into private.letter_guess (user_id, puzzle_date, guess_no, word_key, word, total) select who::uuid, day, n, w, w, t from d;
$$;
create function pg_temp.stands(who text) returns text language sql as $$
  select format('%s %s %s %s', status, answered, coalesce(questions::text, '-'), coalesce(deadline::text, '-')) from private.run_status
  where user_id = who::uuid and game_id = 'letter-values' and puzzle_date = (select day from d);
$$;
insert into private.run (user_id, game_id, puzzle_date) select '00000000-0000-0000-0000-0000000028d4', 'letter-values', day from d;
select pg_temp.guess('00000000-0000-0000-0000-0000000028d4', 1, 'zqa', 16);

-- What reached a board about p's run.
create function pg_temp.sent(who text) returns jsonb[] language sql
  return (select coalesce(array_agg(payload - 'id' order by inserted_at, id), '{}') from realtime.messages
          where topic = 'board:' || who and event = 'friend_status' and payload ->> 'username' = 'p28d');
create function pg_temp.msg(state text, q int) returns jsonb language sql
  return (select jsonb_build_object('v', 3, 'type', 'friend_status', 'username', 'p28d', 'gameId', 'letter-values', 'puzzleDate', day,
                                    'state', state, 'question', q) from d);

insert into private.run (user_id, game_id, puzzle_date) select '00000000-0000-0000-0000-0000000028d1', 'letter-values', day from d;
select is(pg_temp.stands('00000000-0000-0000-0000-0000000028d1'), 'in_progress 0 - -', 'a run with no guess is in progress');
select is(pg_temp.sent('00000000-0000-0000-0000-0000000028d2'), array[pg_temp.msg('started', null)], 'starting sends a friend who hasn''t won only that it started');
select is(pg_temp.sent('00000000-0000-0000-0000-0000000028d4'), array[pg_temp.msg('playing', 1)], 'and a friend who has won, which guess they are on');

select pg_temp.guess('00000000-0000-0000-0000-0000000028d1', 1, 'zzzz', 20);
select is(pg_temp.stands('00000000-0000-0000-0000-0000000028d1'), 'in_progress 1 - -', 'a guess of another worth leaves it in progress');
select is(pg_temp.sent('00000000-0000-0000-0000-0000000028d4'), array[pg_temp.msg('playing', 1), pg_temp.msg('playing', 2)], 'a guess sends a friend who has won the next one');
select is(array_length(pg_temp.sent('00000000-0000-0000-0000-0000000028d2'), 1), 1, 'and a friend who hasn''t nothing');

select pg_temp.guess('00000000-0000-0000-0000-0000000028d1', 2, 'zqb', 16);
select is(pg_temp.stands('00000000-0000-0000-0000-0000000028d1'), 'survived 2 - -', 'a guess worth the day''s word ends it');
select is((pg_temp.sent('00000000-0000-0000-0000-0000000028d4'))[3], pg_temp.msg('finished', null), 'and is sent to a friend who has won as finished');
select is(array_length(pg_temp.sent('00000000-0000-0000-0000-0000000028d1'), 1), 3, 'the player''s own board gets all three');
select is(array_length(pg_temp.sent('00000000-0000-0000-0000-0000000028d2'), 1), 1, 'and a friend who hasn''t won still only the start');
select is(pg_temp.sent('00000000-0000-0000-0000-0000000028d3'), '{}'::jsonb[], 'and a stranger nothing');
select ok(not exists (select from realtime.messages where topic like 'board:00000000-0000-0000-0000-0000000028d%'
  and event = 'friend_status' and ((payload - 'id')::text ~* '(zqa|zqb|zzzz|triangle|total|target|given|points)')), 'no message names a word, a total or a value');

insert into private.guest_run (token_hash, game_id, puzzle_date) select repeat('d', 64), 'letter-values', day from d;
create function pg_temp.guest_stands() returns text language sql as $$
  select format('%s %s', status, answered) from private.guest_run_status where token_hash = repeat('d', 64) and game_id = 'letter-values';
$$;
select is(pg_temp.guest_stands(), 'in_progress 0', 'a guest''s run is in progress');
insert into private.guest_letter_guess (token_hash, puzzle_date, guess_no, word_key, word, total) select repeat('d', 64), day, 1, 'zqa', 'zqa', 16 from d;
select is(pg_temp.guest_stands(), 'survived 1', 'until its guess worth the day''s word');

select ok((select p.proname = 'broadcast_board' and p.prosecdef and p.proconfig = array['search_path=""'] and t.tgtype = 5 from pg_trigger t
           join pg_proc p on p.oid = t.tgfoid where t.tgname = 'letter_guess_broadcast_board'),
  'the trigger runs the one board function after each insert, with its owner''s rights and an empty search_path');

select * from finish();
rollback;
