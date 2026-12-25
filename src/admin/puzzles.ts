// The admin puzzle page's server work (docs/milestones/M06-puzzle-entry.md; M40-draft-days-on-the-site.md). A drafted day is held by the
// page alone; approved days are in the database, written only through private.approve_puzzle, which checks the admin itself.
import { DatabaseError } from "pg";
import type { ClockDraft } from "@/content/puzzle";
import { GAME_ID } from "@/platform/game";
import type { Db } from "@/lib/db";
import { AppError } from "@/lib/http";
import { STATUS } from "@/lib/status";
import { liveSide, type ClockQuestionView } from "./clock-days";

// What the page shows of a day of any game besides its content. started: players may have started it, so it can't change. filled: no
// admin approved it; the site made it on the day (src/game/fill-today.ts).
export type DayState = { date: string; started: boolean; filled: boolean };
// An approved day of Offbeat.
export type DayView = DayState & { questions: ClockQuestionView[] };

// Every approved day of a game from today on, oldest first.
export async function approvedFrom<T>(db: Db, gameId: string): Promise<(DayState & { content: T })[]> {
  const { rows } = await db.query<DayState & { content: T }>(
    `select puzzle_date::text as date, puzzle_date <= private.today() as started, content ? 'filled' as filled, content
     from private.puzzle where game_id = $1 and puzzle_date >= private.today() order by puzzle_date`,
    [gameId],
  );
  return rows;
}

export async function listDays(db: Db): Promise<DayView[]> {
  const days: DayView[] = [];
  for (const { content, ...state } of await approvedFrom<ClockDraft>(db, GAME_ID)) days.push({ ...state, questions: await liveSide(db, content) });
  return days;
}

// The SQLSTATEs the two guarded functions raise (supabase/migrations/20261028140000_baseline.sql), as API errors.
function guarded(err: unknown): never {
  if (err instanceof DatabaseError) {
    if (err.code === "OB007") throw new AppError("admins_only", STATUS.forbidden);
    if (err.code === "OB008") throw new AppError("day_past", STATUS.conflict);
    if (err.code === "OB004") throw new AppError("puzzle_started", STATUS.conflict);
  }
  throw err;
}

// Approves a day of any game, or returns the problems private.approve_puzzle found against the base (OB009), one per question as it
// names them ("question 3: ..."), reworded to the "q3" the page files them under. They come as a JSON list in the
// error's detail, so a problem whose category name holds "; " stays one (13f-3b-2).
export async function approvePuzzle(db: Db, userId: string, day: { date: string }): Promise<string[]> {
  try {
    await db.query("select private.approve_puzzle($1, $2)", [userId, day]);
    return [];
  } catch (err) {
    if (err instanceof DatabaseError && err.code === "OB009") {
      return (JSON.parse(err.detail!) as string[]).map((p) => p.replace(/^question (\d+):/, `${day.date} q$1:`));
    }
    return guarded(err);
  }
}
