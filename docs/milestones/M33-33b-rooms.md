# M33 33b — Rooms for the live game

**Status:** designed 2026-12-24; approved with its security changes by the human the same day, on the card "Let people without an account into live rooms this way?": "Yes, build the rooms". Not built yet.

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

## Acceptance criteria
- [ ] 8 browsers, some signed in and some not, are in one room on a running server and see each other's names, drawings and chat; a ninth watches.
- [ ] A signed-out browser can listen only on a `room:` topic, can't send, and nothing sent there holds more than "changed".
- [ ] Without the bot check no room or seat is made; past a limit, 429.
- [ ] Two players never hold the same colour, joining at the same moment included.
- [ ] A dropped player comes back to the same seat; a removed one can't come back; a gone host is replaced.
- [ ] A drawing past a limit, or with anything but whole numbers from 0 to 100, is refused.
- [ ] A room quiet for a day is gone with everything in it, and the privacy page says so.

## Plan
Written in the PR that builds it, before its first line of code.

## Removes
Nothing: new pages, routes and tables.
