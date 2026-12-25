// What the admin page and the server share about Tilt's days (docs/milestones/M28-letter-values.md, 28a). Types only, as the page
// is client code (src/admin/letter-values.ts holds the server's side).
import type { LetterValuesDay } from "@/content/letter-values";
import type { DayState } from "./puzzles";

// A day just drawn, stored nowhere yet: its total, and how many everyday words are worth it.
export type LetterValuesDraw = { date: string; day: LetterValuesDay; target: number; works: number };

// An approved day, as private.approve_puzzle stores it: of its letters' values, only the given ones.
export type LetterValuesDayView = DayState & { clue: string; target: number; given: Record<string, number> };
