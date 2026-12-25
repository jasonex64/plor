# M33 33f: Live games with your friends and groups

**Status:** done: built, reviewed and merged on the human's overnight word (below)

## Goal
From the Live tab you see which friends are in a room and get in with a tap; from a room you invite a friend, or a whole group; and a profile shows how someone does in live games.

## The human's words
2026-12-25: "Then if you have time, just do focusing on creating like the tab, the live tab, and how it integrates with your profile, friends, etc., groups. [...] I give you permission to just do whatever's recommended and I'll review it later. So just chug along, just pick everything that you think is right." And on merging: "Yeah, just merge whatever. I'll just come back and I'll review everything in the morning. You can do whatever you want, including merging."

## Who uses this / what breaks without it
- Used by: signed-in players on the Live tab, in a room, and on a profile. The players without an account keep the code and the link.
- Breaks without it: the only way into a friend's room is a code sent outside Plor, and a match leaves no trace once its room is gone.

## Answers
*Claude's overnight decisions*, each with what was not taken:
1. **Friends see that you're in a room, and can join it.** A signed-in player's friends see it on the Live tab, with a Join button, while the player's page is in the room. *Not taken:* a switch to hide it (nobody has asked; the host can remove anyone); only the invited can join (then the tab is empty most of the time).
2. **Anyone signed in and in the room can invite, their friends one by one or a group whole.** *Not taken:* the host alone (friends of friends is how a room fills); looking a stranger up from the room (that is what adding a friend is for).
3. **An invite is a line on the Live tab and a number on the tab, and lasts as long as whoever sent it is in the room.** Joining uses it up; Ignore takes it away. *Not taken:* email or a push notification (Plor sends neither for play); a line in the feed, which is the daily games'.
4. **The number is read on every page, when the window comes back to the front, and every 30 seconds.** *Not taken:* a live nudge on the player's board channel: only some pages listen to it, and it would be a second new kind of broadcast.
5. **A profile gets a "Live games" card: matches played and won.** You see yours on Me, your friends see it on your profile, and a stranger doesn't. A match counts for everyone signed in who hasn't left the room by its end, a page gone quiet too; everyone tied for first has won. *Not taken:* a leaderboard ("there's no necessarily leaderboard for it because like they're just contained in its own individual instance", the human, 2026-12-24); a list of past matches with who was there.
6. **No dabloons for live matches yet.** The human wants "a few by playing them" (2026-12-24), and the shop is being changed the same night: its own ticket.

## Source
- `docs/milestones/M33-33b-rooms.md` (rooms, seats, who counts as gone), `docs/milestones/M33-33c-match.md` (how a match ends), `docs/milestones/M33-33e-live-tab.md` (the tab).
- `docs/milestones/M17-profiles-and-friend-requests.md`: who sees what of a profile, a block hides both ways, the tab's count.
- `docs/DECISIONS.md`: Row-level security in `private`; one `plor_app` policy per granted command.
- The look: `docs/DESIGN.md` for the tab and the profile; the crayon of `docs/research/mocks/33a/favorites-scribble.html` for the room's own dialog, as built in `src/app/live/parts.tsx`.

## Security change
Under the human's go-ahead above, to be looked at in the morning; recorded in DECISIONS.md. One migration, which adds and removes nothing that the live site reads:
- `private.live_invite`: one row a room and player invited, gone with either or with whoever sent it. `plor_app` reads, adds, changes who sent it, and deletes.
- `private.live_result`: one row a match and account: the place, how many played, when. `plor_app` reads and adds. It outlives the room, and goes with the account.
- RLS on both; no browser's role has anything.
What it opens: a player's friends, and whoever a player invites, are told a room's code. Whoever has blocked the friend or the player asking, or is blocked by them, is told nothing of it, nor is someone the host removed. A block with someone else in the room hides nothing: they meet there as they would by the code.

## Acceptance criteria
- [x] 1. A friend in a room is on the Live tab, with how many are there and whether they are playing, and Join opens the room. Someone who isn't a friend, is blocked either way, has left, has been quiet for 30 s, or removed the viewer from that room, isn't. → `src/live/friends.plor-app.db.test.ts`
- [x] 2. A friend, or a group's members, can be invited by anyone signed in who is in the room; not someone who is neither, nor through a group the sender isn't in. → the same
- [x] 3. An invite shows on the tab and as the tab's number; it goes when it is used, ignored, or its sender leaves. → the same, and `e2e/live-friends.e2e.ts`
- [x] 4. A match that reaches its end counts once for each account still there, with its place; one ended early doesn't. → `src/live/matches.plor-app.db.test.ts`
- [x] 5. Me and a friend's profile show matches played and won; a stranger's profile doesn't send them. → `src/app/api/players/route.db.test.ts` or beside it
- [x] 6. `plor_app` has only the rights above, no browser's role any. → `npm run test:sql`
- [x] 7. The privacy page says what is kept and who sees it.
- [x] 8. No screen is wider than its window at 390 and 1280 px. → `e2e/live-friends.e2e.ts`

## Numbers
| Value | Used for | Origin |
|---|---|---|
| 30 s quiet = gone | who counts as in a room | `LIVE_GONE_SECONDS`, 33b |
| 10 s | how often the open Live tab asks who is in a room | `LIVE_HERE_MS`, 33b: a room's own pages ask as often |
| 30 s | how often the tab's number is asked for | Claude, 2026-12-25: an invite's sender is gone after 30 s, so a number is never older than that |
| 60 a minute | invites a seat may send | `live_write`, 33b: counted with its other writing |

## Out of scope
Dabloons for live matches; notifications outside Plor; a group page that starts a room; past matches.

## Removes
Nothing: every file it touches gains.

## Source diff
| Source says | We built | Why different |
|---|---|---|
| 33b: a room is reached by its code or link | a player's friends, and those asked in, are told the code | the human's words above |
| M17: a stranger's profile and a friend's, field by field | a friend's also has live matches and the room they are in | the human's words above |
| M17 D6: a tab's count is read on each page | the Live tab's also every 30 s | an invite is worth something only now |

## Evidence
2026-12-25, in the cloud container on the local stack, the migration applied:
- **1 to 3:** `src/live/friends.plor-app.db.test.ts`, 11 pass, as `plor_app`. **4:** "a match's result" in `src/live/matches.plor-app.db.test.ts`. **5:** `src/app/api/players/[username]/route.db.test.ts`.
- **3 and 8:** `e2e/live-friends.e2e.ts` passes at both sizes: invited, counted on the tab, ignored, invited again, joined, and "Here" in the list.
- **6:** `npm run test:sql` passes. **7:** the privacy page's "Live rooms and your friends".
- **Around it:** `npm test`, lint and types pass; `friend-requests`, `profile`, `me` and `shell` pass in the browser. `live-rooms` can't run here, as Cloudflare's bot check is blocked: CI's.
- **Seen:** the tab, the lobby, the list and a friend's profile at 1280, 390 and 320 px, light, and the tab dark. Two things fixed from that: on a phone an invite's buttons squeezed the name into one letter a line, and a tab's number, the Friends tab's too, fell off the bar under its name.

## Review
The `reviewer` agent, 2026-12-25. Two blocking in the code, both fixed: someone the host removed after they were asked in still saw the invite; no test held that a block hides a friend's room. The rest were this ticket's, ROADMAP's and the privacy page's dates and lines. Fixed too: an invite whose sender's account is gone was counted and not shown. Left: rejoining a seat with another account puts that account's name on its invites (ROADMAP, "For M33").
