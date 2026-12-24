-- A comment is the day's, not a game's (docs/milestones/M29-declutter.md): a player who has finished any game today may
-- react to any comment they can see. A reaction row carries its comment's game, and had to match a run of the reactor's
-- in that same game; now it belongs to the reactor's account, as a run or a block does, so deleting an account still
-- deletes its reactions (they went with the account's runs before). Who may react is checked by the app, as before
-- (src/reactions/reactions.ts). No grant, policy or function changes, and the live site works the same before and after.
alter table private.reaction drop constraint reaction_user_id_game_id_puzzle_date_fkey;

alter table private.reaction add constraint reaction_user_id_fkey foreign key (user_id) references auth.users (id) on delete cascade;
