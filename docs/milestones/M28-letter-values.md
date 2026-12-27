# M28 — Game 3: Tilt, the letter-values game

**Status:** 28k, the scoring said where it matters (answer 23), is built and merged (#419, 2026-12-25); no migration. Before it: 28j, a limit of 20 guesses and easier days (answers 21 and 22), is built and merged (#417; the human, on a card: "Yes, merge when green"), with one migration (one new function, four functions and two views replaced, one grant). Before it: 28i, every paid miss reveals a letter (answer 20), is built and merged (#416, 2026-12-25; answer 21), with one migration. Before it: 28h, letters worked out from the totals, given letters as blocks and a bird that looks around (answers 16 to 19), is built and merged (#403, 2026-12-25; answer 19), with one migration. Before it: 28g, sounds (answers 13 to 15), is built and merged (#373, 2026-12-25; the human, on a card: "Yes, merge when green"); no migration. Before it: done with 28f, five free misses and then a letter revealed by each (answer 12), built 2026-12-25; its migration goes to the hosted database before its PR merges. 28e, the screen's polish (answers 10 and 11), is merged (#357; the human, 2026-12-24: "yes"). Approved 2026-12-24 with the name Tilt, security change included (answer 8). 28a (making and approving a day) is merged (#352, 2026-12-24). 28b (a run: judging, routes, points) is merged (#354, 2026-12-24; the human, on a card: "Yes, merge when green"). 28c (the screen, at `/play3`) is merged (#355, 2026-12-24; the human, on a card: "Yes, merge when green"). 28d (everywhere else) is merged (#356, 2026-12-24; the human, on a card: "Yes, merge after my db push", live board included), with its three migrations on the hosted database first. The game shows on each day an admin draws and approves.

## Goal
A third daily game: every letter has a secret value, and the player wins by finding a word worth the same as the day's word.

## Who uses it / what breaks without it
- Used by: every player, signed in or guest, as the third card on Today.
- Breaks without it: nothing that exists. The human asked for it: "incorporate a third daily game".

## Source
No SOURCES.md entry covers this game's rules; the human's words are its source. It follows DECISIONS.md: Hard to reverse (Puzzle content format, Run events, Points ledger, Day boundary), Game 2 (Matching and showing, What's accepted, Par scores) and Guest play. The dictionary is M16 16a's.

## The human's answers
The idea (2026-12-24):
- "Each letter is secretly assigned values between, I don't know, like you can decide the values. Let's just say hypothetically it's like 1 through 9."
- "some of the letter values are given to you by default. [...] You should at least always get like one vowel."
- "you're given like applesauce is worth like 35 points, and you just have to get a word that's the same amount of points"
- "you know how in like Sudoku you can kind of like mark certain words, be like, oh, like I think this one is worth 3, this one's worth 4"
- "every game should be like thematically a little different"

Round 1 (2026-12-24):
1. What a wrong guess says: "wrong guess shows too high or too low as well as your total".
2. How a run ends: "run ends after never".
3. How hard: "1-9 with 3 given".
4. Theme: "safe cracking".

Round 2 (2026-12-24), asked for points, name and look with a recommendation for each, and whether to build:
5. "u can go reccomended for the word cracking game for now and show what a page might look like".

**What round 2 settles (Claude's reading):** 1,000 points on the first guess, 50 less for each one after, never under 250; the name Safecracker; the night heist look with blueprint notes. "For now", so all three can still change. It does not name the build or the security change, which stay unapproved.

Round 3 (2026-12-24), after seeing the safe:
6. "too much text on screen like "too low too high" can be arrows, and i think id like to try another theme, like focusing on balancing something".

**What round 3 settles (Claude's reading):** arrows in place of too low and too high, and far fewer words on every screen, whichever look wins; the balance look is tried beside the safe, which is not dropped until the human says so. The name Safecracker went with the safe, so it is open again.

Round 4 (2026-12-24), after seeing the balance:
7. "its good idea but i think the letter/tiles are a bit illegible".

**What round 4 settles (Claude's reading):** the balance is the look, once its tiles read well. The mock's tiles are redrawn: letters 17 to 23 units and numbers 13 to 17 in the 360-unit scene, a plainer font, each number on its own pale plate, a gentler tilt (8 degrees at most, was 13), and the letter grid 7 wide with bigger writing.

Round 5 (2026-12-24), to "are the tiles good now? if so, say "approve M28 with Tilt" and i'll start the real build, including the security change (two new tables for guesses, plus the database functions that keep the letter values secret).":
8. "ye".

**What round 5 settles (Claude's reading, told to the human):** the milestone is approved as designed below, the name is Tilt, the balance is the look, and the security change is approved.

Round 6 (2026-12-24), a choice on a card, "Merge Tilt part 1, with two security additions you haven't OK'd?":
9. "Yes, merge when green", which read: "Adds a locked table for the letter values and an admin-only word list function for Draw. I merge once checks pass, then you run db push."

**What round 1 settles (Claude's reading):** unlimited guesses, and only a word of the right worth ends a run; each guess shows its exact total and whether that is too high or too low; values run 1 to 9 and may repeat; 3 letters are given, at least one a vowel.

Told to the human before the approval, without comment: an anagram of the day's word doesn't count; guesses use Fragments' dictionary; this game takes the "game 3" place ROADMAP gave a word-guessing game, which moves back.

Round 7 (2026-12-24), after playing it on plor.app, among notes on other pages:
10. "For the tilt, the actual game screen, I know how it says like which letters are given, but I wish there was like a physical way that's shown aside from the keyboard area where it shows you where the given point values are somewhere in the drawing / whatever. And I think the top part's a little bit lazy. Like it just says the words tilt 35 and question mark. Like I think we could have some more information or a better way of displaying that it's like the score that you have to get, and the question mark kind of is odd as well. Guesses should be numbered and displayed in order. there should be a way to click it where you either display it chronologically or display by length. And when it's displaying your given word, the point values that you're entering in as tentative like guesses shouldn't be the same as just like the actual given ones. Like there should be some sort of distinction, whether it's color or like of the text or the entire tile itself. And just like overall polish, like maybe the way that like when you're typing an answer, maybe like you're preparing to drop it on and then you start dropping it on when you actually answer the question. And then there's a little bit of suspense, like I don't know if coyote time is like the right video game term, but yeah, there's not enough like oomph."

**What round 7 settles (Claude's reading):** 28e, the screen's polish, as designed below. "Coyote time" is read as a held breath: the board comes level and trembles before it tells.

Round 8 (2026-12-24), after seeing 28e: the human asked "should we have the givens be a diff color? or no". Told that teal stood for both today's word and the givens, and offered purple for the givens on the box, the keys and a block's number plate:
11. "ok sure".

Round 9 (2026-12-25), after friends played it: "i hear complaints tilt is too hard or at least too time consuming to think about if u want a good score", "they feel frustrqted like u have to “sacrifice” guesses to get letter valuds". Offered a reveal on each miss with 3 free misses, either alone, or no change:
12. "5 free misses and then after each guess reveals a random letter", then, to whether reveals start with the first miss, "yes only after the first 5 do u get reveals".

**What round 9 settles (Claude's reading):** 28f. Misses 1 to 5 cost nothing and reveal nothing; from the 6th on each costs 50 and reveals a letter. Which letters it may be was told to the human without comment: one of the missed word's, not given and not revealed before.

Round 10 (2026-12-25), sounds. Asked for the best way to get sound effects, then: "let's see what you got first. [...] let's try tilt for now, since it's our newest game. Sound effects for the blocks dropping on the seesaw, I suppose." Claude made a private page with five landing sounds to tap, three of them recordings, two made in code:
13. "yeah these actually sound pretty good and i guess only thing left is a game finished sound (doesnt have to be grandiose like a victory chime just something to signify that games over)". Four short endings and "No ending, only the blocks knocking as they hop" were added to the page.
14. "let's go with small wooden blocks for the blocks landing. Let's just do no ending sound for now. Let's have the blocks land one after another."
15. "And let's do both of the small effects, like the small tap for each letter type and then the creak."

**What round 10 settles (Claude's reading):** 28g. "No ending sound" is the page's "No ending", so a win keeps the knocks as the blocks jump. The human had been told a mute button would come with it. Sound being on until it is turned off was Claude's choice; the human took it on the merge card, whose other option was to start muted.

Round 11 (2026-12-25), three messages while playing:
16. "let's say you know all the letters but one in a guess. So let's say you're guessing the word gun, and you know what U and N are, and you don't know what G is. The site should do the math for you and just show you what the real value of G is. [...] Also, like the platform where like the words are given, the letter values are given for the 3 letters. The number values look too close in size and placement to the letter where it could be confusing. Like, why is it like flattened out so much?"
17. "some idle animation and some decor on the tilt screen would be good, like maybe the bird looking around a little bit. [...] Not too much. Very subtle."
18. "I should also do subtractive math. So for example, if you did guns and then you just did gun, even if you don't know the rest of the words, you should be able to calculate what the letter S is from that [...] So that sort of deduction should also be solved automatically."

Then, told that a paid miss could still reveal a letter already worked out, and asked whether to merge and fix that next:
19. "yeah just fix repeat reveals and then u can push. also the text on the bottom like z is worth 5, q is worth 9, can we fit that above the seesaw so its easier to read for players?"

**What round 11 settles (Claude's reading):** 28h. "Know" means a real value, not a note, as a note is a guess. The day's word counts as a word too, as its total is shown.

Round 12 (2026-12-25), after 28h was live:
20. "sotmeimse for tilt they're not getting hints when they should be, and how do we solve the issue of 1) typing a perfect anagram of the starting letter and 1 shotting it and 2) people just spamming words to try and hit the target"

**What round 12 settles (Claude's reading):** 28i, the first part. The other two were questions, put back to the human with two options each:
21. "yeah u can merge the hint fix, and i think the difficulty is a bit too hard for the average player. i mthinking maybe lower the values from 1-9 to maybe 1-7? and then maybe having targets be a little easier to hit? today's 57 is a bit hard for some people."
22. "u can do 1b and lets do 2b cap at 20 guesses". 1b was "Leave it, and call it a smart play" (a word one letter off an anagram); 2b was "Cap the guesses [...] a run could end in a loss, and you'd said runs never end", so it replaces answer 2.

The cap and the easier days are the next sub-ticket, 28j.

Round 13 (2026-12-25):
23. "for tilt: 1. 1 scoring not clearing explained 2. no explanation that u can get a free letter in exchange for points"

**What round 13 settles (Claude's reading):** 28k. Players don't open How to play, so both are said on the way, in as few words as answer 6 asks.

## The mocks
Private playable pages with one made-up day (applesauce is 35), each with start, mid game and won, at phone and desktop size, light and dark.
- **The balance** (now): https://claude.ai/artifact/P3AB6ZazmVmLHF8EtFhfsu, source `docs/research/mocks/m28/balance.html`. A wooden toy: letters are painted blocks on a red board, held up by a wooden bird that looks at the heavier side. The board tilts by how far off the guess was and levels out on a win.
- **The safe** (first): https://claude.ai/artifact/3L73ZmSmB8teYFAg24tsaN, source `docs/research/mocks/m28/safecracker.html`. More words than the human wants.

Claude's calls in the balance, for the human to keep or drop:
- an up arrow means go higher (the guess was too low), a down arrow go lower;
- typed letters land on the board as blocks, and the number over them adds up the ones given or noted down to one number ("20+?"); the board itself moves only on Try, so typing gives nothing away;
- the 1 to 9 notes show only after tapping a letter;
- the star shows the points the next guess would earn;
- a guess that doesn't count says why in a few words ("not a word").

The fonts load from Google; the build would commit them, as the other games' (a SOURCES.md row for the picked display font, Lilita One in the balance, needs the human's OK).

## Still open
- Nothing. The display font is Lilita One, as in the mock (the human, 2026-12-24, on the card "Merge Tilt's screen once checks pass, with Lilita One as its font?": "Yes, merge when green").

## Hypothesis and measurement
Expected before measuring: about 2 to 4% of everyday words match a day's total by chance, and a guesser shown exact totals opens it in 4 to 6 guesses. `docs/research/m28/guess-sim.py` (700 random days a row, a bot that never slips in arithmetic, SCOWL words from an npm package and not the repo's dictionary, so rough):

| Given | Totals | Words the bot knows | Opened on the first try | Middle | 90% within |
|---|---|---|---|---|---|
| 3 | shown | 2,000 | 8% | 7 | 12 |
| 3 | shown | 500 | 7% | 7 | 14 |
| 3 | hidden | 2,000 | 7% | 9 | 32 |
| 5 | shown | 2,000 | 8% | 6 | 11 |
| 7 | shown | 2,000 | 10% | 5 | 9 |

- With 3 given the middle is 7, above the expected 4 to 6: 3 given is harder than expected, not unfair.
- Every simulated day had at least 145 everyday words that open it (middle 984), so no day is impossible.
- 10% of possible day's words have an anagram, which would be a free win.
- What it can't show: how real players do. The first week of real runs does.

## Design (Claude's, approved 2026-12-24, answer 8)
### A day
- (28j changed the numbers here and under "A run": see "A limit, and easier days".) Format 1 of `game_id` `letter-values`, as drawn: `format`, `game_id`, `date`, `clue` (the day's word), `values` (a to z, each 1 to 9), `given` (3 letters). Approval stores it in two places (28a, Source diff): `private.puzzle` holds `clue`, `target` and the given letters with their values; `private.letter_values_key` holds all 26 values.
- The word: everyday (the dictionary's own mark), 8 to 10 letters, at least 6 different ones. A draw with fewer than 50 everyday words that open it is thrown away and drawn again.
- **Days never touch the repo.** The repo is public, and a day's values are its whole answer. An admin presses Draw on `/admin/puzzles`, sees the word, its total, the given letters and how many everyday words open it, then approves; the values sit behind a tap, so the human can play too. The draw is a pure function of a random seed, so tests replay it exactly. This differs from "Puzzle drafting" (files in a PR) and needs its own DECISIONS entry for this game.

### A run
- Shown: the day's word and total, the 3 given values, the player's guesses newest first with total and high or low, and the 26 letters with their notes.
- A guess is matched like a Fragments try (letters alone). Not counted, and no total shown: a text not in the dictionary, a word already guessed, the day's word, an anagram of it. Each says why.
- Notes: tap a letter, mark any of 1 to 9 as possible. They stay on the device, never reach the server and never affect points.
- The database judges each guess under the run's row lock and stores it with its total. The client never receives a value that isn't given until the run is won; then the result shows all 26.
- Fragments' 0.5-second wait applies between guesses, enforced by the server.
- No clock and no giving up. A run open at midnight can still be finished, but scores 0 for its day, as points count only what was scored before midnight (DECISIONS.md, Points ledger).
- The overall board leaves the game out until the human sets its par from real runs, as Offbeat is now.

### The polish (28e; Claude's design for answer 10)
- **The given letters in the drawing:** the bird stands on a red box that holds the three given letters as purple blocks, each with its number. Purple is the given letters' alone, here, on their keys and on a block's number plate (answer 11); teal is today's word.
- **The top:** a teal "goal 35" sign over the day's word, a "you" sign over the player's, and "=" between them, as the two must be equal. The player's sign is an empty dashed outline until there is something to add up. After a guess the "=" gives way to an arrow and how far off it was. No question mark: a word whose letters aren't all known reads "18+".
- **Guesses:** one a line, numbered, oldest first; from the second one, an "In order" / "By length" switch. By length is shortest first, and each guess keeps its number.
- **The player's own values:** a dashed paper slip with a red-brown slanted number on the board, and the running total in the same pencil. A given value is white on a purple plate, one told by a win is on plain paper, and an unknown one is an empty hollow.
- **The drop:** the typed word floats over its raised side, the bird looking up at it. When the guess counts, it falls and thumps, and the board comes level and trembles the same way whatever the word weighs. Then the total, the arrow, the points and the list show together and the board tips. A win makes the blocks jump. Typing the next word skips the wait; Reduce motion has none of it.

### Free misses and reveals (28f; Claude's design for answer 12)
- **The pick** is made by the database when it judges the miss, by a hash of the day, the word and the letter: it looks random, and the same guesses on the same day reveal the same letters to everyone. A miss whose letters are all known reveals none (until 28i), and neither does a win.
- **Changing the rule** (from which miss, or which letters) is one function, `private.letter_to_reveal`; the free misses are also in `LETTER_VALUES_POINTS`, and a test holds the two together.
- **On the screen:** "5 free misses" counts down beside the points and goes when they are used. A reveal shows with the miss's total, not before: "D is worth 4" under the word box, a small "D 4" on the guess's line, and the value on the letter's key and blocks, in ink on paper as a win's are. That letter can't be noted any more.

### Sounds (28g; Claude's design for answers 13 to 15)
- **What sounds:** a wooden knock as each block lands, a quieter one for each letter typed, a creak when the board tips, and knocks as the blocks jump for a win. Nothing else, and nothing on the result.
- **Who uses it / what breaks without it:** everyone who plays with sound on; without it a drop is silent, which the human asked to change.
- **The blocks land one after another,** drawn and heard at the same moments, the bottom row first. All are down before the board is level, however long the word, so the 1.2 seconds don't change.
- **It gives nothing away:** a landing depends on how many letters the word has, never on its total, which is a secret until the board tips.
- **The speaker** beside the points turns it all off and on; the choice stays on the device. The game plays the same without sound.
- **Reduce motion** has no fall and no wait, so the knocks start as the guess counts, and no jump, so a win has none of its knocks.
- **A browser lets a page make sound only after a tap or a key,** so Start, or the first tap or key in a run opened again, readies it.

### Letters worked out, given blocks, idling (28h; Claude's design for answers 16 to 19)
- **Who uses it / what breaks without it:** every Tilt player; without it they do sums the page could do, and can read a given letter and its number as one.
- **What is worked out:** the only letter not known in a guess or the day's word, and the only letter left when one word is taken from another, however often it is in them. Each new value is used again until none comes. It is done on the device from what the page already shows, so the server sends nothing more.
- **What isn't:** anything that takes three or more words at once with none of them solved on the way.
- **Reveals** (answer 19): a paid miss reveals only a letter that no total tells, this miss's own included; when its word has none, it reveals nothing, as before (until 28i). The database works out which letters those are by the page's own rule (`private.letters_told`), from the words alone, and a test holds the two together.
- **How it shows:** as a revealed letter does: "G is worth 7" over the board (answer 19; it was under the word box) once the total is told, the key pops, the value is in ink and can't be noted any more.
- **The given letters** are the board's own blocks, the number under the letter on its own paper plate, on a taller box.
- **Idling:** every 11 seconds the bird glances at a ball on the floor, which rolls a little, then the other way, and it blinks; it stops while a word is typed or lands. A ring tower stands on the other side. Both are red and cream, never a colour that says whose a letter is.

### Every paid miss reveals (28i; Claude's design for answer 20)
- **Who uses it / what breaks without it:** every player past the free misses; without it a miss whose letters are all known costs 50 and tells nothing. On 2026-12-25's puzzle that was 18 of 50 paid misses, and 4 of the 9 after 28h went live, as 28h lets fewer letters be revealed.
- **The rule:** a letter of the missed word no total tells, as before; with none, a common letter from outside it (`FREQUENT` in `src/content/letter-values.ts`, the list the given letters come from); with none, any other. Only a run that knows all 26 gets none.
- **Measured for the other two questions** (bots, SCOWL words, not real players; `docs/research/m28/shortcuts-sim.py`): swapping one letter of the day's word hits 11% of the time against 2.5% for any word, and six such tries win 34% of days; random words average 455 points, and 341 if the floor were 50.

### A limit, and easier days (28j; Claude's design for answers 21 and 22)
- **Who uses it / what breaks without it:** every player. Without the limit, typing words at random always pays 250 in the end; without the easier days the average player is put off by totals like 57.
- **The limit:** the 20th counted guess ends the run, won or not. Out of guesses: 0 points, every letter's value shown, Share and the comments open, and the day counts as finished for the streak's rewards, the boards and the live board, as a Fragments run with no word found does. A refused word uses none.
- **On the screen:** once the free misses are gone, "15 guesses left" counts down in their place.
- **A win pays 300 at least now** (guess 20). The floor of 250 stays in the code for wins made before the limit.
- **A run past 20 guesses when it goes live** is over at once; a win already made keeps its points.
- **A day:** letters worth 1 to 7, and a day's word of 5 to 7 letters with 5 different ones (was 8 to 10, with 6). A shorter word is what lowers the total most.
- **A day says its highest value** (`top`), so notes offer 1 to 7. A day approved before 28j has none and offers 1 to 9: those stay as they are until an admin drafts them again.
- **Measured** (bots, not players; `docs/research/m28/easier-sim.py`, 400 days a row; Evidence, 28j). One-letter swaps of the day's word, left alone on purpose (answer 22), hit more often on such days: 14% of the time against 11%, and six of them win 54% of days against 34% (`shortcuts-sim.py` with 28j's values and word lengths).

### The scoring, said where it matters (28k; Claude's design for answer 23)
- **Who uses it / what breaks without it:** every player. Without it, points drop and letters appear with no word on why, and only the fourth step of How to play says so.
- **Before Start:** "Win for 1,000 points. After 5 free misses, each miss costs 50 but shows you a letter."
- **When the last free miss is used,** under the word box until the next guess: "Now each miss costs 50 points but shows you a letter."
- **After each miss that costs,** "−50 points" comes first on the line over the board that says the letter: "−50 points, Q is worth 9". Not after a refused word, which costs nothing, nor once the run or the day is over.
- **How to play's fourth step** says the same in plainer words.

### Security change (approved, answer 8)
One table of guesses for players and its twin for guests (`plor_app` reads and adds, never changes or deletes, except the existing deletion of guest runs), and the functions that judge a guess, which alone read the secret values.

**Added in 28a, after answer 8, and approved on its own (answer 9):**
- `private.letter_values_key`, a table granted to no role, holding each day's 26 values. They can't sit in `private.puzzle`, which `plor_app` reads whole, if the functions are to be the only way to them.
- `private.everyday_words`, an admin-only function `plor_app` may run, giving Draw the dictionary's everyday words. Until now `plor_app` could not read any list of them.

**As built in 28b:** `plor_app` reads both tables and adds nothing: only the judge writes a guess. Two judges (a player's, a guest's), and two functions that give a run its 26 values once it is won, and nothing before.

**Added in 28f (asked for by answer 12):** from a run's sixth miss, one letter's value leaves the secret table before a win, stored by the judge with the guess, where `plor_app` can read it. No new grant.

## Acceptance criteria
- [x] 28i: each miss after the free ones reveals a letter not known yet, one of its own first, then a common one, until all 26 are known (SQL and db tests).
- [x] 28k: the start says what a win earns and what a miss costs and gives; the last free miss says that misses now cost; each miss after it shows its cost with its letter, and a refused word or the last guess shows none (e2e tests).
- [x] 28j: the 20th counted guess ends a run for a player and a guest, for 0 points when it isn't a win, with the values shown; a 21st is refused; the run counts as finished everywhere (SQL, db and e2e tests).
- [x] 28j: a drawn day's letters are worth 1 to 7 and its word has 5 to 7 letters; a day approved before keeps notes to 9 (unit and db tests).
- [x] 28h: a letter the totals give away shows its real value, says so once, can't be noted, and survives a reload; two letters unknown tell nothing (unit and e2e tests). A paid miss never reveals a letter the totals tell (SQL and db tests). The bird idles while the board waits, not while a word is typed, and not with Reduce motion on (e2e tests).
- [x] 28g: each letter typed knocks once, each block knocks as it lands at the same moments whatever the word weighs, the board creaks when it tips and not for a win, and the speaker turns it all off, still off after a reload (unit and e2e tests).
- [x] 28f: five misses cost nothing and reveal nothing; each after them costs 50, down to the floor, and reveals one new letter of its word when it has one, the same for a player and a guest; no other value shows before a win (SQL, db and e2e tests).
- [x] The same seed draws the same day, and 1,000 seeds all pass the day's rules (unit test).
- [x] A guess's total, high or low, opening, and each refusal are right, for a player and a guest (db test).
- [x] Two guesses sent at once are judged one after the other, and a retry is not counted twice (db test).
- [x] No response before a win holds a value that wasn't given, or since 28f revealed by a miss (db test on the routes' payloads).
- [x] Points follow the approved table, and an unopened run scores 0 at midnight (unit and db tests).
- [x] A player wins, uses notes, reloads mid-run and finds guesses and notes there (e2e, `@visual`).
- [x] The third card shows on Today and the signed-out page, and the game has its own leaderboard, feed line, share text and comments (e2e).

## Out of scope
- The live multiplayer games, and the front page's playable samples (their own threads).
- More than one word a day; hints; saving notes across devices.

## Numbers
| Value | Used for | Origin |
|---|---|---|
| 1 to 7 (1 to 9 before 28j) | A letter's value | human, 2026-12-25, answer 21; before, 2026-12-24, answer 3 |
| 3 given, at least 1 vowel | The start | human, 2026-12-24, answer 3 and the idea |
| 18 common letters (`etaoinshrdlucmfwyp`) | The given letters besides the vowel come from these | Claude, as simulated: a given Q or X helps nobody |
| 20 (no limit before 28j) | Guesses | human, 2026-12-25, answer 22; before, 2026-12-24, answer 2 |
| 5 to 7 letters, 5 different (8 to 10, 6 before 28j) | The day's word | Claude, as simulated for answer 21; before, approved, answer 8 |
| 50 everyday words | A day's floor | Claude, a third of the lowest simulated day (145); approved, answer 8 |
| 0.5 s | Wait between guesses | Fragments' (human, 2026-11-06: "0.5 seconds"); approved here, answer 8 |
| 100 | Tries at one draw before it gives up | Claude, 28a: every simulated day passed the floor on its first try, so only a missing word list gets there |
| 1.2 s | From a word's fall to its total (28e): 0.18 to fall, level by 0.6, the rest the held breath | Claude, by eye on the film; the human can change it |
| 16 up; signs 108 × 38; the box 190 × 36 with 54 × 26 blocks | The drawing's new parts, in its 360-wide units (28e) | Claude, to the mock's scale: 16 is the most that keeps a three-row word clear of its sign |
| 1,000, −50, floor 250 | Points | Claude's proposal, taken by the human "for now", 2026-12-24, answer 5 |
| 5 | Misses that cost and reveal nothing | human, 2026-12-25, answer 12 |
| 0.07 s apart, all within 0.42 s | Blocks landing one after another (28g) | Claude, on the page the human picked from |
| 0.43, 0.19, 0.26, 0.125 | How loud a landing, a typed letter, a win's jump and the creak are, of the file's own level (28g) | The same page's levels at the volume it opened with, 70 |
| 5% faster | A block past the fifth, so no two in a word sound alike (28g) | The same page |
| Box 190 × 58, blocks 33 × 48, 54 apart | The given letters (28h) | The board's own blocks; the box is Claude's, to fit them |
| 11 s, 5.5 s, 5 units, 17 degrees | The bird's round, its blink, how far it glances and the ball rolls (28h) | Claude, by eye; the human asked for "Very subtle" |
| 0.4 s, 1.18 times | A revealed letter's key pops | Claude, by eye |

## Plan
One PR each:
1. **28a, a day:** format, draw, admin page, migration → verify: unit, SQL and db tests above.
2. **28b, a run:** the judge, routes and points → verify: db tests above.
3. **28c, the screen:** play, notes, result, the picked look in light and dark → verify: e2e at phone and desktop size.
4. **28d, everywhere else:** guests, Today, the points ledger, boards, feed, share, comments, Me → verify: e2e and db tests.

5. **28e, the screen's polish** (answer 10) → verify: `tilt-notes.test.ts` and `e2e/tilt.e2e.ts` at phone and desktop size, and a film the human sees.

6. **28f, free misses and reveals** (answer 12) → verify: `letter_values_runs.test.sql`, the db tests and `e2e/tilt.e2e.ts`.

7. **28g, sounds** (answers 13 to 15) → verify: `tilt-sound.test.ts`, `tilt-notes.test.ts` and `e2e/tilt.e2e.ts`.

8. **28h, letters worked out, given blocks, idling** (answers 16 to 19) → verify: `tilt-notes.test.ts`, `letter_values_runs.test.sql`, the db tests and `e2e/tilt.e2e.ts`.

9. **28i, every paid miss reveals** (answer 20) → verify: `letter_values_runs.test.sql` and the db tests.

10. **28j, a limit and easier days** (answers 21 and 22) → verify: `letter_values_runs.test.sql`, the db tests, `src/content/letter-values.test.ts` and `e2e/tilt.e2e.ts`.

11. **28k, the scoring said where it matters** (answer 23) → verify: `e2e/tilt.e2e.ts`.

The game stays hidden from players until 28d is merged and a day is approved.

## Removes
28a: the Puzzles page's "No Offbeat days yet" text, which can't show any more, as the row always has the next day to draw.

28b: nothing. It only adds.

28d: `BOTH_GAMES` (now `ALL_GAMES`), the board's own list of game names, and the streak's rule that left Tilt's days out.

28e: the "?" before a guess and in the running total, the two-column newest-first list, and `knownValue` (now `letterValue`, which says whose number it is).

28g: the whole word's fall and thump as one piece (`.weight`'s thump in `toy.module.css`), now each block's own.

28h: `private.letter_to_reveal` as it was, for one that also takes the words; the "is worth" text under the word box; the given letters' flat chips and their measures in `toy.tsx`; `letterValue` no longer looks through the guesses itself.

28i: the rule that a miss with no letter of its own left reveals none.

28j: unlimited guesses, `VALUES` (now `valuesTo`, by the day), and "down to 250" in How to play.

28k: the old wording of How to play's fourth step.

28f: nothing; the points' rule and the two judges are replaced in place.

28c: nothing. `e2e/looks.ts`'s check that nothing is raised but what can be pressed is its own function, `expectFlat`, so a look with no free-standing drawings can use it.

---
*Fill in the sections below at the end.*

## Source diff
| Source says | We built | Why different |
|---|---|---|
| The target is never stored (the ticket as first drafted) | Approval works it out and stores it in the day | The values it comes from are no longer readable beside it |
| "two new tables for guesses, plus the database functions" (what the human approved) | Also `private.letter_values_key`, granted to no role, and `private.everyday_words` for Draw, both approved with the merge (answer 9) | `plor_app` reads `private.puzzle` whole, so values stored there would be readable by any route; this makes "the only thing allowed to read the secret values" true |
| DECISIONS, Puzzle drafting: days are files in a PR | Drawn and approved on the admin page | The repo is public and a day's values are its whole answer |
| DECISIONS, one shared streak: a day with an approved puzzle in any game counts | Only Offbeat's and Fragments' days count until 28d | A Tilt day approved while players can't open it would have broken their streaks |
| Security change: `plor_app` "reads and adds" guesses | It reads them only (28b) | The judge writes them, so no route can store a guess with a total of its own; narrower than approved |
| "A run open at midnight can still be finished" | Only in the page it is open in: reloading or opening another device after midnight shows the new day (28b). A guest's run is also deleted when the first guest of a new day starts any game | A run has no clock or limit, so bringing back an unfinished one would keep its player from every later day; guests' closed days are deleted in every game (M18) |
| Points in 28b | Shown by the run; no ledger row yet (28d) | Nothing reads a Tilt row in the ledger before its board; a closed day's rows can be written any time later from the stored guesses |
| The mock's Try and note buttons are in Lilita One | They are in Baloo 2 (28c) | DECISIONS, 2026-11-28: a look's font is for the score, the question and drawn labels; controls stay Baloo 2 |
| The mock's start shows the day's word | It shows "TI" and "LT" on a level board (28c) | The day is sent only once a run starts (28b) |
| The mock's dark red and teal | A step darker, and the light pencil too (28c) | White on them, and the pencil on a pressed button, were under 4.5 to 1 |
| The mock has no way out after a win | The result in the page, by itself after 2.5 seconds (a quick fix, 2026-12-27; a Done button from 28c until then) | The human, 2026-12-27: "u shouldnt have to click done it should autotransition" |
| Plan: guests in 28d | A guest can play at `/play3` too (28c) | The page needs something for a signed-out visitor, and the guest routes were there; the front page's card and what follows a guest's result are 28d's |
| "Security change (approved, answer 8)" names tables and functions only | Also a trigger that sends a Tilt guess to the live board (28d) | The board moves live for the other two games; the message is the same as theirs, with no word, total or value. Put to the human with the merge |
| A past day's comments stay shut while the reader's run of that day is open (M08 D6) | A Tilt run that wasn't won doesn't keep them shut (28d) | It is never over, so a player who tried would be locked out for good, while one who never played could read them |
| "The player's guesses newest first" (A run) | Oldest first, numbered (28e) | Answer 10; the newest is on the board and its sign |
| The mock's given letters are teal, as today's word is | Purple (28e) | Answer 11 |
| The mock's two bare totals over the board | Two signs with "=" or the way to go between them (28e) | Answer 10 |
| Typed letters land on the board as blocks (the mock) | They float over it, and land when the guess counts (28e) | Answer 10 |
| "The client never receives a value that isn't given until the run is won" (A run) | From the sixth miss, one letter's value a miss (28f) | Answer 12 |
| "after each guess reveals a random letter" (answer 12) | A letter of the missed word, picked by a hash; another when all its letters are known (28i; 28f revealed none then) | A reveal about the word just tried is the one that miss was "sacrificed" for; a common one from outside comes next, as a Q or an X helps nobody; a hash can be tested and is the same for everyone |
| Points, on days before 28f | A run whose day isn't written to the ledger yet gets the new points; written ones keep the old (28f) | Points only go up, and the game is two days old |
| WCAG 2.2 2.2.2: motion that starts by itself and lasts over 5 seconds can be paused | The bird idles for as long as the board waits (28h) | Answer 17; typing stops it and Reduce motion removes it, as in the live games |
| Answer 14, "no ending sound" | A win still knocks as its blocks jump (28g) | It is what "No ending" did on the page the human picked from |
| MDN's Web Audio best practices suggest a switch or a checkbox for mute | A button with a pressed state (28g) | The site's other on/off buttons, the notes' and the star's, are that |
| `src/proxy.ts`'s matcher leaves out images | And `.wav` files (28g) | A recording is a static file too, with no session to refresh |
| Me shows each game's chart and rarest answers | Best, average, days played and a link, as Fragments' (28d) | A Tilt run has nothing else kept that adds up over days |

## Evidence
### 28a
Run 2026-12-24 in the cloud container, on a local stack with every migration.
- `npm test`: 909 passed, `src/content/letter-values.test.ts`'s 1,000 seeds included. `npm run lint` and `npx tsc --noEmit`: clean.
- `npm run test:sql`: 830 passed, 44 files; `letter_values_days.test.sql` failed first (3 of 3 run) without the migration.
- `npm run test:db`: 481 passed, 25 failed, all guest starts: Cloudflare's bot check is blocked in the container; CI runs them. `streak.db.test.ts`'s new case failed first (1, expected 2).
- `letter-values-days.e2e.ts` at desktop and phone size, with `clock-approval`, `substring-days`, `admin-area` and `buttons`: passed. The page was looked at in both sizes.

### 28b
Run 2026-12-24 in the cloud container, on a local stack with every migration.
- `npm test`: 919 passed. `npm run lint` and `npx tsc --noEmit`: clean.
- `npm run test:sql`: 872 passed, 45 files; `letter_values_runs.test.sql` (each refusal, the totals, grants, the values only after a win) failed first without the migration.
- `src/game/letter-values.plor-app.db.test.ts`, as `plor_app`, for a player and a guest: what each state shows, a win made in time and one made late, four same guesses at once (one counts, three are repeats), two different at once (one counts, one waits). `src/app/api/letter-values/routes.db.test.ts`: whole response bodies before a win, the values after it, another player's run out of reach. Both failed first, without the code, except the routes' tests, written after the routes.
- `npm run test:db` on `06f487fd`: 496 passed, 25 failed, all guest starts of the other games: Cloudflare's bot check is blocked in the container; CI runs them. Tilt's guest start is tested with the check's answer stood in for.

### 28c
Run 2026-12-24 in the cloud container, on a built app and a local stack.
- `npm test`: 929 passed; `src/app/tilt-notes.test.ts` (notes and their saved copy, the running total, the rows, the tilt) failed first without the code. `npm run lint` and `npx tsc --noEmit`: clean.
- `e2e/tilt.e2e.ts`: a whole run at 1280 × 720 and 390 × 844 (refusal, both arrows, notes, a reload, the win), every text at 4.5 to 1 in both versions, the drawing's own included (a block's letter against its block), nothing raised but buttons, one font host, no motion with Reduce motion on; and a guess that fails, is sent twice, comes too quickly, or whose run is gone: passed. Its guest test fails in the container, where Cloudflare's bot check is blocked; CI runs it.
- Found by looking at the pictures and fixed: from 1200px the friends feed's column lay over the letters; the test now holds it away.
- `fragments-look`, `offbeat-look`, `shell`, `feed` and `how-to-play` e2e: 38 passed, 4 guest starts failed for the same block.

### 28d
Run 2026-12-24 in the cloud container, on a built app and a local stack with every migration.
- `npm test`: 931 passed; `npm run lint` and `npx tsc --noEmit`: clean. `npm run test:sql`: passed; `live_board_letter_values.test.sql`: 10 of its 15 failed first without the migration.
- `src/app/api/letter-values/everywhere.db.test.ts`: the ledger rows of a won, an unfinished and a late run, each board, the feed, comments and Me. `streak.db.test.ts`: a day only Tilt had counts when played and breaks the streak when not (this reverses 28a's test, whose reason ended here). `npm run test:db`: every failure left is a guest start, blocked in the container; CI runs them.
- `e2e/tilt.e2e.ts`, "a player's run shows on Today, the leaderboard, ...", at 1280 × 720 and 390 × 844: the card before, during and after a run, the share text, a comment, the feed, the leaderboard, Me. `look-bands.e2e.ts` now holds Tilt's band to the same rules as the other two.
- Found by looking at the pictures and fixed: at 320px "Fragments" broke in two in the leaderboard's four-choice switch; a test holds it, seen failing first.
- 27 e2e files the change could touch: passed, but for the guest starts, and `frame.e2e.ts`, which starts a browser the container doesn't have. CI runs both.

### 28e
Run 2026-12-24 in the cloud container, on a built app and a local stack.
- `npm test`: 933 passed; `tilt-notes.test.ts`'s cases for `letterValue`, `runningTotal` and `listed` failed first without the code. `npm run lint` and `npx tsc --noEmit`: clean.
- `e2e/tilt.e2e.ts` at 1280 × 720 and 390 × 844: 11 passed. New in it: the goal and the given letters in the drawing, a noted number drawn unlike a given one, the list's order and sort, and, with the page's clock held, that nothing tells the total before the 1.2 seconds are up, that typing cuts them short, and that Reduce motion has no wait. Its 2 guest tests fail in the container, where Cloudflare's bot check is blocked; CI runs them.
- The purple (answer 11): `letterValue`'s cases failed first; `e2e/tilt.e2e.ts` holds the box, the keys and the plates to one colour and today's word to another, and the contrast check covers it in light and dark; 933 unit tests and the same 11 passed again. Looked at in both versions and after a win.
- A film of a whole run at both sizes was looked at frame by frame and sent to the human. Found that way and fixed: a three-row word touched its sign, and a win's true values were in the notes' pencil on the letter keys.

### 28f
Before building, 2026-12-25:
- Real runs on the hosted database, read only: one day, 5 runs, won in 1, 2, 7, 8 and 25 guesses, the 8 over 65 minutes. Too few to conclude from.
- Simulated, 500 days each, `docs/research/m28/reveal-sim.py`, by a "careful" bot that does all the arithmetic and a "casual" one that does none: 5 or 7 letters given barely helped the casual one (middle 14 guesses to 12 and 10; slowest tenth 46 to 43 and 38; those settings are not in the script). The rule as built, against 28e's:

| | Middle guesses | 90% within | Average points |
|---|---|---|---|
| careful, before | 7 | 13 | 693 |
| careful, 28f | 7 | 10 | 918 |
| casual, before | 14 | 46 | 501 |
| casual, 28f | 12 | 21 | 675 |

Run 2026-12-25 in the cloud container, on a built app and a local stack with every migration:
- `npm test`: 3461 passed. `npm run lint` and `npx tsc --noEmit`: clean. The points, `letterValue` and SQL cases failed first without the code.
- `npm run test:sql`: 47 files; `letter_values_runs.test.sql`, 58 tests, for a player and a guest. The Tilt, dabloons and streak db tests: 88 passed.
- `e2e/tilt.e2e.ts` at 1280 × 720 and 390 × 844: 13 passed; the new test and the changed one failed first without the screen. Its 2 guest tests fail in the container, where Cloudflare's bot check is blocked; CI runs them.
- Looked at in light and dark, at both sizes.

### 28g
Run 2026-12-25 in the cloud container, on a built app and a local stack with every migration:
- `npm test`: 4306 passed. `npm run lint` and `npx tsc --noEmit`: clean.
- `e2e/tilt.e2e.ts` without its guest test, at 1280 × 720 and 390 × 844: 15 passed, run again after the review's fixes. The guest test can't pass here, where Cloudflare's bot check is blocked; CI runs it.
- The page the human picked from measured each sound: within 1.5 loudness units of each other, no clipping, a landing's first knock 180 ms after the word lets go. Its sources are in the project's shared folder, not the repo.
- Looked at mid-landing at both sizes. Not heard: Claude can't. Not tried on a real phone.

### 28h
Run 2026-12-25 in the cloud container, on a built app and a local stack with every migration:
- `npm test`: 4050 passed. `npm run lint` and `npx tsc --noEmit`: clean. `toldValues`'s cases failed first, the "guns" less "gun" one on its own.
- 300 made-up runs of 5 to 24 guesses each: no letter worked out wrong; 100 guesses of seven letters take 17 ms (a throwaway script).
- `e2e/tilt.e2e.ts` at 1280 × 720 and 390 × 844: 19 passed, the three tests the review touched run again after its fixes. Its 2 guest tests fail in the container, where Cloudflare's bot check is blocked; CI runs them.
- Looked at in light and dark, at both sizes. Not tried on a real phone.
- Answer 19: `letter_values_runs.test.sql` (63) and the Tilt db tests (29) passed, the SQL ones failing first without the migration; 60 made-up runs tell the same letters in the database and on the page. `private.letters_told` takes 5 ms for 30 guesses, 0.16 s for 250 and 3.6 s for 1,000. After it `npm test`: 3992 passed (main took some tests out), and `tilt.e2e.ts` passed at both sizes but for its guest test.

### 28i
Run 2026-12-25 in the cloud container, on a local stack with every migration:
- Real runs on the hosted database, read only and without names (`private.letter_guess` and `private.guest_letter_guess`, each miss after the fifth replayed through `private.letters_told`): on 2026-12-25's puzzle 18 of 50 told nothing. In every one the missed word had no letter left to reveal; 4 of them came after 28h was live, of 9 since then.
- `letter_values_runs.test.sql`: 70 passed; 8 of the new or changed checks failed first without the migration. `letter-values.plor-app.db.test.ts`: 15 passed.
- `npm test`: 4012 passed. `npm run lint` and `npx tsc --noEmit`: clean.

### 28j
Before building, `docs/research/m28/easier-sim.py` (400 days a row, under 28i's rules):

| Values | The day's word | Total: middle, 90% under | Careful bot: middle guess, average points | Casual bot: middle guess, average points |
|---|---|---|---|---|
| 1 to 9 | 8 to 10 letters (before) | 43, 56 | 7, 921 | 12, 761 |
| 1 to 7 | 8 to 10 | 35, 45 | 6, 942 | 11, 789 |
| 1 to 9 | 5 to 7 | 31, 41 | 6, 941 | 11, 793 |
| 1 to 7 | 5 to 7 (built) | 25, 32 | 5, 957 | 9, 830 |
| 1 to 7 | 6 to 8 | 27, 37 | 6, 951 | 9, 835 |
| 1 to 5 | 5 to 7 | 19, 24 | 4, 978 | 7, 875 |

- Neither bot ran out of 20 guesses more than 1 day in 200 on any row. Real players will do worse than bots.
- Asking for 1,000 everyday words that work instead of 50 changed little (5 and 9 guesses), so the floor stays.

Run 2026-12-25 in the cloud container, on a built app and a local stack with every migration:
- `npm run test:sql`: every file passed; `letter_values_runs.test.sql`, 80 tests. 6 of its new ones, and the db test of the last guess for a player and a guest, failed first without the migration.
- `npm test`: 4025 passed. `npm run lint` and `npx tsc --noEmit`: clean. The Tilt, admin and fill-in db tests passed.
- `e2e/tilt.e2e.ts`, `letter-values-days.e2e.ts` and `draft-week.e2e.ts` at 1280 × 720: 13 passed; the guest test can't pass here, where Cloudflare's bot check is blocked, and CI runs it. The four tests that changed also at 390 × 844.
- Looked at on both sizes.

### 28k
Run 2026-12-25 in the cloud container, on a built app and a local stack with every migration:
- `npm test`: 4025 passed. `npm run lint` and `npx tsc --noEmit`: clean.
- `e2e/tilt.e2e.ts`: the four tests the change touches passed at 1280 × 720 and 390 × 844. The rest passed at 1280 × 720 but the guest test, which can't pass here (Cloudflare's bot check is blocked); CI runs it.
- Looked at on both sizes.

## Review
28k, by the `reviewer` agent, 2026-12-25, on the uncommitted diff: every sentence true of the rules, no wrong behaviour.
- Blocking finding and how it was fixed: no test would fail if a run's end still showed "−50 points"; added.
- Fixed though not blocking: a check that could never fail, a missing full stop for screen readers, and "−50 points" staying over a refused word.
- Known and left: once all 26 letters are told a miss has none to show, though the text says it does; no test covers a run left open past midnight, where neither line shows.

28a, by the `reviewer` agent, 2026-12-24, on `fa68205d`: no defect found in the code.
- Blocking findings and how each was fixed: the key table and `private.everyday_words` were written up as covered by answer 8, which names neither; now marked as added after it and put to the human with the merge. The PR's title and text still described a docs-only ticket; rewritten.
- Deferred to ROADMAP "Next revision": five items, For M28.

28b, by the `reviewer` agent, 2026-12-24, on `06f487fd`: no way found to a value before a win, no hole in the grants, no double count.
- Blocking findings and how each was fixed: three paths had no test (a guest's start clearing yesterday's run, an in-time win read the next day, two guest guesses at once); each now has one, seen failing with its line of code taken out. A guest with no run got 404 `no_run`, now 409 `run_over` as in the other games. A guess was shown by its letters alone, now as the dictionary spells it. What midnight does to an open run was only half written down; now in the Source diff.
- Deferred to ROADMAP "Next revision": five items, For M28, 28b.

28c, by the `reviewer` agent, 2026-12-24, on `f1324a50`: no way found for a value to reach the page before a win.
- Blocking findings and how each was fixed: letters typed while the winning word was being judged stayed on the level board, and Done on one day hid the next day's win in a page left open; both fixed, each with a test seen failing first. Four paths of a guess had no test, two tests had no `@visual`, and the contrast check didn't read the drawing: all added. The light red was a shade off the mock for no reason: back to the mock's. The font rests on the project coordinator's word: put to the human with the merge.
- Fixed though not blocking: the letter keys had no hover, which the human likes.
- Deferred to ROADMAP "Next revision": five items, For M28, 28c.

28d, by the `reviewer` agent, 2026-12-24, on `e6679129`: no way found for a word, total or value to be seen before a win, and no wrong or double ledger row.
- Blocking findings and how each was fixed: the handoff said the new migration could follow the merge, which would have left no run of Tilt ever finished, and put the database push before the human's OK for the broadcast in it; both corrected here and in the PR. The live board's "On guess N" and what follows a guest's result had no browser test: added.
- Fixed though not blocking: a player who hadn't won could never open that day's comments; four stale lines in DESIGN.md; the three cards' layout had no test.
- Deferred to ROADMAP "Next revision": three items, For M28, 28d.

28e, by the `reviewer` agent, 2026-12-24, on `b719222d`: no way found for a total, an arrow or the points to show before the beat ends.
- Blocking findings and how each was fixed: after a refusal, a screen reader heard the guess before's result while the new word landed; the line is now empty until the total is told, with a test seen failing first. The test that a noted number is drawn unlike a given one read the box, not a block; it now reads the word's own blocks.
- Fixed though not blocking: two class names with no style, the board coming level had no test, and contrast wasn't checked with a word held.
- Deferred to ROADMAP "Next revision": one item, For M28, 28e.

28g, by the `reviewer` agent, 2026-12-25, on `07ca603`: no defect found that breaks a criterion.
- Blocking findings and how each was fixed: the PR didn't name the two new sources or say that sound being on at first is Claude's choice; both are in its text now, for the human's word to merge to cover. The CI videos weren't linked: the run hadn't finished.
- Fixed though not blocking: the creak played when the next word was already typed and the board didn't tip, and when guesses made on another device arrived; turning the speaker on as the first tap gave no knock; a test's retry could hide a silent speaker; two lines of the docs.
- Deferred to ROADMAP "Next revision": one item, For M28, 28g.

28f, by the `reviewer` agent, 2026-12-25, on `27864471`: no defect found in the code, and no way for another value to reach a page.
- Blocking findings and how each was fixed: the Source diff had no row for the reveal being only one of the missed word's letters, and none when all are known; added.
- Fixed though not blocking: How to play and a criterion promised a letter every time; two SQL checks that could pass with the rule broken; the simulation's script wasn't in the repo; three stale lines.
- Deferred to ROADMAP "Next revision": two items, For M28, 28f.

28j, by the `reviewer` agent, 2026-12-25, on the uncommitted diff: no wrong behaviour found in the code or the migration.
- Blocking finding and how it was fixed: no test had a run longer than the limit, which runs from before it can be; added, a loss and a win on guess 25.
- Known and left: a run of 20 or more misses from before the limit counts as finished once it is live, so its day can pay its dabloons; a guest can see the values after 20 guesses and then play on an account, as a guest's win already allowed; a page left open across the switch doesn't know a lost run.

28i, by the `reviewer` agent, 2026-12-25, on the uncommitted diff: the rule, grants and player text found right.
- Blocking findings and how each was fixed: this ticket had no Evidence, no Source diff change and no script for the measured numbers; added.
- Fixed though not blocking: a wrong date in the migration, a line of 28f's design that no longer holds, a check that an outside letter comes with its own value.

28h, by the `reviewer` agent, 2026-12-25, on the uncommitted diff: no wrong value found.
- Blocking findings and how each was fixed: the test that the board turns passed on the bird's idling alone; it now leaves endless motion out. The bird went on blinking while a word was typed; it stops, and the test covers the blink.
- A paid miss could reveal a letter already worked out: first deferred, then fixed on answer 19.
- Answer 19's change, by the same agent on its diff: grants, the judges and the old site on the new database found right. Blocking: `private.letters_told` compared every word with every other, so a run of hundreds of guesses would hold the database; it now matches them by text. Left: several letters told at once can wrap to a second line on a phone and move the board down.
