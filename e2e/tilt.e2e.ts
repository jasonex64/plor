// Tilt's screen at /play3 (docs/milestones/M28-letter-values.md, 28c), on a day and words of this test's own, as no dictionary is
// loaded on CI: a whole run (each arrow, a refusal, notes, a reload in the middle, the win), what each screen says to a
// screen reader, and the look, light and dark: contrast, its font, and nothing raised but what can be pressed.
import { expect, test, type Page } from "@playwright/test";
import { Pool } from "pg";
import { LETTER_VALUES } from "../src/platform/game";
import { expectFlat, lowContrast } from "./looks";
import { RUN, signInAndPick } from "./players";
import { localStack } from "../scripts/slot.ts";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });
// The key table is granted to no role, so the day is written as the local superuser.
const ADMIN = new Pool({ connectionString: localStack().adminDatabaseUrl, max: 1 });
// Every letter is worth 2, but z 5 and q 9: "triangle" is 16.
const VALUES = { ...Object.fromEntries([..."abcdefghijklmnopqrstuvwxyz"].map((l) => [l, 2])), z: 5, q: 9 };
const WORDS = ["zqzqb", "zbzb", "zqa"];
let today = "";

const game = (page: Page) => page.getByRole("region", { name: LETTER_VALUES.name, exact: true });
const look = (page: Page) => page.locator('[data-look="toy"]').filter({ visible: true });
const letter = (page: Page, l: string) => game(page).getByRole("button", { name: new RegExp(`^${l}, `) });
const guesses = (page: Page) => game(page).getByRole("list", { name: "Your guesses" }).getByRole("listitem");
const start = (page: Page) => game(page).getByRole("button", { name: "Start", exact: true });
async function guess(page: Page, word: string): Promise<void> {
  const box = page.getByLabel("Your word");
  await box.fill(word);
  await box.press("Enter");
}
// The 0.5 seconds between guesses.
const waited = () => ADMIN.query("with p as (update private.letter_guess set created_at = created_at - interval '1 second') update private.guest_letter_guess set created_at = created_at - interval '1 second'");
// The texts under 4.5 to 1 with the device light, then dark (a new player's theme follows it).
async function lowInBoth(page: Page) {
  const low: Record<string, unknown> = {};
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await look(page).evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((moving) => (moving instanceof CSSTransition ? moving.finished : null))));
    low[scheme] = await lowContrast(look(page));
  }
  await page.emulateMedia({ colorScheme: "light" });
  return low;
}
const NONE_LOW = { light: [], dark: [] };
const sideways = (page: Page) => page.evaluate(() => [document.documentElement, ...document.querySelectorAll("[data-look] *")].filter((el) => el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX === "auto").length);

// Each test that plays adds the day itself, as a retry runs in a new worker, whose cleanup took it away.
async function addDay(): Promise<void> {
  const content = { format: 1, game_id: LETTER_VALUES.id, date: today, clue: "triangle", target: 16, given: { a: 2, n: 2, t: 2 } };
  await ADMIN.query("insert into private.puzzle (game_id, puzzle_date, content) values ($1, $2::date, $3) on conflict do nothing", [LETTER_VALUES.id, today, content]);
  await ADMIN.query("insert into private.letter_values_key (puzzle_date, letter_values) values ($1::date, $2) on conflict do nothing", [today, VALUES]);
}

test.beforeAll(async () => {
  today = (await DB.query<{ d: string }>("select private.today()::text as d")).rows[0].d;
  await ADMIN.query("insert into private.dictionary_word (word_key, spelling, plain) select w, w, w from unnest($1::text[]) as w on conflict do nothing", [WORDS]);
});

test.afterAll(async () => {
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await ADMIN.query("delete from private.guest_run where game_id = $1", [LETTER_VALUES.id]);
  await ADMIN.query("delete from private.puzzle where game_id = $1 and puzzle_date = $2::date", [LETTER_VALUES.id, today]);
  await ADMIN.query("delete from private.dictionary_word where word_key = any($1)", [WORDS]);
  await DB.end();
  await ADMIN.end();
});

test("a day with no puzzle says so", { tag: "@visual" }, async ({ page }, info) => {
  await page.goto("/");
  await signInAndPick(page, `tiltn${info.project.name[0]}`);
  await page.goto(LETTER_VALUES.path);
  await expect(game(page).getByText("There's no puzzle today.")).toBeVisible();
});

test("a player guesses, notes letters, reloads and finds it all there, and wins", { tag: "@visual" }, async ({ page }, info) => {
  test.slow();
  await addDay();
  await page.emulateMedia({ colorScheme: "light" });
  const fonts = new Set<string>();
  page.on("request", (request) => {
    if (request.resourceType() === "font") fonts.add(new URL(request.url()).host);
  });
  await page.goto("/");
  await signInAndPick(page, `tiltl${info.project.name[0]}`);
  await expect(page.getByRole("heading", { name: "Plor, Today" })).toBeVisible();

  // The start: two short sentences, and the day's word not shown yet.
  await page.goto(LETTER_VALUES.path);
  await expect(start(page)).toBeVisible();
  await expect(game(page).getByText("Every letter has a secret weight. Find a word that balances.")).toBeVisible();
  await expect(page.getByText(/triangle/i)).toHaveCount(0);
  expect(await lowInBoth(page)).toEqual(NONE_LOW);
  await expectFlat(look(page));

  // The run: full screen, the day's word and its total on the board, the given letters fixed, the rest open to notes.
  await start(page).click();
  const board = game(page).getByRole("img", { name: /^triangle weighs 16\./ });
  await expect(board).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Main" })).toBeHidden();
  // The page's own column would lie over the letters.
  await expect(page.getByRole("heading", { name: "Feed", exact: true })).toHaveCount(0);
  await expect(game(page).getByText("★ 1000 points")).toBeVisible();
  await expect(letter(page, "a")).toHaveCount(0);
  await expect(game(page).getByRole("group", { name: "Letters" }).getByText("A 2", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => [...document.fonts].some((face) => face.status === "loaded" && /lilita/i.test(face.family)))).toBe(true);

  // Notes: two on Z, one on Q, then Z down to one, which the typed word's total takes in.
  await letter(page, "z").click();
  const marks = game(page).getByRole("group", { name: "Notes for z" });
  await expect(marks.getByRole("button")).toHaveCount(9);
  await marks.getByRole("button", { name: "4" }).click();
  await marks.getByRole("button", { name: "5" }).click();
  await expect(letter(page, "z")).toHaveAccessibleName("z, noted 4, 5");
  await page.getByLabel("Your word").fill("zat");
  await expect(board.getByText("4+?", { exact: true })).toBeVisible();
  await marks.getByRole("button", { name: "4" }).click();
  await expect(board.getByText("9", { exact: true })).toBeVisible();

  // A text that isn't a word says so and costs nothing; then a guess too high and one too low.
  await guess(page, "zzzqqqzz");
  await expect(game(page).getByRole("status")).toHaveText("not a word");
  await expect(game(page).getByText("★ 1000 points")).toBeVisible();
  await guess(page, "zqzqb");
  await expect(guesses(page)).toHaveCount(1);
  await expect(guesses(page).first()).toHaveText("zqzqb 30");
  await expect(guesses(page).first().getByRole("img", { name: "too high" })).toBeVisible();
  await expect(game(page).getByRole("status")).toHaveText("zqzqb weighs 30, too high.");
  await expect(page.getByLabel("Your word")).toHaveValue("");
  await expect(page.getByLabel("Your word")).toBeFocused();
  await waited();
  await guess(page, "zbzb");
  await expect(guesses(page).first().getByRole("img", { name: "too low" })).toBeVisible();
  await expect(game(page).getByText("★ 900 points")).toBeVisible();
  await guess(page, "zqzqb");
  await expect(game(page).getByRole("status")).toHaveText("already tried");
  expect(await lowInBoth(page)).toEqual(NONE_LOW);
  await expectFlat(look(page));
  expect(await sideways(page)).toBe(0);

  // A reload in the middle: the guesses from the server, the notes from this device.
  await page.reload();
  await expect(guesses(page)).toHaveCount(2);
  await expect(guesses(page).first()).toHaveText("zbzb 14");
  await expect(letter(page, "z")).toHaveAccessibleName("z, noted 5");

  // The win: level, every value shown, Done to the page.
  await waited();
  await guess(page, "zqa");
  await expect(guesses(page).first().getByRole("img", { name: "balanced" })).toBeVisible();
  await expect(page.getByLabel("Your word")).toHaveCount(0);
  await expect(game(page).getByRole("group", { name: "Letters" }).getByText("Q 9", { exact: true })).toBeVisible();
  await expect(game(page).getByRole("group", { name: "Letters" }).getByRole("button")).toHaveCount(0);
  await expect(game(page).getByText("★ 900 points")).toBeVisible();
  const done = game(page).getByRole("button", { name: "Done", exact: true });
  await expect(done).toBeFocused();
  expect(await lowInBoth(page)).toEqual(NONE_LOW);
  await done.click();
  await expect(page.getByRole("link", { name: "Today" }).filter({ visible: true }).first()).toBeVisible();
  await expect(game(page).getByRole("heading", { name: LETTER_VALUES.name })).toBeFocused();
  await expect(guesses(page)).toHaveCount(3);
  expect(await lowInBoth(page)).toEqual(NONE_LOW);

  // Opened again it is the result at once, and every font came from the app.
  await page.reload();
  await expect(guesses(page)).toHaveCount(3);
  await expect(done).toHaveCount(0);
  expect([...fonts]).toEqual([new URL(localStack().appUrl).host]);
});

test("the board turns with a guess, and not at all with Reduce motion on", { tag: "@visual" }, async ({ page }, info) => {
  await addDay();
  await page.goto("/");
  await signInAndPick(page, `tiltm${info.project.name[0]}`);
  await page.goto(LETTER_VALUES.path);
  await start(page).click();
  const turning = () => look(page).evaluate((el) => el.getAnimations({ subtree: true }).length);
  await guess(page, "zbzb");
  await expect(guesses(page)).toHaveCount(1);
  expect(await turning()).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await waited();
  await guess(page, "zqzqb");
  await expect(guesses(page)).toHaveCount(2);
  expect(await turning()).toBe(0);
});

// What a slow line, a failure or another page can do to a guess.
test("a guess that is slow, sent twice, too quick, or fails, or whose run is gone, is handled", async ({ page }) => {
  await addDay();
  await page.goto("/");
  await signInAndPick(page, "tilts");
  await page.goto(LETTER_VALUES.path);
  await start(page).click();
  const box = page.getByLabel("Your word");

  // It fails: the error shows, and the word stays to send again.
  await page.route("**/api/letter-values/guess", (route) => route.fulfill({ status: 500, json: { ok: false, error: "internal" } }));
  await guess(page, "zbzb");
  await expect(game(page).getByRole("alert")).toBeVisible();
  await expect(box).toHaveValue("zbzb");
  await page.unroute("**/api/letter-values/guess");

  // Two Enters while the first is on its way send one guess.
  let sent = 0;
  await page.route("**/api/letter-values/guess", async (route) => {
    sent += 1;
    await new Promise((resolve) => setTimeout(resolve, 500));
    await route.continue();
  });
  await box.press("Enter");
  await box.press("Enter");
  await expect(guesses(page)).toHaveCount(1);
  await expect(game(page).getByRole("alert")).toHaveCount(0);
  expect(sent).toBe(1);

  // Inside the server's wait, held open here, the word stays too.
  await ADMIN.query("update private.letter_guess set created_at = now() + interval '1 minute'");
  await guess(page, "zqzqb");
  await expect(game(page).getByRole("status")).toHaveText("too quick, try again");
  await expect(box).toHaveValue("zqzqb");
  await expect(guesses(page)).toHaveCount(1);

  // The run is gone, as a guest's is after midnight: the page goes back to the start.
  await ADMIN.query("delete from private.run where game_id = $1 and user_id = (select id from auth.users where email = $2)", [LETTER_VALUES.id, `${RUN}-tilts@example.test`]);
  await box.press("Enter");
  await expect(start(page)).toBeVisible();

  // Typing on while the winning word is on its way doesn't put the new letters on the level board.
  await start(page).click();
  await guess(page, "zqa");
  await box.fill("bb");
  const done = game(page).getByRole("button", { name: "Done", exact: true });
  await expect(done).toBeVisible();
  const board = game(page).getByRole("img", { name: "triangle weighs 16. zqa weighs 16, balanced." });
  await expect(board.getByText("Q", { exact: true })).toBeVisible();
  await expect(board.getByText("B", { exact: true })).toHaveCount(0);
  await done.click();

  // The next day in the same page, which the app keeps when the player leaves it: a new win has its own Done. The day is
  // changed in the server's answers, as the database's can't be.
  const tomorrow = "2099-01-01";
  const next = { date: tomorrow, status: "in_progress", clue: "triangle", target: 16, given: { a: 2, n: 2, t: 2 }, guesses: [], points: 1000, values: null };
  await page.route("**/api/letter-values", (route) => route.fulfill({ json: { ok: true, run: next } }));
  await page.unroute("**/api/letter-values/guess");
  await page.route("**/api/letter-values/guess", (route) => route.fulfill({ json: { ok: true, outcome: "counted", run: { ...next, status: "won", guesses: [{ word: "zqa", total: 16 }], values: VALUES } } }));
  await page.getByRole("link", { name: "Today" }).filter({ visible: true }).first().click();
  // Both pages carry the heading "Today", so the address says which it is.
  await expect(page).toHaveURL(new URL("/", localStack().appUrl).href);
  await expect(game(page)).toBeHidden();
  await page.goBack();
  await expect(box).toBeVisible();
  await guess(page, "zqa");
  await expect(done).toBeFocused();
});

test("a guest plays the same game", { tag: "@visual" }, async ({ page }) => {
  await addDay();
  await page.goto(LETTER_VALUES.path);
  await expect(page.getByRole("link", { name: "Sign in", exact: true })).toBeVisible();
  await start(page).click();
  await expect(game(page).getByRole("img", { name: /^triangle weighs 16\./ })).toBeVisible();
  await guess(page, "zqa");
  await expect(guesses(page).first().getByRole("img", { name: "balanced" })).toBeVisible();
  await expect(game(page).getByText("★ 1000 points")).toBeVisible();
});
