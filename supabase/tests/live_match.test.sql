-- The Favorites match's tables (docs/milestones/M33-33c-match.md): what they refuse, what goes with a room, and that no
-- browser's role reads them. What plor_app may do is in plor_app_role.test.sql. Run with `npm run test:sql`.
begin;
-- Same preamble as plor_app_role.test.sql: remote runs log in as cli_login_postgres.
set local role postgres;
set local search_path to extensions, public;
create extension if not exists pgtap with schema extensions;
select plan(13);

insert into private.live_room (code, topic) values ('KXQT', 'room:' || repeat('a', 27)), ('KXQW', 'room:' || repeat('b', 27));
insert into private.live_player (room_id, token_hash, name, colour) select id, repeat('a', 64), 'Ann', 0 from private.live_room where code in ('KXQT', 'KXQW');
create function pg_temp.start(room text, seed text default repeat('0', 64), ended timestamptz default null) returns bigint language sql
  begin atomic insert into private.live_match (room_id, seed, state, ended_at) select id, seed, '{}', ended from private.live_room where code = room returning id; end;

select lives_ok($$select pg_temp.start('KXQT')$$, 'a room has a match');
select throws_ok($$select pg_temp.start('KXQT')$$, '23505', null, 'and one at a time');
select lives_ok($$select pg_temp.start('KXQT', ended => now()), pg_temp.start('KXQW')$$, 'an ended one doesn''t count, nor another room''s');
select throws_ok($$select pg_temp.start('KXQT', 'a short seed', now())$$, '23514', null, 'a seed is 256 bits');

insert into private.live_move (match_id, player_id, move)
  select m.id, p.id, '{"do": "next"}' from private.live_match m join private.live_player p using (room_id);
delete from private.live_room where code = 'KXQT';
select is((select count(*)::int from private.live_match), 1, 'a room''s matches go with it');
select is((select count(*)::int from private.live_move), 1, 'and their moves');

select is((select count(*)::int from private.live_category), 120, 'there are 120 categories to start with');
select throws_ok($$insert into private.live_category (text) values ('pizza TOPPINGS')$$, '23505', null, 'none twice, whatever its case');
select throws_ok($$insert into private.live_category (text) values (repeat('x', 25))$$, '23514', null, 'none over 24 characters');
select throws_ok($$insert into private.live_category (text) values (' x')$$, '23514', null, 'nor with a space at its end');

select is((select count(*)::int from unnest(array['anon', 'authenticated', 'service_role']) r, unnest(array['live_match', 'live_move', 'live_category']) t
  where has_any_column_privilege(r, 'private.' || t, 'select, insert, update') or has_table_privilege(r, 'private.' || t, 'delete')), 0, 'no browser''s role has any of the three');
select ok(not has_any_column_privilege('plor_app', 'private.live_move', 'select'), 'the app writes the log and doesn''t read it');
select ok(not has_column_privilege('plor_app', 'private.live_match', 'seed', 'update'), 'and can''t change a seed');

select * from finish();
rollback;
