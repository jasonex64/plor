import { describe, expect, it } from "vitest";
import { LIVE_DRAWING_MAX_POINTS, LIVE_DRAWING_MAX_STROKES } from "@/config/tunables";
import type { Drawing, LiveMessage, LivePlayer } from "@/live/state";
import { artStale, cleanCode, cleanName, extendStroke, inkLeft, inOrder, messagesSince, newestId, padPoint, seatFree, startName, startStroke } from "./rooms";

// docs/milestones/M33-33b-rooms.md, "What a player can do" and "How a player without an account is let in".
describe("cleanName", () => {
  it("keeps letters and digits, 12 at most", () => {
    expect(cleanName("Ro bin_99!")).toBe("Robin99");
    expect(cleanName("abcdefghijklmnop")).toBe("abcdefghijkl");
  });
  it("keeps an accented letter as its plain letter", () => {
    expect(cleanName("Zo\u00eb Ann")).toBe("ZoeAnn");
  });
});

// The human, 2026-12-25: "if you're signed in and set a display name in ur account, the default should be that (u can edit in
// the lobby) and if not itll be username".
describe("startName", () => {
  it("is a signed-in player's display name, whatever name this browser used last", () => {
    expect(startName({ displayName: "Jason L", username: "jason_64" }, "Oldname")).toBe("JasonL");
  });
  it("is the username with no display name, or one with nothing a room's name can hold", () => {
    expect(startName({ displayName: null, username: "jason_64" }, "Oldname")).toBe("jason64");
    expect(startName({ displayName: "\u5c71\u7530", username: "jason_64" }, "Oldname")).toBe("jason64");
  });
  it("is the last name used on this browser for someone with no account", () => {
    expect(startName({}, "Oldname")).toBe("Oldname");
    expect(startName({}, "")).toBe("");
  });
});

describe("cleanCode", () => {
  it("upper-cases, and drops what a code never holds", () => {
    expect(cleanCode("kx qt")).toBe("KXQT");
    expect(cleanCode("kaxeqt")).toBe("KXQT");
    expect(cleanCode("BCDFGH")).toBe("BCDF");
    expect(cleanCode("https://plor.app/live/")).toBe("HTTP");
  });
});

describe("inOrder", () => {
  it("refuses a reply older than one already taken", () => {
    const order = inOrder();
    const first = order.sent();
    const second = order.sent();
    expect(order.take(second)).toBe(true);
    expect(order.take(first)).toBe(false);
    expect(order.take(second)).toBe(false);
    expect(order.take(order.sent())).toBe(true);
  });
});

const player = (id: number, art: number, colour: number | null = id): LivePlayer => ({ id, name: `P${id}`, username: null, colour, art, away: false });

describe("artStale", () => {
  it("is false with no drawings in the room", () => {
    expect(artStale([player(1, 0), player(2, 0)], {})).toBe(false);
  });
  it("is true for a drawing the page lacks or holds an older one of", () => {
    expect(artStale([player(1, 1)], {})).toBe(true);
    expect(artStale([player(1, 2)], { "1": { art: 1, drawing: [] } })).toBe(true);
  });
  it("is false when every drawing is held", () => {
    expect(artStale([player(1, 2), player(2, 0)], { "1": { art: 2, drawing: [] } })).toBe(false);
  });
});

const message = (id: number): LiveMessage => ({ id, playerId: 1, name: "A", colour: 0, text: "hi" });

describe("messagesSince", () => {
  it("counts nothing as new on the first load", () => {
    expect(messagesSince([message(1), message(2)], null)).toEqual([]);
  });
  it("gives the messages after the newest one seen", () => {
    expect(messagesSince([message(1), message(2), message(3)], 1).map((m) => m.id)).toEqual([2, 3]);
    expect(messagesSince([message(1)], 1)).toEqual([]);
  });
  it("newestId is 0 for an empty chat, so the first message after it is new", () => {
    expect(newestId([])).toBe(0);
    expect(messagesSince([message(1)], newestId([])).length).toBe(1);
  });
});

describe("seatFree", () => {
  it("is false with eight seated, whoever watches", () => {
    const eight = Array.from({ length: 8 }, (_, i) => player(i + 1, 0, i));
    expect(seatFree(eight)).toBe(false);
    expect(seatFree([...eight.slice(1), player(9, 0, null)])).toBe(true);
  });
});

describe("the pad's ink", () => {
  it("makes whole numbers, held off the edges", () => {
    expect(padPoint(0.5049, 0.251)).toEqual([50, 25]);
    expect(padPoint(-0.2, 1.4)).toEqual([3, 97]);
  });

  it("skips a point too near the last", () => {
    const one = startStroke([], [10, 10]);
    expect(extendStroke(one, [11, 10])).toBe(one);
    expect(extendStroke(one, [12, 10])).toEqual([[[10, 10], [12, 10]]]);
  });

  it("starts no stroke past the stroke limit", () => {
    const full: Drawing = Array.from({ length: LIVE_DRAWING_MAX_STROKES }, () => [[5, 5]]);
    expect(inkLeft(full)).toBe(false);
    expect(startStroke(full, [9, 9])).toBe(full);
  });

  it("takes no point past the point limit", () => {
    const long: Drawing = [Array.from({ length: LIVE_DRAWING_MAX_POINTS - 1 }, (_, i): [number, number] => [i % 2 ? 10 : 90, 50])];
    const last = extendStroke(long, [50, 50]);
    expect(last[0].length).toBe(LIVE_DRAWING_MAX_POINTS);
    expect(extendStroke(last, [10, 10])).toBe(last);
    expect(startStroke(last, [10, 10])).toBe(last);
  });
});
