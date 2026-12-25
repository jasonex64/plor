// The live games a room can be for (docs/milestones/M36-36b-match.md, "One room, one game"): Biggest Fan, built as
// favorites (docs/milestones/M33-33c-match.md), and Planted. A match's state says which it is (Biggest Fan's, the first,
// says nothing), and this file is the one place that asks: src/live/matches.ts runs every match through it.
import { LIVE_MIN_PLAYERS, PLANTED_MIN_PLAYERS } from "@/config/tunables";
import * as favorites from "./favorites/match";
import { DEFAULT_SETTINGS as FAVORITES_DEFAULTS, SETTINGS as FAVORITES_SETTINGS, type Move as FavoritesMove, type Settings as FavoritesSettings } from "./favorites/state";
import { viewFor as favoritesView, type StateView as FavoritesStateView } from "./favorites/view";
import type { Clippings } from "./planted/clippings";
import * as planted from "./planted/match";
import { DEFAULT_SETTINGS as PLANTED_DEFAULTS, SETTINGS as PLANTED_SETTINGS, type Move as PlantedMove, type Settings as PlantedSettings } from "./planted/state";
import { viewFor as plantedView, type StateView as PlantedStateView } from "./planted/view";

export const GAMES = ["favorites", "planted"] as const;
export type Game = (typeof GAMES)[number];
export type AnyMatch = favorites.Match | planted.Match;
export type AnyMove = FavoritesMove | PlantedMove;
export type AnySettings = FavoritesSettings | PlantedSettings;
// What the state alone tells a seat: the names, who is here and the clock are the room's.
export type AnyStateView = FavoritesStateView | PlantedStateView;

export const MIN_PLAYERS: Record<Game, number> = { favorites: LIVE_MIN_PLAYERS, planted: PLANTED_MIN_PLAYERS };
export const DEFAULTS: Record<Game, AnySettings> = { favorites: FAVORITES_DEFAULTS, planted: PLANTED_DEFAULTS };
// Each game's settings and their choices, for the door (src/live/read.ts).
export const CHOICES: Record<Game, Record<string, readonly unknown[]>> = { favorites: FAVORITES_SETTINGS, planted: PLANTED_SETTINGS };

const isPlanted = (match: AnyMatch): match is planted.Match => "game" in match;
export const gameOf = (match: AnyMatch): Game => (isPlanted(match) ? "planted" : "favorites");

// Whether the state is in the shape this version of Plor plays.
export const isCurrent = (match: AnyMatch): boolean => match.version === (isPlanted(match) ? planted.PLANTED_VERSION : favorites.MATCH_VERSION);
export const plays = (match: AnyMatch, id: number): boolean => (isPlanted(match) ? planted.playerOf(match, id) : favorites.playerOf(match, id)) !== undefined;
export const isIn = (match: AnyMatch, id: number): boolean => (isPlanted(match) ? planted.isIn(match, id) : favorites.isIn(match, id));
export const stepMs = (match: AnyMatch): { ms: number; grace: number } | null => (isPlanted(match) ? planted.stepMs(match) : favorites.stepMs(match));
// made: read at the door as a move of the room's game (src/live/read.ts, readMove), and a room keeps its game.
export const move = (match: AnyMatch, id: number, made: AnyMove): AnyMatch | null =>
  isPlanted(match) ? planted.move(match, id, made as PlantedMove) : favorites.move(match, id, made as FavoritesMove);
export const close = (seed: string, match: AnyMatch): AnyMatch => (isPlanted(match) ? planted.close(seed, match) : favorites.close(seed, match));
// The clippings a match's page may need now, by ID: none in Biggest Fan.
export const clippingsIn = (match: AnyMatch): number[] => (isPlanted(match) ? match.r.passages : []);
export const viewFor = (match: AnyMatch, viewer: number, clippings: Clippings): AnyStateView =>
  isPlanted(match) ? plantedView(match, viewer, clippings) : favoritesView(match, viewer);
// What players wrote as categories and which offers they picked, while Biggest Fan's picks are about to close; null in any
// other step. A pick the server makes for someone out of time isn't one.
export const suggestionsAt = (match: AnyMatch): { written: string[]; picked: string[] } | null =>
  isPlanted(match) || match.phase !== "pick"
    ? null
    : {
        written: match.players.flatMap((p) => p.written),
        picked: match.players.flatMap((p) => favorites.movesOf(match, p.id).flatMap((m) => (m.do === "pick" ? [p.offers[m.n][m.which].text] : []))),
      };
