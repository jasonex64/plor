-- Tilt made easier to score well on (docs/milestones/M28-letter-values.md, 28f; human, 2026-12-25: "5 free misses and then after each
-- guess reveals a random letter", "yes only after the first 5 do u get reveals"). Security: from a run's sixth miss on, the
-- judge stores one letter of the missed word with its value beside the guess, where plor_app can read it: the first
-- values to leave private.letter_values_key before a win. plor_app gets no new grant.

-- Both or neither: null for a free miss, a win, and a miss whose letters are all known.
alter table private.letter_guess add column revealed text, add column revealed_value int, add constraint letter_guess_revealed check ((revealed is null) = (revealed_value is null));
alter table private.guest_letter_guess add column revealed text, add column revealed_value int, add constraint guest_letter_guess_revealed check ((revealed is null) = (revealed_value is null));

-- The letter a miss reveals, and its value: none for the first 5 misses (LETTER_VALUES_POINTS.freeMisses, src/config/tunables.ts;
-- src/game/letter-values.plor-app.db.test.ts holds the two together), then one of the word's letters that is neither given nor revealed
-- before. Which one is by a hash of the day, the word and the letter, so it looks random and yet the same guesses on the
-- same day reveal the same letters to everyone.
create function private.letter_to_reveal(p_key text, p_date date, p_guess_no int, p_revealed text[], out letter text, out value int)
language sql stable set search_path = '' as $$
  select l, (k.letter_values ->> l)::int
  from private.letter_values_key k join private.puzzle p using (game_id, puzzle_date), regexp_split_to_table(p_key, '') l
  where k.puzzle_date = p_date and p_guess_no > 5 and not (p.content -> 'given') ? l and l <> all (p_revealed)
  order by md5(to_char(p_date, 'YYYY-MM-DD') || ' ' || p_key || ' ' || l)
  limit 1;
$$;
revoke all on function private.letter_to_reveal(text, date, int, text[]) from public, anon, authenticated, service_role;

-- The two judges, as 20261224041500_letter_values_runs.sql has them but for the reveal. A replaced function keeps its grants.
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
    coalesce(array_agg(g.revealed) filter (where g.revealed is not null), '{}') as revealed
    into so_far from private.letter_guess g where g.user_id = p_user and g.puzzle_date = p_date;
  select * into judged from private.letter_guess_outcome(p_key, p_date, so_far.won, so_far.repeated, so_far.last_at);
  if judged.outcome = 'counted' then
    select * into told from private.letter_to_reveal(p_key, p_date, so_far.n + 1, so_far.revealed) where judged.total <> target;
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
    coalesce(array_agg(g.revealed) filter (where g.revealed is not null), '{}') as revealed
    into so_far from private.guest_letter_guess g where g.token_hash = p_token_hash and g.puzzle_date = p_date;
  select * into judged from private.letter_guess_outcome(p_key, p_date, so_far.won, so_far.repeated, so_far.last_at);
  if judged.outcome = 'counted' then
    select * into told from private.letter_to_reveal(p_key, p_date, so_far.n + 1, so_far.revealed) where judged.total <> target;
    insert into private.guest_letter_guess (token_hash, puzzle_date, guess_no, word_key, word, total, revealed, revealed_value)
      values (p_token_hash, p_date, so_far.n + 1, p_key, private.shown_spelling(p_key, p_clean, p_plain), judged.total, told.letter, told.value);
  end if;
  return jsonb_build_object('outcome', judged.outcome);
end;
$$;
