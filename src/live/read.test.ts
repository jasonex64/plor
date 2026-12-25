import { describe, expect, it } from "vitest";
import { LIVE_CHAT_MAX_LENGTH, LIVE_DRAWING_MAX_POINTS, LIVE_DRAWING_MAX_STROKES } from "@/config/tunables";
import { readChat, readCode, readDrawing, readName } from "./read";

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
    for (const bad of ["x".repeat(LIVE_CHAT_MAX_LENGTH + 1), "   ", "a\0b", 5]) expect(() => readChat(bad)).toThrow(refused("chat_invalid"));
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
