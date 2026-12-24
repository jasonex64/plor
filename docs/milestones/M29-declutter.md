# M29 — One place for points: comments in the feed, icons for the games

**Status:** done (2026-12-24, #361): written 2026-12-24 from the human's list, one migration (`20261224100000`), pushed to the hosted database before the merge. The human OK'd the merge the same day ("Yes, merge when ready").

## Goal
Points show on the leaderboards and nowhere else among friends, the feed is only comments, and each daily game is an icon instead of a word.

## Who uses it / what breaks without it
- Used by: every signed-in player, on Today, Friends, Groups, Me, a profile and each game's screen.
- Breaks without it: a friend's points show in four places at once (feed, Friends today, the leaderboard card, the leaderboards), and the menu on a friend's row is unreadable (its words break one or two letters to a line).

## The human's words (2026-12-24)
| # | Subject | Quoted |
|---|---|---|
| 1 | Points | "there are like 4 different places where you can see the individual points of your friends"; "the points should be in the friends leaderboard and the group leaderboard" |
| 2 | The feed | "The feed should just be like comments, I guess." |
| 3 | Icons | "we need to have iconography for each of the individual daily games"; "if they put all 3 games, it should just show all 3 icons in this comment" |
| 4 | Who sees comments | "just turn off the thing where like you have to like if I forgot if we had that in play, but you should be able to see comments for all the games" |
| 5 | Profiles | "I don't want a button for the profile, bro. [...] if you just click the circle of the profile picture or where their name is, it should automatically route you to their profile" |
| 6 | Streak | "the streak thing still doesn't look quite right. Even like lined up with the other profile icon" |
| 7 | Leaderboards | "Instead of saying offbeat fragments till overall, let's have iconography." |
| 8 | The friends menu | "you click the ... and it says remove or block, like the text is like all vertical for some reason" |
| 9 | Friend count | "People's profile should say how many friends they have." |
| 10 | Friend requests | "the decline and block shouldnt even be a button it should just be in profile if u visit their profile" |

## Assumptions (Claude's; say so if one is wrong)
- **An icon on a comment is a game its author has finished that day** (3). Finishing another game later adds its icon to comments already there.
- **A comment belongs to the day, not to a game.** The writing box has no game switch, and each game's screen shows the same friends' comments as the feed.
- **Anyone can read comments before playing** (4), so a comment can give an answer away. Today's feed already worked like this (M16 16f, answer 21); the game screens and group threads now do too. Posting and reacting still wait until the player has finished one game that day, any one.
- **Friends today becomes a row per friend with an icon lit for each game finished today**, no points, no arrow; the whole row opens the profile. Claude's recommendation, built before the human answered; asked whether it looks right, they said "yes" (2026-12-24).
- **Reactions are on comments only**, since the feed's results and the opened rows that held run reactions are gone. Run reactions already stored stay in the database, unread.
- **The place strip on Today stays** ("2nd of 5"), with icons: it is a place, not points.
- **The sidebar's own picture opens Me**, as any other picture opens its player (5).
- **The friend count shows on every profile, strangers' included, and on Me** (9). It is a number only, never who.

## Source
- `docs/SOURCES.md`: WCAG 2.2 (1.1.1 a name for each icon, 1.4.1 not by colour alone, 1.4.11 contrast, 2.5.8 target size), WAI-ARIA APG Feed and Disclosure.
- `docs/DESIGN.md`: Rules, Board row, Chip, Dropdown and the Game switch; the emblems (M20 20n-7 and 20n-10).
- `docs/DECISIONS.md`: Comments (2026-10-22), per-game comments (2026-11-14, protocol 8, superseded here), Network messages.

## Acceptance criteria
- [x] The feed's reply holds comments only, each with the games its author finished that day, and no points → db test.
- [x] A player who has played nothing reads the day's friends' and group comments, and is refused a post and a reaction → db test.
- [x] A player who finished only Fragments can react to a comment by one who finished only Offbeat → db test (needs the migration).
- [x] Deleting an account still deletes its reactions → db test.
- [x] Friends today's reply holds no points; its rows show the finished games' icons and open the profile → db test, Playwright.
- [x] Every Game switch shows icons, each named for a screen reader → Playwright.
- [x] The words in the ⋯ menu each stay on one line → Playwright.
- [x] The flower and the number in the streak pill share one middle, and the pill and the picture beside it have the same height, middle and border → Playwright.
- [x] A friend's and a stranger's profile, and Me, say how many friends → db test, Playwright.
- [x] A friend request has Accept and Decline alone; its sender is blocked from their profile, as Block → Playwright (`friend-requests.e2e.ts`).

## Out of scope
- Buttons, cards and fields; colour schemes; the mascot; Tilt's game screen (each has its own thread). The front page's game cards (M27).

## Numbers
| Value | Used for | Origin |
|---|---|---|
| 24px icon tile | a game's icon | the emblem's and the badge's 1.5rem (`emblem.module.css`, `kit.module.css`) |
| 44px | the ⋯ menu's actions, a row's height | DESIGN.md, one control height |

## Plan
1. The database: a reaction no longer needs its reactor to have played the comment's game → verify: `npm run test:db`.
2. Comments, feed, reactions, board and profile replies; protocol 10 → verify: their db and unit tests.
3. The screens → verify: `npx tsc --noEmit`, `npm run lint`, targeted Playwright.
4. Before and after screenshots, phone and computer → verify: looked at.

## Removes
The feed's results, blurring and "Play to see"; Friends today's points, places, live status words, opened rows and Profile buttons; run reactions' route target and reads; the per-game threads and the writing box's game switch; `ended-text.ts`; Today's cards' `onView`.

## Source diff
| Source says | We built | Why different |
|---|---|---|
| DECISIONS.md, 2026-11-14, protocol 8: a thread a game, shut until that game is finished | One thread a day, open to read | The human's words 2 and 4; recorded in DECISIONS.md, 2026-12-24 |
| DESIGN.md, "A game's emblem": it heads a game's card and goes nowhere smaller (M20 answer 114) | The emblem on its colour, in place of the name | The human's words 3 and 7 replace that answer |
| M25 25a, answers 4 to 6 and 12: a Friends today row is a name and points, and opens to a Profile button | A name and icons, the whole row a link | The human's words 1 and 5 |
| M17 17a, answer 5 and D7: a request has "Decline and block" beside Accept and Decline | Accept and Decline; Block on the sender's profile, the same block as before | The human's words 10 |
| WCAG 2.2, 1.4.11: 3:1 for graphics needed to understand | A game not finished is grey at a quarter strength | It says "not finished"; the finished ones carry the meaning, and the row's text alternative names them |

## Evidence
On this branch, in the cloud container, 2026-12-24. Guest-run tests fail there because Cloudflare's bot check is blocked; CI runs them.

| Criterion | Test |
|---|---|
| Feed: comments with their author's games, no points | `api/feed/items/route.db.test.ts`; `feed.e2e.ts`, "a comment shows an icon for every game…"; `today.e2e.ts`, "before playing…" |
| Read before playing; no post or reaction | `api/comments/games.db.test.ts`; `feed.e2e.ts`, "a group's page shows its comments…"; `play2.e2e.ts` |
| React across games | `api/comments/games.db.test.ts`, `api/reactions/route.db.test.ts` |
| An account's reactions go with it | `supabase/tests/reactions.test.sql` |
| Friends today: icons, no points, opens the profile | `api/board/route.db.test.ts`; `clock.e2e.ts`, `boards.e2e.ts`, `live-board.e2e.ts`, `tilt.e2e.ts` |
| Game switches are icons with names | `boards.e2e.ts`, "Today's leaderboard card switches…"; `tilt.e2e.ts` (320px) |
| The ⋯ menu's words on one line | `friend-requests.e2e.ts`, "the words in a friend's ⋯ menu…" (failed before the fix by sight: "Re / m / ov / e") |
| The streak pill and the picture | `streak.e2e.ts`, "the sidebar's streak pill lines up…"; `headings-invites.e2e.ts` (44px target) |
| A request's sender is blocked from their profile | `friend-requests.e2e.ts`, "a sender is blocked from their profile…"; `profile.e2e.ts` (the three buttons on a line under the sentence, 390px and 1280px) |
| Friend counts | `api/players/[username]/route.db.test.ts`; `profile.e2e.ts` |

- `npm run test:sql`: `Files=46, Tests=888`, `Result: PASS`.
- `npm test`: 78 files, 927 passed.
- The db test files touched, with friends' and Me's: 17 files, 145 passed.
- Playwright, 30 files, the ones that show anything changed here, at 1280 × 720 and, where tagged, 390 × 844: every test passed but four guest-run ones (`clock.e2e.ts`, `tilt.e2e.ts`), which stop at Cloudflare's check. CI runs the whole suite.
- `npx tsc --noEmit`, `npm run lint`, `npm run build`: clean.
- The first CI run failed two tests the local files had missed: a closed Comments card now always shows its count (`groups.e2e.ts`), and a time-up no longer reads Friends today again (`jumps-and-finds.e2e.ts`). Both are meant, and the tests say so now.
- Looked at, before and after, phone and computer, light and dark.

## Review
The `reviewer` agent, 2026-12-24, on `3b04b4b0`; nothing found wrong in who can read, post or react, the feed's cursor or the migration.
- Blocking findings and how each was fixed: the two e2e tests above, updated; the privacy page didn't say strangers see the friend count, one phrase added, its wording for the human; the CI videos, linked from the PR once CI is green.
- Again on the friend request change (`d249a9d2`): the code right; its test could pass before the lists had loaded, now waits; a Source diff row and the friends statechart (relabelled by hand, its shape unchanged) added.
- Deferred to ROADMAP "Next revision": "For M29".
