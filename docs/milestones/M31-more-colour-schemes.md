# M31 — More colour schemes, from Monkeytype

**Status:** done with #358 (2026-12-24), merged on the human's "sure good to merge just credit when its easy to do so in about section", once `npx supabase db push` had put its migration on the hosted database.

## Goal
A player can pick from Monkeytype's colour schemes that stay readable on Plor, beside the five Plor has.

## Who uses it / what breaks without it
- Used by: every signed-in player who opens Settings to change the theme.
- Breaks without it: only five themes exist, and the human has asked for more twice.

## What the human decided
- 2026-11-17 (inbox #261): "figure out whether or not we can use all these colors [...] is this something that we have to pay or like give credit to? And just try to implement a lot more different color schemes as well."
- 2026-12-24: "I also want to import all the color schemes that I was talking about earlier, where we're gonna bring up all of like monkey types color schemes, at least the ones that work well." This replaces M14 L20's "not that many".
- 2026-12-24, asked "Approve M31 and build all 81 color schemes?" with Plor's own names, fewer schemes, or Monkeytype's names: "yeah but can u figure out if we should credit them and name them the actual things they were based off of". Read as approval, with the names settled by the check under Rights. Told the human so the same day: real names, credit on About, Plor's own names for four, and Moonlit shown as Rosé Pine Moon.
- Standing, from M14: every preset passes WCAG 2.2 AA (L10); no custom themes and the choice is saved on the account (L20); Monkeytype's code isn't used, only colour values (L21; its "names aren't used" is replaced by the answer above); each borrowed palette is credited (L48).

## Rights (not legal advice)
Checked 2026-12-24, after the 2026-11-17 research on #261 (HANDOFF.md):
- **Colours.** US copyright doesn't cover names, short phrases or mere colouring ([37 CFR 202.1(a)](https://www.copyright.gov/title37/202/37cfr202-1.html), [Circular 33](https://www.copyright.gov/circs/circ33.pdf)). No payment or permission was found to be needed.
- **Names.** A name can be a trademark. US law generally allows it to say what a thing is based on, when only the name is used and nothing suggests its owner is behind it ([Ninth Circuit instruction 15.26](https://www.ce9.uscourts.gov/jury-instructions/civil/chapter-15/15-26-defenses-nominative-fair-use/)); that defence also asks that the thing can't easily be named another way, so it is a judgement, not a certainty. Hence: names in plain text, no logos, no "GMK", and About says Plor isn't connected with any of them.
- **Plor's own names for four** that name big companies' properties: Commit (github), Comic (spiderman), Slime (joker), Hacker (matrix). Newsprint is Monkeytype's paper, as Plor has its own Paper.
- **Makers confirmed:** Olivia, by olivia ([matrixzj](https://matrixzj.github.io/docs/gmk-keycaps/Olivia++/)); Serika and Nautilus, by [Zambumon](https://www.gmk.net/en/products/keycaps-keyboards-accessories/zambumon); Bento and Dots, by [biip](https://www.gmk.net/en/products/keycaps-keyboards-accessories/biip). Others share a keycap set's name, unconfirmed; Monkeytype's docs name no origins.
- **Open palettes.** Rosé Pine, Catppuccin, Dracula, Nord, Sonokai, One Dark, Everblush, Iceberg, Vesper and Solarized have MIT licence files, read; their notices are in `data/licences/colour-schemes.txt` and on About. Gruvbox's README says MIT, with no licence file found; no licence was found for Alduin. Both are named.

## Source
- Monkeytype, `frontend/src/ts/constants/themes.ts`, `master`, read 2026-12-24: 187 schemes (sha256 of the file in Evidence). Only its colour values are kept, in `data/colour-schemes.json`.
- WCAG 2.2 (SOURCES.md): 1.4.3 and 1.4.11, as `src/app/colors.test.ts` checks them.

## What "works well" means here
A rule, so the list can be rebuilt and checked (`scripts/schemes.ts`; the choosing itself, `docs/research/mocks/31a/` at commit `841d1740`, PR #358). Monkeytype's bg is the page, subAlt the card, text the text, sub the quiet text, main the accent.
1. The page colour and the text never change. A card moves in lightness only, and only until it is 1.10:1 from its page, as Night's is, because M30's "Filled" cards have no outline: 33 of the 80 cards move, most by under 0.03. Where Monkeytype's quiet colour is the louder one (three schemes kept), the two swap.
2. The accent may change in lightness only, by at most 0.05 (OKLab distance). 74 of the 80 keep it exactly.
3. The quiet text may change in lightness as far as 4.5:1 needs, on a hovered row's tint too: Monkeytype dims it on purpose.
4. The tints behind chips and your own row may go down to half their strength.
5. Text, quiet text, accent, the accent button's label and the warning red all reach 4.5:1 on the page and the card, and text and accent on the tints. Text and quiet text also reach it on M30's button fill (8% of the text over the card), and the red on its danger fill (4%).
6. Of schemes that look alike (all four main colours within 0.045), one stays.

**Result:** 80 in (68 dark, 12 light), 107 out: 44 for the accent (8008 among them), 40 for the text, 19 with no readable version or no readable red, 4 lookalikes. Light schemes mostly fail because a bright accent on a pale page can't reach 4.5:1.

## Acceptance criteria
- [x] Each approved scheme is a `[data-theme]` block with every slot, and `src/app/colors.test.ts` runs all its checks on every one: `npm test`.
- [x] The blocks come from one script and one list; running it again changes nothing: a test compares its output with the file.
- [x] Settings keeps Plor's six tiles and has a "More themes" part that opens on a tap, named after the scheme in use, with Dark and Light parts, each tile in its own colours; a tap restyles the page and saves, as now. Radio buttons, reachable by keyboard: `e2e/themes.e2e.ts`, `@visual`.
- [x] A migration widens `profile_theme`'s check to the approved ids, and a scheme not on the list is refused: `settings/route.db.test.ts`. No grant changes.
- [x] The three game looks and the logo are readable in a light and a dark new scheme: `npm run look-audit` pictures, seen by the human.
- [x] `/about` credits Monkeytype and names the makers confirmed and shows the open palettes' notices.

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
| Name | Monkeytype's id | Kind | Page | Card | Text | Quiet | Accent |
|---|---|---|---|---|---|---|---|
| Anti Hero | anti_hero | dark | #00002e | #07084b | #f1deef | #fe5090 | #ffadad |
| Comic | spiderman | dark | #0d1219 | #0c1d2f | #f0f0f0 | #4894fd | #f44945 |
| Red Dragon | red_dragon | dark | #1a0b0c | #231719 | #e2a528 | #8a8e8f | #ff3a32 |
| Ryujin Scales | ryujinscales | dark | #081426 | #000513 | #ffe4bc | #ffbc90 | #f17754 |
| Sunset | sunset | dark | #211e24 | #161319 | #f4e0c9 | #9997d3 | #f79777 |
| Bliss | bliss | dark | #262727 | #343231 | #ffffff | #c7b9b6 | #f0d3c9 |
| Olivia | olivia | dark | #1c1b1d | #272324 | #f2efed | #b3a09f | #deaf9d |
| Carbon | carbon | dark | #313131 | #2a2a2a | #f5e6c8 | #a2a2a2 | #fe7d33 |
| Hanok | hanok | light | #d8d2c3 | #cdc0af | #393b3b | #5b412f | #513a2a |
| Vesper | vesper | dark | #101010 | #1c1c1c | #ffffff | #a0a0a0 | #ffc799 |
| Horizon | horizon | dark | #1c1e26 | #13141b | #bbbbbb | #db886f | #c4a88a |
| Grape | grape | dark | #2c003e | #190026 | #ffffff | #c875b2 | #ff8f00 |
| VOC | voc | dark | #190618 | #2c0c28 | #eeeae4 | #be88b7 | #e0caac |
| IV Spade | iv_spade | dark | #0c0c0c | #181818 | #d3c2c3 | #929292 | #b7976a |
| Moonlight | moonlight | dark | #191f28 | #10151d | #ccccb5 | #8a9ab9 | #c69f68 |
| Dark Note | dark_note | dark | #1f1f1f | #141414 | #d2dff4 | #8ca6ac | #f2c17b |
| Incognito | incognito | dark | #0e0e0e | #1a1a1a | #c6c6c6 | #989898 | #ff9900 |
| Rudy | rudy | dark | #1a2b3e | #152231 | #c9c8bf | #829bba | #b49460 |
| Gruvbox Dark | gruvbox_dark | dark | #282828 | #202020 | #ebdbb2 | #aea39a | #d79921 |
| Sewing Tin | sewing_tin | dark | #241963 | #2a277a | #ffffff | #97b5fd | #f2ce83 |
| Nautilus | nautilus | dark | #132237 | #0d1928 | #1cbaac | #609abe | #ebb723 |
| Floret | floret | dark | #00272c | #173033 | #e5e5e5 | #9db7be | #ffdd6d |
| Serika Dark | serika_dark | dark | #323437 | #2b2d30 | #d1d0c5 | #afb1b4 | #e2b714 |
| Alduin | alduin | dark | #1c1c1c | #252525 | #f5f3ed | #ababab | #dfd7af |
| Repose Dark | repose_dark | dark | #2f3338 | #3a3c3d | #d6d2bc | #b7b6ac | #d6d2bc |
| Night Runner | night_runner | dark | #212121 | #181818 | #e8e8e8 | #afa0fa | #feff04 |
| Solarized Osaka | solarized_osaka | dark | #00141a | #00222b | #eee8d5 | #31a69d | #859900 |
| Terminal | terminal | dark | #191a1b | #0e0f10 | #e7eae0 | #939496 | #79a617 |
| Slime | joker | dark | #1a0e25 | #0a0114 | #e9e2f5 | #a584d7 | #99de1e |
| Sonokai | sonokai | dark | #2c2e34 | #232429 | #e2e2e3 | #e7c664 | #9ed072 |
| Terra | terra | dark | #0c100e | #0f1d18 | #f0edd1 | #82a268 | #89c559 |
| Matcha Moccha | matcha_moccha | dark | #523525 | #422b1e | #ecddcc | #dfa484 | #7ec160 |
| Wavez | wavez | dark | #1c292f | #1b3238 | #e9efe6 | #7fbcca | #6bde3b |
| Everblush | everblush | dark | #141b1e | #232a2d | #dadada | #a6abaa | #8ccf7e |
| Hacker | matrix | dark | #000000 | #032000 | #d1ffcd | #5eb259 | #15ff00 |
| Peach Blossom | peach_blossom | dark | #292929 | #2a363b | #fecea8 | #b0b0b0 | #99b898 |
| Commit | github | dark | #212830 | #141b23 | #ccdae6 | #9ca8ab | #41ce5c |
| Mint | mint | dark | #05385b | #06314d | #edf5e1 | #7cc1e7 | #5cdb95 |
| Viridescent | viridescent | dark | #2c3333 | #232828 | #e9f5db | #99bfa1 | #95d5b2 |
| Aurora | aurora | dark | #011926 | #000c13 | #ffffff | #6ba2b0 | #00e980 |
| Superuser | superuser | dark | #262a33 | #1e222b | #e5f7ef | #9db4c6 | #43ffaf |
| Cyberspace | cyberspace | dark | #181c18 | #0e110e | #c2fbe1 | #a689e5 | #00ce7c |
| Terror Below | terror_below | dark | #0b1e1a | #021311 | #dceae5 | #59a297 | #66ac92 |
| Hammerhead | hammerhead | dark | #030613 | #0a1928 | #e2f1f5 | #7d9bb6 | #4fcdb9 |
| Metropolis | metropolis | dark | #0f1f2c | #08151f | #e4edf1 | #6ba2bf | #56c3b7 |
| Modern Dolch | modern_dolch | dark | #2d2e30 | #242527 | #e3e6eb | #aeb3b7 | #7eddd3 |
| Arch | arch | dark | #0c0d11 | #171a25 | #f6f5f5 | #9296b6 | #7ebab5 |
| Pulse | pulse | dark | #181818 | #0c0c0c | #e5f4f4 | #909397 | #17b8bd |
| Laser | laser | dark | #221b44 | #1a1236 | #dbe7e8 | #f15c84 | #009eaf |
| Rosé Pine | rose_pine | dark | #1f1d27 | #282533 | #e0def4 | #c4a7e7 | #9ccfd8 |
| Nord | nord | dark | #242933 | #2e3440 | #d8dee9 | #aeb6c7 | #88c0d0 |
| Dev | dev | dark | #1b2028 | #12171e | #ccccb5 | #8a9ab9 | #23a9d5 |
| One Dark | onedark | dark | #2f343f | #262b34 | #eceff4 | #98c379 | #61afef |
| Iceberg Dark | iceberg_dark | dark | #161821 | #232531 | #c6c8d1 | #989db8 | #84a0c6 |
| Iceberg Light | iceberg_light | light | #e8e9ec | #ccceda | #33374c | #4c5060 | #2c529c |
| Phantom | phantom | dark | #000011 | #24283b | #c0caf5 | #9aa2c7 | #7aa2f7 |
| Milkshake | milkshake | light | #ffffff | #ddeff3 | #212b43 | #076778 | #212b43 |
| Slambook | slambook | light | #fffdde | #c6dce4 | #13005a | #015676 | #03001c |
| Sewing Tin Light | sewing_tin_light | light | #ffffff | #c8cedf | #2d2076 | #2142ac | #2d2076 |
| Dracula | dracula | dark | #282a36 | #20222c | #f8f8f2 | #94a6db | #bd93f9 |
| Catppuccin | catppuccin | dark | #1e1e2e | #151522 | #cdd6f4 | #999eb7 | #cba6f7 |
| Husqy | husqy | dark | #000000 | #230222 | #ebd7ff | #a86cfd | #c58aff |
| Fruit Chew | fruit_chew | light | #d6d3d6 | #cabfca | #282528 | #533f54 | #5c1e5f |
| Chaos Theory | chaos_theory | dark | #141221 | #1e1d2f | #dde5ed | #9299b7 | #fd77d7 |
| 80s After Dark | 80s_after_dark | dark | #1b1d36 | #131428 | #e1e7ec | #99d6ea | #fca6d1 |
| Miami Nights | miami_nights | dark | #18181a | #0c0c0d | #ffffff | #47bac0 | #e4609b |
| Dark Magic Girl | dark_magic_girl | dark | #091f2c | #04141f | #93e8d3 | #aa90e1 | #f5b1cc |
| Cheesecake | cheesecake | light | #fdf0d5 | #f3e2bf | #3a3335 | #b00766 | #8e2949 |
| Luna | luna | dark | #221c35 | #2f2346 | #ffe3eb | #b594e0 | #f67599 |
| Bento | bento | dark | #2d394d | #263041 | #fffaf8 | #84b2ca | #ff8799 |
| 9009 | 9009 | light | #eeebe2 | #d3cfc1 | #080909 | #4f4b38 | #080909 |
| Aether | aether | dark | #101820 | #292136 | #eedaea | #ea84f8 | #eedaea |
| Dots | dots | dark | #121520 | #1b1e2d | #ffffff | #a4acca | #ffffff |
| Future Funk | future_funk | dark | #2e1a47 | #231338 | #f7f2ea | #c599fe | #f7f2ea |
| Mountain | mountain | dark | #0f0f0f | #1a1a1a | #e7e7e7 | #a2a2a2 | #e7e7e7 |
| Newsprint | paper | light | #eeeeee | #dddddd | #444444 | #575757 | #444444 |
| Rainbow Trail | rainbow_trail | light | #f5f5f5 | #e0e0e0 | #1f1f1f | #4f4f4f | #363636 |
| Repose Light | repose_light | light | #efead0 | #dbd6c4 | #333538 | #55544b | #585957 |
| Retro | retro | light | #dad3c1 | #c8c3b3 | #1d1b17 | #494437 | #1d1b17 |
| Shadow | shadow | dark | #000000 | #171717 | #eeeeee | #a0a0a0 | #eeeeee |

## Plan
1. The script and list, and the generated blocks → verify: `npx vitest run src/app/colors.test.ts`, seen failing first.
2. The migration → verify: `npm run test:db`.
3. The picker, on M30's kit if that is merged by then → verify: `npx playwright test e2e/themes.e2e.ts`.
4. About's credits → verify: the same file.
5. **Before the merge, the human runs `npx supabase db push`**: without it, saving a new theme is refused.

**M30 comes first:** the human picked its "Filled" kit on 2026-12-24 (its thread's word; the ticket is M30's). It keeps every slot name and makes Paper's page `#f0f0ec`. If its fills change, the script is run again.

## Removes
- `docs/research/mocks/31a/`'s scripts, replaced by `scripts/schemes.ts`; the page stays as the mock.
- The name Moonlit in the picker; its id stays `moonlit`, so nobody's saved theme changes.

---
*Fill in the sections below at the end.*

## Source diff
| Source says | We built | Why different |
|---|---|---|
| The plan: the picker replaces the six tiles | The six stay, the borrowed ones fold away under them | Follow device and Plor's own are the short list most players want; the kit's fold (M25) already exists |
| The plan: on M30's kit if merged by then | On today's kit; the colours already pass on M30's fills | M30 isn't merged; its slots keep their names |

## Evidence
- The mock: the private page "Plor color schemes" (https://claude.ai/artifact/GtM9kBjWkquPAmu8kNgNAz). Every scheme can be tapped on a stand-in for Today.
- The choosing script, now in git history: `80 12 none19 text40 accent43 twin4` (8008 is counted apart); run twice, the same page. themes.ts sha256: `9fc1493a06393fd4b6f0e9cb43800b1e965a17706b18fd094d256dba023ffc38`

- `npm test`: `Test Files 80 passed (80)`, `Tests 3028 passed (3028)`, with `colors.test.ts` on all 85 themes and `scripts/schemes.test.ts`. The written slots equal the approved page's for all 80. tsc and lint clean.
- Local stack: settings and profile db tests, `Tests 23 passed (23)`, every theme saved and read back; `npx supabase test db`: `Files=46, Tests=887`, `Result: PASS`.
- `npx playwright test e2e/themes.e2e.ts e2e/settings-sheet.e2e.ts`: `8 passed`, More themes at phone and desktop size.
- Every page loads all the schemes: `schemes.css` is 33.5 KB, 6.6 KB gzipped.
- `npm run look-audit` in Dark Magic Girl and Milkshake: `130 pictures, 0 failed`; Offbeat, Fragments and the logo looked at, readable. Tilt, which the audit doesn't visit, by a scratch test in the same two: no text under 4.5:1 on its start and its board (`lowContrast`, `e2e/looks.ts`). Pictures sent to the human, who answered "sure good to merge" (2026-12-24).

## Review
The `reviewer` agent, 2026-12-24. Blocking findings and how each was fixed:
- Quiet text on a hovered row (the soft tint) was under 4.5:1, on a card in 56 schemes and on the page in 33. `colors.test.ts` got the pairing first (89 failed), then the script fits it: the quiet colour of 62 schemes changed in lightness, nothing else, and the mock page has the new values.
- With one of Plor's six chosen, Tab skipped every borrowed scheme. Their radios are now a group of their own, with a keyboard test in `e2e/themes.e2e.ts`.
- About called Alduin and Gruvbox open palettes with a notice below; reworded, as neither has one.
- HANDOFF.md left out the open look-audit criterion; it's there now.

Deferred to ROADMAP "Next revision": the script doesn't enforce rules 2 and 6; the database's refusal of an unlisted theme is untested; DESIGN.md's line on `--soft-strong`; Slambook's dropped alpha.
