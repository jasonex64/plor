# M37 — Invite players to a group directly

**Status:** built, in review. The design's choices are Claude's, made overnight with the human's leave (below), and wait for his look.

## Goal
A member picks a friend, or looks someone up, and invites them to a group with one tap; the player joins or says no.

## Who uses it / what breaks without it
- **Used by:** every player with a group, and every player who is asked into one.
- **Breaks without it:** the only way in is a link that has to be copied and sent outside Plor, even to a friend who is already on it.

## The human's words (2026-12-25)
"I want you to be able to invite people to a group from your friends or from looking them up instead of sending a group invite link, if that makes sense. Like you look someone up, click him, invite to group, boom." And: "for all of these, I give you permission to just do whatever's recommended and I'll review it later. So just chug along, just pick everything that you think is right." Asked whether to merge each piece once its tests pass, "That includes the live database updates": "Yeah, just merge whatever. [...] You can do whatever you want, including merging."

## Answers (each *Claude's overnight decision*, for the human to change)
1. **What a tap does:** it sends an invite, and the player taps Join or Decline. Not taken: putting them in the group at once. A group shows its members your points and comments and counts toward the 10 you can be in, so going in stays the player's own choice.
2. **Where you invite from:** two places. A group's page has a closed heading "Invite players", with your friends who aren't in it and a box for anyone's exact username. A player's profile, which Find a player and every name open, has "Invite to a group" with your groups. Not taken: an entry in the ⋯ of a friend's row, as the name beside it opens the profile.
3. **Who may invite:** any member, as any member may share the link (M10 G1). Not taken: the creator only.
4. **Who may be invited:** anyone you can look up, friend or not. Not taken: friends only.
5. **Where the invited player sees it:** a card at the top of the Groups tab, and "(1)" on the tab, as the Friends tab counts friend requests. Not taken: an email or a pop-up.
6. **The link:** it stays, for people with no account yet, under "Not on Plor yet?" in the same card, no longer the main button. Not taken: removing it, which would leave no way to bring in a new player.
7. **A second thought:** the row you invited from says "Invited" with Cancel. A declined invite just goes back to "Invite"; you aren't told, as with a friend request (M17 answer 17).
8. **Blocks:** as with friend requests (M17 answers 13, 28 and 29). Someone who blocked you never sees your invite and you aren't told; someone you blocked can't be invited until you unblock them.

## Source
- `docs/milestones/M10-groups.md` (G1 to G11), `docs/milestones/M17-profiles-and-friend-requests.md` (answers 13 to 15, 17, 28, 29; E2, the lookup limit).
- `docs/DECISIONS.md`: Row-level security in `private`; Database migrations; Error handling.
- `docs/SOURCES.md`: PostgreSQL 17 (13.3.2 Row-Level Locks; 7.8.4 Data-Modifying Statements in WITH); OWASP WSTG-IDNT-04 (a username's existence).

## Design
- `private.group_invite (group_id, inviter, invitee, created_at)`, one row per invite waiting. Joining, declining and cancelling delete it.
- It references the inviter's membership and goes with it, so a member who left or was removed invites nobody. It goes with a deleted group and with either account.
- A trigger on joining, by an invite or by the link, deletes every invite of that player to that group. It runs on leaving and removal too, so an invite that crossed with the join can't let a removed player back in.
- A block takes back the blocker's own invites to that player; the other way round they stay, unseen, and an unblock deletes them. So `private.block_ends_friendship` and `private.unblock` each gain one delete.
- Joining locks the group first, as leaving does, then takes the invite and joins in one statement. The member and group caps and the creator rules are the existing trigger's, unchanged.
- An invite to someone who isn't a friend counts as one of the 60 lookups an hour, as opening their profile does.
- `POST /api/groups/invites`, `/cancel`, `/accept`, `/decline`, `GET /api/groups/invites`. `GET /api/groups/detail` gains `invited`, `GET /api/friends/requests/count` gains `groupInvites`, `GET /api/players/<username>` gains `groups` (the viewer's own). `POST /api/groups/invite`, which resets the link, is unchanged.
- **Security change:** the new table, row-level security on; `plor_app` may read, add and delete rows, never change one; no other role gets anything. The two functions keep their rights and grants. Made on the human's words above, and in DECISIONS.md's log.

## Acceptance criteria
- [x] A member invites a friend and takes it back, on the group's page. (e2e)
- [x] A member invites a player who isn't a friend, by username and from their profile. (e2e)
- [x] The invited player sees who asked and to what, with the count on the tab, and is in no group until they tap Join. (e2e, db)
- [x] Only a member can invite; a member can't be invited; an invite taken back, or whose sender left, lets nobody in. (db)
- [x] A block hides invites, and the blocked player can't tell. (db)
- [x] A full group refuses the join and keeps the invite. (db)
- [x] A join and its inviter's leaving at the same moment both finish. (db, 20 rounds)
- [x] `plor_app` holds exactly the new grants. (sql)
- [x] The group membership model still holds. (TLC on `GroupMembership.cfg`; Evidence)

## Out of scope
- Live delivery: the count is read on each page, as the Friends tab's is (M17 answer 14).
- Inviting to a live room.

## Numbers
None new: 50 members, 10 groups (M10 G11), 60 lookups an hour (M17 answer 15).

## Plan
1. The migration → verify: `supabase/tests/group_invites.test.sql`, `plor_app_role.test.sql`, `account_deletion.test.sql`.
2. `src/groups/invites.ts` and the routes → verify: `route.db.test.ts`, `invites.plor-app.db.test.ts`.
3. The screens → verify: `e2e/group-invites.e2e.ts` at both sizes; the group, profile and friends files the change touches.
4. The model → verify: `npm run verify -- group-membership`.

## Removes
Nothing in the database. "Share group link" and "Reset link" leave the Members card for "Invite players"; the profile's own copy of the lookup limit's words moves to `lookupErrorText` (`src/app/messages.ts`).

---

## Source diff
| Source says | We built | Why different |
|---|---|---|
| M10: a player joins by the group's link | An invite is a second way in; the link stays | The human's words above |
| M17 answers 13, 28, 29: a block hides requests, an unblock starts clean | The same for invites, except that the blocked player's row stays, unseen, until the unblock | Deleting it at the block would tell them |
| OWASP WSTG-IDNT-04: don't reveal which usernames exist | An invite by username says when nobody has it, and counts toward the 60 lookups an hour | Find a player already does this (M17 answer 15) |

## Evidence
Run in the cloud container on 2026-12-25, on the code after the review's fixes and with `main` up to #377 (bios, the Live tab) merged in, except the model, run just before that merge. CI runs the whole suite.
- `npx supabase test db`: `Files=51, Tests=990`, `Result: PASS`.
- `npx vitest run` on the groups, friends and players folders, database tests included: `Test Files 15 passed (15)`, `Tests 127 passed (127)`.
- `npx vitest run --exclude '**/*.db.test.ts'`: `Tests 4423 passed (4423)`.
- `npx playwright test` on group-invites, groups, shell, friend-requests, headings-invites and profile: `39 passed`, those tagged `@visual` at both sizes.
- `npx tsc --noEmit`, `npx eslint src e2e`: no output.
- The model: `900792 states generated, 97961 distinct states found`, `No error has been found`. TLC v1.7.4 was run directly with the container's own Java, as mise isn't there, so `npm run verify` itself was not run.

## Review
The `reviewer` agent read the diff before the fixes below; it has not read the fixes, which the runs above cover.
- Blocking: HANDOFF.md not updated. Fixed.
- Fixed though not blocking: an invite crossing with a join could outlive it (the trigger now also runs on leaving); inviting from a profile cost two lookups; a failed read of the friends list left the loading shape up for good.
- Deferred: ROADMAP "Next revision", For M37.
