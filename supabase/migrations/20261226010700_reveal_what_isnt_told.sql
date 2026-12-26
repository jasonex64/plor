-- A miss after the free ones doesn't reveal a letter the player's screen has already worked out from the totals (docs/milestones/
-- M28-letter-values.md, 28h; human, 2026-12-25: "yeah just fix repeat reveals and then u can push"). It replaces
-- private.letter_to_reveal and the two judges that call it; no table, stored guess or grant changes. The site before it calls
-- the judges as it does now.
-- removes: private.letter_to_reveal(text, date, int, text[]), a function only the two judges called, replaced here by one that also takes the words.

-- The letters whose value the totals of these words tell, beside the ones known already: src/app/tilt-notes.ts's toldValues, which
-- says how; src/game/letter-values.plor-app.db.test.ts holds the two together. Which letters they are depends only on the words, so
-- it needs no value. The empty text among the whole words stands for no word at all: a word with one letter not known tells it.
create function private.letters_told(p_known text[], p_words text[]) returns text[]
language plpgsql immutable set search_path = '' as $$
declare
  known text[] := p_known;
  fresh text[];
begin
  loop
    with part as (
      select w.i, l, count(*) as n from unnest(p_words) with ordinality w(word, i), regexp_split_to_table(w.word, '') l where l <> all (known) group by w.i, l
    ), whole as (select string_agg(l || n, '' order by l) as letters from part group by i union select ''),
    -- Each word less all of one letter: that letter is told when what is left is another word, or another word less more or
    -- fewer of it. Matched by text and not word against word, as a run has no limit on guesses.
    less as (
      select p.l, p.n, coalesce((select string_agg(q.l || q.n, '' order by q.l) from part q where q.i = p.i and q.l <> p.l), '') as letters from part p
    )
    select array_agg(l) into fresh from (
      select l from less where letters in (select w.letters from whole w)
      union select l from less group by l, letters having count(distinct n) > 1) told;
    exit when fresh is null;
    known := known || fresh;
  end loop;
  return known;
end;
$$;
revoke all on function private.letters_told(text[], text[]) from public, anon, authenticated, service_role;

-- As 20261225060000_letter_values_reveal.sql has it, but for the letters told: by the player's earlier guesses (p_words), the day's word
-- and this miss's own total. The free misses don't ask, and a word with nothing left to reveal reveals nothing.
drop function private.letter_to_reveal(text, date, int, text[]);
create function private.letter_to_reveal(p_key text, p_date date, p_guess_no int, p_revealed text[], p_words text[], out letter text, out value int)
language plpgsql stable set search_path = '' as $$
declare
  told text[];
begin
  if p_guess_no <= 5 then
    return;
  end if;
  select private.letters_told(p_revealed || array(select jsonb_object_keys(p.content -> 'given')), p_words || array[p_key, p.content ->> 'clue']) into strict told
    from private.puzzle p where p.game_id = 'letter-values' and p.puzzle_date = p_date;
  select l, (k.letter_values ->> l)::int into letter, value
    from private.letter_values_key k, regexp_split_to_table(p_key, '') l
    where k.puzzle_date = p_date and l <> all (told)
    order by md5(to_char(p_date, 'YYYY-MM-DD') || ' ' || p_key || ' ' || l)
    limit 1;
end;
$$;
revoke all on function private.letter_to_reveal(text, date, int, text[], text[]) from public, anon, authenticated, service_role;

-- The two judges, as 20261225060000_letter_values_reveal.sql has them but for the words handed on. A replaced function keeps its grants.
create or replace function private.judge_letter_guess(p_user uuid, p_date date, p_key text, p_clean text, p_plain text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  target int;
  so_far record;
  judged record;
  told record;
begin
  perform from private.run r where r.user_id = p_user and r.game_id = 'letter-values' and r.puzzle_date = p_date for update;
  if not found then
    return jsonb_build_object('outcome', 'no_run');
  end if;
  select (p.content -> 'target')::int into strict target from private.puzzle p where p.game_id = 'letter-values' and p.puzzle_date = p_date;
  select count(*)::int as n, max(g.created_at) as last_at, coalesce(bool_or(g.total = target), false) as won, coalesce(bool_or(g.word_key = p_key), false) as repeated,
    coalesce(array_agg(g.revealed) filter (where g.revealed is not null), '{}') as revealed, coalesce(array_agg(g.word_key), '{}') as words
    into so_far from private.letter_guess g where g.user_id = p_user and g.puzzle_date = p_date;
  select * into judged from private.letter_guess_outcome(p_key, p_date, so_far.won, so_far.repeated, so_far.last_at);
  if judged.outcome = 'counted' then
    select * into told from private.letter_to_reveal(p_key, p_date, so_far.n + 1, so_far.revealed, so_far.words) where judged.total <> target;
    insert into private.letter_guess (user_id, puzzle_date, guess_no, word_key, word, total, revealed, revealed_value)
      values (p_user, p_date, so_far.n + 1, p_key, private.shown_spelling(p_key, p_clean, p_plain), judged.total, told.letter, told.value);
  end if;
  return jsonb_build_object('outcome', judged.outcome);
end;
$$;

create or replace function private.guest_judge_letter_guess(p_token_hash text, p_date date, p_key text, p_clean text, p_plain text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  target int;
  so_far record;
  judged record;
  told record;
begin
  perform from private.guest_run r where r.token_hash = p_token_hash and r.game_id = 'letter-values' and r.puzzle_date = p_date for update;
  if not found then
    return jsonb_build_object('outcome', 'no_run');
  end if;
  select (p.content -> 'target')::int into strict target from private.puzzle p where p.game_id = 'letter-values' and p.puzzle_date = p_date;
  select count(*)::int as n, max(g.created_at) as last_at, coalesce(bool_or(g.total = target), false) as won, coalesce(bool_or(g.word_key = p_key), false) as repeated,
    coalesce(array_agg(g.revealed) filter (where g.revealed is not null), '{}') as revealed, coalesce(array_agg(g.word_key), '{}') as words
    into so_far from private.guest_letter_guess g where g.token_hash = p_token_hash and g.puzzle_date = p_date;
  select * into judged from private.letter_guess_outcome(p_key, p_date, so_far.won, so_far.repeated, so_far.last_at);
  if judged.outcome = 'counted' then
    select * into told from private.letter_to_reveal(p_key, p_date, so_far.n + 1, so_far.revealed, so_far.words) where judged.total <> target;
    insert into private.guest_letter_guess (token_hash, puzzle_date, guess_no, word_key, word, total, revealed, revealed_value)
      values (p_token_hash, p_date, so_far.n + 1, p_key, private.shown_spelling(p_key, p_clean, p_plain), judged.total, told.letter, told.value);
  end if;
  return jsonb_build_object('outcome', judged.outcome);
end;
$$;
