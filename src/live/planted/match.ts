// The Planted match as a pure function (docs/milestones/M36-36b-match.md), as Favorites' is (src/live/favorites/match.ts):
// a state and a move give the next state. No database, clock or network; all chance is drawn from the seed. The rules are
// docs/milestones/M36-planted-live-game.md's. Whoever calls it decides when a step closes (src/live/matches.ts).
import {
  PLANTED_BOARD_MS,
  PLANTED_CUSTOM_VALUE,
  PLANTED_GIVE_MS,
  PLANTED_GRACE_MS,
  PLANTED_PAY,
  PLANTED_ROUNDS,
  PLANTED_VALUES,
} from "@/config/tunables";
import { AppError } from "@/lib/http";
import { STATUS } from "@/lib/status";
import { Chance } from "../favorites/chance";
import { BANK, fill, FILLS, PASSAGES } from "./content";
import {
  beatsOf,
  customProblem,
  giverOf,
  groupsOf,
  problem,
  reviewMs,
  rivalBonus,
  scoreSentence,
  wordsOf,
  type Beat,
  type Mark,
  type Play,
  type Round,
  type Scored,
  type Word,
} from "./rules";
import type { Featured, Move, Phase, Settings } from "./state";

// Goes up when the state's shape changes: a match stored in an older shape can't go on (matches.ts).
export const PLANTED_VERSION = 1;

type Player = { id: number; score: number; kudos: number };
type Given = { which: number } | { word: string };

// One round. Everything keyed by a player is keyed by their ID.
type RoundState = {
  groups: number[][];
  // Each group's clipping, by its place in PASSAGES.
  passages: number[];
  clean: number | null;
  offers: Record<string, Word[]>;
  // The hand-picked round: what each player gave the next one in their group.
  gave: Record<string, Given>;
  // auto: the server wrote it, out of time.
  plays: Record<string, Play & { auto?: true }>;
  // Which clipping is being read or reviewed, and in a review which of its sentences.
  at: number;
  sentence: number;
  // marks[reader][writer], kept for the round; locked: the readers done with the clipping being read.
  marks: Record<string, Record<string, Mark>>;
  locked: number[];
  // Who has each player's kudos.
  kudos: Record<string, number>;
  scored: Record<string, Scored>;
  // What each player has made this round.
  gain: Record<string, number>;
};

export type Match = {
  game: "planted";
  version: number;
  settings: Settings;
  step: number;
  phase: Phase;
  players: Player[];
  round: Round;
  r: RoundState;
  // Who has been clean, so nobody is twice.
  cleans: number[];
  featured: Featured[];
  // The words and clippings not yet used, in the order they will be.
  bank: string[][];
  passages: number[];
  // The clippings this match has shown, so the room's next match starts with the others
  // (docs/milestones/M36-36c-more-clippings.md, 4). A match started before 36c has none.
  used?: number[];
  drawn: number;
};

const refuse = (detail: string) => new AppError("bad_request", STATUS.badRequest, detail);

// shown: the clippings this room's earlier matches have shown. They come round again only when the others run out.
export function startMatch(seed: string, ids: number[], settings: Settings, shown: number[] = []): Match {
  const chance = new Chance(seed, 0);
  const match: Match = {
    game: "planted",
    version: PLANTED_VERSION,
    settings,
    step: 1,
    phase: "write",
    players: ids.map((id) => ({ id, score: 0, kudos: 0 })),
    round: 0,
    r: emptyRound(),
    cleans: [],
    featured: [],
    bank: BANK.map(() => []),
    passages: [],
    used: [],
    drawn: 0,
  };
  match.passages = chance.shuffle(PASSAGES.map((_, i) => i).filter((i) => !shown.includes(i)));
  openRound(match, chance, 0);
  match.drawn = chance.drawn;
  return match;
}

const emptyRound = (): RoundState => ({ groups: [], passages: [], clean: null, offers: {}, gave: {}, plays: {}, at: 0, sentence: 0, marks: {}, locked: [], kudos: {}, scored: {}, gain: {} });

// A new round: everyone is shuffled into groups, each group gets a clipping and each player three words, and from the
// second round on one player who hasn't been is clean. Words and clippings come round again only when all are used.
function openRound(match: Match, chance: Chance, round: Round): void {
  const ids = match.players.map((p) => p.id);
  const r = emptyRound();
  r.groups = groupsOf(chance.shuffle(ids));
  r.passages = r.groups.map(() => {
    if (match.passages.length === 0) match.passages = chance.shuffle(PASSAGES.map((_, i) => i));
    const next = match.passages.shift()!;
    (match.used ??= []).push(next);
    return next;
  });
  if (round > 0) {
    const pool = ids.filter((id) => !match.cleans.includes(id));
    r.clean = pool[chance.below(pool.length)];
    match.cleans.push(r.clean);
  }
  for (const id of ids) {
    r.offers[id] = PLANTED_VALUES.map((v, tier) => {
      if (match.bank[tier].length === 0) match.bank[tier] = chance.shuffle(BANK[tier]);
      return { w: match.bank[tier].shift()!, v };
    });
    r.gain[id] = 0;
  }
  match.round = round;
  match.r = r;
  match.phase = round === 1 ? "give" : "write";
}

export const playerOf = (match: Match, id: number): Player | undefined => match.players.find((p) => p.id === id);
export const groupOf = (match: Match, id: number): number[] => match.r.groups.find((g) => g.includes(id))!;
// The group whose clipping is being read or reviewed, and its readers: everyone else.
export const groupNow = (match: Match): number[] => match.r.groups[match.r.at];
export const readersNow = (match: Match): number[] => match.players.map((p) => p.id).filter((id) => !groupNow(match).includes(id));
// How many words a reader may tap in a sentence, and how many of the offered words a writer must use.
export const tapsOf = (match: Match): number => (match.round === 2 ? 2 : 1);
export const needOf = (match: Match, id: number): number => (match.r.clean === id || match.round === 1 ? 0 : tapsOf(match));

// The word a player was handed in the hand-picked round, once it is given.
export function givenTo(match: Match, id: number): Word | null {
  const given = match.r.gave[giverOf(groupOf(match, id), id)];
  if (!given) return null;
  return "word" in given ? { w: given.word, v: PLANTED_CUSTOM_VALUE, typed: true } : match.r.offers[id][given.which];
}

// The code words of a player's sentence: none for the clean player, the one handed over, or those they chose.
function codesOf(match: Match, id: number, chosen: number[]): Word[] {
  if (match.r.clean === id) return [];
  if (match.round === 1) return [givenTo(match, id)!];
  return chosen.map((i) => match.r.offers[id][i]);
}

// Whom a player may give kudos now: the others whose sentences have been shown this round. Only while a clipping is being
// read (docs/milestones/M36-planted-live-game.md, "The match", 6): a review shows what was planted, and kudos given after
// it would follow the answer.
export function canKudos(match: Match, id: number): number[] {
  if (match.phase !== "guess") return [];
  return match.r.groups.slice(0, match.r.at + 1).flat().filter((p) => p !== id);
}

// Whether a player has nothing left to do in this step. A review and the scores between rounds run their time.
export function isIn(match: Match, id: number): boolean {
  const { r } = match;
  if (match.phase === "give") return id in r.gave;
  if (match.phase === "write") return id in r.plays;
  if (match.phase === "guess") return groupNow(match).includes(id) || r.locked.includes(id);
  return match.phase === "end";
}

// The beats of the sentence under review.
export function beatsNow(match: Match): Beat[] {
  const writer = groupNow(match)[match.r.sentence];
  return beatsOf(match.r.plays[writer], match.r.scored[writer], marksOn(match, writer));
}
// What each reader did with a writer's sentence.
export const marksOn = (match: Match, writer: number): Record<string, Mark> =>
  Object.fromEntries(Object.entries(match.r.marks).flatMap(([reader, marks]) => (marks[writer] ? [[reader, marks[writer]]] : [])));

// How long this step runs before the server closes it, or null for the end. The clock a player sees ends the grace sooner.
export function stepMs(match: Match): { ms: number; grace: number } | null {
  switch (match.phase) {
    case "give":
      return { ms: PLANTED_GIVE_MS, grace: PLANTED_GRACE_MS };
    case "write":
      return { ms: match.settings.write * 1000, grace: PLANTED_GRACE_MS };
    case "guess":
      return { ms: match.settings.guess * 1000 * groupNow(match).length, grace: PLANTED_GRACE_MS };
    case "review":
      return { ms: reviewMs(beatsNow(match)), grace: 0 };
    case "board":
      return { ms: PLANTED_BOARD_MS, grace: 0 };
    case "end":
      return null;
  }
}

const isIndex = (v: unknown, below: number): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) < below;
const distinct = (list: unknown[]) => new Set(list).size === list.length;

// A reader's marks on the clipping being read, checked: only its sentences, a tap on words that are there.
function readMarks(match: Match, marks: Record<string, Mark>): Record<string, Mark> {
  const group = groupNow(match);
  const out: Record<string, Mark> = {};
  for (const [writer, mark] of Object.entries(marks)) {
    // The key as the server writes a player's id, so one sentence has one mark and nothing else is stored.
    if (!group.some((id) => String(id) === writer)) throw refuse("a sentence not in this clipping");
    if (mark.type === "tap") {
      const count = wordsOf(match.r.plays[writer].text).length;
      if (mark.taps.length < 1 || mark.taps.length > tapsOf(match) || !distinct(mark.taps) || !mark.taps.every((i) => isIndex(i, count))) throw refuse("not a tap on this sentence");
      out[writer] = { type: "tap", taps: [...mark.taps].sort((a, b) => a - b) };
    } else if (mark.type === "clean" && match.round === 0) throw refuse("nobody is clean in the first round");
    else out[writer] = { type: mark.type };
  }
  return out;
}

// A player's move, or null when it changes nothing: a second one where one is allowed, or one that isn't theirs to make
// now. One no page would send (a word not offered, a sentence without its word) is refused.
export function move(old: Match, id: number, made: Move): Match | null {
  if (!playerOf(old, id)) return null;
  const match = structuredClone(old);
  const { r } = match;
  switch (made.do) {
    case "kudos":
      if (match.phase !== "guess") return null;
      if (made.to === null) delete r.kudos[id];
      else if (canKudos(match, id).includes(made.to)) r.kudos[id] = made.to;
      else throw refuse("no sentence of theirs to give kudos to");
      return match;
    case "give":
      if (match.phase !== "give" || id in r.gave) return null;
      if ("word" in made) {
        const wrong = customProblem(made.word);
        if (wrong) throw refuse(wrong);
        r.gave[id] = { word: made.word.toLowerCase() };
      } else if (isIndex(made.which, PLANTED_VALUES.length)) r.gave[id] = { which: made.which };
      else throw refuse("not one of the three words");
      return match;
    case "write": {
      if (match.phase !== "write" || id in r.plays) return null;
      if (made.words.length !== needOf(match, id) || !distinct(made.words) || !made.words.every((i) => isIndex(i, PLANTED_VALUES.length))) throw refuse("not the words to choose");
      const codes = codesOf(match, id, made.words);
      const text = made.text.trim();
      const wrong = problem(text, codes.map((c) => c.w), match.round);
      if (wrong) throw refuse(wrong);
      r.plays[id] = { text, clean: r.clean === id, codes };
      return match;
    }
    case "guess":
      if (match.phase !== "guess" || isIn(match, id)) return null;
      // This clipping's marks are replaced whole, so a mark taken back is gone; other clippings' are kept.
      r.marks[id] = { ...Object.fromEntries(Object.entries(r.marks[id] ?? {}).filter(([writer]) => !groupNow(match).includes(Number(writer)))), ...readMarks(match, made.marks) };
      if (made.lock) r.locked.push(id);
      return match;
  }
}

// Closes the step: plays for whoever isn't in, does what the step decides, and opens the next one.
export function close(seed: string, old: Match): Match {
  const match = structuredClone(old);
  const chance = new Chance(seed, match.drawn);
  CLOSES[match.phase](match, chance);
  match.step++;
  match.drawn = chance.drawn;
  return match;
}

const add = (match: Match, id: number | string, points: number) => {
  playerOf(match, Number(id))!.score += points;
  match.r.gain[id] += points;
};

// A sentence's review begins: its points are in the scores from now, and with a clipping's last sentence the rival bonus.
function toSentence(match: Match, n: number): void {
  const { r } = match;
  const group = groupNow(match);
  const writer = group[n];
  const scored = r.scored[writer];
  r.sentence = n;
  add(match, writer, scored.got);
  for (const [reader, { reader: points }] of Object.entries(scored.from)) add(match, reader, points);
  if (n === group.length - 1) for (const [id, bonus] of Object.entries(rivalBonus(group, r.scored))) add(match, id, bonus);
  const { text, codes, clean } = r.plays[writer];
  if (!scored.thrown && !r.plays[writer].auto) match.featured.push({ writer, round: match.round, text, codes, clean, fooled: scored.fooled, readers: scored.readers });
}

const CLOSES: Record<Phase, (match: Match, chance: Chance) => void> = {
  // Whoever gave nothing gives one of the three by chance.
  give(match, chance) {
    for (const { id } of match.players) match.r.gave[id] ??= { which: chance.below(PLANTED_VALUES.length) };
    match.phase = "write";
  },
  // Whoever wrote nothing gets a sentence that names their words: the cheapest of those they could choose.
  write(match, chance) {
    const { r } = match;
    for (const { id } of match.players) {
      if (id in r.plays) continue;
      const codes = codesOf(match, id, Array.from({ length: needOf(match, id) }, (_, i) => i));
      r.plays[id] = { text: fill(codes.map((c) => c.w), chance.below(FILLS.length)), clean: r.clean === id, codes, auto: true };
    }
    r.at = 0;
    r.locked = [];
    match.phase = "guess";
  },
  // A reader who marked nothing on a sentence counts as fooled.
  guess(match) {
    const { r } = match;
    const readers = readersNow(match);
    for (const writer of groupNow(match)) {
      const scored = scoreSentence(r.plays[writer], readers, marksOn(match, writer));
      // A sentence the server wrote pays its late writer nothing, and wins no rival bonus (docs/milestones/M36-36b-match.md,
      // "How it runs", 4); its readers still score for catching it.
      if (r.plays[writer].auto) {
        scored.got = 0;
        scored.fooled = 0;
        for (const from of Object.values(scored.from)) from.writer = 0;
      }
      r.scored[writer] = scored;
    }
    match.phase = "review";
    toSentence(match, 0);
  },
  // The next sentence, the next clipping, or the round is over: its kudos are counted, and after the last round paid.
  review(match) {
    const { r } = match;
    if (r.sentence + 1 < groupNow(match).length) return toSentence(match, r.sentence + 1);
    if (r.at + 1 < r.groups.length) {
      r.at++;
      r.locked = [];
      match.phase = "guess";
      return;
    }
    for (const to of Object.values(r.kudos)) playerOf(match, to)!.kudos++;
    if (match.round + 1 < PLANTED_ROUNDS) {
      match.phase = "board";
      return;
    }
    for (const p of match.players) p.score += p.kudos * PLANTED_PAY.kudos;
    match.phase = "end";
  },
  board(match, chance) {
    openRound(match, chance, (match.round + 1) as Round);
  },
  end() {
    throw new Error("the end has no next step");
  },
};
