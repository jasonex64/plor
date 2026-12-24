// The dates the Puzzles page's Days row lists: every date that has a day of any game, and the empty slots, tomorrow with
// nothing drafted (docs/milestones/M15-15f-fragments-test-run.md, 15f-1, answer 1: one date, both games) and Tilt's next, oldest
// first.
import type { DayView } from "@/admin/puzzles";
import { shiftDay } from "../day-text";

// Whether a day has a draft, or has been approved.
export const hasDraft = (d: DayView): boolean => d.clock.draft !== null;
export const isApproved = (d: DayView): boolean => d.clock.live !== null;

export function slotDates(offbeat: string[], fragments: string[], tilt: string[], empty: string[]): string[] {
  return [...new Set([...offbeat, ...fragments, ...tilt, ...empty])].sort();
}

// The first date from tomorrow on that isn't among `dates`: where Tilt's next day is drawn, as no file waits for it
// (docs/milestones/M28-letter-values.md, 28a). Approving it moves the slot on a day, so several can be made in one sitting.
export function nextWithout(today: string, dates: string[]): string {
  let date = shiftDay(today, 1);
  while (dates.includes(date)) date = shiftDay(date, 1);
  return date;
}
