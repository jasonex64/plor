-- M41, the old imported answers go (docs/milestones/M41-clear-old-answers.md). Offbeat is judged by the researched lists alone
-- (M23), and the WordNet and Wikidata answers that fill most of the live database are read by no game.
--
-- ON WHATEVER DATABASE THIS IS PUSHED TO, with no copy made, it deletes for good every thing in the answer database that no
-- researched list uses, with its names, facts, numbers, source entries and retired IDs, and every category not asked from a
-- researched list, with the additions an admin accepted for it.
-- It keeps every researched list with its answers, names, categories and subsets; what an admin added to one, struck from
-- one, re-tiered, dismissed or marked seen; the base's log; the dictionary Fragments and Tilt read; every day, run, point
-- and player. No table, function, grant, role or policy changes. On a database with an empty base it does nothing.
--
-- The tables are emptied and the kept rows put back, in place of a delete: a delete leaves the files their old size until a
-- `vacuum full`, which can't run in a migration, and checks every deleted thing against each table that names it. It is one
-- `do` block, so it is one transaction however the file is run (`supabase db push` opens none, and `lock table` needs one), and a
-- failure anywhere leaves the database as it was. Offbeat's reads wait while it runs.
-- removes: every answer, name, fact and category that no researched list uses

-- The block is one statement, and Supabase stops a statement after two minutes; on a local copy of the live size it took 5 seconds.
set statement_timeout = '10min';

do $$
declare
  lost int;
begin
  lock table private.thing, private.thing_source, private.thing_alias, private.fact, private.number_fact, private.thing_retired,
    private.category, private.category_extra, private.list_edit, private.list_seen, private.list_dismissed in access exclusive mode;

  create temp table keep_category on commit drop as
    select c.* from private.category c
    where exists (select from private.thing_source s where s.thing_id = c.root and s.source = 'research');

  -- A list's own things; the things directly under a list's root, ended or not, which is where an admin's additions are; and
  -- the things an admin accepted for, or edited on, a list.
  create temp table keep_thing on commit drop as
    select t.* from private.thing t
    where t.id in (
      select s.thing_id from private.thing_source s where s.source = 'research'
      union select f.thing_id from private.fact f join keep_category c on c.root = f.value_thing where f.trait = 'kind_of'
      union select c.member_of from keep_category c
      union select v.id from keep_category c cross join unnest(c.fact_values) as v(id)
      union select e.thing_id from private.category_extra e join keep_category c on c.key = e.category
      union select e.thing_id from private.list_edit e);

  create temp table keep_source on commit drop as
    select s.* from private.thing_source s join keep_thing k on k.id = s.thing_id;
  create temp table keep_alias on commit drop as
    select a.* from private.thing_alias a join keep_thing k on k.id = a.thing_id;
  create temp table keep_fact on commit drop as
    select f.* from private.fact f join keep_thing k on k.id = f.thing_id join keep_thing v on v.id = f.value_thing;
  create temp table keep_number on commit drop as
    select n.* from private.number_fact n join keep_thing k on k.id = n.thing_id;
  create temp table keep_retired on commit drop as
    select r.* from private.thing_retired r join keep_thing k on k.id = r.thing_id;
  create temp table keep_extra on commit drop as
    select e.* from private.category_extra e join keep_category c on c.key = e.category;
  create temp table keep_edit on commit drop as select * from private.list_edit;
  create temp table keep_seen on commit drop as select * from private.list_seen;
  create temp table keep_dismissed on commit drop as select * from private.list_dismissed;

  -- A day on a clock stores the IDs of its questions' roots and answers, and a run the ID of each answer given: if one names a
  -- thing that would go, stop here with nothing changed.
  select count(*) into lost from (
    select q.v ->> 'root' as id from private.puzzle p cross join jsonb_array_elements(p.content -> 'questions') as q(v)
    union select l from private.puzzle p cross join jsonb_array_elements(p.content -> 'questions') as q(v) cross join jsonb_object_keys(q.v -> 'levels') as l
    union select r from private.puzzle p cross join jsonb_array_elements(p.content -> 'questions') as q(v) cross join jsonb_array_elements_text(q.v -> 'rare') as r
    union select a.entry_id::text from private.clock_answer a
    union select a.entry_id::text from private.guest_clock_answer a
  ) used
  where used.id is not null and used.id::uuid not in (select k.id from keep_thing k);
  if lost > 0 then
    raise exception 'clear_old_answers: % things a day or a run names would go; nothing was changed', lost;
  end if;

  insert into private.base_log (actor, action, detail)
  select 'migration:clear_old_answers', 'erase', jsonb_build_object(
    'things', (select count(*) from private.thing) - (select count(*) from keep_thing),
    'aliases', (select count(*) from private.thing_alias) - (select count(*) from keep_alias),
    'facts', (select count(*) from private.fact) - (select count(*) from keep_fact),
    'categories', (select count(*) from private.category) - (select count(*) from keep_category),
    'kept_things', (select count(*) from keep_thing))
  where exists (select from private.thing);

  truncate private.thing, private.thing_source, private.thing_alias, private.fact, private.number_fact, private.thing_retired,
    private.category, private.category_extra, private.list_edit, private.list_seen, private.list_dismissed;

  -- Things and categories first, as the rest name them; in key order, so the indexes are written packed.
  insert into private.thing select * from keep_thing order by id;
  insert into private.thing_source select * from keep_source order by source, source_id;
  insert into private.thing_alias select * from keep_alias order by thing_id, alias;
  insert into private.fact overriding system value select * from keep_fact order by thing_id, trait, value_thing;
  insert into private.number_fact overriding system value select * from keep_number order by id;
  insert into private.thing_retired select * from keep_retired order by id;
  insert into private.category select * from keep_category order by key;
  insert into private.category_extra select * from keep_extra;
  insert into private.list_edit overriding system value select * from keep_edit order by id;
  insert into private.list_seen select * from keep_seen;
  insert into private.list_dismissed select * from keep_dismissed;

  -- The planner's numbers, which still describe the full tables.
  analyze private.thing, private.thing_source, private.thing_alias, private.fact, private.number_fact, private.category;
end
$$;

reset statement_timeout;
