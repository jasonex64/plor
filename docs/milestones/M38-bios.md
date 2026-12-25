# M38 — Bios on profiles

**Status:** built 2026-12-25 in one PR, with one migration and one security change (a column `plor_app` may update). Asked for, with every choice left to Claude and the merge included, by the human's words under "Answers".

## Goal
A player can write a little about themself, and whoever opens their profile reads it.

## Who uses it / what breaks without it
- Used by: every signed-in player, on Me (to write it) and on anyone's profile (to read it).
- Breaks without it: a profile says only a name and numbers, so a stranger deciding on a friend request has nothing to go by.

## Source
No outside source covers a bio. It follows what the repo already does for text a player writes: the display name (M07 7a: a column, the database's check, one route), a comment's length and count (M08 D1; M14 14b-20, answer 9), and the bad-word list on names and categories other players see (M33). `docs/DECISIONS.md`: Player identity, Security.

## Answers
1. The human, 2026-12-25, going to bed: "Profiles, you should be able to have a bio where you write a little bit about yourself. And then for all of these, I give you permission to just do whatever's recommended and I'll review it later. So just chug along, just pick everything that you think is right." Then, asked whether to merge each piece to plor.app once its tests pass, live database updates included: "Yeah, just merge whatever. I'll just come back and I'll review everything in the morning. You can do whatever you want, including merging."

*Claude's overnight decisions, for the human to change (each with what was not taken):*

2. How long: 160 characters, an emoji counting as one. (Not 280, a comment's length: on a phone that is a paragraph above the numbers.)
3. Who reads it: everyone who can open the profile, so any signed-in player who isn't blocked. (Not friends only: strangers are who it helps.) The form says so.
4. Where it is written: on Me, in place, with "Add a bio" or "Edit bio" under the name. (Not in Settings beside the display name: it is written where it shows.)
5. Its form: one line of plain text. Line breaks become spaces, links and markup stay as typed. (Not several lines: a tall bio pushes the profile down.)
6. Bad words: a bio with a word on the bad-word lists is refused, as live room names and categories are. (Not left alone, as comments are: a comment can be reported, a bio can't yet.)
7. Clearing it: save it empty. (No Clear button.)

## Acceptance criteria
- [x] Me writes, changes and clears a bio; a refusal keeps the text; Enter saves; the keyboard's place goes to the box and back to the button. `e2e/bio.e2e.ts`, phone and desktop.
- [x] A stranger and a friend read it on the profile, as plain text, with nothing to edit. `e2e/bio.e2e.ts`; `src/app/api/players/[username]/route.db.test.ts`.
- [x] The database and the app agree on the length, counted in characters. `src/lib/profile.db.test.ts`.
- [x] A listed word, a control character, anything but text, a signed-out player and one with no username are each refused with their own code. `src/lib/profile.test.ts`, `src/app/api/profile/route.test.ts`, `route.db.test.ts`.
- [x] The longest bio with no space in it doesn't push a phone's page sideways. `e2e/bio.e2e.ts`.
- [x] `plor_app` gains `update` on `private.profile.bio` and nothing else. `supabase/tests/plor_app_role.test.sql`.
- [x] The privacy page says a bio is kept and who sees it.

## Out of scope
- Reporting a bio (ROADMAP, "For M38"); a bio on leaderboards, comments or in live rooms; links that open.

## Numbers
| Value | Used for | Origin |
|---|---|---|
| 160 characters | the longest bio (`BIO_MAX_LENGTH`, `profile_bio_format`) | Claude's overnight decision, 2026-12-25 (answer 2) |
| 20 | characters left when the count shows | M14 14b-20, answer 9 (the comment box's count, shared) |

## Security change
`20261225113000_bio.sql` adds `private.profile.bio` with its check, and lets `plor_app` update that one column; the update policy on the table already covers it. The route changes only the signed-in player's row. The bio goes out in `/api/me` and `/api/players/<username>`, whose rules on who may look are unchanged (a player who has blocked the viewer is a 404).

## Plan
1. The migration and its grants → verify: `npm run test:sql`.
2. Reading, saving and returning it → verify: `npm test`, the db tests of `src/lib/profile*`, `src/app/api/profile`, `players` and `me`.
3. The screens → verify: `npm run test:e2e -- bio me.e2e profile player-screens buttons calm`, and looking at Me on a phone, a desktop and in each frame.

## Removes
Nothing: a new column, route and form, with nothing they replace.

---

## Source diff
| Source says | We built | Why different |
|---|---|---|
| The display name is changed in Settings (M07 7a, M14 14a-3b) | The bio is changed on Me | Answer 4 |
| Comments don't pass the bad-word list | A bio does | Answer 6 |

## Evidence
Cloud container, local stack, 2026-12-25:
- `npm test`: 4319 passed. `npm run test:sql`: 963 tests, PASS. The db tests in step 2: 95 passed.
- `playwright test bio me.e2e profile player-screens buttons calm`: 26 passed, phone and desktop (27 with a throwaway file that took the pictures).
- Me was looked at on a phone and a desktop, and on a phone in each of the eight frames. The form is a card outside the header, because a frame's colours aren't meant for a field (white text on a white field in Neon).

## Review
The `reviewer` agent, 2026-12-25, on the diff.
- Blocking: merge conflict markers left in `docs/HANDOFF.md`; removed.
- Fixed though not blocking, as answer 6 promises it: a listed word touching an emoji or joined by punctuation was accepted (`shit😂`); the new cases in `src/lib/profile.test.ts` failed first.
- Deferred to ROADMAP "For M38": the same gap in live rooms' filter, a bio of invisible characters, the count and double spaces.
