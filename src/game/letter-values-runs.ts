// The database's side of a run of Tilt (docs/milestones/M28-letter-values.md, "A run"), once, for a signed-in player and for a
// guest: they differ only in the tables, the key column and the functions (a LetterSide), as src/game/clock-play.ts does
// it. The database judges every guess and alone reads the letter values; before the run is over this module sees only the given ones
// and those the database revealed for a miss.
import { LETTER_VALUES_OLD_MAX } from "@/config/tunables";
import type { Db } from "@/lib/db";
import { AppError } from "@/lib/http";
import { STATUS } from "@/lib/status";
import { LETTER_VALUES } from "@/platform/game";
import { orFilled } from "./fill-today";
import { guessesLeft, letterValuesPoints } from "./letter-values-scoring";
import type { GuessOutcome, LetterValuesRun } from "./letter-values-state";
import { assertTypedLength } from "./run-shared";
import { cleanedTry, plainText, tryKey } from "./substring-try";

// Who is playing, and where their rows are. The identifiers are fixed here, never from a request.
export type LetterSide = {
  // null: a visitor with no run.
  key: string | null;
  keyColumn: "user_id" | "token_hash";
  run: "run" | "guest_run";
  guess: "letter_guess" | "guest_letter_guess";
  judge: "judge_letter_guess" | "guest_judge_letter_guess";
  answer: "letter_values_answer" | "guest_letter_values_answer";
  noRun: () => AppError;
};

export const playerLetterSide = (userId: string): LetterSide => ({
  key: userId,
  keyColumn: "user_id",
  run: "run",
  guess: "letter_guess",
  judge: "judge_letter_guess",
  answer: "letter_values_answer",
  noRun: () => new AppError("no_run", STATUS.notFound),
});

export const guestLetterSide = (tokenHash: string | null): LetterSide => ({
  key: tokenHash,
  keyColumn: "token_hash",
  run: "guest_run",
  guess: "guest_letter_guess",
  judge: "guest_judge_letter_guess",
  answer: "guest_letter_values_answer",
  // Most likely their run's day ended and its rows were deleted (DECISIONS.md, Guest play).
  noRun: () => new AppError("run_over", STATUS.conflict),
});

type Row = {
  date: string;
  day_over: boolean;
  content: { top?: number; clue: string; target: number; given: Record<string, number> };
  started: boolean;
  guesses: (LetterValuesRun["guesses"][number] & { in_time: boolean })[];
  values: Record<string, number> | null;
};

// The side's run on a date, today when null; null when that day has no puzzle. One statement, so its parts are of one
// instant (and a guest's purge can't take the rows between two reads).
async function stateOf(db: Db, side: LetterSide, date: string | null): Promise<LetterValuesRun | null> {
  const { rows } = await db.query<Row>(
    `select p.puzzle_date::text as date, p.puzzle_date < private.today() as day_over, p.content,
            exists (select from private.${side.run} r where r.${side.keyColumn} = $1 and r.game_id = p.game_id and r.puzzle_date = p.puzzle_date) as started,
            coalesce((select json_agg(json_build_object('word', g.word, 'total', g.total, 'in_time', private.day_of(g.created_at) = p.puzzle_date,
                                'revealed', case when g.revealed is not null then json_build_object('letter', g.revealed, 'value', g.revealed_value) end) order by g.guess_no)
                      from private.${side.guess} g where g.${side.keyColumn} = $1 and g.puzzle_date = p.puzzle_date), '[]'::json) as guesses,
            private.${side.answer}($1, p.puzzle_date) as values
     from private.puzzle p where p.game_id = $2 and p.puzzle_date = coalesce($3::date, private.today())`,
    [side.key, LETTER_VALUES.id, date],
  );
  if (rows.length === 0) return null;
  const { date: day, day_over, content, started, guesses, values } = rows[0];
  const top = content.top ?? LETTER_VALUES_OLD_MAX;
  if (!started) return { date: day, status: "not_started", top, clue: null, target: null, given: null, guesses: [], points: letterValuesPoints(1), values: null };
  const last = guesses.at(-1);
  const won = last !== undefined && last.total === content.target;
  const lost = !won && guessesLeft(guesses.length) === 0;
  // Points count only what was scored before the day's midnight (DECISIONS.md, Points ledger).
  const inTime = won ? last.in_time : !day_over;
  return {
    date: day,
    status: won ? "won" : lost ? "lost" : "in_progress",
    top,
    clue: content.clue,
    target: content.target,
    given: content.given,
    guesses: guesses.map(({ word, total, revealed }) => ({ word, total, revealed })),
    points: inTime && !lost ? letterValuesPoints(won ? guesses.length : guesses.length + 1) : 0,
    values,
  };
}

// Today's run; a day nobody approved is filled in, and null when it can't be. A run left open at midnight goes on where it is open, as each guess
// names its day, but this shows the new day's: a run has no clock to end it, so resuming it would keep its player
// from every day after.
export const letterValuesState = (db: Db, side: LetterSide) => orFilled(db, LETTER_VALUES.id, () => stateOf(db, side, null));

// Starting twice returns the same run. The date is pinned by private.today() in the insert itself.
export async function startLetterValuesRun(db: Db, side: LetterSide): Promise<LetterValuesRun> {
  await db.query(
    `insert into private.${side.run} (${side.keyColumn}, game_id, puzzle_date)
     select $1, game_id, puzzle_date from private.puzzle where game_id = $2 and puzzle_date = private.today()
     on conflict do nothing`,
    [side.key, LETTER_VALUES.id],
  );
  const run = await stateOf(db, side, null);
  if (!run) throw new AppError("no_puzzle_today", STATUS.notFound);
  return run;
}

// One guess at the run of the day the player's page shows.
export async function guessLetterValues(db: Db, side: LetterSide, date: string, typed: string): Promise<{ outcome: GuessOutcome; run: LetterValuesRun }> {
  assertTypedLength(typed);
  const clean = cleanedTry(typed);
  const { rows } = await db.query<{ outcome: GuessOutcome | "no_run" }>(`select private.${side.judge}($1, $2::date, $3, $4, $5) ->> 'outcome' as outcome`, [
    side.key,
    date,
    tryKey(typed),
    clean,
    plainText(clean),
  ]);
  const { outcome } = rows[0];
  if (outcome === "no_run") throw side.noRun();
  return { outcome, run: (await stateOf(db, side, date))! };
}
