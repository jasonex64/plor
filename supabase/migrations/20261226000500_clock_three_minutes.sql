-- M23 23h, Offbeat's clock starts at 3 minutes (docs/milestones/M23-23h-three-minutes.md; the human, 2026-12-25: "20
-- seconds is too low of a timer to start off with", "I would say 3 minutes"). 20 seconds before
-- (20261124235832_clock_run.sql). The time and points an answer adds stay as they are, and so does Fragments' round.
--
-- A run's end is worked out from this number at each read and never stored, so a run that ran out in the last three
-- minutes before this lands is in play again until its new end. No table, row or grant changes: `create or replace` keeps them.
create or replace function private.clock_start_ms() returns int
  language sql immutable
  return 180000;
