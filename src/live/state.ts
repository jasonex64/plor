// What the live routes and the room's page say to each other (docs/milestones/M33-33b-rooms.md). No server imports, so
// both sides use it.
import type { MatchView, Settings } from "./favorites/state";
import type { PlantedView, Settings as PlantedSettings } from "./planted/state";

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

// A match of either game as a seat may see it; Planted's says so (`game`), Biggest Fan's, the first, says nothing.
export type LiveMatch = MatchView | PlantedView;

// The game a room was made for (docs/milestones/M36-36b-match.md, "One room, one game"), what its host has chosen for the
// next match, and the match being played, or null in the lobby (docs/milestones/M33-33c-match.md).
type Playing = { game: "favorites"; settings: Settings; match: MatchView | null } | { game: "planted"; settings: PlantedSettings; match: PlantedView | null };

// players: seats first, in the order they came, then the watchers. Nobody who left or was removed is in it.
export type LiveRoom = Playing & {
  code: string;
  me: number;
  hostId: number | null;
  players: LivePlayer[];
  chat: LiveMessage[];
  // Where the page listens for "something changed": the project's address and public key, and the room's own topic.
  listen: { url: string; publishableKey: string; topic: string };
};

// The drawings in a room by player ID, each with the `art` it is.
export type LiveDrawings = Record<string, { art: number; drawing: Drawing }>;
