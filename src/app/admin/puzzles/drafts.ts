// The days the Puzzles page has drafted and nobody has approved (docs/milestones/M40-draft-days-on-the-site.md): held by the page alone,
// by game and date, and lost with it. Approving a day is what saves it.
import type { ClockDayView, HeldDay } from "@/admin/clock-days";
import type { LetterValuesDraw } from "@/admin/letter-values-day";
import { substringContent, type SubstringDraft } from "@/admin/substring-sets";
import { api } from "@/lib/api-client";
import { GAMES, GAME_ID, LETTER_VALUES, SUBSTRINGS_ID, type GameRecord } from "@/platform/game";

export type GameId = GameRecord["id"];
// shown: every list the page has shown for the day, which Draft again leaves out.
export type ClockDraftDay = ClockDayView & { shown: string[] };
export type Draft = { [GAME_ID]: ClockDraftDay; [SUBSTRINGS_ID]: SubstringDraft; [LETTER_VALUES.id]: LetterValuesDraw };
export type Drafts = { [G in GameId]: Record<string, Draft[G]> };

export const NO_DRAFTS: Drafts = { [GAME_ID]: {}, [SUBSTRINGS_ID]: {}, [LETTER_VALUES.id]: {} };

export const withDraft = <G extends GameId>(drafts: Drafts, game: G, date: string, draft: Draft[G]): Drafts => ({ ...drafts, [game]: { ...drafts[game], [date]: draft } });

export function withoutDraft(drafts: Drafts, game: GameId, date: string): Drafts {
  const rest: Record<string, unknown> = { ...drafts[game] };
  delete rest[date];
  return { ...drafts, [game]: rest };
}

// Every draft there is on these dates, the earliest first.
export const draftsOn = (drafts: Drafts, dates: string[]): { game: GameRecord; date: string }[] =>
  [...dates].sort().flatMap((date) => GAMES.filter((game) => date in drafts[game.id]).map((game) => ({ game, date })));

// What the drafted days of a game use, but for one date's: the server keeps the next draft off them. Tilt's days share nothing.
export function heldDays(drafts: Drafts, game: GameId, except: string | null): HeldDay[] {
  const held: HeldDay[] =
    game === GAME_ID
      ? Object.values(drafts[GAME_ID]).map((d) => ({ date: d.date, used: d.picks.map((p) => p.category) }))
      : game === SUBSTRINGS_ID
        ? Object.values(drafts[SUBSTRINGS_ID]).map((d) => ({ date: d.date, used: d.rounds.map((r) => r.letters) }))
        : [];
  return held.filter((h) => h.date !== except);
}

// A drafted Offbeat day built again from its picks, once one of its lists was changed or approved from this page, so it shows the answers
// it would be approved with. Its counts and six come back; what else happened to the drafts meanwhile stands (withRebuilt).
export const rebuildClockDay = (drafts: Drafts, d: ClockDraftDay): Promise<ClockDayView> =>
  api<ClockDayView>("/api/admin/puzzles/clock", { method: "POST", body: { date: d.date, held: heldDays(drafts, GAME_ID, d.date), questions: d.picks } });

// Only where the day is still drafted with the picks it was built from.
export function withRebuilt(drafts: Drafts, from: ClockDraftDay, day: ClockDayView): Drafts {
  const now = drafts[GAME_ID][from.date];
  return now?.picks === from.picks ? withDraft(drafts, GAME_ID, from.date, { ...day, picks: now.picks, shown: now.shown }) : drafts;
}

// Drafts a day of a game for each date.
export async function draftDays<G extends GameId>(drafts: Drafts, game: G, dates: string[]): Promise<Draft[G][]> {
  const { days } = await api<{ days: Draft[G][] }>("/api/admin/puzzles/draft", { method: "POST", body: { game, dates, held: heldDays(drafts, game, null).filter((h) => !dates.includes(h.date)) } });
  return game === GAME_ID ? (days as ClockDayView[]).map((d) => ({ ...d, shown: d.picks.map((p) => p.category) }) as Draft[G]) : days;
}

// Approves the drafted day: what the page holds is what the server checks and saves.
export function approveDraft(drafts: Drafts, game: GameId, date: string): Promise<unknown> {
  switch (game) {
    case GAME_ID:
      return api("/api/admin/puzzles/clock/approve", { method: "POST", body: { date, questions: drafts[game][date].picks } });
    case SUBSTRINGS_ID:
      return api("/api/admin/puzzles/substrings", { method: "POST", body: { day: substringContent(drafts[game][date]) } });
    case LETTER_VALUES.id:
      return api("/api/admin/puzzles/letter-values", { method: "POST", body: { day: drafts[game][date].day } });
  }
}
