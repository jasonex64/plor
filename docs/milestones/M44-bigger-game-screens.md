# M44 — Offbeat and Fragments fill the screen

**Status:** (Numbered M43 until 2026-12-26, when the admin ticket merged under that number first.) 44a, the mock, is done: after six rounds the human picked what to build (answer 7, "yes"): Speed Dial as the radio, Fragments as cut paper. 44b (Fragments) is done (PR 414, merged 2026-12-26); 44c (Speed Dial's radio) is done (PR 415, merged 2026-12-26 on the human's "yerr"); 44d (the start cards, results and Today's bands in the new looks, and the change of station) is done (PR 422, merged 2026-12-26 on the human's "sure good to go everything including frame change"); 44e (the presets: each question's points and hits kept on the set) is merged. 44f (the three start screens drawn in their games' looks, one size, and Fragments' ending to match) is done (PR 437, merged 2026-12-26 on the human's "fragments should be on one line otherwise ye"). 44g (Today's cards drawn all over in their games' looks, and the game icons drawn again) is done (PR 446, merged on the human's "good to merge", 2026-12-27). 44h (the signed-out front page's tiles in the looks too) is done, in its own PR, merged once its checks pass on the human's "automerge it after". 44i (Speed Dial's bands say they sort answers by rarity, and its clock is a dial) is done (PR 445, merged on the human's "good to merge", 2026-12-27, once its checks passed).

## Goal
Offbeat's and Fragments' play screens fill the window and read as finished as Tilt's.

## Who uses it / what breaks without it
- Used by: every player of Offbeat and Fragments, most of all on a computer.
- Breaks without it: both games play in a column 430px wide at most (`album.module.css`, `.page`; `doodle.module.css`, `.look .page > div`), so on a 1280px window two thirds of the screen is empty, where Tilt uses 960px in two columns.

## The human's words
1. 2026-12-25: "redesign the look of the offbeat and fragment game screens. I think Tilt was done a lot better, and I think now that we built that, we can kind of expand that to the other two games. Like, for example, the game screens are really small in the other two, and yeah, it doesn't look quite as polished."
2. The themes stay (the sticker album, the marker doodle) in the mock. That was the project's coordinating session's choice, not the human's: new themes are still open, and the human is told so with the mock.

## 44a, the mock
`docs/research/mocks/44a/big-screens.html` (open the file; both games on tabs, playable, its points and seconds made up). What it changes, as Tilt does it: one big thing that reacts to play, the controls beside it, what the player has collected on the other side; two columns from 760px of the game's own width, one below.
- **Offbeat:** the album lies open. Left page: the question, the clock as minutes and seconds with thirty tally marks (six bundles of five, six seconds a mark, for the 180-second clock of the timer change), the answer box, Next question. Right page: twelve empty places drawn in pen, and each accepted answer is a sticker of its tier's kind stuck on the next one, with its name, tier and points. On a phone the sticker page is under the controls.
- **Fragments:** the round's letters are on one big slip, and the word is written on it as it is typed, the round's letters under the highlighter where they sit in it ("needs ock" while it doesn't hold them). Beside it the 26 letters as keys, used ones highlighted and the bonus letter ringed in pink, and the seven rounds as ruled lines in the result's three columns (letters, word, points).

3. 2026-12-25, after the first mock: "the name shouldn't really be offbeat anymore because the gameplay is totally different. You're no longer trying to not match something. So we gotta think about that. And this looks okay, but let's try to brainstorm 2 or 3 different setups for both that one and fragments as well. Just to see what else there is out there."

So the mock now holds three setups a game, switched at its top (A is the first mock):
- **Offbeat B, the capsule jar:** every answer drops a prize capsule into a jar, grey, teal or gold by its tier. **C, the dig site:** the ground in three layers, and an answer comes out of the layer of its tier, rare ones deepest. Each setup tries a name on in its title: Offbeat, Rare Find, Deep Cut.
- **Fragments B, the neon sign:** the round's letters are lit pink and the player's light up blue round them. **C, the station board:** every letter is a split flap, the round's letters the yellow ones.

4. 2026-12-25, after the three setups: "i kinda like the idea of the deep cut with the different layers of categorizing answers but the ground layers are a bit too on the nose we can probably try something cooler like environments and stuff. i also hate the font of the deep cut title, and the name. but this sort of idea lets explore that. as for fragments i prefer the original, but we can kind of make it more puzzle - piecey where the letters we have given are parts of a puzzle and we're connecting the rest of them together to make a litttle picutre"

So the jar, the dig, the neon sign and the station board are out of the mock, and it now holds:
- **Offbeat B, the ocean** (titled Fathom): common answers are fish in the shallows, uncommon in the twilight, rare ones glow in the abyss. **C, sky to space** (titled Far Out): clouds, moons in orbit, gold stars in deep space. Neither uses the typewriter font.
- **Fragments B, puzzle pieces**, on the marker paper: the round's letters are yellow jigsaw pieces, each letter typed clicks on as another piece, and the ends close when the word counts. Each round played puts a piece in a picture of eight, the eighth for a word with the bonus letter.

5. 2026-12-25, after the ocean, the sky and the puzzle pieces: "I feel like for fragments, we should kind of have it be like a different texture if we're going to have puzzle pieces. It shouldn't be like drawing graph paper anymore. Maybe it should be like that paper cutout feel. And then everything should scream like puzzle piece and not just like square puzzle pieces, like oblong weird shapes. I don't really care about like the actual building an image as the thing goes is not that important, but like there should be like a transition as after you type it, the word, like as you type the word, it should be forming the piece of the puzzle as you type it, and you delete it, removes it. And then once you press enter, there should be a little animation, like the pieces all kind of snap in place. And then you go on to the next one. For offbeat, I'm gonna rename it to like speed dial, because like you're dialed in and then you're under time pressure or something like that. And then I think the ocean and space themes are too contrived and run through already, so maybe we can come up with a different theme for that."

So the ocean, the sky and the picture are out of the mock, Offbeat is titled Speed Dial in it (the rename in the app is its own work, not yet ticketed), and it now holds:
- **Speed Dial B, the night drive:** three lanes, an answer is a car in the slow lane, the fast lane or the express lane by its tier. **C, the radio:** three lit bands, an answer is a station on the band of its tier.
- **Fragments B, cut paper:** no squared paper. Every letter is an odd-shaped piece of coloured paper; the round's letters come joined in yellow, a typed letter lands as a loose piece, a deleted one drops off, and Enter snaps them together.

6. 2026-12-25, after the cut paper, the night drive and the radio: "fragment puzzle pieces a bit too hard to read otherwise looks fine, for speed dial it can tune a bit harder into stuff like "frequency" cuz its a double play on words haha and as u play there could be some sort of waveform movement to help with the theming and polish"

So in the mock the cut paper pieces are paler with dark letters, wider, with smaller knobs and less tilt; and the radio's bands are the common, uncommon and rare frequency, each answer a station with a spot on the dial, a needle that slides to the newest one, and a screen whose waveform swells as the player types, jumps in the tier's colour on an answer and breaks into static on a miss.

7. 2026-12-25, answering "Good to build these two into the app, or more tweaks first?" (Speed Dial as the radio, Fragments as cut paper): "yes but the titles "common frequency, uncommon frequency" we can do better than that for naming, and it should be like a HZ range for each of the tiers (just for flavor) and there should be a dial somewhere on the screen and mechanically just for the flavor as well if that makes sense but fragments looks fine but the bonus should look like a puzzle piece as well and then using the letter should reflect as you're typing if that makes sense"

So the two to build are **Speed Dial as the radio** and **Fragments as cut paper**. In the mock the radio's bands are now Top 40 (88 to 96 MHz), B-Sides (96 to 104) and Pirate Radio (104 to 108), an answer's station sits inside its band's range, and a dial beside the screen turns to the newest station and rocks as the player types. Fragments' bonus letter is a pink piece; a typed word with that letter in it turns the letter's piece pink and makes the bonus piece jump and show +50.
8. 2026-12-26, after the pictures of the built radio, whose stations showed a frequency and no answer: "the tuned in looks okay for now but the guesses should be listed and sorted/categorized but yes looks good to build".
   - Settled: the radio lists the answers given on the question in play, by name, each under its tier's band. This replaces M23's answer 41 ("Just the last one") for the play screen, and the frequencies-only pick the coordinating session had made.
   - This ticket's judgement: within a band the answers are in the alphabet's order, so one already said is quick to find.

## What is settled, and what is asked
- Settled by the mock the human said yes to: which setup each game takes; Fragments shows the rounds' list in play (letters of rounds to come stay hidden); the radio starts each question with clear bands.
- The name: Speed Dial, the human's (answer 5). The rename in the app is another session's work and not this ticket's.
- Whether the new looks also take each game's start card, result and card on Today: yes, after the play screens. That was the project's coordinating session's choice (2026-12-26), told to the human, who can say otherwise; it is not the human's own word.
- For 44c: whether the radio gets anything for 100, 175 and 250 points, as the album's page did, was settled as three signal lamps (44c, below).

## Sub-tickets
- **44a, the mock** (PR 401): done.
- **44b, Fragments in play as cut paper:** the play frame's page as blue paper, the word as pieces that land as typed, drop when deleted and snap when it counts, the bonus piece, the letters and the rounds on a cream sheet beside it; two columns from 760px of its own width.
- **44c, Speed Dial in play as the radio:** the question, clock and box on one card, the radio beside it with its screen, dial, needle and three bands.
- **44d, the looks out of a run:** each game's start card, result and band on Today in its new look; the sticker album and the marker doodle go.
Each gets its acceptance criteria, numbers, plan and removes written here before its code.

## Out of scope
- The length of Offbeat's clock (its own change, 2026-12-25) and the signed-out page (M27 27c).

## Acceptance criteria, Numbers, Plan, Removes
44a: the mock opens with no page error at 1280 × 720 and 390 × 844 and its computer size needs no scroll (run 2026-12-26: no error; 670 of 670px). It removes nothing: no file in `src/` is changed. 44b's and 44c's are written before their code.

## 44b, Fragments in play as cut paper
**Status:** done, PR 414, merged 2026-12-26 on the human's "yes" (answer 8's message).

**Source:** the mock the human said yes to (answers 5 to 7; `docs/research/mocks/44a/big-screens.html`, Fragments' setup B), WCAG 2.2 1.4.3 and 2.3.3 (SOURCES.md), and DESIGN.md's rule that only what can be pressed is raised.

**Assumptions:** the start card and the result keep the marker doodle until they are drawn as cut paper (the coordinating session's choice, above: play screens first), so for now Fragments shows two looks and loads two fonts. How a run is started, judged and timed is not touched, so the TLA+ model of a run isn't rechecked.

### Acceptance criteria
1. In play the round fills the play frame's 960px, not 430px; at 1280 × 720 the sheet of letters and rounds is beside the word and the round needs no scroll; at 390 × 844 the sheet is under it.
2. The word on the slip is one piece of paper a letter: the round's letters alone before anything is typed, a piece more for each letter typed, one fewer for each deleted; the round's letters are the yellow pieces wherever the word holds them, and a tag says them while it doesn't.
3. When the word on the slip holds the day's bonus letter, the bonus piece says what the letter pays; when it no longer does, it stops.
4. A word that counts stays on the slip in pieces, joined, and is on its line of the rounds beside it; rounds to come show no letters.
5. The play screen is marked `data-look="cutpaper"`; every text on it is at 4.5 to 1 in the light and the dark version; nothing of it moves with Reduce motion on; no decoration covers what is read or pressed; nothing but a button is raised.
6. What the play screen said before, it still says: `e2e/play2.e2e.ts`, `buttons.e2e.ts`, `fragments-test-run.e2e.ts` and `how-to-play.e2e.ts` pass unchanged.

### Numbers
| Value | Used for | Origin |
|---|---|---|
| Papers, ink, yellow, grain, piece shapes and sizes, land 260ms, drop 220ms, snap 400ms with 28ms a piece, slip 190px and 250px, two columns from 760px, 48px between | the look | the mock, setup B |
| Backing paper `#1e3a52` and deeper `#173046` in the dark version | dark themes | this ticket's judgement: the mock drew none |
| Ink `#2c2a35` on the coral score tag and on the pink bonus piece; `#ffe0d8` for warnings on the blue | contrast | the mock's white on coral was 3.0 to 1 and its `#ffb9ad` on the blue 3.5; these are over 4.5 (criterion 5) |
| 120 on the bonus piece's tag | what the letter pays | `SUBSTRING_BONUS_LETTER_POINTS` (M16 16e, answers 12 and 13); the mock's +50 was made up |
| Word box 44px tall | level with Try | the kit's control height (`e2e/buttons.e2e.ts`); the mock's was 60px |
| Name 1.75rem in one column | fits a 390px phone on one line | this ticket's judgement: the mock's 2.25rem broke it in two |
| Letters 9 a row at 40px in two columns | the round fits 720px | this ticket's judgement: the mock's 7 a row at 46px did not |

### Plan
1. The look and the pieces (`src/app/cut-paper.tsx`, `cut-paper.module.css`) → verify: `npx tsc --noEmit` and `npm run lint`.
2. The round, its end and the sheet in `src/app/substrings.tsx` and `substrings.module.css` → verify: `npx playwright test play2 buttons fragments-test-run how-to-play` (criterion 6).
3. `e2e/fragments-look.e2e.ts` holds criteria 1 to 5 at both sizes → verify: `npx playwright test fragments-look`.

### Removes
The doodle's play screen: `substrings.module.css`'s play rules (the slips, the tilted letters, the pencil-line clock and its eraser, the ringed bonus letter, the scribble under a refused try, the highlighter's swipe), `doodle.tsx`'s `PAGE`, its `sheet` option and its star drawing, and `doodle.module.css`'s `.cover`, 430px column, `.highlight` and `.star`.

### Source diff
| Source says | We built | Why different |
|---|---|---|
| Pieces and tags cast a hard 3px shadow | The same edge drawn as part of the piece; flat tags | Nothing but a button casts a shadow (DESIGN.md, Rules; `e2e/looks.ts`, `expectFlat`) |
| White on the coral score tag; `#ffb9ad` warnings | Ink on the coral; `#ffe0d8` | 4.5 to 1 |
| "+50" on the bonus piece, at its top | "+120", at its foot | The real points; the top lay over the score |
| The clock hides between rounds and the box turns into Next | The round's end is its own screen, as before: the sentence, then Next | The play flow is not this ticket's to change |
| A light version only | A darker backing paper in dark themes | Every look has both |
| Word box 60px, name 2.25rem on a phone, letters 7 a row | 44px, 1.75rem, 9 a row | Numbers, above |
| Used letters are white on teal squares; unused ones `#b3a892` | The ink on the teal; unused ones `#6b6256` | 4.5 to 1 |
| Try is turned 1.5 degrees | The kit's main button, straight | It stands level with the box (`e2e/buttons.e2e.ts`) |
| A "+points" tag on the slip at a round's end | None | The sentence under the slip and the round's line beside it both say the points |
| Deleted letters drop only while something is still typed | The same | - |
| The rounds list shows the open round's letters | Only played rounds show letters | The open round's letters are on the slip; twice on the page would break how tests and screen readers find them |

## 44c, Speed Dial in play as the radio
**Status:** done, PR 415, merged 2026-12-26 on the human's "yerr".

**Source:** the mock the human said yes to (answers 5 to 7; `docs/research/mocks/44a/big-screens.html`, Speed Dial's setup C), answer 8 on listing the answers given, which replaces M23's answer 41 (`docs/milestones/M23-offbeat-on-a-clock.md`: "Just the last one"), M20 20o's steps at 100, 175 and 250 points (`src/config/tunables.ts`, `ALBUM_STEP_POINTS`), WCAG 2.2 1.4.3 and 2.3.3 (SOURCES.md), and DESIGN.md's rule that only what can be pressed is raised.

**Who uses this / what breaks without it:** every Speed Dial player, signed in or a guest. Without it the play screen stays a 430px column on any window, which the human called small and less polished than Tilt (answer 1).

**Assumptions and choices made without the human** (each the coordinating session's pick on the human's behalf, 2026-12-26, told to the human and easy to change):
- The start card and the result keep the sticker album until they are drawn as the radio (play screens first), so for now Speed Dial shows two looks and loads two fonts.
- The run's points light **three signal lamps** at 100, 175 and 250 points, where the album's page was dressed a step at each.
- A station at first showed its spot on the scale and never the answer, to keep M23's answer 41; the human then asked for the answers listed (answer 8), so a station now shows its answer with its frequency beside it.
- How a run is started, judged and timed is not touched, so the TLA+ model of a run isn't rechecked.

### Acceptance criteria
1. In play the screen fills the play frame's 960px, not 430px: at 1280 × 720 the set is beside the card and nothing needs a scroll; at 390 × 844 the card is first and the set under it, so the box and the last answer stay above a phone's keyboard.
2. Each accepted answer of the question in play lights one station on its tier's band (Top 40, B-Sides, Pirate Radio, each with its stretch of MHz), listed by name in the alphabet's order within its band, its frequency beside it (answer 8); the bands clear at the next question; a reload shows the same stations.
3. A lamp is lit at 100, 175 and 250 points, read from the run's points, so a reload shows the same and a lamp never goes out in a run.
4. The dial turns to the newest station and rocks as the player types; the line on the screen swells on typing, jumps in the tier's colour on an answer and breaks into static on a refusal.
5. The play screen is marked `data-look="radio"`; the question and the points are in Lilita One and the controls are not; every text is at 4.5 to 1 in the light and the dark version; nothing of it moves with Reduce motion on; no decoration covers what is read or pressed.
6. What the play screen said before, it still says: `e2e/clock.e2e.ts` passes, changed only where it held that no answer stays on the screen (answer 8), with the last answer's line reading as before ("dogCommon+3 s+10 points", "Already said", "Not on the list").
7. The start card and the result are the album as before, the result with a sticker for each of the run's answers.

### Numbers
| Value | Used for | Origin |
|---|---|---|
| Walnut, cream card, ink, dark glass, brass, the bands' amber, teal and red, the 70px dial, the 76px screen, the grid, 24px corners, two columns from 760px, dial 0.5s and needle 0.55s with a spring, station tunes in over 0.5s | the look | the mock, setup C |
| Top 40 88 to 96, B-Sides 96 to 104, Pirate Radio 104 to 108 MHz; an answer's spot from its name; the dial's 270 degrees; the line's heights, speeds and two waves | the set | the mock (`BAND`, `station`, `turnFor`, `wave`, `drawWave`) |
| The dial rocks 15 degrees one way, then the other | typing | the mock rocked up to 15 degrees by chance; fixed so the same typing draws the same screen |
| Lamps at 100, 175 and 250 points | the score | `ALBUM_STEP_POINTS` (M20 20o, answer 126 and mock E3) |
| Wood `#3d2415` to `#24140b`, card `#2e1f16` with cream writing, in the dark version | dark themes | this ticket's judgement: the mock drew none |
| Main button amber `#ffb54d` with ink on it | contrast | the mock's white on orange `#d9480f` is under 4.5 to 1 |
| Question and points at the kit's 30px and 24px | type | the kit's scale (`src/app/font-sizes.test.ts`); the mock's were larger in two columns |
| Screen 96px tall in two columns | fills the set's height | this ticket's judgement |
| Lamps 14px, 6px apart, lit over 0.3s; a band at least 58px deep; the question's place at least 70px, 110px in two columns | room | this ticket's judgement: the mock has no lamps, and its bands and question took their height from a taller page |

### Plan
1. The look and the set (`src/app/radio.tsx`, `radio.module.css`) → verify: `npx tsc --noEmit` and `npx eslint src/app`.
2. The play screen in `src/app/clock-game.tsx` and `clock-game.module.css` → verify: `npx playwright test clock.e2e` (criterion 6).
3. `e2e/offbeat-look.e2e.ts` holds criteria 1 to 5 and 7 at both sizes → verify: `npx playwright test offbeat-look`.
4. Remove what play left behind in the album → verify: `npx tsc --noEmit`, and steps 2 and 3 again.

### Evidence (2026-12-26, the cloud container, local stack)
- `npx tsc --noEmit`, `npm run lint`: clean. `npx vitest run src/app/font-sizes.test.ts src/app/colors.test.ts`: 2899 passed.
- `npx playwright test offbeat-look clock.e2e e2e/play2`: 23 passed, 4 failed; the 4 are the two guest tests at both sizes, which can't run in the cloud (the bot check's host is blocked); CI runs them.
- `npx playwright test feel controls-and-state buttons how-to-play e2e/look.e2e look-bands player-screens paused-note`: 60 passed (before the review's fixes, which touch none of what they read but the countdown, run again with `play2` above).
- The `reviewer` agent's blocking findings are fixed (the focus ring on the card, the countdown's unread `--left`, three rows of the Source diff, tests for criteria 1, 4 and 5, numbers' origins, a DESIGN.md cite); the rest are in ROADMAP's "Next revision".
- After answer 8 (the answers listed on their bands): `npx tsc --noEmit` and `npx eslint src/app e2e` clean; `npx playwright test offbeat-look clock.e2e`: 14 passed, 4 failed, the same four guest tests.
- Changing station (criterion 8), on a fresh local stack: `npx tsc --noEmit` and `npx eslint src/app e2e` clean; `npx playwright test offbeat-look e2e/clock.e2e` 12 passed, 4 failed (guest). A clip: `/mnt/project-files/game-screens/speed-dial-next-question.gif`. Built after the `reviewer` agent's run, which did not read it.
- Pictures at 1280 × 720 and 390 × 844, light and dark: `/mnt/project-files/game-screens/speed-dial-app-*.png`.

### Removes
The album's play screen: `clock-game.module.css`'s play rules (the page's parts, the oval round the points, the pen's strokes under the question, the tally-mark clock, the hatched box, the dashed slot, the big sticker of the last answer, the squiggle under a refusal) and their keyframes; `album.tsx`'s `PAGE`, its `sheet` option, `PageArt`'s `gap`, the gap and loops doodles, `StickerRow`'s `kept` option, and everything that drew itself on or landed while a player watched (the `from` step, `fresh`, `landing`, the landing's swell), since an album is now only ever opened at a fixed step; `album.module.css`'s `.cover`, the play frame's 430px column, `.gap`, `.loops`, the row under the page, the draw-on and landing rules with their keyframes and the reduced-motion block that stilled them.

### Source diff
| Source says | We built | Why different |
|---|---|---|
| Stations lie on a band in the order given | In the alphabet's order within the band | One already said is quick to find (answer 8: "sorted") |
| The needle runs down over the bands to the newest station's label | A scale from 88 to 108 under the screen, the needle at the newest station's number | Its place is then the station's own number, not where a label happened to wrap |
| The set and its bands glow and cast shadows | Flat, a brass line round the set | Nothing but a button casts a shadow (DESIGN.md, Rules) |
| Band titles "Top 40 · Common +10" | "Top 40" with "Common · 88 to 96 MHz" | The points are judged in SQL and said without numbers (`clock-game.tsx`, the rules); the human asked for a range a tier (answer 7) |
| White on the orange main button and points pill | Ink on amber; the points on a pill of dark glass | 4.5 to 1 |
| The dial rocks and the static crackles by chance | The same amounts, worked out from what was typed | The same play draws the same screen, so it can be tested |
| A light version only | Darker wood and a dark card in dark themes | Every look has both |
| No sign of the run's score steps | Three signal lamps | The coordinating session's pick (above) |
| The last answer is a line of plain text on the card | A strip of dark glass: the name, the tier on a label of its band's colour, the seconds and the points | The live region and its words are M23's (criterion 6); the strip is this ticket's judgement |
| Larger question and points in two columns | The kit's 30px and 24px | The kit's scale |
| The clock reads minutes and seconds ("2:41") | The seconds, "NN seconds left", on the shared countdown | The clock's words are M23's and both games' (criterion 6; `src/app/countdown-bar.tsx`) |
| A "+4s" pops beside the clock on an answer | None | The last answer's line already says the seconds it added |
| The screen is left of the dial | The dial is first | The dial then sits over the scale's low end, where it starts; this ticket's judgement |

## 44d, the looks out of a run
**Status:** done, PR 422, merged 2026-12-26 on the human's "sure good to go everything including frame change".

**Source:** the human, 2026-12-25, to "Want me to start on those next?" (the start cards, results and Today's cards in the new looks): "yes sir". The mock (`docs/research/mocks/44a/big-screens.html`, setups B and C) drew only play, so every screen here is this ticket's judgement in the mock's parts and colours; the project's coordinating session said to go with what the session would recommend for small look choices and show the human pictures before asking to merge (2026-12-26, not the human's own word). M20 20o-3's answers 138 to 140 on Today's bands (`docs/milestones/M20-20o-game-looks.md`) stand: only the band wears the look, on the game's own colour, in the app's font. WCAG 2.2 1.4.3 (SOURCES.md); DESIGN.md's rule that only what can be pressed is raised.

**Who uses this / what breaks without it:** every Speed Dial and Fragments player. Without it each game shows two looks, a notebook or album before and after a run and something else in play, and loads two fonts for it.

**Assumptions:** how a run starts, is judged and ends is not touched, so no TLA+ model is rechecked. No migration. The carousel on Today is another session's; this touches only the band's drawings.

### Acceptance criteria
1. Speed Dial's start card and result are marked `data-look="radio"` and Fragments' `data-look="cutpaper"`: one look a game, on every screen.
2. Out of a run the look is a slab of its ground (wood, blue paper) round the game's cream card, in the page's own column; the band keeps the game's colour (answer 139; `e2e/today-games.e2e.ts`).
3. Speed Dial's start card shows the three bands by name with their MHz; its result shows the lamps the run lit and a scale with one mark an answer in its tier's colour, in the order given.
4. Fragments' start card shows a word in pieces, the round's letters the yellow ones; its result has the points on a yellow strip and each round's letters on a yellow scrap.
5. Today's band of each game wears the new look (`data-look-band="radio"`, `"cutpaper"`), light and dark, in the app's font, nothing in it moving or casting a shadow, no theme slot changed.
6. Every text is at 4.5 to 1 in both versions; no decoration covers what is read or pressed; each game's screens ask for one look font, not two.
7. The album and the doodle are gone from the code, with their fonts' declarations and Caveat Brush's file.
8. When a player presses Next question, the radio changes station as the next question opens (the human, 2026-12-26: "wait for speed dial when u go next question si there like an animation like chanign the channel type shit"; the coordinating session read it as wanting one, not the human's own word): static on the line, the dial spun once round, the needle run to the scale's end and back, inside 0.7s, and the bands at once in three new colours, which that question keeps, a reload too; nothing dims, brightens or blinks. First built as three flickers, then a light-up from dim, then the bands swapping each other's colours; the human, 2026-12-26: "i dont really like how it blinks like going dark multiple times", "can we just have it like flip colors or something rather than the brightness even if its not accurate realistically", "no like 3 new colors". That the new colours stay for the question, and that the start card and result keep the first question's, is the coordinating session's and this ticket's reading, not the human's own word. A question opened by a reload changes no station, and with Reduce motion on nothing moves and the line is calm (`e2e/offbeat-look.e2e.ts`).

### Numbers
| Value | Used for | Origin |
|---|---|---|
| The wood, cream card, glass, brass, band colours; the blue paper, cream sheet, ink, yellow, the pieces' papers | both looks | the mock, as 44b and 44c took them |
| 12px of ground round the card, 24px and 18px corners (radio), off-square corners (paper) | the slab | this ticket's judgement; 24px is the set's corner in the mock |
| Sample bands 168px wide; the word in pieces 72px high, up to 300px wide | the start cards | this ticket's judgement: 168px holds "Pirate Radio" and its range on one line |
| Band dial 28px, scale 30 by 12px, scraps 30 by 26px, each 8 or 9px in | Today's bands | fit the 46px `game.module.css` keeps at each end |
| A wash of white at 8% by day and black at 22% by night over the band's colour | the band's two versions | this ticket's judgement; the old bands changed their hatch between versions |
| Lamps at 100, 175 and 250 points | the result | `ALBUM_STEP_POINTS`, as 44c |
| 0.7s for the dial's spin and the needle's run | changing station | this ticket's judgement: about as long as the static takes to die away (`WAVE.fade`) |
| lime, sky and pink for the second question, aqua, violet and orange for the third | a question's colours | this ticket's judgement: three more sets apart from amber, teal and red, each above 4.5 to 1 under the set's dark writing `#2b1a10` (lowest 5.44, computed by the review) |

### Plan
1. The radio out of a run (`radio.tsx`, `radio.module.css`, `clock-game.tsx`) → verify: `npx tsc --noEmit`; `npx playwright test offbeat-look e2e/clock.e2e`.
2. Cut paper out of a run (`cut-paper.tsx`, `cut-paper.module.css`, `substrings.tsx`) → verify: `npx playwright test fragments-look e2e/play2`.
3. Today's bands (`banner.tsx`) → verify: `npx playwright test look-bands e2e/today-games`.
4. Remove the album and the doodle → verify: `npx tsc --noEmit`, `npm run lint`, `npx next build`, steps 1 to 3 again.

### Evidence (2026-12-26, the cloud container, local stack)
- `npx tsc --noEmit`, `npm run lint`: clean. `npm test`: 4025 passed. `npx next build` and `npm run check:client-bundle`: "PAGE CODE OK".
- `npx playwright test look-bands e2e/today-games offbeat-look fragments-look e2e/clock.e2e e2e/play2 e2e/play.e2e how-to-play feel buttons controls-and-state player-screens e2e/look.e2e paused-note first-reads --workers 1`, both sizes: 106 passed, 7 failed. Six are the three guest tests at both sizes, which can't run in the cloud (the bot check's host is blocked); CI runs them. The seventh, `player-screens`' "the banner's Result opens the game screen at the result", failed for cause: the result's list started below a 360 × 400 window. The answers' count moved onto the points' row; then `offbeat-look e2e/clock.e2e player-screens`: 20 passed, 4 failed, the guest tests.
- That move put the pointer over a result row, whose shaded fill left the quiet ink at 4.46 to 1 (`e2e/offbeat-look.e2e.ts`); the card's quiet ink went from `#6b5444` to `#5f4a3b` (5.28 to 1 on the shaded row).
- After that colour change and the review's fixes: `npx playwright test offbeat-look e2e/clock.e2e player-screens` 20 passed, 4 failed (guest), then `look-bands offbeat-look` 4 passed, 2 failed (guest).
- The `reviewer` agent's blocking findings are fixed (DESIGN.md's line cites into `radio.module.css`, two comments in `clock-game.tsx` that still named the album); the rest are in ROADMAP's "Next revision".
- Pictures at 1280 × 720 and 390 × 844, light and dark: `/mnt/project-files/game-screens/looks-*.png`.

### Removes
`src/app/album.tsx`, `album.module.css`, `doodle.tsx`, `doodle.module.css`; `look-fonts.ts`'s `gochiHand` (`--font-album`; Gochi Hand stays for Live) and `caveatBrush` (`--font-doodle`) with `src/app/fonts/CaveatBrush-latin.woff2` and its licence; `clock-game.module.css`'s album pen underlines; `e2e/looks.ts`'s `data-doodle` and `data-album` marks and its default mark. `album-step.ts` and `ALBUM_STEP_POINTS` stay, as the lamps read them; their name is the album's still (ROADMAP, Next revision).

### Source diff
| Source says | We built | Why different |
|---|---|---|
| The mock draws no start card, result or Today band | Each drawn from the play screen's parts | The human's "yes sir" to the new looks there; pictures shown before merging |
| 20o-3: Speed Dial's band a strip of its album, Fragments' of its doodle | Strips of the radio and the cut paper | The looks they were strips of are gone |
| The radio's plate is dark glass | The start card's and result's band keeps the game's navy, a brass line round it | Answer 139: the band is the game's colour (`e2e/today-games.e2e.ts`) |
| The cream sheet is one colour by day and night (44b) | The same; only the backing paper darkens | As paper is (44b) |

## 44e, the presets: each question's score kept on the set
**Status:** done, PR 423, merged.

The human, 2026-12-26: "maybe when u switch the question for speed dial it keeps a score somewhere of what the previous questions got u score wise and number of hits so it builds as u keep playing".

**Who uses this:** every Speed Dial player past the first question. **What breaks without it:** Next question clears the bands, so what the question just left earned is gone from the screen until the result; only the run's total stays.

**Source:** the human's words above; `docs/research/mocks/44a/big-screens.html`, Speed Dial's setup C, for the set it sits on. The mock draws no such row: where it sits and how it looks is this ticket's judgement (the coordinating session passed on "go ahead with what you'd recommend and show jason the result" for small look choices), shown to the human in pictures before the merge.

**Assumptions:** "hits" are the answers that landed on a question; "somewhere" is the radio set, which holds the rest of what a question earned; the question in play counts too ("it builds as u keep playing"). No server change: the run's state already carries every answer with its question and points (`src/game/clock-state.ts`, `ClockAnswer`).

### Acceptance criteria
1. In play the set shows a row of presets between its scale and its bands, one a question of the run, numbered.
2. A question already left shows its points and its hits, lit in that question's own first colour (44d, criterion 8), and keeps them on every later question.
3. The question in play shows its points and hits as they build, lit in its colour, and is marked as the one in play (a brass rim; `aria-current`).
4. A question not reached is unlit and shows its number only; a screen reader hears "not reached".
5. A reload shows the same row. Nothing is covered and every text is at 4.5 to 1, at phone and desktop size.

### Numbers
| Number | Where | From |
|---|---|---|
| "pts" for points | a preset | this ticket's judgement: three presets fit a 390px phone on one line each only with the short word |

### Plan
1. The checks first, in `e2e/offbeat-look.e2e.ts` → verify: `npx playwright test offbeat-look` fails on the presets.
2. `Preset`, the row in `RadioSet` (`src/app/radio.tsx`), its styles, and the play screen passing each question's sums (`src/app/clock-game.tsx`) → verify: the same test passes at both sizes.

### Evidence (2026-12-26, the cloud container, local stack)
- `npx playwright test offbeat-look -g "start card"`: passed at desktop and phone size, with the presets read before the first Next question, after it, and after a reload (criteria 1 to 5; the test's contrast and covered checks read the whole look).
- Pictures: the human's project files, `game-screens/tally-desktop.png` and `tally-phone.png`.

### Removes
Nothing: a new row on the set.

### Source diff
| Source | Built | Why |
|---|---|---|
| The mock's set has no presets | A row of presets between the scale and the bands | The human asked for it after the mock |
| "score wise" | "85 pts" | The full word wraps on a phone |

## 44f, the start screens, one size, and Fragments' ending
**Status:** done (PR 437, merged 2026-12-26 on the human's "fragments should be on one line otherwise ye", once the name was on one line, on a phone three by three as they asked next, and the checks had passed).

**Source:** the human, 2026-12-26, with a picture of Fragments' start card: "this screen is not detailed/stylistic enough ( just looks like the front card) and a different size than the card for tilt and the other game. all 3 should be stylized and the same size"; then "also the ending screen of fragments looks too much like the starting card on the front page, make it look similar to the start page as well". Their standing words on size and buttons: "if it's in the same like area of the screen, I want it to be the same size, roughly" (2026-12-24), "All buttons should be on one line" (2026-12-26), and on the day, "it should be somewhere on the screen that shows one time" (2026-12-24). The three looks' own parts: the mocks `docs/research/mocks/44a/big-screens.html` (setups B and C) and `docs/research/mocks/m28/balance.html`. No mock drew these screens, so how each is laid out is this ticket's judgement, shown to the human in pictures before the merge. WCAG 2.2 1.4.3 and 2.3.3 (SOURCES.md).

**Who uses this:** every player of the three daily games, before each run, and every Fragments player after one. **What breaks without it:** the start screens are three sizes, two of them a copy of Today's card inside a frame, so the game's look only starts once Start is pressed.

**Assumptions:** "the other game" is Speed Dial. Only what is drawn changes: how a run starts, is judged and ends is not touched, so no TLA+ model is rechecked; no migration. Fragments' play screen and its motion are another session's (PR 435).

### Acceptance criteria
1. The three start screens are one card, the same width and height as each other at phone and desktop size.
2. Each has its game's name drawn in its look (lit on the radio's glass; cut from puzzle pieces, on one line on a wide card and three by three on a tall one; painted on Tilt's blocks), the rules, then Start and How to play, one size, side by side.
3. Fragments' ending is the same card: the points as pieces on the same blue table over the same cream sheet, then what made them and the rounds, each word in its pieces.
4. Every text is at 4.5 to 1 in the light and the dark version, and no decoration covers what is read or pressed.
5. What the screens said they still say, to a screen reader too, but the date, which the start cards and Fragments' ending no longer carry.
6. Each start screen's name moves once as it opens, and nothing on these screens moves with Reduce motion on.

### Numbers
| Value | Used for | Origin |
|---|---|---|
| Card at least 580px tall, 500px from 540px of card; 24px corners; changes at 540px and 760px of card | the one size | this ticket's judgement: the height the longest rules (Speed Dial's) and its drawing need at each width; 24px is the radio's corner |
| Start and How to play 48px tall, 400px across both at most | the buttons | this ticket's judgement |
| Name blocks 1.9 times a block's size, at 104 and 256 of 360 (`NAME_AT`) | Tilt's drawing | this ticket's judgement: two words' blocks fill the board without touching |
| 24 flags 40 apart, 28 wide, 32 deep, on a string at 14 sagging 13 over 240 (`FLAG`); the spare blocks' places (`LEFT`, `RIGHT`) | Tilt's drawing | this ticket's judgement |
| Loose pieces 74 to 94 units, turned up to 30 degrees either way, 20 of room for their knobs (`LYING`) and their places (`LOOSE`) | Fragments' drawing | this ticket's judgement: about a letter piece's size (84), and clear of the heading and the words at both sizes |
| The name in one row, 820px at most; "rag" yellow | Fragments' drawing | the human, 2026-12-26, of two rows, FRAG over MENTS: "fragments should be on one line otherwise ye"; 820px is a piece at about its drawn size; "rag" is a word's letters inside a word, the game's rule |
| The name's block: 3 across, pieces 96 by 88 with corners up to 7 off the square, 13 apart and turned up to 4 degrees before they snap, 16 of room (`BLOCK`); 76% of the table, 300px at most; the row in its place from 540px of card | Fragments' drawing on a tall card | the human, 2026-12-26: "well if its vertical would it be too much work to have it be like fra gme nts vertical column 3x3 style"; the piece sizes are this ticket's judgement from a row's (`PIECE`), and 540px is where the card turns wider than tall (its own height, above) |
| The name 2.875rem, 3.5rem and 4.5rem (13.4% of a card narrower than a phone's 343px); the bold line 1.25rem and 1.5rem; the buttons 1.0625rem; the keys' words 3.8% of a narrow card | type (`src/app/font-sizes.test.ts` lists the file) | this ticket's judgement: the name is the drawing's title, as large as its place holds on one line at 320px and up; the buttons' is the kit's main button's |
| 1.1s after 0.2s, with a small overshoot, from -135 degrees (dial), the scale's low end (needle) and -9 degrees (board); at rest the needle at 56% and the dial at 24 degrees | one move as a start screen opens | this ticket's judgement: Tilt's board takes 0.8s in play, slowed so it is seen from the first paint; -135 is the dial's low end (44c), 56% is under the scale's 100, and 24 its turn there |
| Dial 84, 124, 150px; loudspeaker 84px tall or 170px wide; glass grid 19px | Speed Dial's drawing | this ticket's judgement: they fill the card at each width |
| The ending's points 340 by 148px at most; a round's word 62px tall; scissors 76 and 104px | Fragments' drawing | this ticket's judgement: a word of 12 letters and its points share a 343px line |
| Scene at most 248px tall; spare blocks 128 by 139px, 5% in | Tilt's drawing | this ticket's judgement: what is left of 500px over the words |
| A 600 by 60 line in steps of 6 (`FRONT`); 88 to 108 by fours (`FRONT_NUMBERS`) | Speed Dial's drawing | the set's line (`WAVE`) held still; 44c's scale |

### Plan
1. The shared card (`src/app/start-card.tsx`) and the three drawings (`radio.tsx`, `cut-paper.tsx`, `toy.tsx`) → verify: `npx tsc --noEmit`, `npx eslint src/app e2e`.
2. Fragments' ending on it (`substrings.tsx`) → verify: `npx playwright test fragments-look e2e/play2`.
3. The tests hold criteria 1 to 4 (`e2e/today-games.e2e.ts`, "all three one size"; the two look files) → verify: `npx playwright test today-games offbeat-look fragments-look`.

### Evidence (2026-12-27 UTC, the cloud container, local stack)
- `npx tsc --noEmit`, `npm run lint`: clean. `npm test`: 4046 passed. The browser tests build the app (`next build`) first.
- `npx playwright test fragments-look offbeat-look today-games how-to-play buttons tilt.e2e e2e/play2 --grep-invert guest`, both sizes: 60 passed, 2 failed, the size check, which read a page before its comments column was in; it now polls: 2 passed.
- Before the review's fixes, `offbeat.e2e fragments-test-run e2e/clock.e2e look-bands e2e/look.e2e polish controls-and-state calm player-screens paused-note feel first-reads`: passed, but the guest tests, which can't run in the cloud (the bot check's host is blocked); CI runs them.
- The three cards measured at 23 window widths from 320 to 1920px: the same width and height as each other at every one, and nothing wider than the window.
- The `reviewer` agent's blocking findings are fixed (the card's height followed the window, not the card, so sizes drifted from 768 to 851px; How to play's text was centred; "Missed" in play had moved; tests for Reduce motion and for Tilt's drawing; the records here and in DECISIONS.md); the rest are in ROADMAP's "Next revision".
- After the name went on one line, and three by three on a tall card: `npx playwright test fragments-look today-games --grep "wear cut paper, light|one card" --grep-invert guest`, both sizes: 6 passed, the one-size check at 820, 1200 and the test's own width among them. Fragments' card measured 273 by 580px at a 320px window, 343 by 580 at 390, 513 by 580 at 1200 and 593 by 500 at 1280, as before. After main's Tilt change was merged in, `tilt.e2e` at desktop size: 11 passed; `npm test`: 4046 passed.
- Pictures: the human's project files, `game-screens/start-screens/`.

### Removes
`radio.tsx`'s `Bands`; `cut-paper.tsx`'s `Sample`, its `sheet` option and `.leaf`; `toy.tsx`'s `StartBalance`; the band and the big score on Fragments' own screen (`substrings.module.css`, `.big`, `.go`, `.onSheet`); `clock-game.module.css`'s intro and rules; `tilt.module.css`'s and `game.module.css`'s `.start`.

### Source diff
| Source | Built | Why |
|---|---|---|
| The mocks draw no start screen or ending | Each drawn from its game's own parts | The human asked for them after the mocks |
| M20 answer 83: a start card opens with the band, its name and day | The name drawn in the look, no band and no date | "just looks like the front card"; the date is to show in one place |
| M20 answers 55 and 57: a result opens with the band and the big score, 30px, popping in | Fragments' ending has the points in pieces, larger, that snap together; Speed Dial's keeps both | "the ending screen of fragments looks too much like the starting card on the front page" |
| M14 answer 40: How to play under Start, smaller | Beside it, one size | The human's later words on sizes and one line |
| 44d, criterion 2: the look a slab round a cream card | On a start screen and Fragments' ending the look is the whole card; Speed Dial's and Tilt's results keep the slab | The human asked for the start screens and Fragments' ending only |
| 44d, criterion 4: the points on a yellow strip, each round's letters on a yellow scrap | The points as pieces, each round's word as pieces with its letters in yellow | "make it look similar to the start page as well" |

## 44g, Today's cards all in their looks, and new game icons
The human, 2026-12-27: "lastly the cards on the carousel should be the themed ones, not just this barebones looking card we rotated those out. and same with the game icons for like these ones i linked in screenshot, we can do nicer ones that look like the games now." The screenshot shows the three games' 24px icons.

- Used by: every signed-in player, on the first page they see, and wherever a game is shown by its icon.
- Breaks without it: Today shows three white cards with a strip of the look on top, and icons of games that have looked different since 44b and 44c (answer cards, a broken tile).

**Assumptions.** "The themed ones" are the start screens' cards (44f), which the human had just approved; that is a reading, not their words. The screenshot's icons are the ones to redraw everywhere they appear. The signed-out front page's tiles are not the carousel, so they keep their pictures and get only the new icons. The card for a day with no puzzle, and the one shown while a day loads, are the same card as Speed Dial's on Today, so they wear the radio wherever they show (Today, `/play`, the signed-out front page).

### Acceptance criteria
1. Each game's card on Today is its look all over, with the start screen's drawing and its name in it, one size for the three, light and dark, every text at 4.5 to 1 and nothing drawn over what is read or pressed (`e2e/look-cards.e2e.ts`).
2. The arrows stay on the card, cover none of its words or buttons, and can be seen on every look (`e2e/today-games.e2e.ts`).
3. A card's drawing moves once as it comes to the middle, then stops (Tilt's bird and ball don't idle there), is still at the side, and doesn't move with Reduce motion on (`e2e/look-cards.e2e.ts`).
4. Each icon is a picture from its game's look on a ground of its own, one size (`e2e/look-cards.e2e.ts`, `e2e/me.e2e.ts`).

### Numbers
| Value | Used for | Origin |
|---|---|---|
| Drawing 176px tall (`--stage`); name 2.75rem, 9.6% of a narrow card | the cards | this ticket's judgement: the glass, the pieces and the board are readable at it, and the chips, both buttons and the countdown still fit a phone's screen under it; 9.6% keeps "Fragments" and "Speed Dial" on one line at 320px |
| Space 10px between the lines, 14, 16 and 18px round them | the cards | this ticket's judgement: room for the chips, both buttons and the countdown under the drawing |
| Dial 64px, 104px from 440px of card; every other scale number under 300px of card | Speed Dial's drawing | this ticket's judgement: from 440px there is room for the larger dial beside the name; six numbers don't fit under 300px |
| `viewBox` 0 92 360 173, scene 154px tall, the floor at 264; flags 640 by 48px | Tilt's drawing | this ticket's judgement: the part of 44f's scene from the string of flags to the floor, with the tower's box left out |
| Arrows `#ffffff` with `#1a1a1a`, `#e4e4e0` under the pointer; at the middle of what is under the drawing | the arrows | this ticket's judgement: the theme's own colours were lost on a dark look; 17.4 to 1 |
| 1.5 of the arrow's edge gap clear of words | the arrows | this ticket's judgement: both buttons still fit on one line between them at 390px |
| Grounds `#7a4a2b`, `#3b6a8f`, `#f4a88b`, `#1a1a1a`, corners 6.5 of 24; the drawings' own shapes | the icons | the looks' own wood, table and room; 6.5 is this ticket's judgement |
| 2.5rem | the icon on Me | M20 20n-10, unchanged |

### Plan
1. The cards (`banner.tsx`, `start-card.tsx`, the three looks' `small`) → verify: `npx tsc --noEmit`, `npx playwright test look-cards`.
2. The arrows (`today-cards.module.css`) → verify: `npx playwright test e2e/today-games`.
3. The icons (`emblem.tsx`, `game-icons.tsx`, `me.tsx`) → verify: `npx playwright test look-cards e2e/me.e2e`.

### Evidence (2026-12-27, the cloud container, local stack)
- `npx tsc --noEmit`, `npx eslint src e2e`: clean. `npx vitest run` without the db tests (no SQL changed): 4046 passed.
- `npx playwright test today-games e2e/today.e2e offbeat-look fragments-look e2e/me.e2e e2e/look.e2e calm feel how-to-play first-reads text-size boards tilt.e2e polish screen-readers e2e/feed e2e/themes controls-and-state --grep-invert guest`, both sizes, on the built app: 140 passed, 4 failed. All four held the old card or icon: the chips in the theme's ink, a side card's score popping, and Me's colour block (at both sizes). They now hold the new ones, and passed when run again with the rest of `today-games`.
- `npx playwright test look-cards`: 3 passed. The guest tests can't run in the cloud (the bot check's host is blocked); CI runs them.
- The `reviewer` agent's blocking findings are fixed: Tilt's bird and ball idled without end on Today, a test of Me's icon held the old block, and three lines of DESIGN.md were stale. The rest are in ROADMAP's "Next revision".
- Looked at 320, 390 and 1280px, light, and 390px dark, and with a run going. Pictures: the human's project files, `game-carousel/themed/`.

### Removes
`banner.tsx`'s `Band`, `BAND_LOOKS` and `Banner`'s `page`; each look's `BAND` and `BandArt` with their styles (`.todayBand`, `.bandDial`, `.bandScale`, `.bandScrap`, `.band*` of `toy.module.css`); `game.module.css`'s card and look-band rules; the game's colour behind an icon (`game-icons.module.css`) and Me's block (`me.module.css`, `.block`, `.plum`, `.teal`); `e2e/look-bands.e2e.ts`, now `e2e/look-cards.e2e.ts`.

### Source diff
| Source | Built | Why |
|---|---|---|
| M20 answers 138 and 139, 20o-3: only the band on Today wears the look, on the game's own colour; the card is Plor's | The whole card is the look, with no band | "the cards on the carousel should be the themed ones, not just this barebones looking card" |
| 20o-3: Today asks for no look's font | It fetches one, 10.6 KB, shared by the three | The name is part of the look |
| M20 answers 76 and 100 to 103: the emblems, white lines with one yellow on the game's colour, picked from drawings | A picture of each game's look on its own ground; the human has not picked these from drawings | "we can do nicer ones that look like the games now" |
| M20 answer 115: on Me the emblem stands in a block of the game's colour with an ink edge | The emblem alone, at the same 2.5rem | It brings its own ground |
| The human, 2026-12-25: the arrows large and on the card | Still, but beside Play in place of the card's middle, and white in every theme | At the middle they stood on the drawing's edge |

## 44h, the signed-out front page's tiles in their looks
The human, 2026-12-27, of 44g and its offer to do the same here: "good to merge, and theme the logged out front page and automerge it after".

- Used by: everyone who opens Plor without an account, and every signed-out player.
- Breaks without it: the first page a visitor sees shows the games as flat tiles in looks they no longer have.

**Assumptions.** "Theme the logged out front page" is its three game tiles, which is what the offer named; the headline, the board and the live rows stay.

### Acceptance criteria
1. Each tile is its game's card as Today draws it, with its one line, Play and How to play; the day stays on the page once (`e2e/guest-play.e2e.ts`, "the signed-out front page is the logo ...").
2. Every text on it is at 4.5 to 1, one Play is raised, every Play is as wide, and a press on the drawing goes where Play does (the same test).
3. The three are one size at every width (`e2e/today-games.e2e.ts`, "signed out, the front page's three tiles ...").

### Numbers
| Value | Used for | Origin |
|---|---|---|
| Play 120px wide at least, 10px from How to play | the buttons | this ticket's judgement: both fit on one line at 320px |
| Play's fill under 10% black | under the pointer | this ticket's judgement |
| The radio's line 40px tall at most from 540px of card | Speed Dial's drawing | this ticket's judgement: at 60px (44f) a tablet's wide tile grew the glass past the 176px stage |
| Flags 960 by 72px from 640px of card | Tilt's drawing | 44f's size; the smaller string ends before a wide tile's edges |

### Plan
1. The tiles (`front-page.tsx`, `banner.tsx`'s `Banner`) → verify: `npx tsc --noEmit`, `npx playwright test guest-play --grep "front page is the logo"`.
2. Wide tiles (`radio.module.css`, `toy.module.css`) → verify: a picture at 820px.

### Evidence (2026-12-28 UTC, the cloud container, local stack)
- `npx tsc --noEmit`, `npx eslint src e2e`: clean.
- `npx playwright test` over the files that open the signed-out front page or draw these cards (`guest-play covers look-cards today-games text-size paused-note offbeat-look first-reads logo`, their tests on them), both sizes, on the built app: 25 passed, the front page's own among them; 3 failed at Start, which needs Cloudflare's bot check, blocked in the cloud. CI runs those.
- The `reviewer` agent's blocking findings are fixed: How to play's panel took the buttons' no-wrap and margin, Tilt's colour was left with no use, and stacked tiles could differ in height. A test now opens the panel on a tile, and Tilt's tile is checked with the others.
- Looked at 320, 390, 820, 940 and 1280px, light, and 390 and 1280px dark. Pictures: the human's project files, `front-page/themed/`.

### Removes
`src/app/front-art.tsx`; the tiles' own colours, heading, picture and button styles (`front-page.module.css`, `.tile`, `.head`, `.art`, `.foot`, `.main`); Tilt's colour, which only its tile still used (`--tilt`, `--on-tilt`, the kit's `.tilt`, `gameColour`'s line and its test in `colors.test.ts`).

### Source diff
| Source | Built | Why |
|---|---|---|
| M27 27b, the human, 2026-12-24: "the color should kind of be the entire tile", with a picture in white and yellow | The look is the entire tile | "theme the logged out front page" |
| M20 answer 100: the emblem before the name on a tile | None | The name is the drawing, as on Today |

## 44i, Speed Dial's bands say what they sort, and its clock is a dial
**Status:** done (PR 445, merged on the human's "good to merge", 2026-12-27, once its checks passed).

**Source:** the human, 2026-12-27: "for speed dial, the channels need to be a bit more informative rn its mostly just flavor like it should be clear that its for diff rarities (of course u can still have flavor, doesnt ahve to be just like rare uncommon common) but at least make it obvious that its to categorize it, make it just a little more informative and stll playful. for speed dial when playing the game, on the left side like its a bit plain like the timer is just a plain number rn maybe it can be displayed as a dial and the overall layout like the 3/3 question looks just not polished." Their standing words: on the MHz, "it should be like a HZ range for each of the tiers (just for flavor)" (2026-12-25); on rarity, "different color symbols, not just text" (2026-12-25). WCAG 2.2 1.4.3 and 2.3.3 (SOURCES.md). No mock drew these, so the shapes and the three names are this ticket's judgement, shown to the human in pictures before a merge.

**Who uses this / what breaks without it:** every Speed Dial player. Without it a new player reads Top 40, B-Sides and Pirate Radio and can't tell that they sort answers by how rare they are.

**Assumptions:** only what is drawn changes: how a run starts, is judged, timed and ends is not touched, so no TLA+ model is rechecked; no migration. The tiers' points stay out of the screen's code (M23 23d, Numbers): a band adds up what its own answers paid, as the server sent it.

### Acceptance criteria
1. Each band says in words which answers it holds, has one, two or three stars by its tier, and shows what its answers paid on the question in play; the start card's three keys carry the same stars, names and tiers.
2. The MHz stay, for flavour: the bands' edges are numbered under the scale and each answer keeps its own.
3. The clock is a dial beside the question with the seconds in its middle; its hand runs down with them, goes up when an answer adds time, and waits at its end with more than 180 seconds; the last 20 are marked red.
4. The question's place, the lamps and the points are one strip; nothing moves when the clock loses a digit.
5. The timer still reads "NN seconds left" to a screen reader; every text is at 4.5 to 1 in both versions; nothing moves with Reduce motion on; at 1280 × 720 the screen needs no scroll.

### Numbers
| Value | Used for | Origin |
|---|---|---|
| 0 to 180 seconds over 270 degrees; a mark every 10, a number every 60 | the dial's face | 180 is the clock's start (`private.clock_start_ms`; the human, 2026-12-25: "I would say 3 minutes"), used only to draw: more time waits at the end; 270 is the tuning dial's (44c); the marks are this ticket's judgement |
| The last 20 seconds red | the dial | this ticket's judgement: a mark of the face wide enough to be seen coming; the plain bar's 5 was mock D's for a 20-second round |
| 200 units across, line at 84, marks 74 to 69 or 65, numbers at 57, the hand 22 long from 8 in | the dial's drawing | this ticket's judgement |
| 190px in two columns; 132px, or 38% of a narrower card, on a phone; no numbers on the face under 170px | the dial's size | this ticket's judgement: the box stays above a phone's keyboard, and no number is under 11px |
| A 9-unit line, a hand 12 wide, a 4px rim, the number 26% and its words 7% of the dial's width (11px at least), the words 13% up from its foot | the dial's drawing | this ticket's judgement: the rim is the set's (44c) |
| 1s even, 0.5s with a spring when time is added | the hand | the number's own second; the set's dial's spring (44c) |
| Stars 14px on a 60 by 32px label | the bands | this ticket's judgement |

### Plan
1. The bands and the start card's keys (`radio.tsx`, `radio.module.css`) → verify: `npx playwright test offbeat-look` (criteria 1, 2, 5).
2. The dial (`clock-dial.tsx`, `clock-dial.module.css`) and the card's layout (`clock-game.tsx`, `clock-game.module.css`) → verify: `npx playwright test offbeat-look controls-and-state e2e/clock.e2e` (criteria 3 to 5).

### Removes
The names Top 40, B-Sides and Pirate Radio and the MHz in the bands' heads; Speed Dial's use of the shared `Countdown` and its styles (`clock-game.module.css`, `.clock`); the pill round the points; the count's own row (`.last`).

### Evidence (2026-12-27, the cloud container, local stack)
- `npx tsc --noEmit`, `npx eslint src/app e2e`: clean. `npm test`: 4046 passed.
- `npx playwright test offbeat-look e2e/clock.e2e controls-and-state --grep-invert guest`, both sizes: 30 passed, 3 failed: `offbeat-look` twice, which looked for the card one level too low in the page and then read the dial's number against the card, not its glass (now its CSS background), and "many answers" once, a reply cut off by the test's own reload. Run again after the fixes: all passed (criteria 1 to 5).
- `text-size screen-readers feel how-to-play buttons player-screens paused-note e2e/play.e2e e2e/play2 calm --grep-invert guest`: 58 passed. The guest tests need the bot check's host, blocked in the cloud; CI runs them.
- The `reviewer` agent's blocking findings are fixed (a race in the new dial test, the unused `--radio-pen`, this section, numbers and DESIGN.md cites).
- Pictures: the human's project files, `game-screens/speed-dial-44g/`.

### Source diff
| Source | Built | Why |
|---|---|---|
| The mock's clock is a number and a bar (setup C) | A dial | The human, 2026-12-27 |
| The mock's names, Top 40, B-Sides and Pirate Radio | Overplayed, Underrated, Unheard Of | The human, 2026-12-27: each name now says how often its answers are given |
| 44c: the question centred over the clock | At the card's left, the dial at its right | The two are one row, and the box stays higher on a phone |
