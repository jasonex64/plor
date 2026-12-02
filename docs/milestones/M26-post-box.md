# M26 — Post opens a writing box

**Status:** planned: drafted 2026-12-01 from the eight answers below, waiting for the human's approval. Nothing is built.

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
- [ ] **26a** On Today, a player who has finished a game sees a flat "Post" button at the top of the Feed card and no comment box; pressing it opens a modal box in the middle of a faded screen, holding the label, the text box, the count and Post; the page behind can't be pressed. Playwright, `@visual` (phone and desktop).
- [ ] **26a** Typing a comment and pressing Post closes the box at once, shows the comment in the Feed and the Undo toast; Ctrl+Enter posts the same way; Enter alone makes a new line. Playwright.
- [ ] **26a** Closing by ×, by Escape and by a tap on the faded screen each keeps the typed text for the next opening, and returns focus to the card's Post button; after a post the box opens empty. Playwright.
- [ ] **26a** A post the box refuses (over 280 characters, or empty) leaves the box open and says why. Playwright.
- [ ] **26a** At 390 × 844 and at 320px wide the box fits the screen with no sideways scroll, and every control in it is at least 44px tall (WCAG 2.5.8, 1.4.10). Playwright measures.
- [ ] **26a** A player who has finished both games picks the game in the writing box, and the comment goes to that game's thread. Playwright.
- [ ] **26b** Under Offbeat, under Fragments and in a group's opened Comments card, the same Post button and box replace the comment box, and a comment posted from each lands in that thread. Playwright, `@visual`.
- [ ] **26b** No always-there comment box is left in the app: `grep` finds one `<textarea` for comments, in the shared piece.
- [ ] Every e2e test that posts a comment opens the box first, and none is skipped or weakened: the whole suite green locally before each PR, and in CI on it.
- [ ] `docs/DESIGN.md` says what was built, with its file and line, and the kit's sample page has the piece if the Rules table gains a row.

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
| the box's width | the writing box on a wide screen | not given: the kit's or Settings' existing dialog width is read in plan step 1 and used; if neither fits, stop and ask |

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

## Evidence

## Review
- Blocking findings and how each was fixed:
- Deferred to ROADMAP "Next revision":
