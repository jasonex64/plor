# M35 — Potluck, the hot potato memory game (working name)

**Status:** planned. The human described the game and took Claude's suggestions "for now" (2026-12-24); 35a, a playable mock against scripted players, is made. Nothing in the app is built, and nothing is until the human has played the mock and approved this ticket.

## Goal
Up to 8 friends in a live room draw dishes, pass them around under lids while a hidden timer runs down, and stay in by remembering what is under each lid and who made it.

## Who uses it / what breaks without it
- Used by: a group of friends in a live room (M33 33b's rooms), signed in or not.
- Breaks without it: the live rooms have one game, Favorites. The human wants three (memory passing, Favorites, match the group).

## The human's words (2026-12-24)
- **Turns:** "it's going to be kind of like hot potato style. So there should be something in the middle that like ticks down. In Krillian, it's a pufferfish, but we can do something else."; "everyone has their prompt or drawing on their head, or like shown to the other players. Everyone gets a chance to like look at it before the game starts."; "Player A is given one of the random cards or prompts dealt, and it has to answer something, either what it is or who drew it."; "he kind of gifts that duck to another player [...] since he can only have one thing, he has to now say what he has."
- **Calling it:** "the person that's been given the thing can be like, actually, I think it's not that. Like, they can call BS on it. [...] there'll be like a benefit if something's right. And then if they're wrong, they lose a life."
- **Lives:** "let's say one has like 3 lives. You can get more lives if you answer a bunch correctly in a row."
- **Harder over time:** "each player will get another prompt to draw or answer, and they get a chance to add some scribbles onto the previous one. [...] now each player will have more than one, I guess, item in front of them. And now they get to choose which item they would like to give away."
- **Knocked out:** "after a person gets eliminated, to make sure that they can still keep playing, they will get a chance to throw more sort of prompts or items into the pool until one player's alive."
- **Prompts:** "just like a drawing prompt and maybe a question prompt, or maybe just 2 drawing prompts."
- **Look:** "As for like the theming and how it looks, I haven't really thought about what would be good yet. So any suggestions would be appreciated". Earlier, in the project chat: "what about like cranium board game style".
- **Kind of game** (all live games): "easy to understand, replayable, and ideally not too punishing [...] a nice comeback mechanic"; "more competitive games rather than cooperative".

## Answers
Claude's suggestions, 2026-12-24: the timer travels with the turn; scribbles change the answer; anyone may call BS, first tap wins; bluffing is allowed; answers are tapped from a list; the timer is hidden. Picks offered: (1) knocked-out players (a) add things, (b) that plus a swap of two players' things in plain sight, (c) b plus a way back in; (2) scribbles (a) change the answer or (b) only the picture; (3) first prompts (a) one drawing, questions from round 2, (b) one of each, (c) two drawings; (4) theme (a) dinner party, (b) gift swap, (c) toy box. Claude recommended 1b, 2a, 3a, 4a in a chunky, colourful board game look.

1. The human: "Yeah, let's just go with the suggestions for now, and then we can kind of work from there."
2. The human, on who builds it: "Can this one be done in Fable? The entire game in the drawing?" Read as: Fable makes the whole game, rules and drawings. The session was switched to Fable.

## The match
1. **Room.** M33 33b's rooms: a code, 3 to 8 players, a colour each.
2. **Draw.** Everyone draws one thing from a prompt, in their colour. That is a dish.
3. **Look.** Every dish is shown with its name, who made it and whose place it sits at. Then the lids go down, for the holder too.
4. **A turn.** The holder picks a dish in front of them, but not the one that has just arrived unless it is their only one. The game asks one question, what is under it (two turns in three) or who made it, and they tap an answer from a list. The right answer is always on the list; they may tap a wrong one on purpose. Then they pick who gets it.
5. **Call BS.** For a few seconds anyone still in, but the giver, may call it; the first tap wins. The lid comes off for everyone. If the giver was right the caller loses a heart; if not, the giver does. Whoever lost the heart keeps the dish and takes the next turn. If nobody calls, the dish moves on unseen and the receiver is next.
6. **Hearts.** Three each. Four right in a row (a claim that got through or held up, or a right call) win one back, never past three. At none you are out and your dishes go back to the kitchen.
7. **The cooker.** A hidden timer of 30 to 60 seconds a round that runs only while someone is choosing; the cooker rattles harder as it runs down. When it blows, the holder loses a heart and the round ends. A new holder gets at least 8 seconds, then 6, 4 and 2, the first four times that is needed in a round, then nothing extra.
8. **Between rounds.** Everyone adds a dish: a drawing, or from round 2 sometimes a question ("best day of the week") whose answer is the dish. Everyone still in scribbles on someone else's drawing from a prompt, which changes its name: "duck" becomes "duck on fire". Then every dish is dealt again, min(round, 3) each, never one you made, and everyone looks again.
9. **Knocked out.** They still add a dish each round, and once a round they swap two lids that sit in front of two different players, in plain sight.
10. **End.** Last one in wins. The end screen ranks by who lasted longest.

A holder with nothing in front of them is served a dish from the kitchen, shown to everyone.

### Why these: a simulation
Made-up players, not real people; 1,500 matches a setting. The script is in the project's shared files (`live-games/potato-sim.py`), not in this repo. A hint, not proof.

| Players | Who may call | Middle match | First one out waits | Best rememberer wins (even share) | False claims that get through |
|---|---|---|---|---|---|
| 3 | receiver only / anyone | 8.1 / 7.3 min | 3.0 / 2.9 min | 49% / 49% (33%) | 52% / 37% |
| 5 | receiver only / anyone | 14.3 / 10.4 min | 8.3 / 6.2 min | 38% / 40% (20%) | 54% / 28% |
| 8 | receiver only / anyone | 23.2 / 14.7 min | 16.4 / 10.3 min | 30% / 31% (12%) | 57% / 21% |

- Anyone calling keeps 8 players under 15 minutes and catches most bluffs; the human's "the person that's been given the thing" calling alone lets over half through.
- The first player out waits 6 to 10 minutes at 5 to 8 players, hence the swap as well as adding dishes.
- With 2 hearts a match is about a third shorter. Three is the human's number and stays.
- **To watch in a playtest:** whether drawing between rounds drags; whether a swap from the kitchen feels unfair; whether "who made it" is too easy, since a drawing is in its maker's colour.

## Source
- The human's words above. The starting points were the card game That's Not a Hat (pass a face-down card, say what it is, the receiver may refuse) and Krillion's Puffer Party (a hidden fuse that keeps ticking as it is passed). Ours differs in the drawings, the scribbles, calling by anyone, choosing who gets it, hearts won back, the kitchen. Neither game's name, art or text is used.
- When built: `docs/DECISIONS.md` and `docs/SOURCES.md` as for M33 (Real-time transport, Guest play, Row-level security in `private`).

## Security changes proposed (each needs the human's yes, at the build ticket)
- New tables for a match's dishes, drawings and moves, as M33's.
- The server runs the game: a page never receives what is under a lid, the timer's length, or which lid is which beyond its place at the table, until the lid comes off.
- Typed answers and drawings are shown to the room: answers go through the bad-word list; a drawing is lines, with M33 33b's limits.

## Parts
- **35a, the mock:** `docs/research/mocks/35a/` (`index.html`, `rules.js`, `rules.test.mjs`). Nothing in the app changes.
- **35b on:** written once the human has played the mock.

## Acceptance criteria (35a)
- [x] The rules are code with no page in them, and `node docs/research/mocks/35a/rules.test.mjs` passes.
- [x] Whole matches finish by real clicks at phone and computer size, with no page error.
- [ ] The human has played it and said what to change.

## Out of scope
- Anything in the app; chat, names and joining (33b has them); points or dabloons for live games; a way back in for knocked-out players (pick 1c, not chosen).

## Numbers
| Value | Used for | Origin |
|---|---|---|
| 3 | hearts | the human, 2026-12-24 ("like 3 lives") |
| 4 | right in a row for a heart back | Claude's proposal, simulated |
| 30 to 60 s | the cooker, a round | Claude's proposal, simulated; Krillion uses 10 to 30 s with one word a turn |
| 8, 6, 4, 2 s | the least a new holder gets | Krillion's 8 s; the steps down are Claude's, so quick players can't keep a round alive for ever |
| min(round, 3) | dishes dealt to each player | Claude's proposal |
| 2 in 3 | turns that ask what, not who | Claude's guess |
| 6 | answers to tap from | Claude's guess |
| 3.6 s | the time to call | Claude's guess |
| 40 s, 25 s, 30 s | drawing, scribbling, answering | Claude's guesses |
| 3 to 8 | players | 33b's rooms |

## Assumptions
- "The entire game in the drawing" (answer 2) means Fable builds all of it. **Unverified** with the human.
- Bluffing on purpose is wanted. The human's words only cover forgetting.

## Plan
Written per part, once this ticket is approved.

## Removes
Nothing: a new mock.

---
*Fill in the sections below at the end.*

## Source diff
| Source says | We built | Why different |
|---|---|---|
| "the person that's been given the thing" calls BS | anyone still in may call | simulated: the receiver alone lets over half of false claims through and 8 players take 23 minutes |
| "either what it is or who drew it" | the game picks which, per turn | so the giver can't always take the easier one |
| knocked-out players "throw more sort of prompts or items into the pool" | that, and one swap a round | the human's pick 1b |

## Evidence
- **35a:** the mock is a private page, https://claude.ai/artifact/9J6wfVTtfY3hskTmsdwtZk. `node docs/research/mocks/35a/rules.test.mjs`: 16 of 16, among them 3,000 random matches at 3 to 8 players that each end with one winner, and 7,200 deals with nobody dealt their own dish. Playwright, by real clicks: whole matches to the end at 390 x 844 (5 and 8 seats), 700 x 800 (4) and 1280 x 720 (8), no page errors. Each screen was looked at once at 390 and 1280 wide. Not tried on a real phone; the scripted players' memory is made up.

## Review
