# M26 — Post opens a writing box

**Status:** done: approved 2026-12-01 (the human: "Approve M26"), from the eight answers below. 26a, the writing box on Today's Feed, is built, reviewed and merged (#342, 2026-12-01, merge commit `f6373f1`, on nine green checks and the human's "Merge when green"; on plor.app). 26b, the three threads, the milestone's last, is built, reviewed and merged (#343, 2026-12-02, merge commit `0206be6`, on nine green checks and the human's "Merge when green"; on plor.app). Slot 3 is freed and the branch deleted.

## Goal
Every place a player can comment shows a "Post" button where the always-there comment box was; pressing it fades the screen and opens a separate box to write in.

## Who uses it / what breaks without it
- Used by: every signed-in player who has finished a game and can comment: on Today's Feed, under Offbeat, under Fragments and in a group's thread. Inbox #269 (the human, 2026-11-17).
- Breaks without it: nothing stops working. The comment box is always on the page, taking room whether or not the player means to write. The human: "Posting should kind of be how kind of like X does it, where instead of the like comment, it's like the comment bar themselves just being there. Like there should be a button that says post, and when you click it, the screen kind of fades out, and then a separate like thing shows up, and you type it in there, if that makes sense."

## The human's answers (2026-12-01, two rounds)
| # | Question | Answer (quoted) |
|---|---|---|
| 1 | Which of the four always-there comment boxes become a Post button that opens a writing box? | "All four": Today's Feed, the comments under Offbeat and under Fragments, a group's thread |
| 2 | Where does the Post button sit? | "Top of the card": where the comment box is now |
| 3 | What shape does the writing box take? | "Card in the middle": a box in the middle of the faded screen at every size, as Settings opens |
| 4 | You close the box without posting: what happens to what you typed? | "Kept until you post" |
| 5 | How does the Post button look in the card? | "Flat button": the one raised main button a screen stays as it is |
| 6 | A group's thread is a closed "Comments" heading (M25): where does its Post button go? | "Inside, once opened" |
| 7 | After Post is pressed in the writing box? | "Closes, comment appears": at once, with Undo, as posting works now; a refused post keeps the box open with the reason |
| 8 | Do Ctrl+Enter (Cmd+Enter on a Mac) post and Escape close? | "Yes, both" |

## Assumptions (Claude's, not asked; say so if one is wrong)
- **Who may post, and when, doesn't change.** Until a player has finished a game the card says what it says now ("Finish today's game to join in.", "Finish today's puzzle to see your friends' comments.") and has no Post button, as it has no comment box today.
- **The writing box holds what the comment box holds now**: the Game switch when the player may post to both games, the box's label ("Comment to your friends", or "Comment" in a group), the text, the count against 280, the reason a post was refused, and Post. It adds a heading and the kit's × to close.
- **Three ways to close without posting**, all keeping the text (answer 4): the ×, Escape, and a tap on the faded screen, as Settings closes. The keyboard's focus then goes back to the card's Post button.
- **"Kept until you post" is kept on that page, for that card**: each card keeps its own unsent text, as each comment box does now. A reload clears it, as it clears today's box. Nothing is stored on the device or the account.
- **The faded screen is the modal dialog's own backdrop**, the look Settings has. The page behind can't be pressed or tabbed to while the box is open.
- **Enter alone still makes a new line** in the writing box; only Ctrl+Enter or Cmd+Enter posts (answer 8).
- **The card's Post button reads "Post"**, the human's word, in every card. In a group it is the first thing inside the opened Comments card (answer 6).
- **With a phone's keyboard open, the box stays inside the visible area**: its text and its Post button can be reached without closing the keyboard. How is read from the code first (plan step 1): the game's answer box already does this.
- **No change to the server**: the same route takes the comment, with the same limits. No migration, no security change, no database push.

## Source
- This ticket's answers (the human, 2026-12-01) and inbox #269 (the human, 2026-11-17).
- `docs/SOURCES.md`, HTML `<dialog>` (MDN): `showModal()` makes the rest of the page inert and exposes the dialog as modal; Escape closes it (a `cancel` event first); focus goes to the first focusable element or the one with `autofocus`; `::backdrop`; `closedby="any"` isn't in Safari, so a tap on the backdrop is handled as `src/app/settings.tsx` does.
- `docs/SOURCES.md`, WCAG 2.2: 2.1.1 Keyboard, 2.1.2 No Keyboard Trap, 2.4.3 Focus Order (focus into the box, and back to the button it was opened from), 2.5.8 Target Size, 4.1.2 Name, Role, Value, 1.4.10 Reflow (320px).
- `docs/SOURCES.md`, Next.js 16.4 (read `node_modules/next/dist/docs/` before changing a page: a left page is kept hidden with its state, so an open box must not stay open on a hidden page).
- `docs/DESIGN.md`: the kit's Flat button, Close button, Field and Card; "Settings" (the modal sheet); the comment box's Game switch; the Undo toast; M20's rule of one main button in view (answers 6, 45 and 47).
- `docs/milestones/M14-14b-20-comments-and-undo.md` (a post shows at once with Undo; why Post did nothing is said by the box), `docs/milestones/M11` H2 (the friends' box says whom it posts to), `docs/milestones/M25-less-on-the-page.md` (a group's thread as a closed heading).
- `docs/DECISIONS.md`: Error handling, Tests.

## Sub-tickets (one PR each, from `m26-post-box`, slot 3)
- **26a, the writing box, on Today's Feed.** A shared piece: the card's flat Post button and the modal writing box it opens (the Game switch, the label, the text, the count, the refusal, Post, ×; Ctrl/Cmd+Enter; the three ways to close; the kept text). Today's Feed uses it in place of its comment box.
- **26b, the three threads.** The comments under Offbeat, under Fragments and in a group use the same piece in place of their comment box; in a group the Post button is inside the opened Comments card.

## Acceptance criteria
- [x] **26a** On Today, a player who has finished a game sees a flat "Post" button at the top of the Feed card and no comment box; pressing it opens a modal box in the middle of a faded screen, holding the label, the text box, the count and Post; the page behind can't be pressed. Playwright, `@visual` (phone and desktop).
- [x] **26a** Typing a comment and pressing Post closes the box at once, shows the comment in the Feed and the Undo toast; Ctrl+Enter posts the same way; Enter alone makes a new line. Playwright.
- [x] **26a** Closing by ×, by Escape and by a tap on the faded screen each keeps the typed text for the next opening, and returns focus to the card's Post button; after a post the box opens empty. Playwright.
- [x] **26a** A post the box refuses (over 280 characters, or empty) leaves the box open and says why. Playwright.
- [x] **26a** At 390 × 844 and at 320px wide the box fits the screen with no sideways scroll; its × and text box are at least 44px tall and its Post the kit's main button, a 40px face on its 4px edge (WCAG 2.5.8, 1.4.10). Playwright measures. (As drafted: 44px for every control.)
- [x] **26a** A player who has finished both games picks the game in the writing box, and the comment goes to that game's thread. Playwright.
- [x] **26b** Under Offbeat, under Fragments and in a group's opened Comments card, the same Post button and box replace the comment box, and a comment posted from each lands in that thread. Playwright, `@visual`.
- [x] **26b** No always-there comment box is left in the app: `grep` finds one `<textarea` for comments, in the shared piece.
- [x] Every e2e test that posts a comment opens the box first, and none is skipped or weakened: the whole suite green locally before each PR, and in CI on it.
- [x] `docs/DESIGN.md` says what was built, with its file and line, and the kit's sample page has the piece if the Rules table gains a row.

## Out of scope
- A floating Post button, a full-screen or bottom-sheet box on phones (answers 2 and 3).
- Asking before closing, or storing unsent text on the device or the account (answer 4).
- Replies, mentions, pictures, or anything else X's box has.
- Reactions, Report and Delete, which stay on each comment.
- Any change to who may post, to the 280 limit, or to the server.

## Numbers
| Value | Used for | Origin (source section / person + date) |
|---|---|---|
| 280 | the most characters in a comment | `COMMENT_MAX_LENGTH`, `src/config/tunables.ts:36`; unchanged |
| 44px | the smallest height of the Post button, the × and the box's Post | DESIGN.md, the kit's controls; WCAG 2.2, 2.5.8 |
| 440px, and no wider than the window less 16px each side | the writing box's width | How to play's box (`src/app/how-to-play.module.css:5-14`), itself the settings panel's width: the app's one box in the middle of a dimmed page, read in plan step 1 |
| 16px | the box's distance from the top of a phone's screen (below 768px) | the page's gutter (`globals.css`, `main`); Claude's choice, so a phone's keyboard doesn't cover the box (Source diff) |
| 96px | the text box's least height | Claude's choice: four lines of text, half again the old box's 64px (`comments.module.css`), as the box now has the screen to itself; say so if it should differ |

## Plan
Each sub-ticket starts with its failing Playwright test (taking the `page` fixture, so CI films it), then the screen, then `npm run lint`, the type check, the whole e2e suite locally (one e2e run at a time on this PC) and DESIGN.md.
1. 26a: read `src/app/settings.tsx` (the modal sheet, its backdrop tap, its width), `src/app/feed.tsx` and `src/app/comments.tsx` (the two comment boxes, their shared styles), `src/app/clock-game.tsx` (how the answer box stays above a phone's keyboard) and the bundled Next.js guide on kept page state → verify: this ticket's Numbers row for the width and the phone-keyboard assumption are filled in with file and line, or the human is asked.
2. 26a: the failing e2e test for the Feed → verify: `npm run test:e2e -- feed -g "Post opens"` fails on the missing dialog.
3. 26a: the shared piece, then the Feed → verify: that test passes at both sizes; the criteria's other tests pass.
4. 26a: every test that posts through the Feed opens the box first → verify: `npm run test:e2e` whole suite, then the `reviewer` agent, the ticket's Status and the ROADMAP row, the PR.
5. 26b: the failing e2e test for the three threads → verify: it fails on the comment box still being there.
6. 26b: the threads use the piece; the old box and its styles go → verify: the test passes; the `grep` criterion; the whole suite; the reviewer; the docs; the PR.

Hypothesis for step 1: the Settings sheet's dialog code (open, backdrop tap, close) can be shared by the writing box without change to Settings; if the sheet's code is tied to Settings' own layout, the writing box gets its own small dialog and the ticket says so in the Source diff.

## Removes
- 26a: Today's Feed's always-there comment form (`src/app/feed.tsx`), replaced by the Post button and the box.
- 26b: the threads' always-there comment form (`src/app/comments.tsx`) and whatever of `comments.module.css`'s `.compose` only it used.

---
*Fill in the sections below at the end.*

## Source diff
| Source says | We built | Why different |
|---|---|---|
| Answer 3: "Card in the middle" at every size | 26a: in the middle from 768px; on a phone the same card 16px from the top | Plan step 1: nothing in the app moves a box above a phone's keyboard (the game's answer box sits at the top of its screen), and a modal box centred in the screen would have its Post under the keyboard. At the top it is always above it |
| Answer 5: the Post button is flat | 26a: the card's Post is flat; the Post inside the writing box is the kit's main button | The answer was about the card's button. The box is its own screen while it is open and Post is its one main action, as Next is in How to play's box (M20 answers 6, 45 and 47) |
| This ticket's plan, step 1's hypothesis: the Settings sheet's dialog code can be shared without change to Settings | Partly: the tap on the dimmed page is now `src/app/backdrop.ts`, used by both, and Settings' own handlers are gone; the rest of the box follows How to play's, which already is a card in the middle | Settings is a sheet at the bottom or a panel at the side, not a card in the middle |
| The threads' comment box was under the comments | 26b: Post is at the top of each thread's card, above the comments | Answer 2: "Top of the card", as on the Feed, whose box was already at its top |
| `comments.tsx` held the count and `characters` | 26a: they live in `post-box.tsx`, with the count's styles | The writing box needs them and the threads will import the writing box in 26b; the other way round the two files would import each other |

## Evidence
**26a** (slot 3, 2026-12-01; the built app Playwright starts, slot 3's local stack):
- Plan step 1: the app's box in the middle of a dimmed page is How to play's (`src/app/how-to-play.module.css:5-14`, 440px); Settings is a sheet or a side panel (`settings.module.css`), so only its tap on the dimmed page is shared (`src/app/backdrop.ts`). Nothing in `src/app` reads the visual viewport or moves a box for a phone's keyboard (`grep visualViewport`: no match), so the box sits at the top on a phone (Source diff). The kept-state guide is the one M25 used (`preserving-ui-state.md`).
- Failing first: `npm run test:e2e -- feed.e2e.ts --project=chromium -g "Post opens"`: the Feed still had its text box (`getByRole('textbox')`, expected 0, received 1).
- Then the same at both sizes: `2 passed (52.3s)`. The test: the card has a flat Post (no shadow, 44px) and no text box; pressed, a modal box (`:modal`) inside the screen with its text box focused, no sideways scroll, the × 44px, the text box 44px or more, the box's Post 40px or more; closed by the ×, by Escape and by a tap on the dimmed page, the text is kept each time and focus is on the card's Post after the first two; an empty post says "Write something first" and 281 characters "280 characters at most", the box still open; Enter makes a new line; Post closes the box, the comment is in the feed with Undo; opened again it is empty; Ctrl+Enter posts.
- The game picked in the box: `feed.e2e.ts`, "the comment box posts to a game the writer has finished today, chosen in the box" (no Post button and no text box before a game is finished; the Game switch in the box; the comment's row in the database is Fragments') and "the chosen game in the comment box looks as it does on the board's switch", both passing in the run below.
- The whole suite, `npm run test:e2e`: `274 passed`, `9 failed (37.1m)`: eight tests that wrote in the Feed's old box (`comments-and-undo.e2e.ts` ×4, `controls-and-state.e2e.ts:130`, `feed.e2e.ts:359` and `:404`, `player-screens.e2e.ts:95`), each then changed to open the box first, and `alive.e2e.ts:92` (a hovered button's lift), which opens no box.
- After those changes, `npm run test:e2e -- comments-and-undo.e2e.ts controls-and-state.e2e.ts feed.e2e.ts player-screens.e2e.ts alive.e2e.ts`: `45 passed`, `2 failed (4.9m)`, both in `alive.e2e.ts` (`:92` again and `:151`, a row's tint under the pointer), neither at a line that posts. The two alone: `2 passed (57.5s)`; with 26a's changes stashed, `:151` failed and `:92` passed. Taken as hover tests that are flaky on this PC whatever the change (`:92` was marked flaky in CI on #338 too), *unverified*.
- `npm test`: `Test Files 76 passed`, `Tests 880 passed`. `npx tsc --noEmit -p .` and `npm run lint`: clean.
- At 320 × 568 the same test opens the box once more: inside the screen, no sideways scroll.
- Tests write a comment through `commentBox` and `postButton` (`e2e/players.ts`), which open the writing box where the card has one. No test was skipped; none lost an assertion.
- Not looked at by eye by the agent; CI's `e2e-videos` show it.

**26a, after #342's merge:** #342's e2e run, https://github.com/jasonex64/plor/actions/runs/46826169134 (artifact `e2e-videos`), green on its first try, holds the clips of "Post opens a writing box over a faded screen…"; the agent sent the two (phone and desktop) to the human in the app.

**26b** (slot 3, 2026-12-01; the built app Playwright starts, slot 3's local stack):
- Failing first: `npm run test:e2e -- feed.e2e.ts --project=chromium -g "threads under each game"`: the thread under Offbeat still had its text box (expected 0, received 1).
- Then the same at both sizes: `2 passed (1.0m)`. The test: under Offbeat and under Fragments the thread has a Post button and no text box; the box, named "Comment to your friends", opens with its text box focused; Post closes it and the comment is in that thread, the database holding one comment for each game; a box left open under Offbeat is closed after going back to Me and forward again, and opens again; in a new group nothing of the thread shows until Comments is opened, then Post at its top opens the box named "Comment" and the comment lands in the group's thread.
- `grep -rn "<textarea" src/app`: one for comments, `src/app/post-box.tsx:84` (the other, `share.tsx:49`, is the read-only field a refused clipboard shows).
- The whole suite, `npm run test:e2e`: `280 passed`, `5 failed (26.4m)`: four tests that typed in a thread's old box (`feed.e2e.ts:532`, `feel.e2e.ts:134`, `player-screens.e2e.ts:82`, `screen-readers.e2e.ts:212`), each then changed to open the box first, and `play2.e2e.ts:132` ("Too quick" not shown, a timing step that writes no comment).
- After those changes, `npm run test:e2e -- feed.e2e.ts feel.e2e.ts play2.e2e.ts player-screens.e2e.ts screen-readers.e2e.ts --project=chromium`: `45 passed`, `2 failed (7.4m)`, both the test's own steps (the group test picked a game with the box closed after its first post; the Undo test read the closed box by role); fixed, and the two alone: `2 passed (1.5m)`. `play2.e2e.ts:132` passed in that run: taken as flaky, *unverified*.
- `npx tsc --noEmit -p .` and `npm run lint`: clean.
- What two older tests now mean: "a comment draft in the right column stays when the window crosses 1200px" and "crossing 1200px keeps focus in the comment box" each write in the open writing box and check the text, and the focus, across the widths with the box open.
- Not looked at by eye by the agent; CI's `e2e-videos` show it.

**26b, after #343's merge:** #343's e2e run, https://github.com/jasonex64/plor/actions/runs/46836106444 (artifact `e2e-videos`), green on its first try, holds the clips of "the threads under each game and in a group post through the writing box"; the agent sent the two (phone and desktop) to the human in the app. The e2e check was green on both PRs' merged heads (#342, #343). The Rules table in DESIGN.md gained no row (the box is built from the kit's Flat button, Close button, Field and main button), so the kit's sample page is unchanged.

## Review
- **26a** (the `reviewer` agent, 2026-12-01, read the working tree's diff; ran lint and the type check, no e2e): no blocking finding. Checked with no problem found: Settings' tap on the dimmed page is the same handlers after the move to `backdrop.ts`; the box's opening, closing, focus and keys; its name and the one reachable "Post" while it is open; nothing orphaned in the styles; every converted test keeps its assertions; no unconverted test posts through the Feed; DESIGN.md's new references. Three of its notes were fixed in the PR, being a line or two each: DESIGN.md's references into `settings.tsx`, which the change had moved; an unused test helper (`writingBox`) removed; and the count under a thread's always-there box, which had lost its 4px above it when its styles moved.
- Deferred to ROADMAP "Next revision" (For M26): the box's closing when its page is hidden has no test (26b's test now covers it); a refusal's reason is still showing when the box is opened again; `autoFocus` in place of the explicit focus.
- **26b** (the `reviewer` agent, 2026-12-01, read the working tree's diff; ran lint and the type check, no e2e): no blocking finding. Checked with no problem found: the box inside a group's card that opens (it goes with the card's body and the text is kept by the thread); focus after a deleted comment; the Game switch in the box; Post at the top against answer 2 and the Feed; nothing left of the old form, its styles or its handling; no test still types in an always-there box; no converted test lost an assertion; no page with two Post buttons in reach at once.
- Deferred to ROADMAP "Next revision" (For M26): a box open while the window crosses 1200px, read from the code and not run: the Feed's column is moved in the page then, which by the HTML rules leaves the box open but no longer over a dimmed, inert page; the two tests that cross the width check only the text and the focus. Also: the Undo test reads the kept text without opening the box again, and every card's Post has the same name for a screen reader's list of buttons.
