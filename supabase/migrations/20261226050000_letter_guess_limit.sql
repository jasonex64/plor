-- A run of Tilt ends after 20 guesses, won or not (docs/milestones/M28-letter-values.md, 28j; human, 2026-12-25: "lets do 2b cap at 20
-- guesses"). A run with 20 guesses and no win counts as finished everywhere, is judged no more, and may see the day's values. No
-- table or stored guess changes. The site before it shows such a run as still open and its next guess as not counted.
-- The one new grant is plor_app's on private.letter_guess_limit(), a plain number, as the views below read as whoever asks.
-- removes: nothing.

create function private.letter_guess_limit() returns int
language sql immutable set search_path = '' as $$ select 20 $$;
revoke all on function private.letter_guess_limit() from public, anon, authenticated, service_role;
grant execute on function private.letter_guess_limit() to plor_app;

-- The two judges, as 20261226010700_reveal_what_isnt_told.sql has them but for the limit. A replaced function keeps its grants.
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
  select * into judged from private.letter_guess_outcome(p_key, p_date, so_far.won or so_far.n >= private.letter_guess_limit(), so_far.repeated, so_far.last_at);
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
  select * into judged from private.letter_guess_outcome(p_key, p_date, so_far.won or so_far.n >= private.letter_guess_limit(), so_far.repeated, so_far.last_at);
  if judged.outcome = 'counted' then
    select * into told from private.letter_to_reveal(p_key, p_date, so_far.n + 1, so_far.revealed, so_far.words) where judged.total <> target;
    insert into private.guest_letter_guess (token_hash, puzzle_date, guess_no, word_key, word, total, revealed, revealed_value)
      values (p_token_hash, p_date, so_far.n + 1, p_key, private.shown_spelling(p_key, p_clean, p_plain), judged.total, told.letter, told.value);
  end if;
  return jsonb_build_object('outcome', judged.outcome);
end;
$$;

-- As 20261224041500_letter_values_runs.sql has them, but for a run out of guesses, which sees the values too.
create or replace function private.letter_values_answer(p_user uuid, p_date date) returns jsonb
language sql stable security definer set search_path = '' as $$
  select k.letter_values from private.letter_values_key k join private.puzzle p using (game_id, puzzle_date)
  where k.puzzle_date = p_date and (
    select bool_or(g.total = (p.content -> 'target')::int) or count(*) >= private.letter_guess_limit() from private.letter_guess g where g.user_id = p_user and g.puzzle_date = p_date);
$$;

create or replace function private.guest_letter_values_answer(p_token_hash text, p_date date) returns jsonb
language sql stable security definer set search_path = '' as $$
  select k.letter_values from private.letter_values_key k join private.puzzle p using (game_id, puzzle_date)
  where k.puzzle_date = p_date and (
    select bool_or(g.total = (p.content -> 'target')::int) or count(*) >= private.letter_guess_limit() from private.guest_letter_guess g where g.token_hash = p_token_hash and g.puzzle_date = p_date);
$$;

-- Both as 20261224060000_letter_values_everywhere.sql has them, but Tilt's branch also ends at the limit.
create or replace view private.run_status with (security_invoker = true) as
select
  r.user_id,
  r.game_id,
  r.puzzle_date,
  (c.idx + (d.done)::int)::int as answered,
  jsonb_array_length(p.content -> 'rounds') as questions,
  case when c.idx + (d.done)::int = jsonb_array_length(p.content -> 'rounds') then 'survived' else 'in_progress' end as status,
  case when not d.done then d.ends end as deadline
from private.run r
join private.puzzle p on p.game_id = r.game_id and p.puzzle_date = r.puzzle_date
cross join lateral (
  select coalesce(max(o.question_idx), 0)::int as idx from private.question_open o
  where o.user_id = r.user_id and o.game_id = r.game_id and o.puzzle_date = r.puzzle_date
) c
cross join lateral (
  select e.ends, (statement_timestamp() > e.ends or exists (
    select from private.round_word w
    where w.user_id = r.user_id and w.game_id = r.game_id and w.puzzle_date = r.puzzle_date and w.round_idx = c.idx)) as done
  from (select private.question_deadline(private.question_started_at(r.user_id, r.game_id, r.puzzle_date, c.idx)) as ends) e
) d
where r.game_id = 'substrings'
union all
select
  r.user_id,
  r.game_id,
  r.puzzle_date,
  case when d.done then jsonb_array_length(p.content -> 'questions') else c.idx end as answered,
  jsonb_array_length(p.content -> 'questions') as questions,
  case when d.done then 'survived' else 'in_progress' end as status,
  case when not d.done then d.ends end as deadline
from private.run r
join private.puzzle p on p.game_id = r.game_id and p.puzzle_date = r.puzzle_date
cross join lateral (
  select coalesce(max(o.question_idx), 0)::int as idx from private.question_open o
  where o.user_id = r.user_id and o.game_id = r.game_id and o.puzzle_date = r.puzzle_date
) c
cross join lateral (
  select e.ends, (statement_timestamp() > e.ends or exists (
    select from private.clock_finish f
    where f.user_id = r.user_id and f.game_id = r.game_id and f.puzzle_date = r.puzzle_date)) as done
  from (select r.started_at + (private.clock_start_ms() + coalesce((
          select sum(a.added_ms) from private.clock_answer a
          where a.user_id = r.user_id and a.game_id = r.game_id and a.puzzle_date = r.puzzle_date), 0)) * interval '1 millisecond' as ends) e
) d
where r.game_id <> 'substrings' and p.content ->> 'format' = '4'
union all
select
  r.user_id,
  r.game_id,
  r.puzzle_date,
  g.n as answered,
  null::int as questions,
  case when g.won or g.n >= private.letter_guess_limit() then 'survived' else 'in_progress' end as status,
  null::timestamptz as deadline
from private.run r
join private.puzzle p on p.game_id = r.game_id and p.puzzle_date = r.puzzle_date
cross join lateral (
  select count(*)::int as n, coalesce(bool_or(l.total = (p.content -> 'target')::int), false) as won from private.letter_guess l
  where l.user_id = r.user_id and l.puzzle_date = r.puzzle_date
) g
where r.game_id = 'letter-values';

create or replace view private.guest_run_status with (security_invoker = true) as
select
  r.token_hash,
  r.game_id,
  r.puzzle_date,
  (c.idx + (d.done)::int)::int as answered,
  jsonb_array_length(p.content -> 'rounds') as questions,
  case when c.idx + (d.done)::int = jsonb_array_length(p.content -> 'rounds') then 'survived' else 'in_progress' end as status,
  case when not d.done then d.ends end as deadline
from private.guest_run r
join private.puzzle p on p.game_id = r.game_id and p.puzzle_date = r.puzzle_date
cross join lateral (
  select coalesce(max(o.question_idx), 0)::int as idx from private.guest_question_open o
  where o.token_hash = r.token_hash and o.game_id = r.game_id and o.puzzle_date = r.puzzle_date
) c
cross join lateral (
  select e.ends, (statement_timestamp() > e.ends or exists (
    select from private.guest_round_word w
    where w.token_hash = r.token_hash and w.game_id = r.game_id and w.puzzle_date = r.puzzle_date and w.round_idx = c.idx)) as done
  from (select private.question_deadline(private.guest_question_started_at(r.token_hash, r.game_id, r.puzzle_date, c.idx)) as ends) e
) d
where r.game_id = 'substrings'
union all
select
  r.token_hash,
  r.game_id,
  r.puzzle_date,
  case when d.done then jsonb_array_length(p.content -> 'questions') else c.idx end as answered,
  jsonb_array_length(p.content -> 'questions') as questions,
  case when d.done then 'survived' else 'in_progress' end as status,
  case when not d.done then d.ends end as deadline
from private.guest_run r
join private.puzzle p on p.game_id = r.game_id and p.puzzle_date = r.puzzle_date
cross join lateral (
  select coalesce(max(o.question_idx), 0)::int as idx from private.guest_question_open o
  where o.token_hash = r.token_hash and o.game_id = r.game_id and o.puzzle_date = r.puzzle_date
) c
cross join lateral (
  select e.ends, (statement_timestamp() > e.ends or exists (
    select from private.guest_clock_finish f
    where f.token_hash = r.token_hash and f.game_id = r.game_id and f.puzzle_date = r.puzzle_date)) as done
  from (select r.started_at + (private.clock_start_ms() + coalesce((
          select sum(a.added_ms) from private.guest_clock_answer a
          where a.token_hash = r.token_hash and a.game_id = r.game_id and a.puzzle_date = r.puzzle_date), 0)) * interval '1 millisecond' as ends) e
) d
where r.game_id <> 'substrings' and p.content ->> 'format' = '4'
union all
select
  r.token_hash,
  r.game_id,
  r.puzzle_date,
  g.n as answered,
  null::int as questions,
  case when g.won or g.n >= private.letter_guess_limit() then 'survived' else 'in_progress' end as status,
  null::timestamptz as deadline
from private.guest_run r
join private.puzzle p on p.game_id = r.game_id and p.puzzle_date = r.puzzle_date
cross join lateral (
  select count(*)::int as n, coalesce(bool_or(l.total = (p.content -> 'target')::int), false) as won from private.guest_letter_guess l
  where l.token_hash = r.token_hash and l.puzzle_date = r.puzzle_date
) g
where r.game_id = 'letter-values';
