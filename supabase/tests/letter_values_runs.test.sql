-- Tilt's judge (docs/milestones/M28-letter-values.md, 28b), for a player and a guest: a counted guess's total, each refusal, the
-- wait between guesses, the win, the letter each miss after the fifth reveals (28f), and that a day's values are given back only once its run is over: won, or out of its 20 guesses (28j).
begin;
-- Same preamble as plor_app_role.test.sql: remote runs log in as cli_login_postgres.
set local role postgres;
set local search_path to extensions, public;
create extension if not exists pgtap with schema extensions;
select plan(80);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000e283', 'm28-runs-admin@example.test'),
  ('00000000-0000-0000-0000-00000000e284', 'm28-runs-player@example.test'),
  ('00000000-0000-0000-0000-00000000e285', 'm28-runs-other@example.test');
insert into private.admin (user_id) values ('00000000-0000-0000-0000-00000000e283');
create temp table d as select private.today() + 411 as day;
create temp table who as select '00000000-0000-0000-0000-00000000e284'::uuid as u, repeat('a', 64) as t;

-- Every letter is worth 2, but z 5 and q 9: "triangle" is 16.
select private.approve_puzzle('00000000-0000-0000-0000-00000000e283', jsonb_build_object('format', 1, 'game_id', 'letter-values', 'date', (select day from d),
  'clue', 'triangle', 'values', (select jsonb_object_agg(chr(l), 2) from generate_series(97, 122) l) || '{"z": 5, "q": 9}', 'given', '["a", "n", "t"]'::jsonb));
insert into private.dictionary_word (word_key, spelling, plain) values
  ('triangle', 'triangle', 'triangle'), ('integral', 'integral', 'integral'), ('zqa', 'zqa', 'zqa'), ('bcd', 'bcd', 'bcd'), ('zqb', 'zqb', 'zqb'),
  ('zzzz', 'zzzz', 'zzzz'), ('bcdfghjk', 'bcdfghjk', 'bcdfghjk'),
  ('bb', 'bb', 'bb'), ('bbb', 'bbb', 'bbb'), ('bbbb', 'bbbb', 'bbbb'), ('bbbbb', 'bbbbb', 'bbbbb'), ('bbbbbb', 'bbbbbb', 'bbbbbb'),
  ('zzq', 'zzq', 'zzq'), ('qqz', 'qqz', 'qqz'), ('zq', 'zq', 'zq'), ('cz', 'cz', 'cz'), ('cdez', 'cdez', 'cdez'),
  ('zqzqe', 'zqzqé', 'zqzqe') on conflict do nothing;

-- The two judges are one set of rules, so one script runs against both.
create function pg_temp.guess(side text, word text) returns jsonb language plpgsql as $$
begin
  if side = 'player' then return private.judge_letter_guess((select u from who), (select day from d), word, word, word); end if;
  return private.guest_judge_letter_guess((select t from who), (select day from d), word, word, word);
end $$;
create function pg_temp.answer(side text) returns jsonb language plpgsql as $$
begin
  if side = 'player' then return private.letter_values_answer((select u from who), (select day from d)); end if;
  return private.guest_letter_values_answer((select t from who), (select day from d));
end $$;
create function pg_temp.kept(side text) returns text language sql as $$
  select coalesce(string_agg(format('%s:%s:%s', guess_no, word_key, total), ' ' order by guess_no), '') from (
    select guess_no, word_key, total from private.letter_guess where side = 'player' and user_id = (select u from who)
    union all select guess_no, word_key, total from private.guest_letter_guess where side = 'guest' and token_hash = (select t from who)) g
$$;
create function pg_temp.wait_over() returns void language sql as $$
  update private.letter_guess set created_at = created_at - interval '0.6 seconds';
  update private.guest_letter_guess set created_at = created_at - interval '0.6 seconds';
$$;

-- What each guess revealed, first to last.
create function pg_temp.revealed(side text) returns text[] language sql as $$
  select array_agg(revealed || revealed_value order by guess_no) from (
    select guess_no, revealed, revealed_value from private.letter_guess where side = 'player' and user_id = (select u from who)
    union all select guess_no, revealed, revealed_value from private.guest_letter_guess where side = 'guest' and token_hash = (select t from who)) g
$$;

create function pg_temp.script(side text) returns setof text language plpgsql as $$
begin
  return next is(pg_temp.guess(side, 'bcd'), '{"outcome": "no_run"}', side || ': no guess without a run');
  if side = 'player' then insert into private.run (user_id, game_id, puzzle_date) select u, 'letter-values', day from who, d;
  else insert into private.guest_run (token_hash, game_id, puzzle_date) select t, 'letter-values', day from who, d; end if;
  return next is(pg_temp.guess(side, ''), '{"outcome": "empty"}', side || ': no letters');
  return next is(pg_temp.guess(side, 'xxyyxx'), '{"outcome": "not_a_word"}', side || ': a text not in the dictionary');
  return next is(pg_temp.guess(side, 'triangle'), '{"outcome": "clue"}', side || ': the day''s word');
  return next is(pg_temp.guess(side, 'integral'), '{"outcome": "anagram"}', side || ': its anagram');
  return next is(pg_temp.kept(side), '', side || ': none of them is kept, so none costs points');
  return next is(pg_temp.guess(side, 'zqa'), '{"outcome": "counted"}', side || ': a word counts');
  return next is(pg_temp.kept(side), '1:zqa:16', side || ': with its total');
  return next is(pg_temp.answer(side) ->> 'z', '5', side || ': 5 + 9 + 2 ties the day''s 16, so the run is won and its values open');
  return next is(pg_temp.guess(side, 'bcd'), '{"outcome": "over"}', side || ': no guess after the win');
  -- The same run, its winning guess taken back, for the guesses before a win.
  if side = 'player' then delete from private.letter_guess where user_id = (select u from who);
  else delete from private.guest_letter_guess where token_hash = (select t from who); end if;
  return next is(pg_temp.guess(side, 'bcd'), '{"outcome": "counted"}', side || ': a word worth less counts');
  return next is(pg_temp.guess(side, 'bcd'), '{"outcome": "repeat"}', side || ': the same word again, as a retry sends it, is a repeat, even at once');
  return next is(pg_temp.guess(side, 'zzzz'), '{"outcome": "locked"}', side || ': another word within half a second waits');
  perform pg_temp.wait_over();
  return next is(pg_temp.guess(side, 'zzzz'), '{"outcome": "counted"}', side || ': and counts after it');
  return next is(pg_temp.kept(side), '1:bcd:6 2:zzzz:20', side || ': both kept, in order, too low and too high');
  return next ok(pg_temp.answer(side) is null, side || ': no values before the win');
  perform pg_temp.wait_over();
  perform pg_temp.guess(side, 'zqzqe');
  return next is((select word from private.letter_guess where side = 'player' and word_key = 'zqzqe' union all
    select word from private.guest_letter_guess where side = 'guest' and word_key = 'zqzqe'), 'zqzqé', side || ': kept as the dictionary spells it');
  perform pg_temp.wait_over();
  perform pg_temp.guess(side, 'bcdfghjk');
  return next is(pg_temp.kept(side), '1:bcd:6 2:zzzz:20 3:zqzqe:30 4:bcdfghjk:16', side || ': another word of the day''s worth');
  return next is(pg_temp.answer(side) - 'z' - 'q', (select jsonb_object_agg(chr(l), 2) from generate_series(97, 121) l where l <> 113), side || ': wins, and all the values open');
end $$;
create function pg_temp.reveals(side text) returns setof text language plpgsql as $$
declare
  w text;
  told text[];
begin
  if side = 'player' then delete from private.letter_guess where user_id = (select u from who);
  else delete from private.guest_letter_guess where token_hash = (select t from who); end if;
  foreach w in array array['bb', 'bbb', 'bbbb', 'bbbbb', 'bbbbbb'] loop
    perform pg_temp.guess(side, w);
    perform pg_temp.wait_over();
  end loop;
  return next is(pg_temp.revealed(side), array[null, null, null, null, null]::text[], side || ': the first five misses reveal nothing');
  foreach w in array array['zzq', 'qqz', 'cz', 'cdez', 'zqb'] loop
    perform pg_temp.guess(side, w);
    perform pg_temp.wait_over();
  end loop;
  told := pg_temp.revealed(side);
  return next ok(told[6] in ('z5', 'q9'), side || ': the sixth reveals one of its letters, with its value');
  return next ok(told[7] ~ '^[^abntzq]2$', side || ': the seventh, whose letters are all told, reveals one from outside it');
  return next ok(told[8] ~ '^[^abcntzq]2$', side || ': so does a miss whose own total tells its last letter');
  return next ok(told[9] ~ '^[^abcntzq]2$', side || ': and the ninth reveals one too');
  return next is((select count(distinct l) from unnest(told[6:9]) l), 4::bigint, side || ': four paid misses, four different letters');
  return next is(told[10], null, side || ': the win reveals none, though its B is still unknown');
end $$;
-- A run ends after 20 guesses (28j), none of these worth the day's 16.
insert into private.dictionary_word (word_key, spelling, plain) select w, w, w from generate_series(9, 29) n, repeat('b', n) w on conflict do nothing;
create function pg_temp.status(side text) returns text language sql as $$
  select status from private.run_status where side = 'player' and user_id = (select u from who) and game_id = 'letter-values'
  union all select status from private.guest_run_status where side = 'guest' and token_hash = (select t from who) and game_id = 'letter-values'
$$;
create function pg_temp.out_of_guesses(side text) returns setof text language plpgsql as $$
begin
  if side = 'player' then delete from private.letter_guess where user_id = (select u from who);
  else delete from private.guest_letter_guess where token_hash = (select t from who); end if;
  for n in 9..27 loop
    perform pg_temp.guess(side, repeat('b', n));
    perform pg_temp.wait_over();
  end loop;
  return next ok(pg_temp.answer(side) is null and pg_temp.status(side) = 'in_progress', side || ': after 19 misses the run is still open');
  return next is(pg_temp.guess(side, repeat('b', 28)), '{"outcome": "counted"}', side || ': the twentieth guess counts');
  perform pg_temp.wait_over();
  return next is(pg_temp.status(side), 'survived', side || ': and ends the run');
  return next is(pg_temp.answer(side) ->> 'q', '9', side || ': whose values open');
  return next is(pg_temp.guess(side, 'zqa'), '{"outcome": "over"}', side || ': a twenty-first is refused, even the right one');
end $$;
select pg_temp.script('player');
select pg_temp.script('guest');
select pg_temp.reveals('player');
select pg_temp.reveals('guest');
select is(pg_temp.revealed('player'), pg_temp.revealed('guest'), 'the same guesses on the same day reveal the same letters to everyone');
select pg_temp.out_of_guesses('player');
select pg_temp.out_of_guesses('guest');
select set_eq($$ select unnest(private.letters_told('{u,n}', '{gun,dug}')) $$, '{u,n,g,d}'::text[], 'the only letter not known in a word is told, and what that tells in another');
select set_eq($$ select unnest(private.letters_told('{x}', '{guns,gun}')) $$, '{x,s}'::text[], 'so is the only letter one word has more of than another');
select set_eq($$ select unnest(private.letters_told('{x}', '{dog,god,dug,x}')) $$, '{x}'::text[], 'two letters apart, or none, tell nothing');
select is((select (private.letter_to_reveal('guns', day, 6, '{}', '{gun}')).letter in ('g', 'u') from d), true, 'a letter told by two guesses together is not revealed');
select is((select (private.letter_to_reveal('dig', day, 6, '{}', '{}')).letter in ('d', 'i', 'g') from d), true, 'a letter of the missed word goes before any other');
select ok((select bool_and(strpos('etaoinshrdlucmfwyp', (private.letter_to_reveal(w, day, 6, '{}', '{}')).letter) > 0) from d, unnest('{a,n,t,ant,tan,nat}'::text[]) w), 'a word with none left reveals a common letter');
select ok((select (private.letter_to_reveal('ant', day, 6, regexp_split_to_array('etaoinshrdlucmfwyp', ''), '{}')).letter ~ '^[bgjkqvxz]$' from d), 'and one of the rest once the common ones are told');
select is((select array_agg(distinct r.letter || r.value order by r.letter || r.value) from d, generate_series(1, 60) n, private.letter_to_reveal(repeat('ant', n), day, 6, regexp_split_to_array('abcdefghijklmnoprstuvwxy', ''), '{}') r), '{q9,z5}'::text[], 'a letter from outside comes with its own value');
select is((select (private.letter_to_reveal('ant', day, 6, regexp_split_to_array('abcdefghijklmnopqrstuvwxyz', ''), '{}')).letter from d), null, 'with all 26 told there is none to reveal');
select is((select array_agg((private.letter_to_reveal(repeat('zq', n), day, 6, '{}', '{}')).letter order by n) from d, generate_series(1, 20) n),
  (select array_agg((private.letter_to_reveal(repeat('zq', n), day, 6, '{}', '{}')).letter order by n) from d, generate_series(1, 20) n), 'asked again, twenty words reveal the same letters');
select is((select count(distinct (private.letter_to_reveal(repeat('zq', n), day, 6, '{}', '{}')).letter)::int from d, generate_series(1, 20) n), 2, 'which letter it is differs from word to word');

select ok(private.letter_values_answer('00000000-0000-0000-0000-00000000e285', (select day from d)) is null, 'another player''s win opens nothing for you');
delete from private.guest_run where token_hash = (select t from who);
select is(pg_temp.kept('guest'), '', 'a deleted guest run takes its guesses with it');
select ok(not has_table_privilege('plor_app', 'private.letter_guess', 'insert, update, delete')
  and not has_table_privilege('plor_app', 'private.guest_letter_guess', 'insert, update, delete'), 'plor_app writes no guess itself');
select ok(not has_function_privilege('plor_app', 'private.letter_to_reveal(text,date,int,text[],text[])', 'execute'), 'nor asks for a letter''s value');
select ok(not has_function_privilege('plor_app', 'private.letters_told(text[],text[])', 'execute'), 'nor which letters the totals tell');
select ok(not has_function_privilege('plor_app', 'private.letter_guess_outcome(text,date,boolean,boolean,timestamptz)', 'execute'), 'nor runs the shared rules, which would tell any word''s total');

select * from finish();
rollback;
