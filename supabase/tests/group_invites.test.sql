-- private.group_invite keeps its rules in the database (docs/milestones/M37-group-invites.md). Run with `npm run test:sql`.
begin;
-- Same preamble as plor_app_role.test.sql: remote runs log in as cli_login_postgres.
set local role postgres;
set local search_path to extensions, public;
create extension if not exists pgtap with schema extensions;
select plan(27);

create function pg_temp.u(n int) returns uuid language sql immutable
  return ('00000000-0000-0000-0000-' || lpad(to_hex(n), 12, '0'))::uuid;
insert into auth.users (id, email) select pg_temp.u(n), n || '@invites.example.test' from generate_series(1, 6) as s(n);

-- Grants: read, added and deleted, never changed. A comma list is true when any one privilege is held.
select ok(has_table_privilege('plor_app', 'private.group_invite', 'select') and has_table_privilege('plor_app', 'private.group_invite', 'insert')
  and has_table_privilege('plor_app', 'private.group_invite', 'delete'), 'plor_app reads, adds and deletes invites');
select ok(not has_table_privilege('plor_app', 'private.group_invite', 'update, truncate, references, trigger'),
  'plor_app cannot update, truncate, reference or trigger on invites');
select ok(not has_table_privilege('anon', 'private.group_invite', 'select, insert, update, delete')
  and not has_table_privilege('authenticated', 'private.group_invite', 'select, insert, update, delete')
  and not has_table_privilege('service_role', 'private.group_invite', 'select, insert, update, delete'), 'the Data API roles have nothing');
select is((select relrowsecurity from pg_class where oid = 'private.group_invite'::regclass), true, 'invites have RLS on');
select is(
  (select array_agg(format('%s %s %s', policyname, cmd, array_to_string(roles, ',')) order by policyname)
   from pg_policies where schemaname = 'private' and tablename = 'group_invite'),
  array['group_invite_plor_app_delete DELETE plor_app', 'group_invite_plor_app_insert INSERT plor_app',
    'group_invite_plor_app_select SELECT plor_app'], 'one plor_app policy per granted command and no other');
select has_index('private', 'group_invite', 'group_invite_invitee', array['invitee'], 'invites are indexed by invitee');

-- The functions: group_invites_answered and block_ends_friendship run with the caller's rights, unblock with its owner's, as before.
select is(
  (select array_agg(format('%s %s %s', proname, prosecdef, proconfig) order by proname) from pg_proc
   where oid in ('private.group_invites_answered()'::regprocedure, 'private.block_ends_friendship()'::regprocedure, 'private.unblock(uuid,uuid)'::regprocedure)),
  array['block_ends_friendship f {"search_path=\"\""}', 'group_invites_answered f {"search_path=\"\""}', 'unblock t {"search_path=\"\""}'],
  'each keeps its rights and an empty search_path');
select ok(has_function_privilege('plor_app', 'private.unblock(uuid,uuid)', 'execute')
  and not has_function_privilege('authenticated', 'private.unblock(uuid,uuid)', 'execute')
  and not has_function_privilege('plor_app', 'private.group_invites_answered()', 'execute')
  and not has_function_privilege('plor_app', 'private.block_ends_friendship()', 'execute'), 'and its grants');

-- Two groups: 1 made 'a', with 2 in it; 2 made 'b'.
create temp table g (name text primary key, id uuid);
create function pg_temp.make_group(name text, creator uuid, code text) returns uuid language sql as $$
  with g as (insert into private.player_group (name, creator_id, invite_code) values (name, creator, code) returning id),
       m as (insert into private.group_member (group_id, user_id) select id, creator from g)
  select id from g
$$;
create function pg_temp.g(n text) returns uuid language sql stable return (select id from g where name = n);
insert into g values ('a', pg_temp.make_group('A', pg_temp.u(1), lpad('1', 10, 'i'))), ('b', pg_temp.make_group('B', pg_temp.u(2), lpad('2', 10, 'i')));
insert into private.group_member (group_id, user_id) values (pg_temp.g('a'), pg_temp.u(2));
create function pg_temp.invite(n text, inviter int, invitee int) returns void language sql as $$
  insert into private.group_invite (group_id, inviter, invitee) values (pg_temp.g(n), pg_temp.u(inviter), pg_temp.u(invitee))
$$;
create function pg_temp.invites() returns text[] language sql stable as $$
  select coalesce(array_agg(format('%s:%s>%s', g.name, right(i.inviter::text, 1), right(i.invitee::text, 1))
                            order by g.name, i.inviter, i.invitee), '{}')
  from private.group_invite i join g on g.id = i.group_id
$$;

select lives_ok($$select pg_temp.invite('a', 1, 3)$$, 'a member invites a player');
select throws_ok($$select pg_temp.invite('a', 1, 3)$$, '23505', null, 'the same invite twice is one');
select lives_ok($$select pg_temp.invite('a', 2, 3)$$, 'another member may invite the same player');
select throws_ok($$select pg_temp.invite('b', 1, 3)$$, '23503', null, 'a player who isn''t in the group cannot invite to it');
select throws_ok($$select pg_temp.invite('a', 1, 1)$$, '23514', null, 'nor anyone themselves');
select throws_ok($$select pg_temp.invite('a', 1, 255)$$, '23503', null, 'an invitee must be an existing auth user');

-- Joining, however it is done, answers every invite to that group and no other.
select pg_temp.invite('b', 2, 3), pg_temp.invite('a', 1, 4);
insert into private.group_member (group_id, user_id) values (pg_temp.g('a'), pg_temp.u(3));
select is(pg_temp.invites(), array['a:1>4', 'b:2>3'], 'a join takes that player''s invites to the group, and only those');

-- An invite to a player who is already a member (one sent at the moment they joined) goes when they do.
select pg_temp.invite('a', 1, 2);
delete from private.group_member where group_id = pg_temp.g('a') and user_id = pg_temp.u(2);
select is(pg_temp.invites(), array['a:1>4', 'b:2>3'], 'a member who goes leaves no invite to come back on');
insert into private.group_member (group_id, user_id) values (pg_temp.g('a'), pg_temp.u(2));

-- A member who leaves takes their invites with them; the others' stay.
select pg_temp.invite('a', 2, 4), pg_temp.invite('a', 3, 4);
delete from private.group_member where group_id = pg_temp.g('a') and user_id = pg_temp.u(3);
select is(pg_temp.invites(), array['a:1>4', 'a:2>4', 'b:2>3'], 'leaving ends the invites that member sent to the group');

-- A block takes back the blocker's own invites to the blocked player; the blocked player's stay until the unblock.
select pg_temp.invite('a', 1, 5), pg_temp.invite('b', 2, 1);
insert into private.block (blocker, blocked) values (pg_temp.u(1), pg_temp.u(2)), (pg_temp.u(2), pg_temp.u(4));
select is(pg_temp.invites(), array['a:1>4', 'a:1>5', 'b:2>1', 'b:2>3'], 'a block takes back the blocker''s invites to the blocked player alone');
insert into private.friend_request (sender, receiver) values (pg_temp.u(2), pg_temp.u(1));
insert into private.friendship (user_a, user_b) values (pg_temp.u(1), pg_temp.u(5));
select is(private.unblock(pg_temp.u(2), pg_temp.u(1)), false, 'unblocking the wrong way round finds no block');
select is(pg_temp.invites(), array['a:1>4', 'a:1>5', 'b:2>1', 'b:2>3'], 'and deletes no invite');
select is(private.unblock(pg_temp.u(1), pg_temp.u(2)), true, 'the blocker unblocks');
select is(pg_temp.invites(), array['a:1>4', 'a:1>5', 'b:2>3'], 'and the hidden invite goes, with no other');
select is((select count(*)::int from private.friend_request where sender = pg_temp.u(2) and receiver = pg_temp.u(1)), 0, 'the hidden friend request still goes with it');
insert into private.block (blocker, blocked) values (pg_temp.u(1), pg_temp.u(5));
select is((select count(*)::int from private.friendship where user_a = pg_temp.u(1) and user_b = pg_temp.u(5)), 0, 'and a block still ends the friendship');

-- Deleting the invitee, and the group.
select is(pg_temp.invites(), array['a:1>4', 'b:2>3'], 'that block took back the invite to 5');
delete from auth.users where id = pg_temp.u(4);
select is(pg_temp.invites(), array['b:2>3'], 'a deleted account has no invites');
delete from private.player_group where id = pg_temp.g('b');
select is(pg_temp.invites(), '{}', 'a deleted group has none');

select * from finish();
rollback;
