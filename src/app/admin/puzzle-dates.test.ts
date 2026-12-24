import { describe, expect, it } from "vitest";
import { nextWithout, slotDates } from "./puzzle-dates";

describe("slotDates", () => {
  it("lists a date once when several games have it, and each game's own dates, oldest first", () => {
    expect(slotDates(["2026-11-18", "2026-11-17"], ["2026-11-19", "2026-11-18"], [], [])).toEqual(["2026-11-17", "2026-11-18", "2026-11-19"]);
  });

  it("adds the empty slots among them, and lists a date only Fragments or only Tilt has", () => {
    expect(slotDates(["2026-11-17"], ["2026-11-20"], ["2026-11-21"], ["2026-11-16"])).toEqual(["2026-11-16", "2026-11-17", "2026-11-20", "2026-11-21"]);
  });

  it("is empty when no game has a day and there is no empty slot", () => {
    expect(slotDates([], [], [], [])).toEqual([]);
  });
});

describe("nextWithout", () => {
  it("is tomorrow when tomorrow has none, whatever today has", () => {
    expect(nextWithout("2026-12-31", [])).toBe("2027-01-01");
    expect(nextWithout("2026-12-31", ["2026-12-31", "2027-01-02"])).toBe("2027-01-01");
  });

  it("is the first gap after the days in a row from tomorrow", () => {
    expect(nextWithout("2026-12-31", ["2027-01-02", "2027-01-01", "2027-01-04"])).toBe("2027-01-03");
  });
});
