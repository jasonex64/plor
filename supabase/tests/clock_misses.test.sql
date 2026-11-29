-- A text typed on a day on a clock (format 4) is stored for the Lists page and makes no answer however many players type it
-- (docs/milestones/M23-23e-drafting-and-approving.md, 23e-2, design 6; the human's answer 53; since M23 23f-3b private.record_miss
-- does only that, for every day). Run with `npm run test:sql`.
begin;
-- Same preamble as plor_app_role.test.sql: remote runs log in as cli_login_postgres.
set local role postgres;
set local search_path to extensions, public;
create extension if not exists pgtap with schema extensions;
select plan(5);

select private.import_source('wikidata', 'cm-test', '[
  {"id": "cm-animal", "name": "animal", "aliases": [{"alias": "cm animal", "kind": "name"}]},
  {"id": "cm-bear", "name": "bear", "aliases": [{"alias": "cm bear", "kind": "name"}], "kind_of": ["cm-animal"]}
]'::jsonb);
select private.define_category('cm_animal', 'animal', 'wikidata', 'cm-animal', null);

-- A day on a clock asking the category in question 1.
insert into private.puzzle (game_id, puzzle_date, content) values
  ('offbeat', '2000-02-01', jsonb_build_object('format', 4, 'game_id', 'offbeat', 'date', '2000-02-01', 'questions', jsonb_build_array(
    jsonb_build_object('prompt', 'Name an animal', 'category', 'cm_animal', 'levels', '{}'::jsonb, 'rare', '[]'::jsonb, 'size', 1,
      'root', (select root from private.category where key = 'cm_animal'), 'member_of', null))));

create function pg_temp.u(n int) returns uuid language sql immutable
  return ('00000000-0000-0000-0000-' || lpad(to_hex(n), 12, '0'))::uuid;
insert into auth.users (id, email) select pg_temp.u(n), n || '@clockmisses.example.test' from generate_series(1, 5) as s(n);
insert into private.run (user_id, game_id, puzzle_date) select pg_temp.u(n), 'offbeat', '2000-02-01' from generate_series(1, 5) as s(n);

-- Player n types text on question 1 of the day.
create function pg_temp.miss(n int, text text) returns boolean language sql
  return private.record_miss(pg_temp.u(n), 'offbeat', '2000-02-01', 0, text, text);

select ok((select bool_and(pg_temp.miss(n, 'cm jackalope')) from generate_series(1, 4) as s(n)), 'four players'' misses on a day on a clock are logged');
select is((select count(*)::int from private.missed_answer where puzzle_date = '2000-02-01' and normalized = 'cm jackalope'), 4, 'each one is stored');
select is((select count(*)::int from private.thing_alias where alias = 'cm jackalope'), 0, 'they make no answer');
select is((select count(*)::int from private.base_log where action = 'miss_review' and detail ->> 'text' = 'cm jackalope'), 0, 'and nothing is logged as a decision');
select ok(not private.record_miss(pg_temp.u(1), 'offbeat', '2000-02-01', 1, 'x', 'x'), 'a miss on a question the player is not on is not logged');
select * from finish();
rollback;
