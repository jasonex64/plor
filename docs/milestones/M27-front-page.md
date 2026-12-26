# M27 — The front page, redesigned

**Status:** 27a and 27b done (#351). 27c, the signed-out page as a landing page, is done (#400): built after the human's "looks good" to its mock and merged on their "ok go" (2026-12-25). Today (signed in) is unchanged; the same tiles there would be a new sub-ticket, not started.

## Goal
The signed-out front page and signed-in Today get one new look whose first job is a stranger playing in one tap, chosen by the human from three mock directions before any of it is built into the app.

## Who uses it / what breaks without it
- **Used by:** a stranger who lands on plor.app (the signed-out `/`), and every signed-in player on Today.
- **Breaks without it:** "redesign the whole front page i think its too empty and devoid of creativity" (the human, 2026-12-23). Seen on plor.app the same day, signed out, at 390 and 1280px: the word "Plor", one sentence, one Offbeat card saying "There's no puzzle today." with a countdown, two paragraphs of rules and a sign-in button. No logo character, no art, and on a day with no puzzle nothing to do.

## The human's answers (2026-12-23, quoted)
Round one, "1c 2a 3d 4c":
1. Which page is the front page? **c**: both the signed-out page and Today, "designed as one piece".
2. The page's main job? **a**: get a stranger playing in one tap; the games are the hero.
3. What fills the space? **d**: art (the peeking o as a character, the two game looks spilling onto the page) and something to touch (a small playable sample of each game on the page, no account, no daily puzzle needed).
4. How far may it go? **c**: anything, the shell included; three or four directions are mocked first and the human picks.

Round two, "part 2: 1a 2a 3a 4a":
5. How much of Today moves? **a**: nothing moves. Today keeps its layout and wears the new look.
6. What is the sample round? **a**: one fixed sample per game, the same for everyone.
7. How much of a character is the peeking o? **a**: big and present but quiet; he sits on the page.
8. How much moves? **a**: still. Art only, nothing animates.

After the ticket was drafted (2026-12-23), in place of "Approve 27a":
9. "just try a few different styles, but like keep some of the things i liked about the original site like the hover states, and etc. dont make it too convoluted the key is simplistic complexity". So the mocks use the app's own buttons, chips, cards and colours by value, and keep its hover and press rules (the soft fill under the pointer, the main button's lift and drop); answer 8's "nothing animates" is read as: nothing moves by itself.
10. On seeing A, B and C (2026-12-23): "they all look a bit tacky to me, i just meant like the cards could be a bit more well done/the layout always felt a bit empty". So A, B and C are turned down, and answers 3's "art", 4's "anything goes" and 7's large o no longer stand: the page keeps the site's own look. Mock D follows: the app's kit as it is, each game's card holding its pitch, its chips, Play and How to play in one row and its sample; under the games a friends card that shows a board with the sign-in button, and a card with the countdown to the next puzzles; Today's layout kept, with the same card.

Where two answers meet, as Claude reads them (for the human to correct):
- Answers 7 and 8: the o is drawn glancing; his eyes do not move.
- Answers 3 and 8: the sample answers what the player types (a word accepted or refused, a score) with a change of state and no animation.
- Answers 4 and 5: "anything goes" covers the look and the signed-out page's layout; Today's layout stays.

## Source
- The human's answers 1 to 8, above.
- `docs/DESIGN.md`: "Without an account" (signed-out `/` as built), "Today's games", "A game's card", "The logo", and the two game looks.
- `docs/DECISIONS.md`, 2026-11-28, "A game's own screens have their own look": the precedent for a look of its own, and the entry 27b must extend if the pick needs a display font or its own colours.
- `e2e/calm.e2e.ts` (M14 14b-10a): only what can be pressed has a shadow. The mocks keep to it.
- `docs/milestones/M20-20m-game-look-mocks.md`: how a mock round is run (private pages, sources in `docs/research/mocks/`, judged on a phone, nothing in the app).
- SOURCES.md has no entry for any drawing technique a direction uses. The mocks are pictures to choose from, not app code; a technique the pick needs gets its SOURCES entry, by the human's OK, in the ticket that builds it.

## Sub-tickets
- **27a, three mock directions** (this approval).
- **27b, mock D built into the signed-out front page** (below; the human, 2026-12-24: "Yes, you can build it. It looks fine for now.").
- **27c, the signed-out page as a landing page** (below; the human, 2026-12-25, of its mock: "looks good").
- **Later, if the human asks:** the same tiles on Today. Not started.

## 27a, the design proposed by Claude from the answers

**The same in all three mocks:**
- Both pages, signed-out `/` and Today, at 390 × 844 and 1280 × 720, in a light and a dark theme.
- Signed out, top to bottom: the logo with the o large; the two games, each with its main button "Play without an account" in the first screen at 390px; a sample of each game; sign in. The rules paragraphs go; the sample teaches the game.
- The sample: Fragments' is the letters "cks" (the front page's own example today) with a box that accepts a word holding them; Offbeat's is one question with a box that accepts answers from a short fixed list. One fixed sample per game (answer 6), checked in the page with no network. No clock in the sample.
- A day with no puzzle still shows both games and both samples.
- Room for a third game's card: each direction is also drawn once with three games, as a third daily game is being planned.
- Today: its layout as built (the games, the place strip, the feed, the board), wearing the direction's look.
- Still: nothing moves by itself (answer 8); a button or a row under the pointer changes as the app's do (answer 9). One main button in view (DESIGN.md, "Each screen's main action").

**The three directions:**

| | Name | The idea | The o | The games |
|---|---|---|---|---|
| A | The desk | The page is a desk seen from above. The games are things lying on it, drawn in their own looks. | Peeks up over the page's bottom edge, large | Offbeat's sticker album and Fragments' squared notebook, each open at its sample |
| B | The poster | Type and colour. The word "plor" fills the top of the page, flat colour fields behind, the shell's colours pushed harder. | The o in the word, the size of a fist at 390px | Two bold panels in the games' navy and plum, the sample inside each |
| C | The shelf | Each game is a box on a shelf with its own cover art, as board games are. | Sits on the shelf beside the boxes | A box per game; the front box is open and shows its sample |

## Acceptance criteria (27a)
- [x] Three private mock pages exist, A, B and C, their links in Evidence, their sources in `docs/research/mocks/27a/`.
- [x] Each shows signed-out `/` and Today, at 390 and 1280px, light and dark, and the signed-out page once with three games. Check: a screenshot of each, listed in Evidence.
- [x] In each, a word typed into Fragments' sample is accepted when it holds "cks" and refused otherwise, and Offbeat's sample accepts a listed answer and refuses another. Check: a Playwright script types one of each into each mock and exits non-zero on a wrong result.
- [x] No mock moves by itself: no element has an `animation`, and only buttons and rows have a `transition` (the app's hover rule, answer 9). Check: the same script.
- [ ] Nothing is in the app: `git diff --stat main` lists only files under `docs/`.
- [ ] The human has judged them on a phone and picked one, or parts of several, in their own words, quoted here.

## 27b, mock D built into the signed-out front page
**Who uses this:** a stranger who opens plor.app signed out. **What breaks without it:** nothing breaks; the page stays the one the human called "too empty and devoid of creativity", with cards carrying "too much text".

**The human's words it follows (2026-12-24, quoted):** "Yes, you can build it. It looks fine for now."; "the boxes aren't aligned at all and it bothers me"; "yes shorten it that should be fine" (Play, not "Play without an account"); "no need to try it in the card. i think the cards should look more visually appealing there's too much text on it"; "the title should cover the entire top of the tile [...] the color should kind of be the entire tile [...] If you're gonna have the date, it should be somewhere on the screen that shows one time."; "the points should be in the friends leaderboard and the group leaderboard"; "if it's in the same like area of the screen, I want it to be the same size, roughly".

**Source:** `docs/research/mocks/27a/d-tidied.html` as the human last saw it; DESIGN.md, "Without an account" and "Each screen's main action"; M20 answers 45 to 47 (one raised button), 97 (the static line) and 33 (where Sign in goes).

**Assumptions (Claude's, unverified with the human):** only the signed-out page changes; "it looks fine for now" covers the mock's layout, pictures and lines as drawn; the page is built on the kit as merged, and main, with M30's Filled kit and M32's logo, was merged into the branch on 2026-12-24, so the page wears both; a finished tile shows the visitor's own points (their own run, not a friend's).

**What it is:** the static line; the day once, as a chip; a tile per game with a day (the game's colour all over, emblem and name across the top, a picture, one line, Play / Continue / Result and How to play until played); "Better with friends" (a nameless drawing of two friends' rows with game icons, no points, and "Sign in to see how your friends did"); "Next puzzles in" with one countdown. One column on a phone, two from a 640px-wide page, three from 900px with three tiles.

**Plan**
1. The day's read becomes a hook both pages use (`useDays`) → verify: `npx tsc --noEmit -p .` exits 0.
2. Which tiles show, their state and the one in front (`frontTiles`) → verify: `npx vitest run src/app/front-tiles.test.ts` passes.
3. The tiles, drawings, friends card and countdown (`front-page.tsx`, `front-art.tsx`, `front-page.module.css`) → verify: `npm run lint` and `npm test` exit 0.
4. The page as a visitor sees it → verify: `e2e/guest-play.e2e.ts`, "the signed-out front page is one line, the day once, a tile for each game…", passes at phone and desktop size.
5. Docs: DESIGN.md, ROADMAP row, this ticket, HANDOFF → verify: `git diff --stat` lists them.

**Acceptance criteria (27b)**
- Each tile is the game's colour all over with every text at 4.5 to 1; the day is on the page once; exactly one raised button, the first unplayed game's Play, or the form's at `/?sign-in`; every tile's Play is one width; tiles in a row are one height; on a phone the raised button is in the first screen. (The e2e test above.)
- A played game's tile says Result with the visitor's own points; an in-progress one Continue. (`front-tiles.test.ts`; `guest-play.e2e.ts`'s guest runs, on CI.)

**Removes:** the three "How X works" sections and `SignInBelow`; `playText` and "Play without an account"; the `family` and `raise` props of `TodayCards`, `TodayBanner`, `ClockTodayBanner`, `FragmentsBanner`, `TiltBanner`; the signed-out half of `e2e/look-bands.e2e.ts` and of `text-size.e2e.ts`'s heading test, and `feel.e2e.ts`'s served-heading line, whose subjects are gone.

## 27c, the signed-out page as a landing page
**Who uses this:** every visitor who is not signed in. **What breaks without it:** the page shows "Plor" as a plain heading in the body font, with no logo, and reads less finished than the signed-in site.

**The human's words it follows (2026-12-25, quoted):** "the website screen when you're not logged in just looks way less polished than the when you do log in. Like, the word plur doesn't even have like the watermark and the right font, and yeah, there should be like it should be more of like a little bit more landing pagey, but not like too AI landing pagey. You know what I mean?"; and, shown the mock (`docs/research/mocks/27c/`) and asked whether it was the right direction to build or what should change: "looks good".

**No rounds of questions were asked** (CLAUDE.md, "Ask before designing"): the human reacts to pictures faster than to questions on this page (27a's history), so one mock was drawn from their earlier answers and they were asked about it. Their words on it are the approval.

**Source:** the mock as the human saw it (`docs/research/mocks/27c/build.mjs`, `lp.css`: plor.app's own signed-out HTML and style rules, with the new parts added); DESIGN.md, "The logo" and "Without an account"; M20 answers 45 to 47 (one raised button); M32 answers 3 and 4 (the logo); M33 33e (the Live tab's tiles); M34 34d and 34e (frames round a board's row).

**Assumptions (Claude's, unverified with the human):** "watermark" is the logo's mark; "looks good" covers the mock's wording (the headline and the two short lines are Claude's); the logo replaces the plain word on every signed-out page that has the shell's heading, not only `/`, since it is one heading; the link under "Better with friends" keeps 27b's words, "Sign in to see how your friends did", where the mock said "Sign in".

**What it is,** down the page: the logo as the page's heading with a flat "Sign in" at the right end of its line; the headline "Three word games. New every day." over the logo's three petals, large and at 10% of the accent, and one line under it; the day and "Next puzzles in h:mm:ss" as two chips; 27b's tiles, unchanged; "Better with friends": two sentences and the link to sign in, beside a card drawn as the Leaderboard draws a board, four rows with places, faces, names and points, two of them in frames from the shop; "Friends over? Play live": one line, then the Live tab's own two tiles and its card to join a room; the footer, with "New puzzles at midnight Pacific, every day." beside its two buttons.

**Plan**
1. The logo in the shell's heading, the word read and not drawn → verify: `e2e/guest-play.e2e.ts`'s front-page test reads the heading's name "Plor", its logo with three petals, and the word at no size.
2. The headline and line, static, in the served page → verify: `e2e/feel.e2e.ts`, "the pages' static text is served without JavaScript", and `e2e/headings-invites.e2e.ts` read the new line.
3. Sign in beside the logo, the two chips, the board and the live games (`front-page.tsx`, `front-page.module.css`) → verify: `npm run lint` and `npm test` exit 0; the front-page test reads each.
4. The page as a visitor sees it, at phone and desktop size, light and dark → verify: the front-page test passes at both sizes on CI; screenshots looked at.
5. Docs: DESIGN.md, ROADMAP row, this ticket, HANDOFF → verify: `git diff --stat` lists them.

**Acceptance criteria (27c)**
- The signed-out heading is the logo, named "Plor" for screen readers, with "Sign in" to `/?sign-in` on its line. (The front-page test.)
- The headline and line are in the served HTML. (`feel.e2e.ts`, `headings-invites.e2e.ts`.)
- The day is on the page once and the countdown is one chip; exactly one raised button, the first unplayed game's Play, in a phone's first screen. (The front-page test.)
- The board is a drawing: four rows, two framed, nothing of it read out. The live games' two Plays and Join a room are on the page. (The front-page test.)
- Signed in, nothing changes. (`look.e2e.ts`, `logo.e2e.ts`, `headings-invites.e2e.ts`.)

**Removes:** the "Next puzzles in" card and its "Midnight Pacific, every day." line, the friends card's blank rows with game icons (`.under`, `.face`, `.name`, `.icons`, `.clock`, `.note`, `.date` in `front-page.module.css`), and the static sentence "Plor is a small site with three daily word games…" on `/`.

## Out of scope
- Any change to the app (27b onward).
- Today's layout (answer 5).
- A mascot with poses or lines, and motion (answers 7 and 8).
- The third game itself; only room for its card is drawn.
- The other tabs (Friends, Groups, Me) and the games' own screens.

## Numbers
| Value | Used for | Origin (source section / person + date) |
|---|---|---|
| 390 × 844, 1280 × 720 | The mock sizes | CLAUDE.md, Testing (`@visual`) |
| "cks" | Fragments' sample | The front page's own words as built (`src/app/home.tsx`) |
| Offbeat's sample question and its answers | Offbeat's sample | A placeholder in the mocks. The real one is a number 27b must ask the human for |
| 2.25rem, 2.75rem; 700px | 27c: the logo's height as the signed-out heading, and from which width | `docs/research/mocks/27c/lp.css`, `.lp-logo` (36px, 44px) and its media query |
| `clamp(2.5rem, 9vw, 4.25rem)`, 1.02, -0.01em; 30ch; 14px | 27c: the headline's size, line height and letter spacing; the line under it and its gap | The same file, `.lp-hero h1`, `.lp-sub` |
| 28px 0 12px; 56px 0 28px | 27c: the room above and below the headline, and from 700px | The same file, `.lp-hero` |
| 150px, 300px; 10%; -8px, 40px | 27c: the petals behind the headline, their tint and their place from the right | The same file, `.lp-mark` |
| 28px, 44px; 1fr to 1.4fr; 32px; 36ch | 27c: the room over each band; the words beside the board; their gap; a band's line | The same file, `.lp-band`, `.lp-live`, `.lp-say` (the page's own 16px gap is taken off the first two) |
| 412, 388, 351 | 27c: the drawn board's points | `docs/research/mocks/27c/build.mjs`, `board`; made up |
| 640px, 900px | 27b: the page widths where tiles go two and three across | `docs/research/mocks/27a/d-tidied.html`, its two media queries |
| 35%, 15%, 25% | 27b: the raised button's edge, a tile's other button, and it under the pointer | The same mock: `#00000059`, `#ffffff26`, `#ffffff40` |
| 2.25rem; 30px | 27b: the tile's emblem; its name | The mock; `--text-display`, the scale's step above the mock's 1.75rem |
| 3 | The count of directions | Answer 4 ("3 or 4"), Claude's choice of three |

## Plan
1. Write each direction as one self-contained page in `docs/research/mocks/27a/` → verify: the Playwright script (criteria 3 and 4) exits 0 for it.
2. Screenshot every state → verify: the script writes one file per state named in criterion 2 and fails if one is missing.
3. Publish the three as private pages and send the links → verify: each link opens signed in as the human.
4. `git diff --stat main` → verify: only `docs/` paths.

## Removes
Nothing: 27a adds mock sources and this ticket and changes no code.

---
*Fill in the sections below at the end.*

## Source diff
| Source says | We built | Why different |
|---|---|---|
| The ticket as drafted: "no animation, no transition" | Buttons and rows keep the app's 200ms hover and press transitions | Answer 9: keep the hover states |
| The ticket: Offbeat's sample is a placeholder | "Name a kind of pasta", checked against 85 answers and their aliases cut from `content/lists/pasta.json` with their researched tiers | A real list reads truer than made-up answers; still a placeholder for 27b to ask about |
| The ticket: Fragments' sample accepts a word holding "cks" | It accepts one of 56 listed words that hold "cks", and says so of any other | A mock has no dictionary; "xcksx" should not pass |
| DESIGN.md, Today's games: a carousel below 560px with "1 of 2" and arrows | A strip that scrolls sideways, without the arrows row | A mock of the look, not of the carousel |
| C, the shelf: the o sits on the shelf beside the boxes | On a phone with three games he is not drawn | Three boxes fill a 390px shelf |

| M20 20o-3, answers 138 to 140: the front page's bands wear the games' looks | 27b: a tile has no look band; the name sits on the game's colour | The human, 2026-12-24: "the color should kind of be the entire tile" |
| M20 20n-7, answers 98 and 99: "Play without an account", then how each game works in words | 27b: "Play", a picture and one line; How to play on every unplayed tile | The human: "yes shorten it"; "there's too much text on it" |
| M20 20n-7: the cards as Today's, a carousel on a phone | 27b: tiles in one column on a phone, no carousel | Mock D as approved; the raised button stays in the first screen |
| Mock D: the petals logo in the page's heading; friends' rows with names | 27b: the signed-out heading is the plain word, as M32 built it; the rows are blank shapes | M32's own decision (DESIGN.md, The logo); a made-up name would read as a real player |
| Mock D: a cross-hatch on Offbeat's tile and a grid on Fragments' | 27b: flat colour | Those are M20 20o's looks' marks; drawn again here they would be a second copy of the looks. The human's to ask for |
| Mock D: a tile's other button is see-through white (15%, 25% under the pointer) | 27b: the same 15% and 25%, in black | White on Tilt's teal with 15% white is under 4.5 to 1 |
| Mock D: emblem 2.25rem, name 1.75rem | 27b: emblem 2.25rem, name 30px (`--text-display`) | 1.75rem is not on the type scale (`font-sizes.test.ts`); the next size up |
| Mock D: the friends card has a "Today" chip and a "you — play to join them" row | 27b: neither | The day is on the page once (the human); the row was more words on a page with "too much text" |
| Mock D: Privacy policy and About Plor in the countdown card | 27b: they stay in the page's footer | The shell's footer already has both; a second pair would be two ways to one place |
| Mock D: tiles with no points | 27b: a finished tile shows the visitor's own points | The card showed it before; it is their own run, not a friend's. The human's to change |
| Mock 27c: the names mossy, quietfox, dee and points on the board | 27c: the same | 27b's review held that a made-up name would read as a real player. The human approved the mock with names; the card is hidden from screen readers and links nowhere; no player had one of the three as a username or display name on 2026-12-25 (Evidence). A later sign-up could take one: ROADMAP |
| Mock 27c: "Sign in" under "Better with friends" | 27c: "Sign in to see how your friends did" | 27b's words say what signing in gives; the plain "Sign in" is beside the logo |
| Mock 27c: a "Fri 25 Dec" chip on the drawn board | 27c: none | The day is on the page once, in the chip over the tiles (the human, 2026-12-24: "it should be somewhere on the screen that shows one time") |
| DESIGN.md, the text scale: every text 30px or less (M20 answers 60 to 64) | 27c: the headline is 40px to 68px | The mock the human approved; one module, listed in `font-sizes.test.ts` beside the game screens' |
| M32 (DESIGN.md, The logo): the signed-out front page keeps the plain word | 27c: the logo | The human, 2026-12-25: "the word plur doesn't even have like the watermark and the right font" |

## Evidence
- The pages (private to the human): A, the desk, https://claude.ai/artifact/GFkzWwT2vhiGJFXpcgTLY2; B, the poster, https://claude.ai/artifact/RYFeNqFzvu13LbzNsTujwC; C, the shelf, https://claude.ai/artifact/9zwWZGzfFLt9dvXED3YkgS. Sources: `docs/research/mocks/27a/` (`a-desk.html`, `b-poster.html`, `c-shelf.html`, with `kit.css` and `kit.js`, which they share; the fonts are `src/app/fonts/`'s). Each page's top bar switches the page, the theme, two or three games, and a day with no puzzle; a state has a link (`#today-night-3-none`).
- Criteria 2 to 4, 2026-12-23, in the cloud container: `node docs/research/mocks/27a/check.mjs docs/research/mocks/27a src/app/fonts <out> a-desk.html b-poster.html c-shelf.html` exited 0 and wrote 42 pictures (per mock and size: front, night, today, today-night, 3, none, and the front page after the samples were played). Its output, one mock's lines of three alike:
  ```
  ok c-shelf.html phone: main button within first screen (553 of 844)
  ok c-shelf.html phone offbeat: "pizza" refused, "penne" accepted
  ok c-shelf.html phone fragments: "rooks" refused, "rocks" accepted
  ok c-shelf.html desktop: main button within first screen (653 of 720)
  ok c-shelf.html desktop offbeat: "pizza" refused, "penne" accepted
  ok c-shelf.html desktop fragments: "rooks" refused, "rocks" accepted
  ```
  The script also fails a state whose page scrolls sideways, and any page error. The main button's bottom edge on the first screen: A 398 and 355, B 587 and 646, C 553 and 653 (phone of 844, desktop of 720).
- Mock D, the site tidied (answer 10): https://claude.ai/artifact/Sygs7JWHCxL4vQoPPdMPuD, source `d-tidied.html`. The same check on it exited 0 (main button's bottom edge at 371 of 844 and 315 of 720; both samples refuse and accept as above); the agent looked at its front page at both sizes, not its other states.
- On D the human said "the boxes aren't aligned at all and it bothers me" (2026-12-23). The two cards under the games sat on other column lines than the game cards and ended at different heights. Every card on D's front page is now on one grid, and a game card's parts take the grid's rows. `check.mjs` now fails a front page whose marked cards (`data-card`) are off the row's column lines, end at different heights in a row, or whose pitch, chips, buttons or sample start at different heights: it failed the earlier D four times ("a card's edges 176, 708 are off the column lines 176,632,648,1104") and passes this one in the front, night, three-game and no-puzzle states at both sizes.
- The human then said "yeah but we're buildling a third game and its almos tin" (2026-12-23); Tilt (M28) was merged and on plor.app's front page by then. D now shows three games by default, Tilt as a real card in its teal with its emblem, its pitch, Play, How to play and a sample (M28's made-up day, applesauce is 35, with made-up weights; it takes any letters, where the game checks a dictionary; a guess shows its weight and an arrow). The top bar's Games switch shows two. The check also plays Tilt's sample ("cat" refused, "jukebox" accepted) and passed on D at both sizes with the alignment check. A, B and C were not rerun or redrawn for Tilt: they are turned down.
- "yes shorten it that should be fine" (the human, 2026-12-23, to shortening the front page's "Play without an account" to "Play" so it sits beside How to play in a three-across card): done on D.
- Of the wordmark, on a screenshot of it: "this just donest look quite right" and "and the l is too tall no?" (the human, 2026-12-23). In the app's drawing the l rises 10 units above the P (`src/app/logo.tsx`, `M44 4V50` against the P's 14). D now draws the l level with the P; a picture of the three heights (4, 9, 14) was sent to the human to pick from. The logo is M20 20g's, so the pick is a change for 27b to make in the app. The screenshot's ring was `#7ea6ff`, the dark themes' blue, on Paper's `#fafaf8`: neither D nor plor.app signed out gave that under a light or a dark device here, so where it was taken is not known.
- D also draws the face 3 units higher in the wordmark's ring (its centre 37 to 34, the eyes with it), at the coordinator session's ask, not the human's: for the human to judge on D, and theirs to keep or drop.
- 2026-12-24: the human picked the kit's new look in M30's session, "yeah ets do filled" ("2. Filled": no outlines except on boxes you type in, soft-fill buttons). D is redrawn in it, values copied from that mock (https://claude.ai/artifact/PbDHexkuoPPKq49MkheMeE), so D can be judged in the look it would be built in; M30's own values win where they differ once it merges. Check after: exit 0, 16 `ok` lines (main button's bottom edge 377 of 844 phone, 402 of 720 desktop; samples and alignment as before); `npx eslint docs/research/mocks/27a` exit 0. The pick is of the kit, not of D. The build of D waits for M30 (the coordinator session's call).
- 2026-12-24: D's "Better with friends" card shows each friend's face, name and the icons of the games they played today, and no points, after the human's "the points should be in the friends leaderboard and the group leaderboard. There's too many ways to see the points over and over again." Applying that to this card was the coordinator session's call, not the human's: theirs to keep or change. Check after: exit 0, 16 `ok` lines; lint exit 0.
- 2026-12-24: D carries the logo the human picked in M32's session (three petals in a rounded blue square beside "Plor" in Outfit 700; the peeking o "Gone everywhere"), drawn from `docs/research/mocks/M32/4-petals-in-a-square.html` on PR #360; M32 builds the logo itself. This ends D's trials on the l's height and the face (the two notes above): `kit.js`'s `start` takes a mock's own wordmark (`word`) in their place. `Outfit-700-latin.woff2` (Google Fonts, SIL Open Font License) sits in this folder for the mock only. Check after: exit 0, 16 `ok` lines; lint exit 0. A, B and C still draw the old logo.
- 2026-12-24, the human on D: "no need to try it in the card. i think the cards should look more visually appealing there's too much text on it". This replaces answer 2a's playable sample for the front page's cards. D's game cards are now a picture of the game in its colour (Offbeat: three question cards and a clock; Fragments: two blanks and C K S; Tilt: a word and 35 on a beam), one short line and the two buttons; the sample rounds and the chips are gone from D. `check.mjs` answers the samples only on a mock that has them (A, B and C still do): its own change, said here, because D's samples were removed on the human's word, not to pass. Check after: exit 0, 10 `ok` lines (main button's bottom edge 484 of 844 phone, 433 of 720 desktop; cards aligned in front, night, 2 and none at both sizes); lint exit 0.
- 2026-12-24, the human on D's cards: "everyone knows it's the same date. Like the title should cover the entire top of the tile. And then I'm thinking [...] the color should kind of be the entire tile [...] If you're gonna have the date, it should be somewhere on the screen that shows one time." D's game tiles are now the game's colour all over, the name large across the top, white Play and a see-through "How to play" on the colour; the day is one chip in the page's header and off every card (Today's cards too). Check after: exit 0, 10 `ok` lines (main button's bottom edge 523 of 844 phone, 441 of 720 desktop); lint exit 0. Unchecked: contrast of the white-on-colour text was judged by eye, not measured.
- 2026-12-24, 27b: `npx tsc --noEmit -p .` exit 0; `npm run lint` exit 0; `npm test`, 80 files, 3028 passed. In the cloud container on the local stack: `e2e/guest-play.e2e.ts` "the signed-out front page…" and "the sign-in form only at /?sign-in", 3 passed (chromium and phone); of 57 tests in guest-play, feel, text-size, look-bands, buttons, how-to-play, today-games, screen-readers and kit, the only failures were the six guest runs that need Cloudflare's bot check, which the container can't reach; CI runs them. Light, dark, phone, `/?sign-in` and How to play opened from a tile were looked at by the agent.
- 2026-12-24, 27b after the review: `npx tsc --noEmit -p .`, `npm run lint` exit 0; `npm test` 3028 passed; locally, the front page's test and "the sign-in form only at /?sign-in" 6 passed (each twice, both sizes), and `paused-note`, `buttons` and `text-size`'s front-page tests passed. CI on #351 is the check for the guest runs.
- 2026-12-24, 27b after merging main (M30's Filled kit, M32's logo, M29, 28e): `npx tsc --noEmit -p .`, `npm run lint` exit 0; `npm test` 3454 passed; locally 41 browser tests in guest-play, paused-note, buttons, text-size, feel, look-bands, kit and logo: 35 passed, and the 6 that failed are the guest runs that need Cloudflare's bot check. The page was looked at again at both sizes in the Filled look.
- Not done: the `reviewer` agent has not seen the mocks; the agent looked at about a third of the 42 pictures, not all; no real phone.
- 2026-12-25, 27c: the mock, private to the human: https://claude.ai/artifact/E4tRsEsQA73A7CGR8z3Yaf. `npm run lint` exit 0; `npm test`, 93 files, 4044 passed; `npx tsc --noEmit -p .` reports only the route types `next dev` or a build writes (`PageProps`, `LayoutProps`, `RouteContext`), none in a changed file. The cloud container could not pull the local stack's images (its network refuses the registry's blob host), so no browser test ran there: CI is the check. Instead `next dev` ran with the signed-out page's `/api` reads answered by plor.app's own (recorded from its page, GET only), and the page was looked at by the agent at 1280 × 720 and 390 × 844, light and dark, at `/`, `/?sign-in` and `/live`; the front-page test's new locators were each read against it (one heading, the logo 44px tall at desktop size and 36px on a phone, the word at 0px, Sign in on the logo's line, one timer, four rows, two framed, two Plays, Join a room, the day once, one raised button ending 711px down at desktop size and 622px on a phone, after the review's fixes). The names: `select count(*) filter (where lower(username::text) in ('mossy','quietfox','dee')), count(*) filter (where lower(display_name::text) in (…)) from private.profile` on the hosted database through the connector gave 0 and 0 of 20 players.
- 2026-12-26, 27c on CI: the first e2e run failed 4 shards on one cause, `getByLabel("Code")` in the sign-in helper (`e2e/players.ts`) and `e2e/headings-invites.e2e.ts` now also matching the front page's "Room code" field, fixed with `{ exact: true }`; the second failed one test, `e2e/offbeat-look.e2e.ts`'s count of one new font on Offbeat's screens, since the front page's live tile is in the same Gochi Hand file, fixed by signing in through a page of its own. On `2d34c9bd` every check passed: `check`, `db`, `secrets` and e2e shards 1 to 4, https://github.com/jasonex64/plor/actions/runs/51871805670, with its `e2e-videos` artifact (the front page's is `guest-play.e2e.ts`'s first test, at phone and desktop size). `db` failed once before on `src/app/api/admin/puzzles/draft/route.db.test.ts`'s `beforeAll` (10 s hook limit, a file this PR doesn't touch) and passed on its one re-run: ROADMAP.
- 2026-12-26, 27c after `main`'s M46 (#412) and M44 44b (#414): merged in, the signed-out section read from `src/app/tabs/play-first.tsx` and the day's bands from `src/app/banner.tsx` as on `main`. `npm run lint` clean; `npm test`: 97 files, 4018 passed; `npx next build` compiled; `npm run check:client-bundle`: "CLIENT BUNDLE OK: 431 files, 5 patterns, 0 env values (none set)" and "PAGE CODE OK: 7 pages, 4 pages' own code".

## Review
- Blocking findings and how each was fixed:
  - 27b (reviewer, 2026-12-24): `e2e/paused-note.e2e.ts` still expected the old page on a day with no puzzle. Fixed: the no-puzzle card keeps Offbeat's named region, and the test reads the new page.
  - 27b: differences from mock D with no Source diff row (the tiles' textures, the other button's fill, the emblem's and name's sizes, the friends card's chip and "you" row, Privacy and About). Fixed: the sizes now follow the mock; the rest have rows.
  - 27b: 480, 720, 600px and 55, 78, 64% had no origin. Fixed: the mock's own 640 and 900px and 35, 15, 25%, in Numbers.
  - 27b: DESIGN.md still put looks' bands and Tilt's card on the front page. Fixed.
  - 27b (found by the phone run of the front page's test after the review, not by the reviewer): on a phone, "Sign in to see how your friends did" is far down the page and the form opened out of view above. Fixed: the form scrolls itself into view when it opens (`PlayFirst`, `src/app/home.tsx`); the test's `toBeInViewport` failed three times of three before and passes after.
  - 27b: nothing could fail for "Result with the visitor's own points". Fixed: both guest runs in `e2e/guest-play.e2e.ts` now read the points on the tile.
  - 27c (reviewer, 2026-12-25), six blocking, all fixed: `e2e/look-bands.e2e.ts` would find a game look's font loaded on Today, since the signed-out page it signs in from now draws the live tiles (Today is now checked in a document of its own); the branch was behind main and no browser test had run on the build (main merged in; CI is the check, and HANDOFF said so wrongly); the day was on the page twice, in a chip on the drawn board (removed); the heading kept an empty line of about 51px under the logo (the word and logo are flex items without the shell; the headline's room is the mock's again); `styles.show` had no rule (removed); the footer's 16rem and the headline's 12px had no origin (the footer has no number now; the headline's room is the mock's; Numbers has 27c's rows).
- Deferred to ROADMAP "Next revision": 27b's five non-blocking findings, under "From M27 27b's review".
