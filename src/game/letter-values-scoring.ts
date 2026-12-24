// Tilt's points: by how many guesses the win took (docs/milestones/M28-letter-values.md, Numbers). No server imports, so the screen
// can share it.
import { LETTER_VALUES_POINTS } from "@/config/tunables";

export const letterValuesPoints = (guesses: number): number =>
  Math.max(LETTER_VALUES_POINTS.floor, LETTER_VALUES_POINTS.first - LETTER_VALUES_POINTS.step * (guesses - 1));
