import { describe, expect, it } from "vitest";
import type { LetterValuesRun } from "@/game/letter-values-state";
import type { SubstringRun } from "@/game/substring-state";
import { GAME, LETTER_VALUES, SUBSTRINGS } from "@/platform/game";
import { frontTiles } from "./front-tiles";
import type { Days } from "./today-cards";

const fragments = (status: SubstringRun["status"], total = 0) => ({ date: "2026-12-24", status, score: status === "finished" ? { total } : null }) as SubstringRun;
const tilt = (status: LetterValuesRun["status"], points = 0) => ({ date: "2026-12-24", status, points }) as LetterValuesRun;
const offbeat = (status: "not_started" | "in_progress" | "over", points = 0): Days["offbeat"] => ({ run: { status, points, date: "2026-12-24", msToReset: 5000, total: 3, answers: [] } });

describe("the front page's tiles", () => {
  it("are the games with a day, in the app's order, each with where the run stands", () => {
    const { tiles, front, date, msToReset } = frontTiles({ offbeat: offbeat("over", 120), fragments: fragments("in_progress"), tilt: tilt("not_started", 1000) });
    expect(tiles).toEqual([
      { game: GAME, state: "done", points: 120 },
      { game: SUBSTRINGS, state: "going", points: null },
      { game: LETTER_VALUES, state: "new", points: null },
    ]);
    // The raised button is the first game left to play.
    expect(front).toBe(1);
    expect(date).toBe("2026-12-24");
    expect(msToReset).toBe(5000);
  });

  it("a finished run carries its own points, each game's from its own field", () => {
    const { tiles, front } = frontTiles({ offbeat: offbeat("over", 30), fragments: fragments("finished", 212), tilt: tilt("won", 850) });
    expect(tiles.map((t) => [t.state, t.points])).toEqual([["done", 30], ["done", 212], ["done", 850]]);
    expect(front).toBe(0);
  });

  it("a run of Tilt out of guesses is finished too, with its 0", () => {
    const { tiles, front } = frontTiles({ offbeat: offbeat("over", 30), fragments: fragments("not_started"), tilt: tilt("lost") });
    expect(tiles[2]).toEqual({ game: LETTER_VALUES, state: "done", points: 0 });
    expect(front).toBe(1);
  });

  it("leave out a game with no day, and take the date and the reset from what is there", () => {
    const { tiles, front, date, msToReset } = frontTiles({ offbeat: { run: null, msToReset: 9000 }, fragments: null, tilt: tilt("not_started") });
    expect(tiles.map((t) => t.game)).toEqual([LETTER_VALUES]);
    expect(front).toBe(0);
    expect(date).toBe("2026-12-24");
    expect(msToReset).toBe(9000);
  });

  it("are none on a day with no puzzle at all", () => {
    expect(frontTiles({ offbeat: { run: null, msToReset: 9000 }, fragments: null, tilt: null })).toEqual({ tiles: [], front: 0, date: null, msToReset: 9000 });
  });
});
