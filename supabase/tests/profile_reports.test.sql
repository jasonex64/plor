-- private.profile_report and private.decide_reported_profile keep their rules in the database
-- (docs/milestones/M39-report-a-profile.md). Run with `npm run test:sql`. The routes are src/app/api/admin/reports/profile/route.db.test.ts.
begin;
-- Same preamble as plor_app_role.test.sql: remote runs log in as cli_login_postgres.
set local role postgres;
set local search_path to extensions, public;
create extension if not exists pgtap with schema extensions;
select plan(14);

-- 1 is an admin; 2 and 5 are reported; 3 and 4 report.
create function pg_temp.u(n int) returns uuid language sql immutable
  return ('00000000-0000-0000-0000-' || lpad(to_hex(n), 12, '0'))::uuid;
insert into auth.users (id, email) select pg_temp.u(n), n || '@report.example.test' from generate_series(1, 5) as s(n);
insert into private.profile (user_id, username) select pg_temp.u(n), 'rep' || n from generate_series(1, 5) as s(n);
update private.profile set display_name = 'Two', bio = 'a rude bio' where user_id = pg_temp.u(2);
insert into private.admin (user_id) values (pg_temp.u(1));

insert into private.profile_report (reported_id, reporter_id) values (pg_temp.u(2), pg_temp.u(3)), (pg_temp.u(2), pg_temp.u(4));
select throws_ok($$insert into private.profile_report (reported_id, reporter_id) values (pg_temp.u(2), pg_temp.u(3))$$,
  '23505', null, 'one waiting report per reporter and profile');
select throws_ok($$insert into private.profile_report (reported_id, reporter_id) values (pg_temp.u(3), pg_temp.u(3))$$,
  '23514', null, 'nobody reports themself');

select is(private.decide_reported_profile(pg_temp.u(3), pg_temp.u(2), true), false, 'a player who isn''t an admin decides nothing');
select is(private.decide_reported_profile(pg_temp.u(1), pg_temp.u(4), true), false, 'nor does an admin, for a profile with no report');
select is((select count(*)::int from private.profile_decision) + (select count(*)::int from private.profile_report), 2,
  'nothing is recorded, and both reports still wait');

select is(private.decide_reported_profile(pg_temp.u(1), pg_temp.u(2), false), true, 'an admin keeps a reported profile');
select results_eq($$select display_name, bio from private.profile where user_id = pg_temp.u(2)$$, $$values ('Two', 'a rude bio')$$, 'which stays as it was');
select is(private.decide_reported_profile(pg_temp.u(1), pg_temp.u(2), true), false, 'its reports are answered, so there is nothing more to decide');

select lives_ok($$insert into private.profile_report (reported_id, reporter_id) values (pg_temp.u(2), pg_temp.u(3))$$,
  'the same player may report it again');
select is(private.decide_reported_profile(pg_temp.u(1), pg_temp.u(2), true), true, 'an admin clears it');
select results_eq($$select username::text, display_name, bio from private.profile where user_id = pg_temp.u(2)$$,
  $$values ('rep2', null::text, null::text)$$, 'the display name and bio go, the username stays');
select results_eq(
  $$select admin_id, player_id, cleared, display_name, bio, decided_at = now() from private.profile_decision order by id$$,
  $$values (pg_temp.u(1), pg_temp.u(2), false, 'Two', 'a rude bio', true), (pg_temp.u(1), pg_temp.u(2), true, 'Two', 'a rude bio', true)$$,
  'each decision is recorded: who, whose, what was done, what it said and when');

-- Reports and records go with an account, on either side.
insert into private.profile_report (reported_id, reporter_id) values (pg_temp.u(2), pg_temp.u(3)), (pg_temp.u(5), pg_temp.u(2)), (pg_temp.u(5), pg_temp.u(4));
delete from auth.users where id = pg_temp.u(2);
select results_eq($$select reported_id, reporter_id from private.profile_report$$, $$values (pg_temp.u(5), pg_temp.u(4))$$,
  'deleting an account deletes the reports of it and by it, and no others');
select is((select count(*)::int from private.profile_decision), 0, 'and the decisions on it');

select * from finish();
rollback;
