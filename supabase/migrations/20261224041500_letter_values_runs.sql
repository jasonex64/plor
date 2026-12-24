-- A run of Tilt (docs/milestones/M28-letter-values.md, 28b). Security, approved by the human with the ticket (2026-12-24, answer 8):
-- a table of guesses for players and its twin for guests, and the functions that judge a guess, the only way to a day's
-- letter values (private.letter_values_key). plor_app reads the guesses and runs the functions; it writes no guess itself,
-- which is narrower than the "reads and adds" it was approved with, as private.round_word is.

-- Every counted guess, in order, with what it was worth. No word twice in a run. word_key is its letters alone,
-- word the dictionary's spelling the screen shows.
create table private.letter_guess (
  user_id uuid not null,
  game_id text not null default 'letter-values' check (game_id = 'letter-values'),
  puzzle_date date not null,
  guess_no int not null check (guess_no >= 1),
  word_key text not null,
  word text not null,
  total int not null,
  created_at timestamptz not null default statement_timestamp(),
  primary key (user_id, game_id, puzzle_date, guess_no),
  unique (user_id, game_id, puzzle_date, word_key),
  foreign key (user_id, game_id, puzzle_date) references private.run (user_id, game_id, puzzle_date) on delete cascade
);
create table private.guest_letter_guess (
  token_hash text not null,
  game_id text not null default 'letter-values' check (game_id = 'letter-values'),
  puzzle_date date not null,
  guess_no int not null check (guess_no >= 1),
  word_key text not null,
  word text not null,
  total int not null,
  created_at timestamptz not null default statement_timestamp(),
  primary key (token_hash, game_id, puzzle_date, guess_no),
  unique (token_hash, game_id, puzzle_date, word_key),
  foreign key (token_hash, game_id, puzzle_date) references private.guest_run (token_hash, game_id, puzzle_date) on delete cascade
);
alter table private.letter_guess enable row level security;
alter table private.guest_letter_guess enable row level security;
revoke all on table private.letter_guess, private.guest_letter_guess from public, anon, authenticated, service_role;
grant select on table private.letter_guess, private.guest_letter_guess to plor_app;
create policy letter_guess_plor_app_select on private.letter_guess for select to plor_app using (true);
create policy guest_letter_guess_plor_app_select on private.guest_letter_guess for select to plor_app using (true);

-- The rules, once for both judges: what a guess comes to, and its total when it counts. A repeat comes before the wait, so
-- a guess sent again (a lost reply) says so instead of "locked". Only a counted guess starts the wait, 0.5 seconds as
-- Fragments' (ticket, Numbers).
create function private.letter_guess_outcome(p_key text, p_date date, p_won boolean, p_repeat boolean, p_last timestamptz, out outcome text, out total int)
language plpgsql stable set search_path = '' as $$
declare
  clue text;
begin
  select p.content ->> 'clue' into strict clue from private.puzzle p where p.game_id = 'letter-values' and p.puzzle_date = p_date;
  outcome := case
    when p_key = '' then 'empty'
    when p_won then 'over'
    when p_repeat then 'repeat'
    when p_key = clue then 'clue'
    when (select string_agg(l, '' order by l) from regexp_split_to_table(p_key, '') l) = (select string_agg(l, '' order by l) from regexp_split_to_table(clue, '') l) then 'anagram'
    when statement_timestamp() < p_last + interval '0.5 seconds' then 'locked'
    when not exists (select from private.dictionary_word w where w.word_key = p_key) then 'not_a_word'
    else 'counted'
  end;
  if outcome = 'counted' then
    select sum((k.letter_values ->> l)::int) into strict total from private.letter_values_key k, regexp_split_to_table(p_key, '') l where k.puzzle_date = p_date;
  end if;
end;
$$;

-- One guess: its letters-only key, its cleaned text and that text with its accents off, as private.judge_word takes them. The
-- run's row is locked first, so two sent at once are judged one after the other.
create function private.judge_letter_guess(p_user uuid, p_date date, p_key text, p_clean text, p_plain text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  target int;
  so_far record;
  judged record;
begin
  perform from private.run r where r.user_id = p_user and r.game_id = 'letter-values' and r.puzzle_date = p_date for update;
  if not found then
    return jsonb_build_object('outcome', 'no_run');
  end if;
  select (p.content -> 'target')::int into strict target from private.puzzle p where p.game_id = 'letter-values' and p.puzzle_date = p_date;
  select count(*)::int as n, max(g.created_at) as last_at, coalesce(bool_or(g.total = target), false) as won, coalesce(bool_or(g.word_key = p_key), false) as repeated
    into so_far from private.letter_guess g where g.user_id = p_user and g.puzzle_date = p_date;
  select * into judged from private.letter_guess_outcome(p_key, p_date, so_far.won, so_far.repeated, so_far.last_at);
  if judged.outcome = 'counted' then
    insert into private.letter_guess (user_id, puzzle_date, guess_no, word_key, word, total) values (p_user, p_date, so_far.n + 1, p_key, private.shown_spelling(p_key, p_clean, p_plain), judged.total);
  end if;
  return jsonb_build_object('outcome', judged.outcome);
end;
$$;

create function private.guest_judge_letter_guess(p_token_hash text, p_date date, p_key text, p_clean text, p_plain text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  target int;
  so_far record;
  judged record;
begin
  perform from private.guest_run r where r.token_hash = p_token_hash and r.game_id = 'letter-values' and r.puzzle_date = p_date for update;
  if not found then
    return jsonb_build_object('outcome', 'no_run');
  end if;
  select (p.content -> 'target')::int into strict target from private.puzzle p where p.game_id = 'letter-values' and p.puzzle_date = p_date;
  select count(*)::int as n, max(g.created_at) as last_at, coalesce(bool_or(g.total = target), false) as won, coalesce(bool_or(g.word_key = p_key), false) as repeated
    into so_far from private.guest_letter_guess g where g.token_hash = p_token_hash and g.puzzle_date = p_date;
  select * into judged from private.letter_guess_outcome(p_key, p_date, so_far.won, so_far.repeated, so_far.last_at);
  if judged.outcome = 'counted' then
    insert into private.guest_letter_guess (token_hash, puzzle_date, guess_no, word_key, word, total) values (p_token_hash, p_date, so_far.n + 1, p_key, private.shown_spelling(p_key, p_clean, p_plain), judged.total);
  end if;
  return jsonb_build_object('outcome', judged.outcome);
end;
$$;

-- All 26 values, for the result: null until this run has a guess worth the day's word.
create function private.letter_values_answer(p_user uuid, p_date date) returns jsonb
language sql stable security definer set search_path = '' as $$
  select k.letter_values from private.letter_values_key k join private.puzzle p using (game_id, puzzle_date)
  where k.puzzle_date = p_date and exists (
    select from private.letter_guess g where g.user_id = p_user and g.puzzle_date = p_date and g.total = (p.content -> 'target')::int);
$$;

create function private.guest_letter_values_answer(p_token_hash text, p_date date) returns jsonb
language sql stable security definer set search_path = '' as $$
  select k.letter_values from private.letter_values_key k join private.puzzle p using (game_id, puzzle_date)
  where k.puzzle_date = p_date and exists (
    select from private.guest_letter_guess g where g.token_hash = p_token_hash and g.puzzle_date = p_date and g.total = (p.content -> 'target')::int);
$$;

revoke all on function private.letter_guess_outcome(text, date, boolean, boolean, timestamptz), private.judge_letter_guess(uuid, date, text, text, text),
  private.guest_judge_letter_guess(text, date, text, text, text), private.letter_values_answer(uuid, date), private.guest_letter_values_answer(text, date)
  from public, anon, authenticated, service_role;
grant execute on function private.judge_letter_guess(uuid, date, text, text, text), private.guest_judge_letter_guess(text, date, text, text, text),
  private.letter_values_answer(uuid, date), private.guest_letter_values_answer(text, date) to plor_app;
