# M36 — Planted, the code word live game (working name)

**Status:** planned. Two rounds of questions are answered (2026-12-25) and a mock against scripted players is built (36a); the human played it and the mock was reworked from their notes the same day. Waits on the human: playing the second mock, then the word to build. Nothing in the app has changed.

## Goal
4 to 8 friends in a live room each sneak a secret code word into one sentence of a shared newspaper clipping, then tap the word they think the others planted.

## Who uses it / what breaks without it
- Used by: a group of friends in a live room (M33's rooms), signed in or not, each on their own phone or computer.
- Breaks without it: the live rooms have one game, Favorites; the human asked for a second (2026-12-25: "we should work on a second live game").

## The human's words (2026-12-25)
- **The idea:** "something based off of like prompt injection, in the sense that everyone is given a choice of code words that they kind of have to sneak into like a given passage, and the other players try to guess who or what word was injected, and then they score points based off of that, and then there should be some twists somewhere along the way".
- **The worry, from the earlier Smuggler idea (2026-12-24):** "how would we prevent people from just typing gibberish like "lasagna turtle monkey soup" just to hide their answer".
- **The flaw in a shared passage:** "everyone should sneak in a word. But that wouldn't make sense if everyone gets the same initial prompt, then they're going to be able to notice all the changes."
- **Groups and writing:** "split the player base up into groups. [...] 4 players. It'll be 2 groups of 2. If it's 6 players, it'll be 3 groups of 2. And then that way you're only reading the same passage as one other person. And then you can have the gaps where you're writing an entire sentence somewhere. And then the planted word will be somewhere in there. [...] it can't be too long."
- **Guessing and scoring** (to "tap the exact word in the passage", "you score when you fool people and when you catch others" and "riskier words pay more"): "Guessing we can do A, and then 4, you should do A as well. And then also let's do riskier words as well."
- **Rivals and gaps:** "for one, we can do C. You can have a little rivalry. And then the gaps, it should be 1 sentence each. And then obviously you're not guessing your rival because your guys are in the same passage."
- **Twists:** "we can have one person that doesn't have a word. That's cool. And then the second round, you can have hand-picked, like you get paired with the rival, and then you get to give them a word. And then yeah, we can do a double plant as well."
- **Look:** "For the title, can you kind of have it like ransom letter style where you have a bunch of cut up and strewn together like words and stuff? And then for the actual theme and look of it [...] you can kind of make it like scrapbooky, journal-like. Or you can do it newspaper editorial style, whichever one makes more sense. But make it look cohesive, like have like a whole theme".
- **Who builds it:** "Make it in Fable."
- **After playing the first mock:**
  - Clippings and type: "the passages might be a little bit short"; "the text in the passage looks a little bit too much like Times New Roman. I'm not the biggest fan of that".
  - Movement and time: "There should be some passive movement in the site as you type and as the game plays out, with definitely some more visual feedback as you're running low on time. The actual amount of time can be and should be adjustable in the lobby."
  - Pictures: "it'd be nice to have some generated little profile writers instead of just these letters for their names. In the style of the game."
  - The reveal: "instead of just showing the results, it should sort of zoom in on the section of the passage [...] there should be some sort of oomph as different players' guesses get planted on different words. [...] a stamp that says Nick guessed here. And then obviously if multiple people guess the same word, it would be like Nick and John guessed here. [...] you have to make it so that the right word is the last one that gets revealed [...] before moving on to the next sentence snippet, we should say the point totals of who got what"; "Maybe if we have some sort of like tally mark or some sort of creative way to display how many people got caught"; for a thrown-out sentence, "a little special animation or some sort of showing of like we're crossing the whole thing out".
  - Words: "so far all the planted words seem to be nouns, so I don't know if that can be metagameable."
  - The rival text: "a bit verbose. I think you can kind of trim it down to like, hey, like one more than the other person or something."

## Answers
1. **Who sneaks:** everyone, every round.
2. **The shared-passage flaw:** groups of two share a clipping, each writing one whole sentence in their own gap. A reader knows which sentence is whose; what they don't know is which of its words was forced.
3. **Guessing:** tap the exact word.
4. **Scoring:** for fooling and for catching, and riskier words pay more.
5. **Your pair partner:** a rival. Everyone scores alone, you don't guess your rival, and whoever of the group fools the bigger share of readers gets a bonus.
6. **Twists:** a clean player with no word; a hand-picked round where your rival gives you your word; a double plant to end.
7. **Look:** Claude's pick of the two offered: newspaper clippings on a cutting mat, sentences as taped-in typewriter strips, guesses in red pencil, the title in ransom letters.

## The match
1. **Room.** M33's rooms, as built. The host starts at 4 players or more: with 3 everyone would share one clipping and nobody could guess.
2. **Groups.** Each round the players are shuffled into pairs; with an odd count one group is three. A group shares one clipping: a short news story with a gap for each of its players.
3. **Write.** Each player writes one sentence for their gap, on one timer. It must hold their code word, spelled exactly, as a whole word.
4. **Guess.** Each player reads every other group's clipping, with the sentences pasted in and marked with who wrote them, and for each sentence either taps the word they think was planted, or calls it nonsense, or (from round 2) calls it clean.
5. **Reveal.** One sentence at a time, cut out of its clipping and shown large. Each circled word is stamped in turn with the pictures of who circled it, wrong words first and the planted word last; then a tally of who caught it and who was fooled, and the points, before the next sentence. A thrown-out sentence is crossed out. The scores at the top follow the reveal.
6. **Three rounds,** then the final scores, Play again and Return to lobby.
   - **Round 1, plain:** you pick one of three words: a plain one worth 1, an odd one worth 2, a weird one worth 3.
   - **Round 2, hand-picked:** the player before you in your group picks which of your three words you get. One player is clean.
   - **Round 3, double plant:** you pick two of your three words and plant both in one sentence; readers tap two words. One player is clean, never the one from round 2.

## Scoring
- **Catching:** 1 point for tapping a planted word. In the double plant, 1 for each and 1 more for both.
- **Sneaking:** the word's value for every reader who did not tap it. In the double plant, the two values added up and doubled, for every reader who tapped neither; a reader who taps either pays you nothing.
- **Clean:** the clean player gets 2 for every reader who taps any word of theirs. A reader who calls clean on them gets 2. Calling clean on a planted sentence scores nothing and counts as fooled.
- **Nonsense (the answer to gibberish):** if more than half of a sentence's readers call it nonsense, it is thrown out: its writer scores nothing for it and each caller gets 1. Otherwise a caller gets nothing and counts as fooled. Tapping the exact word already punishes a list of nouns less than it should (a reader has one tap among many odd words), so the readers are given the vote.
- **Rival bonus:** in each group, the player who fooled the biggest share of readers gets 2; tied, 1 each; if nobody was fooled, none.
- A reader who runs out of time on a sentence counts as fooled.
- **Words are nouns, verbs and adjectives alike** ("borrowed", "grumpy", "moonwalked"), at every value, so a reader can't just circle the odd noun. A verb is given in one tense and must be used as spelled.

### Why these: a simulation
Made-up players, not real people, and the chance of a catch is a guess (25%, 45% and 65% for a word worth 1, 2 and 3, moved by skill). 20,000 matches per setting; the script is in the project's shared files (`live-games/codeword-sim.py`). A hint, not proof.

| Players | Leader before the last round wins: paid ×1 / ×2 / ×3 | Last place wins: ×1 / ×2 / ×3 | Best player wins at ×2 (even share) |
|---|---|---|---|
| 4 | 67% / 58% / 51% | 3% / 6% / 8% | 49% (25%) |
| 5 | 63% / 53% / 46% | 1% / 3% / 6% | 43% (20%) |
| 6 | 64% / 53% / 46% | 0% / 1% / 3% | 46% (17%) |
| 8 | 63% / 52% / 44% | 0% / 0% / 1% | 45% (12%) |

- **×2** is taken: the last round can turn the match about half the time and skill still wins far more than an even share. Last place almost never wins at 6 or more; the comeback is for second and third.
- About two thirds of all points come from sneaking, the rest from catching.
- A seat in a group of three scored within about 10% of a seat in a pair, in either direction, at 5 and 7 players. Groups are reshuffled every round, so it is left alone.
- **To watch in a playtest:** whether 75 seconds is enough to write; whether readers use the nonsense call fairly; whether the last round pays too much (in the mock's runs it paid 2 to 3 times a normal round); whether a weird word is ever worth picking.

## Source
- `docs/DECISIONS.md`: Real-time transport, Guest play; `docs/milestones/M33-33b-rooms.md` for the rooms this game runs in.
- The rules come from the human's words above. No published game is copied; close relatives are spoken word-smuggling party games (ContraBanter, 2024).
- The mock loads five Google Fonts (Abril Fatface, Anton, Bitter, Permanent Marker, Special Elite; Bitter replaced Libre Caslon Text after the human's "too much like Times New Roman") from fonts.googleapis.com. **Not in SOURCES.md:** before any of them goes into the app it needs an entry and its licence file, as Lilita One has.

## Security changes proposed (each needs the human's yes, at 36b)
- **New tables** in `private` for a match's clippings, sentences and guesses, with RLS and only the grants `plor_app` needs.
- **The server runs the game:** a player's page never receives another player's code word, who is clean, or a guess, before the reveal.
- **Player-written text shown to others.** Sentences go through the bad-word list (`src/game/ldnoobw-en.ts`) as room names do; the host can remove a player.

## Parts, one PR each
- **36a, the rules and the look:** this ticket and a mock against scripted players (`docs/research/mocks/36a/`). Nothing in the app changes.
- **36b, the match:** the game on M33's rooms, behind the lobby's choice of game. Needs M33 33c's match plumbing first.
- **36c, clippings and words:** enough clippings and words that a group doesn't see repeats in an evening, with an admin page to add them.

## Acceptance criteria
36a:
- [x] The rules are one file with no page in it, and tests cover grouping at 4 to 8 players, the hand-picked giver, the clean pick, a sentence's checks, and each scoring rule (`npx vitest run docs/research/mocks/36a`).
- [x] A whole match can be played by clicks at 390 × 844 and 1280 × 800 with no console error.
- [ ] The human has played the mock and said what to change.

36b and 36c (written in full when 36a is approved):
- [ ] 8 browsers finish a match on a running server; no message to a player holds another's code word, the clean player, or a guess before the reveal.
- [ ] The same seed and moves give the same groups, words and scores.
- [ ] When a timer runs out the server writes or guesses for whoever hasn't.

## Out of scope
- Guessing who wrote a sentence (sentences are signed); teams; points, streaks or leaderboards on the rest of Plor; the app's own fonts and art for this look (36b).

## Numbers
| Value | Used for | Origin |
|---|---|---|
| 2, or 3 once when the count is odd | players in a group | the human, 2026-12-25 ("2 groups of 2"); the trio is Claude's, told to the human with no objection |
| 4 to 8 | players | 8: M33; 4: Claude's, since 3 leaves nobody to guess |
| 1 sentence each | writing | the human, 2026-12-25 |
| 3 words to pick from, worth 1, 2, 3 | riskier words | Claude's, told to the human 2026-12-25 with no objection |
| 120 characters; 150 in the double plant | longest sentence | Claude's ("it can't be too long"), told to the human; 150 is Claude's |
| 4 words | shortest sentence | Claude's guess |
| 1; +1 for both | catching | Claude's proposal, simulated |
| ×2 | the double plant | Claude's proposal, simulated |
| 2 and 2 | the clean player per tap; a right clean call | Claude's proposal, simulated |
| over half; 1 | readers to throw a sentence out; a caller's pay | Claude's proposal |
| 2, or 1 each | rival bonus | Claude's proposal, simulated |
| 3 rounds | a match | the human's three twists, one round each |
| 75 s; 25 s a sentence | writing; guessing, as the lobby's defaults | Claude's guesses (25 since the clippings got longer). The host changes both in the lobby: the human, 2026-12-25 ("should be adjustable in the lobby") |
| 45, 60, 75, 90, 120 s; 15, 20, 25, 35, 45 s | the lobby's choices for the two times | Claude's guesses |
| about 100 words, 5 or 6 sentences besides the gaps | a clipping | Claude's, from the human's "a little bit short" (the first mock's were about 45) |

## Assumptions
- The pasted sentences are signed, so "who" is not guessed; the human chose tapping the word.
- A word must appear exactly as given: "walruses" does not count for "walrus". Simple to check and to explain.
- The clean player is told only on their own screen; in the hand-picked round their rival still picks a word for them and never learns it was ignored.
- Out of time, the server writes "Nobody mentioned the <word> at all." for a player with no valid sentence.

## Plan
36a, done:
1. Rules as `rules.js` → verify: `npx vitest run docs/research/mocks/36a` passes.
2. The mock page → verify: a Playwright run clicks through three rounds at phone and desktop size with no page error.
3. Scoring numbers → verify: `python3 codeword-sim.py` prints the table above.

36b and 36c: written once 36a is approved.

## Removes
Nothing: a new game beside Favorites.

---
*Fill in the sections below at the end.*

## Source diff
| Source says | We built | Why different |
|---|---|---|
| "guess who or what word was injected" | what word only | the human then chose tapping the word; sentences are signed so rivals can be compared |
| "the second round [...] you get to give them a word" | you pick which of their three words they get | a typed word could be anything; a pick of three keeps the values and can't be abused |

## Evidence
- **36a, the mock:** a private page, https://claude.ai/artifact/YH9cUKCT3GvWEvFnbX1er4 (source `docs/research/mocks/36a/`). `npx vitest run docs/research/mocks/36a`: 11 passed. `npx eslint docs/research/mocks/36a`: clean. Playwright, real clicks through all three rounds at 390 × 844 and 1280 × 800: both reached the final scores, no page or console errors. The other five players are scripted and their sentences were written ahead of time, so the mock shows the flow and the look, not how real people write. **Second version, after the human's notes:** the same page; the same checks pass again (11 tests, eslint clean, three rounds by clicks at both sizes with no errors, the running scores equal to the final ones after each round, a list of nouns thrown out and crossed out). The scripted players always call nonsense on a sentence with almost no small words; real readers will vote as they like.

## Review
- Blocking findings and how each was fixed:
- Deferred to ROADMAP "Next revision":
