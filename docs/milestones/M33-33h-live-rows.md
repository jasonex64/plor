# M33 33h — The Live page: a row a game, and titles drawn by hand

**Status:** built and merged (PR #433), on the human's picks from the mock (`docs/research/mocks/33h/`). The word to merge, of the built page's pictures: "ok looks good" (human, 2026-12-26). No migration.

## Goal
Each live game sells itself in a whole row of the Live page, under a title drawn for it, and says how it is played before anyone makes a room.

## Who uses it / what breaks without it
- Used by: anyone on the Live page or the signed-out front page, which shows the same tiles, choosing a game or typing a friend's room code.
- Breaks without it: nothing stops working. A visitor can't find out what a live game is without opening it, and Biggest Fan's name is plain text in a font.

## Source
- The human, 2026-12-26, with the title of the game PEAK (rough hand-cut letters, a mountain standing in the A): "each game should take up the entire row instead of just a single card. the join a room shouldnt be a card but a simple section on the top where you can enter a room code. the cards should be a bit more detailed and playful and show the flavor of the game, and there should be an option to look at a how to play/what the game is about. and then for biggest fan, the title i dont want it to just be a typed font all one thing. it should be a handdrawn font and it should have like a bit of a motif like this example the A looks like a mountain. this should also apply to the overthrown game as well it should have a motif about a crown and/or/ hidden stuff. for favorite things maybe a heart motif, scrbble/writing, or star etc."
- The human on the boss game's tutorial, 2026-12-26: "more of a slideshow"; on words, the same day: "please get rid of all subtext everywhere."
- The rules shown: `M33-favorites-live-game.md`, "The match" and "Rules of the cards"; `M36-planted-live-game.md`, Scoring.
- The looks: `src/app/live/crayon-lines.ts` and `src/app/live/planted/planted.module.css`.

- The human, of the first mock, 2026-12-26: "i dindt need the font from overthrown to look like peak, just the idea of having the motifs. please redraw that but the other two look okay but i would try not to have too much text as it distracts from the visuals of the thing. like for biggest fan, the cards shouldnt have words on them maybe it can have some scribbles/etc. idk how ur gonna do it for planted though. also im not the biggest fan (hah get it) of the font used for the first card because its really blocky compared to the actual text/look of the game. good start though"

- The human, of the second mock, 2026-12-26: "the first one looks too close to just like a normal font u can get. otherwise it looks good, except the plant motif in the second card isnt integrated seamlessly enough it kind of sticks out in an odd way. either make it a bigger part of the card or more subtle. overthrown looks okay except im not sure if it will blend well considering the actual art style of the game now that i think about it"

- The human, of the third mock, 2026-12-26: "now you've gone too far with the biggest fan thing, too many motifs and the issue was with the word "biggest" rather than the fan. actually the first iteration was the best so far"

- The human, of the fourth mock's two Biggest Fan titles, one above the other, 2026-12-26: "bottom looks better" (the coloured FAN).
- The human, of the vine, 2026-12-26: "for planted the plant is too big now :c maybe dont have a plant motif at all and just have like a sneaky one". Then, of A (the red word as a sneaky guy looking over the strip) and B (a small leaf on the pumpkin's stem and a red ring round the word): "no lets go B for planted".

## Readings Claude chose
1. "favorite things" is Biggest Fan, which was called Favorites.
2. Planted keeps its cut-out letters: the human asked for those (2026-12-25), and they are not one font.
3. How to play is a slideshow of four pictures with a sentence each, in the game's own look, opened from the row.
4. Overthrown isn't on the page until it can be played. Its title is drawn here for M47 to take.
5. The room code and the rows are the signed-out front page's too, as the tiles were: it shows the same component.

## The design
- **Room code:** one line on the page's own ground: the label, four boxes, Join.
- **A row:** the title, one line, the player count, Play and How to play on the left, the game's scene on the right; on a phone the scene comes under the title.
- **Biggest Fan:** hand-cut dark letters rubbed in with crayon, over FAN in blue, red and yellow. Two motifs only, a crayon for the i and a heart in the A, over one scribbled line. Scene: a fan of cards with doodles and scribbles, two crayon faces, stars and hearts.
- **Planted:** a clipping whose print is only bars and lines and a pasted strip with one red word, with a red ring round it. The photo's pumpkin has a small leaf. The ink bottle watches and the notepad sweats.
- **Overthrown:** fat round blocks with one ink line, a lit cream face and a wooden side, as its arena and platform are drawn (`docs/research/mocks/47a`, branch `claude/project-thread-rhd4ax`). The arena's own crown is the W, knocked askew, and a dot-eyed purple cat hides in the first O. Checked on that mock's lobby.
- **No words in a picture:** a row's words are its title, one line and its buttons.
- The titles are shapes, written by `titles.py`; no font is added to the app.

## Acceptance criteria (for the build)
- [x] `/live` shows a row for each game at 390, 768 and 1280px, nothing scrolls sideways, and no button or line wraps (`e2e/shell.e2e.ts` and a new check).
- [x] A whole code opens the room; Join waits for four letters.
- [x] How to play opens by keyboard and pointer, Escape closes it, and focus goes back to its button.
- [x] A screen reader hears each title as the game's name.
- [x] With reduced motion set, nothing in a row moves.
- [x] The rooms' own front page wears the new Biggest Fan title too.

## Out of scope
- Overthrown's row, and its mock's files (M47). The daily games' screens.

## Numbers
| Value | Used for | Origin |
|---|---|---|
| 3 to 8, 4 to 8 | players | `src/config/tunables.ts` |
| +1, +2, +3 | what a word pays in How to play | `src/config/tunables.ts`, `PLANTED_VALUES` |
| every size and place in a scene | the drawings | the mock's own |
| 480px and under: 38px boxes, 8px and 4px gaps; 320px and under: 32px boxes, 14px label, 10px in Join | the room code's line on a phone | measured: with them the line fits a 320px window, without them Join is cut off |
| 300px and under: 14px beside a button's words; windows to 360px: 12px in How to play | two buttons on one line | measured at 320px |

## Plan
1. The mock → verify: no sideways scroll and no line cut at 360, 390, 768 and 1280px, light and dark (done, Evidence).
2. On the human's picks, build it in `src/app/live-games.tsx` → verify: the criteria above.

## Removes
The join card, the tiles' pictures (`FanArt`'s still one, `ClippingArt`, `CrayonFace`), the tile grid's styles, the crayon-hand name on the rooms' front page, and the title versions the human didn't pick.

---
## Evidence
The mock, in Chromium at 360, 390, 768 and 1280px wide and at 1280px in dark (2026-12-27): page width equal to the window's at every size, none of the lines, buttons or player counts cut, no script error; "kx1zb" typed gives "KXZ" with Join off, "kxzb" turns Join on.

The build, 2026-12-27, a built app on the local stack:
- `npm test`: 98 files, 4,046 tests passed. `npm run lint`: 0 problems.
- `e2e/live-page.e2e.ts` (new), at 1280 and 390px: rows as wide as the page's column with nothing cut off, Join off until four letters and "kx1zb" opening `/live/KXZB` by keyboard, both How to plays by keyboard and pointer with focus given back, nothing moving under reduced motion. All passed.
- `e2e/polish.e2e.ts` (no sideways scroll, no button or name on two lines, 320 to 1440px, `/live` among them), `live-friends`, `planted`, `look-bands` and `shell` passed.
- `shell.e2e.ts` first failed on a sign-in button that never stood still: the red ring, drawn by a growing line, made the browser repaint every frame. The ring and the leaf now move without repainting, and it passes.
- The browser tests that need Cloudflare's bot check (guests, most of `live-rooms`) can't run in the cloud container; CI runs them.
- The `reviewer` agent, 2026-12-27: three blocking findings, fixed (a class name nothing defined, a check that couldn't see cut text, numbers with no origin); the rest fixed or in ROADMAP's Next revision.

## Source diff
| Source | Built | Why |
|---|---|---|
| The mock's Planted title, letters coloured by hand | the rooms' own cut-out letters (`Ransom`), smaller, so all seven fit | one title for the game, not two |
| How to play in the mock has a dot a picture | "1 of 4", as the daily games' panel | the site has one How to play panel (`src/app/how-to-play.tsx`); this gives it pictures and a look |
| The mock's red ring is drawn round the word by a line that grows | it lands on the word, a little large and turned, then settles | a growing line repaints the page every frame, which set the sign-in button above it on the front page shaking |
| The mock's Overthrown title | not in the app | the game isn't live; M47 takes it |
