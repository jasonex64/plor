# M33 — Biggest Fan, the first live room game (built as Favorites)

**Status:** in progress. The three questions are answered and the rules reworked after the human played two mocks (2026-12-24); the human said to build the real rooms ("i like the real rooms", 2026-12-24). 33b, the rooms, is approved with its security changes and on plor.app (`M33-33b-rooms.md`, #366); 33c, the match (`M33-33c-match.md`), is built and merged: rules, server and screens (#369, #374). 33e, the Live tab (`M33-33e-live-tab.md`), is built and in review. 33d, the admin page for categories (`M33-33d-live-games-admin.md`), is built and in review.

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
- **The twist, asked:** "just a simple game of play the highest card is good enough as a game [...] maybe there should be some sort of twist on it."
- **Answers to this ticket's three questions:** "Let's do the first twist, but also let's do like maybe instead of just strictly playing the highest card, we can do something where like every once in a while it'll be like a special round, like get the closest to 7 or try to be in the middle or play a different number than everyone else. So maybe something like that. And then everything else can be your recommendations is fine." Then: "let's have one where like you play 2 cards at the same time and try to see if it's the same number."
- **After playing the first mock:**
  - Look: "A little too much movement. I think the animation needs to be slightly higher frame rate"; the yellow numbers are "a little bit hard to read, especially when it blends into the person who's playing the yellow color", and "Same thing with like the +1 and -1"; "The table look should be more like a round table. Like everyone should be sitting in a circle roughly, and then you're playing stuff in the middle"; "there should also be some decor [...] the room just feels a little empty"; "your hand should feel like you actually have like a hand".
  - Play: "There's got to be a timer on the actual game itself"; "player choices should be hidden until they all play"; "the hand should be bigger [...] you have a bunch of different cards, and then you might want to play certain cards at certain times. So whether that means that you're answering more questions, or [...] instead of like 1 to 5, we have 1 to 6 or something like that. Whatever change needs to be made for that, we should go ahead and make that change"; "after each round, you can mulligan 1 or 2 cards in anticipation for the next one"; "there should be like a clear transition phase where we're picking what the objective of the game is. Like maybe the first round, it's always best rank wins, but maybe after the next round we can do whatever".
  - The final: "after 2 full rounds of tricks, there should be like a final mini game, kind of like how you know how in Quiplash [...] there's a third final round with a special twist on it, and it kind of like is worth all the marbles. So it's like kind of like all or nothing. Maybe you play multiple cards at once, or maybe you do something unique and go through with that."
  - Watching: "give the ability for players that join after the room has started to spectate."
- **After playing the second mock:**
  - Layout: "I kind of wanted it to be kind of like a larger radius, like all across the screen. Like there doesn't have to be a physical table, but just the profile should be displayed in a ring-like shape. And it should take up the outer perimeter of the screen"; "during the reveal, you barely get to see what other people wrote. Like it just kind of all gets turned up in this tiny area in the middle"; on the swap before the Stack, "the people are blocking the middle one".
  - Look: "the drawings that appear on the screen don't have the same look and texture as the profile drawn ones, so that needs to change"; "I still want a little bit of wiggle and shake and animation wise. Just wanted it to be more smooth and less intense."
  - Luck: "you just might have a really unlucky hand, and there's nothing you can do about it. Same thing if you have just like closest to 3. If you just are dealt a hand that is all really far away from 3, then you're just never going to win, right? So we got to find a way to make it either more balanced skill-wise or come up with a way to mitigate that problem."

- **The name** (2026-12-25): "favorites low-key of terrible game names, so we might have to redo the name on that". Picked on a card, 2026-12-25, over Love to Hate, Soft Spot and Know It All: "Biggest Fan". Tables, code and these files still say favorites. The one place it is written for players is `src/app/live/name.ts`.
- **After playing the third mock** (2026-12-25): cards laid in turns, face up, and a reveal that says plainly who takes the points; quoted in `M33-33c-match.md`, Turns and the reveal, with the host's settings.

## Answers
1. **Twist:** Double (the first option). The special tricks became round 2's objective, and a final was added, after the first mock.
2. **X:** 2 at first, the recommendation; now 3, Claude's call for the bigger hand (Numbers).
3. **Profanity:** the bad-word list (`src/game/ldnoobw-en.ts`) checks room names and categories, not chat; the host can remove a player, since a drawing can't be checked. No profanity check on Plor's display names was found in the code: `profile_display_name_format` checks length and characters only, and that list is read only by `src/game/misses.ts`. Adding one to profiles is not part of this ticket.

## The match
1. **Room.** One player makes a room and is its host. Others join by code or link, up to 8; each gets one of 8 crayon colours nobody else in the room has. While waiting they draw their picture in that colour and set their name. The host starts at 3 players or more.
2. **Write.** Everyone writes X categories.
3. **Pick.** X times, each player is shown two categories, one from the database and one another player wrote, and picks one. A player is never shown their own. Everyone writes X and is shown X player-written ones, so each written category is shown exactly once.
4. **Answer.** Each player fills in all X categories at once: a top 5 in order, plus one thing they hate. That makes 18 cards a player.
5. **Deal, the same ranks for everyone.** Each player wrote three cards of every rank (1 to 5, and hated), so each is dealt exactly three of every rank, none their own. The opening nine are always 1, 1, 2, 2, 3, 3, 4, 5 and a hated one. The rest come in one shuffled order of ranks, the same for every player, except that the two cards drawn before round 2 are always a #1 and a #3. So nobody is dealt a hopeless hand: what differs is whose answers you hold and how well you read them. Players are told the mix, never which card is which. A card shows its text, its category and its writer's colour. A hand lasts the match, so cards can be held back.
6. **Round 1:** nine cards in hand, four tricks, best rank wins, 1 point a trick.
7. **Between rounds.** The last-placed player is shown two objectives and picks round 2's; the whole table sees it land. Then everyone may swap 1 or 2 cards, and draws two more: seven in hand.
8. **Round 2:** the picked objective, 2 points a trick.
9. **Between again.** Everyone may swap 1 or 2 cards, then draws up to six.
10. **The final:** the Stack (below).
11. **End.** Everyone's real lists are revealed, with the scores and who read whom best. Play again keeps the room; Return to lobby lets people change names and pictures.

Outside the tricks, everyone acts at the same time, against one timer, and the table moves on as soon as all are in. Chat is open on every screen.

**Watching.** Someone who joins after the start watches: they see what the table sees, and chat, but no hand and no hidden card. They get a seat in the next match if one is free.

## Rules of the cards
- Players lay one at a time, round the ring, face up: everyone reads the card; its rank is known only to whoever wrote it. A random seat starts the first trick, the next seat each one after it. When the last has laid, every rank turns up.
- **Best rank** (round 1): 1 beats 2, and so on to 5. The hated card loses to everything, except that if any #1 is on the table, the hated cards win the trick.
- Players tied for the best card **all** score.
- **Double:** once in round 1 and once in round 2, a player may call Double as they lay a card; it shows at once. If it wins they score twice the trick; if not, they lose the trick's points, below zero if need be.
- **Round 2's objective** is one of these. The hated card has no power over a #1 in them.
  - **Middle:** closest to 3 wins, so a #3 is best, then a 2 or 4, then a 1 or 5; the hated card is last. (The human's "closest to 7" and "in the middle" are one objective here, since ranks run 1 to 5.)
  - **Worst:** the lowest-ranked card wins, and the hated card beats them all.
  - **Odd one out:** the best rank nobody else played wins. If every rank was matched, nobody scores.
  - **Pairs:** two tricks of two cards each, worth 4 instead of 2, so it uses as many cards and pays as much as the others. Everyone whose two ranks match scores (two hated cards match).
- **Picking the objective:** two of the four are drawn at random; the player in last place picks. Tied for last, one of them is drawn at random. Out of time, the first is taken.
- **Swapping:** a swapped card is out of the match and its owner draws another from their pile. Swapping none is allowed.
- **The final, the Stack:** each player lays 2 to 6 of their six cards face down in a row, from the one its writer likes most to the one they like least. The stacks flip one card at a time, everyone's together. A stack stands while each rank is equal to or worse than the one before (hated is the worst). All in order, it pays by its size: 2, 4, 7, 11 or 16 points for 2, 3, 4, 5 or 6 cards. One card out of order and it falls and pays nothing. No Double here.

### Why these: a simulation
Made-up players, not real people: one reads the others well, the rest guess roughly. 2,500 matches per setting. The scripts are in the project's shared files (`live-games/favorites-sim-v2.py`), not in this repo. A hint, not proof; a playtest decides.

| Players | Even share | Best reader wins | Leader before the final wins: no final / with it | Last place before the final wins: no final / with it |
|---|---|---|---|---|
| 3 | 33.3% | 67.0% | 96.2% / 60.9% | 0.1% / 13.2% |
| 4 | 25% | 59.7% | 94.8% / 53.5% | 0.0% / 7.2% |
| 5 | 20% | 53.1% | 93.6% / 48.0% | 0.0% / 5.3% |
| 6 | 16.7% | 47.5% | 92.9% / 44.5% | 0.0% / 4.2% |
| 8 | 12.5% | 42.4% | 91.5% / 41.5% | 0.0% / 2.1% |

- **Hidden cards** (since replaced by turns, 2026-12-25; the table is from hidden play) cost skill in the first design, where a hand was six cards: the best of 4 players won about 26% against 39% when taking turns. With this hand the best reader wins well over an even share at every size, so the loss is made up.
- **The final** is what gives last place a chance. It also rewards the best reader most, so it isn't a coin toss.
- **Last place picking the objective** hardly helps: about 1 point more match wins than a random one. It is kept because a person choosing makes the moment, not as a comeback.
- 59% of tricks tied for the best card with 8 players in the first design's runs, hence all tied players score.
- **The even deal** (4,000 matches per setting, `favorites-sim-v3.py`; the table above is from the random deal before it):

  | Players | Opened with no #1: random / even | Began round 2 with no #3: random / even | Best reader wins: random / even |
  |---|---|---|---|
  | 3 | 15% / 0% | 25% / 0% | 68.2% / 70.2% |
  | 4 | 17% / 0% | 26% / 0% | 59.9% / 60.7% |
  | 5 | 18% / 0% | 27% / 0% | 52.0% / 55.7% |
  | 6 | 18% / 0% | 27% / 0% | 48.1% / 51.8% |
  | 8 | 18% / 0% | 27% / 0% | 42.4% / 46.1% |

  The cost is more ties: 49 to 60% of round 1's tricks have more than one winner, against 38 to 56%. All of them score, so nobody loses out.
- **To watch in a playtest:** whether typing 18 answers takes too long; whether the hated card makes a #1 feel risky; whether 16 points for a full stack is too much.

## Source
- `docs/DECISIONS.md`: Real-time transport, Guest play, Row-level security in `private`, App database role.
- `docs/SOURCES.md`: Supabase Realtime (`/authorization`, `/broadcast`, `/limits`), Next.js.
- The rules come from the human's words above and this ticket's approval. The starting point was the card game My Favourite Things; ours differs in the mixed hands, player-written categories, shared ties, round values, Double, a chosen objective, swaps and the Stack. Its name, art and text are not used.

## Security changes proposed (each needs the human's yes)
- **Guests in live rooms.** Today only a signed-in player can join a Realtime topic, and only their own. A room needs signed-out players to receive its updates. How is designed in 33b and approved there before it is built.
- **New tables** in `private` for rooms, players, categories, answers and moves, with RLS and only the grants `plor_app` needs.
- **The server runs the game.** Ranks, hands and turns live on the server; a player's page never receives a rank before it flips, another player's hand, or what another player has laid in the Stack before it flips. A watcher's page gets only what is face up.

## Parts, one PR each
- **33a, the look:** private mock pages of the lobby with drawing, the answer screen, a trick and the end screen, in the scribble style, made by a Fable subagent (CLAUDE.md, Agent setup). Nothing in the app changes. Source: `docs/research/mocks/33a/favorites-scribble.html`.
- **33b, rooms** (`M33-33b-rooms.md`): make, join, names, pictures, host, chat, leaving and coming back.
- **33c, the match** (`M33-33c-match.md`): write, pick, answer, play, end.
- **33d, admin** (`M33-33d-live-games-admin.md`)**:** the player-written categories, how often each was picked, and Add to the database.
- **33e, the Live tab** (`M33-33e-live-tab.md`): a tab of its own for live games, asked for once the screens were built.
- **33f, live games with friends and groups** (`M33-33f-friends-in-live.md`): friends' rooms and invites on the Live tab, and matches played and won on a profile.

## Acceptance criteria
- [ ] 8 browsers, some signed in and some not, join one room and finish a match on a running server; a ninth is refused before the start.
- [ ] Someone joining after the start watches, can chat, can't play, and gets a free seat in the next match.
- [ ] No response or broadcast to a player or a watcher holds an unflipped rank, a Stack laid but not flipped, or another player's hand (a test reads every message of a full match).
- [ ] The same seed and moves give the same deal, tricks and scores, so a logged match can be replayed.
- [ ] At any size from 3 to 8, every player is dealt three cards of each rank, the opening nine and the round 2 draw hold the ranks above, and the rest follow the same order of ranks for all.
- [ ] Nobody is shown their own category, or dealt their own card, at any size from 3 to 8.
- [ ] Unit tests cover every card rule above, ties, a wrong Double, each objective, swaps and the Stack included.
- [ ] When the timer runs out the server plays for whoever hasn't, on every timed screen.
- [ ] A player who drops and returns has the same seat, hand and score; one who doesn't can't stall the match.
- [ ] If the host leaves, the match goes on with a new host.
- [x] A player-written category appears on the admin page and, once added, is offered as a database category.
- [ ] With reduced motion set, the idle wiggle stops.

## Out of scope
- The other two live games; public rooms or matchmaking; points, streaks or leaderboards on the rest of Plor; emotes; watching by choice while a seat is free.

## Numbers
| Value | Used for | Origin |
|---|---|---|
| 8 | most players in a room | the human, 2026-12-24 ("8 for now") |
| 3 | fewest players | Claude's proposal: two make a card's writer obvious |
| 3 | X: categories written, picked and answered | Claude's call, from the human's "answering more questions": 18 cards each is exactly what nine in hand, two swaps of 2 and two draws can use |
| 9, 7, 6 | cards in hand at rounds 1 and 2 and the final | Claude's proposal, simulated |
| 4 | tricks a round (Pairs: 2 of two cards) | Claude's proposal, simulated |
| 1, 1, 2, 2, 3, 3, 4, 5, hated; then 1 and 3 | ranks in the opening hand and the round 2 draw | Claude's proposal, simulated, for the human's "unlucky hand" |
| 1 or 2 | cards swapped between rounds | the human, 2026-12-24 |
| 2, 4, 7, 11, 16 | the Stack, by size | Claude's proposal, simulated against 1, 3, 5, 8, 12: last place wins more often |
| 5 + 1 | ranked answers, plus one hated | Claude's proposal, told to the human 2026-12-24, no objection |
| 1, 2 | points per trick by round | Claude's proposal, simulated |
| 24 characters | a written category | Claude's proposal: cards on a phone cut longer ones short |
| 12 characters, letters and digits only | room display name | characters: the human; 12: Claude's proposal |
| 60 s, 15 s, 200 s, 20 s, 15 s, 20 s, 45 s | writing, each pick, answering, each trick (since turns: 12 s each, 33c), the objective, swapping, the Stack | Claude's guesses; a playtest sets them |

## Assumptions
- A slow or absent player is never waited on: out of time, a pick or a card is chosen at random, no card is swapped, a Stack is two cards, and an unwritten answer becomes a card reading "ran out of time".
- Recovery, as specified here: a page that loses its connection reconnects and asks the server for the room's whole state; each reconnect is logged and counted.
- After a match starts, joining means watching until the next one.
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
- **33a, the mock, fourth version** (2026-12-25, the same page): turns, cards face up, the new reveal; whole matches by real clicks at 3, 5 and 8 seats at 390 x 844 and 1280 x 720, with no clicks, as a watcher and under reduced motion, with no overlap, no answer cut and no rank in the page before it turns. Weakest: Pairs with 8 on a phone, answers down to 9 px.
- **33a, the mock, third version:** the same private page, https://claude.ai/artifact/HTrP83Qxm87NzkW2eWrxt3. Playwright: whole matches by real clicks at 3, 5 and 8 seats, at 390 x 844, 1280 x 720 and 1440 x 900 (9 of 9 to the end, no console errors, nothing overlapping, no answer cut); whole matches with no clicks also end; 28 rule cases right; 360 matches at 3 to 8 players dealt three of each rank to everyone, none their own; a watcher's page never holds a hidden card; the wiggle stops under reduced motion. At the reveal a card is about 120 px wide on a phone with 8 players and 243 px at 1280 wide; Pairs with 8 on a phone is tighter, answers 13 to 17 px. Not tried on a real phone. Left out: the Write screen, removing a player.

## Review
