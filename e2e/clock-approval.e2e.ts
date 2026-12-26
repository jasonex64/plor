// Offbeat's day drafted, changed and approved on /admin/puzzles (docs/milestones/M23-23e-drafting-and-approving.md, 23e-1; the human's
// answers 51, 55 to 57 in M23-offbeat-on-a-clock.md; M40-draft-days-on-the-site.md): an admin drafts it, drafts it again, swaps a question for
// another list, gives one a wording of its own, moves one, draws another six for one, and approves; the stored day holds what the page
// showed. A draft not approved is warned about on leaving, and stays while another day is looked at. The lists the stack lacks are
// loaded and taken out again.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { Pool } from "pg";
import { parseBank } from "../src/content/bank";
import { ensureResearched, removeResearched } from "../src/test/research-lists";
import { dayText, shiftDay } from "../src/app/day-text";
import { GAME } from "../src/platform/game";
import { expectFits } from "./fits";
import { RUN, signInAndPick } from "./players";
import { localStack } from "../scripts/slot.ts";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });
const LISTS = ["bread", "soup", "tool", "pasta", "hat", "cake", "bag"];
const bank = parseBank("bank.json", readFileSync(join("content", "bank.json"), "utf8")).bank!;
const wordingOf = (category: string) => bank.questions.find((q) => q.category === category)!.prompt;
let loaded: string[] = [];
let ahead = "";

test.beforeAll(async () => {
  loaded = await ensureResearched(localStack().databaseUrl, LISTS);
  ahead = (await DB.query<{ d: string }>("select (private.today() + 4)::text as d")).rows[0].d;
});

test.afterAll(async () => {
  await DB.query("delete from private.puzzle where game_id = 'offbeat' and puzzle_date = $1::date", [ahead]);
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await removeResearched(DB, loaded);
  await DB.end();
});

async function openDay(page: Page, name: string) {
  await page.goto("/");
  await signInAndPick(page, name);
  await DB.query("insert into private.admin (user_id) select id from auth.users where email = $1", [`${RUN}-${name}@example.test`]);
  await page.goto("/admin/puzzles");
  await expect(page.getByRole("heading", { level: 2, name: "Puzzles" })).toBeVisible();
  await choose(page, ahead);
  const day = page.getByRole("region", { name: `${GAME.name} day` }).getByRole("group", { name: dayText(ahead) });
  await day.getByRole("button", { name: "Draft", exact: true }).click();
  await expect(day.getByText("Draft, waiting for approval.")).toBeVisible();
  return day;
}
const choose = (page: Page, date: string) => page.getByRole("navigation", { name: "Days" }).getByRole("button", { name: new RegExp(`^${dayText(date)}`) }).click();

// What a question shows: its wording, its counts and its six examples.
const row = (day: ReturnType<Page["getByRole"]>, n: number) => day.getByRole("listitem", { name: new RegExp(`^Question ${n}:`) });
const shownRow = async (day: ReturnType<Page["getByRole"]>, n: number) => {
  const r = row(day, n);
  return { name: await r.getAttribute("aria-label"), counts: await r.getByText(/ common, .* uncommon, .* rare$/).innerText(), examples: await r.getByRole("listitem").allInnerTexts() };
};

test("an admin drafts Offbeat again, and the page asks before it is left with a draft", { tag: "@visual" }, async ({ page }) => {
  const day = await openDay(page, "cr1");
  // Each question's wording, as the row names it.
  const wordings = async () => {
    const names = [(await shownRow(day, 1)).name, (await shownRow(day, 2)).name, (await shownRow(day, 3)).name];
    return names.map((name) => name!.replace(/^Question \d: /, ""));
  };
  const before = await wordings();
  expect((await shownRow(day, 1)).examples).toHaveLength(6);
  // No admin has approved these lists, and each says so.
  await expect(day.getByText("List not approved")).toHaveCount(3);

  // Draft again replaces all three, with lists the page has not shown.
  await day.getByRole("button", { name: "Draft again" }).click();
  await expect(row(day, 1)).not.toHaveAttribute("aria-label", `Question 1: ${before[0]}`);
  const after = await wordings();
  for (const wording of after) expect(before).not.toContain(wording);

  // Another day and back: the draft is still there.
  await choose(page, shiftDay(ahead, 1));
  await expect(day).toHaveCount(0);
  await choose(page, ahead);
  expect(await wordings()).toEqual(after);

  // Leaving by a link of the app asks first, and staying keeps the draft.
  const asked: string[] = [];
  page.once("dialog", (dialog) => {
    asked.push(dialog.message());
    void dialog.dismiss();
  });
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Friends" }).click();
  expect(asked).toEqual(["You have puzzles that are not approved. If you leave, they are lost."]);
  await expect(page).toHaveURL(/\/admin\/puzzles$/);
  await expect(day.getByText("Draft, waiting for approval.")).toBeVisible();
  // Leaving the page itself is the browser's own question.
  const unload = page.waitForEvent("dialog");
  void page.goto("/").catch(() => undefined);
  const dialog = await unload;
  expect(dialog.type()).toBe("beforeunload");
  await dialog.dismiss();
  await expect(page).toHaveURL(/\/admin\/puzzles$/);
});

test("an admin opens a question's list from the day, approves it there, and comes back to the draft", { tag: "@visual" }, async ({ page }) => {
  const day = await openDay(page, "cr3");
  const before = [await shownRow(day, 1), await shownRow(day, 2), await shownRow(day, 3)];
  const waiting = await day.getByText("List not approved").count();
  await expectFits(page);
  const chip = row(day, 2).getByText("List not approved");
  await expect(chip).toBeVisible();
  const category = bank.questions.find((q) => before[1].name === `Question 2: ${q.prompt}`)!.category;
  try {
    await row(day, 2).getByRole("button", { name: "Open list of question 2" }).click();
    await expect(page.getByRole("region", { name: "Try an answer" })).toBeVisible();
    await page.getByRole("button", { name: "Approve list" }).click();
    await expect(page.getByText(/^\s*Approved /)).toBeVisible();
    // The browser's Back, which is a phone's back swipe, closes the list, not the page.
    await page.goBack();
    await expect(page).toHaveURL(/\/admin\/puzzles$/);
    await expect(day.getByText("Draft, waiting for approval.")).toBeVisible();
    await expect(chip).toHaveCount(0);
    await expect(day.getByText("List not approved")).toHaveCount(waiting - 1);
    expect([await shownRow(day, 1), await shownRow(day, 2), await shownRow(day, 3)]).toEqual(before);

    // An answer made common there counts in the draft too, with nothing drafted again.
    await row(day, 2).getByRole("button", { name: "Open list of question 2" }).click();
    await page.getByLabel("Part of an answer’s name").fill(before[1].examples[0]);
    const answer = page.getByRole("region", { name: "All answers" }).getByRole("row", { name: new RegExp(`^${before[1].examples[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") });
    await answer.getByRole("combobox").click();
    // The last row of the page: the whole list still shows, clear of a phone's tab bar.
    for (const name of ["common", "rare"]) await answer.getByRole("option", { name, exact: true }).click({ trial: true });
    const list = (await answer.getByRole("listbox").boundingBox())!;
    const bar = await page.getByRole("navigation", { name: "Main" }).boundingBox();
    if (page.viewportSize()!.width < 768) expect(list.y + list.height).toBeLessThanOrEqual(bar!.y);
    await answer.getByRole("option", { name: "common", exact: true }).click();
    await expect(answer).toContainText("Was rare");
    await page.getByRole("button", { name: "Back to the puzzles" }).click();
    const common = Number(/^\d+/.exec(before[1].counts)![0]);
    await expect(row(day, 2)).toContainText(`${common + 1} common,`);
    expect((await shownRow(day, 2)).examples).not.toContain(before[1].examples[0]);
    expect([await shownRow(day, 1), await shownRow(day, 3)]).toEqual([before[0], before[2]]);
  } finally {
    await DB.query("delete from private.list_edit where category = $1", [category]);
    await DB.query("delete from private.list_seen where category = $1", [category]);
  }
});

test("an admin swaps, rewords, moves and re-rolls the questions of a day on a clock, approves it, and the stored day is what the page showed", { tag: "@visual" }, async ({ page }) => {
  const day = await openDay(page, "cr2");
  // Bread, soup and tool, whatever was drafted: each swapped in where it isn't asked already, then moved up to its place.
  for (const [i, category] of ["bread", "soup", "tool"].entries()) {
    const wanted = wordingOf(category);
    const at = async () => (await Promise.all([1, 2, 3].map(async (n) => (await shownRow(day, n)).name!.endsWith(`: ${wanted}`)))).indexOf(true);
    if ((await at()) === -1) {
      await day.getByRole("combobox", { name: "Swap question 3 for another list" }).click();
      await day.locator(`[role="option"][data-value="${category}"]`).click();
    }
    await expect.poll(at).toBeGreaterThanOrEqual(i);
    for (let from = await at(); from > i; from--) await day.getByRole("button", { name: `Move question ${from + 1} up` }).click();
    await expect(row(day, i + 1)).toHaveAttribute("aria-label", `Question ${i + 1}: ${wanted}`);
  }
  const first = [await shownRow(day, 1), await shownRow(day, 2), await shownRow(day, 3)];

  // Re-roll question 1: another six, the same counts; the other questions are as they were.
  await day.getByRole("button", { name: "Re-roll the rare examples of question 1" }).click();
  await expect(row(day, 1).getByRole("listitem").first()).not.toHaveText(first[0].examples[0]);
  const rerolled = await shownRow(day, 1);
  expect(rerolled.examples).not.toEqual(first[0].examples);
  expect(rerolled.counts).toBe(first[0].counts);
  expect(await shownRow(day, 2)).toEqual(first[1]);

  // Swap question 2 (soup) for pasta, from the menu, which lists the lists the day does not hold, each with when it last appeared.
  const menu = day.getByRole("combobox", { name: "Swap question 2 for another list" });
  await menu.click();
  const lists = day.getByRole("listbox", { name: "Swap question 2 for another list" });
  // The list is wider than the small Swap button, and inside the window on a phone too.
  const box = (await lists.boundingBox())!;
  expect(box.width).toBeGreaterThan((await menu.boundingBox())!.width);
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  await expect(lists.locator('[data-value="soup"]')).toHaveCount(0);
  await expect(lists.locator('[data-value="pasta"]')).toHaveText(new RegExp(`^${wordingOf("pasta")} .+`));
  await lists.locator('[data-value="pasta"]').click();
  await expect(row(day, 2)).toHaveAttribute("aria-label", `Question 2: ${wordingOf("pasta")}`);
  const pasta = await shownRow(day, 2);

  // Give question 3 a wording of its own, for this day only.
  await day.getByRole("button", { name: "Edit wording of question 3" }).click();
  await day.getByRole("textbox", { name: "Wording of question 3" }).fill("Name any tool at all");
  await expect(day.getByText("Only for this day. The list's own wording comes back the next time it is drafted.")).toBeVisible();
  await day.getByRole("button", { name: "Save wording" }).click();
  await expect(row(day, 3)).toHaveAttribute("aria-label", "Question 3: Name any tool at all");
  const tool = await shownRow(day, 3);

  // Move question 3 up: it goes above pasta, taking its six with it. The ends cannot move past themselves.
  await expect(day.getByRole("button", { name: "Move question 1 up" })).toBeDisabled();
  await expect(day.getByRole("button", { name: "Move question 3 down" })).toBeDisabled();
  await day.getByRole("button", { name: "Move question 3 up" }).click();
  const moved = [await shownRow(day, 1), await shownRow(day, 2), await shownRow(day, 3)];
  expect(moved[0]).toEqual({ ...rerolled, name: moved[0].name });
  expect(moved[1].examples).toEqual(tool.examples);
  expect(moved[1].name).toContain("Name any tool at all");
  expect(moved[2].examples).toEqual(pasta.examples);

  // Approve: nothing is kept until now, and afterwards nothing is lost by leaving.
  await day.getByRole("button", { name: "Approve", exact: true }).click();
  await expect(day.getByRole("status")).toHaveText("Approved. Players get it at midnight Pacific.");
  const { rows } = await DB.query<{ content: { format: number; questions: { prompt: string; category: string; root: string; size: number; levels: Record<string, string>; rare: string[] }[] } }>(
    "select content from private.puzzle where game_id = 'offbeat' and puzzle_date = $1::date", [ahead]);
  const stored = rows[0].content;
  expect(stored.format).toBe(4);
  expect(stored.questions.map((q) => [q.category, q.prompt])).toEqual([
    ["bread", wordingOf("bread")],
    ["tool", "Name any tool at all"],
    ["pasta", wordingOf("pasta")],
  ]);
  for (const [i, q] of stored.questions.entries()) {
    expect(q.root).toBeTruthy();
    const names = await DB.query<{ name: string }>("select lower(t.name) as name from unnest($1::uuid[]) with ordinality as u(id, n) join private.thing t on t.id = u.id order by u.n", [q.rare]);
    expect(names.rows.map((r) => r.name)).toEqual(moved[i].examples);
    expect(moved[i].counts).toBe(`${Object.values(q.levels).filter((t) => t === "common").length} common, ${Object.values(q.levels).filter((t) => t === "uncommon").length} uncommon, ${q.size - Object.keys(q.levels).length} rare`);
  }
  // It can be changed, starting from what is approved, with that shown under it; leaving after Discard asks nothing.
  await day.getByRole("button", { name: "Change", exact: true }).click();
  await expect(day.getByRole("heading", { name: "The approved day" })).toBeVisible();
  await expect(day.getByRole("button", { name: "Approve again" })).toBeVisible();
  await expect(row(day, 2)).toHaveCount(2);
  await day.getByRole("button", { name: "Discard" }).click();
  await expect(day.getByRole("heading", { name: "The approved day" })).toHaveCount(0);
  page.on("dialog", () => {
    throw new Error("the page asked before leaving, with nothing to lose");
  });
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Friends" }).click();
  await expect(page).not.toHaveURL(/\/admin\/puzzles$/);
});
