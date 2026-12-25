-- M38: a bio on a player's profile (docs/milestones/M38-bios.md). Security change: one column and what plor_app may do with it
-- (DECISIONS.md, Log).

-- What the player wrote about themself, or none. One line of 1 to 160 characters, trimmed by the route; char_length counts
-- characters, so an emoji is one. No control characters, line breaks included.
alter table private.profile add column bio text;
alter table private.profile add constraint profile_bio_format check (
  bio is null or (char_length(bio) between 1 and 160 and bio = btrim(bio) and bio !~ '[[:cntrl:]]')
);

-- The update policy on private.profile already covers it.
grant update (bio) on table private.profile to plor_app;
