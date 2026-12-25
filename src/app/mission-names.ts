// A mission as players read it, on its page and in the pop-up that pays it (docs/milestones/M34-34f-missions.md, The missions). The
// numbers are the rules' own (src/dabloons/missions.ts).
import { MISSIONS } from "@/config/tunables";
import type { MissionId } from "@/dabloons/missions";
import { GAME_NAME } from "./live/name";
import { PLANTED_NAME } from "./live/planted/name";

export const MISSION_NAMES: Record<MissionId, string> = {
  two: "Finish 2 live games",
  days: "Finish live games on 2 days",
  fan: `Finish a game of ${GAME_NAME}`,
  planted: `Finish a game of ${PLANTED_NAME}`,
  each: "Finish one of each live game",
  friend: "Finish a live game with a friend",
  podium: "Come 1st or 2nd in a live game",
  full: `Finish a live game with ${MISSIONS.fullRoom} or more players`,
  win: "Win a live game",
};
