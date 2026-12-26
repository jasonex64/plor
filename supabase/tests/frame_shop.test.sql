-- private.dabloon_purchase and private.profile.frame keep their rules in the database (docs/milestones/M34-dabloons.md, 34d).
-- That no other role reaches the table, and that every policy is plor_app's, is private_schema.test.sql's check of every table.
-- Run with `npm run test:sql`.
begin;
-- Same preamble as plor_app_role.test.sql: remote runs log in as cli_login_postgres.
set local role postgres;
set local search_path to extensions, public;
create extension if not exists pgtap with schema extensions;
select plan(14);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000034b1', 's1@example.test'),
  ('00000000-0000-0000-0000-0000000034b2', 's2@example.test');
insert into private.profile (user_id, username) values
  ('00000000-0000-0000-0000-0000000034b1', 'shop_one'),
  ('00000000-0000-0000-0000-0000000034b2', 'shop_two');

select lives_ok($$insert into private.dabloon_purchase (user_id, frame, price)
  values ('00000000-0000-0000-0000-0000000034b1', 'ticket', 250)$$, 'a purchase: who, which frame, what they paid');
select throws_ok($$insert into private.dabloon_purchase (user_id, frame, price)
  values ('00000000-0000-0000-0000-0000000034b1', 'ticket', 250)$$, '23505', null, 'a frame is bought once');
select throws_ok($$insert into private.dabloon_purchase (user_id, frame, price)
  values ('00000000-0000-0000-0000-0000000034b2', 'ticket', 0)$$, '23514', null, 'nothing is free');
-- 34h: but the founder's frame, which is given.
select lives_ok($$insert into private.dabloon_purchase (user_id, frame, price)
  values ('00000000-0000-0000-0000-0000000034b2', 'founder', 0)$$, 'the founder''s frame costs nothing');
select lives_ok($$insert into private.dabloon_purchase (user_id, frame, price)
  values ('00000000-0000-0000-0000-0000000034b2', 'knittedscarf', 0)$$, 'nor does Knitted scarf, the other special frame');
select throws_ok($$insert into private.dabloon_purchase (user_id, frame, price)
  values ('00000000-0000-0000-0000-0000000034b2', 'gilded', 0)$$, '23514', null, 'a frame that is not special is never free');
select throws_ok($$insert into private.dabloon_purchase (user_id, frame, price)
  values ('00000000-0000-0000-0000-0000000034b1', 'founder', -1)$$, '23514', null, 'and nothing costs less');
select lives_ok($$update private.profile set frame = 'ticket' where user_id = '00000000-0000-0000-0000-0000000034b1'$$,
  'a player wears a frame they bought');
select throws_ok($$update private.profile set frame = 'ticket' where user_id = '00000000-0000-0000-0000-0000000034b2'$$,
  '23503', null, 'and not one that only someone else bought');

-- What plor_app may do.
select ok(has_table_privilege('plor_app', 'private.dabloon_purchase', 'select, insert'), 'plor_app can read and add purchases');
select ok(not has_table_privilege('plor_app', 'private.dabloon_purchase', 'update, delete, truncate'),
  'plor_app cannot change or remove one');
select ok(has_column_privilege('plor_app', 'private.profile', 'frame', 'update'), 'plor_app can change the frame worn');

-- Account deletion (M12), with a frame worn.
select lives_ok($$delete from auth.users where id = '00000000-0000-0000-0000-0000000034b1'$$, 'a player wearing a frame can be deleted');
select is((select count(*)::int from private.dabloon_purchase where user_id = '00000000-0000-0000-0000-0000000034b1'), 0, 'with their purchases');

select * from finish();
rollback;
