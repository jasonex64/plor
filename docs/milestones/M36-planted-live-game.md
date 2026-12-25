# M36 — Planted, the code word live game (working name)

**Status:** 36a (rules and mock) is merged (#372). 36b, the game in real rooms, is built in one PR with one migration, on the human's word to build and to merge overnight (2026-12-25): [M36-36b-match.md](M36-36b-match.md). Waits on the human: playing it with friends. 36c, more clippings and lines for late players, is built in its own PR ([M36-36c-more-clippings.md](M36-36c-more-clippings.md)). The clippings are edited on `/admin/live` ([M33-33d-live-games-admin.md](M33-33d-live-games-admin.md)).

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
- **After playing the second mock:**
  - One clipping at a time: "each clipping review should be simultaneous, so everyone should vote on the clipping, then the review/scoring, then go to next clipping".
  - The review: "the buildup is also too slow for review. first, it should highlight the word in question, then it should say who guessed it, THEN it should cross it out if it wasn't the right word, not just display if the word is wrong immediately, it ruins the suspense that way. if multiple people chose a word, it should slam down one by one in quick succession"; "some of the animations dotn really have enough impact, they kinda just float or appear".
  - Waiting and nonsense: "the "otis is writing" should have a little idle animation, maybe some scribbling/erasing/etc. or even the ... being animated"; "if you're calling nonsense, it should say who's calling it so like u can see how many ppl are voting it".
  - The hand-picked round: "timer when selecting rival's word, and u can type your own for the biggest bonus (they'll know u typed it). also in the case of even players, everyone still has to give a word to someone bc if one person doenst get prompted to give a word to someone its quite obvious they're the clean one".
  - The end and kudos: "in the final scoring round the most fooled passage should be featured or maybe 2 of them. each player should also be able to give a kudos each round to the funniest/best written passage for a bonus that's added at the end (best writer)".
  - Pictures: "I don't like the current drawings of the little people. They don't look personalized enough. Maybe they don't have to be human either".
- **After the third mock** (the human, 2026-12-25):
  - Review: "the right answer should have a different transition than the others, and it's a bit too violent. i like how the stamp on the word is dynamic but the entire paper shaking is a bit much, or at least done too tastelessly". The paper no longer moves; a wrong word gets a pencil strike drawn through it, the planted word flips over to red like a pasted cutting with a ring going out from it.
  - Kudos: "i also dont see how to give kudos (should be done simultaenously as you are int he middle of guessing which words are planted, reveal comes at the end)". The kudos button sits beside each sentence while you read; the separate kudos step is gone.
  - The planted word's reveal, a few minutes later: "the caught one kinda echoes a bit and it looks a bit sloppy, like the red rectangle keeps rigning/extending it looks unnatural". The ring and the strip's lift are gone: the word flips to red once.
  - The typed word, confirming Claude's reading: "a typed word pays 4 to the person who uses it".
  - The thrown-out sentence, with a screenshot of the stretched cross: "the nonsense part does look a bit weird like these lines make no sense conceptually". The cross is gone: a red pencil line is drawn through each line of the sentence, under the Thrown out stamp.
  - Waiting on each other: "how do we make sure theres no bottlenecks i.e. everyone has to click "next clipping" a lot and it could slow down the game". Claude's answer, for 36b: nobody clicks to move on. The server's clock moves the room, a step ends early when everyone is done, the review plays by itself, and a player who is late scores nothing for that step. The mock keeps its buttons because one person plays it. The human: "no its ifne i think we have most of the game down."
  - Word forms: "we should have a semantic rule of the word itself being used: for example, light should also allow lights, bright should allow brightly, eat should allow eating, etc. is that too flexible?" Claude's answer: not too flexible if it is only an ending added to the given word, which a program can check the same way every time (Match, step 3).
- **The word to build** (the human, 2026-12-25, answering Claude's "Say \"build Planted\" when you're ready", which named the new private tables, the server running the game and the bad-word filter on sentences and typed words): "Aside from that, we can get to building it. Although I will say, like, I want to get feedback from people that play it. [...] I think to move forward, I think I'm going to have to get real feedback from other people." So 36b's first aim is a version friends can play, and its numbers and wording stay easy to change afterwards.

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
3. **Write.** Each player writes one sentence for their gap, on one timer. It must hold their code word as a whole word, as given or with one ending added: -s, -es, -d, -ed, -ing, -ly, -er, -est, with the usual spelling changes (bake, baking; run, running; carry, carried; happy, happily). Irregular forms (eat, ate) and anything added in front (light, delight) don't count. A reader who taps that form has caught the word.
4. **One clipping at a time.** Everyone outside a clipping's group reads it together, on one timer, with the sentences pasted in and marked with who wrote them. For each sentence a reader taps the word they think was planted, or calls it nonsense, or (from round 2) calls it clean. Nonsense calls are public as they are made: everyone sees who is calling and how many. The clipping's own group watches.
5. **Its review, straight after.** One sentence at a time, cut out and shown large. A circled word lights up, the pictures of who circled it land one by one, and only then is it crossed out or turned red: wrong words first, the planted word last. Then a tally of who caught it and who was fooled, and the points. A thrown-out sentence is crossed out. The scores at the top follow the review. Then the next clipping.
6. **Kudos.** While reading, each player may give one kudos a round to a sentence that isn't theirs (their rival's too), and may move it until the round's last clipping is locked in. Kudos stay secret until the end.
7. **Three rounds,** then the final scores with the kudos added, the best writer named, the two sentences that fooled the biggest share of readers featured, Play again and Return to lobby.
   - **Round 1, plain:** you pick one of three words: a plain one worth 1, an odd one worth 2, a weird one worth 3.
   - **Round 2, hand-picked:** on a short timer, the player before you in your group picks which of your three words you get, or types a word of their own, which pays you 4 and is shown to you as typed. Everyone gives a word and everyone is handed one, the clean player included (theirs is ignored), so nobody can tell who is clean from who was asked. One player is clean.
   - **Round 3, double plant:** you pick two of your three words and plant both in one sentence; readers tap two words. One player is clean, never the one from round 2.

## Scoring
- **Catching:** 1 point for tapping a planted word. In the double plant, 1 for each and 1 more for both.
- **Sneaking:** the word's value for every reader who did not tap it. In the double plant, the two values added up and doubled, for every reader who tapped neither; a reader who taps either pays you nothing.
- **Clean:** the clean player gets 2 for every reader who taps any word of theirs. A reader who calls clean on them gets 2. Calling clean on a planted sentence scores nothing and counts as fooled.
- **Nonsense (the answer to gibberish):** if more than half of a sentence's readers call it nonsense, it is thrown out: its writer scores nothing for it and each caller gets 1. Otherwise a caller gets nothing and counts as fooled. Tapping the exact word already punishes a list of nouns less than it should (a reader has one tap among many odd words), so the readers are given the vote.
- **Kudos:** 1 point each, added at the end. The player with the most is the best writer (all of them, if tied).
- **Rival bonus:** in each group, the player who fooled the biggest share of readers gets 2; tied, 1 each; if nobody was fooled, none.
- A reader who runs out of time on a sentence counts as fooled.
- **Words are nouns, verbs and adjectives alike** ("borrow", "grumpy", "moonwalk"), at every value, so a reader can't just circle the odd noun. Every word is given in its plain form ("borrow", "moonwalk") and may take an ending (step 3).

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
- **Player-written text shown to others.** Sentences and typed words go through the bad-word list (`src/game/ldnoobw-en.ts`) as room names do; the host can remove a player.

## Parts, one PR each
- **36a, the rules and the look:** this ticket and a mock against scripted players (`docs/research/mocks/36a/`). Nothing in the app changes.
- **36b, the match:** the game on M33's rooms ([M36-36b-match.md](M36-36b-match.md)). The game is chosen on the Live tab, before the room is made.
- **36c, clippings and words:** enough clippings and words that a group doesn't see repeats in an evening, with an admin page to add them.

## Acceptance criteria
36a:
- [x] The rules are one file with no page in it, and tests cover grouping at 4 to 8 players, the hand-picked giver, the clean pick, a sentence's checks, and each scoring rule (`npx vitest run docs/research/mocks/36a`).
- [x] A whole match can be played by clicks at 390 × 844 and 1280 × 800 with no console error.
- [x] The human has played the mock and said what to change (four times, 2026-12-25).

36b: see [M36-36b-match.md](M36-36b-match.md). As first written:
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
| 4 | a word your rival typed for you | the human: "type your own for the biggest bonus", "a typed word pays 4 to the person who uses it" |
| 3 to 14 letters, one word | a typed word | Claude's guess |
| -s, -es, -d, -ed, -ing, -ly, -er, -est | the endings a code word may take | Claude's proposal, for the human's "light should also allow lights, bright should allow brightly, eat should allow eating" |
| 20 s | picking or typing your rival's word | Claude's guess, for the human's "timer when selecting rival's word" |
| 1 a kudos, one kudos a round | kudos | Claude's proposal, for the human's "a bonus that's added at the end" |
| 2 | sentences featured at the end | the human, 2026-12-25 ("or maybe 2 of them") |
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
| "the second round [...] you get to give them a word" | you pick one of their three words, or type one | the human added typing after the second mock |
| "type your own for the biggest bonus" | the typed word pays the player who must use it 4 | read as the bonus being theirs; the human may have meant the giver |
| "generated little profile writers", then "they don't have to be human" | six desk tools with eyes (scissors, glue, mug, pencil, tape, ink) | in the look's world and told apart by shape; in the app a player would pick theirs |

## Evidence
- **36a, the mock:** a private page, https://claude.ai/artifact/YH9cUKCT3GvWEvFnbX1er4 (source `docs/research/mocks/36a/`). `npx vitest run docs/research/mocks/36a`: 11 passed. `npx eslint docs/research/mocks/36a`: clean. Playwright, real clicks through all three rounds at 390 × 844 and 1280 × 800: both reached the final scores, no page or console errors. The other five players are scripted and their sentences were written ahead of time, so the mock shows the flow and the look, not how real people write. **Second version, after the human's notes:** the same page; the same checks pass again (11 tests, eslint clean, three rounds by clicks at both sizes with no errors, the running scores equal to the final ones after each round, a list of nouns thrown out and crossed out). The scripted players always call nonsense on a sentence with almost no small words; real readers will vote as they like. **Third version:** the same page, now one clipping at a time with its review, public nonsense calls, a typed word for the rival, kudos, the featured sentences and tool pictures. `npx vitest run docs/research/mocks/36a`: 14 passed; eslint clean; three rounds by clicks at both sizes, no errors; the kudos given add up to 6 a round and the final scores equal the round scores plus kudos. When the human types a word, the scripted rival's sentence is a stock one, so it is easy to catch; a person would write their own. **Fourth version, after the human's third notes:** the same page. `npx vitest run docs/research/mocks/36a`: 16 passed (2 new: which endings count and which don't; tapping a word with an ending is a catch). `npx eslint docs/research/mocks/36a`: clean. Playwright by clicks through three rounds at both sizes, each sentence written with an ending on its code word ("windows", "laughs", "forgets") and accepted, one kudos given while guessing each round: final screen reached, no page or console errors, 18 kudos in all (6 a round). The new review animations were checked as still frames only, with motion reduced.

## Review
- Blocking findings and how each was fixed:
- Deferred to ROADMAP "Next revision":
