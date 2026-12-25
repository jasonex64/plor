# M39 — Report a profile

**Status:** done, 2026-12-25, in one PR (#383), with one migration and a security change. Merged on the human's "Merge when green".

## Goal
A player can report another player's profile, and an admin can act on it.

## Who uses it / what breaks without it
- Used by: every signed-in player, on anyone's profile; the admin, on the Reports page.
- Breaks without it: a rude display name or bio stays up for everyone. Blocking hides it from one player, and no admin hears of it.

## Source
No outside source covers it. It follows the repo's own reports of comments (M08 8c, D5; M12 12d; M14 14b-2b-2b). `docs/DECISIONS.md`: Security, Row-level security in `private`.

## Answers
1. The human, 2026-12-25: "also just add a way to report profile not just bio". Read as one report for the whole profile, the bio included.

*Claude's choices, for the human to change:*

2. Where: a "Report profile" button at the end of the "You and this player" card, on every profile but your own, one you've blocked included. It asks before it sends.
3. No reason is asked for: a profile holds three things its player wrote, so the admin sees what is wrong.
4. What the admin can do: Keep profile, or Clear, which removes the display name and the bio together. Nobody is told.
5. The username can't be cleared: it is the account's name, and changing it is a design of its own. See "Out of scope".
6. A decision answers every waiting report. The same player can report the profile again afterwards, because a profile can change, where a comment can't.
7. Reporting hides nothing from the reporter; Block does that.

## Acceptance criteria
- [x] A player reports a profile once; it says so until an admin decides; their own profile has no button. `route.db.test.ts` in `src/app/api/admin/reports/profile/`, `e2e/report-profile.e2e.ts`.
- [x] A player who has blocked the reporter answers the same 404 as a name nobody has. The same db test.
- [x] A report counts against the 60 lookups an hour, as a friend request does, since it tells whether a username exists. `src/app/api/players/[username]/route.db.test.ts`.
- [x] An admin sees each reported profile once with its count, keeps or clears it, and the decision is logged with what it said. The same two tests; `supabase/tests/profile_reports.test.sql`.
- [x] Anyone else gets 401 or 403 and changes nothing. The db test, `src/app/api/admin/reports/route.test.ts`, `src/app/api/guest-cookie.test.ts`.
- [x] `plor_app` gains exactly the grants below. `supabase/tests/plor_app_role.test.sql`.
- [x] Deleting an account removes its reports and decisions. `supabase/tests/account_deletion.test.sql`.
- [x] The privacy page says what is kept.

## Out of scope
- Acting on a rude username (ROADMAP, "For M39"); reporting someone in a live room; telling a player their profile was cleared; stopping them from writing the same again.

## Numbers
None.

## Security change
`20261225190000_profile_reports.sql` removes nothing. It adds:
- `private.profile_report`, a row per waiting report. `plor_app` may read and insert.
- `private.profile_decision`, a row per decision with the display name and bio it was about. `plor_app` may only read.
- `private.decide_reported_profile(admin, player, clear)`, with its owner's rights and an empty `search_path`: checks the admin, deletes the reports, clears if asked and records it. `plor_app` may execute it.

Both tables have RLS on, one `plor_app` policy per command, and nothing for the Data API roles.

## Plan
1. The migration, its grants and rules → verify: `npm run test:sql`.
2. The routes → verify: the db tests of `src/app/api/admin/reports`, `players` and `friends/block`; `npm test`.
3. The button and the Reports page → verify: `playwright test report-profile admin-area bio player-screens live-board`, and looking at both at phone and desktop size.

## Removes
The ROADMAP item "A bio can't be reported", which this closes. No code: nothing it replaces.

---

## Source diff
| Source says | We built | Why different |
|---|---|---|
| A comment's reports stay after an admin keeps it (M14 14b-2b-2b) | A profile's reports go with the decision | Answer 6 |
| A reported comment is hidden from its reporter (M08 D5) | A reported profile isn't | Answer 7 |

## Evidence
Cloud container, local stack, 2026-12-25:
- `npm test`: 4056 passed. `npm run test:sql`: 53 files, 1012 tests, PASS. `npm run lint`, `tsc --noEmit`, `npm run migrations -- check`: clean.
- The db tests of step 2 and `requests.plor-app`: 11 files, 97 passed.
- `playwright test`: `report-profile`, `admin-area`, `bio`, `player-screens`, `live-board`, `calm`, `screen-readers` and `profile`, phone and desktop where tagged: all pass. `profile.e2e.ts` listed every button of the "You and this player" card, so it now names the three answers.
- Both screens were looked at on a phone and a desktop.

## Review
The `reviewer` agent, 2026-12-25, on the diff.
- Blocking: the report route told whether a username exists with no limit, and could flood the admin's list; each report now counts against the lookups (the test for 429 is above).
- Fixed though not blocking: the code is run as `plor_app`, with a decision racing a report (`src/friends/requests.plor-app.db.test.ts`).
- Deferred to ROADMAP "For M39": a decision applies to the text at the click, not the text on the admin's page.
