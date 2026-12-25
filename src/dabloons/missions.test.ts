// Which missions a week has, and what counts towards each (docs/milestones/M34-34f-missions.md). What they pay, and when, is
// missions.db.test.ts's.
import { describe, expect, it } from "vitest";
import { missionsOf, type MissionId, type Result } from "./missions";

const FIRST = "2026-12-21";
const mondays = Array.from({ length: 24 }, (_, n) => new Date(Date.parse(`${FIRST}T00:00:00Z`) + n * 7 * 86_400_000).toISOString().slice(0, 10));
const ids = (monday: string) => missionsOf(monday).map((m) => m.id);

describe("a week's missions", () => {
  it("are one of each kind, with no mission two weeks running and no same three within 12 weeks", () => {
    for (const monday of mondays) expect(missionsOf(monday).map((m) => m.pay)).toEqual([30, 40, 50]);
    for (const [n, monday] of mondays.entries()) {
      if (n > 0) for (const id of ids(monday)) expect(ids(mondays[n - 1])).not.toContain(id);
      if (n >= 12) expect(ids(monday)).toEqual(ids(mondays[n - 12]));
    }
    expect(new Set(mondays.slice(0, 12).map((monday) => ids(monday).join())).size).toBe(12);
  });

  it("have every mission come up", () => {
    expect(new Set(mondays.flatMap(ids))).toEqual(new Set(["two", "days", "fan", "planted", "each", "friend", "podium", "full", "win"]));
  });
});

const played = (result: Partial<Result> = {}): Result => ({ day: FIRST, game: "favorites", place: 4, players: 4, friend: false, ...result });
const done = (id: MissionId, ...results: Result[]) => {
  const { have, need } = mondays.flatMap(missionsOf).find((m) => m.id === id)!;
  return have(results) >= need;
};

describe("a mission is done", () => {
  it.each<[MissionId, Result[], Result[]]>([
    ["two", [played(), played()], [played()]],
    ["days", [played(), played({ day: "2026-12-22" })], [played(), played()]],
    ["fan", [played()], [played({ game: "planted" })]],
    ["planted", [played({ game: "planted" })], [played()]],
    ["each", [played(), played({ game: "planted" })], [played(), played()]],
    ["friend", [played({ friend: true })], [played()]],
    ["podium", [played({ place: 2 })], [played({ place: 3 })]],
    ["full", [played({ players: 5 })], [played({ players: 4 })]],
    ["win", [played({ place: 1 })], [played({ place: 2 })]],
  ])("%s, by these games and not by those", (id, enough, tooLittle) => {
    expect(done(id, ...enough)).toBe(true);
    expect(done(id, ...tooLittle)).toBe(false);
    expect(done(id)).toBe(false);
  });
});
