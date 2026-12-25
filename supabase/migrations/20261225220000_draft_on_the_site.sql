-- M40, days drafted on the site, and a missed day fills itself (docs/milestones/M40-draft-days-on-the-site.md; DECISIONS.md, Log).
-- Security change, approved by the human (2026-12-25, the card's "Build it, and auto-fill missed days": "Needs a database change
-- that lets the site publish without you."): plor_app may publish a day no admin approved, through private.fill_puzzle alone,
-- and only today's, and only for a game that has none. It reads what such a day is drawn from through two functions that answer
-- only while that game's today is empty. Nothing is removed, and what an admin may do is as it was.

-- How many dictionary words hold each run of two or three letters, and how many of those are everyday: what Fragments' rounds are
-- drawn from. Counted once for each dictionary load, as counting takes seconds. No word is in it, so plor_app may read it.
create table private.substring_set (
  letters text primary key check (letters ~ '^[a-z]{2,3}$'),
  words int not null check (words > 0),
  everyday int not null check (everyday between 0 and words)
);
alter table private.substring_set enable row level security;
revoke all on table private.substring_set from public, anon, authenticated, service_role;
grant select on private.substring_set to plor_app;
create policy substring_set_plor_app_select on private.substring_set for select to plor_app using (true);

-- Counts them again: the dictionary's loader calls it in the load's own transaction (scripts/base.ts). A key with two spellings is
-- one word, everyday if either is.
create function private.count_substring_sets() returns void
language sql set search_path = '' as $$
  delete from private.substring_set;
  insert into private.substring_set (letters, words, everyday)
  select s.letters, count(*), count(*) filter (where w.everyday)
  from (select d.word_key, bool_or(d.everyday) as everyday from private.dictionary_word d group by d.word_key) w
  cross join lateral (
    select distinct substr(w.word_key, i, n) as letters from (values (2), (3)) v(n), generate_series(1, length(w.word_key) - n + 1) i
  ) s
  group by s.letters;
$$;
revoke all on function private.count_substring_sets() from public, anon, authenticated, service_role;
select private.count_substring_sets();

-- Writes a day: private.approve_puzzle's branches (20261224032000_letter_values_days.sql), now shared with private.fill_puzzle. Not
-- granted: both callers check first, and hand Offbeat's day over as built against the base. approved_at is on every day, filled ones
-- too: Offbeat's answers are the base's as of that moment, and a day without it has none (private.answers_as_of). filled marks a day
-- no admin approved. A day that has started is refused by the table's trigger (OB004), before Tilt's key is touched.
create function private.write_puzzle(p_content jsonb, p_filled boolean) returns void
language plpgsql set search_path = '' as $$
declare
  game text := p_content ->> 'game_id';
  day date := (p_content ->> 'date')::date;
begin
  if game in ('substrings', 'letter-values') and p_content ->> 'format' is distinct from '1' then
    raise exception 'puzzle_invalid: format 1 expected' using errcode = 'OB009', detail = '["format 1 expected"]';
  end if;
  insert into private.puzzle (game_id, puzzle_date, content)
  values (game, day, case when game = 'letter-values' then (p_content - 'values') || jsonb_build_object(
      'target', (select sum((p_content -> 'values' ->> l)::int) from regexp_split_to_table(p_content ->> 'clue', '') l),
      'given', (select jsonb_object_agg(l, p_content -> 'values' -> l) from jsonb_array_elements_text(p_content -> 'given') l))
    else p_content end || jsonb_build_object('approved_at', now()) || case when p_filled then '{"filled": true}'::jsonb else '{}'::jsonb end)
  on conflict (game_id, puzzle_date) do update set content = excluded.content;
  if game = 'letter-values' then
    insert into private.letter_values_key (puzzle_date, letter_values) values (day, p_content -> 'values')
    on conflict (game_id, puzzle_date) do update set letter_values = excluded.letter_values;
  end if;
end;
$$;
revoke all on function private.write_puzzle(jsonb, boolean) from public, anon, authenticated, service_role;

create or replace function private.approve_puzzle(p_user uuid, p_content jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select from private.admin where user_id = p_user) then
    raise exception 'admins_only: % is not an admin', p_user using errcode = 'OB007';
  end if;
  if (p_content ->> 'date')::date < private.today() then
    raise exception 'day_past: % % is over', p_content ->> 'game_id', p_content ->> 'date' using errcode = 'OB008';
  end if;
  perform private.write_puzzle(case when p_content ->> 'game_id' in ('substrings', 'letter-values') then p_content
    else private.build_puzzle(p_user, p_content) end, false);
end;
$$;

-- Whether a game has no day today: when a missed day may be filled.
create function private.today_is_empty(p_game text) returns boolean
language sql stable set search_path = '' as $$
  select not exists (select from private.puzzle where game_id = p_game and puzzle_date = private.today());
$$;
revoke all on function private.today_is_empty(text) from public, anon, authenticated, service_role;

-- Publishes today's day for a game that has none, with no admin: true when it did, false when the game has one (another request
-- may have filled it at the same moment). Any other date is refused.
create function private.fill_puzzle(p_content jsonb) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if (p_content ->> 'date')::date is distinct from private.today() then
    raise exception 'fill_puzzle: % is not today', p_content ->> 'date' using errcode = 'OB008';
  end if;
  if not private.today_is_empty(p_content ->> 'game_id') then
    return false;
  end if;
  if p_content ->> 'game_id' = 'offbeat' and p_content ->> 'format' is distinct from '4' then
    raise exception 'puzzle_invalid: format 4 expected' using errcode = 'OB009', detail = '["format 4 expected"]';
  end if;
  begin
    perform private.write_puzzle(case when p_content ->> 'game_id' = 'offbeat' then private.build_clock_day(p_content) else p_content end, true);
  exception when sqlstate 'OB004' then
    return false;
  end;
  return true;
end;
$$;

-- The everyday words Tilt's day is drawn from (private.everyday_words, which answers admins only), while Tilt has no day today;
-- null once it has.
create function private.fill_words() returns text[]
language sql stable security definer set search_path = '' as $$
  select case when private.today_is_empty('letter-values') then
    coalesce((select array_agg(distinct word_key collate "C" order by word_key collate "C") from private.dictionary_word where everyday), '{}') end;
$$;

-- The researched lists this database has.
create function private.loaded_lists() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(c.key order by c.key), '[]'::jsonb) from private.category c
  where exists (select from private.thing_source s where s.thing_id = c.root and s.source = 'research');
$$;

-- What Offbeat's day is drawn from besides the list files, while Offbeat has no day today; null once it has: the admins' edits no
-- load has folded into the files, as private.list_edits gives them, and the lists this database has, as a list's file reaches the
-- site before its answers are loaded.
create function private.fill_lists() returns jsonb
language sql stable security definer set search_path = '' as $$
  select case when private.today_is_empty('offbeat') then jsonb_build_object(
    'edits', coalesce((select jsonb_agg(jsonb_build_object('category', e.category, 'name', e.name, 'kind', e.kind, 'at', e.edited_at)
                         || case when e.kind = 'tier' then jsonb_build_object('tier', e.tier) else '{}'::jsonb end order by e.id)
                       from private.list_edit e where e.folded_at is null), '[]'::jsonb),
    'loaded', private.loaded_lists()) end;
$$;

revoke all on function private.fill_puzzle(jsonb), private.fill_words(), private.fill_lists(), private.loaded_lists() from public, anon, authenticated, service_role;
grant execute on function private.fill_puzzle(jsonb), private.fill_words(), private.fill_lists(), private.loaded_lists() to plor_app;
