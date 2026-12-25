-- Who may read a board's messages (docs/milestones/M07-friends-and-live-board.md, 7c): only the owner of a board topic, and the
-- only other policy on realtime.messages is the live rooms' read policy (live_rooms.test.sql). What is sent, and to whom, is live_board_clock.test.sql's for a day on a
-- clock and live_board_game_2.test.sql's for Fragments; the sends for the old seven-question run went with it (M23 23f-3b).
-- Run with `npm run test:sql`. Needs the Realtime service running, which creates realtime.messages' daily partitions.
begin;
-- Same preamble as plor_app_role.test.sql: remote runs log in as cli_login_postgres.
set local role postgres;
set local search_path to extensions, public;
create extension if not exists pgtap with schema extensions;
select plan(3);

-- Real puzzles and runs may exist for today; the transaction is rolled back, so clearing them changes nothing.
delete from private.run where game_id = 'offbeat' and puzzle_date = private.today();
delete from private.puzzle where game_id = 'offbeat' and puzzle_date = private.today();
insert into private.puzzle (game_id, puzzle_date, content) values
  ('offbeat', private.today(), jsonb_build_object('format', 4, 'game_id', 'offbeat', 'date', private.today()::text,
    'questions', '[{}, {}, {}]'::jsonb));

-- Player p, and friend f, who hears p's start.
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000007c1', 'p7c@example.test'),
  ('00000000-0000-0000-0000-0000000007c2', 'f7c@example.test');
insert into private.profile (user_id, username) values
  ('00000000-0000-0000-0000-0000000007c1', 'p7c'),
  ('00000000-0000-0000-0000-0000000007c2', 'f7c');
insert into private.friendship (user_a, user_b) values ('00000000-0000-0000-0000-0000000007c1', '00000000-0000-0000-0000-0000000007c2');
insert into private.run (user_id, game_id, puzzle_date) values ('00000000-0000-0000-0000-0000000007c1', 'offbeat', private.today());

select policies_are('realtime', 'messages', array['board_own_topic_select', 'live_room_topic_select'],
  'the only policies on realtime.messages are the own-board and the live-room (live_rooms.test.sql) read policies');

-- What the policy lets a signed-in browser read, the way Realtime checks a join: as `authenticated`, with the
-- user's JWT claims and the topic being joined (Supabase Realtime /authorization; realtime.topic() reads the
-- realtime.topic setting). The friend f tries the player's board, then their own.
set local role authenticated;
set local request.jwt.claims to '{"sub": "00000000-0000-0000-0000-0000000007c2", "role": "authenticated"}';
set local realtime.topic to 'board:00000000-0000-0000-0000-0000000007c1';
select is((select count(*)::int from realtime.messages where topic = 'board:00000000-0000-0000-0000-0000000007c1'), 0,
  'a user cannot read another user''s board');
set local realtime.topic to 'board:00000000-0000-0000-0000-0000000007c2';
select is((select count(*)::int from realtime.messages where topic = 'board:00000000-0000-0000-0000-0000000007c2'), 1,
  'a user can read their own board');
-- Back to postgres, not `reset role`: a remote run's session role is cli_login_postgres, which can't see pgTAP.
set local role postgres;

select * from finish();
rollback;
