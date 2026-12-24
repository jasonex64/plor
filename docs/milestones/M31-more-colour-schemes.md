# M31 — More colour schemes, from Monkeytype

**Status:** planned: drafted 2026-12-24, waiting on the human's approval of the list and this ticket. Nothing in the app has changed.

## Goal
A player can pick from Monkeytype's colour schemes that stay readable on Plor, beside the five Plor has.

## Who uses it / what breaks without it
- Used by: every signed-in player who opens Settings to change the theme.
- Breaks without it: only five themes exist, and the human has asked for more twice.

## What the human decided
- 2026-11-17 (inbox #261): "figure out whether or not we can use all these colors [...] is this something that we have to pay or like give credit to? And just try to implement a lot more different color schemes as well."
- 2026-12-24: "I also want to import all the color schemes that I was talking about earlier, where we're gonna bring up all of like monkey types color schemes, at least the ones that work well." This replaces M14 L20's "not that many".
- Standing, from M14: every preset passes WCAG 2.2 AA (L10); no custom themes and the choice is saved on the account (L20); Monkeytype's names and code aren't used, only colour values (L21); each borrowed palette is credited (L48).

## Rights (not legal advice)
The research on #261 (HANDOFF.md): colour values are a weak copyright target in the US; the names of keycap sets are the risk; Monkeytype's code is GPL-3.0. So: colour values only, Plor's own names, and credit on `/about`. Nothing to pay was found. Open palettes under MIT (Rosé Pine, Catppuccin, Dracula, Nord, Gruvbox, Solarized and others) get their licence notice kept where one is required; which of the schemes below come from one is checked while building (*unverified* here).

## Source
- Monkeytype, `frontend/src/ts/constants/themes.ts`, `master`, read 2026-12-24: 187 schemes (sha256 of the file in Evidence). SOURCES.md has no row for it: approving this ticket adds one.
- WCAG 2.2 (SOURCES.md): 1.4.3 and 1.4.11, as `src/app/colors.test.ts` checks them.

## What "works well" means here
A rule, so the list can be rebuilt and checked (`docs/research/mocks/31a/`). Monkeytype's bg is the page, subAlt the card, text the text, sub the quiet text, main the accent.
1. The page colour and the text never change. A card moves in lightness only, and only until it is 1.10:1 from its page, as Night's is, because M30's "Filled" cards have no outline: 33 of the 80 cards move, most by under 0.03. Where Monkeytype's quiet colour is the louder one (three schemes kept), the two swap.
2. The accent may change in lightness only, by at most 0.05 (OKLab distance). 74 of the 80 keep it exactly.
3. The quiet text may change in lightness as far as 4.5:1 needs: Monkeytype dims it on purpose.
4. The tints behind chips and your own row may go down to half their strength.
5. Text, quiet text, accent, the accent button's label and the warning red all reach 4.5:1 on the page and the card, and text and accent on the tints. Text and quiet text also reach it on M30's button fill (8% of the text over the card), and the red on its danger fill (4%).
6. Of schemes that look alike (all four main colours within 0.045), one stays.

**Result:** 80 in (68 dark, 12 light), 107 out: 44 for the accent (8008 among them), 40 for the text, 19 with no readable version or no readable red, 4 lookalikes. Light schemes mostly fail because a bright accent on a pale page can't reach 4.5:1.

## Acceptance criteria
- [ ] Each approved scheme is a `[data-theme]` block with every slot, and `src/app/colors.test.ts` runs all its checks on every one: `npm test`.
- [ ] The blocks come from one script and one list; running it again changes nothing: a test compares its output with the file.
- [ ] Settings shows the current theme and opens a picker with Dark and Light parts, each tile in its own colours; a tap restyles the page and saves, as now. Radio buttons, reachable by keyboard: `e2e/themes.e2e.ts`, `@visual`.
- [ ] A migration widens `profile_theme`'s check to the approved ids, and a scheme not on the list is refused: `settings/route.db.test.ts`. No grant changes.
- [ ] The three game looks and the logo are readable in a light and a dark new scheme: `npm run look-audit` pictures, seen by the human.
- [ ] `/about` credits Monkeytype and says which of its schemes each one comes from.

## Out of scope
- Custom themes. Themes for guests, who have no Settings.
- New slots or button shapes: M30's kit. If it adds a colour pairing, the script and the test cover it here.

## Numbers
| Value | Used for | Origin |
|---|---|---|
| 4.5:1, 3:1 | Text; outlines and shades | WCAG 2.2, 1.4.3 and 1.4.11 |
| 1.10:1 | The least a card stands off its page | Night's own page and card (`globals.css`) |
| 0.05, 0.045 | The accent's most change; lookalikes | Claude's proposal, for the human to judge on the page |
| Outline, divider, shades, Safe | The slots Monkeytype has no colour for | M14 14b-1, Numbers (round 8's rules) |

### The schemes
| Plor's name | Monkeytype's | Kind | Page | Card | Text | Quiet | Accent |
|---|---|---|---|---|---|---|---|
| Sidekick | anti_hero | dark | #00002e | #07084b | #f1deef | #ff3d8b | #ffadad |
| Comic | spiderman | dark | #0d1219 | #0c1d2f | #f0f0f0 | #4894fd | #f44945 |
| Dragonfruit | red_dragon | dark | #1a0b0c | #231719 | #e2a528 | #8a8e8f | #ff3a32 |
| Koi | ryujinscales | dark | #081426 | #000513 | #ffe4bc | #ffbc90 | #f17754 |
| Campfire | sunset | dark | #211e24 | #161319 | #f4e0c9 | #8986c1 | #f79777 |
| Oat | bliss | dark | #262727 | #343231 | #ffffff | #bbacaa | #f0d3c9 |
| Rose gold | olivia | dark | #1c1b1d | #272324 | #f2efed | #ab9898 | #deaf9d |
| Ember | carbon | dark | #313131 | #2a2a2a | #f5e6c8 | #a2a2a2 | #fe7d33 |
| Timber | hanok | light | #d8d2c3 | #cdc0af | #393b3b | #5c4231 | #513a2a |
| Apricot | vesper | dark | #101010 | #1c1c1c | #ffffff | #a0a0a0 | #ffc799 |
| Dusk | horizon | dark | #1c1e26 | #13141b | #bbbbbb | #db886f | #c4a88a |
| Orangeade | grape | dark | #2c003e | #190026 | #ffffff | #bb69a6 | #ff8f00 |
| Plum | voc | dark | #190618 | #2c0c28 | #eeeae4 | #b47fae | #e0caac |
| Old gold | iv_spade | dark | #0c0c0c | #181818 | #d3c2c3 | #8e8e8e | #b7976a |
| Lantern | moonlight | dark | #191f28 | #10151d | #ccccb5 | #7b8aa9 | #c69f68 |
| Lamplight | dark_note | dark | #1f1f1f | #141414 | #d2dff4 | #768f95 | #f2c17b |
| Traffic cone | incognito | dark | #0e0e0e | #1a1a1a | #c6c6c6 | #8f8f8f | #ff9900 |
| Brass | rudy | dark | #1a2b3e | #152231 | #c9c8bf | #7f97b7 | #b49460 |
| Mustard | gruvbox_dark | dark | #282828 | #202020 | #ebdbb2 | #9e948b | #d79921 |
| Biscuit tin | sewing_tin | dark | #241963 | #2a277a | #ffffff | #8badfd | #f2ce83 |
| Submarine | nautilus | dark | #132237 | #0d1928 | #1cbaac | #5791b4 | #ebb723 |
| Primrose | floret | dark | #00272c | #173033 | #e5e5e5 | #8fa9b0 | #ffdd6d |
| Bumblebee | serika_dark | dark | #323437 | #2b2d30 | #d1d0c5 | #a1a3a6 | #e2b714 |
| Parchment | alduin | dark | #1c1c1c | #252525 | #f5f3ed | #9d9d9d | #dfd7af |
| Pebble | repose_dark | dark | #2f3338 | #3a3c3d | #d6d2bc | #b7b6ac | #d6d2bc |
| Highlighter | night_runner | dark | #212121 | #181818 | #e8e8e8 | #9484dc | #feff04 |
| Seaweed | solarized_osaka | dark | #00141a | #00222b | #eee8d5 | #31a69d | #859900 |
| Moss | terminal | dark | #191a1b | #0e0f10 | #e7eae0 | #86888a | #79a617 |
| Slime | joker | dark | #1a0e25 | #0a0114 | #e9e2f5 | #9170c2 | #99de1e |
| Honeydew | sonokai | dark | #2c2e34 | #232429 | #e2e2e3 | #e7c664 | #9ed072 |
| Grove | terra | dark | #0c100e | #0f1d18 | #f0edd1 | #7c9c62 | #89c559 |
| Matcha | matcha_moccha | dark | #523525 | #422b1e | #ecddcc | #d79c7c | #7ec160 |
| Lime | wavez | dark | #1c292f | #1b3238 | #e9efe6 | #74b1bf | #6bde3b |
| Fern | everblush | dark | #141b1e | #232a2d | #dadada | #9da2a1 | #8ccf7e |
| Hacker | matrix | dark | #000000 | #032000 | #d1ffcd | #50a44b | #15ff00 |
| Orchard | peach_blossom | dark | #292929 | #2a363b | #fecea8 | #adadad | #99b898 |
| Commit | github | dark | #212830 | #141b23 | #ccdae6 | #879295 | #41ce5c |
| Peppermint | mint | dark | #05385b | #06314d | #edf5e1 | #6bb0d5 | #5cdb95 |
| Sage | viridescent | dark | #2c3333 | #232828 | #e9f5db | #84a98c | #95d5b2 |
| Northern | aurora | dark | #011926 | #000c13 | #ffffff | #578e9c | #00e980 |
| Terminal | superuser | dark | #262a33 | #1e222b | #e5f7ef | #889eaf | #43ffaf |
| Signal | cyberspace | dark | #181c18 | #0e110e | #c2fbe1 | #977ad5 | #00ce7c |
| Lagoon | terror_below | dark | #0b1e1a | #021311 | #dceae5 | #4b948a | #66ac92 |
| Reef | hammerhead | dark | #030613 | #0a1928 | #e2f1f5 | #7593ae | #4fcdb9 |
| Skyline | metropolis | dark | #0f1f2c | #08151f | #e4edf1 | #5c93af | #56c3b7 |
| Slate | modern_dolch | dark | #2d2e30 | #242527 | #e3e6eb | #989da1 | #7eddd3 |
| Harbour | arch | dark | #0c0d11 | #171a25 | #f6f5f5 | #8d91b1 | #7ebab5 |
| Heartbeat | pulse | dark | #181818 | #0c0c0c | #e5f4f4 | #84878b | #17b8bd |
| Vapor | laser | dark | #221b44 | #1a1236 | #dbe7e8 | #ef5a83 | #009eaf |
| Heather | rose_pine | dark | #1f1d27 | #282533 | #e0def4 | #c4a7e7 | #9ccfd8 |
| Frost | nord | dark | #242933 | #2e3440 | #d8dee9 | #a6aebf | #88c0d0 |
| Blueprint | dev | dark | #1b2028 | #12171e | #ccccb5 | #7d8caa | #23a9d5 |
| Meadow | onedark | dark | #2f343f | #262b34 | #eceff4 | #98c379 | #61afef |
| Fjord | iceberg_dark | dark | #161821 | #232531 | #c6c8d1 | #9399b3 | #84a0c6 |
| Glacier | iceberg_light | light | #e8e9ec | #ccceda | #33374c | #4c5060 | #2c529c |
| Midnight | phantom | dark | #000011 | #24283b | #c0caf5 | #959ec2 | #7aa2f7 |
| Milk | milkshake | light | #ffffff | #ddeff3 | #212b43 | #066b7b | #212b43 |
| Notebook | slambook | light | #fffdde | #c6dce4 | #13005a | #00597a | #03001c |
| Porcelain | sewing_tin_light | light | #ffffff | #c8cedf | #2d2076 | #2445af | #2d2076 |
| Bat | dracula | dark | #282a36 | #20222c | #f8f8f2 | #899bcf | #bd93f9 |
| Mauve | catppuccin | dark | #1e1e2e | #151522 | #cdd6f4 | #868ba4 | #cba6f7 |
| Neon violet | husqy | dark | #000000 | #230222 | #ebd7ff | #a563fd | #c58aff |
| Grape soda | fruit_chew | light | #d6d3d6 | #cabfca | #282528 | #564157 | #5c1e5f |
| Glitch | chaos_theory | dark | #141221 | #1e1d2f | #dde5ed | #8d95b2 | #fd77d7 |
| Arcade | 80s_after_dark | dark | #1b1d36 | #131428 | #e1e7ec | #99d6ea | #fca6d1 |
| Boardwalk | miami_nights | dark | #18181a | #0c0c0d | #ffffff | #47bac0 | #e4609b |
| Sorbet | dark_magic_girl | dark | #091f2c | #04141f | #93e8d3 | #a288d9 | #f5b1cc |
| Raspberry | cheesecake | light | #fdf0d5 | #f3e2bf | #3a3335 | #b30268 | #8e2949 |
| Lychee | luna | dark | #221c35 | #2f2346 | #ffe3eb | #b594e0 | #f67599 |
| Lunchbox | bento | dark | #2d394d | #263041 | #fffaf8 | #84b2ca | #ff8799 |
| Typewriter | 9009 | light | #eeebe2 | #d3cfc1 | #080909 | #524d3a | #080909 |
| Ether | aether | dark | #101820 | #292136 | #eedaea | #d975e7 | #eedaea |
| Domino | dots | dark | #121520 | #1b1e2d | #ffffff | #9098b5 | #ffffff |
| Synth | future_funk | dark | #2e1a47 | #231338 | #f7f2ea | #c18fff | #f7f2ea |
| Charcoal | mountain | dark | #0f0f0f | #1a1a1a | #e7e7e7 | #919191 | #e7e7e7 |
| Newsprint | paper | light | #eeeeee | #dddddd | #444444 | #5a5a5a | #444444 |
| Pencil | rainbow_trail | light | #f5f5f5 | #e0e0e0 | #1f1f1f | #4f4f4f | #363636 |
| Linen | repose_light | light | #efead0 | #dbd6c4 | #333538 | #55544b | #585957 |
| Cassette | retro | light | #dad3c1 | #c8c3b3 | #1d1b17 | #4c473a | #1d1b17 |
| Blackout | shadow | dark | #000000 | #171717 | #eeeeee | #8e8e8e | #eeeeee |

## Plan
1. The script and list, and the generated blocks → verify: `npx vitest run src/app/colors.test.ts`, seen failing first.
2. The migration → verify: `npm run test:db`.
3. The picker, on M30's kit if that is merged by then → verify: `npx playwright test e2e/themes.e2e.ts`.
4. About's credits → verify: the same file.
5. **Before the merge, the human runs `npx supabase db push`**: without it, saving a new theme is refused.

**M30 comes first:** the human picked its "Filled" kit on 2026-12-24 (its thread's word; the ticket is M30's). It keeps every slot name and makes Paper's page `#f0f0ec`. If its fills change, the script is run again.

## Removes
- The settings sheet's six tiles, replaced by the picker.
- `docs/research/mocks/31a/`'s derivation, once the script in `scripts/` replaces it.

---
*Fill in the sections below at the end.*

## Source diff
| Source says | We built | Why different |
|---|---|---|

## Evidence
- The mock: the private page "Plor color schemes" (https://claude.ai/artifact/GtM9kBjWkquPAmu8kNgNAz). Every scheme can be tapped on a stand-in for Today.
- `node docs/research/mocks/31a/build.mjs <themes.ts> <out.html>` → `80 12 none19 text40 accent43 twin4` (8008 is counted apart); run twice, the same page. themes.ts sha256: `9fc1493a06393fd4b6f0e9cb43800b1e965a17706b18fd094d256dba023ffc38`

## Review
- Blocking findings and how each was fixed:
- Deferred to ROADMAP "Next revision":
