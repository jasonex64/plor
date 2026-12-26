// Listed words (docs/milestones/M13-13b-learning-from-misses.md): the held-word check for names, categories and what players type.
// Relative-imported, as scripts/dictionary.ts uses it too.
import { normalize } from "../content/puzzle.ts";
import { LDNOOBW_EN } from "./ldnoobw-en.ts";
import { PLOR_LISTED } from "./plor-listed.ts";

const words = (list: readonly string[]) => list.map(normalize).filter((w) => w !== "");
const LISTED = [...words(LDNOOBW_EN), ...words(PLOR_LISTED)];

// Whether a normalized text holds a word or phrase on either list as whole words, so "big butt" is held but "button"
// isn't (human, 2026-10-24: "Hold listed words (Recommended)"; Plor's list, 13e-9b).
export const isListed = (text: string): boolean => LISTED.some((w) => ` ${text} `.includes(` ${w} `));

// The same answer for one word, for a whole dictionary: `isListed` walks both lists per call, which took minutes over
// game 2's words (M16 16a). A listed phrase counts joined up too, as `normalize` joins a hyphen: a list that spells it
// with one reaches here as one word (16a review).
const LISTED_WORDS = new Set(LISTED.flatMap((w) => [w, w.replaceAll(" ", "")]));
export const isListedWord = (word: string): boolean => LISTED_WORDS.has(word);
