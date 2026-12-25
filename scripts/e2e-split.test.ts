// The e2e suite's shares (scripts/e2e-split.ts): a part left out of every share is a test CI never runs, with every check green.
import { describe, expect, it } from "vitest";
import { partsOf, split, timesOf } from "./e2e-split.ts";

describe("e2e split", () => {
  it("lists each file once per screen size, whatever its name, folder or describe blocks", () => {
    const spec = (file: string, ...projects: string[]) => ({ file, tests: projects.map((projectName) => ({ projectName })) });
    const suites = [
      { specs: [spec("feed.e2e.ts", "chromium"), spec("feed.e2e.ts", "chromium")] },
      { specs: [], suites: [{ specs: [spec("only/in-a.group.e2e.ts", "chromium", "small-phone")] }] },
    ];
    expect(partsOf({ suites })).toEqual([
      "[chromium] › feed.e2e.ts",
      "[chromium] › only/in-a.group.e2e.ts",
      "[small-phone] › only/in-a.group.e2e.ts",
    ]);
  });

  it("gives every part to exactly one machine, with or without a time", () => {
    const parts = Array.from({ length: 23 }, (_, i) => `[chromium] › f${i}.e2e.ts`);
    const times = Object.fromEntries(parts.slice(0, 15).map((p, i) => [p, (i * 37) % 101]));
    for (const machines of [1, 4, 8]) {
      const shares = split(parts, { ...times, "[chromium] › deleted.e2e.ts": 500 }, machines);
      expect(shares).toHaveLength(machines);
      expect(shares.flat().sort()).toEqual([...parts].sort());
    }
  });

  it("evens out the time, not the number of tests", () => {
    const times = { long: 180, a: 60, b: 60, c: 60 };
    expect(split(Object.keys(times), times, 2)).toEqual([["long"], ["a", "b", "c"]]);
  });

  it("adds up a part's times from a CI log, colours, minutes and retries included", () => {
    const log = [
      "2026-12-25T23:20:00.1Z   \u001b[32m✓\u001b[39m   1 [chromium] › e2e/planted.e2e.ts:95:1 › a whole match (3.1m)",
      "2026-12-25T23:20:01.1Z   ✘   2 [phone] › e2e/feed.e2e.ts:12:1 › takes (a lot) of posts (4.5s)",
      "2026-12-25T23:20:02.1Z   ✓   3 [phone] › e2e/feed.e2e.ts:12:1 › takes (a lot) of posts (retry #1) (900ms)",
      "2026-12-25T23:20:03.1Z   3 passed (3.3m)",
    ].join("\n");
    expect(timesOf(log)).toEqual({ "[chromium] › planted.e2e.ts": 186, "[phone] › feed.e2e.ts": 5 });
  });
});
