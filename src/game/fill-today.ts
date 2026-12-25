// A day nobody approved fills itself (docs/milestones/M40-draft-days-on-the-site.md; human, 2026-12-25: "Build it, and auto-fill missed
// days"): the first player to open a game that has no puzzle today gets one drawn and published, so no clock or schedule runs it.
// The database publishes it, only for today and only for a game that has none (private.fill_puzzle), whoever asks first.
import { randomInt, randomUUID } from "node:crypto";
import { promptsOf, readLists } from "@/admin/lists";
import { readStats, usedSets } from "@/admin/substrings";
import { approvedDays, buildChecked, pickLists } from "@/content/clock-day";
import { drawLetterValuesDay } from "@/content/letter-values";
import type { ListEdit } from "@/content/list-edits";
import { drawSubstringDay } from "@/content/substring-draw";
import { setsNear } from "@/content/substrings";
import type { Db } from "@/lib/db";
import { log } from "@/lib/log";
import { GAME_ID, LETTER_VALUES, SUBSTRINGS_ID, type GameRecord } from "@/platform/game";

// Offbeat's rare examples are drawn from the date and a re-roll count, so a filled day takes a random count: with the repo public, a day
// drawn from its date alone could be worked out before it is played. The range is the widest
// randomInt takes (https://nodejs.org/api/crypto.html#cryptorandomintmin-max-callback).
const REROLLS = 2 ** 48 - 1;

// Each game's day, drawn as the Puzzles page draws one: the day; null when another request has filled it meanwhile; or why none can be.
type Drawn = { day: object } | { none: string } | null;
const DRAW: Record<GameRecord["id"], (db: Db, today: string) => Promise<Drawn>> = {
  [GAME_ID]: async (db, today) => {
    const { rows } = await db.query<{ sources: { edits: ListEdit[]; loaded: string[] } | null }>("select private.fill_lists() as sources");
    const { sources } = rows[0];
    if (!sources) return null;
    const lists = readLists().filter((l) => sources.loaded.includes(l.category));
    const picks = pickLists(today, lists.map((l) => l.category), await approvedDays(db), [], randomUUID()).map((l) => ({ category: l.category, reroll: randomInt(REROLLS) }));
    const checked = buildChecked(today, picks, { lists, edits: sources.edits, prompts: promptsOf() });
    return "problems" in checked ? { none: checked.problems.join("; ") } : { day: checked.built.day };
  },
  [SUBSTRINGS_ID]: async (db, today) => {
    const day = drawSubstringDay(randomUUID(), today, await readStats(db), setsNear(today, await usedSets(db)));
    return day ? { day } : { none: "a round has no letters left" };
  },
  [LETTER_VALUES.id]: async (db, today) => {
    const { rows } = await db.query<{ words: string[] | null }>("select private.fill_words() as words");
    if (!rows[0].words) return null;
    const drawn = drawLetterValuesDay(randomUUID(), today, rows[0].words);
    return drawn ? { day: drawn.day } : { none: "the dictionary has too few everyday words" };
  },
};

async function fill(db: Db, gameId: GameRecord["id"]): Promise<void> {
  const { rows } = await db.query<{ today: string }>("select private.today()::text as today");
  const { today } = rows[0];
  const drawn = await DRAW[gameId](db, today);
  if (drawn === null) return;
  if ("none" in drawn) return log.error("no puzzle today, and none can be drawn", { game: gameId, date: today, why: drawn.none });
  const filled = (await db.query<{ filled: boolean }>("select private.fill_puzzle($1) as filled", [drawn.day])).rows[0].filled;
  if (filled) log.warn("no puzzle was approved for today, so one was filled in", { game: gameId, date: today });
}

// The players who arrive together at a missed day wait for one draw, not one each.
const filling = new Map<string, Promise<void>>();

// What `read` finds for today, filling the game's day in first when it finds none. null when there is still none.
export async function orFilled<T>(db: Db, gameId: GameRecord["id"], read: () => Promise<T | null>): Promise<T | null> {
  const found = await read();
  if (found !== null) return found;
  let running = filling.get(gameId);
  if (!running) {
    running = fill(db, gameId).finally(() => filling.delete(gameId));
    filling.set(gameId, running);
  }
  await running;
  return read();
}
