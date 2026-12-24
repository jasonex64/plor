# M33 — Favorites, the first live room game (working name)

**Status:** planned; waits on the human's approval, and on questions 1 to 3 below. Nothing is built.

## Goal
Up to 8 friends join a room by code and play one match: they rank their favorites, the answers are shuffled and dealt, and they win tricks by knowing each other.

## Who uses it / what breaks without it
- Used by: a group of friends who already know each other, signed in or not, each on their own phone or computer.
- Breaks without it: Plor has nothing friends can play together at the same time; its games are daily and solo.

## The human's words (2026-12-24)
- **Live games:** "live style games where you can play with your friends at real time. So think of like a Jackbox or a jklm.fun, where like you have these room codes"; "You don't need to sign in, but you could"; "there's no necessarily leaderboard for it".
- **Kind of game:** "easy to understand, replayable, and ideally not too punishing", with "a nice comeback mechanic"; "more competitive games rather than cooperative".
- **Order:** "Let's just do one at a time. So let's just like have one really fleshed out before we do the next one."
- **The room:** "here's the room code. And whenever people join, there'll be a little animation"; "let's just do like 8 for now".
- **The look:** "a hand-drawn scribble aesthetic. So like the line should be not perfect"; "when there's an idle state, the drawings and the game itself should like kind of like move around a little bit"; "8 different colors, kind of like crayon colors".
- **Profile picture:** "you should be able to draw your profile picture for the game [...] you're locked to that color that you're given".
- **Names:** "You should have a display name that you can change. Obviously the same rules should apply where you can't have any profanity. There should be like a limit, alphanumeric characters only. If you're signed in, it should also show your username".
- **Categories:** "they have to write their own category, maybe do 1 or 2 categories"; "Someone else is going to get your category. You don't answer your own category"; "You should be given 2 categories at a time [...] One of them should be the database one. One of them should be like a player written one. And you get to pick one of the 2 to answer. And you repeat this a total of X amount of times."
- **Admin:** "for the admin, that these categories that people play with and they write their own, there should be a way that I can look at them. And if I like it, I can add it permanently to the database."
- **Cards:** "all the cards are all shuffled. And then they get dealt out"; "the card should be the color of the player that they're from"; "You get dealt new cards. And then tally up the final score with the big reveal".
- **End:** "a little leaderboard. And kind of like a play again button. Or like return to lobby button".
- **Chat:** "you should have chat built in. Emotes aren't needed, but chat definitely needs to be integrated in."
- **Open, in the human's words:** "just a simple game of play the highest card is good enough as a game [...] Is that enough of a twist? [...] maybe there should be some sort of twist on it."

## Questions for the human
1. **The twist.** Recommended: **Double** (Rules, below). Alternatives: the human's special card (each writer secretly marks one answer that beats every #1), or no twist beyond the hated card.
2. **X.** Recommended: **2** (Numbers, below).
3. **Profanity.** No profanity check on display names was found in the code: `profile_display_name_format` checks length and characters only, and the bad-word list (`src/game/ldnoobw-en.ts`) is read only by `src/game/misses.ts`. Use that list in rooms for names and categories? In chat too? Recommended: names and categories yes; chat no, since a room holds only people who were given the code. A drawing can't be checked, so the host can remove a player.

## The match
1. **Room.** One player makes a room and is its host. Others join by code or link, up to 8; each gets one of 8 crayon colours nobody else in the room has. While waiting they draw their picture in that colour and set their name. The host starts at 3 players or more.
2. **Write.** Everyone writes X categories.
3. **Pick.** X times, each player is shown two categories, one from the database and one another player wrote, and picks one. A player is never shown their own. Everyone writes X and is shown X player-written ones, so each written category is shown exactly once.
4. **Answer.** Each player fills in all X categories at once: a top 5 in order, plus one thing they hate.
5. **Play, one round per category.** The six cards each player wrote for that round are shuffled together and dealt, six to a player, none their own. A card shows its text, its category and its writer's colour, never its rank. Five tricks are played; the sixth card is left over.
6. **End.** Everyone's real lists are revealed, with the scores and who read whom best. Play again keeps the room; Return to lobby lets people change names and pictures.

Chat is open on every screen.

## Rules of the cards
- Players play one card each, in turn. When all are down, the ranks flip.
- The best rank wins: 1 beats 2, and so on to 5. The hated card loses to everything, except that it beats every #1.
- Players tied for the best card **all** score.
- A trick is worth the round's number: 1 point in round 1, 2 in round 2.
- The winner starts the next trick; on a tie, the tied player who played first does.
- **Double (proposed):** once per round, a player may call Double as they play a card. If it wins they score twice the trick; if not, they lose the trick's points.

### Why these: a simulation
Made-up players, not real people: one reads the others well, the rest guess roughly. 8,000 matches per setting. The scripts are in the project's shared files (`live-games/`), not in this repo. A hint, not proof; a playtest decides.

| Players | Even share | Best reader wins, earliest tie wins, no Double | All tied score, no Double | All tied score, with Double |
|---|---|---|---|---|
| 4 (3 rounds) | 25% | 36.5% | 38.3% | 42.6% |
| 6 (2 rounds) | 16.7% | 21.2% | 22.0% | 25.8% |
| 8 (2 rounds) | 12.5% | 14.5% | 15.7% | 20.1% |

- Without a twist, 8 players is close to luck. Double fixes more of that than anything else tried.
- 59% of tricks tie for the best card with 8 players, so "earliest wins" would decide most of them by seating. Hence all tied players score.
- Tried and dropped: nobody wins a tie and the pot rolls over (less skill); everyone reveals at once (luck); last place always plays last (did not help last place); a wrong Double costing nothing (about half the gain).
- **Comebacks are only partly solved.** Double did not lift last place. What helped was fewer rounds and the later one worth more: with 4 players the leader going into the last round won 43% over two rounds and 52% over three.
- The human's special card was not simulated.

## Source
- `docs/DECISIONS.md`: Real-time transport, Guest play, Row-level security in `private`, App database role.
- `docs/SOURCES.md`: Supabase Realtime (`/authorization`, `/broadcast`, `/limits`), Next.js.
- The rules come from the human's words above and this ticket's approval. The starting point was the card game My Favourite Things; ours differs in the mixed hands, player-written categories, shared ties, round values and Double. Its name, art and text are not used.

## Security changes proposed (each needs the human's yes)
- **Guests in live rooms.** Today only a signed-in player can join a Realtime topic, and only their own. A room needs signed-out players to receive its updates. How is designed in 33b and approved there before it is built.
- **New tables** in `private` for rooms, players, categories, answers and moves, with RLS and only the grants `plor_app` needs.
- **The server runs the game.** Ranks, hands and turns live on the server; a player's page never receives a rank before it flips, or another player's hand.

## Parts, one PR each
- **33a, the look:** private mock pages of the lobby with drawing, the answer screen, a trick and the end screen, in the scribble style. A design session. Nothing in the app changes.
- **33b, rooms:** make, join, names, pictures, host, chat, leaving and coming back.
- **33c, the match:** write, pick, answer, play, end.
- **33d, admin:** the player-written categories, how often each was picked, and Add to the database.

## Acceptance criteria
- [ ] 8 browsers, some signed in and some not, join one room and finish a match on a running server; a ninth is refused.
- [ ] No response or broadcast to a player holds an unflipped rank or another player's hand (a test reads every message of a full match).
- [ ] The same seed and moves give the same deal, tricks and scores, so a logged match can be replayed.
- [ ] Nobody is shown their own category, or dealt their own card, at any size from 3 to 8.
- [ ] Unit tests cover every card rule above, ties and a wrong Double included.
- [ ] A player who drops and returns has the same seat, hand and score; one who doesn't can't stall the match.
- [ ] If the host leaves, the match goes on with a new host.
- [ ] A player-written category appears on the admin page and, once added, is offered as a database category.
- [ ] With reduced motion set, the idle wiggle stops.

## Out of scope
- The other two live games; public rooms or matchmaking; points, streaks or leaderboards on the rest of Plor; emotes; watching a match without playing.

## Numbers
| Value | Used for | Origin |
|---|---|---|
| 8 | most players in a room | the human, 2026-12-24 ("8 for now") |
| 3 | fewest players | Claude's proposal: two make a card's writer obvious |
| 2 | X: categories written, picked, answered, and rounds | Claude's proposal: "1 or 2 categories" written, each used once, 12 answers to type, and closer finishes than 3 |
| 5 + 1 | ranked answers, plus one hated | Claude's proposal, told to the human 2026-12-24, no objection |
| 1, 2 | points per trick by round | Claude's proposal, simulated |
| 12 characters, letters and digits only | room display name | characters: the human; 12: Claude's proposal |
| 60 s, 15 s, 150 s, 15 s | writing, each pick, answering, each turn | Claude's guesses; a playtest sets them |

## Assumptions
- A slow or absent player is never waited on: out of time, a pick or a card is chosen at random, and an unwritten answer becomes a card reading "ran out of time".
- Recovery, as specified here: a page that loses its connection reconnects and asks the server for the room's whole state; each reconnect is logged and counted.
- Joining closes once a match starts and opens again in the lobby.
- **Unverified:** which Supabase plan the project is on. Realtime's documented limits are 200 connections and 100 messages a second on Free, 10,000 and 2,500 on Pro (read 2026-12-24).

## Plan
Written per part, once this ticket is approved.

## Removes
Nothing: a new game beside the daily ones.

---
*Fill in the sections below at the end.*

## Source diff
| Source says | We built | Why different |
|---|---|---|

## Evidence

## Review
