# M46 — A faster site

**Status:** done (merged as #412 and live, 2026-12-26). One migration, `20261226013000_round_examples_index.sql`: one index, one function rewritten inside; removes nothing.

## Goal
Pages open at least 20% faster, and a tap on a tab shows its page at once.

## The human's words
- 2026-12-25: "in general, I want you to improve the efficiency of how the site runs. I believe there's something called like a heat graph, and then you can find out what's bottlenecking the site from running faster. And we can kind of try and optimize that so everything feels buttery smooth. [...] Let's try to shoot for like at least a 20% increase in efficiency."
- "Heat graph" was read as a flame graph, the coordinator session's reading. The same message asks for unused code to go (#406) and for faster checks (M21 21d, #404); those are other sessions'.

- No question round was held: the human handed the speed part to this session with a goal and wasn't there to ask. "20%" is read as the mean time to open a page on the phone.

## Who uses it / what breaks without it
- Used by: every player, on every page; most on a phone.
- Breaks without it: on a mid-range phone on slow 4G, 2.5 to 3.1 seconds of grey boxes on each page opened, and up to half a second more on each tab.

## Source
- SOURCES.md, "Lighthouse throttling": the emulated phone (150 ms a round trip, 1.6 Mbps down, a CPU four times slower).
- SOURCES.md, "Next.js", the bundled docs of the installed version: `cssChunking.md`; `preserving-ui-state.md` ("Next.js preserves up to 3 routes. Beyond that, the oldest route is evicted and will re-render fresh.").

## What was slow, and what changed
Found with `SPEED_PROFILE` (flame graphs), the network waterfall, and the live database's own query statistics (read only).
1. **Every page downloaded every page.** `src/app/home.tsx` exported each page's section, so all their code, the games and admin's included, was in one shared file: about 252 KB of JavaScript, compressed, before anything showed. Each section is now a module in `src/app/tabs/`; settings, the friends column and the live updates' library load after the page shows.
2. **Data was asked for last,** once all the code had come, the profile first and the page's own reads after it. They now start from `<head>`, while the code is on its way (`src/lib/early.ts`).
3. **Today read the day's run twice,** its Offbeat card showing a placeholder again for the second. The card uses the read the page already has. Me's collection waited for the stats before it asked for its frames; both are now asked for together.
4. **Every game's styles were on every page,** 36 KB compressed in the way of the first paint. `cssChunking: "graph"` gives a page close to its own.
5. **A tab came back empty.** Next.js keeps the last three pages; Plor has more tabs. `lastRead` shows what a page last did while it reads again, and anything the player sends, and the day's end, clears it.
6. **A finished Fragments run read the whole dictionary** for each missed round's "could have played" words, on every load of Today: 307 ms a call on the live database, on average. The index holds the everyday words in the query's order, and the limit now stops the read at the third match.

Scrolling and idling had no problem to fix: no long task in the flame graphs, and close to no work while a page sits still.

## Acceptance criteria
- [x] Pages open at least 20% faster on the emulated phone, as the mean of the five measured, before and after measured the same way (`npm run speed`).
- [x] A tab opened again shows its page with no placeholder (`e2e/first-reads.e2e.ts`).
- [x] Every answer asked for early is one its page takes (`e2e/first-reads.e2e.ts`).
- [x] A page doesn't load another page's code (`npm run check:client-bundle`, in CI).
- [x] The dictionary query gives the same words and reads through the index.

## Out of scope
- The group page's own reads (#396 is changing it), and Offbeat's and Fragments' screens (M43).
- Asking for a tab's data before it is tapped: it would multiply every visit's requests.

## Numbers
| Value | Used for | Origin (source section / person + date) |
|---|---|---|
| 150 ms, 1.6 Mbps, 4× CPU | the phone | SOURCES.md, "Lighthouse throttling" |
| 40 ms, 10 Mbps, CPU as it is | the computer | Claude's choice of a home connection, 2026-12-26; both versions get the same |
| 3 loads, the median | each page's time | Claude, 2026-12-26: a run stays under three minutes a device |
| 10 friends in frames, 14 days of points, 40 comments; 3,000 px scrolled, a fifth of a screen a frame; half a second's wait, then 1 second still | what the measure loads, scrolls and watches | Claude, 2026-12-26: a full feed and board, the same for both versions |
| 15 minutes | the measure's time limit | Claude, 2026-12-26: well over the 2 to 3 minutes a device takes |
| 2,000 ms | how long a tapped tab has to fill in, in the measure only | Claude, 2026-12-26: over four times the slowest seen |

## Removes
`TodayBanner` (`src/app/game.tsx`), which read the run a second time; the tab sections, the banner parts and the frame chips from `home.tsx`, `game.tsx` and `shop.tsx` (moved, not copied).

---

## Source diff
| Source says | We built | Why different |
|---|---|---|
| Lighthouse: 412×823 at 1.75 | 390×844 at 1 | The site's own phone size (CLAUDE.md, Testing); layout, not speed, depends on it |
| Lighthouse: 750 Kbps up | 800 Kbps up | Half the download, to keep one number a device; the requests carry almost no body |

## Evidence
Measured on 2026-12-26 in one cloud container, both versions with the same `e2e/site.speed.ts`: main at `eb175d9`, then this branch. Medians of 3, in ms; a run's times move by about 100 ms.

A page opened from its address with nothing cached, until its last placeholder is gone:

| Device | Page | Before | After | Change |
|---|---|---|---|---|
| phone | / | 3069 | 2516 | -18% |
| phone | /friends | 2844 | 2298 | -19% |
| phone | /me | 2891 | 2045 | -29% |
| phone | /live | 2536 | 2002 | -21% |
| phone | /shop | 2735 | 2110 | -23% |
| **phone** | **mean of the five** | 2815 | 2194 | **-22%** |
| computer | / | 704 | 574 | -18% |
| computer | /friends | 697 | 618 | -11% |
| computer | /me | 684 | 566 | -17% |
| computer | /live | 805 | 616 | -23% |
| computer | /shop | 695 | 585 | -16% |
| **computer** | **mean of the five** | 717 | 592 | **-17%** |

**The 20% is met on the phone as a mean, not on every page:** Today and Friends are just under it there, and the computer is under it on all but Live. What is left on both is mostly React's and Next.js's own code, about 130 KB compressed.

A tap on a tab, until its page is there with no placeholder. "Again" goes round four tabs, one more than Next.js keeps, so without `lastRead` each comes back empty:

| Device | Tab | First, before | First, after | Again, before | Again, after |
|---|---|---|---|---|---|
| phone | Friends | 493 | 478 | 429 | 173 |
| phone | Me | 502 | 306 | 457 | 117 |
| phone | Live | 692 | 702 | 140 | 128 |
| phone | Today | 553 | 382 | 557 | 209 |
| computer | Friends | 168 | 162 | 212 | 64 |
| computer | Me | 162 | 112 | 162 | 54 |
| computer | Live | 230 | 247 | 51 | 62 |
| computer | Today | 203 | 115 | 202 | 69 |

- The code each page asks for before it shows, compressed: about 252 KB before on every page; after, 170 to 192 KB. Its styles: 36 KB before; after, 17 to 34 KB (`gzip` of the files each built page names). All the JavaScript a visit loads went up (270 to 342 KB on Today, phone): the other tabs' code now comes after the page shows.
- First taps are within the noise on the phone, and Live's is as slow as before (see "Next revision").
- `private.round_examples_core`, old against new on a local dictionary of made-up words of about the live size (six missed rounds): 311 ms to 36 ms, `differing|0`. The index is about 3 MB there. Not measured on the live database, which has it only after the merge.
- `npm test`: 93 files passed. `npx supabase test db`: 1,069 passed. The Fragments db tests pass but for 11 guest ones, which can't run in the cloud container (Cloudflare's check is blocked there). `npm run check:client-bundle`: `PAGE CODE OK: 7 pages, 4 pages' own code`.
- e2e, the files this touches: 113 passed; `frame.e2e.ts`'s four can't start in the container (it opens a browser that isn't installed there). One groups test failed once: it began listening for the live board's reply after the page had loaded, and the reply now can come first. It listens from the start now, as `openBoard` does. CI runs the whole suite.

**Again on 2026-12-26, after main's day of merges and the two fixes below** (main at `661bab5f` against this branch, same machine, same script): phone mean 2799 to 2194 ms (-22%): / 3050 to 2516, /friends 2835 to 2289, /me 2886 to 2073, /live 2514 to 2017, /shop 2708 to 2074. Computer mean 687 to 603 ms (**-12%**, against 17% in the first run, so 12 to 17%). Tabs gone back to on a phone: Friends 432 to 146, Me 460 to 110, Live 105 to 104, Today 532 to 188 ms.

**What CI's browser tests caught, and the fixes:**
- With styles split, a page's stylesheet that brought a font of its own made Chromium load every font again, Baloo 2 too, and a page sliding in waited for them (recorded in the browser: `FONT done font800,font700,font400` between the column's flag going and coming back; `controls-and-state.e2e.ts:200`). The looks' fonts are now all declared in `src/app/look-fonts.ts`, which the root layout loads; their files still come only when drawn. New test: "going from page to page never loads the site's font again" (`e2e/first-reads.e2e.ts`), red before, green after.
- Speed Dial's left sticker lay 20px to the right, on the day, on a phone's card: `.band > *` and `.mini` set the same margin with equal weight, and the split changed which came last. The band's sticker now has its own rule. To look for others, every screen of the look audit was taken on main and on this branch in the Paper theme and compared pixel by pixel (81 pictures, phone and computer): the rest differ only in the test players' random names, clocks, and parts that had already loaded. Shop, Live, Missions and the admin area aren't in the audit; the browser tests cover those.
- `offbeat.e2e.ts:82` counted a reply of the page before as this page's; it waits for that page to finish now. What it checks is unchanged.

## Review
- Blocking findings and how each was fixed: the `reviewer` agent, 2026-12-26, three:
  1. After midnight a section starting again took yesterday's answers from `lastRead`. The day's end, as the server says it in every read of the run and the profile, now clears them (`noteDayEnd`; unit test, and "at the reset Today starts again" in `e2e/first-reads.e2e.ts`).
  2. Today's rewritten reset timer had no test. The same e2e test covers it.
  3. A placeholder left in this section: filled in. No link to the CI videos: it goes in the PR once its run is green.
- Deferred to ROADMAP "Next revision": see "From M46".
