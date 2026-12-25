-- M40 (docs/milestones/M40-draft-days-on-the-site.md; 20261225220000_draft_on_the_site.sql): a missed day may be published with no
-- admin only for today, only for a game that has none, and never over a day that is there; what it is drawn from is readable
-- only until then; and the counts Fragments draws from follow the dictionary. Run with `npm run test:sql`.
begin;
-- Same preamble as plor_app_role.test.sql: remote runs log in as cli_login_postgres.
set local role postgres;
set local search_path to extensions, public;
create extension if not exists pgtap with schema extensions;
select plan(25);

create temp table d as select private.today() as today, private.today() + 1 as ahead, private.today() - 1 as past;
-- Days this test needs free (a developer's own stack may hold today's).
set local session_replication_role = replica;
delete from private.puzzle where puzzle_date >= (select past from d);
delete from private.letter_values_key where puzzle_date >= (select past from d);
delete from private.dictionary_word;
set local session_replication_role = origin;

create function pg_temp.tilt(p_date date, p_e int default 7) returns jsonb language sql as $$
  select jsonb_build_object('format', 1, 'game_id', 'letter-values', 'date', p_date, 'clue', 'elephants',
    'values', (select jsonb_object_agg(chr(l), 2) from generate_series(97, 122) l) || jsonb_build_object('e', p_e), 'given', '["e", "s", "t"]'::jsonb)
$$;
create function pg_temp.fragments(p_date date, p_format int default 1) returns jsonb language sql as $$
  select jsonb_build_object('format', p_format, 'game_id', 'substrings', 'date', p_date, 'rounds', '["ou","lu","att","yin","odo","hec","vet"]'::jsonb, 'bonus_letter', 'f')
$$;

insert into private.dictionary_word (word_key, spelling, plain, everyday) values
  ('banana', 'banana', 'banana', true), ('ban', 'ban', 'ban', false), ('its', 'it''s', 'it''s', true), ('its', 'its', 'its', false);
select private.count_substring_sets();
select is((select row(words, everyday)::text from private.substring_set where letters = 'an'), '(2,1)', 'a word holding a set twice counts once, and everyday words apart');
select is((select row(words, everyday)::text from private.substring_set where letters = 'its'), '(1,1)', 'two spellings are one word, everyday if either is');
delete from private.dictionary_word where word_key = 'banana';
select private.count_substring_sets();
select is((select count(*)::int from private.substring_set where letters = 'na'), 0, 'a count after a load leaves nothing of the old dictionary');

select is(private.fill_words(), array['its'], 'the everyday words are readable while Tilt has no day today');
select is(private.fill_puzzle(pg_temp.tilt((select today from d))), true, 'today''s missing Tilt is filled');
select is(private.fill_words(), null, 'and its words are not readable once it has one');
select is((select content ->> 'target' from private.puzzle where game_id = 'letter-values' and puzzle_date = (select today from d)), '28', 'the filled day holds its total');
select ok((select content -> 'filled' = 'true' and content ? 'approved_at' and not content ? 'values' from private.puzzle where game_id = 'letter-values' and puzzle_date = (select today from d)),
  'says that it was filled and when, and holds no letter values');
select is((select letter_values ->> 'e' from private.letter_values_key where puzzle_date = (select today from d)), '7', 'its values are in the key');
select is(private.fill_puzzle(pg_temp.tilt((select today from d), 9)), false, 'a second fill does nothing');
select is((select letter_values ->> 'e' from private.letter_values_key where puzzle_date = (select today from d)), '7', 'and leaves the key as it was');

select throws_ok($$select private.fill_puzzle(pg_temp.fragments((select ahead from d)))$$, 'OB008', null, 'tomorrow can''t be filled');
select throws_ok($$select private.fill_puzzle(pg_temp.fragments((select past from d)))$$, 'OB008', null, 'nor yesterday');
select throws_ok($$select private.fill_puzzle(pg_temp.fragments((select today from d)) - 'date')$$, 'OB008', null, 'nor a day with no date');
select throws_ok($$select private.fill_puzzle(pg_temp.fragments((select today from d), 2))$$, 'OB009', null, 'a day of another format is refused');
select is(private.fill_puzzle(pg_temp.fragments((select today from d))), true, 'today''s missing Fragments is filled');

select ok(private.fill_lists() ?& array['edits', 'loaded'], 'Offbeat''s sources are readable while it has no day today');
select throws_ok($$select private.fill_puzzle(jsonb_build_object('format', 3, 'game_id', 'offbeat', 'date', (select today from d), 'questions', '[]'::jsonb))$$, 'OB009', null, 'an old Offbeat format is refused');
select throws_ok($$select private.fill_puzzle(jsonb_build_object('format', 4, 'game_id', 'offbeat', 'date', (select today from d),
  'questions', '[{"category": "no_such_list", "prompt": "x", "levels": {}, "rare": [], "size": 9}]'::jsonb))$$, 'OB009', null, 'a list the database does not have is refused');
insert into private.puzzle (game_id, puzzle_date, content) select 'offbeat', today, jsonb_build_object('format', 4, 'game_id', 'offbeat', 'date', today, 'questions', '[]'::jsonb) from d;
select is(private.fill_lists(), null, 'and not once it has one');

select ok(has_table_privilege('plor_app', 'private.substring_set', 'select') and not has_table_privilege('plor_app', 'private.substring_set', 'insert, update, delete'), 'plor_app reads the counts and can''t write them');
select ok((select bool_and(has_function_privilege('plor_app', f, 'execute')) from unnest(array['private.fill_puzzle(jsonb)', 'private.fill_words()', 'private.fill_lists()', 'private.loaded_lists()']) f), 'plor_app may fill and read what a fill needs');
select ok((select bool_and(not has_function_privilege('plor_app', f, 'execute')) from unnest(array['private.write_puzzle(jsonb, boolean)', 'private.count_substring_sets()', 'private.today_is_empty(text)']) f), 'and not the functions under them');
select ok(not has_function_privilege('anon', 'private.fill_puzzle(jsonb)', 'execute') and not has_function_privilege('authenticated', 'private.fill_puzzle(jsonb)', 'execute'), 'nobody else may fill');
select ok(not has_table_privilege('plor_app', 'private.puzzle', 'insert, update, delete'), 'plor_app still can''t write a puzzle itself');

select * from finish();
rollback;
