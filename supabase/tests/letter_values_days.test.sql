-- Tilt's days (docs/milestones/M28-letter-values.md, 28a): only an admin approves one or reads the everyday words; the
-- letter values are split off into a table no role may read, so what plor_app reads of a day holds only what's given.
begin;
-- Same preamble as plor_app_role.test.sql: remote runs log in as cli_login_postgres.
set local role postgres;
set local search_path to extensions, public;
create extension if not exists pgtap with schema extensions;
select plan(16);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000e281', 'm28-admin@example.test'),
  ('00000000-0000-0000-0000-00000000e282', 'm28-player@example.test');
insert into private.admin (user_id) values ('00000000-0000-0000-0000-00000000e281');
create temp table d as select private.today() + 410 as ahead, private.today() - 1 as past, private.today() as today;

-- Every letter is worth 2 but e, worth p_e, so "elephants" (two of them, nine letters) is 14 + 2 * p_e.
create function pg_temp.day(p_date date, p_e int default 7, p_format int default 1) returns jsonb
  language sql as $$
    select jsonb_build_object('format', p_format, 'game_id', 'letter-values', 'date', p_date, 'clue', 'elephants',
      'values', (select jsonb_object_agg(chr(l), 2) from generate_series(97, 122) l) || jsonb_build_object('e', p_e),
      'given', '["e", "s", "t"]'::jsonb)
  $$;

select lives_ok($$select private.approve_puzzle('00000000-0000-0000-0000-00000000e281', pg_temp.day((select ahead from d)))$$, 'an admin approves a day');
select is((select content - 'approved_at' from private.puzzle where game_id = 'letter-values' and puzzle_date = (select ahead from d)),
  jsonb_build_object('format', 1, 'game_id', 'letter-values', 'date', (select ahead from d), 'clue', 'elephants', 'target', 28, 'given', '{"e": 7, "s": 2, "t": 2}'::jsonb),
  'the day itself holds its word, its total and the given letters'' values, and no other value');
select ok((select content ? 'approved_at' from private.puzzle where game_id = 'letter-values' and puzzle_date = (select ahead from d)), 'and carries approved_at');
select is((select letter_values from private.letter_values_key where puzzle_date = (select ahead from d)), pg_temp.day((select ahead from d)) -> 'values', 'the key holds every letter''s value');

select lives_ok($$select private.approve_puzzle('00000000-0000-0000-0000-00000000e281', pg_temp.day((select ahead from d), 9))$$, 'a day not yet started can be approved again');
select is((select format('%s %s', p.content ->> 'target', k.letter_values ->> 'e') from private.puzzle p join private.letter_values_key k using (game_id, puzzle_date) where p.puzzle_date = (select ahead from d)), '32 9', 'and its total and its key change together');

select throws_ok($$select private.approve_puzzle('00000000-0000-0000-0000-00000000e282', pg_temp.day((select ahead from d) + 1))$$, 'OB007', null, 'a player who is no admin is refused');
select throws_ok($$select private.approve_puzzle('00000000-0000-0000-0000-00000000e281', pg_temp.day((select past from d)))$$, 'OB008', null, 'a past day is refused');
select throws_ok($$select private.approve_puzzle('00000000-0000-0000-0000-00000000e281', pg_temp.day((select ahead from d) + 1, 7, 2))$$, 'OB009', null, 'a day must be format 1');

select private.approve_puzzle('00000000-0000-0000-0000-00000000e281', pg_temp.day((select today from d)));
select throws_ok($$select private.approve_puzzle('00000000-0000-0000-0000-00000000e281', pg_temp.day((select today from d), 9))$$, 'OB004', null, 'a day that has started can''t change');
select is((select letter_values ->> 'e' from private.letter_values_key where puzzle_date = (select today from d)), '7', 'nor can its key');

delete from private.puzzle where game_id = 'letter-values' and puzzle_date = (select ahead from d);
select is((select count(*)::int from private.letter_values_key where puzzle_date = (select ahead from d)), 0, 'a deleted day takes its key with it');

select ok(not has_table_privilege('plor_app', 'private.letter_values_key', 'select, insert, update, delete')
  and not has_any_column_privilege('plor_app', 'private.letter_values_key', 'select'), 'plor_app can''t read or write the key');

insert into private.dictionary_word (word_key, spelling, plain, everyday) values
  ('zzyzxab', 'zzyzxab', 'zzyzxab', true), ('zzyzxab', 'zzyzx-ab', 'zzyzx-ab', false), ('zzyzxac', 'zzyzxac', 'zzyzxac', false), ('zzyzxaa', 'zzyzxaa', 'zzyzxaa', true);
select is((select array_agg(w order by n) from unnest(private.everyday_words('00000000-0000-0000-0000-00000000e281')) with ordinality u(w, n) where w like 'zzyzx%'),
  array['zzyzxaa', 'zzyzxab'], 'an admin reads the everyday words, once each, in order');
select throws_ok($$select private.everyday_words('00000000-0000-0000-0000-00000000e282')$$, 'OB007', null, 'a player who is no admin can''t read them');
select ok(not has_table_privilege('plor_app', 'private.dictionary_word', 'select'), 'plor_app still can''t read the dictionary itself');

select * from finish();
rollback;
