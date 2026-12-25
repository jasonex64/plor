# M40 — Draft days on the site, a week ahead

**Status:** in review (built 2026-12-25; its merge waits on the human's word)

## Goal
An admin drafts, changes and approves every game's days up to a week ahead on `/admin/puzzles`, and a day nobody approved fills itself.

## The human's answers (2026-12-25)
1. **The ask:** "i see that the tilt days are automatically being suggested to draft for the next day (we can extend that to a week, tbh). but what is stopping the other two games from automatically updating in the way that tilt does? and how can we get there so that i can draft days perhaps a week in advance, make changes, and etc. all from the site?"
2. **To "Build week-ahead drafting for all three games, and what about days you miss?":** "Build it, and auto-fill missed days", whose text was "Any day still empty at midnight gets a random draft nobody checked. Needs a database change that lets the site publish without you."
3. **To "Can Offbeat use question lists you haven't looked through yet?":** "Yes, anywhere", whose text was "Drafts and auto-fill both use all 21 now. Their doubtful answers count as right until you strike them." This replaces M23's answer 15 on a list being looked through before it is used.

## Who uses it / what breaks without it
- Used by: the human, who drafts the days; every player, who gets a puzzle each day.
- Breaks without it: on 2026-12-25 plor.app had no puzzle for any of its three games. Offbeat and Fragments days needed a Claude session, a file in the repo and a merge before they could be approved; Tilt offered tomorrow at the earliest.

## Assumptions
- "A week" is today and the seven days after it (Claude's reading).
- "At midnight" is met by the first player to open the game that day, not by a clock: nothing is scheduled, as with settling runs (M09). Until somebody opens it nobody can tell the difference.
- A draft that isn't approved lives on the open page alone and is lost with it; the page says so and the browser asks before leaving. The human was told this with the plan.
- Production has the dictionary and the 21 lists loaded (read on the live database, 2026-12-25). A list whose answers aren't loaded yet is left out of drafts and fills.

## Source
- The human's answers above. The games' own rules are unchanged: M16-16c (Fragments' rounds, bands and the 30-day gap), M23-23e (Offbeat's picks, the longest-unasked first), M28 (Tilt's draw).
- PostgreSQL 17, CREATE FUNCTION, "Writing SECURITY DEFINER Functions Safely" (SOURCES.md), for the two kinds of new function.

## Design
- **The page.** A row of days, today and seven more, each showing the three games' states: Empty, Draft, Approved, Live, or Filled. "Draft the week" drafts every empty one; "Approve the week", "Approve this day" and each game's Approve save them. Offbeat: swap, reword, reorder, re-roll the examples, draft again. Fragments: draw one set or the bonus letter again, with how many words fit. Tilt: draft again. An approved day can be changed until it starts.
- **The page holds the drafts and sends what they use** (`held`), so two drafts in a week don't repeat a list or a set of letters. The server checks everything again at approval.
- **Fragments' draw** reads `private.substring_set`, how many words hold each 2 and 3 letter set, counted when the dictionary is loaded. Counting takes seconds (7.5 s on the live database), too long for a page.
- **A missed day** (`src/game/fill-today.ts`): a read of today's puzzle that finds none draws one and publishes it through `private.fill_puzzle`, then reads again. A day filled this way is marked `filled`, logged as a warning, and shown as "Filled". Its draws are seeded at random, as the repo is public. Offbeat still asks the lists unasked longest, so once every list has been asked its three can be guessed from the days before, as with a draft; which six rare examples it shows can't.

## Security change (approved with answer 2)
`plor_app` could publish only as an admin. It may now also run `private.fill_puzzle`, which publishes for today alone and only for a game that has no puzzle today, so it can't replace or pre-empt a day. `private.fill_words` and `private.fill_lists` hand it what a fill is drawn from, and only while that game's today is empty. `private.loaded_lists` and `private.substring_set` hold no answers.

## Acceptance criteria
- [x] 1. An admin drafts every empty day of all three games from today to a week ahead, changes them and approves them, without a file or a script.
- [x] 2. Drafts of one week don't share an Offbeat list while unused ones remain, nor a Fragments set.
- [x] 3. A game with no puzzle today has one after the first read, one only however many ask at once, and it can be played.
- [x] 4. The site can't publish without an admin for any day but today, nor over a puzzle that is there.
- [x] 5. The old way is gone: no draft files, no draft scripts.

## Out of scope
- More Offbeat lists: with 21 and three a day, a week uses each once and the next week repeats them. (Its own thread.)
- Saving drafts in the database.

## Numbers
| Value | Used for | Origin (source section / person + date) |
|---|---|---|
| 7 | `DRAFT_DAYS_AHEAD` | the human, 2026-12-25: "we can extend that to a week" |
| 2^48 - 1 | `REROLLS`, the range of a filled Offbeat day's random re-roll count | the widest range Node's `crypto.randomInt` takes (https://nodejs.org/api/crypto.html#cryptorandomintmin-max-callback) |

## Plan
1. The migration → verify: `supabase/tests/draft_on_the_site.test.sql` and `plor_app_role.test.sql` pass.
2. Each game's draft, change and approve routes → verify: their db tests.
3. The page → verify: `e2e/draft-week.e2e.ts`, `clock-approval`, `substring-days`, `letter-values-days`, at phone and desktop size.
4. The missed day → verify: `src/game/fill-today.db.test.ts`.
5. The old way out → verify: `npm run content:validate` fails on a draft file; lint and tsc pass.

## Removes
`scripts/draft.ts`, `scripts/substrings.ts`, their tests and `npm run` entries; the 14 files of `content/substrings/`; reading draft files (`src/content/puzzle.ts`, `substrings.ts`); the Tilt draw route; `SUBSTRING_BATCH_DAYS`, `SUBSTRING_SAMPLE_WORDS`; the test run of a drafted Fragments day, as a draft is no longer on the server. The migration removes nothing.

---

## Source diff
| Source says | We built | Why different |
|---|---|---|
| "Any day still empty at midnight" is filled | filled when the first player opens the game | no scheduler to run, watch or fail; a player sees the same |
| M23 answer 15: a list is used once the human has looked through it | any loaded list | the human, answer 3; the page marks a list they haven't looked through |
| M16-16c: a Fragments week is a batch in a PR with its counts | drawn on the page, counts beside each set | the human, answer 1 |

## Evidence
All on the cloud container's local stack, 2026-12-25; the guest runs' bot check is blocked there, so CI is what covers those.
- **1.** `npx playwright test draft-week admin-area` and, with them, `clock-approval substring-days letter-values-days fragments-test-run paused-note`: all passed at desktop and phone size (24 tests). `src/app/api/admin/puzzles/**/route.db.test.ts` pass.
- **2.** `draft/route.db.test.ts` and `src/content/substring-draw.test.ts` pass.
- **3.** `src/game/fill-today.db.test.ts` passes: a filled day of each game, one draw for many readers, and an Offbeat answer judged on a filled day. `e2e/draft-week.e2e.ts` opens on a day that filled itself.
- **4.** `npm run test:sql`: "Files=55, Tests=1064 … Result: PASS", `draft_on_the_site.test.sql` (25) and the role's grant list among them.
- **5.** `npm run content:validate`: "CONTENT OK content: 21 file(s)"; its test refuses a draft file. `npx tsc --noEmit` and `npx eslint src e2e scripts` print nothing.
- **All of it.** `npm test`: 4,021 passed. `npm run test:db`: 610 passed, 25 failed, all 25 guest starts that need Cloudflare's bot check. The browser files that touch today's puzzle or the looks: 73 passed, 6 failed, all six a guest's run, for the same reason.

## Review
The `reviewer` agent (Sonnet, fresh context), 2026-12-25, on `151bacc1`.
- Blocking findings and how each was fixed: a filled Offbeat day was worked out from its date alone, now a random tie order and random examples (`src/game/fill-today.ts`, a test in `clock-day.test.ts` and in `fill-today.db.test.ts`); DECISIONS.md's "A day" still named `npm run draft`, reworded. Two exports and three comments left over from the scripts are gone too.
- Deferred to ROADMAP "Next revision": six items under "For M40".
