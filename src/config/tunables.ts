// Every tunable number, each with its origin (DECISIONS.md: Config and tunables).

// The longest typed answer, in characters (M02 ticket, Numbers; docs/milestones/M18-guest-play.md, Numbers). The
// database's check constraint missed_answer_typed_length holds the same 40; assertTypedLength (src/game/run-shared.ts)
// refuses longer text before it is matched, for signed-in and guest answers alike (M18 answer 23, 2026-11-11).
export const TYPED_ANSWER_MAX_LENGTH = 40;

// Username length (human, 2026-10-18; docs/milestones/M02-sign-in-and-play.md, Numbers). The database's check
// constraint profile_username_format enforces it; src/lib/profile.db.test.ts checks the two agree (M02 2f, B6).
export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 20; // docs/milestones/M02-sign-in-and-play.md, Numbers: "3–20 characters" (human, 2026-10-18)
// A username changes at most once every this many days, the first change at once (human, 2026-10-23,
// docs/milestones/M12-account.md, A2). The trigger in supabase/migrations/20261028140000_baseline.sql enforces
// the same 30: supabase/tests/profile.test.sql checks it on both sides, and src/lib/profile.db.test.ts that the two agree.
export const USERNAME_CHANGE_DAYS = 30;

// Display name length (human, 2026-10-21; docs/milestones/M07-friends-and-live-board.md, D1). The database's check
// constraint profile_display_name_format enforces it; src/lib/profile.db.test.ts checks the two agree.
export const DISPLAY_NAME_MAX_LENGTH = 24;

// Bio length (Claude's overnight decision, 2026-12-25; docs/milestones/M38-bios.md, answer 2). The database's check constraint
// profile_bio_format enforces it; src/lib/profile.db.test.ts checks the two agree.
export const BIO_MAX_LENGTH = 160;

// Invite code size, for groups (friend invite links ended in M17 17c): 10 base64url characters, 60 random bits (human,
// 2026-10-26: "10 characters (Recommended)"; docs/milestones/M14-14b-3-invite-button.md, answer 5; 22 from M07 D3
// before). The database's check player_group_invite_code_format holds the same 10; the groups route tests issue real
// codes through it.
export const INVITE_CODE_LENGTH = 10;

// Groups (human, 2026-10-22; docs/milestones/M10-groups.md, G11): a name follows the display name rule, up to 24
// characters; 50 members per group and 10 groups per player. The database judges all three (player_group_name_format
// and private.group_member_guard); the groups route test sends each limit through it.
export const GROUP_NAME_MAX_LENGTH = 24;
export const GROUP_MAX_MEMBERS = 50; // docs/milestones/M10-groups.md, Numbers: "Members per group: 50" (human, 2026-10-22)
export const GROUPS_PER_PLAYER = 10; // docs/milestones/M10-groups.md, Numbers: "Groups per player: 10" (human, 2026-10-22)

// Comment length (human, 2026-10-22; docs/milestones/M08-comments-and-reactions.md, D1). The database's check
// constraint comment_body_format enforces it; the comments route test posts both lengths through it.
export const COMMENT_MAX_LENGTH = 280;

// How many items one page of the feed holds (human, 2026-11-13, docs/milestones/M16-16f-the-shared-pieces.md, 16f
// answer 30: "20").
export const FEED_PAGE_SIZE = 20;

// How many answers one page of a question's answer pool holds on the admin pages (human, 2026-11-15,
// docs/milestones/M15-15g-the-answer-pool.md, answer 7: "20").
export const POOL_PAGE_SIZE = 20;

// The reaction set, in the order the page shows it (human, 2026-10-22; docs/milestones/M08-comments-and-reactions.md,
// D3). The database's check constraint reaction_emoji holds the same five; the reactions route test sends each one
// through it.
export const REACTIONS = ["👍", "😂", "😮", "😢", "❤️"] as const;

// How long a finger holds a reaction before its names show (docs/milestones/M20-design-rules-and-clean-up.md, answer 51):
// Apple's default for a long press, "The default duration is 0.5 seconds." (SOURCES.md, UIKit minimumPressDuration).
export const LONG_PRESS_MS = 500;

// Typo auto-correct on typed answers: one typo forgiven, only for text of 4+ letters (human, 2026-10-19, for
// "did you mean"; auto-correct instead of a prompt, human, 2026-10-21; docs/milestones/M04-game-mechanics.md).
export const TYPO_MAX_EDITS = 1;
export const TYPO_MIN_LETTERS = 4; // docs/milestones/M02-sign-in-and-play.md, Numbers, "Did you mean"

// How many players gave each of your answers (docs/milestones/M11-home-screen.md, H5, Numbers): a question's share
// shows once at least this many players answered it; fewer is "too few players yet" (human, 2026-10-22).
export const ANSWER_SHARE_MIN_PLAYERS = 5;

// `npm run base -- review <category>` (scripts/base.ts): the random members it shows (human, 2026-10-24: "Summary + flags
// (Recommended)", whose text said 20 random samples), and the fewest a category may have before it's flagged (docs/milestones/M13-13e-growing-the-categories.md).
export const BASE_REVIEW_SAMPLE = 20;
export const CATEGORY_MIN_MEMBERS = 10; // human, 2026-10-24: "10 members"

// Sign-in code limits (human, 2026-10-23; docs/milestones/M12-12e-sign-in-limits.md, N1–N4), counted per hashed key
// by private.take_auth_attempt. A code lasts an hour (SOURCES.md, Supabase email sign-in), so the checks per address
// are counted over the same hour, and sending a new code clears them.
export const AUTH_LIMITS = {
  // N1: code emails per player IP.
  send_ip: { limit: 5, windowSeconds: 60 * 60 },
  // N2: code emails per email address.
  send_email: { limit: 5, windowSeconds: 60 * 60 },
  // N3: code checks per player IP.
  check_ip: { limit: 30, windowSeconds: 5 * 60 },
  // N4: wrong codes per address before a new code is needed; a check is counted before Auth says whether it's right.
  check_email: { limit: 5, windowSeconds: 60 * 60 },
  // Lookups of other players by username, and friend requests sent, per player (human, 2026-11-11: "60 an hour";
  // docs/milestones/M17-profiles-and-friend-requests.md, answer 15, D1 and E2).
  lookup: { limit: 60, windowSeconds: 60 * 60 },
  // Live rooms (docs/milestones/M33-33b-rooms.md, Numbers; approved by the human, 2026-12-24, "Yes, build the rooms"): rooms
  // made and room codes tried, per player IP; and what one seat may write (a chat message, a name, a drawing).
  live_make: { limit: 10, windowSeconds: 60 * 60 },
  live_try: { limit: 30, windowSeconds: 5 * 60 },
  live_write: { limit: 60, windowSeconds: 60 },
  // A seat's moves in a match, apart from its chat (docs/milestones/M33-33c-match.md, Numbers; approved by the human,
  // 2026-12-25, "Yes, build the match").
  live_move: { limit: 60, windowSeconds: 60 },
} as const;

// Live rooms (docs/milestones/M33-33b-rooms.md, Numbers). The database's checks hold the same lengths and seats.
export const LIVE_SEATS = 8; // docs/milestones/M33-favorites-live-game.md: 3 to 8 players
export const LIVE_MIN_PLAYERS = 3; // docs/milestones/M33-favorites-live-game.md: 3 to 8 players
export const LIVE_CODE_LETTERS = "BCDFGHJKLMNPQRSTVWXZ";
export const LIVE_CODE_LENGTH = 4; // docs/milestones/M33-33b-rooms.md, Numbers: the room code
export const LIVE_NAME_MAX_LENGTH = 12; // docs/milestones/M33-33b-rooms.md, "What a player can do"
export const LIVE_CHAT_MAX_LENGTH = 200; // docs/milestones/M33-33b-rooms.md, Numbers
// The newest messages a page is given: more would scroll out of a phone's drawer many times over.
export const LIVE_CHAT_SHOWN = 100; // docs/milestones/M33-33b-rooms.md, Numbers
export const LIVE_HERE_MS = 10_000; // docs/milestones/M33-33b-rooms.md, Numbers: a page says it is still here
export const LIVE_GONE_SECONDS = 30; // docs/milestones/M33-33b-rooms.md, Numbers: a player counts as gone
export const LIVE_COOKIE_SECONDS = 24 * 60 * 60; // docs/milestones/M33-33b-rooms.md, Numbers: 1 day
export const LIVE_DRAWING_MAX_STROKES = 60; // docs/milestones/M33-33b-rooms.md, Numbers
export const LIVE_DRAWING_MAX_POINTS = 3_000; // docs/milestones/M33-33b-rooms.md, Numbers
export const LIVE_DRAWING_SIZE = 100; // docs/milestones/M33-33b-rooms.md, "A drawing is lines": whole numbers from 0 to 100

// The Favorites match (docs/milestones/M33-favorites-live-game.md, Numbers; docs/milestones/M33-33c-match.md, Numbers).
export const FAVORITES_LISTS = 3; // docs/milestones/M33-favorites-live-game.md, Numbers: X, categories written, picked and answered
export const FAVORITES_TEXT_MAX_LENGTH = 24; // docs/milestones/M33-33c-match.md, Numbers: a category, an answer
export const FAVORITES_SWAP_MAX = 2;
export const FAVORITES_STACK_MIN = 2;
export const FAVORITES_HAND = [9, 7, 6] as const; // docs/milestones/M33-favorites-live-game.md, Numbers: rounds 1 and 2, the final
export const FAVORITES_TRICKS = 4; // docs/milestones/M33-favorites-live-game.md, Numbers: tricks a round
// What a Stack of 2 to 6 cards pays, by the host's setting for the final.
export const FAVORITES_STACK_PAY = {
  big: [2, 4, 7, 11, 16], // docs/milestones/M33-favorites-live-game.md, Numbers
  small: [1, 2, 4, 6, 8], // docs/milestones/M33-33c-match.md, Numbers: half, rounded up
} as const;
// What the host's timer setting makes of the clock of a step players act in.
export const FAVORITES_TIMER = { slow: 1.5, normal: 1, fast: 0.7 } as const; // docs/milestones/M33-33c-match.md, Numbers
// The even deal (docs/milestones/M33-favorites-live-game.md, The match, 5): 6 is the hated card.
export const FAVORITES_OPENING = [1, 1, 2, 2, 3, 3, 4, 5, 6] as const; // docs/milestones/M33-favorites-live-game.md, Numbers
export const FAVORITES_ROUND_2_DRAW = [1, 3] as const; // docs/milestones/M33-favorites-live-game.md, Numbers
export const FAVORITES_REST = [2, 4, 4, 5, 5, 6, 6] as const; // docs/milestones/M33-favorites-live-game.md: what is left of three of each rank
// How long each step's clock runs, and what the server adds before it closes a step a player acts in
// (docs/milestones/M33-33c-match.md, "How it runs", 6).
export const FAVORITES_STEP_MS = {
  write: 60_000, // docs/milestones/M33-favorites-live-game.md, Numbers
  pick: 45_000, // docs/milestones/M33-33c-match.md, Numbers: all three
  answer: 200_000, // docs/milestones/M33-favorites-live-game.md, Numbers
  deal: 4_000, // docs/milestones/M33-33c-match.md, Numbers: round 1's opening card
  trick: 12_000, // docs/milestones/M33-33c-match.md, Numbers: one player's turn
  objective: 15_000, // docs/milestones/M33-favorites-live-game.md, Numbers
  landing: 2_600, // docs/milestones/M33-33c-match.md, Numbers
  swap: 20_000, // docs/milestones/M33-favorites-live-game.md, Numbers
  stack: 45_000, // docs/milestones/M33-favorites-live-game.md, Numbers
} as const;
export const FAVORITES_GRACE_MS = 2_000; // docs/milestones/M33-33c-match.md, Numbers
// A trick's reveal, by the mock's beats (revealTrick): all in; each player's rank; then the winner, the points and a wrong
// Double's, and time to read it.
export const FAVORITES_TRICK_REVEAL_MS = { before: 1_500, card: 600, after: 13_400 } as const; // docs/research/mocks/33a/favorites-scribble.html
// The Stack's reveal, by the mock's pauses (docs/research/mocks/33a/favorites-scribble.html, stackPhase): before the first
// card; each card's wait, longer by `more` each time; the turn itself; a pause when a stack falls or stands; the end.
export const FAVORITES_STACK_REVEAL_MS = { before: 2_200, card: 900, more: 260, turn: 650, settle: 1_300, after: 4_200 } as const; // docs/research/mocks/33a/favorites-scribble.html

// Planted, the second live game (docs/milestones/M36-planted-live-game.md, Numbers). Feedback from real players will
// change these (the human, 2026-12-25), so every number of the game is here.
export const PLANTED_MIN_PLAYERS = 4; // with 3 everyone would share one clipping and nobody could guess (docs/milestones/M36-planted-live-game.md, Numbers)
export const PLANTED_ROUNDS = 3; // plain, hand-picked, double plant (docs/milestones/M36-planted-live-game.md, Numbers)
export const PLANTED_VALUES = [1, 2, 3] as const; // what a plain, an odd and a weird word pay per reader fooled (docs/milestones/M36-planted-live-game.md, Numbers)
export const PLANTED_CUSTOM_VALUE = 4; // a word your rival typed for you (docs/milestones/M36-planted-live-game.md, Numbers)
export const PLANTED_CUSTOM_LETTERS = [3, 14] as const; // letters in a typed word (docs/milestones/M36-planted-live-game.md, Numbers)
export const PLANTED_MAX_CHARS = [120, 120, 150] as const; // the longest sentence, by round (docs/milestones/M36-planted-live-game.md, Numbers)
export const PLANTED_MIN_WORDS = 4; // the shortest sentence (docs/milestones/M36-planted-live-game.md, Numbers)
export const PLANTED_ENDINGS = ["s", "es", "d", "ed", "ing", "ly", "er", "est"] as const; // a code word may take one (docs/milestones/M36-planted-live-game.md, Numbers)
// What each thing pays (docs/milestones/M36-planted-live-game.md, Numbers).
export const PLANTED_PAY = {
  catch: 1, // a reader's, for tapping a planted word
  both: 1, // a reader's extra, for both words of a double plant
  doubleTimes: 2, // the double plant pays the two values added up, times this, per reader who taps neither
  clean: 2, // the clean player's, per reader who taps a word of theirs
  cleanCall: 2, // a reader's, for calling a clean sentence clean
  nonsenseCall: 1, // a reader's, for calling nonsense when over half of the readers do
  rival: 2, // for fooling the biggest share of readers in your group
  rivalTied: 1, // each, when the group ties
  kudos: 1, // per kudos, added at the end
} as const;
// A clipping's headline and story. The database's checks hold the same.
export const PLANTED_HEAD_MAX_LENGTH = 60; // docs/milestones/M33-33d-live-games-admin.md, Numbers
export const PLANTED_BODY_MAX_LENGTH = 600; // docs/milestones/M33-33d-live-games-admin.md, Numbers
export const PLANTED_FEATURED = 2; // sentences featured at the end (docs/milestones/M36-planted-live-game.md, Numbers)
// What the host may set in the lobby, in seconds; the first of each pair is the default's place in SETTINGS.
export const PLANTED_WRITE_SECONDS = [45, 60, 75, 90, 120] as const; // docs/milestones/M36-planted-live-game.md, Numbers
export const PLANTED_GUESS_SECONDS = [15, 20, 25, 35, 45] as const; // per sentence of the clipping (docs/milestones/M36-planted-live-game.md, Numbers)
export const PLANTED_DEFAULT_SECONDS = { write: 75, guess: 25 } as const; // docs/milestones/M36-planted-live-game.md, Numbers
export const PLANTED_GIVE_MS = 20_000; // picking or typing your rival's word (docs/milestones/M36-planted-live-game.md, Numbers)
export const PLANTED_BOARD_MS = 8_000; // the scores between rounds (docs/milestones/M36-planted-live-game.md, Numbers)
export const PLANTED_GRACE_MS = 2_000; // as FAVORITES_GRACE_MS: the clock a player sees ends this much sooner (docs/milestones/M36-planted-live-game.md, Numbers)
// A sentence's review, by the mock's beats (docs/research/mocks/36a/index.html, PAUSE): a circled word lights up, each face
// lands, the verdict, a call that changes nothing, the Clean or Thrown out stamp, then the points, held to be read.
export const PLANTED_REVIEW_MS = { start: 800, word: 420, face: 230, lastFace: 620, verdict: 950, call: 1_500, clean: 1_700, thrown: 1_900, tally: 6_000 } as const; // docs/research/mocks/36a/index.html


// Offbeat's game screen (docs/milestones/M14-14a-2b-game-screen.md, Numbers): the chart of points covers
// today and the days before it, this many in all (human, 2026-10-24, M14 L35: "Last 7 days chart").
export const STATS_CHART_DAYS = 7;

// How many of each, most common and rarest, Yesterday's answers show per question (docs/milestones/M14-14a-3a-me.md, Numbers:
// "3, from closed days"; human, 2026-10-25; reused by docs/milestones/M23-23f-the-switch.md, Numbers, the human confirming with approval).
export const RAREST_ANSWERS_SHOWN = 3;

// The streak's ranks (docs/milestones/M14-14b-2a-streak-ranks.md, Numbers): the first day of each, Seed to Sakura. 1, 5,
// 15 and 30 are L26's stages (human, 2026-10-24: "1–4 sprout, 5–14, 15–29, 30+"); 90 is the human's sakura (2026-10-26:
// "sakura blossom (3 months)", "90 days (Recommended)").
export const STREAK_RANK_FROM = [0, 1, 5, 15, 30, 90] as const;

// Comments and reactions show at once and are sent when the toast's window ends, unless undone
// (docs/milestones/M14-14b-6-feel-and-polish.md, 14b-6b; human, 2026-10-27: "5 seconds").
export const UNDO_SECONDS = 5;

// Game 2's dictionary (docs/milestones/M16-16a-the-dictionary.md). DICTIONARY_MAX_SIZE: the rarest words it takes, the
// English Speller Database's size (human, 2026-11-05: "About 239,000 words (Recommended)"). DICTIONARY_MIN_LETTERS: the
// shortest word (human, 2026-11-05: "3 letters or more (Recommended)").
export const DICTIONARY_MAX_SIZE = 85;
export const DICTIONARY_MIN_LETTERS = 3; // docs/milestones/M16-16a-the-dictionary.md, answer 3
// A word is everyday from this size down, which is what keeps a round fair: players never see it (human, 2026-11-06,
// M16 S21: the everyday list, "Yes, use that").
export const DICTIONARY_EVERYDAY_SIZE = 35;

// A day of game 2 (docs/milestones/M16-16c-a-day-of-game-2.md, Numbers). Each round's letters and how many dictionary
// words hold its set (human, 2026-11-06, S18: "2, 2, then five of 3 (Recommended)", "steady climb"). A band holds its
// lower number and not its upper, as the human's bands touch (Claude's reading, in the ticket).
export const SUBSTRING_ROUNDS = [
  { letters: 2, atLeast: 5000, below: Infinity },
  { letters: 2, atLeast: 2000, below: 5000 },
  { letters: 3, atLeast: 1000, below: 2000 },
  { letters: 3, atLeast: 500, below: 1000 },
  { letters: 3, atLeast: 300, below: 500 },
  { letters: 3, atLeast: 200, below: 300 },
  { letters: 3, atLeast: 100, below: 200 },
] as const;
// The fewest everyday words a set must have (human, 2026-11-06, S21: "At least 5 (Recommended)").
export const SUBSTRING_EVERYDAY_FLOOR = 5;
// The fewest days between two uses of a set (human, 2026-11-06, S18: "30 days (Recommended)").
export const SUBSTRING_REPEAT_GAP_DAYS = 30;

// How many days after today the Puzzles page drafts (human, 2026-12-25: "we can extend that to a week"; docs/milestones/M40-draft-days-on-the-site.md).
export const DRAFT_DAYS_AHEAD = 7;

// Game 2's score (docs/milestones/M16-16e-points-and-boards.md, Numbers). Each part grows by `growth` a step from
// `points` at `at`: a word by its letters, about 25% a letter (human, 2026-11-07: "kinda like 25 percent but round"),
// and the run's different letters at its end, about 15% a letter ("15, but again round to nice numbers"). The sizes,
// and the bonus letter's points for each word holding it, are Claude's so a typical run splits about a third each,
// approved with their tables and worked runs ("Approve these sizes").
// Past `stepFrom` letters a word gains a steady `step` points a letter, and none past `cap` letters (issue #253; human,
// 2026-11-23: "Steady steps after 10 letters (Recommended)"): a 34-letter word had scored 21,740 points.
export const SUBSTRING_WORD_POINTS = { at: 3, points: 20, growth: 1.25, stepFrom: 10, step: 25, cap: 18 } as const;
export const SUBSTRING_LETTERS_POINTS = { at: 18, points: 350, growth: 1.15 } as const; // docs/milestones/M16-16e-points-and-boards.md, answers 10, 12 and 13
export const SUBSTRING_BONUS_LETTER_POINTS = 120; // docs/milestones/M16-16e-points-and-boards.md, answers 12 and 13
// The points a word makes, the bonus letter's among them, from which its round ends on each louder line (src/app/fragments-lines.ts;
// human, 2026-12-27: "better text for extremely high scoring words (a few tiers)"). The steps are Claude's: a word of 8, 10, 14 and
// 16 letters; with the bonus letter in it, any word reaches great, one of 8 letters huge and one of 11 unreal.
export const SUBSTRING_WORD_TIERS = { good: 60, great: 95, huge: 180, unreal: 240 } as const;

// A day of game 3, Tilt (docs/milestones/M28-letter-values.md, Numbers). maxValue: human, 2026-12-25, "maybe lower the values
// from 1-9 to maybe 1-7". given: human, 2026-12-24, "1-9 with 3 given". The word's length and its different letters: Claude's,
// as simulated, for the human's "targets be a little easier to hit" (answer 21). The everyday words that must work: Claude's,
// approved with the ticket (human, 2026-12-24, answer 8).
export const LETTER_VALUES_DAY = { maxValue: 7, given: 3, minLetters: 5, maxLetters: 7, differentLetters: 5, everydayFloor: 50 } as const;
// What a letter could be worth on a day drawn before days said it themselves (28j).
export const LETTER_VALUES_OLD_MAX = 9; // docs/milestones/M28-letter-values.md, answer 3
// Tries at one draw before it gives up: every simulated day (700 a setting) passed the floor on its first try, with 145
// words or more, so only a missing or tiny word list gets this far (docs/milestones/M28-letter-values.md, Hypothesis).
export const LETTER_VALUES_DRAW_TRIES = 100;

// Tilt's points for a win: first with freeMisses misses or fewer, step less for each one after, never under floor (human,
// 2026-12-24 and 25, docs/milestones/M28-letter-values.md, answers 5 and 12, and Numbers). Since the limit of guesses below, only
// a win from before it can reach the floor. The misses after the free ones
// each reveal a letter, which the database counts for itself (private.letter_to_reveal).
export const LETTER_VALUES_POINTS = { first: 1000, freeMisses: 5, step: 50, floor: 250 } as const;
// A run of Tilt ends after this many guesses, won or not (human, 2026-12-25, docs/milestones/M28-letter-values.md, answer 22: "cap at
// 20 guesses"). The database counts for itself (private.letter_guess_limit).
export const LETTER_VALUES_GUESSES = 20;

// A game's par, by its permanent ID: the day's points that count as a full 100 on the overall board
// (docs/milestones/M15-15i-par-scores.md; each game's own board is in points since issue #265; human, 2026-11-15: Offbeat "1,250: perfect plus half the bonus", Fragments
// "1,500"). A new game joins the overall board by naming its par. The human reviews them after the beta's first week
// (answer 7); boards work the score out on each read, so a changed par rescores past days (answer 8). Offbeat has none
// while it is on a clock: the human's "Leave Offbeat off until you set par" (M23, answer 60), so the overall board
// counts only the games named here, and setting Offbeat's par is its own change, on the human's word and number.
export const PAR_POINTS: Partial<Record<string, number>> = { substrings: 1500 };

// Players a day of a game needs before "Better than X% of players" shows (human, 2026-11-07: "10 players";
// docs/milestones/M16-16e-points-and-boards.md, answer 16).
export const PERCENTILE_MIN_PLAYERS = 10;

// The guest token's length in random bytes: 160 bits, the size OWASP's Session Management Cheat Sheet prefers for a token
// stored as a hash (human, 2026-11-11, M18 answer 21: "160 bits, the preferred (Recommended)"; SOURCES.md).
export const GUEST_TOKEN_BYTES = 20;

// How long the bot check waits for Cloudflare's Siteverify reply before failing closed, in milliseconds (human,
// 2026-11-11: "10 seconds"; docs/milestones/M18-guest-play.md, Open questions 2). Cloudflare's server-side validation
// page says to set a timeout and gives no number (developers.cloudflare.com/turnstile/get-started/server-side-validation/).
export const SITEVERIFY_TIMEOUT_MS = 10_000;

// How long a guest's Start, pressed before Cloudflare's bot-check script has loaded, waits for it before saying the check
// isn't working, in milliseconds (human, 2026-11-16: "10 seconds"; docs/milestones/M21-faster-e2e.md, answer 14).
export const BOT_CHECK_LOAD_MS = 10_000;

// The three slots, the folders sessions work in at once, and each one's ports (docs/milestones/PROCESS-parallel-sessions.md).
// Three, on the PC and the Mac (human, 2026-11-15: "just do three … for both right now"). The dev servers' ports (human,
// 2026-11-16: "3000, 3002, 3003 (Recommended)"). Each stack's ports are a block of ten from stackBase, 100 apart (human,
// 2026-11-16: "Steps of 100 (Recommended)"); slot 1's block and inspector port are supabase/config.toml's.
export const SLOTS = [
  { devPort: 3000, stackBase: 54320, inspectorPort: 8083 },
  { devPort: 3002, stackBase: 54420, inspectorPort: 8183 },
  { devPort: 3003, stackBase: 54520, inspectorPort: 8283 },
] as const;

// A day on a clock (docs/milestones/M23-23d-the-screens.md, Numbers). Missed answers shown per tier and question on the
// result: 3 common, 3 uncommon, 3 rare (the human, 2026-11-25, answer 45: "3 each, same for everyone (Recommended)").
export const MISSED_PER_TIER = 3;
// Questions in a day on a clock: "three questions long" (docs/milestones/M23-offbeat-on-a-clock.md, Goal).
export const QUESTIONS_PER_CLOCK_DAY = 3;
// Rare answers a day carries per question, for the result's missed ones (the human, 2026-11-25, answer 49: "6 per question
// (Recommended)").
export const RARE_PER_CLOCK_QUESTION = 6;
// Squares per line in the share text (the human, 2026-11-25, answer 46: "Wrap every 10 (Recommended)").
export const SHARE_SQUARES_PER_LINE = 10;

// The look's steps, named for the sticker album they were first drawn on: the run's points at which a signal lamp of
// Speed Dial's radio lights (docs/milestones/M44-bigger-game-screens.md, 44c; M20-20o-game-looks.md, Numbers). 100 is the human's, 2026-11-26, answer 126: "Early, about 100 points"; 175 and 250 are
// mock E3's (docs/research/mocks/20m-3/e3-fancier-page-and-stickers.html, STEPS), approved with the ticket (human,
// 2026-11-28: "Approve 20o", asked as "with a hand-written font per game and steps at 100, 175, 250 points?").
export const ALBUM_STEP_POINTS = [100, 175, 250] as const;

// Dabloons (docs/milestones/M34-dabloons.md, Numbers; human, 2026-12-24: "Yeah, that's totally fine."). daily: what the first
// game finished in a day pays, by the day of the streak; the last amount is for every later day too. allGames: more for
// finishing every game that day. weekly: a closed week's pay for 1st, 2nd, 3rd and any other place, on a board with at least
// weeklyPlayers players who scored. from: the launch day, the day M34 was approved; earlier days pay nothing.
export const DABLOONS = { from: "2026-12-24", daily: [10, 15, 20, 25, 30, 35, 40], allGames: 10, weekly: [100, 60, 40, 10], weeklyPlayers: 3 } as const;

// A week's three missions (docs/milestones/M34-34f-missions.md, Numbers): what each pays, by its kind, and how many players
// make a full room.
export const MISSIONS = { pay: { play: 30, game: 40, stretch: 50 }, fullRoom: 5 } as const;

// What a frame costs in the shop, by its tier, cheapest first (docs/milestones/M34-dabloons.md, 34d and 34e; human, 2026-12-24:
// "All recommendations." for 250, 750 and 2,000; uncommon and epic are 34e's answer 7).
export const FRAME_PRICES = { uncommon: 500, rare: 750, epic: 1250, legendary: 2000 } as const;

// The daily shop (34e; human, 2026-12-25: "Rotating shop should have 5 frames"; "you start by calculating, oh, is there going
// to be a legendary? If not, okay, is it going to be an epic?"). slots: how many frames a player is offered a day. odds: for
// each slot, the chance it is a legendary; if it isn't, the chance it is an epic; if not that, a rare; otherwise an uncommon
// (34e's answer 8). They don't depend on how many frames a tier has.
export const SHOP = { slots: 5, odds: { legendary: 0.04, epic: 0.12, rare: 0.3 } } as const;
