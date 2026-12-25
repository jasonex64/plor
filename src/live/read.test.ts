import { describe, expect, it } from "vitest";
import { FAVORITES_TEXT_MAX_LENGTH, LIVE_CHAT_MAX_LENGTH, LIVE_DRAWING_MAX_POINTS, LIVE_DRAWING_MAX_STROKES } from "@/config/tunables";
import { DEFAULT_SETTINGS } from "./favorites/state";
import { readChat, readCode, readDrawing, readMove, readName, readSettings, readStep } from "./read";

const refused = (code: string) => expect.objectContaining({ code });
const line = (n: number) => Array.from({ length: n }, () => [1, 2]);

describe("readCode", () => {
  it("takes four of the code's letters and nothing else", () => {
    expect(readCode("KXQT")).toBe("KXQT");
    for (const bad of ["kxqt", "KXQ", "KXQTT", "KAQT", "KXQT\n", 1, null, undefined]) expect(() => readCode(bad)).toThrow(refused("room_not_found"));
  });
});

describe("readName", () => {
  it("takes 1 to 12 letters and digits", () => {
    expect(readName("Jason")).toBe("Jason");
    expect(readName("abcdefghijkl")).toBe("abcdefghijkl");
    for (const bad of ["", "abcdefghijklm", "a b", "a_b", "é", "a\n", 7, null]) expect(() => readName(bad)).toThrow(refused("name_invalid"));
  });

  it("refuses a listed word in any case, and only as the whole name", () => {
    expect(() => readName("BITCH")).toThrow(refused("name_not_allowed"));
    expect(readName("Cassie")).toBe("Cassie");
  });
});

describe("readChat", () => {
  it("makes one line of it", () => {
    expect(readChat("  hi\n\n there ")).toBe("hi there");
  });

  it("counts characters as the database does", () => {
    expect(readChat("😀".repeat(LIVE_CHAT_MAX_LENGTH))).toHaveLength(2 * LIVE_CHAT_MAX_LENGTH);
    for (const bad of ["x".repeat(LIVE_CHAT_MAX_LENGTH + 1), "   ", "a\0b", "half \ud83d", 5]) expect(() => readChat(bad)).toThrow(refused("chat_invalid"));
  });
});

describe("readDrawing", () => {
  it("takes lines of whole numbers from 0 to 100, up to both limits, and an empty one", () => {
    expect(readDrawing([[[0, 100], [5, 5]]])).toEqual([[[0, 100], [5, 5]]]);
    expect(readDrawing([])).toEqual([]);
    expect(readDrawing([line(LIVE_DRAWING_MAX_POINTS)])[0]).toHaveLength(LIVE_DRAWING_MAX_POINTS);
    expect(readDrawing(Array.from({ length: LIVE_DRAWING_MAX_STROKES }, () => line(1)))).toHaveLength(LIVE_DRAWING_MAX_STROKES);
  });

  it.each([
    ["a point too many", [line(LIVE_DRAWING_MAX_POINTS), line(1)]],
    ["a stroke too many", Array.from({ length: LIVE_DRAWING_MAX_STROKES + 1 }, () => line(1))],
    ["a fraction", [[[1.5, 2]]]],
    ["above 100", [[[101, 2]]]],
    ["below 0", [[[-1, 2]]]],
    ["text", [[["1", 2]]]],
    ["three numbers", [[[1, 2, 3]]]],
    ["an empty stroke", [[]]],
    ["an image", "data:image/png;base64,AAAA"],
    ["an object", { strokes: [] }],
  ])("refuses %s", (_, drawing) => {
    expect(() => readDrawing(drawing)).toThrow(refused("drawing_invalid"));
  });
});

describe("readMove", () => {
  const list = ["1", "2", "3", "4", "5", "6"];

  it("takes each kind of move, its texts made one line, and nothing more than the move", () => {
    expect(readMove({ do: "write", categories: [" Pizza\n toppings ", "", "Dogs"], extra: 1 })).toEqual({ do: "write", categories: ["Pizza toppings", "", "Dogs"] });
    expect(readMove({ do: "answer", lists: [list, list, ["a", "", "", "", "", ""]] })).toEqual({ do: "answer", lists: [list, list, ["a", "", "", "", "", ""]] });
    for (const move of [{ do: "pick", n: 2, which: 1 }, { do: "play", cards: ["a"], double: true }, { do: "objective", which: 0 }, { do: "swap", cards: [] }, { do: "stack", cards: ["a", "b"] }, { do: "next" }]) {
      expect(readMove(move)).toEqual(move);
    }
  });

  it("refuses anything else", () => {
    const bad = [
      null, "next", [], {}, { do: "win" }, { do: "write" }, { do: "write", categories: ["a", "b"] }, { do: "pick", n: 3, which: 0 }, { do: "pick", n: 0, which: 2 },
      { do: "pick", n: 0.5, which: 0 }, { do: "answer", lists: [list, list] }, { do: "answer", lists: [list, list, ["a"]] }, { do: "play", cards: "a" }, { do: "swap", cards: [1] }, { do: "objective" },
    ];
    for (const input of bad) expect(() => readMove(input), JSON.stringify(input)).toThrow(refused("bad_request"));
    for (const step of ["1", null, 1.5]) expect(() => readStep(step)).toThrow(refused("bad_request"));
  });

  it("refuses a long text, and a listed word in a category but not in an answer", () => {
    const long = "x".repeat(FAVORITES_TEXT_MAX_LENGTH + 1);
    for (const text of [long, 5, null, "a\0", "\ude00"]) {
      expect(() => readMove({ do: "write", categories: ["a", "b", text] })).toThrow(refused("match_text_invalid"));
      expect(() => readMove({ do: "answer", lists: [list, list, [...list.slice(1), text]] })).toThrow(refused("match_text_invalid"));
    }
    expect(() => readMove({ do: "write", categories: ["a", "b", "Big BITCH energy"] })).toThrow(refused("category_not_allowed"));
    expect(() => readMove({ do: "answer", lists: [list, list, ["bitch", ...list.slice(1)]] })).not.toThrow();
  });
});

describe("readSettings", () => {
  it("takes all five, each one of its choices, and drops anything else", () => {
    const settings = { timer: "slow", double: "off", round2: "pairs", final: "small", categories: "plor" };
    expect(readSettings({ ...settings, extra: 1 })).toEqual(settings);
    expect(readSettings(DEFAULT_SETTINGS)).toEqual(DEFAULT_SETTINGS);
    for (const bad of [null, "fast", {}, { timer: "slow" }, { ...settings, timer: "never" }, { ...settings, round2: ["pairs"] }, { ...settings, double: true }]) {
      expect(() => readSettings(bad), JSON.stringify(bad)).toThrow(refused("bad_request"));
    }
  });
});
