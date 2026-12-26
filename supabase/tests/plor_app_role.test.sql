-- plor_app must be a plain login role with nothing beyond what a milestone explicitly grants
-- (DECISIONS.md: App database role). Run with `npm run test:sql`.
begin;
-- Remotely, `supabase test db --linked` logs in as cli_login_postgres, which has no USAGE on the
-- `extensions` schema where pgTAP lives and no `extensions` on its search_path. pgTAP's own functions
-- call each other unqualified, so both are needed; both are scoped to this transaction only.
set local role postgres;
set local search_path to extensions, public;
create extension if not exists pgtap with schema extensions;
select plan(15);

select has_role('plor_app');
select ok((select rolcanlogin from pg_roles where rolname = 'plor_app'), 'plor_app can log in');
select ok(
  not (select rolsuper or rolcreaterole or rolcreatedb or rolreplication or rolbypassrls or rolinherit
       from pg_roles where rolname = 'plor_app'),
  'plor_app has no admin attributes, no RLS bypass, and does not inherit');
select ok(has_database_privilege('plor_app', 'postgres', 'connect'), 'plor_app can connect');
select ok(not has_schema_privilege('plor_app', 'public', 'usage'), 'plor_app cannot use schema public');
select ok(not has_database_privilege('plor_app', 'postgres', 'temporary'), 'plor_app cannot create temp tables');

-- A function created by postgres after the migration must not be executable by plor_app by default.
create function public.tx_probe_fn() returns int language sql as 'select 1';
select ok(not has_function_privilege('plor_app', 'public.tx_probe_fn()', 'execute'),
  'new functions are not executable by plor_app by default');

-- Guard against breaking Supabase itself: the Data API roles keep their own grant on public.
select ok(has_schema_privilege('anon', 'public', 'usage'), 'anon still uses schema public');
select ok(has_schema_privilege('authenticated', 'public', 'usage'), 'authenticated still uses schema public');

-- M02: reading and creating a profile, and nothing else (docs/milestones/M02-sign-in-and-play.md).
select ok(has_schema_privilege('plor_app', 'private', 'usage'), 'plor_app can use schema private');
select ok(not has_schema_privilege('plor_app', 'private', 'create'), 'plor_app cannot create objects in private');
select ok(has_table_privilege('plor_app', 'private.profile', 'select'), 'plor_app can read profiles');
-- M12 12c, A10: a profile is created with its user ID and username only, never username_changed_at.
select ok(has_column_privilege('plor_app', 'private.profile', 'username', 'insert')
  and not has_column_privilege('plor_app', 'private.profile', 'username_changed_at', 'insert'),
  'plor_app can create profiles, naming only the user ID and username');
-- A comma list is true when any one privilege is held, so this asserts none of them is.
select ok(not has_table_privilege('plor_app', 'private.profile', 'update, delete, truncate, references, trigger'),
  'plor_app cannot change whole rows of, delete, truncate, reference or trigger on profiles');

-- M02 2b, M03 and M06: everything plor_app may do in `private`, listed exactly (M02 ticket: "only the
-- grants these routes need"). A new grant has to be added here on purpose.
create function pg_temp.grants(who text) returns text[] language sql return (
  select array_agg(g order by g) from (
    select format('%s %s', c.oid::regclass, p.priv) as g
    from pg_class c
    cross join (values ('select'), ('insert'), ('update'), ('delete'), ('truncate'), ('references'), ('trigger')) as p(priv)
    where c.relnamespace = 'private'::regnamespace and c.relkind in ('r', 'v', 'm', 'p', 'f')
      and has_table_privilege(who, c.oid, p.priv)
    union all
    select format('%s execute', f.oid::regprocedure)
    from pg_proc f
    where f.pronamespace = 'private'::regnamespace and has_function_privilege(who, f.oid, 'execute')
    union all
    -- Column grants (M07 7a), which has_table_privilege doesn't see.
    select format('%s.%s %s', c.oid::regclass, a.attname, p.priv)
    from pg_class c
    join pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped
    cross join (values ('select'), ('insert'), ('update'), ('references')) as p(priv)
    where c.relnamespace = 'private'::regnamespace and c.relkind in ('r', 'v', 'm', 'p', 'f')
      and has_column_privilege(who, c.oid, a.attnum, p.priv) and not has_table_privilege(who, c.oid, p.priv)
  ) as held);
select is(pg_temp.grants('plor_app'), array[
  'private.admin select',
  -- Puzzle entry (M06): an admin's approval goes through a guarded function, never the table (M13 13d dropped the
  -- questions an admin typed, and their function).
  'private.approve_puzzle(uuid,jsonb) execute',
  -- The answer database (M13 13a, D1 a): no table grant; an admin's lookup goes through one guarded function.
  'private.base_lookup(uuid,text) execute',
  -- Blocks (M17 17a, D4): read and added; an unblock goes through private.unblock, one pair a call, so there is no delete.
  'private.block insert', 'private.block select',
  -- A test run builds a draft as approval would and resolves its answers, admins only, writing nothing (M14 14b-11).
  'private.build_puzzle(uuid,jsonb) execute',
  -- A category's answer pool on the admin pages, admins only, read-only (M15 15g).
  'private.category_pool(uuid,text,text,integer,integer) execute',
  -- Sign-in code limits (M12 12e, L1 a): one function counts attempts per hashed key, one clears a key.
  'private.clear_auth_attempts(text,text) execute',
  -- The run on a clock (M23 23c): a clock day's answers and Finish are read and inserted, never changed, for a player and
  -- a guest (below); the status views plor_app evaluates read the starting time. The rules and triggers are granted to nobody.
  'private.clock_answer insert', 'private.clock_answer select',
  'private.clock_finish insert', 'private.clock_finish select',
  'private.clock_start_ms() execute',
  -- Comments (M08 8a, D8): read, post, and delete your own (the route scopes the delete to the signed-in player).
  'private.comment delete', 'private.comment insert', 'private.comment select',
  -- An admin's deletion of a reported comment and its record are one guarded function; plor_app only reads the
  -- record (M12 12d, D1 a).
  'private.comment_deletion select',
  -- So is an admin's keep of one, and its record (M14 14b-2b-2b).
  'private.comment_keep select',
  -- Reports (M08 8c, D8): a player reports; the routes read a player's own, to hide what they reported, and an admin
  -- reads them all. Deleting the comment removes its reports (cascade), so none is deleted directly.
  'private.comment_report insert', 'private.comment_report select',
  -- Dabloons (M34 34b): payments are read and added, never changed or removed; what a player's pop-up has shown moves on.
  'private.dabloon_ledger insert', 'private.dabloon_ledger select',
  -- A frame bought in the shop is added once and stays (M34 34d).
  'private.dabloon_purchase insert', 'private.dabloon_purchase select',
  'private.dabloon_seen insert', 'private.dabloon_seen select', 'private.dabloon_seen update',
  'private.day_of(timestamp with time zone) execute',
  -- An admin's decision on a reported profile, with its record (M39).
  'private.decide_reported_profile(uuid,uuid,boolean) execute',
  -- Deleting your own account (M12 12c, A7): one guarded function, never Auth's table.
  'private.delete_account(uuid,text) execute',
  'private.delete_reported_comment(uuid,bigint) execute',
  -- Friends (M07 7b): friendships are added and removed. (Friend invite codes ended in M17 17c.)
  -- Guest play (M18 18b): a guest's run is read and started, never deleted by a grant; its game 2 words go through the
  -- judge, and a closed day's runs go through one function (the purge). The tally and round words are read only, round_reject not at all.
  -- Friend requests (M17 17a): read, sent, and deleted by an accept, a decline or a cancel.
  -- The dictionary's everyday words, admins only, to draw a day of Tilt from (M28 28a). The key to a day's letter values,
  -- private.letter_values_key, is granted to nobody.
  'private.everyday_words(uuid) execute',
  -- A day the site drafts, and one it fills itself when nobody approved any (M40).
  'private.fill_lists() execute', 'private.fill_puzzle(jsonb) execute', 'private.fill_words() execute',
  'private.friend_request delete', 'private.friend_request insert', 'private.friend_request select',
  'private.friendship delete', 'private.friendship insert', 'private.friendship select',
  -- A player's favourite friends (M24 24a): each side sets its own flag on the pair's row, and no other column.
  'private.friendship.favourite_of_a update', 'private.friendship.favourite_of_b update',
  'private.give_back_auth_attempt(text,text) execute',
  -- Group invites (M37): read, sent, and deleted by a join, a decline or a cancel.
  'private.group_invite delete', 'private.group_invite insert', 'private.group_invite select',
  -- Groups (M10 10b, G10): members join, leave and are removed; the handover trigger, not plor_app, sets the creator.
  'private.group_member delete', 'private.group_member insert', 'private.group_member select',
  -- A player's one starred group, their default (M24 24a): the star alone, never the membership.
  'private.group_member.starred update',
  'private.guest_clock_answer insert', 'private.guest_clock_answer select',
  'private.guest_clock_finish insert', 'private.guest_clock_finish select',
  -- A run of Tilt (M28 28b): the guesses are read only, for a player and a guest; they are written, and a day's letter
  -- values read, only by these functions. The rules they share are granted to nobody.
  'private.guest_judge_letter_guess(text,date,text,text,text) execute',
  'private.guest_judge_word(text,date,text,text,text) execute',
  'private.guest_letter_guess select',
  'private.guest_letter_values_answer(text,date) execute',
  'private.guest_question_open insert', 'private.guest_question_open select',
  'private.guest_question_started_at(text,text,date,integer) execute',
  'private.guest_round_examples(text,date) execute',
  'private.guest_round_word select',
  'private.guest_run insert', 'private.guest_run select',
  'private.guest_run_status select',
  -- Held usernames (M17 17b, E5): read only, to follow an old name to its player; the hold trigger writes and frees them.
  'private.held_username select',
  -- A Fragments test run's one word-list function, admins only, writing nothing (M15 15f-2).
  'private.judge_letter_guess(uuid,date,text,text,text) execute',
  'private.judge_test_word(uuid,text,text,text,text[]) execute',
  'private.judge_word(uuid,date,text,text,text) execute',
  'private.keep_live_suggestions(text[],text[]) execute', 'private.keep_reported_comment(uuid,bigint) execute',
  'private.letter_guess select',
  -- A run's most guesses (28j), a plain number, as the status views plor_app evaluates read it.
  'private.letter_guess_limit() execute',
  'private.letter_values_answer(uuid,date) execute',
  -- Misses are read by the app; one is logged only through private.record_miss (M13 13b).
  -- The admin's review of a researched list (M23 23b-2): four writes and one read, each refusing a non-admin; the two
  -- tables are granted to nobody. 23e-2 adds a tier change and its undo, a dismissed text and the read of the texts on no
  -- list (list_set_tier, list_unset_tier, list_dismiss, list_unlisted), each refusing a non-admin; the dismissals' table is
  -- granted to nobody.
  'private.list_add(uuid,text,text,text) execute', 'private.list_dismiss(uuid,text,text) execute', 'private.list_edits(uuid) execute',
  'private.list_mark_seen(uuid,text) execute', 'private.list_set_tier(uuid,text,text,text) execute',
  'private.list_strike(uuid,text,text) execute', 'private.list_try(uuid,text,text[]) execute', 'private.list_unlisted(uuid,text) execute',
  'private.list_unset_tier(uuid,text,text) execute', 'private.list_unstrike(uuid,text,text) execute',
  -- Live rooms (M33 33b): a room's host is the one thing about it that changes, a player's row changes in the columns a
  -- player or host sets, and no row is deleted by a grant: a quiet room goes through one function (the purge), and the
  -- nudge is the one way to send to a room's topic.
  -- Its match (33c): the state moves on and a match ends; the log of moves is only written, the categories only read.
  -- What an admin changes in the live games goes through guarded functions, and so does counting what players wrote (33d).
  'private.live_category select',
  'private.live_category_add(uuid,text,text) execute', 'private.live_category_edit(uuid,bigint,text) execute',
  'private.live_category_remove(uuid,bigint) execute',
  'private.live_chat insert', 'private.live_chat select',
  'private.live_content(uuid) execute',
  -- An invite is sent, sent again by another, and used or ignored; a match's result is only added (33f).
  'private.live_invite delete', 'private.live_invite insert', 'private.live_invite select',
  'private.live_invite.at update', 'private.live_invite.sent_by update',
  'private.live_match insert', 'private.live_match select', 'private.live_match.deadline update',
  'private.live_match.ended_at update', 'private.live_match.state update',
  'private.live_move insert',
  'private.live_player insert', 'private.live_player select',
  'private.live_player.art update', 'private.live_player.colour update', 'private.live_player.drawing update',
  'private.live_player.gone update', 'private.live_player.joined_at update', 'private.live_player.name update',
  'private.live_player.seen_at update', 'private.live_player.user_id update',
  'private.live_result insert', 'private.live_result select',
  'private.live_room insert', 'private.live_room select', 'private.live_room.host_id update',
  'private.live_room.settings update',
  'private.live_suggestion_dismiss(uuid,text) execute',
  'private.loaded_lists() execute',
  'private.missed_answer select',
  -- The reset countdown (M04 13c-4), and a live room's nudge (above).
  'private.next_reset() execute', 'private.nudge_live_room(bigint) execute',
  'private.planted_clipping select', 'private.planted_clipping_remove(uuid,integer) execute',
  'private.planted_clipping_save(uuid,integer,text,text) execute',
  -- A group is created, read and deleted; its creator renames it and resets its link (M10 10b, G10).
  'private.player_group delete', 'private.player_group insert', 'private.player_group select',
  'private.player_group.invite_code update', 'private.player_group.name update',
  -- The points ledger (M09 9a, D7): append-only, written by settling and read by the leaderboard.
  'private.points_ledger insert', 'private.points_ledger select',
  'private.profile select',
  -- The display name (M07 7a), the username (M12 12b, A2: once every 30 days, a trigger's rule), the setting
  -- (M14 14a-3b), the theme (14b-1), the frame worn (M34 34d) and the bio (M38) are the columns a player changes; a profile is created naming only its user ID
  -- and username (M12 12c, A10).
  'private.profile.bio update', 'private.profile.display_name update', 'private.profile.frame update',
  'private.profile.skip_game_screen update', 'private.profile.theme update', 'private.profile.user_id insert',
  'private.profile.username insert',
  'private.profile.username update',
  -- Reports of a profile (M39): a player reports, the routes read; only the guarded function above deletes them or records a decision.
  'private.profile_decision select',
  'private.profile_report insert', 'private.profile_report select',
  'private.purge_guest_days() execute', 'private.purge_live_rooms() execute',
  'private.puzzle select',
  -- The status view and the answer trigger compute each question's deadline as plor_app (M04 13c-2), from when it
  -- was opened with Next (13c-4).
  'private.question_deadline(timestamp with time zone) execute',
  'private.question_open insert', 'private.question_open select',
  'private.question_started_at(uuid,text,date,integer) execute',
  -- Reactions (M08 8b, D8): read, react, and remove or replace your own (no update: a replace is a delete and an
  -- insert; the route scopes both to the signed-in player).
  'private.reaction delete', 'private.reaction insert', 'private.reaction select',
  -- Logging a miss on a day on a clock: it stores the text and decides nothing (M23 23f-3b).
  'private.record_miss(uuid,text,date,integer,text,text) execute',
  -- A day's answers are resolved against the base through one guarded read-only function (M13 13a-2).
  'private.resolve_answer(text,date,integer,text[]) execute',
  -- Game 2's words go through the judge alone, and a finished run's examples through round_examples; the status view
  -- reads round_word as plor_app (M16 16d).
  'private.round_examples(uuid,date) execute',
  'private.round_open_rule(integer,integer,integer,boolean,timestamp with time zone) execute',
  'private.round_word select',
  'private.run insert', 'private.run select',
  'private.run_status select',
  'private.substring_set select',
  'private.take_auth_attempt(text,text,integer,interval) execute',
  'private.thing_names(uuid[]) execute',
  'private.today() execute',
  -- Lifting one block, the named pair's (M17 17a, D4).
  'private.unblock(uuid,uuid) execute'], 'plor_app holds exactly the grants the routes need');

select * from finish();
rollback;
