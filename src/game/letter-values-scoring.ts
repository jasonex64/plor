// Tilt's points: by how many misses came before the win (docs/milestones/M28-letter-values.md, Numbers). No server imports, so the
// screen can share it.
import { LETTER_VALUES_GUESSES, LETTER_VALUES_POINTS } from "@/config/tunables";

const { first, freeMisses, step, floor } = LETTER_VALUES_POINTS;

// guesses: how many the win took, itself included.
export const letterValuesPoints = (guesses: number): number => Math.max(floor, first - step * Math.max(0, guesses - 1 - freeMisses));

export const freeMissesLeft = (misses: number): number => Math.max(0, freeMisses - misses);

export const guessesLeft = (guesses: number): number => Math.max(0, LETTER_VALUES_GUESSES - guesses);
