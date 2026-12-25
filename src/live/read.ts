// What a room's browser sends, checked at the door (docs/milestones/M33-33b-rooms.md): a code, a name, a message, a
// drawing. The database's checks hold the same lengths (supabase/migrations/20261225020000_live_rooms.sql).
import {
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

// One line: runs of spaces and line breaks become one space.
export function readChat(input: unknown): string {
  const text = typeof input === "string" && !input.includes("\0") ? input.normalize("NFC").replace(/\s+/g, " ").trim() : "";
  // Characters as the database counts them, not UTF-16 units.
  if (text === "" || [...text].length > LIVE_CHAT_MAX_LENGTH) throw new AppError("chat_invalid", STATUS.badRequest);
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
