// What a room's browser sends, checked at the door (docs/milestones/M33-33b-rooms.md): a code, a name, a message, a
// drawing. The database's checks hold the same lengths (supabase/migrations/20261225020000_live_rooms.sql).
import {
  FAVORITES_LISTS,
  FAVORITES_TEXT_MAX_LENGTH,
  LIVE_CHAT_MAX_LENGTH,
  LIVE_CODE_LENGTH,
  LIVE_CODE_LETTERS,
  LIVE_DRAWING_MAX_POINTS,
  LIVE_DRAWING_MAX_STROKES,
  LIVE_DRAWING_SIZE,
  LIVE_NAME_MAX_LENGTH,
} from "@/config/tunables";
import { normalize } from "@/content/puzzle";
import { isListed } from "@/game/misses";
import { AppError } from "@/lib/http";
import { STATUS } from "@/lib/status";
import { HATED } from "./favorites/rules";
import { SETTINGS, type Move, type Settings } from "./favorites/state";
import type { Drawing } from "./state";

const CODE = new RegExp(`^[${LIVE_CODE_LETTERS}]{${LIVE_CODE_LENGTH}}$`);
const NAME = new RegExp(`^[A-Za-z0-9]{1,${LIVE_NAME_MAX_LENGTH}}$`);

// Anything that isn't a code is a room that doesn't exist.
export function readCode(input: unknown): string {
  if (typeof input !== "string" || !CODE.test(input)) throw new AppError("room_not_found", STATUS.notFound);
  return input;
}

export function readName(input: unknown): string {
  if (typeof input !== "string" || !NAME.test(input)) throw new AppError("name_invalid", STATUS.badRequest);
  if (isListed(normalize(input))) throw new AppError("name_not_allowed", STATUS.badRequest);
  return input;
}

// One line: runs of spaces and line breaks become one space. Null for anything but text
// the database can hold: no NUL, no half of an emoji.
const oneLine = (input: unknown): string | null =>
  typeof input === "string" && !input.includes("\0") && input.isWellFormed() ? input.normalize("NFC").replace(/\s+/g, " ").trim() : null;
// Characters as the database counts them, not UTF-16 units.
const longerThan = (text: string, max: number) => [...text].length > max;

export function readChat(input: unknown): string {
  const text = oneLine(input);
  if (!text || longerThan(text, LIVE_CHAT_MAX_LENGTH)) throw new AppError("chat_invalid", STATUS.badRequest);
  return text;
}

const isPlace = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= LIVE_DRAWING_SIZE;
const isPoint = (v: unknown): v is [number, number] => Array.isArray(v) && v.length === 2 && isPlace(v[0]) && isPlace(v[1]);

// "A drawing is lines, never a file". An empty one clears the picture.
export function readDrawing(input: unknown): Drawing {
  const strokes = Array.isArray(input) && input.length <= LIVE_DRAWING_MAX_STROKES ? input : null;
  const valid = strokes?.every((s) => Array.isArray(s) && s.length > 0 && s.length <= LIVE_DRAWING_MAX_POINTS && s.every(isPoint));
  if (!strokes || !valid || strokes.reduce((sum, s) => sum + s.length, 0) > LIVE_DRAWING_MAX_POINTS) {
    throw new AppError("drawing_invalid", STATUS.badRequest);
  }
  return strokes as Drawing;
}

const bad = (detail: string) => new AppError("bad_request", STATUS.badRequest, detail);
const isWhich = (v: unknown): v is 0 | 1 => v === 0 || v === 1;

// n texts, each blank or FAVORITES_TEXT_MAX_LENGTH at most: a page whose clock ends sends what is typed so far.
function readTexts(input: unknown, n: number): string[] {
  if (!Array.isArray(input) || input.length !== n) throw bad("not the number of texts");
  return input.map((item) => {
    const text = oneLine(item);
    if (text === null || longerThan(text, FAVORITES_TEXT_MAX_LENGTH)) throw new AppError("match_text_invalid", STATUS.badRequest);
    return text;
  });
}

// A move in a match (docs/milestones/M33-33c-match.md): its shape here, whether it may be made now in favorites/match.ts.
// Categories pass the bad-word list; answers don't, like chat.
export function readMove(input: unknown): Move {
  const { do: does, ...rest } = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const cards = () => {
    if (!Array.isArray(rest.cards) || !rest.cards.every((c) => typeof c === "string")) throw bad("cards is not a list of IDs");
    return rest.cards as string[];
  };
  const which = () => {
    if (!isWhich(rest.which)) throw bad("which is not 0 or 1");
    return rest.which;
  };
  switch (does) {
    case "write": {
      const categories = readTexts(rest.categories, FAVORITES_LISTS);
      if (categories.some((c) => isListed(normalize(c)))) throw new AppError("category_not_allowed", STATUS.badRequest);
      return { do: does, categories };
    }
    case "pick":
      if (!Number.isInteger(rest.n) || (rest.n as number) < 0 || (rest.n as number) >= FAVORITES_LISTS) throw bad("n is not a pick");
      return { do: does, n: rest.n as number, which: which() };
    case "answer":
      if (!Array.isArray(rest.lists) || rest.lists.length !== FAVORITES_LISTS) throw bad("not the number of lists");
      return { do: does, lists: rest.lists.map((list) => readTexts(list, HATED)) };
    case "play":
      return { do: does, cards: cards(), double: rest.double === true };
    case "objective":
      return { do: does, which: which() };
    case "swap":
    case "stack":
      return { do: does, cards: cards() };
    case "next":
      return { do: does };
    default:
      throw bad("not a move");
  }
}

// The step a move was made for.
export function readStep(input: unknown): number {
  if (!Number.isSafeInteger(input)) throw bad("step is not a number");
  return input as number;
}

// The host's settings, all of them, each one of its choices.
export function readSettings(input: unknown): Settings {
  const given = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  return Object.fromEntries(
    Object.entries(SETTINGS).map(([name, choices]) => {
      const choice = (choices as readonly unknown[]).find((c) => c === given[name]);
      if (choice === undefined) throw bad(`${name} is not one of its choices`);
      return [name, choice];
    }),
  ) as Settings;
}
