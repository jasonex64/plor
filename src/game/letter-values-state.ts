// What a run of Tilt looks like to its player (docs/milestones/M28-letter-values.md, "A run"). No server imports, as the screen is
// client code.
export type LetterValuesRun = {
  date: string;
  status: "not_started" | "in_progress" | "won" | "lost";
  // The most a letter can be worth that day.
  top: number;
  // The day's word, its total and the given letters' values: null until the run starts.
  clue: string | null;
  target: number | null;
  given: Record<string, number> | null;
  // Every counted guess, first to last. revealed: the letter a miss after the free ones gave away, null when none.
  guesses: { word: string; total: number; revealed: { letter: string; value: number } | null }[];
  // What the win earned, or what winning on the next guess would; 0 once the run is lost or its day is over.
  points: number;
  // Every letter's value: null until the run is over.
  values: Record<string, number> | null;
};

// How a guess went. Only "counted" can cost points: the rest say why it didn't count.
export type GuessOutcome = "counted" | "empty" | "over" | "repeat" | "clue" | "anagram" | "locked" | "not_a_word";
