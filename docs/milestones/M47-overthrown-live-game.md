# M47 — Overthrown, the boss battle live game (working name)

**Status:** in review: 47a, the rules and a playable mock. Waits on the human: playing the mock, and the word to go on. No migration.

## Goal
3 to 16 friends in a live room fight over one throne: the king hides an answer to a question, and everyone else throws answers at it to take the crown.

## Who uses it / what breaks without it
- Used by: a group of friends in a live room (M33's rooms), each on their own phone or computer. 47a is used by the human alone, to judge the game before it is built.
- Breaks without it: the live rooms stop at 8 players and two games; the human asked for a third and a bigger one (2026-12-26).

## The human's words (2026-12-26)
- **The idea:** "kind of based off of like King of Tokyo, where you have like a king in the middle and everyone's trying to take him down. But we're going to use some of the word prompts"; "the lobby should have like a bigger cap, like maybe 16 players max"; "if a player is able to successfully guess the boss's answer to the prompt, then they'll either become the new boss or deal some damage and then eventually become the new boss".
- **Harder for a king who stays:** "each round the collective masses, either individually or as a group, will either vote for like an advantage or some sort of way to make it easier to catch the boss. Like for example, his answer can't have the letter A in it [...] Or maybe he gets less time to answer, and then if he doesn't answer, it's like autofill".
- **The king's tools:** "maybe you can shield yourself from one specific player".
- **Points:** "each round you're the king, you get points, and then you get points for, you know, successfully taking over. [...] we can have bonuses for just like answering prompts using like the rarity system [...] So it's not like you don't earn anything unless you correctly catch them".
- **Movement:** "the attacks are being launched at the boss, and then he's deflecting them and see if he's getting hit by it. And then there should be like a usurping animation where one of the masses takes over the position of the king".
- **The ramp, in place of Claude's clues between waves:** "the first round, the "king" should probably be able to avoid detection, and after all it could have multiple people throwing answers at once. maybe the longer the king goes undefeated the prompts become more narrow and then add more waves. 2a, 3a, 4a." (2a: whoever lands the last hit takes the throne. 3a: mascots picked in the lobby. 4a: the crowd votes on one curse together.)
- **16 players:** "a 15 on one sounds too much so maybe do like 2 bosses but then idk how they would interact w each other".
- **After Claude's first two-king idea (a guess every wave, a hit steals a heart):** "we need a proper point tally system that makes sense, and what u said about the kings going after each other is a bit confusing. since if they both match, then do they both hit each other? how would one deal damage without gettign retaliated from one prompt".
- **Waiting:** "I just want to make sure there's not too much idle time, like waiting time for the players that aren't the king and just in general. [...] people should be all writing stuff at the same time, deciding stuff at the same time. There shouldn't be a long wait for someone."
- **Characters:** "16 simply drawn mascot characters that u can pick from in the lobby screen, and each character has a "transformed" version of them when they're the king"; later "make 20 so that ppl have a few more options". The drawings are made apart from this ticket.

## Source
- No outside source: the rules are the human's words above and Claude's design from them, tested in made-up matches (Evidence).
- The answers are Plor's own researched lists, `content/lists/` (M23).
- `docs/research/mocks/36a/` is the pattern for the mock: rules as a plain script with tests, and a page that loads it.

## The rules
`docs/research/mocks/47a/rules.js` is the rules in full, `rules.test.mjs` what they promise.
- **A wave:** everyone in the crowd throws one answer at once, unseen until the wave ends. A miss is crossed off for the round. A hit costs the king one heart, however many hit, and ends their round.
- **The ramp:** a king's 1st round has one wave and any answer; the 2nd two waves and six starting letters; the 3rd three waves and three letters; from the 4th three waves and one letter.
- **At the same time:** the king hides while the crowd picks its first throw; the king plants a trap word while the crowd picks each later throw; the king may shield against one player for the next round, once a reign, while the crowd votes on the curse.
- **Curses** stack until the king falls: a forbidden letter (two at most), the answer's rarity shown, its length shown, half the time to hide.
- **Two kings from 9 players:** the crowd splits in half, each half with its own king. Once a round each king guesses the other's answer: if only one is right, the other loses a heart; if both are, nobody does.
- **The throne** goes to whoever landed the last hit: with several, the most hits this reign, then the faster. If only the other king landed it, it goes to the fallen king's crowd: the most hits, then the lowest score.
- **A crowd whose king is done for the round,** while the other kingdom plays on, keeps throwing by the same limits, for points only.
- **Everyone scores alone.** Most points after the last round wins.

## Acceptance criteria
47a:
- [x] The rules run without a page, and the same seed and moves give the same match.
- [x] A new king who hides well is almost never found in their first round, and usually is by their fourth.
- [x] A king and a member of the crowd earn about the same a round.
- [x] A person can play whole matches against scripted players, as king and as crowd, with one king and with two, on a phone and a computer, with no page error.
- [ ] The human has played it and said whether to build it.

47b, the game in real rooms, and 47c, the look with the final drawings: written once 47a is approved.

## Out of scope
- Anything in the app, and rooms of 16: rooms are capped at 8 by the database (one of eight colours a seat, `20261225020000_live_rooms.sql`), so 47b needs a migration, proposed to the human first.
- The final drawings. The mock's mascots and arena are placeholders.

## Numbers
Every value is in `N`, `docs/research/mocks/47a/rules.js`.
| Value | Used for | Origin |
|---|---|---|
| 16 players at most | the room | human, 2026-12-26: "maybe 16 players max" |
| 3 players at least | the room | Claude: with 2 there is no crowd |
| 9 players | the second king | Claude, told to the human 2026-12-26; keeps a crowd at 7 or fewer |
| 2 hearts | a reign | Claude, simulated: with 1 (`sim.mjs 100 1`), finished reigns last 3.0 to 3.8 rounds in place of 4.2 to 5.1, and 98% to 100% of winners had been king |
| waves 1, 2, 3; letters any, 6, 3, 1 | the ramp | the human's ramp; the values are Claude's, simulated |
| 1, 2, 3 | a common, uncommon, rare throw | the human's "rarity system"; the values are Claude's |
| 5, 2, 2, 2 | a hit, the throne, a king's wave survived, a trap | Claude, simulated (Evidence), told to the human 2026-12-26 |
| 30, 20, 12 seconds | hiding, a later wave, the vote | Claude's guess, to tune by playing; the lobby changes them |
| 3 of 4 players, 6 seconds | the last ones to lock in | Claude, told to the human 2026-12-26 |
| 6 answers | the common and uncommon answers a narrowed question leaves | Claude's guess |
| 4 letters | one typo forgiven | `TYPO_MIN_LETTERS`, `src/config/tunables.ts` |
| 8 rounds | a match | Claude's guess; the lobby changes it |

## Plan
47a:
1. Rules as `rules.js` → verify: `npx vitest run docs/research/mocks/47a` passes.
2. Points → verify: made-up matches keep a king's and the crowd's pay a round within about 20%. A throne that has to pay more than a hit to matter would disprove the table.
3. The mock page → verify: Playwright clicks through whole matches at phone and desktop size with no page error.

## Removes
Nothing: a new game beside Biggest Fan and Planted.

---
*Fill in the sections below at the end.*

## Source diff
| Source says | We built | Why different |
|---|---|---|
| "each round you're the king, you get points" | 2 points for each wave a king survives | later rounds have more waves, so staying pays 2, 4, then 6 a round with one number to remember |
| "make 20 so that ppl have a few more options" | 16 mascots in the mock, from the first sheet | the 20 aren't drawn yet, and which are in the cast is being settled with the drawings |

## Evidence
47a, 2026-12-26:
- **The mock:** a private page, https://claude.ai/artifact/RhPq4jwCWz9B8GGskgkKxL (source `docs/research/mocks/47a/`).
- `npx vitest run docs/research/mocks/47a`: 17 passed. `npx eslint docs/research/mocks/47a`: clean.
- **Made-up matches** (`node docs/research/mocks/47a/sim.mjs 200`: seeds 1 to 200 at each size, bots from `bots.js`; how much a bot knows is a guess):

| Players | King found, by round of the reign | King's points a round | Crowd's points a round | Winners who had been king | The leader before the last round won |
|---|---|---|---|---|---|
| 4 | 0, 10, 28, 68% | 3.4 | 3.7 | 93% | 86% |
| 8 | 0, 17, 58, 86% | 3.1 | 3.3 | 79% | 79% |
| 16 | 1, 19, 58, 89% | 3.5 | 3.7 | 88% | 63% |

- **Playwright, by clicks** (a throwaway script, not in the repo), four rounds each, to the final scores, no page or console error, no sideways scroll: 390 × 844 as king with 16 players, 1280 × 800 as crowd with 16, 700 × 640 with 4. The page checks after each round that the points it listed add up to the score, and logs an error if not.
- Not checked: real people, a real phone, and movement beyond still frames. With 4 players the leader is seldom caught in the last round.

## Review
- Blocking findings and how each was fixed:
  1. "You start as: The crowd" could still seat the person as the second king (11% of matches at 10 players). `newMatch` takes `last`, and a test checks both choices over 100 seeds a size.
  2. The page said an answer could still be changed when locking it ended the wave. It now says it can be changed until everyone is in.
  3. The simulated numbers had no script. `sim.mjs` prints the table, and the tests play their matches with it.
- Fixed too: a word could be thrown for points again and again once a king was done; the king couldn't change the hidden answer with two kings; a resize during the throws redrew the stage; the last round's points weren't broken down; the lobby skipped some sizes.
- Deferred to ROADMAP "Next revision": one item, the shared clock under "Hurry up".
