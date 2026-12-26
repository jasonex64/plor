-- M23 23i, an answer adds half the time it did (docs/milestones/M23-23i-shorter-runs.md; the human, 2026-12-26: "180
-- seconds is fine but the reward for answers needs to decrease so that runs dont take too long"): 1.5, 2.5 or 4 seconds
-- by its tier in place of 3, 5 or 8, still 5% less for each answer the run already holds, and never under half a second
-- in place of one (20261124235832_clock_run.sql). The clock at Start and the points stay as they are.
--
-- What an answer added is stored with it, so a run in play keeps the time it has, and only its next answers add less. The
-- two tables' check on that time follows the new least; every stored row already meets it. No row, column or grant changes.
alter table private.clock_answer drop constraint clock_answer_added_ms_check, add constraint clock_answer_added_ms_check check (added_ms >= 500);
alter table private.guest_clock_answer drop constraint guest_clock_answer_added_ms_check, add constraint guest_clock_answer_added_ms_check check (added_ms >= 500);

create or replace function private.clock_added_ms(p_tier text, p_answers int) returns int
  language sql immutable
  return greatest(500, round(case p_tier when 'common' then 1500 when 'uncommon' then 2500 else 4000 end * power(0.95, p_answers)))::int;
