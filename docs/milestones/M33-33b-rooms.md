# M33 33b — Rooms for the live game

**Status:** done: built 2026-12-24, merged (#366) and on plor.app 2026-12-25. Designed the same day and approved with its security changes by the human, on the card "Let people without an account into live rooms this way?": "Yes, build the rooms". The migration (`20261225020000_live_rooms.sql`) is on the hosted database: the human pushed it ("its done", 2026-12-25), read back through the connector (tables, grants, policies, functions). It must not change now.

Part of [M33](M33-favorites-live-game.md). The human, 2026-12-24, on whether to start building the real rooms from the third mock: "ok sure we can do that one for now", then "i like the real rooms".

## Goal
Up to 8 friends get into one room by code or link, signed in or not, with a name, a colour and a drawing, and chat while they wait. The match itself is 33c.

## Who uses it / what breaks without it
- Used by: the host who makes a room and the friends who join it.
- Breaks without it: 33c has nobody to deal cards to.

## What a player can do
- Make a room and be its host; join by its four-letter code or its link.
- Get one of the 8 crayon colours nobody else there has, draw a picture in it, and change their name (letters and digits, 12 at most, checked against the bad-word list). A signed-in player's username shows under their name.
- Chat. A message shows as a bubble by the sender and in the drawer.
- As host: remove a player, who can't come back to that room, and Start, which says so when there are fewer than 3 (what Start opens is 33c).
- Leave, or drop and come back to the same seat. When the host has been gone 30 seconds, the player who has been there longest becomes host.
- Joining a room with 8 players in it means watching (M33, Watching).

The pages are not linked from anywhere on Plor until 33c makes them a game.

## How a player without an account is let in (security changes, approved)
1. **A seat is a random token.** Joining gives the browser a cookie with 160 random bits, made as guest play's is (`src/lib/guest-token.ts`): `httpOnly`, `secure`, `sameSite: "lax"`, sent only to `/api/live`, gone after a day. Only its hash is stored. Signed-in players get one too, so there is one way to hold a seat. It gives nothing but that seat. This changes two standing rules (DECISIONS.md, Guest play and Player identity): a guest may have a name, in a room only; and the live routes read both this cookie and the Supabase session, the session only to show the username.
2. **The bot check** (Cloudflare Turnstile, as in guest play) runs before a signed-out person makes or joins a room, and fails closed.
3. **Limits per IP, hashed as the sign-in limits are:** 10 rooms made an hour, 30 tries at a code in 5 minutes. A four-letter code is one of 160,000 (20 letters, no vowels or Y), so it can be guessed only by luck, and the host sees who comes in and can remove them.
4. **One new Realtime rule.** Signed-out browsers may listen, never send, on topics named `room:` plus 160 random bits. The topic's name is given only to people in the room. All that is ever sent on it is "something changed"; the page then asks our server, which checks the seat and answers with only what that player may see. So even a leaked topic name shows nothing but that a room is active.
5. **Three new tables in `private`**, `live_room`, `live_player` and `live_chat`, with row-level security and only the grants `plor_app` needs. Rooms quiet for a day are deleted, with their names, drawings and chat, by a function that runs when a room is made.
6. **A drawing is lines, never a file:** at most 60 strokes and 3,000 points, each a whole number from 0 to 100, checked by the server and drawn by our own code.

Not used: Supabase anonymous users (they fill the account table and share sign-in's limits; M18, "Why not Supabase anonymous users"); signing our own Realtime tokens (a new secret to keep); asking the server every second instead of Realtime (slower, and a request a second from every player).

### Tried before proposing it
Written first: a signed-out browser is refused without the rule; with it, it joins and receives, can't send to others, and can't join any other topic. Run against the local stack on 2026-12-24 with the rule added and then dropped again:

| Case | Result |
|---|---|
| Join a `room:` topic, no rule | refused, Unauthorized |
| Join it with the rule, two browsers | both joined |
| Join a friend board's topic, a short `room:` name, another name | refused, all three |
| The database sends "changed" | both received it, 15 ms after the send |
| One browser sends its own message | the other received nothing |
| A listener on the public channel of the same name | received nothing |

**Unverified:** the same on the hosted project. Supabase documents that a publishable key with nobody signed in gets the `anon` role and that such connections last at most 24 hours (API keys, Known limitations; read 2026-12-24).

## Source
- `docs/SOURCES.md`: Supabase Realtime (`/authorization`, `/broadcast`), Supabase keys and RLS, Cloudflare Turnstile, OWASP session management.
- `docs/DECISIONS.md`: Real-time transport, Guest play, Row-level security in `private`, App database role.

## Numbers
| Value | Used for | Origin |
|---|---|---|
| 4 letters | the room code | the mock the human played |
| 160 bits | the seat token and the topic name | M18, answer 21 |
| 10 an hour, 30 in 5 minutes | rooms made, codes tried, per IP | Claude's proposal; the second is N3's |
| 1 day | a quiet room is deleted; the cookie's life | Claude's proposal |
| 10 s, 30 s | a page says it is still here; a host counts as gone | Claude's proposal |
| 60 strokes, 3,000 points | a drawing | Claude's proposal |
| 200 characters | a chat message | Claude's proposal |
| 60 a minute | what one seat may write: messages, names and drawings together | Claude's, added while building: nothing else stopped one seat filling the table |
| 2 s | "Copied" shows after Copy link | Claude's, added while building |
| 100 messages | the newest a page is given | Claude's, added while building |
| 40,000 bytes | the database's own limit on a drawing, above 60 strokes and 3,000 points | Claude's, added while building |

## Acceptance criteria
- [ ] 8 browsers, some signed in and some not, are in one room on a running server and see each other's names, drawings and chat; a ninth watches.
- [ ] A signed-out browser can listen only on a `room:` topic, can't send, and nothing sent there holds more than "changed".
- [ ] Without the bot check no room or seat is made; past a limit, 429.
- [ ] Two players never hold the same colour, joining at the same moment included.
- [ ] A dropped player comes back to the same seat; a removed one can't come back; a gone host is replaced.
- [ ] A drawing past a limit, or with anything but whole numbers from 0 to 100, is refused.
- [ ] A room quiet for a day is gone with everything in it, and the privacy page says so.

## Plan
1. The migration: tables, grants, the two functions, the Realtime rule → verify: `npm run test:sql` with `live_rooms.test.sql`, and `plor_app_role` lists exactly the new grants.
2. `src/live/` and eight routes under `/api/live` → verify: `rooms.plor-app.db.test.ts` as `plor_app`, eight joins at the same moment among them; `live.db.test.ts` for the cookie, the bot check and the limits; `guest-cookie.test.ts` still reaches every route.
3. The pages, `/live` and `/live/<code>`, ported from the third mock → verify: seen at 390 × 844 and 1280 × 720; unit tests for their decisions.
4. Together → verify: `e2e/live-rooms.e2e.ts`, nine browsers on the built app with the real Realtime.

Expected of step 4: a change reaches the other pages well inside the 10 s at which they ask anyway. It would be wrong if pages only changed on those 10 s.

## Removes
The bot check's code in `src/app/guest-game.tsx`, moved to `src/app/bot-check.tsx`, which guest play and the rooms share.

---

## Source diff
| Source says | We built | Why different |
|---|---|---|
| Turnstile, explicit rendering (Cloudflare) | as guest play does, one shared hook | not different |
| Supabase Realtime `/authorization`: a policy on `realtime.messages` per role | SELECT for `anon` on `room:` topics only, no INSERT | not different |
| OWASP session management: a session ID ends on the server too | the cookie lasts a day; the seat itself ends when its room is deleted, a day after anyone was last in it | a room with people in it keeps its seats, so a dropped player comes back |
| This ticket: rooms quiet for a day are deleted | deleted when the next room is made after that | no scheduler (DECISIONS.md) |
| This ticket: a removed player can't come back | refused by the seat's cookie and, signed in, by the account. Someone signed out who clears their cookies can join again as a new person, through the bot check | nothing else tells two signed-out visitors apart, and an IP address is a whole household |
| This ticket: a ninth watches | they may also take a seat that comes free | otherwise they'd have to leave and join again |
| This ticket: Start | says that the game comes next | what it opens is 33c |

## Evidence
On the local stack, 2026-12-24; in the cloud container Cloudflare is blocked, so there the e2e run answered the bot check itself, and CI's run uses Cloudflare's own test keys.
- **Nine browsers (1):** `npx playwright test live-rooms`: 4 passed, at 1280 × 720 and 390 × 844. Seven friends, two signed in, join at the same moment; the host sees all of them; Ivy, the ninth, watches; a drawing, a message and a new name reach the others.
- **Listening only (2):** `supabase/tests/live_rooms.test.sql`: `anon` reads on a `room:` topic, is refused an insert, and reads nothing on `board:x` or `room:KXQT`. The e2e test reads every "changed" the host's browser received: each holds `{"v": 1}` and Realtime's own message ID.
- **Bot check and limits (3):** `src/app/api/live/live.db.test.ts`: no token, a bad token and a failed check each give 400 and make nothing; the 11th room and the 31st code give 429, the right code included.
- **Colours (4):** `src/live/rooms.plor-app.db.test.ts`: nine joins at once get the seven colours left and two places to watch; the unique index refuses a second holder.
- **Coming back, removed, host (5):** the same file and the e2e test: the same seat after the page is closed; "The host removed you." after a reload; host kept at 25 s, passed on at 31 s, once, to the one there longest who is there.
- **Drawings (6):** `src/live/read.test.ts`: ten kinds refused.
- **Gone after a day (7):** the plor-app test and pgTAP: kept at 23 hours, gone at 25 with its players and chat. The privacy page has a "Live rooms" item.
- **Speed:** from pressing Send in one browser to the line in another: 137 ms.

## Review
- **Blocking findings, each fixed with a test that failed first** (the `reviewer` agent, 2026-12-24):
  - Someone who left just before the host removed them could come back, and a join or leave crossing a removal undid it. A removal now stands whatever crosses it (`rooms.plor-app.db.test.ts`).
  - Signed out, making a room, leaving and making another failed until a reload: the page is kept hidden, and Cloudflare's widget wasn't drawn again when it came back (`bot-check.tsx`; the e2e test now does this).
  - The 2 seconds "Copied" shows had no recorded origin: added to Numbers.
- **Deferred to ROADMAP "Next revision", For M33:** eight smaller ones.
