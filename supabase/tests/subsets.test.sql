-- Subsets of any category (docs/milestones/M13-13e-4-subsets.md, 13e-4a; the baseline migration): facts
-- and numbers on import, each filter, answers as of a day, and
-- the new table's grants (approval's frozen `where` and the learning from misses on subsets went with the old game, M23 23f-3b). Run with `npm run test:sql`. now() is fixed inside this transaction, so "earlier" moments
-- are made by moving timestamps back.
begin;
-- Same preamble as plor_app_role.test.sql: remote runs log in as cli_login_postgres.
set local role postgres;
set local search_path to extensions, public;
create extension if not exists pgtap with schema extensions;
select plan(22);

-- The base: countries (UN members) with continents and populations, capitals with their country, animals with a status.
create function pg_temp.c(id text, name text, continent text, pop bigint, extra jsonb = '[]') returns jsonb language sql
  return jsonb_build_object('id', id, 'name', name, 'kind_of', jsonb_build_array('sb-country'), 'member_of', jsonb_build_array('sb-un'),
    'continent', jsonb_build_array(continent), 'population', jsonb_build_object('value', pop, 'as_of', '2025-01-01'),
    'aliases', jsonb_build_array(jsonb_build_object('alias', lower(name), 'kind', 'name')) || extra);
select is(private.import_source('wikidata', 'sb-1', jsonb_build_array(
  '{"id": "sb-country", "name": "country", "aliases": [{"alias": "sb country", "kind": "name"}]}'::jsonb,
  '{"id": "sb-un", "name": "United Nations", "aliases": []}'::jsonb,
  '{"id": "sb-africa", "name": "Africa", "aliases": [{"alias": "sb africa", "kind": "name"}]}'::jsonb,
  '{"id": "sb-europe", "name": "Europe", "aliases": [{"alias": "sb europe", "kind": "name"}]}'::jsonb,
  pg_temp.c('sb-kenya', 'Kenya', 'sb-africa', 50000000), pg_temp.c('sb-ghana', 'Ghana', 'sb-africa', 30000000),
  pg_temp.c('sb-egypt', 'Egypt', 'sb-africa', 100000000), pg_temp.c('sb-guinea', 'Guinea', 'sb-africa', 13000000),
  pg_temp.c('sb-djibouti', 'Djibouti', 'sb-africa', 1000000), pg_temp.c('sb-denmark', 'Denmark', 'sb-europe', 5000000),
  pg_temp.c('sb-greece', 'Greece', 'sb-europe', 10000000), pg_temp.c('sb-dominica', 'Dominica', 'sb-europe', 70000),
  pg_temp.c('sb-gambia', 'The Gambia', 'sb-africa', 2000000, '[{"alias": "gambia", "kind": "synonym"}]'),
  pg_temp.c('sb-germany', 'Germany', 'sb-europe', 80000000, '[{"alias": "deutschland", "kind": "synonym"}]'),
  '{"id": "sb-capital", "name": "capital city", "aliases": []}'::jsonb,
  '{"id": "sb-nairobi", "name": "Nairobi", "aliases": [{"alias": "nairobi", "kind": "name"}], "kind_of": ["sb-capital"], "country": ["sb-kenya"]}'::jsonb,
  '{"id": "sb-athens", "name": "Athens", "aliases": [{"alias": "athens", "kind": "name"}], "kind_of": ["sb-capital"], "country": ["sb-greece"]}'::jsonb,
  '{"id": "sb-animal", "name": "animal", "aliases": []}'::jsonb,
  '{"id": "sb-endangered", "name": "endangered", "aliases": [{"alias": "sb endangered", "kind": "name"}]}'::jsonb,
  '{"id": "sb-lc", "name": "least concern", "aliases": []}'::jsonb,
  '{"id": "sb-tiger", "name": "tiger", "aliases": [{"alias": "sb tiger", "kind": "name"}], "kind_of": ["sb-animal"], "conservation_status": ["sb-endangered"]}'::jsonb,
  '{"id": "sb-cat", "name": "cat", "aliases": [{"alias": "sb cat", "kind": "name"}], "kind_of": ["sb-animal"], "conservation_status": ["sb-lc"]}'::jsonb
)) -> 'numbers', '10'::jsonb, 'an import adds its populations as number facts');
select is((select count(*)::int from private.fact f join private.thing_source s on s.thing_id = f.thing_id and s.source_id like 'sb-%'
  where f.trait in ('country', 'continent', 'conservation_status')), 14, 'and its country, continent and status facts');

select private.define_category('sb_country', 'country', 'wikidata', 'sb-country', 'sb-un');
select private.define_category('sb_capital', 'capital', 'wikidata', 'sb-capital', null);
select private.define_category('sb_animal', 'animal', 'wikidata', 'sb-animal', null);
select private.define_subset('sb_african', 'African country', 'sb_country', 'wikidata', '{"trait": "continent", "values": ["sb-africa"]}');
select private.define_subset('sb_big', 'big country', 'sb_country', 'wikidata', '{"number": "population", "at_least": 40000000}');
select private.define_subset('sb_g', 'country starting with G', 'sb_country', 'wikidata', '{"starts_with": "g"}');
select private.define_subset('sb_d', 'country starting with D', 'sb_country', 'wikidata', '{"starts_with": "d"}');
select private.define_subset('sb_african_capital', 'African capital', 'sb_capital', 'wikidata',
  '{"trait": "continent", "values": ["sb-africa"], "via": "country"}');
select private.define_subset('sb_endangered', 'endangered animal', 'sb_animal', 'wikidata', '{"trait": "conservation_status", "values": ["sb-endangered"]}');

create function pg_temp.id(ref text) returns uuid language sql return private.thing_by_ref('wikidata', ref);
create function pg_temp.names(cat text) returns text language sql
  return (select string_agg(t.name, ', ' order by t.name) from private.category_members(cat) m join private.thing t on t.id = m);

select is((select (root, member_of)::text from private.category where key = 'sb_african'),
  (select (root, member_of)::text from private.category where key = 'sb_country'), 'a subset takes its base''s root and member_of');
select throws_ok($$ select private.define_subset('sb_x', 'x', 'sb_nope', 'wikidata', '{"starts_with": "x"}') $$, 'P0001', null,
  'a subset of an unknown base is refused');
select throws_ok($$ select private.define_subset('sb_x', 'x', 'sb_country', 'wikidata', '{"trait": "continent", "values": ["sb-mars"]}') $$,
  'P0001', null, 'a fact value that isn''t loaded is refused');
select throws_ok($$ insert into private.category (key, name, root, starts_with, number_trait, at_least)
  values ('sb_two', 'two', private.thing_by_ref('wikidata', 'sb-country'), 'a', 'population', 1) $$, '23514', null,
  'a category holds one filter at most');

-- Each filter's members.
select is(pg_temp.names('sb_african'), 'Djibouti, Egypt, Ghana, Guinea, Kenya, The Gambia', 'a fact filter');
select is(pg_temp.names('sb_big'), 'Egypt, Germany, Kenya', 'a number filter: at least');
select is(pg_temp.names('sb_g'), 'Germany, Ghana, Greece, Guinea, The Gambia', 'a letter filter, a leading "the" ignored');
select is(pg_temp.names('sb_d'), 'Denmark, Djibouti, Dominica, Germany', 'any of a thing''s names can start with the letter (deutschland)');
select is(pg_temp.names('sb_african_capital'), 'Nairobi', 'a continent through the thing''s country');
select is(pg_temp.names('sb_endangered'), 'tiger', 'a status filter');
select private.define_subset('sb_either', 'animal of either status', 'sb_animal', 'wikidata', '{"trait": "conservation_status", "values": ["sb-endangered", "sb-lc"]}');
select is(pg_temp.names('sb_either'), 'cat, tiger', 'a fact filter of several values takes any of them (13e-4b)');
select ok(private.in_category_now(pg_temp.id('sb-kenya'), 'sb_african') and not private.in_category_now(pg_temp.id('sb-denmark'), 'sb_african'),
  'in_category_now applies the filter');

-- Answers, as of the day.
create function pg_temp.resolves(d date, i int, t text) returns text language sql
  return (select string_agg(x.name, ', ' order by x.name) from private.resolve_answer('offbeat', d, i, array[t]) r join private.thing x on x.id = r.thing_id);

-- A started day keeps what it had (answers as of the day: 13b). Everything in this base dates from 3 days ago, and
-- the old days' answers from 2; then a population, a continent and a name change now.
update private.thing_alias a set added_at = now() - interval '3 days' from private.thing_source s where s.thing_id = a.thing_id and s.source_id like 'sb-%';
update private.fact f set added_at = now() - interval '3 days' from private.thing_source s where s.thing_id = f.thing_id and s.source_id like 'sb-%';
update private.number_fact n set added_at = now() - interval '3 days' from private.thing_source s where s.thing_id = n.thing_id and s.source_id like 'sb-%';
select private.define_subset('sb_mid', 'country of 4,000,000+', 'sb_country', 'wikidata', '{"number": "population", "at_least": 4000000}');
create function pg_temp.old_day(d date, cat text) returns jsonb language sql return jsonb_build_object('format', 4, 'game_id', 'offbeat',
  'date', d, 'approved_at', now() - interval '2 days', 'questions', jsonb_build_array(jsonb_build_object('prompt', 'Name one',
  'category', cat, 'levels', '{}'::jsonb,
  'root', pg_temp.id('sb-country'), 'member_of', pg_temp.id('sb-un'), 'members', 1,
  'where', (select private.category_where(c) from private.category c where c.key = cat))));
insert into private.puzzle (game_id, puzzle_date, content) values
  ('offbeat', '2000-02-01', pg_temp.old_day('2000-02-01', 'sb_mid')),
  ('offbeat', '2000-02-02', pg_temp.old_day('2000-02-02', 'sb_african')),
  ('offbeat', '2000-02-03', pg_temp.old_day('2000-02-03', 'sb_d'));
select is(private.import_source('wikidata', 'sb-2', jsonb_build_array(pg_temp.c('sb-denmark', 'Denmark', 'sb-europe', 3000000))) -> 'numbers',
  '1'::jsonb, 'a changed population is a new number fact');
select is((select count(*)::int from private.number_fact where thing_id = pg_temp.id('sb-denmark') and removed_at = now()), 1, 'and the old one ends now');
select is(private.import_source('wikidata', 'sb-3', jsonb_build_array(pg_temp.c('sb-denmark', 'Denmark', 'sb-europe', 3000000))) -> 'numbers',
  '0'::jsonb, 'the same population again adds nothing');
update private.fact set removed_at = now() where thing_id = pg_temp.id('sb-kenya') and trait = 'continent';
update private.thing_alias set removed_at = now() where thing_id = pg_temp.id('sb-germany') and alias = 'deutschland';
select ok(not private.in_category_now(pg_temp.id('sb-denmark'), 'sb_mid'), 'the subset follows the new number');
select is(pg_temp.resolves('2000-02-01', 0, 'denmark'), 'Denmark', 'but a started day keeps the number it had');
select ok(not private.in_category_now(pg_temp.id('sb-kenya'), 'sb_african') and pg_temp.resolves('2000-02-02', 0, 'kenya') = 'Kenya',
  'and the facts');
select ok(not private.in_category_now(pg_temp.id('sb-germany'), 'sb_d') and pg_temp.resolves('2000-02-03', 0, 'deutschland') = 'Germany',
  'and the names a letter subset reads');

-- The new table holds no grant for the app (the functions plor_app runs read it as their owner).
select ok(not has_table_privilege('plor_app', 'private.number_fact', 'select') and not has_table_privilege('plor_app', 'private.number_fact', 'insert'),
  'plor_app can''t read or write number facts');

select * from finish();
rollback;
