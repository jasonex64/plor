// A mission as players read it, on its page and in the pop-up that pays it (docs/milestones/M34-34f-missions.md, The missions). The
// numbers are the rules' own (src/dabloons/missions.ts).
import { MISSIONS } from "@/config/tunables";
import type { MissionId } from "@/dabloons/missions";
import { GAME_NAME } from "./live/name";
import { PLANTED_NAME } from "./live/planted/name";

export const MISSION_NAMES: Record<MissionId, string> = {
  two: "Finish 2 games",
  days: "Finish on 2 days",
  fan: `Finish ${GAME_NAME}`,
  planted: `Finish ${PLANTED_NAME}`,
  each: "Finish both games",
  friend: "Finish with a friend",
  podium: "Finish in the top 2",
  full: `Finish with ${MISSIONS.fullRoom}+ players`,
  win: "Win a game",
};
