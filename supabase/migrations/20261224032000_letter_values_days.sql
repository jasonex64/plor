-- Tilt's days reach the database (docs/milestones/M28-letter-values.md, 28a). Security, approved by the human with the
-- ticket (2026-12-24, "ye" to "approve M28 with Tilt", its security change included): the letter values are a day's whole
-- answer, so approval splits them off into a table granted to nobody, and what plor_app reads of a day holds its word,
-- its total and the given letters' values alone. Only functions that run with their owner's rights can read the key.
create table private.letter_values_key (
  game_id text not null default 'letter-values' check (game_id = 'letter-values'),
  puzzle_date date not null,
  letter_values jsonb not null,
  primary key (game_id, puzzle_date),
  foreign key (game_id, puzzle_date) references private.puzzle (game_id, puzzle_date) on delete cascade
);
alter table private.letter_values_key enable row level security;
revoke all on table private.letter_values_key from public, anon, authenticated, service_role;

-- As 20261107094310_substring_days.sql's, with game 3's branch; games 1 and 2 are unchanged. A day's rules are in
-- src/content/letter-values.ts, which the route applies; here it's held to its format. The puzzle is written first, so a
-- day that has started is refused by its trigger (OB004) before its key is touched.
create or replace function private.approve_puzzle(p_user uuid, p_content jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select from private.admin where user_id = p_user) then
    raise exception 'admins_only: % is not an admin', p_user using errcode = 'OB007';
  end if;
  if (p_content ->> 'date')::date < private.today() then
    raise exception 'day_past: % % is over', p_content ->> 'game_id', p_content ->> 'date' using errcode = 'OB008';
  end if;
  if p_content ->> 'game_id' in ('substrings', 'letter-values') and p_content ->> 'format' is distinct from '1' then
    raise exception 'puzzle_invalid: format 1 expected' using errcode = 'OB009', detail = '["format 1 expected"]';
  end if;
  if p_content ->> 'game_id' = 'substrings' then
    insert into private.puzzle (game_id, puzzle_date, content)
    values (p_content ->> 'game_id', (p_content ->> 'date')::date, p_content || jsonb_build_object('approved_at', now()))
    on conflict (game_id, puzzle_date) do update set content = excluded.content;
    return;
  end if;
  if p_content ->> 'game_id' = 'letter-values' then
    insert into private.puzzle (game_id, puzzle_date, content)
    values (p_content ->> 'game_id', (p_content ->> 'date')::date, (p_content - 'values') || jsonb_build_object(
      'target', (select sum((p_content -> 'values' ->> l)::int) from regexp_split_to_table(p_content ->> 'clue', '') l),
      'given', (select jsonb_object_agg(l, p_content -> 'values' -> l) from jsonb_array_elements_text(p_content -> 'given') l),
      'approved_at', now()))
    on conflict (game_id, puzzle_date) do update set content = excluded.content;
    insert into private.letter_values_key (puzzle_date, letter_values)
    values ((p_content ->> 'date')::date, p_content -> 'values')
    on conflict (game_id, puzzle_date) do update set letter_values = excluded.letter_values;
    return;
  end if;
  insert into private.puzzle (game_id, puzzle_date, content)
  values (p_content ->> 'game_id', (p_content ->> 'date')::date,
          private.build_puzzle(p_user, p_content) || jsonb_build_object('approved_at', now()))
  on conflict (game_id, puzzle_date) do update set content = excluded.content;
end;
$$;

-- The words a day is drawn from: the dictionary's everyday ones, once each, in one order everywhere ("C"), so a seed
-- draws the same day again. plor_app has no grant on the dictionary, and this answers admins only.
create function private.everyday_words(p_admin uuid) returns text[]
language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (select from private.admin where user_id = p_admin) then
    raise exception 'admins_only: % is not an admin', p_admin using errcode = 'OB007';
  end if;
  return coalesce((select array_agg(distinct word_key collate "C" order by word_key collate "C") from private.dictionary_word where everyday), '{}');
end;
$$;
revoke all on function private.everyday_words(uuid) from public, anon, authenticated, service_role;
grant execute on function private.everyday_words(uuid) to plor_app;
