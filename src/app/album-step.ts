// How many of the radio's signal lamps a Speed Dial run has lit (docs/milestones/M44-bigger-game-screens.md, 44c; first
// the sticker album's steps, 20o-2, whose name it keeps): one step for each threshold the run's points have reached. Read
// from the points each time and never stored, so it cannot go down within a run, as a run's points do not.
import { ALBUM_STEP_POINTS } from "@/config/tunables";

// Three thresholds, so the steps 0 to 3 (docs/milestones/M20-20o-game-looks.md, Numbers).
export type AlbumStep = 0 | 1 | 2 | 3;

export const albumStep = (points: number) => ALBUM_STEP_POINTS.filter((at) => points >= at).length as AlbumStep;
