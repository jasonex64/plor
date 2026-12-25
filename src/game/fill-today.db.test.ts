// A day nobody approved fills itself (src/game/fill-today.ts; docs/milestones/M40-draft-days-on-the-site.md), as plor_app really does it:
// each game's first read of an empty day finds a playable one, a day that is there is left alone, and two servers at once make one day.
// The words and letters are made up, as no dictionary is loaded on CI. Every test is rolled back but the two-servers one.
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { Pool, type PoolClient } from "pg";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { parseList } from "@/content/list";
import { hashKey } from "@/lib/auth-limits";
import { log } from "@/lib/log";
import { GAME_ID, LETTER_VALUES, SUBSTRINGS_ID } from "@/platform/game";
import { ensureResearched, removeResearched } from "@/test/research-lists";
import { addSets, removeSets } from "@/test/substring-sets";
import { localStack } from "../../scripts/slot.ts";
import { answerClock, guestSide, startClockRun, todaysClockState } from "./clock-play";
import { guestSubstringState } from "./guest-substring-runs";
import { guestLetterSide, letterValuesState, startLetterValuesRun } from "./letter-values-runs";

const admin = new Pool({ connectionString: localStack().adminDatabaseUrl, max: 4 });
const LISTS = ["bread", "soup", "tool"];
let loaded: string[] = [];
beforeAll(async () => {
  loaded = await ensureResearched(localStack().databaseUrl, LISTS);
});
afterAll(async () => {
  await removeResearched(admin, loaded);
  await admin.end();
});

const guest = () => hashKey(randomBytes(20).toString("hex"));
const stored = async (client: PoolClient | Pool, game: string) =>
  (await client.query<{ content: Record<string, unknown> }>("select content from private.puzzle where game_id = $1 and puzzle_date = private.today()", [game])).rows.map((r) => r.content);

// Today with no day of any game, and what the owner set up, then the app's role.
async function emptyDay(setUp: (client: PoolClient) => Promise<unknown>, fn: (client: PoolClient) => Promise<void>): Promise<void> {
  const client = await admin.connect();
  try {
    await client.query("begin");
    await client.query("delete from private.puzzle where puzzle_date >= private.today()");
    await setUp(client);
    await client.query("set local role plor_app");
    await fn(client);
  } finally {
    await client.query("rollback");
    client.release();
  }
}

describe("a day nobody approved", () => {
  it("is filled for Offbeat, and takes answers", async () => {
    await emptyDay(
      async () => {},
      async (client) => {
        const side = guestSide(guest());
        expect(await todaysClockState(client, side)).toMatchObject({ status: "not_started" });
        const [content] = await stored(client, GAME_ID);
        expect(content).toMatchObject({ format: 4, filled: true });
        await startClockRun(client, side);
        const { category } = (content.questions as { category: string }[])[0];
        const list = parseList(`lists/${category}.json`, readFileSync(`content/lists/${category}.json`, "utf8"), null).list!;
        const { run, notInList } = await answerClock(client, side, 0, list.answers[0].name, null);
        expect(notInList).toBe(false);
        expect(JSON.stringify(run)).toContain(list.answers[0].name.toLowerCase());
      },
    );
  });

  it("is filled for Offbeat with six examples that its date doesn't tell", async () => {
    const examples = async () => {
      let rare: string[] = [];
      await emptyDay(
        async () => {},
        async (client) => {
          await todaysClockState(client, guestSide(guest()));
          const [content] = await stored(client, GAME_ID);
          rare = (content.questions as { rare: string[] }[]).flatMap((q) => q.rare).sort();
        },
      );
      return rare;
    };
    expect(await examples()).not.toEqual(await examples());
  });

  it("is filled for Fragments", async () => {
    await emptyDay(addSets, async (client) => {
      expect(await guestSubstringState(client, null)).toMatchObject({ status: "not_started", total: 7 });
      expect(await stored(client, SUBSTRINGS_ID)).toMatchObject([{ format: 1, filled: true }]);
    });
  });

  it("is filled for Tilt, and its values stay out of the stored day", async () => {
    const words = (client: PoolClient) =>
      client.query(`insert into private.dictionary_word (word_key, spelling, plain, everyday)
        select w, w, w, true from (
          select distinct 'zq' || substr(translate(md5(n::text), '0123456789', 'ghijklmnop'), 1, 3 + n % 6) as w from generate_series(1, 6000) n
        ) made on conflict do nothing`);
    await emptyDay(words, async (client) => {
      const side = guestLetterSide(guest());
      expect(await letterValuesState(client, side)).toMatchObject({ status: "not_started" });
      const [content] = await stored(client, LETTER_VALUES.id);
      expect(content).toMatchObject({ format: 1, filled: true });
      expect(content).not.toHaveProperty("values");
      expect(await startLetterValuesRun(client, side)).toMatchObject({ status: "in_progress", clue: content.clue });
    });
  });

  it("stays empty, and says why in the log, when nothing can be drawn", async () => {
    const error = vi.spyOn(log, "error").mockImplementation(() => {});
    try {
      await emptyDay(
        (client) => client.query("delete from private.substring_set"),
        async (client) => {
          expect(await guestSubstringState(client, null)).toBeNull();
          expect(await stored(client, SUBSTRINGS_ID)).toEqual([]);
          expect(error).toHaveBeenCalledExactlyOnceWith("no puzzle today, and none can be drawn", expect.objectContaining({ game: SUBSTRINGS_ID }));
        },
      );
    } finally {
      error.mockRestore();
    }
  });
});

describe("a day that is there", () => {
  it("is read as it is", async () => {
    const day = { format: 1, game_id: SUBSTRINGS_ID, rounds: ["ou", "lu", "att", "yin", "odo", "hec", "vet"], bonus_letter: "f" };
    await emptyDay(
      async (client) => {
        await addSets(client);
        await client.query("insert into private.puzzle (game_id, puzzle_date, content) values ($1, private.today(), $2)", [SUBSTRINGS_ID, day]);
      },
      async (client) => {
        await guestSubstringState(client, null);
        expect(await stored(client, SUBSTRINGS_ID)).toEqual([day]);
      },
    );
  });
});

describe("two servers at once", () => {
  it("make one day, and both read it", async () => {
    expect(await stored(admin, SUBSTRINGS_ID), "the test needs today's Fragments free").toEqual([]);
    const added = await addSets(admin);
    try {
      // Each its own copy of the module, as two servers have.
      const one = await import("./fill-today");
      vi.resetModules();
      const two = await import("./fill-today");
      const read = async () => (await stored(admin, SUBSTRINGS_ID))[0] ?? null;
      const [a, b] = await Promise.all([one, two].map((m) => m.orFilled(admin, SUBSTRINGS_ID, read)));
      expect(a).toMatchObject({ filled: true });
      expect(b).toEqual(a);
    } finally {
      await admin.query("delete from private.puzzle where game_id = $1 and puzzle_date = private.today()", [SUBSTRINGS_ID]);
      await removeSets(admin, added);
    }
  });
});
