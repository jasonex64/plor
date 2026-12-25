# M33 33c — The match

**Status:** in progress. Approved with its security changes by the human, 2026-12-25, on the card "Build the Favorites match, including three new private database tables?": "Yes, build the match". 33c-1, the engine, is merged (#369) and on plor.app, its tables on the live database. 33c-2, the screens, is built and reviewed; no migration. With its merge Start opens a real match.

Part of [M33](M33-favorites-live-game.md), whose "The match" and "Rules of the cards" are the rules; this file says how they run on the rooms of [33b](M33-33b-rooms.md). The human, 2026-12-24, on the rules' open points: "everything else can be your recommendations is fine".

## Goal
Start opens a real match: 3 to 8 friends write categories, rank their favorites, play two rounds and the final, and see who won.

## Who uses it / what breaks without it
- Used by: everyone in a live room, playing or watching.
- Breaks without it: a room is a chat with drawings; Start does nothing.

## Two PRs
- **33c-1, the engine:** the rules, the tables, the routes. The privacy page's "Live rooms" item names categories and answers. Nothing else a player sees changes: Start still says the game comes next.
- **33c-2, the screens:** the fourth mock's screens on it, Start switched on. Whether anything on Plor links to `/live` is asked then.

## How it runs
1. **The rules are one pure function.** `src/live/favorites/` takes a match and a move and answers the next match; all chance comes from the match's seed: 256 random bits, stretched with HMAC-SHA256 (Node's `crypto`), so nobody can work the seed, and with it the ranks, back from the cards they see. No database, clock or network in it, so every rule is unit tested. What comes from outside is written into the moves (the start: players and the database categories drawn; a closing: who was missing), so the seed and the log replay a match exactly.
2. **The server holds the match.** One row per match keeps its state; every move is also written to a log. A move locks the row, so two at the same moment are played one after the other. A move names the step it was made for, and which of the three picks if it is one. A second move for the same place, or one that comes after its step closed, changes nothing and is answered with the room as it is now. One match per room is unended at a time (a partial unique index); finished means its end screen is showing, ended means the room is back in the lobby or on to the next.
3. **Pages learn of it as they learn of chat.** "Changed" is all that is broadcast; each page then asks `/api/live/here`, whose answer gains `match`: what this seat may see, and the milliseconds left on the step.
4. **Time without a scheduler.** Each step has a deadline in the database. The first request from a player in the match after it closes the step, playing for whoever is missing (M33, Assumptions), and starts the next one from that moment. So if no player has the room open the match waits, a watcher's page notwithstanding. Pages ask at the deadline.
5. **A step closes early** when everyone who is here is in, and that is at least two players: the first one back after everybody's phone slept gets the whole clock, not a match racing past the others. Someone gone 30 seconds (33b), who left or was removed isn't waited for; the server plays for them. One who was gone or left takes over again on coming back; a removed one can't come back (33b), and their cards stay in play under their name and colour.
6. **Two seconds of grace.** The clock a player sees ends 2 seconds before the server's, and the page then sends what is typed or chosen so far, so half-written answers aren't lost.
7. **Reveals are steps too,** so everyone sees one together: each has a length and ends early if everyone here presses Next.

## What a page is never told
- The rank of any card that hasn't flipped, those in your own hand included. A card's ID is random, a hand is in shuffled order, and a drawn card goes in at a random place, so none of them hints at it. (Everyone draws the same ranks in the same order, M33's even deal, so two players who each swapped one card hold a new card of the same rank, and can work that out once one flips. Accepted: it is small, and it goes with the deal.)
- What another player holds, wrote or picked, and in the Stack what they laid before it flips (only that they are in).
- Who wrote a category you're offered, or that the seed exists.
- A watcher gets only what is face up.

At the end everyone's real lists are shown to the room.

## Seats
- **Someone who closes the tab** (left open in 33b's review): at Start, and at Play again, only those here in the last 30 seconds are dealt in and counted toward 3; the others lose their seat and watch if they come back. With fewer than 3 here, neither starts, and both say so. In a full room, someone new takes the seat of whoever has been gone longest, if that is over 30 seconds.
- **During a match** seats don't change hands: whoever joins watches, also in a match of fewer than 8, and a player who left and comes back has their colour, hand and score. `joinRoom` and `sit` (`src/live/rooms.ts`) give the first free colour today, so 33c-1 changes both: during a match a newcomer gets none and a returning player the one the match holds.
- **After it,** the host picks Play again or Return to lobby. Either way watchers take free seats in the order they came. Play again keeps the room and doesn't offer the database categories this room has already been shown, until they run out.
- **The host can end a match early,** back to the lobby: without it, a group whose friends have gone sits through minutes of the server playing for them.

## Categories
- A written one is 24 characters at most and passes the bad-word list; answers don't, like chat: only the room sees them.
- One left blank when time runs out is replaced from the database.
- The database ones start as 120 that Claude wrote; the human struck 43 (2026-12-25): "a lot of these prompts are just like not really relatable in the sense that like there might only be X amount of options. Should be very free form", with examples ("mascots or icons", "fictional crushes", "food pairings", "Foods that start with the letter C", "Pokemon", "pasta dishes"), and 43 in that spirit took their place. "Movie quotes" went after them ("Get rid of movie quotes for sure"), "Months of the year" stays ("it's fine"). 33d lets the human add players' own from the admin page.
- One offered from the database is never the same, ignoring case, as one written in this match.

## Turns and the reveal
The human, 2026-12-25, on the third mock: "a little confusing is when you're scoring the cards that are on the table. It is a bit confusing to see who's getting the points. Also, I kind of changed my mind on simultaneous reveals because let's say like one person plays a card that is like mozzarella cheese and then you're like, oh, I think that's the card that's going to win this round, so I'm going to maybe throw away a card [...] to be more strategic about it"; "the reveal, when it says like who ends up taking the round, needs to be more clear"; "maybe in tiebreakers like both players should get it. I don't know."
- **A trick goes round the ring,** one turn each, in the order the players are seated. A random seat starts the first trick, the next seat each trick after it, so nobody always lays last, the best place. Each turn is a step with its own clock.
- **A card is laid face up:** everyone, watchers too, reads its answer, category, writer and any Double at once. Its rank stays on the server until the last player has laid.
- **Ties:** everyone tied for best gets the full points, as before; the reveal now says so.
- **The reveal** (33c-2, from the fourth mock): the ranks turn up in the order laid, the losers step back, a banner names who takes it, how many points and why, and the points travel to that player's seat. A card carries a tag of who played it, apart from its writer's colour.
- The Stack, the swaps and the objective stay everyone at once.

## Host settings
The human, 2026-12-25: "there should be some sort of setting in the lobby to adjust the amount of time it takes to, like the timer. It can change some other settings that affect like scoring and other things, etc., etc., that the host can control." The five were put on a card, "Build these host settings for Favorites, saved with the room in the database?": "Yes, all five".

| Setting | Choices, the default first | What it does |
|---|---|---|
| Timer | normal, slow, fast | the clock of every step a player acts in; reveals keep theirs |
| Double | on, off | |
| Round 2 | last place picks, random, or one of the four objectives | set by chance or by the host, nobody is asked and it lands at once |
| Final | big, small, off | what the Stack pays; off ends the match after round 2 |
| Categories | mix, Plor's only | Plor's only skips writing them |

Kept with the room (`live_room.settings`, null for the defaults), shown to everyone in it, changed by the host alone (`/api/live/settings`). A match keeps the settings it was started with. The controls are 33c-2's. M33's simulation: without a final the leader after round 2 wins over 90% of matches, so "off" trades the comeback for a shorter match.

## Security changes proposed (each needs the human's yes)
1. **Three new tables in `private`,** RLS on, granted to `plor_app` alone:

   | Table | Holds | `plor_app` may |
   |---|---|---|
   | `live_match` | a room's match: seed, state (its step in it), deadline, when it ended | read, add, change the state, deadline and end |
   | `live_move` | each move, in order | add |
   | `live_category` | the database categories | read |

   No delete on any. Matches and moves go with their room, a day after anyone was last in it (`purge_live_rooms`, unchanged).
2. **Three new routes,** `/api/live/start`, `/api/live/move` and `/api/live/lobby`, let in by the seat cookie as 33b's are and counted per seat apart from chat, 60 moves a minute, so a chatty player's card is never refused (one more kind of attempt, `live_move`, in `auth_attempt`'s check). Start and lobby are the host's; move is for a player in the match.
3. **What players type is kept with the room:** categories, answers and moves, deleted as 33b's chat is, when the next room is made after a quiet day. The privacy page's "Live rooms" item says so in the same PR as the routes, 33c-1.

4. **The host's settings** (approved with them, "Yes, all five"): one more column on `live_room`, `settings`, which `plor_app` may change, and one more host-only route, `/api/live/settings`, let in and counted as Start is.

No new Realtime rule, cookie, secret or key.

## Source
- `docs/DECISIONS.md`: Real-time transport, Row-level security in `private`, App database role, and the log's Live rooms row (2026-12-24).
- `docs/SOURCES.md`: Supabase Realtime (`/broadcast`, `/limits`), Next.js.
- M33's rules, and the fourth mock's screens and pauses (`docs/research/mocks/33a/favorites-scribble.html`).

## Numbers
M33's Numbers hold the players, cards, points and timers. New here:

| Value | Used for | Origin |
|---|---|---|
| 45 s | all three picks, at each player's own pace | M33's 15 s each, added up: nobody waits on others between picks |
| 2 s | grace after a step's shown clock ends | Claude's proposal |
| 30 s | when a player isn't waited for, or a seat may be taken | 33b's "counts as gone" |
| 24 characters | an answer, a category | the mock the human played; M33 |
| 4 s | round 1's opening card | the mock's 4.2 s |
| 12 s | a player's turn in a trick, before the timer setting | Claude's proposal: M33's 20 s was for everyone at once, and the others' turns are time to think. If all 8 used it all, a match would be about 25 minutes |
| 1.5 s + 0.6 s a player + 13.4 s | a trick's reveal, Next sooner | the fourth mock's beats, 8 s of it to read |
| 2.6 s | the picked objective, or the final, landing | the mock's |
| 60 a minute | moves a seat may send | 33b's limit for writes; a match needs about 20 in all |
| × 1.5; × 0.7 | the slow and the fast timer | Claude's proposal: answering is 5 minutes or 2 min 20 s |
| 1, 2, 4, 6, 8 | a small final's Stack of 2 to 6 cards | half of M33's 2, 4, 7, 11, 16, rounded up |
| up to 28 s | the Stack's reveal, by its longest stack | the mock's pauses, added up |
| 60 ms, 0.3 s, 1 s; 4 ms | the page's own timers: how long after a clock's end, or after the grace, it asks the server again; how far past a reveal's beat it reads the time | Claude's proposal: long enough that the server has got there, and its 10 s poll is behind them |
| 11 px | the smallest an answer is written on the table | the mock's smallest line, a card's category; it wrote answers down to 9 |
| 120 | database categories to start with | Claude's proposal: 8 players see 24 a match, so five matches without a repeat (48, so two, with Plor's only) |

## Assumptions
- **Realtime's free plan allows 100 messages a second** (M33). One "changed" goes to each of up to 8 players and the watchers, so eight swaps or stacks sent within one second is about 72. Several full rooms at once could pass it. A lost "changed" delays a page until its next ask, at most 10 seconds or the step's end; it never breaks the match. *Unverified:* which plan the project is on.
- An update of Plor in the middle of a match continues it from its stored state. If the state's shape changed, the match ends and the room is back in the lobby, logged and counted.

## Acceptance criteria
33c-1:
- [x] Every card rule in M33 has a unit test: ties, the hated card against a #1, a right and a wrong Double, each objective, swaps, the Stack.
- [x] For 1,000 seeds at each size from 3 to 8, whole matches of random legal moves end; everyone is dealt three of each rank in M33's order, none their own; every written category is offered once, never to its writer.
- [x] Replaying a match's logged moves from its seed gives the stored state exactly.
- [x] A test reads every answer to every seat and a watcher through a full match: no unflipped rank, no other hand, no Stack laid but not flipped, no seed.
- [x] A trick goes round the seats, starting one further on each time; a card out of turn changes nothing; what is laid is read by all, its rank by nobody until the last is laid.
- [x] Two moves at the same moment both count; a second move for one step, or one for a closed step, changes nothing.
- [x] Past the deadline any one request moves the match on, once, even if eight arrive together.
- [x] A player who is gone isn't waited for, and has the same hand, colour and score on return, also when someone joined meanwhile. With one player here the clock runs in full; with only a watcher here the match stands still.
- [x] Someone who joins during a match of four watches. At Start and Play again those gone 30 seconds are left out and watchers fill the seats; with fewer than 3 here both are refused; in a full lobby a newcomer gets the seat of whoever has been gone longest, and none if all are here.
- [x] Only the host starts, plays again, returns to the lobby or ends early.
- [x] A category with a bad word is refused; a blank one is replaced from the database.
- [x] The three tables' grants, and the one new column's, are exactly the ones above.
- [x] Every mix of the five settings plays a whole match by what it says; only the host changes them, everyone sees them, and a match being played keeps its own.

33c-2:
- [x] The host sets the five in the lobby and everyone else sees them change.
- [x] Eight browsers, some signed in, play a whole match on a running server, with a ninth watching; one drops and returns; the host leaves and another takes over.
- [x] A match where nobody clicks anything reaches the end.
- [x] Answers half typed when the clock ends are in the match.
- [x] At 390 × 844 and 1280 × 720 with 3 and 8 players no card or player overlaps another and no answer is cut off (measured in the e2e test); under reduced motion the wiggle stops.

## Plan
1. The rules → verify: `npm test -- src/live/favorites`, the first three criteria.
2. What each seat sees → verify: the leak test, over the same random matches.
3. The migration → verify: `npm run test:sql` with a `live_match.test.sql`, and `plor_app_role` lists exactly the new grants.
4. Moves, deadlines, seats and the routes → verify: `match.plor-app.db.test.ts` as `plor_app`, eight at once among them.
5. 33c-2: the screens, ported by a Fable subagent → verify: `e2e/live-match.e2e.ts`, nine browsers with the real Realtime.

Expected of step 4: eight requests at one deadline close the step once, because each locks the row and sees the new deadline. It would be wrong if the log ever held two closings of one step.

## Removes
33c-1: nothing, as nothing it adds replaces anything. 33c-2: Start's "the game comes next" message, and the second read of the match in every reply.

---

## Source diff
| Source says | We built | Why different |
|---|---|---|
| This ticket, as approved: `live_match` has a step column `plor_app` may change | the step is in the state only | one place for it, and one grant fewer |
| This ticket: 1,000 seeds at each size | run once; the committed test plays 100 at each size | about 24 s against 3 s, on every run |
| This ticket, as approved: everyone lays at once, face down | in turns, face up | the human's change after playing (above) |
| This ticket: a player who is removed during a match | the host can end a match, not remove someone in the middle of one; removing is in the lobby | the mock has no place for it; in ROADMAP, For M33 |
| The mock: a slim card's answer pushes its category off, and answers shrink to 9 px | a card tall enough shows both, and no answer goes under 11 px; where both can't fit at that size (Pairs with 8 on a phone, a long answer), the category gives way | the category is part of reading a card |
| The mock has no writing, waiting or settings screen | drawn from its label, field and seats | the server has the steps |
| The mock: a pick's clock is 15 s, then the next pick's | 45 s for the three | said in Numbers |

## Evidence
33c-1, 2026-12-25, on the local stack:
- **Rules, deal, offers:** `npx vitest run src/live/favorites`: every rule by hand, and whole matches of random legal moves, one move in seven missed: 100 seeds at each size from 3 to 8 as committed. Run once with `SEEDS = 1000`: 6,000 matches, 39 of 39 tests passed in 23.7 s; the same again after the change to turns, by the reviewer.
- **Replay:** 50 random matches there, and one played through the database (`src/live/matches.plor-app.db.test.ts`): the seed and the logged moves give the stored state exactly.
- **What a page is told:** every state of 60 random matches as every seat and a watcher sees it, over 5,000 views. Sending a hand with its ranks made the test fail ("a rank before its flip, in deal"), so it does look.
- **Same moment, deadlines, seats:** `matches.plor-app.db.test.ts`, as `plor_app`: four moves at once all count; eight asks at one deadline close the step once; a watcher's closes nothing; a gone player isn't waited for; one alone has the whole clock; a player who left comes back to the same hand and colour while a newcomer watches.
- **Routes:** `live.db.test.ts`: only the host starts and ends; a seat that has used up its chat still moves.
- **Turns:** the order, the seat that starts, what is read and when at every size (`match.test.ts`); a card out of turn and a gone player's turn as `plor_app` (`matches.plor-app.db.test.ts`).
- **Host settings:** all 216 mixes play a whole match with the steps they say (`match.test.ts`); who may change them and when they count, as `plor_app` (`matches.plor-app.db.test.ts`) and through the route (`live.db.test.ts`).
- **Tables:** `supabase/tests/live_match.test.sql` and `plor_app_role.test.sql`.

33c-2, 2026-12-25:
- **ROADMAP's six from 33c-1's review:** each fixed with a test. Putting the old lock order back made Postgres answer "deadlock detected"; putting the second read back made the route's test count two.
- **Reads:** an ask, a move and a start now read the match's state from the database once, not twice (`live.db.test.ts` counts it).
- **Whole matches:** `e2e/live-match.e2e.ts`, at both sizes: eight players and a watcher from Start to the end and Play again, one dropping and coming back to the same hand, the host leaving and another taking over; and three players of whom nobody clicks. In it no player or place lies over another, no answer is cut off or under 11 px, at 8 and at 3 players. In the cloud container it ran with everyone signed in, as Cloudflare is blocked there; CI runs it as written. It caught a long answer cut off in Pairs with 8 on a phone (a line of 23 px in 17), which is fixed.

## Review
- **Of the plan** (the `reviewer` agent, 2026-12-25): six blocking holes, fixed above before asking the human: a second pick was a second move for its step; today's join would seat a newcomer mid-match; nobody said what Play again does with those gone; a match with nobody here would have played itself; a small seed could be guessed from one's own cards; new cards at the end of a hand gave their ranks away.
- **33c-1, built** (the `reviewer` agent, 2026-12-25): nothing blocking. Six smaller findings are in ROADMAP, For M33, for 33c-2.
- **The host's settings** (the same, 2026-12-25): one blocking, no test showed that a match pays by the final's setting; now one does, and fails when the setting is ignored.
- **Turns** (the same, 2026-12-25): nothing blocking; its small findings are fixed. One for the human: a card's writer knows its rank, so once it lies face up they know more than the others.
- **33c-2** (the same, 2026-12-25): three blocking, all fixed: Enter in a category field sent all three; the layout wasn't measured with 3 players; two numbers had no origin. Of its smaller ones, a reveal could step back a beat, a late move could flash the lobby, and an open question to end the match outlived it: fixed. The rest are in ROADMAP, For M33.
