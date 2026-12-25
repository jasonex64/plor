// The answer database's loader (scripts/base.ts): the parts that need no database.
import { afterEach, describe, expect, it, vi } from "vitest";
import { thingId, uuidV5 } from "../src/content/thing-id.ts";
import { aliasesFor, localClient, researchItems } from "./base.ts";

describe("thing IDs", () => {
  it("are RFC 4122 version 5 UUIDs", () => {
    // Python's documented example: uuid.uuid5(uuid.NAMESPACE_DNS, "python.org").
    expect(uuidV5("6ba7b810-9dad-11d1-80b4-00c04fd430c8", "python.org")).toBe("886313e1-3b8a-5372-9b90-0c9aee199e5d");
  });

  it("are the same for the same source entry, and differ between sources", () => {
    expect(thingId("wikidata", "Q144")).toBe(thingId("wikidata", "Q144"));
    expect(thingId("wikidata", "Q144")).not.toBe(thingId("oewn", "Q144"));
  });
});

describe("aliasesFor", () => {
  it("normalizes names, adds their plurals, then synonyms, each alias once", () => {
    expect(aliasesFor(["Polar Bear"], ["White Bear", "polar bear"])).toEqual([
      { alias: "polar bear", kind: "name" },
      { alias: "polar bears", kind: "plural" },
      { alias: "white bear", kind: "synonym" },
    ]);
  });
});

describe("localClient", () => {
  afterEach(() => vi.unstubAllEnvs());

  // Its guard read the URL's host while pg read ?host=, so this URL passed and pg went elsewhere (M13 13e-5, item 7).
  // .invalid never resolves (RFC 6761), so a regression fails on DNS without sending credentials anywhere.
  it("refuses a query parameter that would send pg to another host, before connecting", async () => {
    vi.stubEnv("DATABASE_URL", "postgresql://postgres:postgres@127.0.0.1:54322/postgres?host=elsewhere.invalid");
    await expect(localClient()).rejects.toThrow(/must not contain query parameters/);
  });

  it("refuses a database that isn't this machine", async () => {
    vi.stubEnv("DATABASE_URL", "postgresql://postgres:postgres@elsewhere.invalid:5432/postgres");
    await expect(localClient()).rejects.toThrow(/^refusing elsewhere\.invalid/);
  });
});

// M23 23a: a researched list as the items import_source takes (a root named by the category key, each answer under it).
describe("researchItems", () => {
  it("gives the root, then each answer under it with its typed forms as names", () => {
    const list = { format: 1 as const, category: "bed", passes: 1 as const, borderline_seen: null, answers: [{ name: "Tempur-Pedic", aliases: ["temper pedic"], tier: "rare" as const, brand: true as const }] };
    expect(researchItems(list)).toEqual([
      { id: "bed", name: "bed (researched list)", aliases: [] },
      {
        id: "bed/tempurpedic",
        name: "Tempur-Pedic",
        aliases: [{ alias: "tempurpedic", kind: "name" }, { alias: "tempurpedics", kind: "plural" }, { alias: "temper pedic", kind: "synonym" }],
        kind_of: ["bed"],
      },
    ]);
  });
});
