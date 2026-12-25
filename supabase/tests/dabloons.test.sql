-- private.dabloon_ledger and private.dabloon_seen keep their rules in the database (docs/milestones/M34-dabloons.md, 34b).
-- That no other role reaches them, and that every policy is plor_app's, is private_schema.test.sql's check of every table.
-- Run with `npm run test:sql`.
begin;
-- Same preamble as plor_app_role.test.sql: remote runs log in as cli_login_postgres.
set local role postgres;
set local search_path to extensions, public;
create extension if not exists pgtap with schema extensions;
select plan(19);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000034a1', 'd1@example.test'),
  ('00000000-0000-0000-0000-0000000034a2', 'd2@example.test');

select lives_ok($$insert into private.dabloon_ledger (user_id, reason, day, amount)
  values ('00000000-0000-0000-0000-0000000034a1', 'daily', '2000-01-03', 10)$$, 'a payment: who, why, for which day, how much');
select throws_ok($$insert into private.dabloon_ledger (user_id, reason, day, amount)
  values ('00000000-0000-0000-0000-0000000034a1', 'daily', '2000-01-03', 40)$$,
  '23505', null, 'one payment per player, reason and day: nothing is paid twice');
select lives_ok($$insert into private.dabloon_ledger (user_id, reason, day, amount)
  values ('00000000-0000-0000-0000-0000000034a1', 'all_games', '2000-01-03', 10)$$, 'another reason the same day is a payment of its own');
select throws_ok($$insert into private.dabloon_ledger (user_id, reason, day, amount)
  values ('00000000-0000-0000-0000-0000000034a2', 'daily', '2000-01-03', 0)$$, '23514', null, 'a payment is more than nothing');
select throws_ok($$insert into private.dabloon_ledger (user_id, reason, day, amount)
  values ('00000000-0000-0000-0000-0000000034a2', 'gift', '2000-01-03', 10)$$, '23514', null, 'only the known reasons pay');
-- 34i: the founder's payment, on any day of the week, as large as it is; once a day like every other.
select lives_ok($$insert into private.dabloon_ledger (user_id, reason, day, amount)
  values ('00000000-0000-0000-0000-0000000034a2', 'founder', '2000-01-05', 9999999)$$, 'the founder''s payment is a reason, on a day that is no Monday');
select throws_ok($$insert into private.dabloon_ledger (user_id, reason, day, amount)
  values ('00000000-0000-0000-0000-0000000034a2', 'founder', '2000-01-05', 1)$$, '23505', null, 'the founder''s payment pays once a day too');
select lives_ok($$delete from private.dabloon_ledger where reason = 'founder'$$, 'and is taken out again, so the sums below stand');
select throws_ok($$insert into private.dabloon_ledger (user_id, reason, day, amount)
  values ('00000000-0000-0000-0000-0000000034a2', 'weekly_group', '2000-01-04', 10)$$, '23514', null, 'a week''s payment is dated its Monday');
-- Missions (docs/milestones/M34-34f-missions.md).
select lives_ok($$insert into private.dabloon_ledger (user_id, reason, day, amount)
  values ('00000000-0000-0000-0000-0000000034a1', 'mission_win', '2000-01-03', 50)$$, 'a mission pays, by its name');
select throws_ok($$insert into private.dabloon_ledger (user_id, reason, day, amount)
  values ('00000000-0000-0000-0000-0000000034a1', 'mission_win', '2000-01-03', 50)$$, '23505', null, 'once a week');
select throws_ok($$insert into private.dabloon_ledger (user_id, reason, day, amount)
  values ('00000000-0000-0000-0000-0000000034a2', 'mission_win', '2000-01-04', 50)$$, '23514', null, 'dated its week''s Monday');
select throws_ok($$insert into private.dabloon_ledger (user_id, reason, day, amount)
  values ('00000000-0000-0000-0000-0000000034a2', 'mission_', '2000-01-03', 50)$$, '23514', null, 'and never without a name');

-- What plor_app may do.
select ok(has_table_privilege('plor_app', 'private.dabloon_ledger', 'select, insert'), 'plor_app can read and add payments');
select ok(not has_table_privilege('plor_app', 'private.dabloon_ledger', 'update, delete, truncate'),
  'plor_app cannot change or remove a payment');
select ok(not has_table_privilege('plor_app', 'private.dabloon_seen', 'delete, truncate'), 'nor remove what a player has seen');

-- Account deletion (M12).
insert into private.dabloon_seen (user_id, payment_id) select user_id, max(id) from private.dabloon_ledger group by user_id;
insert into private.dabloon_ledger (user_id, reason, day, amount) values ('00000000-0000-0000-0000-0000000034a2', 'daily', '2000-01-03', 10);
delete from auth.users where id = '00000000-0000-0000-0000-0000000034a1';
select is((select count(*)::int from private.dabloon_ledger where user_id = '00000000-0000-0000-0000-0000000034a1'), 0, 'deleting a user deletes their payments');
select is((select count(*)::int from private.dabloon_seen where user_id = '00000000-0000-0000-0000-0000000034a1'), 0, 'and what they have seen');
select is((select count(*)::int from private.dabloon_ledger where user_id = '00000000-0000-0000-0000-0000000034a2'), 1, 'and nobody else''s');

select * from finish();
rollback;
