-- Live rooms with friends (docs/milestones/M33-33f-friends-in-live.md): what goes with a room, a seat and an account, what
-- stays, and that no browser's role reads either table. What plor_app may do is in plor_app_role.test.sql. Run with
-- `npm run test:sql`.
begin;
-- Same preamble as plor_app_role.test.sql: remote runs log in as cli_login_postgres.
set local role postgres;
set local search_path to extensions, public;
create extension if not exists pgtap with schema extensions;
select plan(8);

insert into auth.users (id, email) values ('00000000-0000-4000-8000-0000000033f1', 'a33f@example.test'), ('00000000-0000-4000-8000-0000000033f2', 'b33f@example.test');
insert into private.live_room (code, topic) values ('KXQT', 'room:' || repeat('a', 27)), ('KXQW', 'room:' || repeat('b', 27));
insert into private.live_player (room_id, token_hash, name, colour) select id, repeat('a', 64), 'Ann', 0 from private.live_room where code in ('KXQT', 'KXQW');
insert into private.live_invite (room_id, user_id, sent_by)
  select p.room_id, u.id, p.id from private.live_player p join private.live_room r on r.id = p.room_id, auth.users u where r.code in ('KXQT', 'KXQW') and u.email like '_33f@example.test';
insert into private.live_result (match_id, user_id, game, place, players) select -1, id, 'favorites', 1, 3 from auth.users where email like '_33f@example.test';

select throws_ok($$insert into private.live_invite (room_id, user_id, sent_by) select room_id, user_id, sent_by from private.live_invite limit 1$$, '23505', null, 'a player is asked into a room once');
select throws_ok($$insert into private.live_result values (-1, '00000000-0000-4000-8000-0000000033f1', 'favorites', 2, 3)$$, '23505', null, 'a match counts once for an account');
select throws_ok($$insert into private.live_result values (-2, '00000000-0000-4000-8000-0000000033f1', 'favorites', 4, 3)$$, '23514', null, 'nobody is fourth of three');

delete from private.live_room where code = 'KXQT';
select is((select count(*)::int from private.live_invite where sent_by in (select id from private.live_player where token_hash = repeat('a', 64)) or user_id::text like '%33f_'), 2, 'a room''s invites go with it');
select is((select count(*)::int from private.live_result where match_id = -1), 2, 'a result stays');
delete from auth.users where email = 'a33f@example.test';
select is((select count(*)::int from private.live_result where match_id = -1), 1, 'until its account goes');
select is((select count(*)::int from private.live_invite where user_id::text like '%33f_'), 1, 'with the invites to it');

select is((select count(*)::int from unnest(array['anon', 'authenticated', 'service_role']) r, unnest(array['live_invite', 'live_result']) t
  where has_any_column_privilege(r, 'private.' || t, 'select, insert, update') or has_table_privilege(r, 'private.' || t, 'delete')), 0, 'no browser''s role has either');

select * from finish();
rollback;
