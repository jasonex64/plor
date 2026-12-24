-- Tilt in the rest of the app (docs/milestones/M28-letter-values.md, 28d): how a run of it stands, and its live board.

-- private.run_status and private.guest_run_status (20261128234918_wipe_old_offbeat.sql), each as it was with a branch for Tilt:
-- won once a guess is worth the day's word, in progress until then, for good if it never is. answered is its counted guesses;
-- it has no number of questions and no deadline. The views read as whoever asks (security_invoker) and keep their grants.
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
  case when g.won then 'survived' else 'in_progress' end as status,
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
  case when g.won then 'survived' else 'in_progress' end as status,
  null::timestamptz as deadline
from private.guest_run r
join private.puzzle p on p.game_id = r.game_id and p.puzzle_date = r.puzzle_date
cross join lateral (
  select count(*)::int as n, coalesce(bool_or(l.total = (p.content -> 'target')::int), false) as won from private.guest_letter_guess l
  where l.token_hash = r.token_hash and l.puzzle_date = r.puzzle_date
) g
where r.game_id = 'letter-values';

-- Tilt's live board, by the rule Fragments' has (20261114230701_fragments_live_board.sql; docs/DECISIONS.md, Log 2026-12-24, "Tilt's
-- live board: what is broadcast"): private.broadcast_board, unchanged, now runs after each counted guess too. The message
-- says who, which game and day, playing or finished, and which guess they are on; never a word, a total or a letter's value. It
-- goes to the player and to friends who have won that day; a friend still to win is sent only `started`, from the run's insert.
create trigger letter_guess_broadcast_board after insert on private.letter_guess
  for each row execute function private.broadcast_board();
