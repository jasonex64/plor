import { describe, expect, it } from "vitest";
import { FAVORITES_TEXT_MAX_LENGTH, LIVE_CHAT_MAX_LENGTH, LIVE_DRAWING_MAX_POINTS, LIVE_DRAWING_MAX_STROKES } from "@/config/tunables";
import { DEFAULT_SETTINGS } from "./favorites/state";
import { DEFAULT_SETTINGS as PLANTED_DEFAULTS } from "./planted/state";
import { readChat, readCode, readDrawing, readGame, readMove, readName, readSettings, readStep } from "./read";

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
    expect(readMove("favorites", { do: "write", categories: [" Pizza\n toppings ", "", "Dogs"], extra: 1 })).toEqual({ do: "write", categories: ["Pizza toppings", "", "Dogs"] });
    expect(readMove("favorites", { do: "answer", lists: [list, list, ["a", "", "", "", "", ""]] })).toEqual({ do: "answer", lists: [list, list, ["a", "", "", "", "", ""]] });
    for (const move of [{ do: "pick", n: 2, which: 1 }, { do: "play", cards: ["a"], double: true }, { do: "objective", which: 0 }, { do: "swap", cards: [] }, { do: "stack", cards: ["a", "b"] }, { do: "next" }]) {
      expect(readMove("favorites", move)).toEqual(move);
    }
  });

  it("refuses anything else", () => {
    const bad = [
      null, "next", [], {}, { do: "win" }, { do: "write" }, { do: "write", categories: ["a", "b"] }, { do: "pick", n: 3, which: 0 }, { do: "pick", n: 0, which: 2 },
      { do: "pick", n: 0.5, which: 0 }, { do: "answer", lists: [list, list] }, { do: "answer", lists: [list, list, ["a"]] }, { do: "play", cards: "a" }, { do: "swap", cards: [1] }, { do: "objective" },
    ];
    for (const input of bad) expect(() => readMove("favorites", input), JSON.stringify(input)).toThrow(refused("bad_request"));
    for (const step of ["1", null, 1.5]) expect(() => readStep(step)).toThrow(refused("bad_request"));
  });

  it("refuses a long text, and a listed word in a category but not in an answer", () => {
    const long = "x".repeat(FAVORITES_TEXT_MAX_LENGTH + 1);
    for (const text of [long, 5, null, "a\0", "\ude00"]) {
      expect(() => readMove("favorites", { do: "write", categories: ["a", "b", text] })).toThrow(refused("match_text_invalid"));
      expect(() => readMove("favorites", { do: "answer", lists: [list, list, [...list.slice(1), text]] })).toThrow(refused("match_text_invalid"));
    }
    expect(() => readMove("favorites", { do: "write", categories: ["a", "b", "Big BITCH energy"] })).toThrow(refused("category_not_allowed"));
    expect(() => readMove("favorites", { do: "answer", lists: [list, list, ["bitch", ...list.slice(1)]] })).not.toThrow();
  });
});

describe("readSettings", () => {
  it("takes all five, each one of its choices, and drops anything else", () => {
    const settings = { timer: "slow", double: "off", round2: "pairs", final: "small", categories: "plor" };
    expect(readSettings("favorites", { ...settings, extra: 1 })).toEqual(settings);
    expect(readSettings("favorites", DEFAULT_SETTINGS)).toEqual(DEFAULT_SETTINGS);
    for (const bad of [null, "fast", {}, { timer: "slow" }, { ...settings, timer: "never" }, { ...settings, round2: ["pairs"] }, { ...settings, double: true }]) {
      expect(() => readSettings("favorites", bad), JSON.stringify(bad)).toThrow(refused("bad_request"));
    }
  });
});

describe("Planted at the door", () => {
  it("a room is for one of the games, and Biggest Fan when none is named", () => {
    expect(readGame(undefined)).toBe("favorites");
    expect(readGame("planted")).toBe("planted");
    for (const bad of ["Planted", "", null, 1]) expect(() => readGame(bad), JSON.stringify(bad)).toThrow(refused("bad_request"));
  });

  it("takes each move in its shape, and a sentence as one line", () => {
    const moves = [
      { do: "give", which: 2 },
      { do: "give", word: "spatula" },
      { do: "write", words: [0, 2], text: "The heron stood by the old gate." },
      { do: "guess", marks: { 12: { type: "tap", taps: [0, 3] }, 15: { type: "nonsense" }, 19: { type: "clean" } }, lock: false },
      { do: "kudos", to: 4 },
      { do: "kudos", to: null },
    ];
    for (const move of moves) expect(readMove("planted", { ...move, extra: 1 })).toEqual(move);
    expect(readMove("planted", { do: "write", words: [], text: "  The heron\n stood  still. " })).toEqual({ do: "write", words: [], text: "The heron stood still." });
    expect(readMove("planted", { do: "guess", marks: { 12: { type: "tap", taps: [1], extra: 1 } }, lock: true })).toEqual({ do: "guess", marks: { 12: { type: "tap", taps: [1] } }, lock: true });
  });

  it("refuses what isn't one, and a move of the other game", () => {
    const bad = [
      { do: "give" },
      { do: "give", which: -1 },
      { do: "give", word: 3 },
      { do: "write", words: [0], text: "" },
      { do: "write", words: ["0"], text: "A fine sentence it is." },
      { do: "write", text: "A fine sentence it is." },
      { do: "write", words: [0], text: "a".repeat(151) },
      { do: "guess", marks: {}, lock: "yes" },
      { do: "guess", marks: [], lock: true },
      { do: "guess", marks: { 1: { type: "tap" } }, lock: true },
      { do: "guess", marks: { 1: { type: "tap", taps: [1.5] } }, lock: true },
      { do: "guess", marks: { 1: { type: "right" } }, lock: true },
      { do: "kudos" },
      { do: "kudos", to: "4" },
      { do: "play", cards: [], double: false },
      { do: "next" },
    ];
    for (const input of bad) expect(() => readMove("planted", input), JSON.stringify(input)).toThrow(refused("bad_request"));
    expect(() => readMove("favorites", { do: "kudos", to: 4 })).toThrow(refused("bad_request"));
  });

  it("holds a listed word in a sentence or a typed word, however it is dressed", () => {
    for (const text of ["The bitch sat by the gate.", "The BITCH. sat by the gate.", "The gate was a real-bitch to open."]) {
      expect(() => readMove("planted", { do: "write", words: [0], text }), text).toThrow(refused("sentence_not_allowed"));
    }
    expect(() => readMove("planted", { do: "give", word: "Bitch" })).toThrow(refused("word_not_allowed"));
    expect(() => readMove("planted", { do: "write", words: [0], text: "The button sat by the gate." })).not.toThrow();
  });

  it("the host's settings are Planted's own", () => {
    expect(readSettings("planted", { ...PLANTED_DEFAULTS, timer: "fast" })).toEqual(PLANTED_DEFAULTS);
    for (const bad of [{ write: 75 }, { write: 76, guess: 25 }, { write: "75", guess: 25 }, DEFAULT_SETTINGS]) {
      expect(() => readSettings("planted", bad), JSON.stringify(bad)).toThrow(refused("bad_request"));
    }
  });
});
