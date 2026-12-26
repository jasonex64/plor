import {
  COMMENT_MAX_LENGTH,
  BIO_MAX_LENGTH,
  DISPLAY_NAME_MAX_LENGTH,
  GROUP_MAX_MEMBERS,
  GROUP_NAME_MAX_LENGTH,
  GROUPS_PER_PLAYER,
  FAVORITES_TEXT_MAX_LENGTH,
  PLANTED_BODY_MAX_LENGTH,
  PLANTED_HEAD_MAX_LENGTH,
  LIVE_CHAT_MAX_LENGTH,
  LIVE_NAME_MAX_LENGTH,
  USERNAME_CHANGE_DAYS,
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
} from "@/config/tunables";
import { ApiError } from "@/lib/api-client";

// What Fragments says while it has no approved day (docs/milestones/M23-23f-the-switch.md, answer 70); Offbeat, on a day with no
// puzzle, says "There's no puzzle today." (src/app/banner.tsx, 23f-3b).
export const PAUSED_NOTE = "Plor is being rebuilt. Back soon.";

// What the player reads for each error code the API or the sign-in redirects can return.
const MESSAGES: Record<string, string> = {
  email_invalid: "That doesn't look like an email address.",
  email_address_invalid: "That doesn't look like an email address.",
  email_address_not_authorized: "Sign-in emails can't be sent to this address yet.",
  over_email_send_rate_limit: "Too many sign-in emails were sent. Wait a while and try again.",
  over_request_rate_limit: "Too many attempts. Wait a while and try again.",
  // Our own sign-in limits (docs/milestones/M12-12e-sign-in-limits.md, L2).
  too_many_attempts: "Too many sign-in attempts. Wait a while, or ask for a new code.",
  otp_expired: "That code is wrong, expired or already used. Check the newest email, or reload to get a new code.",
  code_invalid: "Enter the code from the email.",
  // Supabase Auth itself failed (docs/milestones/M02-2f-cleanup.md, A2). Wording approved by the human, 2026-10-20.
  auth_unavailable: "Sign-in isn't working on our side right now. Try again in a few minutes.",
  link_invalid: "That sign-in link isn't valid. Ask for a new one.",
  access_denied: "Google sign-in was cancelled.",
  not_signed_in: "You're signed out. Please sign in again.",
  // The rules themselves are enforced by the database (docs/milestones/M02-sign-in-and-play.md, Numbers).
  username_invalid: `Usernames are ${USERNAME_MIN_LENGTH} to ${USERNAME_MAX_LENGTH} characters: lower-case letters, digits and _.`,
  username_taken: "That username is taken. Try another.",
  username_change_too_soon: `You changed your username less than ${USERNAME_CHANGE_DAYS} days ago.`,
  profile_exists: "You already have a username.",
  username_mismatch: "That isn't your username. Type it exactly to delete your account.",
  no_profile: "Pick a username before you play.",
  // The rules are the database's check (docs/milestones/M07-friends-and-live-board.md, D1).
  display_name_invalid: `Display names are 1 to ${DISPLAY_NAME_MAX_LENGTH} characters: letters, digits, single spaces and ' . _ -`,
  // docs/milestones/M38-bios.md
  bio_invalid: `A bio is up to ${BIO_MAX_LENGTH} characters of plain text.`,
  bio_not_allowed: "There's a word in that we don't allow. Change it and save again.",
  // A group's invite link (docs/milestones/M10-groups.md, 10b), and friends (docs/milestones/M07-friends-and-live-board.md, 7b).
  invite_invalid: "That invite link doesn't work. Ask your friend for their current link.",
  already_friends: "You're already friends.",
  not_friends: "You aren't friends with that player.",
  // The shop (docs/milestones/M34-dabloons.md, 34d).
  not_enough_dabloons: "You don't have enough dabloons for that frame.",
  frame_owned: "You already have that frame.",
  frame_not_offered: "That frame isn't in today's shop.",
  // Group invites (docs/milestones/M37-group-invites.md).
  group_invite_not_found: "That invite is already gone.",
  player_in_group: "That player is already in this group.",
  unblock_first: "You've blocked that player. Unblock them in Settings first.",
  // Friend requests and blocks (docs/milestones/M17-profiles-and-friend-requests.md, 17a): the ones its screens can meet.
  request_not_found: "That friend request is already gone.",
  player_not_found: "There's no player with that username.",
  not_blocked: "That player isn't blocked.",
  // Groups (docs/milestones/M10-groups.md, 10b). The name rule and the caps are the database's (G11).
  group_name_invalid: `Group names are 1 to ${GROUP_NAME_MAX_LENGTH} characters: letters, digits, single spaces and ' . _ -`,
  group_not_found: "That group doesn't exist, or you aren't in it.",
  not_creator: "Only the group's creator can do that.",
  already_member: "You're already in this group.",
  group_full: `That group is full: groups have up to ${GROUP_MAX_MEMBERS} players.`,
  too_many_groups: `You're in ${GROUPS_PER_PLAYER} groups, the most you can be in. Leave one first.`,
  member_not_found: "That player isn't in this group.",
  // Comments (docs/milestones/M08-comments-and-reactions.md, 8a). The length is the database's check (D1).
  comment_invalid: `Comments are 1 to ${COMMENT_MAX_LENGTH} characters.`,
  not_finished: "Finish one of today's games first.",
  comment_not_found: "That comment is already gone.",
  // Reports (docs/milestones/M08-comments-and-reactions.md, 8c).
  report_own: "That's your own comment. You can delete it instead.",
  // Profiles (docs/milestones/M39-report-a-profile.md): another admin got there first.
  report_not_found: "That report has already been handled.",
  no_puzzle_today: "There's no puzzle today yet. Check back later.",
  no_run: "Start today's puzzle first.",
  run_over: "This run is already over.",
  round_running: "Finish this round first.",
  out_of_order: "That question isn't the current one. Reload the page.",
  not_open: "Tap Next to see the next question.",
  not_current_question: "That question isn't the current one. Reload the page.",
  // The 40-character limit is the database's check (M02 ticket, Numbers).
  text_invalid: "That's too long to send. Try a shorter answer.",
  admins_only: "This page is for admins only.",
  // The guest start's bot check (docs/milestones/M18-guest-play.md, Design, "The bot check"). Wording approved by the human, 2026-11-11.
  captcha_failed: "The check didn't pass. Try again.",
  captcha_unavailable: "The check isn't working on our side right now. Try again in a few minutes.",
  // Puzzle entry (docs/milestones/M06-puzzle-entry.md).
  day_past: "That day is over.",
  no_day_drawn: "No day could be drawn. The dictionary has too few everyday words.",
  puzzle_started: "That day has started, so its puzzle can't change.",
  no_letters_drawn: "No letters fit. The word list may not be loaded, or too many are used on days nearby.",
  puzzle_invalid: "The puzzle breaks a content rule. See the problems listed.",
  // A test run (docs/milestones/M14-14b-11-test-runs.md).
  no_puzzle: "There's no approved puzzle for that day.",
  reaction_changed: "That changed in another tab. Try again.",
  busy: "Plor was busy. Try again.",
  // The review of a researched list (docs/milestones/M23-23b-research-and-review.md, 23b-2).
  list_invalid: "That change doesn't fit this list any more. Reload the page.",
  // Drafting a day on a clock (docs/milestones/M23-23e-drafting-and-approving.md, 23e-1): Draft again has shown every list there is.
  no_lists_left: "There are no more lists to draft with. Swap a question for one from the menu instead.",
  // Live rooms (docs/milestones/M33-33b-rooms.md). The name rule and the lengths are the database's checks. The server
  // never says whether a room exists before a join, so no_seat is met by the join form, not by these words.
  no_seat: "You aren't in this room. Join it first.",
  room_not_found: "No room has that code.",
  removed: "The host removed you from this room.",
  name_invalid: `Names are 1 to ${LIVE_NAME_MAX_LENGTH} letters and digits.`,
  name_not_allowed: "That name isn't allowed. Pick another.",
  drawing_invalid: "That drawing couldn't be saved. Clear it and draw again.",
  chat_invalid: `Messages are 1 to ${LIVE_CHAT_MAX_LENGTH} characters.`,
  not_host: "Only the host can do that.",
  // Asking friends into a room (docs/milestones/M33-33f-friends-in-live.md).
  seat_not_yours: "You joined this room signed out. Leave it and join again to invite friends.",
  // The Favorites match (docs/milestones/M33-33c-match.md).
  // The room's game says how many (src/live/games.ts, MIN_PLAYERS), and its lobby says the number.
  too_few_players: "There aren't enough players here to start.",
  match_running: "The match has already started.",
  category_not_allowed: "One of those categories isn't allowed. Change it.",
  match_text_invalid: `Keep each one to ${FAVORITES_TEXT_MAX_LENGTH} characters.`,
  // The admin's page of live games (docs/milestones/M33-33d-live-games-admin.md).
  category_invalid: `A category is 1 to ${FAVORITES_TEXT_MAX_LENGTH} characters.`,
  clipping_invalid: `A clipping needs a headline of up to ${PLANTED_HEAD_MAX_LENGTH} characters, and a story of up to ${PLANTED_BODY_MAX_LENGTH} with {A}, {B} and {C} in it once each, in that order.`,
  live_taken: "There's already one like that.",
  live_gone: "That one has changed or gone since you opened this page. Reload it.",
  live_too_few: "A full room needs all of the ones that are left. Add another before you remove this one.",
  // The Planted match (docs/milestones/M36-36b-match.md, "What players write").
  sentence_not_allowed: "That sentence isn't allowed. Change it.",
  word_not_allowed: "That word isn't allowed. Pick another.",
};

// The live pages' own words for a code they share with sign-in, whose message is about sign-in codes: the rooms' limits on
// rooms made and codes tried (docs/milestones/M33-33b-rooms.md, "How a player without an account is let in", 3).
const LIVE_MESSAGES: Record<string, string> = {
  too_many_attempts: "Too many tries. Wait a few minutes and try again.",
};

export function messageFor(code: string): string {
  return MESSAGES[code] ?? `Something went wrong (${code}). Try again.`;
}

// A code from the address bar can be made up by anyone, so only known ones are shown.
export function messageForRedirect(code: string): string {
  return MESSAGES[code] ?? "Sign-in didn't work. Try again.";
}

// What the page shows for a failed API call: the message for its code, or the unexpected error itself.
export function errorText(err: unknown): string {
  return err instanceof ApiError ? messageFor(err.code) : `Something went wrong: ${String(err)}`;
}

// The same for a call that looks a player up, whose limit is not sign-in's (docs/milestones/M17-profiles-and-friend-requests.md,
// answer 15).
export function lookupErrorText(err: unknown): string {
  return err instanceof ApiError && err.code === "too_many_attempts" ? "You've looked up a lot of players. Wait a while and try again." : errorText(err);
}

// The same for a failed call from a live room's page.
export function liveErrorText(err: unknown): string {
  return err instanceof ApiError && LIVE_MESSAGES[err.code] ? LIVE_MESSAGES[err.code] : errorText(err);
}
