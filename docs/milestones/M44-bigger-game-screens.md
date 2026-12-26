# M44 — Offbeat and Fragments fill the screen

**Status:** (Numbered M43 until 2026-12-26, when the admin ticket merged under that number first.) 44a, the mock, is done: after six rounds the human picked what to build (answer 7, "yes"): Speed Dial as the radio, Fragments as cut paper. 44b (Fragments) is built and in review; 44c (Speed Dial) is not started.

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

## What is settled, and what is asked
- Settled by the mock the human said yes to: which setup each game takes; Fragments shows the rounds' list in play (letters of rounds to come stay hidden); the radio starts each question with clear bands.
- The name: Speed Dial, the human's (answer 5). The rename in the app is another session's work and not this ticket's.
- Whether the new looks also take each game's start card, result and card on Today: yes, after the play screens. That was the project's coordinating session's choice (2026-12-26), told to the human, who can say otherwise; it is not the human's own word.
- For 44c, to ask before it starts: whether the radio gets anything for 100, 175 and 250 points, as the album's page does now.

## Sub-tickets
- **44a, the mock** (PR 401): done.
- **44b, Fragments in play as cut paper:** the play frame's page as blue paper, the word as pieces that land as typed, drop when deleted and snap when it counts, the bonus piece, the letters and the rounds on a cream sheet beside it; two columns from 760px of its own width.
- **44c, Speed Dial in play as the radio:** the question, clock and box on one card, the radio beside it with its screen, dial, needle and three bands.
Each gets its acceptance criteria, numbers, plan and removes written here before its code.

## Out of scope
- The length of Offbeat's clock (its own change, 2026-12-25) and the signed-out page (M27 27c).

## Acceptance criteria, Numbers, Plan, Removes
44a: the mock opens with no page error at 1280 × 720 and 390 × 844 and its computer size needs no scroll (run 2026-12-26: no error; 670 of 670px). It removes nothing: no file in `src/` is changed. 44b's and 44c's are written before their code.

## 44b, Fragments in play as cut paper
**Status:** built, in review.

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
