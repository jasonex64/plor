-- M23 23f-3b, the wipe (docs/milestones/M23-23f-the-switch.md, designs 8 and 9, "Security changes proposed"; the human's answers 58,
-- 62, 63, 64 and 72 to 75 in docs/milestones/M23-offbeat-on-a-clock.md: "Approve 23f", "Drop them (Recommended)", "Leave them alone
-- (Recommended)"). Security change, approved by the human with the ticket; recorded in DECISIONS.md, Log.
--
-- ON WHATEVER DATABASE THIS IS PUSHED TO, with no copy made and no count shown first, it deletes for good every day of the game
-- Offbeat that is not on a clock (content format 4), and everything that hangs off those days: signed-in and guest runs with their
-- answers and opened questions, their points in the ledger, their comments, reactions, reports and kept records, and every
-- missed text logged for them. It keeps Fragments entirely, players, friends, groups, the answer lists (private.category_extra
-- included), the deleted-comment records (private.comment_deletion names no game) and anything of a day on a clock. It then
-- drops the old game's four tables and its SQL rules (and the one helper only they used), and rewrites what the surviving
-- game and Fragments still read so none of it names a dropped object. It depends on no data being present: on a database
-- with no old day it deletes nothing.
-- No grant, role or policy is widened. private.record_miss, whose last four arguments served only the old rules, takes the six
-- it uses and is granted to plor_app as it was. scripts/wipe-check.ts seeds an old day beside a Fragments day and a day on a
-- clock, runs this file, and asserts what is left (`npm run wipe:check`).
--
-- Triggers: the deletes fire private.broadcast_comments for each comment and reaction removed, which sends a realtime message
-- to the author's friends or the group; realtime.send catches every error and only warns, so a database without the realtime
-- partition cannot fail this migration. Nothing is switched off.

-- ====================================================================================================================
-- 1. Delete the old days' rows, in foreign-key order. A comment's kept record names the comment by id with no foreign key, so it
--    goes first, through the comment; the deleted-comment records are left alone. Deleting a run deletes its comments (and with
--    them their reactions and reports), reactions, missed texts, ledger rows, answers, opened questions and clock rows; a guest
--    run's rows go with it. private.guest_tally and private.miss_review hang off no day and go with their tables, below.
-- ====================================================================================================================

delete from private.comment_keep k
using private.comment c
where k.comment_id = c.id
  and c.game_id = 'offbeat'
  and exists (select from private.puzzle p where p.game_id = c.game_id and p.puzzle_date = c.puzzle_date and p.content ->> 'format' is distinct from '4');

delete from private.run r
using private.puzzle p
where p.game_id = 'offbeat' and p.content ->> 'format' is distinct from '4'
  and r.game_id = p.game_id and r.puzzle_date = p.puzzle_date;

delete from private.guest_run r
using private.puzzle p
where p.game_id = 'offbeat' and p.content ->> 'format' is distinct from '4'
  and r.game_id = p.game_id and r.puzzle_date = p.puzzle_date;

delete from private.puzzle p
where p.game_id = 'offbeat' and p.content ->> 'format' is distinct from '4';

-- ====================================================================================================================
-- 2. Rewrite what read the old tables, before they go. Each is the latest definition of it with only the old branch removed.
-- ====================================================================================================================

-- private.run_status and private.guest_run_status (20261124235832_clock_run.sql): Fragments' branch and a clock day's, no
-- branch for a day read through run_event. The old branch gave the first branch's column types; Fragments' gives the same.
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
where r.game_id <> 'substrings' and p.content ->> 'format' = '4';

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
where r.game_id <> 'substrings' and p.content ->> 'format' = '4';

-- private.check_question_open and its guest twin (20261124235832_clock_run.sql): Fragments' rule stays; a day on a clock is
-- checked by check_clock_question_open, and no other day exists. Same triggers, same settings (no security definer, as before).
create or replace function private.check_question_open() returns trigger language plpgsql as $$
declare
  opened int;
  questions int;
begin
  if new.game_id = 'substrings' then
    select coalesce(max(o.question_idx), 0) into opened
      from private.question_open o
      where o.user_id = new.user_id and o.game_id = new.game_id and o.puzzle_date = new.puzzle_date;
    select jsonb_array_length(p.content -> 'rounds') into questions
      from private.puzzle p
      where p.game_id = new.game_id and p.puzzle_date = new.puzzle_date;
    perform private.round_open_rule(new.question_idx, questions, opened,
      exists (select from private.round_word w
              where w.user_id = new.user_id and w.game_id = new.game_id and w.puzzle_date = new.puzzle_date and w.round_idx = opened),
      private.question_started_at(new.user_id, new.game_id, new.puzzle_date, opened));
  end if;
  return new;
end
$$;

create or replace function private.check_guest_question_open() returns trigger language plpgsql as $$
declare
  opened int;
  questions int;
begin
  if new.game_id = 'substrings' then
    select coalesce(max(o.question_idx), 0) into opened
      from private.guest_question_open o
      where o.token_hash = new.token_hash and o.game_id = new.game_id and o.puzzle_date = new.puzzle_date;
    select jsonb_array_length(p.content -> 'rounds') into questions
      from private.puzzle p
      where p.game_id = new.game_id and p.puzzle_date = new.puzzle_date;
    perform private.round_open_rule(new.question_idx, questions, opened,
      exists (select from private.guest_round_word w
              where w.token_hash = new.token_hash and w.game_id = new.game_id and w.puzzle_date = new.puzzle_date and w.round_idx = opened),
      private.guest_question_started_at(new.token_hash, new.game_id, new.puzzle_date, opened));
  end if;
  return new;
end
$$;

-- private.resolve_answer (20261124235832_clock_run.sql): the format 3 branch is gone; every answer is a clock day's.
create or replace function private.resolve_answer(p_game text, p_date date, p_index int, p_texts text[])
  returns table (alias text, thing_id uuid, caught boolean, ancestors uuid[])
  language plpgsql stable security definer set search_path = ''
as $$
declare
  q jsonb;
  as_of timestamptz;
begin
  -- answers_as_of alone would hide a missing approved_at (greatest() skips nulls), so it's checked here (13b review).
  select p.content -> 'questions' -> p_index, private.answers_as_of(p.content, p.puzzle_date) into q, as_of
  from private.puzzle p
  where p.game_id = p_game and p.puzzle_date = p_date and p.content ->> 'format' = '4' and p.content ? 'approved_at';
  if q is null or as_of is null then
    raise exception 'resolve_answer: % % has no approved format-4 question %', p_game, p_date, p_index;
  end if;
  return query select * from private.resolve_in(q, as_of, p_texts);
end;
$$;

-- private.record_miss (20261126081829_clock_day_misses.sql): a day on a clock only stores the text and decides nothing from
-- it, so the arguments and steps that judged a miss for the old game are gone. A new signature, so the old one is dropped and
-- the new one granted to plor_app alone, as the old was; src/game/run-shared.ts is its one caller.
drop function private.record_miss(uuid, text, date, int, text, text, boolean, boolean, int, numeric);

create function private.record_miss(p_user uuid, p_game text, p_date date, p_index int, p_typed text, p_text text) returns boolean
  language plpgsql security definer set search_path = ''
as $$
begin
  insert into private.missed_answer (user_id, game_id, puzzle_date, question_idx, typed, normalized)
  select s.user_id, s.game_id, s.puzzle_date, p_index, p_typed, p_text
  from private.run_status s
  where s.user_id = p_user and s.game_id = p_game and s.puzzle_date = p_date and s.status = 'in_progress' and s.answered = p_index;
  return found;
end;
$$;

revoke all on function private.record_miss(uuid, text, date, int, text, text) from public, anon, authenticated, service_role;

grant execute on function private.record_miss(uuid, text, date, int, text, text) to plor_app;

-- private.build_puzzle (20261126070647_clock_day_approval.sql), which private.approve_puzzle calls for Offbeat: an admin's day on
-- a clock is built, any other format is refused as a bad day (OB009). Settings and grant as before.
create or replace function private.build_puzzle(p_user uuid, p_content jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select from private.admin where user_id = p_user) then
    raise exception 'admins_only: % is not an admin', p_user using errcode = 'OB007';
  end if;
  if p_content ->> 'format' is distinct from '4' then
    raise exception 'puzzle_invalid: format 4 expected' using errcode = 'OB009', detail = '["format 4 expected"]';
  end if;
  return private.build_clock_day(p_content);
end;
$$;

-- private.load_finish (20261028140000_baseline.sql): a category with a review row no longer stays for it, as the table is
-- gone. Every other line is as it was.
create or replace function private.load_finish(p_categories text[]) returns jsonb
  language plpgsql set search_path = ''
as $$
declare
  midnight timestamptz := (private.today() + 1)::timestamp at time zone 'America/Los_Angeles';
  ending_aliases int;
  ending_facts int;
  ending_links int;
  ending_numbers int;
  renamed int;
  named_off uuid[];
  facts_off uuid[];
  kinds_off uuid[];
  links_off uuid[];
  renamed_things uuid[];
  erased_categories text[];
  kept_categories text[];
  touched jsonb;
  circle text;
begin
  if not private.load_open() then
    raise exception 'load_finish: no load is open in this session (private.load_begin)';
  end if;

  -- On a fresh load every fact is fresh and import_source has checked each against all the ones before it; facts this
  -- load found already loaded can close a circle through a fresh one only after its check, so they're walked again.
  if exists (select from private.load_seen_fact where trait = 'kind_of' and not fresh) then
    select format('%s (%s) kind_of %s (%s), and %s is already under %s', c.name, n.thing_id, p.name, n.value_thing, p.name, c.name)
    into circle
    from (select distinct value_thing from private.load_seen_fact where trait = 'kind_of' and fresh) as top
    cross join lateral private.load_ancestors(top.value_thing) as above(id)
    join private.load_seen_fact n on n.trait = 'kind_of' and n.fresh and n.value_thing = top.value_thing and n.thing_id = above.id
    join private.thing c on c.id = n.thing_id
    join private.thing p on p.id = n.value_thing
    order by c.name, p.name, n.thing_id, n.value_thing
    limit 1;
    if circle is not null then
      raise exception 'load_finish: a kind_of circle: %', circle;
    end if;
  end if;

  with ended as (
    update private.thing_alias a set removed_at = midnight
    where a.origin = 'source' and a.removed_at is null
      and not exists (select from private.load_seen_alias s where s.thing_id = a.thing_id and s.alias = a.alias)
    returning a.thing_id
  )
  select count(*), coalesce(array_agg(distinct thing_id), '{}') into ending_aliases, named_off from ended;
  with ended as (
    update private.fact f set removed_at = midnight
    where f.origin = 'source' and f.removed_at is null
      and not exists (select from private.load_seen_fact s where s.thing_id = f.thing_id and s.trait = f.trait and s.value_thing = f.value_thing)
    returning f.thing_id, f.trait
  )
  select count(*), coalesce(array_agg(distinct thing_id), '{}'), coalesce(array_agg(distinct thing_id) filter (where trait = 'kind_of'), '{}')
  into ending_facts, facts_off, kinds_off from ended;
  with ended as (
    update private.fact f set removed_at = midnight
    where f.origin = 'ai' and f.source_ref = 'links' and f.removed_at is null
      and not exists (select from private.load_seen_fact s where s.thing_id = f.thing_id and s.trait = f.trait and s.value_thing = f.value_thing)
    returning f.thing_id
  )
  select count(*), coalesce(array_agg(distinct thing_id), '{}') into ending_links, links_off from ended;
  update private.number_fact n set removed_at = midnight
  where n.origin = 'source' and n.removed_at is null
    and not exists (select from private.load_seen_number s where s.thing_id = n.thing_id and s.trait = n.trait);
  get diagnostics ending_numbers = row_count;

  with changed as (
    update private.thing t set name = s.name
    from private.load_seen_name s
    where t.id = s.thing_id and t.name <> s.name
    returning t.id
  )
  select count(*), coalesce(array_agg(id), '{}') into renamed, renamed_things from changed;

  -- An approved day not started yet keeps what it was approved with only until its start, when it reads the base as it
  -- is then; each one this load changed is named, so the admin can check it again (human, 2026-10-28: "Name them, keep
  -- going (Recommended)").
  select coalesce(jsonb_agg(jsonb_build_object('date', p.puzzle_date, 'question', q.idx, 'answer', t.name, 'changes', ch.changes)
    order by p.puzzle_date, q.idx, t.name), '[]')
  into touched
  from private.puzzle p
  cross join jsonb_array_elements(p.content -> 'questions') with ordinality as q(v, idx)
  cross join jsonb_array_elements_text(coalesce(q.v -> 'host_answers', '[]')) as h(id)
  join private.thing t on t.id = h.id::uuid
  cross join lateral (select array_remove(array[
    case when t.id = any (named_off) then 'name ended' end,
    case when t.id = any (facts_off) then 'fact ended' end,
    case when t.id = any (links_off) then 'link ended' end,
    case when t.id = any (renamed_things) then 'renamed' end,
    -- An ended kind_of above it moves it out from under its category's root too (13f-3b-1 review; 13f-4b).
    case when exists (select from private.ancestors_as_of(t.id, now()) as up(id)
      where up.id <> t.id and up.id = any (kinds_off || links_off)) then 'above it ended' end], null) as changes) as ch
  where p.puzzle_date > private.today() and p.content ? 'approved_at' and cardinality(ch.changes) > 0;

  select coalesce(array_agg(c.key order by c.key), '{}') into kept_categories
  from private.category c
  where c.key <> all (p_categories)
    and (exists (select from private.category_extra e where e.category = c.key)
      or exists (select from private.puzzle p cross join jsonb_array_elements(p.content -> 'questions') as q
        where p.puzzle_date >= private.today() - 1 and q ->> 'category' = c.key)
      -- A run waits at a reveal until Next, so a day of any age can still be played on (DECISIONS.md, Timer; human,
      -- 2026-10-28: "Keep while unfinished (Recommended)").
      or exists (select from private.run_status s
        join private.puzzle p on p.game_id = s.game_id and p.puzzle_date = s.puzzle_date
        cross join jsonb_array_elements(p.content -> 'questions') as q
        where s.status = 'in_progress' and q ->> 'category' = c.key));
  with gone as (
    delete from private.category c where c.key <> all (p_categories) and c.key <> all (kept_categories) returning c.key
  )
  select coalesce(array_agg(key order by key), '{}') into erased_categories from gone;

  truncate private.load_seen_alias, private.load_seen_fact, private.load_seen_number, private.load_seen_name, private.load_seen_item;
  insert into private.base_log (actor, action, detail)
  values ('load', 'erase', jsonb_build_object('at', midnight, 'aliases', ending_aliases, 'facts', ending_facts,
    'links', ending_links, 'numbers', ending_numbers, 'renamed', renamed,
    'categories', to_jsonb(erased_categories), 'kept_categories', to_jsonb(kept_categories), 'touched', touched));
  -- Last: an unlock isn't undone by a rollback, so a failed write above leaves the load open, not half closed
  -- (13f-3b-1 review; 13f-4b).
  perform pg_catalog.pg_advisory_unlock('private.load_seen_item'::regclass::oid::int, 0);
  return jsonb_build_object('at', midnight, 'aliases', ending_aliases, 'facts', ending_facts, 'links', ending_links,
    'numbers', ending_numbers, 'renamed', renamed,
    'categories', to_jsonb(erased_categories), 'kept_categories', to_jsonb(kept_categories), 'touched', touched);
end;
$$;

-- ====================================================================================================================
-- 3. Drop the old game's tables (with their triggers, policies and grants), then the functions only they called. No cascade:
--    if anything that stays still names one of these, this fails and the migration changes nothing.
-- ====================================================================================================================

drop table private.run_event, private.guest_run_event, private.guest_tally, private.miss_review;

drop function private.check_run_event();
drop function private.check_guest_run_event();
drop function private.count_guest_answer();
drop function private.answer_rule(int, boolean, int, int, timestamptz);
drop function private.open_rule(int, boolean, int, int);
drop function private.search_answers(uuid, text, date, int, text, int, int);
drop function private.report_test_miss(uuid, jsonb, text);
drop function private.resolve_draft_answer(uuid, jsonb, text[]);
drop function private.audit_list(uuid);
drop function private.audit_open_count(uuid);
drop function private.audit_decide(uuid, bigint, text, uuid);
drop function private.audit_near(uuid, bigint, text[]);

-- private.category_questions (20261030074353_test_misses.sql) listed the questions a category was asked in, for the miss
-- threshold of the record_miss above; nothing else calls it, and it is granted to nobody.
drop function private.category_questions(text);
