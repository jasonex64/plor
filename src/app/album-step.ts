// How far Offbeat's album page is dressed up (20o-2): one step for each threshold the run's points have reached. Read
// from the points each time and never stored, so it cannot go down within a run, as a run's points do not.
import { ALBUM_STEP_POINTS } from "@/config/tunables";

// Three thresholds, so the steps 0 to 3 (docs/milestones/M20-20o-game-looks.md, Numbers).
export type AlbumStep = 0 | 1 | 2 | 3;

export const albumStep = (points: number) => ALBUM_STEP_POINTS.filter((at) => points >= at).length as AlbumStep;
