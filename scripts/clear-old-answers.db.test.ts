// The migration that clears the old imported answers (docs/milestones/M41-clear-old-answers.md), run against the local stack (`npm run
// test:db`) over a small base that has one of everything it must keep and one of everything it must delete. Every test is rolled back.
import { readFileSync } from "node:fs";
import pg from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { ResearchList } from "../src/content/list.ts";
import { thingId } from "../src/content/thing-id.ts";
import { researchItems } from "./base.ts";
import { localStack } from "./slot.ts";

const MIGRATION = readFileSync("supabase/migrations/20261225235500_clear_old_answers.sql", "utf8");
const ADMIN = "00000000-0000-4000-8000-00000000c1ea";
const db = new pg.Client({ connectionString: localStack().adminDatabaseUrl });
beforeAll(() => db.connect());
afterAll(() => db.end());

const LIST: ResearchList = {
  format: 1, category: "co_pet", passes: 2, borderline_seen: null,
  answers: ["dog", "cat", "axolotl", "ferret"].map((name) => ({ name, aliases: [`${name}s`], tier: "common" as const })),
};
const answer = (name: string) => thingId("research", `co_pet/${name}`);
const old = (id: string) => thingId("oewn", id);
const OLD_ITEMS = [
  { id: "co-animal", name: "co animal", aliases: [] },
  { id: "co-dog", name: "dog", aliases: [{ alias: "dog", kind: "name" }, { alias: "hound", kind: "synonym" }], kind_of: ["co-animal"] },
  { id: "co-gecko", name: "gecko", aliases: [{ alias: "gecko", kind: "name" }], kind_of: ["co-animal"] },
];

// The old base, a researched list with a letter subset, an old thing accepted for each, and an admin's edits to the list.
async function seed(): Promise<void> {
  const load = (source: string, items: { id: string }[]) =>
    db.query("select private.import_source($1, 'co-test', $2::jsonb)", [source, JSON.stringify(items.map((i) => ({ ...i, thing_id: thingId(source, i.id) })))]);
  await load("oewn", OLD_ITEMS);
  await load("research", researchItems(LIST));
  await db.query("select private.define_category('co_animal', 'animal', 'oewn', 'co-animal', null)");
  await db.query("select private.define_category('co_pet', 'pet', 'research', 'co_pet', null)");
  await db.query(`select private.define_subset('co_pet_a', 'pet starting with A', 'co_pet', 'research', '{"starts_with": "a"}')`);
  await db.query("insert into private.number_fact (thing_id, trait, value, origin) values ($1, 'population', 5, 'source')", [old("co-dog")]);
  await db.query("insert into private.thing_retired (id, thing_id, source_ref) values (gen_random_uuid(), $1, 'co-test')", [old("co-dog")]);
  await db.query("insert into auth.users (id) values ($1)", [ADMIN]);
  await db.query("insert into private.admin (user_id) values ($1)", [ADMIN]);
  for (const [category, thing] of [["co_pet", old("co-gecko")], ["co_animal", answer("cat")]]) {
    await db.query("insert into private.category_extra (category, thing_id, added_by) values ($1, $2, $3)", [category, thing, ADMIN]);
  }
  await db.query("select private.list_add($1, 'co_pet', 'Hedgehog', 'hedgehog')", [ADMIN]);
  await db.query("select private.list_strike($1, 'co_pet', 'ferret')", [ADMIN]);
  await db.query("select private.list_dismiss($1, 'co_pet', 'rock')", [ADMIN]);
  await db.query("select private.list_mark_seen($1, 'co_pet')", [ADMIN]);
}

async function rolledBack(fn: () => Promise<void>): Promise<void> {
  await db.query("begin");
  try {
    await db.query("delete from private.puzzle where game_id = 'offbeat'");
    await seed();
    await fn();
  } finally {
    await db.query("rollback");
  }
}

type Named = { root?: string; level?: string; rare?: string };
const addDay = ({ root = thingId("research", "co_pet"), level = answer("dog"), rare = answer("axolotl") }: Named = {}) =>
  db.query("insert into private.puzzle (game_id, puzzle_date, content) values ('offbeat', '2020-01-01', $1)", [
    JSON.stringify({ format: 4, game_id: "offbeat", date: "2020-01-01", approved_at: "2020-01-01T00:00:00Z",
      questions: [{ category: "co_pet", root, member_of: null, levels: { [level]: "common" }, rare: [rare] }] }),
  ]);
// An answer given on that day, put in without the clock's rules, which only take one while the clock runs.
async function addAnswer(who: "player" | "guest", entry: string): Promise<void> {
  const [run, table, key, id] = who === "player" ? ["run", "clock_answer", "user_id", ADMIN] : ["guest_run", "guest_clock_answer", "token_hash", "c0".repeat(32)];
  await db.query("set local session_replication_role = replica");
  await db.query(`insert into private.${run} (${key}, game_id, puzzle_date) values ($1, 'offbeat', '2020-01-01')`, [id]);
  await db.query(`insert into private.${table} (${key}, game_id, puzzle_date, question_idx, entry_id, tier, added_ms, points, created_at)
    values ($1, 'offbeat', '2020-01-01', 0, $2, 'common', 1000, 1, now())`, [id, entry]);
  await db.query("set local session_replication_role = origin");
}
// What typing each text gives on the list's question.
async function judged(): Promise<unknown> {
  const question = { category: "co_pet", root: thingId("research", "co_pet"), member_of: null };
  const texts = ["dog", "dogs", "hound", "cat", "ferret", "gecko", "hedgehog", "co animal", "nothing"];
  const { rows } = await db.query("select alias, thing_id from private.resolve_in($1::jsonb, now(), $2) order by 1, 2", [JSON.stringify(question), texts]);
  return rows;
}
// Every row the lists stand on, but the additions' old sources and facts, which are the old base's.
async function lists(): Promise<unknown> {
  const { rows } = await db.query(`select
    (select jsonb_agg(to_jsonb(c) order by c.key) from private.category c where c.key like 'co\\_pet%') as categories,
    (select jsonb_agg(to_jsonb(t) order by t.id) from private.thing t where t.id in (select private.category_members('co_pet'))) as things,
    (select jsonb_agg(to_jsonb(a) order by a.thing_id, a.alias) from private.thing_alias a where a.thing_id in (select private.category_members('co_pet'))) as aliases,
    (select jsonb_agg(to_jsonb(f) order by f.id) from private.fact f join private.category c on c.root = f.value_thing where c.key = 'co_pet') as facts,
    (select jsonb_agg(to_jsonb(s) order by s.source_id) from private.thing_source s where s.source = 'research') as sources,
    (select jsonb_agg(to_jsonb(e)) from private.category_extra e where e.category = 'co_pet') as extras,
    (select jsonb_agg(to_jsonb(e) order by e.id) from private.list_edit e) as edits,
    (select jsonb_agg(to_jsonb(s) order by s.category) from private.list_seen s) as seen,
    (select jsonb_agg(to_jsonb(d) order by d.category, d.text) from private.list_dismissed d) as dismissed`);
  return rows[0];
}
const exists = async (sql: string, params: unknown[]) => (await db.query(`select exists (${sql}) as yes`, params)).rows[0].yes as boolean;

describe("clearing the old answers", () => {
  it("keeps a list, its subset, its days and an admin's changes exactly, and judges the same", async () => {
    await rolledBack(async () => {
      await addDay();
      await addAnswer("player", answer("dog"));
      await addAnswer("guest", answer("cat"));
      const before = { lists: await lists(), judged: await judged() };
      expect(before.judged).toHaveLength(6); // dog, dogs, cat, ferret (struck from midnight), gecko, hedgehog
      await db.query(MIGRATION);
      expect({ lists: await lists(), judged: await judged() }).toEqual(before);
    });
  });

  it("deletes every other thing and category, and writes what it did to the log", async () => {
    await rolledBack(async () => {
      await db.query(MIGRATION);
      expect(await exists("select from private.thing where id = any($1)", [[old("co-animal"), old("co-dog")]])).toBe(false);
      expect(await exists("select from private.thing_alias where thing_id = $1", [old("co-dog")])).toBe(false);
      expect(await exists("select from private.number_fact where thing_id = $1", [old("co-dog")])).toBe(false);
      expect(await exists("select from private.thing_retired where thing_id = $1", [old("co-dog")])).toBe(false);
      expect(await exists("select from private.category where key = 'co_animal'", [])).toBe(false);
      expect(await exists("select from private.category_extra where category = 'co_animal'", [])).toBe(false);
      const { rows } = await db.query("select detail from private.base_log where actor = 'migration:clear_old_answers' order by id desc limit 1");
      expect(rows[0].detail.categories).toBeGreaterThanOrEqual(1);
      expect(rows[0].detail.things).toBeGreaterThanOrEqual(2);
    });
  });

  it("leaves the tables ready for the next edit and load", async () => {
    await rolledBack(async () => {
      await db.query(MIGRATION);
      await db.query("select private.list_add($1, 'co_pet', 'Parrot', 'parrot')", [ADMIN]);
      const longer = { ...LIST, answers: [...LIST.answers, { name: "newt", aliases: [], tier: "rare" as const }] };
      const items = researchItems(longer).map((i) => ({ ...i, thing_id: thingId("research", i.id) }));
      await db.query("select private.import_source('research', 'co-test', $1::jsonb)", [JSON.stringify(items)]);
      const { rows } = await db.query<{ name: string }>("select name from private.thing where id in (select private.category_members('co_pet')) order by 1");
      expect(rows.map((r) => r.name)).toEqual(expect.arrayContaining(["newt", "parrot", "hedgehog", "dog"]));
    });
  });

  it.each<[string, () => Promise<unknown>]>([
    ["a day's question", () => addDay({ root: old("co-animal") })],
    ["a day's level", () => addDay({ level: old("co-dog") })],
    ["a day's rare example", () => addDay({ rare: old("co-dog") })],
    ["a player's answer", () => addDay().then(() => addAnswer("player", old("co-dog")))],
    ["a guest's answer", () => addDay().then(() => addAnswer("guest", old("co-dog")))],
  ])("stops, changing nothing, when %s names a thing that would go", async (_, name) => {
    await rolledBack(async () => {
      await name();
      await expect(db.query(MIGRATION)).rejects.toThrow("1 things a day or a run names would go");
    });
  });
});
