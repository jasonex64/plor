// The live rooms' small decisions, kept apart from the screens so they can be tested (docs/milestones/M33-33b-rooms.md).
import {
  LIVE_CODE_LENGTH,
  LIVE_CODE_LETTERS,
  LIVE_DRAWING_MAX_POINTS,
  LIVE_DRAWING_MAX_STROKES,
  LIVE_DRAWING_SIZE,
  LIVE_NAME_MAX_LENGTH,
  LIVE_SEATS,
} from "@/config/tunables";
import type { Drawing, LiveDrawings, LiveMessage, LivePlayer } from "@/live/state";

// A name as the field keeps it while it is typed: "letters and digits, 12 at most" (docs/milestones/M33-33b-rooms.md,
// "What a player can do"). An accented letter becomes its plain letter; anything else, such as a username's _, is dropped.
export const cleanName = (typed: string): string => typed.normalize("NFD").replace(/[^A-Za-z0-9]/g, "").slice(0, LIVE_NAME_MAX_LENGTH);

// A room code as the field keeps it: the code's own letters, upper case, however it was typed or pasted
// (docs/milestones/M33-33b-rooms.md, "How a player without an account is let in", 3: no vowels or Y).
export const cleanCode = (typed: string): string =>
  [...typed.toUpperCase()]
    .filter((ch) => LIVE_CODE_LETTERS.includes(ch))
    .slice(0, LIVE_CODE_LENGTH)
    .join("");

// The last name used on this browser, for the next room's name field. Storage that can't be read or written keeps no
// name (src/app/theme.ts's way).
const NAME_KEY = "plor.live.name";
export function lastName(): string {
  try {
    return cleanName(window.localStorage.getItem(NAME_KEY) ?? "");
  } catch {
    return "";
  }
}
export function keepName(name: string): void {
  try {
    window.localStorage.setItem(NAME_KEY, name);
  } catch {
    // Expected: no copy kept; the next room's name field starts from the account's name, or empty.
  }
}

// What the name field starts from (the human, 2026-12-25: "if you're signed in and set a display name in ur account, the
// default should be that (u can edit in the lobby) and if not itll be username"): the account's name, as much of it as a
// room's name can hold, over the last one used on this browser, which is for someone with no account name.
export const startName = (account: { displayName?: string | null; username?: string | null }, last: string): string =>
  cleanName(account.displayName ?? "") || cleanName(account.username ?? "") || last;

// Replies can arrive out of the order their requests were sent in, and an older one must not overwrite a newer one's
// room (docs/milestones/M33-33b-rooms.md, criterion 1: everyone sees the same room). Each request takes a number as it
// is sent; a reply is taken only when its number is above the last one taken.
export function inOrder(): { sent: () => number; take: (n: number) => boolean } {
  let last = 0;
  let taken = 0;
  return {
    sent: () => ++last,
    take: (n) => {
      if (n <= taken) return false;
      taken = n;
      return true;
    },
  };
}

// Whether the page must ask for the drawings: a player's art is above 0 and isn't the one the page holds (src/live/state.ts,
// LivePlayer.art).
export const artStale = (players: LivePlayer[], held: LiveDrawings): boolean => players.some((p) => p.art > 0 && held[p.id]?.art !== p.art);

// The messages that came since the page last looked, for the bubbles and the unread count. since is the newest ID the page
// had, or null on its first load, when everything is old news.
export const messagesSince = (chat: LiveMessage[], since: number | null): LiveMessage[] => (since === null ? [] : chat.filter((m) => m.id > since));
export const newestId = (chat: LiveMessage[]): number => chat.reduce((top, m) => Math.max(top, m.id), 0);

export const seated = (players: LivePlayer[]): LivePlayer[] => players.filter((p) => p.colour !== null);
export const watching = (players: LivePlayer[]): LivePlayer[] => players.filter((p) => p.colour === null);
export const seatFree = (players: LivePlayer[]): boolean => seated(players).length < LIVE_SEATS;

// The pad's ink. A point where the pointer is, as the pad's width and height from 0 to 1, becomes whole numbers from 0
// to LIVE_DRAWING_SIZE (docs/milestones/M33-33b-rooms.md, "A drawing is lines"), held 3 in from each edge so the line's
// width stays on the pad (docs/research/mocks/33a/favorites-scribble.html, padPoint).
const EDGE = 3; // docs/research/mocks/33a/favorites-scribble.html, padPoint
const part = (v: number) => Math.round(Math.max(EDGE, Math.min(LIVE_DRAWING_SIZE - EDGE, v * LIVE_DRAWING_SIZE)));
export const padPoint = (x: number, y: number): [number, number] => [part(x), part(y)];

const points = (drawing: Drawing): number => drawing.reduce((sum, stroke) => sum + stroke.length, 0);
export const inkLeft = (drawing: Drawing): boolean => drawing.length < LIVE_DRAWING_MAX_STROKES && points(drawing) < LIVE_DRAWING_MAX_POINTS;

// The drawing with a new stroke begun at a point, or the same drawing when it is at a limit: the pad stops taking ink
// there, as the server would refuse the drawing (docs/milestones/M33-33b-rooms.md, Numbers: 60 strokes, 3,000 points).
export function startStroke(drawing: Drawing, at: [number, number]): Drawing {
  return inkLeft(drawing) ? [...drawing, [at]] : drawing;
}

// The drawing with its last stroke carried on to a point, or the same drawing when the point is too near the stroke's
// last to matter (docs/research/mocks/33a/favorites-scribble.html, pointermove: under 1.5 away) or the points have run out.
const NEAR = 1.5; // docs/research/mocks/33a/favorites-scribble.html, pointermove
export function extendStroke(drawing: Drawing, to: [number, number]): Drawing {
  const stroke = drawing[drawing.length - 1];
  const last = stroke[stroke.length - 1];
  if (Math.hypot(to[0] - last[0], to[1] - last[1]) < NEAR || points(drawing) >= LIVE_DRAWING_MAX_POINTS) return drawing;
  return [...drawing.slice(0, -1), [...stroke, to]];
}
