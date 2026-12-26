// Which days have which games' puzzles (docs/milestones/M40-draft-days-on-the-site.md), and tomorrow's warning
// (docs/milestones/M14-14b-6-feel-and-polish.md, 14b-6f; criterion 7).
import { describe, expect, it } from "vitest";
import { draftDates, listedDates, openDates, readyDates, tomorrowWarning, type PuzzleDays } from "./puzzle-dates";

const TODAY = "2026-12-30";
const state = (date: string) => ({ date, started: false, filled: false });
const puzzles = (offbeat: string[], fragments: string[], tilt: string[]): PuzzleDays => ({
  today: TODAY,
  days: offbeat.map((d) => ({ ...state(d), questions: [] })),
  substringDays: fragments.map((d) => ({ ...state(d), rounds: [], bonusLetter: "f" })),
  letterValuesDays: tilt.map((d) => ({ ...state(d), clue: "apple", target: 9, given: {} })),
});

describe("the days the page lists", () => {
  it("are today and the seven after it, across a year's end, and any later day a game has", () => {
    const week = ["2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03", "2027-01-04", "2027-01-05", "2027-01-06"];
    expect(draftDates(TODAY)).toEqual(week);
    expect(listedDates(puzzles(["2027-02-01", "2026-12-31"], ["2027-02-01"], ["2027-01-20"]))).toEqual([...week, "2027-01-20", "2027-02-01"]);
  });

  it("count as open while a game is missing, today left out, and as ready once every game is there", () => {
    const some = puzzles(["2026-12-31", "2027-01-01"], ["2026-12-31"], ["2026-12-31", "2027-01-01"]);
    expect(openDates(some)).toEqual(["2027-01-01", "2027-01-02", "2027-01-03", "2027-01-04", "2027-01-05", "2027-01-06"]);
    expect(readyDates(some)).toEqual(["2026-12-31"]);
  });
});

describe("tomorrowWarning", () => {
  it("names the games tomorrow lacks, whatever other days hold", () => {
    expect(tomorrowWarning(puzzles([TODAY, "2027-01-01"], ["2026-12-31"], []))).toEqual({ what: "Tomorrow isn't ready", todo: "No Speed Dial, Tilt yet. A missed game picks its own puzzle." });
  });

  it("is null when tomorrow has every game", () => {
    expect(tomorrowWarning(puzzles(["2026-12-31"], ["2026-12-31"], ["2026-12-31"]))).toBeNull();
  });
});
