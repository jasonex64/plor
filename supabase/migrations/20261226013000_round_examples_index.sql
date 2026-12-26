-- M46 (docs/milestones/M46-faster-site.md): the words a finished Fragments run "could have played" are the first three everyday
-- words, shortest first, that hold the round's letters. Each missed round read and sorted the whole dictionary, on every load of
-- Today and of the result. The index holds the everyday words in the query's own order, and the limit moves inside the ordered
-- query, so a round stops at its third match; either one alone still reads everything. Same words in the same order, same grants.
-- Removes nothing.
create index dictionary_word_everyday_by_length
  on private.dictionary_word (length(word_key), word_key, spelling collate "C")
  where everyday;

create or replace function private.round_examples_core(p_date date, p_done int[]) returns table (round_idx int, words text[])
language sql stable as $$
  select (r.n - 1)::int, array(
    select q.spelling from (
      select distinct on (length(w.word_key), w.word_key) w.word_key, w.spelling
      from private.dictionary_word w
      where w.everyday and position(r.letters in w.word_key) > 0
      order by length(w.word_key), w.word_key, w.spelling collate "C"
      limit 3
    ) q
    order by length(q.word_key), q.word_key)
  from private.puzzle p
  cross join lateral jsonb_array_elements_text(p.content -> 'rounds') with ordinality as r(letters, n)
  where p.game_id = 'substrings' and p.puzzle_date = p_date
    and not ((r.n - 1)::int = any(p_done));
$$;
