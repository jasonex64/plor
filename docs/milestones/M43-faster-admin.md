# M43 — A faster admin area

**Status:** done 2026-12-25 (#407), with one migration; merged on the human's word ("okay looks good merge when ready").

## Goal
The human approves Offbeat's lists several at a time without reading them, opens a day's list from the day, tries an answer without playing, and finds their way by icons.

## Who uses it / what breaks without it
- Used by: the human, the only admin.
- Breaks without it: 42 lists each need opening, reading and approving one by one; a day says a list isn't looked through and offers no way to it; checking one answer means playing a day.

## Source
- The human, 2026-12-25 (their whole message; the numbers are this ticket's):
  1. "Can I have a checkbox to check multiple at once [...] this is a lot of answers to read. I'm not gonna read all of them, right? So as long as they seem okay, I should be able to just click approve without having to open the list."
  2. "In the puzzles page, [...] it says list not look through. I should be able to access the list through the puzzle page [...] Click a button, look through it from there, or maybe redirect me"
  3. "I should be able to have a way to like mock type something and see if it appears on the list. And I don't mean just like exact match, like in game, because you know we have like an autocorrect function. [...] see if it corrects to an answer or see if it's in there directly."
  4. "And icon should be used in the admin page as well. I feel like the layout is a bit outdated for the admin page."
- 2026-12-24, of the game names: "we need to have iconography for each of the individual daily games and just use that instead"
- SOURCES.md, "The human (project owner)". M23 answers 25, 29 and 30 (what an admin does to a list) stand.

## Readings Claude chose, for the human to correct
No question was asked first: each can be changed after seeing it.
- **Approve** is what "Mark as seen" was, under the word the human used. It means the list was approved, not that it was read. It still doesn't decide what the game may ask: that is any list ("Yes, anywhere", 2026-12-25).
- **The list opens in place** on the Puzzles page, not on another page, since unapproved drafts live on that page alone.
- **"Icon"** covers the admin's tabs, buttons and sidebar link, and the games' own icons where the admin named a missing game.
- **A tried answer is judged from the next midnight**, so today's strikes and adds already count.
- **The action buttons sit side by side.** This replaces "each button [...] should just take up the entire row" (2026-10-26), said of a decisions page that is gone.

## Acceptance criteria
- [x] Several ticked lists are approved with one press, all or none; "Tick all" ticks every waiting one.
- [x] A question on `/admin/puzzles` opens its list; Back, the browser's included, returns to the same day with its drafts as they were.
- [x] A typed text is judged by the game's own rule, and says whether it is on the list, a typo the game fixes and to what, too close to two answers to call, or not on it.
- [x] Only an admin can do either; trying stores nothing.
- [x] The tabs, the sidebar's Admin and every button that changes something have icons (Cancel, Save, Try, Look up and Show more stay words), and a missing game is shown by its icon with its name read out.
- [x] No sideways scroll at 360px and every control is 44px tall.

## Out of scope
- The drop-downs' own look: PR #396.

## Numbers
The typed answer's length is `TYPED_ANSWER_MAX_LENGTH`. The rest are layout sizes Claude chose by looking at both screens, for the human to correct:

| Value | Used for | Origin |
|---|---|---|
| 22px tick box, in a row 44px tall | Ticking a list | Claude, 2026-12-25; 44px is DESIGN.md's press size |
| 40px square, icon 1.3em | The rail's icons, any admin icon | Claude, 2026-12-25 |
| 4 days across, 2 on phones | The Puzzles page's eight days, in full rows | Claude, 2026-12-25 |
| 110px, 240px, 260px | Swap's width; how narrow the words beside a set of buttons get before the buttons drop under them (Puzzles; a tried answer) | Claude, 2026-12-25 |

## Plan
1. `private.list_try` and `judgeTyped` → verify: `supabase/tests/list_review.test.sql`, `src/app/api/admin/lists/route.db.test.ts`.
2. Ticks, Approve, Try an answer and the open list → verify: `e2e/lists.e2e.ts`, `e2e/clock-approval.e2e.ts`.
3. Icons and layout → verify: `e2e/admin-area.e2e.ts`, `calm`, `look`, `shell`, and looking at it on both sizes.

## The database change
Migration `20261226010000_list_try.sql` adds one function, `private.list_try`, which only an admin's request gets an answer from and which only reads. It removes and rewrites nothing, and the old site doesn't call it.

## Removes
The "Add an answer" field (Try an answer adds what it didn't find), the questions' and the lists' overview tables, `mark seen` for one list alone in the API (it takes several), and the admin's stacked full-width buttons.

---

## Source diff
| Source says | We built | Why different |
|---|---|---|
| "click it [...] or maybe redirect me" | It opens in place | A redirect would lose the day's unapproved drafts |
| "see if it corrects to an answer" | Also says when a typo is a letter from two answers | The game refuses those, so the human sees why |

## Evidence
- `npx vitest run src/app/api/admin src/game/matching --no-file-parallelism`: 13 files, 99 passed.
- `npx supabase test db`: 55 files, 1,071 passed.
- `npm test`: 94 files, 4,047 passed. `npx tsc --noEmit` and `npm run lint`: nothing reported.
- `npx playwright test lists admin-area clock-approval`: every test has passed at each size it runs at, no sideways scroll at 360px and 44px controls (`e2e/fits.ts`) on a drafted day, the lists and an open list among them; `calm look draft-week substring-days letter-values-days live-admin shell headings-invites kit admin-base report-profile fragments-test-run`: all pass but the guests' tests in `fragments-look` and `offbeat-look`, whose Cloudflare check the container's network blocks. CI runs those.
- With all 42 lists loaded, looked at on a computer and a phone.

## Review
- Blocking findings (the `reviewer` agent, 2026-12-25) and how each was fixed:
  - Building the drafts again after a list changed could bring back a draft discarded meanwhile, or lose a new one: only that day's answers are put in, where its picks still stand (`withRebuilt`, `src/app/admin/puzzles/drafts.test.ts`).
  - One day that couldn't be built again hid why, and left the others stale: each is on its own, its failure said with its date.
  - Reports, Live games and the Approve buttons had no icons: added.
  - 360px and 44px had no evidence, and three sizes no origin: `e2e/fits.ts`, and Numbers above.
- Fixed too: ticks were lost when a list was opened to check it; a double press of Back could leave the page; a tried answer's result went stale after a strike; Back during an approval left the chip.
- Deferred to ROADMAP "Next revision": the two under "For M43".
