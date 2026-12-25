// Fragments as the marker doodle (docs/milestones/M20-20o-game-looks.md, 20o-1; the look is docs/research/mocks/20m/
// d-fragments-doodle.html): the start card, the play screen and the result each wear the look, marked data-look="doodle",
// in a light and a dark version by the theme's color-scheme; the round's letters are in the look's own font and the
// buttons are not; no decoration covers what the player reads or presses; every text is at 4.5 to 1 in both versions;
// nothing moves for a player who asks for less motion; and the font comes from the app's own host, asked for only once
// a Fragments screen is open. The day and its words are this file's own, as the real list isn't in git (as play2.e2e.ts).
import { expect, test, type Page } from "@playwright/test";
import { Pool } from "pg";
import { SUBSTRINGS } from "../src/platform/game";
import { expectUncovered, lowContrast } from "./looks";
import { RUN, signInAndPick } from "./players";
import { localStack } from "../scripts/slot.ts";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });
const ROUNDS = ["dk", "dm", "dnp", "drs", "dtv", "dwx", "dyz"];
const WORDS = ["adkb", "admb"];
let today = "";

const game = (page: Page) => page.getByRole("region", { name: SUBSTRINGS.name, exact: true });
const look = (page: Page) => page.locator('[data-look="doodle"]').filter({ visible: true });
const paper = (page: Page) => look(page).evaluate((el) => getComputedStyle(el).backgroundColor);
// The texts under 4.5 to 1 in each version of the look, the device's light and dark standing for the themes' (a new
// player follows the device: Paper and Night).
async function lowInBoth(page: Page) {
  const low: Record<string, unknown> = {};
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    // A button's colours ease to the new version's (globals.css, the hover rule's transition); read once they have.
    await look(page).evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((moving) => (moving instanceof CSSTransition ? moving.finished : null))));
    low[scheme] = await lowContrast(look(page));
  }
  await page.emulateMedia({ colorScheme: "light" });
  return low;
}
const NONE_LOW = { light: [], dark: [] };
// The animations the look has running or holding their last frame.
const moving = (page: Page) => look(page).evaluate((el) => el.getAnimations({ subtree: true }).length);

const addDay = () =>
  DB.query("insert into private.puzzle (game_id, puzzle_date, content) values ('substrings', $1::date, $2) on conflict do nothing", [today, { format: 1, game_id: "substrings", date: today, rounds: ROUNDS, bonus_letter: "j" }]);
const runOut = async () => {
  await DB.query("update private.run set started_at = started_at - interval '21 seconds' where game_id = 'substrings'");
  await DB.query("update private.question_open set opened_at = opened_at - interval '21 seconds' where game_id = 'substrings'");
};

test.beforeAll(async () => {
  today = (await DB.query<{ d: string }>("select private.today()::text as d")).rows[0].d;
  await DB.query("insert into private.dictionary_word (word_key, spelling, plain, everyday) select w, w, w, true from unnest($1::text[]) as w on conflict do nothing", [WORDS]);
});

test.afterAll(async () => {
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await DB.query("delete from private.guest_run where puzzle_date = $1::date and game_id = 'substrings'", [today]);
  await DB.query("delete from private.puzzle where game_id = 'substrings' and puzzle_date = $1::date", [today]);
  await DB.query("delete from private.dictionary_word where word_key = any($1)", [WORDS]);
  await DB.end();
});

test("Fragments' start card, play screen and result wear the doodle, light and dark, with its font on the letters and nothing covered", { tag: "@visual" }, async ({ page }) => {
  test.slow();
  await addDay();
  await page.emulateMedia({ colorScheme: "light" });
  const fonts = new Set<string>();
  page.on("request", (request) => {
    if (request.resourceType() === "font") fonts.add(request.url());
  });
  await page.goto("/");
  await signInAndPick(page, "dq");
  await expect(page.getByRole("heading", { name: "Plor, Today" })).toBeVisible();
  // Today has asked for no font of the look's: the band of the card there wears the look in the app's own font (20o-3).
  await page.evaluate(() => document.fonts.ready);
  const before = fonts.size;

  // The start card.
  await page.goto(SUBSTRINGS.path);
  const start = game(page).getByRole("button", { name: "Start", exact: true });
  await expect(start).toBeVisible();
  await expect(look(page)).toHaveCount(1);
  await expect(look(page).getByRole("button", { name: "Start", exact: true })).toBeVisible();
  await expectUncovered(look(page), [start, game(page).getByRole("button", { name: "How to play" }), game(page).getByText(/7 rounds\./)]);
  const light = await paper(page);
  await page.emulateMedia({ colorScheme: "dark" });
  const dark = await paper(page);
  expect(dark).not.toBe(light);
  // The dark version is dark: its paper is nearer black than white, and the light one's nearer white.
  const lightness = (rgb: string) => Math.max(...rgb.match(/\d+/g)!.slice(0, 3).map(Number));
  expect(lightness(light)).toBeGreaterThan(200);
  expect(lightness(dark)).toBeLessThan(80);
  expect(await lowInBoth(page)).toEqual(NONE_LOW);

  // The play screen: the round's letters in the look's font, which the page has loaded, and a button in the app's own.
  await start.click();
  const letters = game(page).getByText("dk", { exact: true });
  await expect(letters).toBeVisible();
  await expect(look(page)).toHaveCount(1);
  await expect(look(page).getByText("dk", { exact: true })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const family = (await look(page).evaluate((el) => getComputedStyle(el).getPropertyValue("--font-doodle"))).split(",")[0].trim();
  expect(family).toMatch(/caveat/i);
  const bare = (name: string) => name.replace(/["']/g, "");
  expect(bare((await letters.evaluate((el) => getComputedStyle(el).fontFamily)).split(",")[0])).toBe(bare(family));
  expect(await page.evaluate((name) => [...document.fonts].some((face) => face.status === "loaded" && face.family.replace(/["']/g, "") === name), bare(family))).toBe(true);
  const tryButton = game(page).getByRole("button", { name: "Try", exact: true });
  for (const control of [tryButton, page.getByLabel("Your word"), page.getByRole("button", { name: "How to play" })]) {
    expect(await control.evaluate((el) => getComputedStyle(el).fontFamily)).not.toMatch(/caveat/i);
  }
  // The score is in the look's font too.
  const score = game(page).locator("p:has(small) b");
  expect(await score.evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/caveat/i);

  // A try that is refused shows why: the last try, kept clear with the rest. Before any try its slip is empty but still
  // there for a screen reader: a live region that was hidden when its text arrives is not read out by some of them
  // (docs/milestones/M14-14b-21-screen-readers.md).
  const box = page.getByLabel("Your word");
  expect(await game(page).locator('p[role="status"]:empty').evaluateAll((slips) => slips.map((el) => getComputedStyle(el).visibility))).toEqual(["visible"]);
  await box.fill("zzzqqqzz");
  await box.press("Enter");
  const reason = game(page).getByRole("status").filter({ hasText: "Not in the dictionary." });
  await expect(reason).toBeVisible();
  await expectUncovered(look(page), [letters, score, page.getByRole("timer"), box, reason, game(page).getByText("Letters used: 0 of 26"), tryButton]);
  expect(await lowInBoth(page)).toEqual(NONE_LOW);

  // A word: its sentence and Next, with the look's own motion.
  await page.waitForTimeout(600);
  await box.fill("adkb");
  await box.press("Enter");
  const next = game(page).getByRole("button", { name: "Next", exact: true });
  await expect(next).toBeVisible();
  await expect(look(page)).toHaveCount(1);
  expect(await moving(page)).toBeGreaterThan(0);
  await expectUncovered(look(page), [game(page).locator("p:not([role='status'])", { hasText: "You played adkb" }), score, game(page).getByText("Letters used: 4 of 26"), next]);
  expect(await lowInBoth(page)).toEqual(NONE_LOW);

  // With Reduce motion on, the same moment has nothing moving (WCAG 2.2 2.3.3).
  await page.emulateMedia({ reducedMotion: "reduce" });
  await next.click();
  await expect(game(page).getByText("dm", { exact: true })).toBeVisible();
  expect(await moving(page)).toBe(0);
  await box.fill("zzzqqqzz");
  await box.press("Enter");
  await expect(game(page).getByRole("status").filter({ hasText: "Not in the dictionary." })).toBeVisible();
  expect(await moving(page)).toBe(0);
  await page.waitForTimeout(600);
  await box.fill("admb");
  await box.press("Enter");
  await expect(next).toBeVisible();
  expect(await moving(page)).toBe(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });

  // The other five rounds run out in the database, as play2.e2e.ts's do.
  for (let round = 3; round <= 7; round++) {
    await next.click();
    await expect(page.getByText(`Round ${round} of 7`)).toBeVisible();
    await runOut();
    await box.fill("adkb");
    await box.press("Enter");
    await expect(game(page).locator("p:not([role='status'])", { hasText: "Time's up." })).toBeVisible();
  }
  expect(await lowInBoth(page)).toEqual(NONE_LOW);

  // The result.
  await game(page).getByRole("button", { name: "See results", exact: true }).click();
  const heading = game(page).getByRole("heading", { name: "Your score" });
  await expect(heading).toBeVisible();
  await expect(look(page)).toHaveCount(1);
  await expect(look(page).getByRole("heading", { name: "Your score" })).toBeVisible();
  await expectUncovered(look(page), [heading, game(page).getByText(/^\d+ points$/), game(page).getByRole("definition").last(), game(page).getByRole("list", { name: "Your rounds" })]);
  expect(await lowInBoth(page)).toEqual(NONE_LOW);

  // The rounds' words start at one edge and their points end at one, at every size; the score and the rounds are side by
  // side once the card is wide, and one under the other before that (the human, 2026-12-25: "the unused space").
  const rounds = game(page).getByRole("list", { name: "Your rounds" });
  const points = rounds.getByRole("img", { name: /^\d+ points$/ });
  const size = page.viewportSize()!;
  for (const [width, beside] of [[size.width, false], [1920, true]] as const) {
    await page.setViewportSize({ width, height: size.height });
    await expect(points).toHaveCount(2);
    const ends = await points.evaluateAll((all) => all.map((el) => Math.round(el.getBoundingClientRect().right)));
    const starts = await rounds.locator("b").evaluateAll((all) => all.map((el) => Math.round(el.getBoundingClientRect().left)));
    expect([new Set(ends).size, new Set(starts).size]).toEqual([1, 1]);
    const [score, list] = [(await game(page).getByRole("definition").last().boundingBox())!, (await rounds.boundingBox())!];
    expect(list.x > score.x + score.width).toBe(beside);
  }
  await page.setViewportSize(size);

  // Every font came from the app's own host, and Fragments' screens asked for one more than Today had: the look's.
  const host = new URL(localStack().appUrl).host;
  expect([...fonts].map((url) => new URL(url).host).filter((from) => from !== host)).toEqual([]);
  expect(fonts.size - before).toBe(1);
});

// A guest's game is the same screen (src/app/guest-game.tsx), so it wears the look too.
test("a guest's Fragments wears the doodle", { tag: "@visual" }, async ({ page }) => {
  await addDay();
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto(SUBSTRINGS.path);
  await expect(look(page).getByRole("button", { name: "Start", exact: true })).toBeVisible();
  expect(await lowInBoth(page)).toEqual(NONE_LOW);
  await look(page).getByRole("button", { name: "Start", exact: true }).click();
  await expect(look(page).getByText("dk", { exact: true })).toBeVisible();
  expect(await lowInBoth(page)).toEqual(NONE_LOW);
});
