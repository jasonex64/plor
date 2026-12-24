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
1. The page and card colours never change, nor the text. Where Monkeytype's quiet colour is the louder one (three schemes kept), the two swap.
2. The accent may change in lightness only, by at most 0.05 (OKLab distance). 74 of the 81 keep it exactly.
3. The quiet text may change in lightness as far as 4.5:1 needs: Monkeytype dims it on purpose.
4. The tints behind chips and your own row may go down to half their strength.
5. Text, quiet text, accent, the accent button's label and the warning red all reach 4.5:1 on the page and the card, and text and accent on the tints.
6. Of schemes that look alike (all four main colours within 0.045), one stays.

**Result:** 81 in (68 dark, 13 light), 106 out: 44 for the accent (8008 among them), 40 for the text, 18 with no readable version or no readable red, 4 lookalikes. Light schemes mostly fail because a bright accent on a pale page can't reach 4.5:1.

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
| 0.05, 0.045 | The accent's most change; lookalikes | Claude's proposal, for the human to judge on the page |
| Outline, divider, shades, Safe | The slots Monkeytype has no colour for | M14 14b-1, Numbers (round 8's rules) |

### The schemes
| Plor's name | Monkeytype's | Kind | Page | Card | Text | Quiet | Accent |
|---|---|---|---|---|---|---|---|
| Sidekick | anti_hero | dark | #00002e | #060548 | #f1deef | #ff3d8b | #ffadad |
| Comic | spiderman | dark | #0d1219 | #0b1c2e | #f0f0f0 | #1980fd | #f44945 |
| Dragonfruit | red_dragon | dark | #1a0b0c | #0e0506 | #e2a528 | #787c7d | #ff3a32 |
| Koi | ryujinscales | dark | #081426 | #040e1d | #ffe4bc | #ffbc90 | #f17754 |
| Campfire | sunset | dark | #211e24 | #161319 | #f4e0c9 | #8380ba | #f79777 |
| Oat | bliss | dark | #262727 | #343231 | #ffffff | #a69896 | #f0d3c9 |
| Rose gold | olivia | dark | #1c1b1d | #262223 | #f2efed | #988686 | #deaf9d |
| Ember | carbon | dark | #313131 | #2b2b2b | #f5e6c8 | #999999 | #fe7d33 |
| Timber | hanok | light | #d8d2c3 | #cdc0af | #393b3b | #654a38 | #513a2a |
| Apricot | vesper | dark | #101010 | #1c1c1c | #ffffff | #a0a0a0 | #ffc799 |
| Dusk | horizon | dark | #1c1e26 | #17181f | #bbbbbb | #db886f | #c4a88a |
| Orangeade | grape | dark | #2c003e | #1f002d | #ffffff | #b664a1 | #ff8f00 |
| Plum | voc | dark | #190618 | #2c0c28 | #eeeae4 | #a5709e | #e0caac |
| Old gold | iv_spade | dark | #0c0c0c | #121212 | #d3c2c3 | #7e7e7e | #b7976a |
| Lantern | moonlight | dark | #191f28 | #141a22 | #ccccb5 | #7786a4 | #c69f68 |
| Lamplight | dark_note | dark | #1f1f1f | #141414 | #d2dff4 | #768f95 | #f2c17b |
| Traffic cone | incognito | dark | #0e0e0e | #151515 | #c6c6c6 | #808080 | #ff9900 |
| Brass | rudy | dark | #1a2b3e | #152231 | #c9c8bf | #7b93b2 | #b49460 |
| Mustard | gruvbox_dark | dark | #282828 | #212121 | #ebdbb2 | #988d85 | #d79921 |
| Biscuit tin | sewing_tin | dark | #241963 | #2a277a | #ffffff | #6f97fd | #f2ce83 |
| Submarine | nautilus | dark | #132237 | #0e1a29 | #1cbaac | #558fb2 | #ebb723 |
| Primrose | floret | dark | #00272c | #173033 | #e5e5e5 | #7e989f | #ffdd6d |
| Bumblebee | serika_dark | dark | #323437 | #2c2e31 | #d1d0c5 | #9b9da0 | #e2b714 |
| Parchment | alduin | dark | #1c1c1c | #242424 | #f5f3ed | #8b8b8b | #dfd7af |
| Pebble | repose_dark | dark | #2f3338 | #3a3c3d | #d6d2bc | #a8a69c | #d6d2bc |
| Highlighter | night_runner | dark | #212121 | #1a1a1a | #e8e8e8 | #8c7cd3 | #feff04 |
| Seaweed | solarized_osaka | dark | #00141a | #00222b | #eee8d5 | #2aa198 | #859900 |
| Moss | terminal | dark | #191a1b | #141516 | #e7eae0 | #818284 | #79a617 |
| Slime | joker | dark | #1a0e25 | #14081f | #e9e2f5 | #906fc0 | #99de1e |
| Honeydew | sonokai | dark | #2c2e34 | #232429 | #e2e2e3 | #e7c664 | #9ed072 |
| Grove | terra | dark | #0c100e | #0f1d18 | #f0edd1 | #6c8b52 | #89c559 |
| Matcha | matcha_moccha | dark | #523525 | #422b1e | #ecddcc | #d39979 | #7ec160 |
| Lime | wavez | dark | #1c292f | #1b3238 | #e9efe6 | #639fad | #6bde3b |
| Fern | everblush | dark | #141b1e | #232a2d | #dadada | #8c9190 | #8ccf7e |
| Hacker | matrix | dark | #000000 | #032000 | #d1ffcd | #40943b | #15ff00 |
| Orchard | peach_blossom | dark | #292929 | #2a363b | #fecea8 | #9c9c9c | #99b898 |
| Commit | github | dark | #212830 | #141b23 | #ccdae6 | #859094 | #41ce5c |
| Peppermint | mint | dark | #05385b | #07324e | #edf5e1 | #62a6cb | #5cdb95 |
| Sage | viridescent | dark | #2c3333 | #232828 | #e9f5db | #84a98c | #95d5b2 |
| Northern | aurora | dark | #011926 | #000c13 | #ffffff | #518896 | #00e980 |
| Terminal | superuser | dark | #262a33 | #1f232c | #e5f7ef | #7d93a4 | #43ffaf |
| Signal | cyberspace | dark | #181c18 | #131613 | #c2fbe1 | #9578d3 | #00ce7c |
| Lagoon | terror_below | dark | #0b1e1a | #041715 | #dceae5 | #469085 | #66ac92 |
| Reef | hammerhead | dark | #030613 | #0a1928 | #e2f1f5 | #67849e | #4fcdb9 |
| Skyline | metropolis | dark | #0f1f2c | #0b1822 | #e4edf1 | #568da9 | #56c3b7 |
| Slate | modern_dolch | dark | #2d2e30 | #242527 | #e3e6eb | #91959a | #7eddd3 |
| Harbour | arch | dark | #0c0d11 | #171a25 | #f6f5f5 | #7d81a0 | #7ebab5 |
| Heartbeat | pulse | dark | #181818 | #121212 | #e5f4f4 | #7e8185 | #17b8bd |
| Vapor | laser | dark | #221b44 | #1e173b | #dbe7e8 | #e8547d | #009eaf |
| Heather | rose_pine | dark | #1f1d27 | #282533 | #e0def4 | #c4a7e7 | #9ccfd8 |
| Frost | nord | dark | #242933 | #2e3440 | #d8dee9 | #949cac | #88c0d0 |
| Blueprint | dev | dark | #1b2028 | #151a21 | #ccccb5 | #7887a6 | #23a9d5 |
| Meadow | onedark | dark | #2f343f | #262b34 | #eceff4 | #98c379 | #61afef |
| Fjord | iceberg_dark | dark | #161821 | #232531 | #c6c8d1 | #868ba5 | #84a0c6 |
| Glacier | iceberg_light | light | #e8e9ec | #ccceda | #33374c | #535767 | #2c529c |
| Midnight | phantom | dark | #000011 | #24283b | #c0caf5 | #868fb2 | #7aa2f7 |
| Milk | milkshake | light | #ffffff | #ddeff3 | #212b43 | #027486 | #212b43 |
| Notebook | slambook | light | #fffdde | #c6dce4 | #13005a | #066589 | #03001c |
| Porcelain | sewing_tin_light | light | #ffffff | #c8cedf | #2d2076 | #2b4eb9 | #2d2076 |
| Cartridge | snes | light | #bfbec2 | #b5b0c2 | #2e2e2e | #4e387b | #493086 |
| Bat | dracula | dark | #282a36 | #20222c | #f8f8f2 | #7f90c4 | #bd93f9 |
| Mauve | catppuccin | dark | #1e1e2e | #181825 | #cdd6f4 | #80859e | #cba6f7 |
| Neon violet | husqy | dark | #000000 | #1e001e | #ebd7ff | #9c4bfd | #c58aff |
| Grape soda | fruit_chew | light | #d6d3d6 | #cabfca | #282528 | #5e495f | #5c1e5f |
| Glitch | chaos_theory | dark | #141221 | #1e1d2f | #dde5ed | #7e86a3 | #fd77d7 |
| Arcade | 80s_after_dark | dark | #1b1d36 | #17182c | #e1e7ec | #99d6ea | #fca6d1 |
| Boardwalk | miami_nights | dark | #18181a | #0f0f10 | #ffffff | #47bac0 | #e4609b |
| Sorbet | dark_magic_girl | dark | #091f2c | #071823 | #93e8d3 | #a288d9 | #f5b1cc |
| Raspberry | cheesecake | light | #fdf0d5 | #f3e2bf | #3a3335 | #c40472 | #8e2949 |
| Lychee | luna | dark | #221c35 | #2f2346 | #ffe3eb | #a281cc | #f67599 |
| Lunchbox | bento | dark | #2d394d | #263041 | #fffaf8 | #7ba8c1 | #ff8799 |
| Typewriter | 9009 | light | #eeebe2 | #d3cfc1 | #080909 | #5d5845 | #080909 |
| Ether | aether | dark | #101820 | #292136 | #eedaea | #cf6bdd | #eedaea |
| Domino | dots | dark | #121520 | #1b1e2c | #ffffff | #7e86a3 | #ffffff |
| Synth | future_funk | dark | #2e1a47 | #27173c | #f7f2ea | #c18fff | #f7f2ea |
| Charcoal | mountain | dark | #0f0f0f | #1a1a1a | #e7e7e7 | #828282 | #e7e7e7 |
| Newsprint | paper | light | #eeeeee | #dddddd | #444444 | #616161 | #444444 |
| Pencil | rainbow_trail | light | #f5f5f5 | #e0e0e0 | #1f1f1f | #4f4f4f | #363636 |
| Linen | repose_light | light | #efead0 | #dbd6c4 | #333538 | #5d5d53 | #585957 |
| Cassette | retro | light | #dad3c1 | #c8c3b3 | #1d1b17 | #565043 | #1d1b17 |
| Blackout | shadow | dark | #000000 | #171717 | #eeeeee | #818181 | #eeeeee |

## Plan
1. The script and list, and the generated blocks → verify: `npx vitest run src/app/colors.test.ts`, seen failing first.
2. The migration → verify: `npm run test:db`.
3. The picker, on M30's kit if that is merged by then → verify: `npx playwright test e2e/themes.e2e.ts`.
4. About's credits → verify: the same file.
5. **Before the merge, the human runs `npx supabase db push`**: without it, saving a new theme is refused.

**If M30 goes with its "Filled" kit** (a mock, not picked yet; cards without an outline, buttons filled with 8% of the text colour), measured on the 81: the text passes on that fill in all of them; the quiet text needs a further lightness step in 67 and the red in 21, which the script can do; and 20 have a page and card closer together (under 1.08:1) than Night's 1.10:1, so their cards would need an edge or a further-apart page colour.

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
- `node docs/research/mocks/31a/build.mjs <themes.ts> <out.html>` → `81 13 none18 text40 accent43 twin4` (8008 is counted apart); run twice, the same page. themes.ts sha256: `9fc1493a06393fd4b6f0e9cb43800b1e965a17706b18fd094d256dba023ffc38`

## Review
- Blocking findings and how each was fixed:
- Deferred to ROADMAP "Next revision":
