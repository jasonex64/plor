# M25 — Less on the page: simple by default, tap for more

**Status:** done: approved 2026-11-28 (the human: "Approve M25"), from the thirteen answers below; a fourteenth was asked for 25c. 25a, Friends today's rows, is built, reviewed and merged (#328, 2026-11-28, merge commit `a6d8bb5`, on nine green checks and the human's "Merge when green"; on plor.app). 25b, the leaderboard's "More", is built, reviewed and merged (#330, 2026-11-28, merge commit `8e4f17b`, on nine green checks and the human's "Merge when green", after main's M23 merge was merged into the branch; on plor.app). 25c, the Friends tab's lists, is built, reviewed and merged (#333, 2026-11-30, merge commit `a7cee78`, on nine green checks and the human's "Merge when green"; on plor.app). 25d, the Groups tab, the milestone's last, is built, reviewed and merged (#337, 2026-11-30, merge commit `00f5bdf`, on nine green checks and the human's "Merge when green"; on plor.app). Slot 3 is freed and the branch deleted.

## Goal
The Friends and Groups tabs show the least a player needs before a tap (a name and points, the boards, two switches), and everything else opens on a tap and is closed again on the next visit.

## Who uses it / what breaks without it
- Used by: every signed-in player who opens the Friends or Groups tab. Inbox #267 (the human, 2026-11-17).
- Breaks without it: the tabs show everything at once. The human: "I think there's a little too much information overload. Like the page shows too much information overload. Like, for example, on the friends tab, like where everyone ended. Some people don't really care about where people ended. They only want to see the points and their status on the leaderboard. So maybe just like ways to toggle or show these things, but not necessarily just have it default on everything."

## The human's answers (2026-11-28, three rounds and one question after approval; the long-term picture is M24's answer 8, 2026-11-25: "Simple by default, tap for more")
| # | Question | Answer (quoted) |
|---|---|---|
| 1 | Which screens become simpler in this milestone? | "Friends and Groups tabs" |
| 2 | Which parts of the Friends tab feel like too much? | all four: "Where everyone ended", "Friends today's details", "Leaderboard switches", "Friend lists and requests" |
| 3 | What happens to an opened detail on the next visit? | "Closed again each visit": nothing is stored |
| 4 | How is a hidden detail opened? | "Tap the row" |
| 5 | What does a Friends today row show before it is tapped? | "Name and points" (or "Not yet") |
| 6 | The name is a link to the profile today: what happens to it? | "Whole row opens details": a "Profile" link sits inside them |
| 7 | Which leaderboard switches show before a tap? | "Game and Period only": Count and View go behind "More" |
| 8 | Where do Find a player, Friend requests and Your friends go? | "Closed cards on the same tab": each a heading with its count; the card with a request waiting opens by itself |
| 9 | Where everyone ended, once M23 switches Offbeat to the clock | "Leave it, M23 retires it": nothing is built for it here |
| 10 | Which parts of the Groups tab are closed until tapped? | "Members", "Group thread", "Rename and 'Started' line"; the name's dropdown and the leaderboard stay open |
| 11 | Do leaderboard rows open on a tap too? | "No, leave them" |
| 12 | What does an opened Friends today row show? | "How the run stands", "Reactions and react", "Profile link", "Their place today" |
| 13 | You open a row, go to Today and come back without reloading: is it still open? (asked after approval, when the plan's step 1 found the page is kept) | "Closed again": leaving the tab closes everything opened |
| 14 | With no friend request at all, does the Friend requests card stay hidden or show as a closed heading with 0? (asked 2026-11-28, before 25c was built) | "Stay hidden (Recommended)": the tab then shows two closed headings |

## Assumptions (Claude's, not asked; say so if one is wrong)
- **Closed means closed on every load of the page**, as the leaderboard's switches already go back to Offbeat and Today on every load (M20 answer 27, M22 answer 3). Switching tabs inside one visit: read first, as planned. The app has `cacheComponents: true` (`next.config.ts:5`), under which Next.js hides the page a player leaves and keeps its state (`node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/cacheComponents.md`, "Navigation with Activity"), so an opened part would still be open on the way back. The hypothesis in the plan was wrong; the human was asked (answer 13) and each part is closed as its page is hidden (`src/app/open.ts`, the guide's own pattern: `02-guides/preserving-ui-state.md`, "Expandable UI").
- **A row with no points yet shows the short word it has now**: "Not yet", or "Started" for a friend who has begun while the player hasn't finished a Fragments day (today's longer "started (you'll see how it's going once you finish)" moves into the opened row).
- **"Their place today" is today's leaderboard's place**: among the player and their friends who have finished that game today, read "2nd of 5", counting as Today's place strip does (M20 answers 91 to 93). It shows once the player and the friend have both finished, as that leaderboard opens (M22), and never earlier. As drafted this line said "wherever the friend's points are shown", which on a clock day is before the player has played; built stricter, see the Source diff.
- **Where everyone ended is only drawn on Offbeat's old seven-question days**: `src/app/board.tsx:162` draws it from `mine`, which `src/friends/board.ts:129` leaves null on a clock day. Read from the code, not checked with the M23 session. This milestone leaves the section as it is (answer 9).
- **The profile's own page is unchanged**, and so is every other place a name is a link (the leaderboards, comments, the feed, a group's members, request rows): only Friends today's rows change (answers 6 and 11).
- **Today's tab and the Me tab are not touched** (answer 1), nor is Today's leaderboard card.

## Source
- `docs/milestones/M07-friends-and-live-board.md`: 7c (the live board, what a friend's row may say before the player has finished), 7d (Where everyone ended).
- `docs/milestones/M12-12d-decided-fixes.md` (no spoilers before the player's own run is over) and `docs/milestones/M23-23d-the-screens.md`, "The live board" (a clock day's points from the start, answer 47).
- `docs/milestones/M20-design-rules-and-clean-up.md`: answers 5 and 9 (the status chip's short words), 27 (the leaderboard's switches), 79 to 82 (a name opens its profile: this milestone changes it on Friends today's rows only), 91 to 93 (the place strip's count).
- `docs/milestones/M17-profiles-and-friend-requests.md`: 17a and 17b (requests, Find a player) and `docs/milestones/M10-groups.md`, G7 (what the group's screen shows).
- `docs/DESIGN.md`: the kit (Board row, rows, cards, the hover rule), "A friend's row", "A name opens its profile", "The leaderboard graph"; each sub-ticket updates what it changes.
- `docs/DECISIONS.md`: Network messages (a changed response shape), Error handling, Tests.
- `docs/SOURCES.md`: Next.js 16.4 (read `node_modules/next/dist/docs/` before changing a page), WCAG 2.2 (2.5.8 target size, 4.1.2 name, role, value: a closed part says it is closed), WAI-ARIA 1.2 (the disclosure pattern's `aria-expanded`, where native `<details>` isn't used), Playwright, Vitest.

## Sub-tickets (one PR each, from `m25-less-on-the-page`, slot 3)
No sub-ticket has a migration or a security change; none needs a database push.
- **25a, Friends today's rows.** A row is the avatar, the name and the points (or the short word); the whole row is one control that opens the rest under it: how the run stands, the place today, the reactions with the react buttons, and a "Profile" link. The server adds each friend's place to the board it already sends, under the points' rule.
- **25b, the leaderboard's switches.** On the Friends and group leaderboards Game and Period stay; Count and View go behind a "More" button on the card, closed on every load.
- **25c, the Friends tab's lists.** Find a player, Friend requests and Your friends are each a heading with its count that opens on a tap; Friend requests is open by itself while a request waits for the player's answer.
- **25d, the Groups tab.** Members (with Share group link and Leave) and the group's thread are each a heading with its count that opens on a tap; the creator's rename form and the "Started" line go behind "Group details".

## Acceptance criteria
- [x] **25a** On a day with a friend's run, the friend's row on Friends today shows the name and the points and nothing else; a tap or Enter on the row opens how the run stands, "nth of m", the reactions and a "Profile" link that goes to `/u/<username>`; after a reload the row is closed. Playwright, `@visual`.
- [x] **25a** A friend's place is not in the board's response before the viewer has finished: db tests through the board's route (which connects as `plor_app`) on a Fragments day, a clock day and an old Offbeat day. (As drafted: "wherever their points are not"; built stricter, see the Source diff.)
- [x] **25a** Each row's control is at least 44px tall and says whether it is open (WCAG 2.5.8, 4.1.2). Playwright measures the height; "says whether it is open" rests on the native `<details>` and is not asserted by a test.
- [x] **25b** The Friends leaderboard shows Game and Period and no Count or View until "More" is pressed; the group leaderboard the same; after a reload they are hidden again. Playwright, `@visual`.
- [x] **25c** With no request at all, the Friends tab shows two closed headings, Find a player and Your friends with its count, and the boards (answer 14; as drafted, "three closed headings"); with only a sent request, Friend requests is there, closed; with one waiting for the player, it is open with its count and the other two closed. Playwright, `@visual`.
- [x] **25d** A group's screen shows the dropdown, the leaderboard and three closed headings (Group details, the thread with its count, Members with its count); each opens on a tap and is closed after a reload. Playwright, `@visual`.
- [x] Every e2e test that reads a part now closed opens it first, and none is skipped or weakened: `npm run test:e2e` green in CI on each PR.
- [x] `docs/DESIGN.md` says what each sub-ticket built, with its file and line.

## Out of scope
- Today's tab, the Me tab, Today's leaderboard card and the feed (answer 1).
- Where everyone ended: left as it is until M23 ends the old days (answer 9).
- Leaderboard rows (answer 11).
- Remembering what a player opened, on the device or the account (answer 3).
- Inbox #311 ("more playful"), which is M20's.

## Numbers
| Value | Used for | Origin (source section / person + date) |
|---|---|---|
| 44px | the smallest height of a row's control, a heading that opens a card, and "More" | DESIGN.md, the kit's controls; WCAG 2.2, 2.5.8 |
| none stored | what is remembered between visits | the human, 2026-11-28, answer 3 |

## Plan
Each sub-ticket starts with its failing Playwright test, then the screen, then `npm run lint`, the type check, the targeted e2e (one e2e run at a time on this PC) and DESIGN.md.
1. 25a: read `src/app/home.tsx` for whether a tab's screen is kept between tab switches → verify: the answer is written into this ticket with its file and line.
2. 25a: the failing e2e test for the closed row → verify: `npm run test:e2e -- live-board -g "opens on a tap"` fails on the row's text.
3. 25a: the failing db test for the place's rule → verify: `npx vitest run src/friends/board` fails on `place`.
4. 25a: the server's place, then the row → verify: both tests pass; `npm run test:e2e -- live-board boards feel` passes.
5. 25b, 25c, 25d: the same order, each from the branch after the last PR is merged → verify: its criterion's test fails first, then passes.
6. Each PR: the `reviewer` agent, the wider e2e files that open the changed tab, the ticket's Status and the ROADMAP row.

Hypothesis for step 1: the Friends tab's screen is drawn again each time the tab is chosen, because its lists load in a `useEffect` with no cache; if `home.tsx` keeps the screen mounted, "closed again each visit" needs a question to the human about tab switches before 25a is built.

## Removes
- 25a: the name's link to the profile on Friends today's rows (the link moves into the opened row), the row's always-shown reactions line and ⋯ with the ⋯'s hide-until-hover there (`board.module.css`'s `.menu` and `.reactions`), and `describe` in `board.tsx`, replaced by `brief` and `stands`: the texts "Question 2 of 3 · 40 points", "on round k of n" and "started (you'll see how it's going once you finish)" on a closed row.
- 25b, 25c, 25d: nothing is deleted; parts that were always shown are shown on a tap.

---
*Fill in the sections below at the end.*

## Source diff
| Source says | We built | Why different |
|---|---|---|
| This ticket as drafted: a friend's place shows wherever their points show (a clock day: from their first answer, before the viewer has played) | 25a: the place is today's leaderboard's, sent only once the viewer has finished, and only for a friend who has finished | One way to rank: `getTodayBoard` already ranks today for the leaderboard and the place strip, and opens only then (M22). A place among runs still going would change under the reader and differ from the leaderboard beside it |
| M20 answers 81 and 82: on the live board's friend rows the name is a link to the profile | 25a: on Friends today the row is the control and a Profile link is inside it; every other place keeps the name link | The human, 2026-11-28, answer 6: "Whole row opens details" |
| M20 answers 5 and 9, M23 answer 47: the chip reads "Question 2 of 3 · 180 points" mid-run | 25a: the chip is the points; the question is in the opened row | The human, answer 5: "Name and points" |
| Inbox #270: a run's ⋯ is hidden until its row is hovered | 25a: in an opened row the ⋯ always shows | The row was opened to reach it; a closed row has no ⋯ at all |
| DECISIONS.md, Network messages: a changed response shape raises the protocol | 25a: `GET /api/board` gains `place` on each friend and the protocol stays | An older page ignores a field it does not read; nothing it reads changed (as M24's row for its added fields) |
| This ticket, 25b: "a 'More' button on the card" | 25b: More is on the card only while the board has another switch (a week's List / Graph, Overall's Count); a game's Today has no More | On a game's Today it would open nothing. A Graph or Average picked behind it stays picked while More is closed |
| This ticket as drafted, 25c: three closed headings with no request waiting | 25c: with no request at all the Friend requests card is not on the page, as before | The human, 2026-11-28, answer 14: "Stay hidden" |
| `friends-list.tsx` before 25c: a refusal or a failed load was said inside the Your friends card | 25c: it is one alert line above the three cards | A closed card would hide it |
| This ticket, 25d: the thread is a closed heading | 25d: the group's thread opens by itself when its load or a change fails | Its alert would be hidden behind the heading (25d's review) |
| This ticket's plan, step 1's hypothesis: a tab's screen is drawn again each time | Disproved: the page is kept hidden with its state (`cacheComponents`) | The human was asked (answer 13) and `src/app/open.ts` closes a part as its page is hidden |

## Evidence
**25a** (slot 3, 2026-11-28; the dev server Playwright starts, slot 3's local stack):
- Plan step 1: `next.config.ts:5` has `cacheComponents: true`; the bundled docs say a left page is hidden with its state. Hypothesis disproved, the human asked (answer 13).
- Failing first, the db test: `npx vitest run src/app/api/board/clock.db.test.ts`: `2 failed | 1 passed` (no `place` on a friend).
- Failing first, the e2e test, against the old row with the server's change in: `npm run test:e2e -- clock --project=chromium -g "opens on a tap"`: `expect(row.getByRole("link")).toHaveCount(0)`, received 1 (the name was a link).
- Then: the same command, `1 passed`; and at both sizes inside the run below. The test: closed, the row reads "name: 35 points" with no link and no button, its summary 44px or more and under 70px, no sideways scroll; a tap shows "Finished" and Profile (`/u/<name>`) and no place before the watcher has played; Enter closes and opens it; closed after a reload; once the watcher has finished, "1st of 2" and the ⋯ to react; closed after going to Today and back by the tab links; Profile opens the friend's page.
- `npx vitest run src/app/api/board src/friends --no-file-parallelism`: `Test Files 8 passed`, `Tests 48 passed`: no place before the viewer has finished on a clock day, a Fragments day and an old Offbeat day; none for a friend still playing; on a clock day 35 points is "1 of 2" and 10 points "2 of 2" from either side; on a Fragments day two tied players are 1 and 2 of 2.
- `npm test`: `Test Files 81 passed`, `Tests 1007 passed`. `npx tsc --noEmit -p .` and `npm run lint`: clean.
- The e2e files that open the board, `npm run test:e2e -- live-board clock reactions-menu profile player-screens today.e2e boards friend-requests me.e2e account look.e2e feel calm shell`: `101 passed`, `3 failed (23.7m)`: `clock.e2e.ts:158` (a guest's run: "Name an animal" not found after Start), `friend-requests.e2e.ts:150` at desktop size (the starred friend's order on Friends today) and `me.e2e.ts:62` (30 s). Run again alone, `3 passed (35.7s)`. The guest test failed the same way in one earlier long run and passed alone then too; it opens no board. Taken as this PC's long-run flakiness, *unverified*; CI's run on the PR decides.
- Found by those runs and fixed before the review: the chip wrapped to two lines on a 320px row (its column was the stretching one; `boards.e2e.ts`, "a long name is cut…", 141px against 65px), and the ⋯'s picker opened past the card's left edge, under the side bar, when the ⋯ sat at the opened row's left (`live-board.e2e.ts`'s reaction picks could not be clicked). The ⋯ is at the opened row's right edge.
- Eleven older tests read the old row (the long chip texts, the name link, the ⋯ on a closed row); each now reads the closed row and opens it for the rest. None skipped. The checks that the ⋯ hides until hover and sits between the name and the chip on a phone are gone with that layout, replaced by: no ⋯ on a closed row, the ⋯ showing in an opened one, inside the row at 390px with no sideways scroll.
- Not looked at by eye by the agent: the row was measured by the tests. CI's `e2e-videos` show it.
- `verify-offbeat-run`, `verify-fragments-run`: not rerun; 25a reads runs and changes nothing about how one starts, is judged or ends.

**25a, after the merge:** #328's e2e run is https://github.com/jasonex64/plor/actions/runs/46132480024 (artifact `e2e-videos`), but it holds no clip of the row: the row's test opened its own browser page, and only the `page` fixture is filmed (`playwright.config.ts`). In 25b's PR the test takes the fixture as its watcher, so that PR's run films it.

**25b** (slot 3, 2026-11-28; the built app Playwright starts, slot 3's local stack):
- Failing first: `npm run test:e2e -- overall-board.e2e.ts --project=chromium`: `1 failed`, no "More" button on the Friends leaderboard after Last week was picked.
- Then `npm run test:e2e -- overall-board.e2e.ts leaderboard-graph.e2e.ts boards.e2e.ts`: `18 passed (1.5m)`, the overall test at both sizes. It checks, on the Friends board and a group's: two switches and no More on a game's Today; on Last week More is there, closed (`aria-expanded="false"`), 44px or more, still two switches; a tap shows View with List picked and no sideways scroll; closed again after a reload; on Overall, Count is behind More; and, on Friends, More is closed after going to Today and back by the tab links, with Last week still picked.
- `npm run test:e2e -- clock.e2e.ts -g "opens on a tap"`: `2 passed`, the row's test with the filmed page.
- `npm test`, `npx tsc --noEmit -p .`, `npm run lint`: clean.
- Not looked at by eye by the agent; CI's `e2e-videos` show it.

**25a and 25b, after #330's merge:** #330's e2e run, https://github.com/jasonex64/plor/actions/runs/46204547675 (artifact `e2e-videos`), holds the clips of "a friend's row is a name and points, and opens on a tap to the rest" and of the overall board's test, which shows More; the agent sent the four (phone and desktop) to the human in the app.

**25c** (slot 3, 2026-11-28; the built app Playwright starts, slot 3's local stack):
- Failing first: `npm run test:e2e -- friend-requests.e2e.ts --project=chromium -g "closed headings"`: `1 failed`, no summary in the Your friends card.
- Then `npm run test:e2e -- friend-requests.e2e.ts`: `7 passed (2.8m)`, the new test at both sizes. It checks: with no request, Find a player and Your friends ("0 friends") closed, each heading line 44px or more, the username field and the empty line not drawn, no Friend requests card, no sideways scroll; a tap opens Find a player, Enter opens and closes Your friends, a reload closes both; the sender of a request sees Friend requests closed with no count and their sent row inside; the one it waits for sees it open with "1 waiting for your answer" and the other two closed; closed by a tap it stays closed, and after Today and back by the tab links it is open again; Accept takes the card away and Your friends counts "1 friend", still closed.
- `npm run test:e2e -- account.e2e.ts buttons.e2e.ts me.e2e.ts profile.e2e.ts shell.e2e.ts headings-invites.e2e.ts jumps-and-finds.e2e.ts look.e2e.ts`: `45 passed`, `1 failed (10.7m)`: `shell.e2e.ts:139` (the sidebar from 768px, 30 s), which opens no list; alone, `1 passed (35.6s)`. Taken as this PC's long-run flakiness, *unverified*.
- After the review: `npm run test:e2e -- calm.e2e.ts -g "44px tall"`: `1 passed`, with the two lists opened on `/friends` so the star and the ⋯ are measured.
- `npm test`: `Test Files 75 passed`, `Tests 878 passed`. `npx tsc --noEmit -p .` and `npm run lint`: clean.
- CI's first e2e run on the PR (https://github.com/jasonex64/plor/actions/runs/46208772157) failed two tests the local runs had not included, both 25c's doing and both fixed: `e2e/kit.e2e.ts` wants every piece in DESIGN.md's Rules table on `/admin/kit`, so the kit page has a "Card that opens" sample; `e2e/feel.e2e.ts:77` waits for the friends list's skeleton, now inside the closed card, so it opens the card first. `npm run test:e2e -- kit.e2e.ts feel.e2e.ts --project=chromium`: `9 passed`. The same run marked `live-board.e2e.ts:29` flaky (a deleted comment still in the feed; passed on its retry), which reads no list.
- Eight older test files read a list's inside; each now opens the card first (`openCard`, `e2e/players.ts`). None skipped or weakened.
- Not looked at by eye by the agent; CI's `e2e-videos` show it.

**25c, after #333's merge:** #333's second e2e run, https://github.com/jasonex64/plor/actions/runs/46210942518 (artifact `e2e-videos`), holds the clips of "the Friends tab's lists are closed headings with their counts…"; the agent sent the two (phone and desktop) to the human in the app.

**25d** (slot 3, 2026-11-30; the built app Playwright starts, slot 3's local stack, its database reset to the branch's migrations that day after Docker was started again):
- Failing first: `npm run test:e2e -- groups.e2e.ts --project=chromium -g "closed headings"`: `1 failed`, no summary in the Group card.
- Then the same at both sizes: `2 passed (22.6s)`. It checks, for a group's creator: the name's dropdown and the leaderboard's Game switch showing; "Group details", "Comments" and "Members" with "1 member" closed, each heading line 44px or more; no Started line, rename box, Share group link, Leave group or thread text drawn; no sideways scroll; a tap opens Group details (the Started line, the rename box holding the name) and the thread (Earlier day), Enter opens Members (the creator's row, Share group link, Leave group); closed after a reload; closed after Today and back by the tab links.
- The whole suite, `npm run test:e2e`: `275 passed`, `2 failed (29.8m)`: `me.e2e.ts:97`, which read a group's member row without opening Members (the review's blocking finding, fixed: it opens the card) and `frame.e2e.ts:42` (7 s, a `toBe`). Both alone afterwards: `2 passed (41.4s)`. The frame test is taken as this PC's long-run flakiness, *unverified*.
- After the review's fixes: `npm run test:e2e -- groups.e2e.ts feed.e2e.ts --project=chromium`: `18 passed`.
- `npm test`: `Test Files 76 passed`, `Tests 880 passed`. `npx tsc --noEmit -p .` and `npm run lint`: clean.
- Seven older test files read a part of a group's screen; each now opens it first (`openCard`). None skipped or weakened.
- `verify-group-membership`: not rerun; 25d moves the Leave, Remove and Delete buttons behind a heading and changes nothing about what they do.
- Not looked at by eye by the agent; CI's `e2e-videos` show it.

**25d, after #337's merge:** #337's e2e run, https://github.com/jasonex64/plor/actions/runs/46593175677 (artifact `e2e-videos`), green on its first try, holds the clips of "a group's details, thread and members are closed headings that open on a tap"; the agent sent the two (phone and desktop) to the human in the app. The e2e check was green on each of the four PRs' merged heads (#328, #330, #333 after one fix, #337).

## Review
- **25a** (the `reviewer` agent, 2026-11-28, read the working tree's diff; ran lint and the type check, no e2e and no db test): one blocking finding, fixed before the PR: no db test covered the place on a Fragments day, whose scores come by another path (`runTotals`). `substrings.db.test.ts` now asserts no place before the viewer has finished, none for a friend still playing, none for a viewer who hasn't finished, and 1 and 2 of 2 for two finished players from either side. Checked with no problem found: the place cannot reach a viewer who hasn't finished on any of the three kinds of day; `onStatus`'s reload; `open.ts` against the guide; no test weakened; no orphaned export or class; DESIGN.md's new line references. One stale comment at the top of `board.tsx` was corrected.
- Deferred to ROADMAP "Next revision" (For M25): the four non-blocking findings.
- **25b** (the `reviewer` agent, 2026-11-28, read the working tree's diff; ran lint and the type check, no e2e): no blocking finding. Checked with no problem found: when More and each switch show; the button's name and state (WCAG 4.1.2); no test weakened, each older test only opens More first; no other test reads Count or View; nothing orphaned; DESIGN.md's line references. Deferred to ROADMAP "Next revision" (For M25): More staying open in state across a game's Today, a picked Graph or Average unseen while More is closed, and `aria-controls` and the arrow's `content` form.
- **25c** (the `reviewer` agent, 2026-11-28, read the working tree's diff; ran lint and the type check, no e2e): one blocking finding, fixed before the PR: `e2e/calm.e2e.ts`, "every control is 44px tall", waits on `/friends` for a friend's ⋯, now inside the closed Your friends card; it opens the two lists first and passes. Checked with no problem found: `useOpen`'s older users, `Fold`'s toggle guard, no test weakened, nothing orphaned, nothing a player must see hidden behind a tap. Deferred to ROADMAP "Next revision" (For M25): the heading inside the summary for screen readers, the summary's name read with no pause before its count, two toggles before a redraw, and the arrow's `content` form.
- **25d** (the `reviewer` agent, 2026-11-30, read the working tree's diff; ran lint and the type check, no e2e): one blocking finding, fixed before the PR: `e2e/me.e2e.ts`, the group's member row read with Members closed; it opens the card. One non-blocking finding fixed with it, as it was one line: a failed load of a group's thread was hidden behind its closed heading, so the card opens by itself on an error. Checked with no problem found: the thread's body moved whole; focus after a deleted comment (the heading line is always drawn); the draft, Undo and pending posts kept while the card is closed; no test weakened; nothing orphaned. Deferred to ROADMAP "Next revision" (For M25): the look audit's group picture now shows the three parts closed.
