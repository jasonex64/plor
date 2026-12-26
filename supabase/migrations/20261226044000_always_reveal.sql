-- Every miss at Tilt after the free ones reveals a letter (docs/milestones/M28-letter-values.md, 28i). Until now it could only be one of the
-- missed word's, so a miss whose letters were all known cost 50 points and told nothing. The human's rule: "after each guess
-- reveals a random letter" (2026-12-25), and "sotmeimse for tilt they're not getting hints when they should be" (2026-12-25).
-- It replaces the text of private.letter_to_reveal and nothing else; a replaced function keeps its grants (none).

-- As 20261226010700_reveal_what_isnt_told.sql has it, but a word with nothing left to reveal reveals a letter from outside it: a common
-- one (src/content/letter-values.ts, FREQUENT, as a Q or an X would help nobody) while there is one, then any. None once all 26
-- are told.
create or replace function private.letter_to_reveal(p_key text, p_date date, p_guess_no int, p_revealed text[], p_words text[], out letter text, out value int)
language plpgsql stable set search_path = '' as $$
declare
  told text[];
begin
  if p_guess_no <= 5 then
    return;
  end if;
  select private.letters_told(p_revealed || array(select jsonb_object_keys(p.content -> 'given')), p_words || array[p_key, p.content ->> 'clue']) into strict told
    from private.puzzle p where p.game_id = 'letter-values' and p.puzzle_date = p_date;
  select l.key, l.value::int into letter, value
    from private.letter_values_key k, jsonb_each_text(k.letter_values) l
    where k.puzzle_date = p_date and l.key <> all (told)
    order by strpos(p_key, l.key) = 0, strpos('etaoinshrdlucmfwyp', l.key) = 0, md5(to_char(p_date, 'YYYY-MM-DD') || ' ' || p_key || ' ' || l.key)
    limit 1;
end;
$$;
