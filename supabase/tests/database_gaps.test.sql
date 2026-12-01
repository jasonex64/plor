-- The database's gaps (docs/milestones/M13-13f-4-scale-and-leftovers.md, 13f-4b): a retired ID given for another thing
-- refused, a links batch with one unknown thing loading none. (The miss judged by the day's frozen question went with the old
-- game's rules, M23 23f-3b.) Run with `npm run test:sql`; its own "dg" things, rolled back.
begin;
set local role postgres;
set local search_path to extensions, public;
create extension if not exists pgtap with schema extensions;
select plan(4);

select private.import_source('wikidata', 'dg-test', '[
  {"id": "dg-root", "name": "dg root", "aliases": [], "thing_id": "00000000-0000-5000-8000-00000000d900"},
  {"id": "dg-a", "name": "dg a", "aliases": [{"alias": "dg a", "kind": "name"}], "kind_of": ["dg-root"], "thing_id": "00000000-0000-5000-8000-00000000d901"},
  {"id": "dg-b", "name": "dg b", "aliases": [{"alias": "dg b", "kind": "name"}], "kind_of": ["dg-root"], "thing_id": "00000000-0000-5000-8000-00000000d902"},
  {"id": "dg-c", "name": "dg c", "aliases": [{"alias": "dg c", "kind": "name"}], "thing_id": "00000000-0000-5000-8000-00000000d903"}]');
-- 1. A retired ID keeps pointing at its thing: given again for another thing, the import is refused.
select private.import_source('oewn', 'dg-test', '[{"id": "dg-o1", "name": "dg a", "aliases": [], "same_as": "wikidata:dg-a", "thing_id": "00000000-0000-5000-8000-00000000d9f0"}]');
select is((select thing_id from private.thing_retired where id = '00000000-0000-5000-8000-00000000d9f0'), '00000000-0000-5000-8000-00000000d901'::uuid,
  'a join retires the ID it would have had, pointing at its thing');
select throws_like($$ select private.import_source('oewn', 'dg-test', '[{"id": "dg-o2", "name": "dg b", "aliases": [], "same_as": "wikidata:dg-b", "thing_id": "00000000-0000-5000-8000-00000000d9f0"}]') $$,
  'import_source: retired IDs given for another thing: 00000000-0000-5000-8000-00000000d9f0 (retired for 00000000-0000-5000-8000-00000000d901, now given for 00000000-0000-5000-8000-00000000d902)',
  'the same ID given for another thing is refused, not left pointing at the old one');

-- 2. A links batch with one link the base doesn't hold loads none of them (13e-2's batch; 13f-4c): the good link
-- before it isn't left behind.
select throws_like($$ select private.load_links('[{"thing": "wikidata:dg-c", "name": "dg c", "kind_of": "wikidata:dg-root", "kind_of_name": "dg root"},
  {"thing": "wikidata:dg-nope", "name": "dg nope", "kind_of": "wikidata:dg-root", "kind_of_name": "dg root"}]') $$,
  '%is not in the base', 'a links batch with an unknown thing is refused');
select is((select count(*)::int from private.fact where thing_id = '00000000-0000-5000-8000-00000000d903' and trait = 'kind_of'), 0,
  'and the good link before it isn''t loaded');

select * from finish();
rollback;
