import { describe, expect, it } from "vitest";
import { readBio, readDisplayName } from "./profile";

describe("readDisplayName (M07 7a)", () => {
  it("passes null through, which clears the name", () => {
    expect(readDisplayName(null)).toBeNull();
  });

  it("trims the text", () => {
    expect(readDisplayName("  Zoë Ann  ")).toBe("Zoë Ann");
  });

  // The database refuses text that isn't in NFC, so a name typed with a combining accent is composed first.
  it("composes combining accents into NFC", () => {
    expect(readDisplayName("Zoë")).toBe("Zoë");
  });

  it.each([undefined, 42, ["Zoë"], { name: "Zoë" }])("refuses %j with 400 display_name_invalid", (input) => {
    expect(() => readDisplayName(input)).toThrow(expect.objectContaining({ code: "display_name_invalid", status: 400 }));
  });
});

describe("readBio (M38)", () => {
  it.each([
    ["  I like maps.\n\n\tAsk me   about rivers 🗺️ ", "I like maps. Ask me about rivers 🗺️"],
    ["Zoe\u0308", "Zo\u00eb"],
    // The list holds whole words only.
    ["Class clown from Scunthorpe", "Class clown from Scunthorpe"],
    ["", null],
    [" \n ", null],
  ])("reads %j as %j", (input, bio) => {
    expect(readBio(input)).toBe(bio);
  });

  it.each([undefined, null, 42, ["hi"], "a\u0000b"])("refuses %j with 400 bio_invalid", (input) => {
    expect(() => readBio(input)).toThrow(expect.objectContaining({ code: "bio_invalid", status: 400 }));
  });

  it("refuses a listed word, also in capitals or split over two lines, with 400 bio_not_allowed", () => {
    for (const input of ["What the FUCK", "blow\njob", "g-spot", "shit😂", "maps.Fuck off", "fuck/this"]) {
      expect(() => readBio(input)).toThrow(expect.objectContaining({ code: "bio_not_allowed", status: 400 }));
    }
  });
});
