-- The admin's page of live games keeps its rules in the database (docs/milestones/M33-33d-live-games-admin.md). Run with
-- `npm run test:sql`. The route is src/app/api/admin/live/route.db.test.ts, and what a match writes
-- src/live/matches.plor-app.db.test.ts.
begin;
-- Same preamble as plor_app_role.test.sql: remote runs log in as cli_login_postgres.
set local role postgres;
set local search_path to extensions, public;
create extension if not exists pgtap with schema extensions;
select plan(23);

create function pg_temp.u(n int) returns uuid language sql immutable
  return ('00000000-0000-0000-0000-' || lpad(to_hex(n), 12, '0'))::uuid;
insert into auth.users (id, email) select pg_temp.u(n), n || '@live.example.test' from generate_series(1, 2) as s(n);
insert into private.admin (user_id) values (pg_temp.u(1));
create function pg_temp.id_of(t text) returns bigint language sql stable return (select id from private.live_category where text = t);

-- The clippings the game came with.
select is((select count(*)::int from private.planted_clipping where id < 96), 96, 'there are 96 clippings to start with, under the places they had in the code');
select is((select count(*)::int from private.planted_clipping where regexp_replace(body, '\s*\{C\}\s*', ' ') ~ '\s\s|^\s|\s$'), 0, 'each reads whole without its third gap');
select throws_ok(format('insert into private.planted_clipping (head, body) values (%L, %L)', 'zz', body), '23514', null, 'a clipping needs ' || why)
  from (values ('No gaps.', 'its gaps'), ('{A} {C} {B}', 'them in order'), ('{A} {A} {B} {C}', 'each once'), ('{A} {B} {C} {D}', 'no other')) as v (body, why);

-- An admin only.
select throws_ok(format('select private.%s', f), 'OB007', null, f || ' is an admin''s alone') from (values
  ('live_content(pg_temp.u(2))'), ('live_category_add(pg_temp.u(2), ''zz'', null)'), ('live_category_edit(pg_temp.u(2), 1, ''zz'')'),
  ('live_category_remove(pg_temp.u(2), 1)'), ('live_suggestion_dismiss(pg_temp.u(2), ''zz'')'),
  ('planted_clipping_save(pg_temp.u(2), null, ''zz'', ''{A}{B}{C}'')'), ('planted_clipping_remove(pg_temp.u(2), 1)')) as v (f);

-- What players wrote.
select private.keep_live_suggestions(array['zz One', 'ZZ one', '', 'zz two', 'PIZZA toppings'], array['zz one', 'Movies', 'zz two']);
select private.keep_live_suggestions(array['zz one'], array['zz one']);
select results_eq($$select key, written, picked from private.live_suggestion where key like 'zz%' or key in ('', 'pizza toppings') order by key$$,
  $$values ('zz one', 3, 2), ('zz two', 1, 1)$$, 'each text is counted once whatever its case; a blank or one of the game''s own isn''t');
select private.live_category_add(pg_temp.u(1), 'zz reworded', 'zz ONE');
select private.live_suggestion_dismiss(pg_temp.u(1), 'zz two');
select private.keep_live_suggestions(array['zz one', 'zz two'], '{}');
select is((select count(*)::int from jsonb_array_elements(private.live_content(pg_temp.u(1)) -> 'suggestions') s where s ->> 'text' ilike 'zz%'), 0,
  'one added in other words or dismissed waits no longer, also when it is written again');
select throws_ok($$select private.live_category_add(pg_temp.u(1), 'ZZ Reworded', null)$$, '23505', null, 'no category twice');

-- Editing a clipping puts another in its place; the old row stays as it was.
select private.planted_clipping_save(pg_temp.u(1), 0, 'zz edited', 'One. {A} Two. {B} Three. {C} Four.');
select is((select retired_at is not null and head <> 'zz edited' from private.planted_clipping where id = 0), true, 'an edited clipping keeps its words, out of play');
select throws_ok($$select private.planted_clipping_save(pg_temp.u(1), 0, 'zz again', '{A}{B}{C}')$$, 'OB020', null, 'and can''t be edited again');

select private.planted_clipping_remove(pg_temp.u(1), 1);
select private.live_category_edit(pg_temp.u(1), pg_temp.id_of('zz reworded'), 'zz again');
select private.live_category_remove(pg_temp.u(1), pg_temp.id_of('zz again'));

-- Enough stay for a full room (src/live/matches.plor-app.db.test.ts and planted's hold the numbers to the game's).
delete from private.live_category where id not in (select id from private.live_category order by id limit 48);
select throws_ok($$select private.live_category_remove(pg_temp.u(1), (select min(id) from private.live_category))$$, 'OB021', null, 'the last 48 categories stay');
update private.planted_clipping set retired_at = now() where id not in (select id from private.planted_clipping where retired_at is null order by id limit 12);
select throws_ok($$select private.planted_clipping_remove(pg_temp.u(1), 5)$$, 'OB021', null, 'and the last 12 clippings');

select is((select array_agg(detail ->> 'action' order by id) from private.base_log where actor = 'admin:' || pg_temp.u(1)),
  array['category_add', 'suggestion_dismiss', 'clipping_save', 'clipping_remove', 'category_edit', 'category_remove'], 'every change is logged, and no refused one');
select is((select detail ->> 'was' from private.base_log where actor = 'admin:' || pg_temp.u(1) and detail ->> 'action' = 'category_edit'), 'zz reworded', 'an edit with the old words');
select is((select count(*)::int from unnest(array['anon', 'authenticated', 'service_role']) r, unnest(array['planted_clipping', 'live_suggestion']) t
  where has_any_column_privilege(r, 'private.' || t, 'select, insert, update') or has_table_privilege(r, 'private.' || t, 'delete')), 0, 'no browser''s role has either table');

select * from finish();
rollback;
