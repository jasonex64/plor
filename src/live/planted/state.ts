// What Planted's page and its routes say to each other (docs/milestones/M36-36b-match.md): the host's settings, a move,
// and the match as one seat may see it. No server imports, so both sides use it.
import { PLANTED_DEFAULT_SECONDS, PLANTED_GUESS_SECONDS, PLANTED_WRITE_SECONDS } from "@/config/tunables";
import type { Beat, Mark, Result, Round, Word } from "./rules";

// What the host may choose in the lobby: the seconds to write, and to guess per sentence of a clipping (the human,
// 2026-12-25: "The actual amount of time can be and should be adjustable in the lobby"). A match keeps its own.
export const SETTINGS = { write: PLANTED_WRITE_SECONDS, guess: PLANTED_GUESS_SECONDS } as const;
export type Settings = { [K in keyof typeof SETTINGS]: (typeof SETTINGS)[K][number] };
export const DEFAULT_SETTINGS: Settings = PLANTED_DEFAULT_SECONDS;

// What a player does in a step.
// give: the hand-picked round, which of the next player's three words they get, or a word typed for them.
// write: which of the offered words are used (none when given one, or clean) and the sentence.
// guess: a reader's marks on the clipping's sentences by writer; lock ends their turn. Sent unlocked too, so a nonsense
//   call shows to everyone as it is made.
// kudos: this round's kudos, to a player whose sentence has been shown, or null to take it back.
export type Move =
  | { do: "give"; which: number }
  | { do: "give"; word: string }
  | { do: "write"; words: number[]; text: string }
  | { do: "guess"; marks: Record<string, Mark>; lock: boolean }
  | { do: "kudos"; to: number | null };

// give: round 2 only. Each clipping is a guess and then a review a sentence. board: the scores between rounds.
export type Phase = "give" | "write" | "guess" | "review" | "board" | "end";

// A clipping as it is read: its story in parts, each plain text or one player's gap. text: the sentence pasted in, or null
// while it is being written (only your own gap is marked as yours).
export type Part = { text: string } | { writer: number; text: string | null };
export type Clipping = { head: string; parts: Part[] };

export type PlantedPlayer = {
  id: number;
  name: string;
  colour: number | null;
  // Not in the room now: left, removed, or not heard from. The server plays for them.
  away: boolean;
  score: number;
  // Done with this step.
  in: boolean;
};

export type Featured = { writer: number; round: Round; text: string; codes: Word[]; clean: boolean; fooled: number; readers: number };

export type PlantedView = {
  game: "planted";
  // Which step this is: a move names it.
  step: number;
  phase: Phase;
  settings: Settings;
  // Milliseconds left on the clock a player sees, or null at the end, which has none.
  left: number | null;
  players: PlantedPlayer[];
  round: Round;
  // Which clipping of the round is being read or reviewed, and how many there are.
  clipping: number;
  clippings: number;
  // Guessing: the clipping, who reads it, who has locked in, and who is calling nonsense on each writer's sentence.
  guess: { clipping: Clipping; readers: number[]; calling: Record<string, number[]>; canClean: boolean; taps: number } | null;
  // A sentence's review: all of it is told at once, and the page plays the beats.
  review: {
    clipping: Clipping;
    writer: number;
    text: string;
    codes: Word[];
    clean: boolean;
    thrown: boolean;
    marks: Record<string, Mark>;
    from: Record<string, { result: Result; writer: number; reader: number }>;
    got: number;
    beats: Beat[];
    // Which sentence of the clipping this is, and of how many.
    sentence: number;
    sentences: number;
    // The group's rival bonus, with the clipping's last sentence.
    rival: Record<string, number> | null;
  } | null;
  // The scores between rounds: what each player made this round.
  board: Record<string, number> | null;
  // A player's own side; null for someone watching.
  mine: {
    // Whose word they choose in the hand-picked round, the three it is chosen from, and whether they have.
    give: { to: number; offer: Word[]; gave: boolean } | null;
    write: {
      clipping: Clipping;
      clean: boolean;
      // The words to choose from, and how many must be used; or the one a rival gave, and who.
      offer: Word[];
      need: number;
      giver: number | null;
      maxChars: number;
      // The sentence, once it is in.
      written: string | null;
    } | null;
    // Their marks on the clipping being read, whether they are locked in, and who has their kudos this round.
    marks: Record<string, Mark>;
    locked: boolean;
    kudos: number | null;
    // Whom they may give kudos now: the players, not themselves, whose sentences have been shown this round.
    canKudos: number[];
  } | null;
  // The end: the scores with the kudos in, each player's kudos, the best writers, and the sentences that fooled the most.
  end: { kudos: Record<string, number>; best: number[]; featured: Featured[] } | null;
};
