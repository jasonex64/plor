// Letter sets for Fragments' days to be drawn from (private.substring_set), as no dictionary is loaded on CI: enough for every round, a
// set's round told by its first letter. Shared by the database tests and the e2e tests.
import { SUBSTRING_EVERYDAY_FLOOR, SUBSTRING_ROUNDS } from "../config/tunables.ts";
import type { SetStats } from "../content/substring-draw.ts";

const LETTERS = "bcdfghjklmnpqrstvwxyz";

// A round's sets, which share no letters with another round's in a way that puts one inside another.
export const poolOf = (round: number): string[] =>
  [...LETTERS].flatMap((second) => (SUBSTRING_ROUNDS[round].letters === 2 ? [LETTERS[round] + second] : ["z", "x"].map((third) => LETTERS[round] + second + third)));

export function madeStats(): SetStats {
  return new Map(SUBSTRING_ROUNDS.flatMap((r, i) => poolOf(i).map((set) => [set, { words: r.atLeast, everyday: SUBSTRING_EVERYDAY_FLOOR }] as const)));
}

type Queries = { query: (sql: string, params?: unknown[]) => Promise<{ rows: Record<string, unknown>[] }> };

// Adds the ones the database doesn't have, and returns those; removeSets takes them out again.
export async function addSets(db: Queries): Promise<string[]> {
  const stats = [...madeStats()];
  const { rows } = await db.query(
    `insert into private.substring_set (letters, words, everyday) select * from unnest($1::text[], $2::int[], $3::int[]) on conflict do nothing returning letters`,
    [stats.map(([set]) => set), stats.map(([, s]) => s.words), stats.map(([, s]) => s.everyday)],
  );
  return rows.map((r) => r.letters as string);
}

export const removeSets = (db: Queries, sets: string[]) => db.query("delete from private.substring_set where letters = any($1::text[])", [sets]);
