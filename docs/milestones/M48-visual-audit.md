# M48 — A visual audit, and what it found put right

**Status:** done (#430; the human, 2026-12-26: "looks good u can merge whenever ready")

## Goal
Every page of the site looks finished: calmer, aligned, one line where there should be one line, and with a motion on everything that opens and closes.

## The human's words (2026-12-26)
"I want you to use GPT's powerful model to do a website audit on all the pages. We want it to look less vibe coded and more polished." The rest of the message, numbered here so the code can cite it, with how Claude read it. The readings are Claude's, not yet confirmed by the human.

| # | Their words | Read as |
|---|---|---|
| 1 | "I want some animations on opening and closing tabs, and they should all be more than 24 FPS" | The five tabs, and everything that opens and closes: closed headings, boxes, settings, drop-downs, ⋯ menus. Measured frames a second, not a feeling |
| 2 | "No text should be wrapping." | Names, labels, chips and headings stay on one line. What is read (paragraphs, comments, clippings) has to wrap |
| 3 | "I want some fewer alignment lines." | Fewer dividers and borders between things |
| 4 | "All buttons should be on one line." | No button's words break |
| 5 | "When you search, I want the roll to unfurl, like instead of just entire row should be a button, and the button unfurls when you click it to search people up." | The search row is one button, and pressed, the field unrolls in its place |
| 6 | "It's gradients, not linear ones." | Where there is a gradient it is soft and round, not a straight band. Two kinds stay straight: stripes drawn with a gradient (wood grain, a scale's ticks) and the shop's frames, which are pictures of their own |
| 7 | "Nothing should scroll sideways." | No page wider than its window, from 320px |
| 8 | "There should be no thin text." | Nothing lighter than 500 |

Halfway through: "I'm out of usage, so pick up the rest of it yourself if that's fine." GPT had read the front page, Today, settings, sign-in, friends, groups, Me, streak, the shop and missions. Claude audited the game screens and the live games with the same brief.

## Who uses it / what breaks without it
- Used by: every player, on every page.
- Breaks without it: panels appear with no motion, dividers crowd the pages, buttons and names break in two on small phones, and Me's chart drew different scores at one height.

## Source
- The human's message above, and their earlier taste kept: M30 ("Filled": fills, not outlines), M20 (one easing, the hover states), M25 (More), M34 (the shop).
- The two GPT reports and Claude's, given to the human; advice, each finding checked against the page before it was built.
- MDN: `@starting-style`, `transition-behavior: allow-discrete`, `Animation.finished`, `overlay`. WAI-ARIA APG, Combobox and Disclosure.

## Acceptance criteria
- [x] From 320 to 1440px no page scrolls sideways and no button, name or heading takes two lines (`e2e/polish.e2e.ts`).
- [x] The search is a row that is one button, unrolls into its field, and rolls back up (`e2e/polish.e2e.ts`).
- [x] What opens and closes moves, at more than 24 frames a second, and does not under reduced motion.
- [x] No text lighter than 500.
- [x] Every test that held the old look holds the new one, and none is skipped.

## Out of scope
- The approved looks of the games, the frames and the characters: polished, not restyled.
- Rules, points, data and permissions. No migration.

## Numbers
| Value | Used for | Origin |
|---|---|---|
| 24 frames a second | The least a motion may run at | The human, 2026-12-26 |
| 500 | The lightest text | Claude's choice for "no thin text": the next weight up from 400 in Baloo 2 |
| 280ms, 220ms, 140ms | Opening; a tab's rise; a menu leaving | Claude's choice beside `--quick` 200ms and `--pop` 300ms (M20) |
| 320 to 1440px | The widths measured | 320px is WCAG 2.2 1.4.10's reflow width; 1440px the widest the tests use |

| Half the graph's width | The most a tie's names may take before it says "Fay +1" | Claude's choice: the lines keep the other half |
| 20px | The room over Speed Dial's wave for the screen's words | Claude's choice: one 12px line and 8px |

## Plan
1. Pictures of every page, by local test players, as the starting point.
2. The human's own list, then the audit's findings that hold up on the real page.
3. Measure widths, weights and frames → a number for each.
4. Bring the tests to the new look; the full browser run green.

## Removes
The rules between bars, rows, stats and settings; the settings sheet's drag handle; chips on facts nobody presses; the leaderboard's second heading and date chip; Find a player's fold, label and own clear button; the Board picker for a player in no group; the 400 weight; the race's `.tools`.

---

## Source diff
| Source says | We built | Why different |
|---|---|---|
| "No text should be wrapping" | Paragraphs, comments, Planted's headline and clippings, player-written answers in Biggest Fan and the Privacy page's licence links wrap | They are read, not pressed, and don't fit a phone on one line |
| The audit: no outline on fields | Kept | M30 settled it: a field is what you type in |
| The audit: the price in the Buy button's row | Kept above it | The human's choice (M34 34l) |
| The audit: take out the leaderboard's More | Kept | M25, answers 3, 7 and 13 |
| The audit: the collection on its own page | Kept on Me | M34 |
| The audit: draw the weekly graph anew | Kept, with shorter labels for players level on points | A rebuild, not polish |
| M16: the calendar's days had no number | Each day says its date | The audit, and a month without dates is hard to read. The setting M16 removed was for numbers on it |
| Settings' "Skip the game screen" does nothing now | Kept | The human kept it (M23, answer 77) |

## Evidence
Run on a Mac against the built site and its own local stack, with made-up players.

| Criterion | Run | Result |
|---|---|---|
| Widths, one line, the search row, less motion | `npm run test:e2e -- --trace off polish` | 4 tests pass at desktop and phone |
| Widths, wider | A one-off measure of every page at 320, 360, 390, 430, 768, 1024, 1280 and 1440px | No sideways scroll; what wraps is in the Source diff's first row |
| No thin text | `npm run test:e2e -- --trace off polish`, every drawn text's weight on every page of the first row | None under 500 |
| Motion | A one-off measure of 19 openings, closings, slides and tab changes with the processor slowed four times | 52 to 60 frames a second; the slowest is settings opening, 52, its longest frame 67ms |
| The rest | `npm run test:e2e -- --trace off` | One whole run, 327 passed; its misses held the old look or caught two slips (Today's Play under an arrow, a label on two lines at 320px), were put right, and pass when run again. CI runs the whole suite on the pull request; its first run there found five more (settings measured while it slid in, a mission's words, one heading on two lines at 320px), all put right |
| Unit, database | `npm test`, `npm run test:db` | 4,045 and 683 pass |

## Review
One review in a fresh context (2026-12-26).
- Blocking, all fixed: DESIGN.md still said a chip wraps; a tie's short label could leave out the player just picked, and had no test; two small fixes made in passing had no test (picking the board already picked emptied it; Try again did nothing on a feed with no more pages); the weight and one-line checks looked at too little; two numbers had no origin.
- Also fixed: the pop-up for a mission says it was a live one.
- Deferred: none.
