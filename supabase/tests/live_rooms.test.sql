-- Live rooms (docs/milestones/M33-33b-rooms.md): what the tables refuse, what the purge deletes, what a nudge sends, and
-- which topics a signed-out browser may listen to. Run with `npm run test:sql`. Needs the Realtime service running, which
-- creates realtime.messages' daily partitions.
begin;
-- Same preamble as plor_app_role.test.sql: remote runs log in as cli_login_postgres.
set local role postgres;
set local search_path to extensions, public;
create extension if not exists pgtap with schema extensions;
select plan(24);

create function pg_temp.k(n int) returns text language sql immutable return lpad(to_hex(n), 64, '0');
create function pg_temp.topic(n int) returns text language sql immutable return 'room:' || lpad(n::text, 27, 'a');
create function pg_temp.room(c text, n int) returns bigint language sql
  begin atomic insert into private.live_room (code, topic) values (c, pg_temp.topic(n)) returning id; end;
create function pg_temp.seat(room text, n int, colour int, gone text default null) returns bigint language sql
  begin atomic insert into private.live_player (room_id, token_hash, name, colour, gone)
    select id, pg_temp.k(n), 'p' || n, colour, gone from private.live_room where code = room returning id; end;

select lives_ok($$select pg_temp.room('KXQT', 1)$$, 'a room with a four-letter code');
select throws_ok($$select pg_temp.room('KXQT', 2)$$, '23505', null, 'two rooms never share a code');
select throws_ok($$select pg_temp.room('KAQT', 2)$$, '23514', null, 'a code holds no vowel');
select throws_ok($$insert into private.live_room (code, topic) values ('KXQW', 'board:x')$$, '23514', null, 'a room''s topic is a room: topic');

-- Seats.
select lives_ok($$select pg_temp.seat('KXQT', 1, 0)$$, 'a seat with a colour');
select throws_ok($$select pg_temp.seat('KXQT', 2, 0)$$, '23505', null, 'two players never hold one colour');
select lives_ok($$select pg_temp.seat('KXQT', 3, null), pg_temp.seat('KXQT', 4, null)$$, 'any number may watch');
select lives_ok($$select pg_temp.seat('KXQT', 5, 1, 'left'), pg_temp.seat('KXQT', 6, 1)$$, 'a colour is free once its player has gone');
select throws_ok($$select pg_temp.seat('KXQT', 7, 8)$$, '23514', null, 'there are eight colours, so eight players');
select throws_ok($$select pg_temp.seat('KXQT', 1, 7)$$, '23505', null, 'one token holds one seat in a room');
select throws_ok($$update private.live_player set name = 'a b' where token_hash = pg_temp.k(1)$$, '23514', null, 'a name is letters and digits');
select throws_ok($$update private.live_player set name = 'abcdefghijklm' where token_hash = pg_temp.k(1)$$, '23514', null, 'a name is 12 at most');
select throws_ok($$update private.live_player set token_hash = 'a raw token' where token_hash = pg_temp.k(1)$$, '23514', null, 'a token is only kept hashed');
select throws_ok($$insert into private.live_chat (room_id, player_id, body) select room_id, id, repeat('x', 201) from private.live_player where token_hash = pg_temp.k(1)$$,
  '23514', null, 'a message is 200 characters at most');

-- An account's deletion leaves the seat, as a guest's.
insert into auth.users (id, email) values ('00000000-0000-0000-0000-0000000033b1', 'p33b@example.test');
update private.live_player set user_id = '00000000-0000-0000-0000-0000000033b1' where token_hash = pg_temp.k(1);
delete from auth.users where id = '00000000-0000-0000-0000-0000000033b1';
select is((select user_id from private.live_player where token_hash = pg_temp.k(1)), null, 'a deleted account leaves its seat a guest''s');

-- The purge: a day without anyone, and nothing sooner.
select pg_temp.room('QQQQ', 3), pg_temp.room('WWWW', 4);
update private.live_room set created_at = now() - interval '25 hours' where code in ('QQQQ', 'WWWW');
select pg_temp.seat('QQQQ', 1, 0), pg_temp.seat('WWWW', 1, 0);
insert into private.live_chat (room_id, player_id, body) select room_id, id, 'hi' from private.live_player where token_hash = pg_temp.k(1);
update private.live_player set seen_at = now() - interval '25 hours' where room_id = (select id from private.live_room where code = 'QQQQ');
update private.live_player set seen_at = now() - interval '23 hours' where room_id = (select id from private.live_room where code = 'WWWW');
select private.purge_live_rooms();
select is((select array_agg(code order by code) from private.live_room where code in ('KXQT', 'QQQQ', 'WWWW')), array['KXQT', 'WWWW'],
  'only the room quiet for a day is deleted');
select is((select count(*)::int from private.live_player p where not exists (select from private.live_room r where r.id = p.room_id))
  + (select count(*)::int from private.live_chat where body = 'hi'), 2, 'its players and chat went with it, and the other rooms'' stayed');

-- A nudge says that something changed, to that room's topic, privately, and nothing else.
select private.nudge_live_room((select id from private.live_room where code = 'KXQT'));
select results_eq($$select topic, event, payload - 'id', private from realtime.messages where topic = pg_temp.topic(1)$$,
  $$select pg_temp.topic(1), 'changed'::text, '{"v": 1}'::jsonb, true$$, 'a nudge holds only its version');

-- What the policies let a signed-out browser do, the way Realtime checks a join (live_board.test.sql).
insert into realtime.messages (topic, extension, event, payload, private) values ('board:x', 'broadcast', 'e', '{}', true);
create temp table shown (topic text);
grant select on shown to anon;
insert into shown values (pg_temp.topic(1));
set local role anon;
select set_config('realtime.topic', (select topic from shown), true);
select ok(exists(select from realtime.messages), 'a signed-out browser may listen on a room''s topic');
select throws_ok($$insert into realtime.messages (topic, extension, event, payload, private) select topic, 'broadcast', 'e', '{}', true from shown$$,
  '42501', null, 'and may not send on it');
set local realtime.topic to 'board:x';
select is((select count(*)::int from realtime.messages), 0, 'it can''t listen on a friends board');
set local realtime.topic to 'room:KXQT';
select is((select count(*)::int from realtime.messages), 0, 'nor by the room''s code');
set local role postgres;

select ok((select bool_and(prosecdef and proconfig = array['search_path=""']) from pg_proc
  where oid in ('private.nudge_live_room(bigint)'::regprocedure, 'private.purge_live_rooms()'::regprocedure)),
  'both functions run with their owner''s rights and an empty search_path');
select ok(not has_any_column_privilege('plor_app', 'private.live_player', 'references')
  and not has_table_privilege('plor_app', 'private.live_room', 'delete'), 'plor_app deletes no room itself');

select * from finish();
rollback;
