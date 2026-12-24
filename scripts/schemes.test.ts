// The borrowed schemes (docs/milestones/M31-more-colour-schemes.md): the committed stylesheet is what the script writes, so
// a changed colour or rule can't be left unwritten, and a scheme that can't be read is refused. Every written pairing is
// checked by src/app/colors.test.ts.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SCHEMES } from "../src/lib/schemes.ts";
import { ratio, schemesCss, slots } from "./schemes.ts";

const colours = JSON.parse(readFileSync(new URL("../content/colour-schemes.json", import.meta.url), "utf8")) as Record<string, { page: string; text: string }>;

describe("npm run schemes", () => {
  it("has written src/app/schemes.css", () => {
    expect(readFileSync(new URL("../src/app/schemes.css", import.meta.url), "utf8")).toBe(schemesCss());
  });

  it("has the colours of exactly the listed schemes, in order", () => {
    expect(Object.keys(colours).sort()).toEqual(SCHEMES.map((s) => s.id).sort());
  });
});

describe("slots", () => {
  const night = { page: "#121212", card: "#1f1f1f", text: "#ededea", quiet: "#a3a39d", accent: "#7ea6ff" };

  it("keeps a scheme's colours when they can be read", () => {
    expect(slots("x", true, night)).toMatchObject({ bg: night.page, surface: night.card, text: night.text, muted: night.quiet, accent: night.accent });
  });

  it("moves a card that is too close to its page until it stands off it", () => {
    const { bg, surface } = slots("x", true, { ...night, card: "#141414" });
    expect(ratio(surface, bg)).toBeGreaterThanOrEqual(1.1);
  });

  it("lightens a quiet text that is too dim", () => {
    const { muted, surface } = slots("x", true, { ...night, quiet: "#555555" });
    expect(ratio(muted, surface)).toBeGreaterThanOrEqual(4.5);
  });

  it("refuses a text that can't be read", () => {
    expect(() => slots("x", true, { ...night, text: "#444444" })).toThrow("x:");
  });
});
