-- M43: a typed answer tried on a researched list (docs/milestones/M43-faster-admin.md). The human, checking a list, types something
-- and sees whether the game would take it, without playing a day.
--
-- Security change (DECISIONS.md Log): plor_app may execute private.list_try, which checks the caller is an admin, as the lists' other
-- functions do (private.list_guard: OB007, and OB012 for a category that isn't a researched list). It reads only.

-- The answers of a list that these typed texts name, matched as a day's are (private.resolve_in) and as they stand from the next
-- midnight: an answer struck today is gone and one added today is there, as in the next day the list is asked.
create function private.list_try(p_admin uuid, p_category text, p_texts text[]) returns table (alias text, thing_id uuid, ancestors uuid[])
  language plpgsql stable security definer set search_path = ''
as $$
begin
  perform private.list_guard(p_admin, p_category);
  return query
    select r.alias, r.thing_id, r.ancestors
    from private.category c
    cross join lateral private.resolve_in(
      jsonb_build_object('category', c.key, 'root', c.root, 'member_of', c.member_of), private.next_reset(), p_texts) r
    where c.key = p_category;
end;
$$;

revoke all on function private.list_try(uuid, text, text[]) from public, anon, authenticated, service_role;

grant execute on function private.list_try(uuid, text, text[]) to plor_app;
