// What the live routes and the room's page say to each other (docs/milestones/M33-33b-rooms.md). No server imports, so
// both sides use it.
import type { MatchView, Settings } from "./favorites/state";

// A drawing: strokes, each a list of [x, y] points, whole numbers from 0 to LIVE_DRAWING_SIZE.
export type Drawing = [number, number][][];

export type LivePlayer = {
  id: number;
  name: string;
  // A signed-in player's Plor username, shown under the name.
  username: string | null;
  // Which of the eight crayons, 0 to 7, or null for someone watching.
  colour: number | null;
  // Goes up by one with each new drawing, 0 for none: the page fetches the drawings when it sees one it doesn't have.
  art: number;
  // Not heard from for LIVE_GONE_SECONDS.
  away: boolean;
};

// A message keeps its sender's name after they leave.
export type LiveMessage = { id: number; playerId: number; name: string; colour: number | null; text: string };

// players: seats first, in the order they came, then the watchers. Nobody who left or was removed is in it.
export type LiveRoom = {
  code: string;
  me: number;
  hostId: number | null;
  // What the host has chosen for the next match.
  settings: Settings;
  players: LivePlayer[];
  chat: LiveMessage[];
  // Where the page listens for "something changed": the project's address and public key, and the room's own topic.
  listen: { url: string; publishableKey: string; topic: string };
  // The match being played, or null in the lobby (docs/milestones/M33-33c-match.md).
  match: MatchView | null;
};

// The drawings in a room by player ID, each with the `art` it is.
export type LiveDrawings = Record<string, { art: number; drawing: Drawing }>;
