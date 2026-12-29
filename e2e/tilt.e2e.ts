// Tilt's screen at /play3 (docs/milestones/M28-letter-values.md, 28c) and its places on the rest of the site (28d), on a day and words of this test's own, as no dictionary is
// loaded on CI: a whole run (each arrow, a refusal, notes, a reload in the middle, the win), what each screen says to a
// screen reader, and the look, light and dark: contrast, its font, and nothing raised but what can be pressed.
import { expect, test, type Page } from "@playwright/test";
import { Pool } from "pg";
import { LETTER_VALUES } from "../src/platform/game";
import { expectFlat, expectUncovered, lowContrast } from "./looks";
import { RUN, commentBox, postButton, signInAndPick } from "./players";
import { localStack } from "../scripts/slot.ts";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });
// The key table is granted to no role, so the day is written as the local superuser.
const ADMIN = new Pool({ connectionString: localStack().adminDatabaseUrl, max: 1 });
// Every letter is worth 2, but z 5 and q 9: "triangle" is 16.
const VALUES = { ...Object.fromEntries([..."abcdefghijklmnopqrstuvwxyz"].map((l) => [l, 2])), z: 5, q: 9 };
const WORDS = ["zqzqb", "zqqz", "zbzb", "zqa", "zan"];
let today = "";
const GUESSED = "insert into private.letter_guess (user_id, puzzle_date, guess_no, word_key, word, total) values ($1, $2::date, $3, $4, $4, $5)";

const game = (page: Page) => page.getByRole("region", { name: LETTER_VALUES.name, exact: true });
const look = (page: Page) => page.locator('[data-look="toy"]').filter({ visible: true });
const letter = (page: Page, l: string) => game(page).getByRole("button", { name: new RegExp(`^${l}, `) });
const guesses = (page: Page) => game(page).getByRole("list", { name: "Your guesses" }).getByRole("listitem");
const start = (page: Page) => game(page).getByRole("button", { name: "Start", exact: true });
// In the play frame only, so it tells the frame from the result.
const speaker = (page: Page) => game(page).getByRole("button", { name: "Sound", exact: true });
async function guess(page: Page, word: string): Promise<void> {
  const box = page.getByLabel("Your word");
  await box.fill(word);
  await box.press("Enter");
}
// The guess that ends a run, told with the page's timers stopped, so the frame it is told in stays until `leave`.
async function endWith(page: Page, word: string): Promise<void> {
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 60_000));
  await guess(page, word);
  await expect(page.getByLabel("Your word")).toHaveValue("");
  await page.clock.runFor(1200);
  await expect(page.getByLabel("Your word")).toHaveCount(0);
}
// The frame of a run just over: the title has the focus, nothing is to be pressed, and in 2.5 seconds the result is there by itself.
async function leave(page: Page): Promise<void> {
  const title = game(page).getByRole("heading", { name: LETTER_VALUES.name });
  await expect(title).toBeFocused();
  await expect(game(page).getByRole("button", { name: "Done", exact: true })).toHaveCount(0);
  await page.clock.runFor(2400);
  await expect(speaker(page)).toBeVisible();
  await page.clock.runFor(100);
  await expect(speaker(page)).toHaveCount(0);
  await expect(title).toBeFocused();
  await page.clock.resume();
}
// The 0.5 seconds between guesses.
const waited = () => ADMIN.query("with p as (update private.letter_guess set created_at = created_at - interval '1 second') update private.guest_letter_guess set created_at = created_at - interval '1 second'");
// The five misses that cost nothing, made by this player already, all too low.
const FREE = ["bb", "bbb", "bbbb", "bbbbb", "bbbbbb"].map((word): [string, number] => [word, word.length * 2]);
async function missed(name: string): Promise<void> {
  const { rows } = await ADMIN.query<{ id: string }>("select id from auth.users where email = $1", [`${RUN}-${name}@example.test`]);
  for (const [i, [word, total]] of FREE.entries()) await ADMIN.query(GUESSED, [rows[0].id, today, i + 1, word, total]);
  await waited();
}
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

  // The start: what to do, what a win earns and what a miss costs and gives (28k), and the day's word not shown yet.
  await page.goto(LETTER_VALUES.path);
  await expect(start(page)).toBeVisible();
  await expect(game(page).getByText("Every letter has a secret weight. Find a word that balances.")).toBeVisible();
  await expect(game(page).getByText("Win for 1,000 points. After 5 free misses, each miss costs 50 but shows you a letter.")).toBeVisible();
  await expect(page.getByText(/triangle/i)).toHaveCount(0);
  expect(await lowInBoth(page)).toEqual(NONE_LOW);
  await expectUncovered(look(page), [start(page), game(page).getByRole("button", { name: "How to play" }), game(page).getByText("Every letter has a secret weight.")], "data-toy");
  // As it opens the board comes level once; with Reduce motion on, nothing moves (WCAG 2.2 2.3.3).
  const moving = () => look(page).evaluate((el) => el.getAnimations({ subtree: true }).length);
  await page.reload();
  await expect(start(page)).toBeVisible();
  expect(await moving()).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await moving()).toBe(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });

  // The run: full screen, the day's word and its total on the board, the given letters fixed, the rest open to notes.
  await start(page).click();
  const board = game(page).getByRole("img", { name: /^triangle weighs 16\./ });
  await expect(board).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Main" })).toBeHidden();
  // The page's own column would lie over the letters.
  await expect(page.getByRole("heading", { name: "Feed", exact: true })).toHaveCount(0);
  await expect(game(page).getByText("★ 1000 points")).toBeVisible();
  await expect(game(page).getByText("5 free misses", { exact: true })).toBeVisible();
  await expect(letter(page, "a")).toHaveCount(0);
  await expect(game(page).getByRole("group", { name: "Letters" }).getByText("A 2", { exact: true })).toBeVisible();
  // The board names the goal, with nothing for the player's own yet, and the given letters are in the drawing too: "triangle"
  // has one N, the box under the bird the other.
  await expect(board.getByText("goal", { exact: true })).toBeVisible();
  await expect(board.getByText("16", { exact: true })).toBeVisible();
  await expect(board.getByText("?")).toHaveCount(0);
  await expect(board.getByText("N", { exact: true })).toHaveCount(2);
  expect(await page.evaluate(() => [...document.fonts].some((face) => face.status === "loaded" && /lilita/i.test(face.family)))).toBe(true);

  // Notes: two on Z, one on Q, then Z down to one, which the typed word's total takes in.
  await letter(page, "z").click();
  const marks = game(page).getByRole("group", { name: "Notes for z" });
  await expect(marks.getByRole("button")).toHaveCount(9);
  await marks.getByRole("button", { name: "4" }).click();
  await marks.getByRole("button", { name: "5" }).click();
  await expect(letter(page, "z")).toHaveAccessibleName("z, noted 4, 5");
  await page.getByLabel("Your word").fill("zat");
  await expect(board.getByText("4+", { exact: true })).toBeVisible();
  await marks.getByRole("button", { name: "4" }).click();
  await expect(board.getByText("9", { exact: true })).toBeVisible();
  // The player's own 5 on Z isn't drawn like the given 2 on the day's word's N, the last N drawn (the first is in the box).
  const drawn = (l: string) => board.getByText(l, { exact: true }).last().evaluate((el) => [...el.parentElement!.querySelectorAll("text, rect")].slice(-3).map((part) => [part.textContent, getComputedStyle(part).fill, getComputedStyle(part).strokeDasharray]));
  const [[ownPlate, , own], [givenPlate, , given]] = [await drawn("Z"), await drawn("N")];
  expect([own[0], given[0]]).toEqual(["5", "2"]);
  expect(own[1]).not.toBe(given[1]);
  expect([ownPlate[2] === "none", givenPlate[2] === "none"]).toEqual([false, true]);
  // The given letters have one colour, on a block's plate, in the box and on their keys, and today's word another.
  const fillOf = (l: string, at: "first" | "last") => board.getByText(l, { exact: true })[at]().evaluate((el) => getComputedStyle(el.parentElement!.querySelector("[class*=face]")!).fill);
  const key = await game(page).getByRole("group", { name: "Letters" }).getByText("N 2", { exact: true }).evaluate((el) => getComputedStyle(el).backgroundColor);
  expect([givenPlate[1], await fillOf("N", "first")]).toEqual([key, key]);
  expect(await fillOf("N", "last")).not.toBe(key);
  expect(await lowInBoth(page)).toEqual(NONE_LOW);

  // A text that isn't a word says so and costs nothing; then a guess too high and one too low.
  await guess(page, "zzzqqqzz");
  await expect(game(page).getByRole("status")).toHaveText("not a word");
  await expect(game(page).getByText("★ 1000 points")).toBeVisible();
  await guess(page, "zqzqb");
  await expect(guesses(page)).toHaveCount(1);
  await expect(guesses(page).first()).toHaveText("1 zqzqb 30");
  await expect(guesses(page).first().getByRole("img", { name: "too high" })).toBeVisible();
  await expect(game(page).getByRole("status")).toHaveText("zqzqb weighs 30, too high.");
  await expect(page.getByLabel("Your word")).toHaveValue("");
  await expect(page.getByLabel("Your word")).toBeFocused();
  await waited();
  await guess(page, "zbzb");
  await expect(guesses(page).last().getByRole("img", { name: "too low" })).toBeVisible();
  await expect(game(page).getByText("★ 1000 points")).toBeVisible();
  await expect(game(page).getByText("3 free misses", { exact: true })).toBeVisible();
  // Typed again, a word shows the total it was told, not what its letters add up to so far (human, 2026-12-27: "it should say 41
  // and not 31+"); a letter more and it is a new word.
  await page.getByLabel("Your word").fill("zqzqb");
  await expect(board.getByText("30", { exact: true })).toBeVisible();
  await page.getByLabel("Your word").fill("zqzqbe");
  await expect(board.getByText("30", { exact: true })).toHaveCount(0);
  await guess(page, "zqzqb");
  await expect(game(page).getByRole("status")).toHaveText("already tried");

  // Numbered as they were made; by length the shortest is first and keeps its number.
  await expect(guesses(page)).toHaveText(["1 zqzqb 30", "2 zbzb 14"]);
  const sort = game(page).getByRole("radiogroup", { name: "Sort guesses" });
  await sort.getByText("By length").click();
  await expect(guesses(page)).toHaveText(["2 zbzb 14", "1 zqzqb 30"]);
  await sort.getByText("In order").click();
  await expect(guesses(page)).toHaveText(["1 zqzqb 30", "2 zbzb 14"]);
  expect(await lowInBoth(page)).toEqual(NONE_LOW);
  await expectFlat(look(page));
  expect(await sideways(page)).toBe(0);

  // A reload in the middle: the guesses from the server, the notes from this device.
  await page.reload();
  await expect(guesses(page)).toHaveCount(2);
  await expect(guesses(page).last()).toHaveText("2 zbzb 14");
  await expect(letter(page, "z")).toHaveAccessibleName("z, noted 5");

  // The win: level, every value shown, then the result by itself.
  await waited();
  await endWith(page, "zqa");
  await expect(guesses(page).last().getByRole("img", { name: "balanced" })).toBeVisible();
  await expect(page.getByLabel("Your word")).toHaveCount(0);
  await expect(game(page).getByRole("group", { name: "Letters" }).getByText("Q 9", { exact: true })).toBeVisible();
  await expect(game(page).getByRole("group", { name: "Letters" }).getByRole("button")).toHaveCount(0);
  await expect(game(page).getByText("★ 1000 points")).toBeVisible();
  await expect(game(page).getByText(/free miss/)).toHaveCount(0);
  expect(await lowInBoth(page)).toEqual(NONE_LOW);
  await leave(page);
  await expect(page.getByRole("link", { name: "Today" }).filter({ visible: true }).first()).toBeVisible();
  await expect(guesses(page)).toHaveCount(3);
  expect(await lowInBoth(page)).toEqual(NONE_LOW);

  // Opened again it is the result at once, and every font came from the app.
  await page.reload();
  await expect(guesses(page)).toHaveCount(3);
  await expect(speaker(page)).toHaveCount(0);
  expect([...fonts]).toEqual([new URL(localStack().appUrl).host]);
});

// After the free misses (28f). B is told by the free misses' totals, so "zqzqb" reveals Z or Q, as the day has it, and its total tells the other.
test("a miss after the free ones costs points and reveals a letter, which can't be noted any more", { tag: "@visual" }, async ({ page }, info) => {
  await addDay();
  const name = `tiltr${info.project.name[0]}`;
  await page.goto("/");
  await signInAndPick(page, name);
  await page.goto(LETTER_VALUES.path);
  await start(page).click();
  await expect(page.getByLabel("Your word")).toBeVisible();
  await missed(name);
  await page.reload();
  await expect(guesses(page)).toHaveCount(5);
  await expect(game(page).getByText("★ 1000 points")).toBeVisible();
  await expect(game(page).getByText(/free miss/)).toHaveCount(0);
  await expect(game(page).getByText("15 guesses left", { exact: true })).toBeVisible();
  // Said as the last free miss is used, before the first that costs (28k).
  await expect(game(page).getByText("Now each miss costs 50 points but shows you a letter.")).toBeVisible();

  await letter(page, "z").click();
  const marks = game(page).getByRole("group", { name: "Notes for z" });
  await marks.getByRole("button", { name: "4" }).click();
  await guess(page, "zqzqb");
  await expect(guesses(page)).toHaveCount(6);
  await expect(game(page).getByText("★ 950 points")).toBeVisible();
  await expect(game(page).getByText(/Now each miss/)).toHaveCount(0);
  await expect(game(page).locator("p[aria-hidden=true]", { hasText: /^−50 points, (Z|Q) is worth/ })).toBeVisible();
  await expect(game(page).getByRole("status")).toHaveText(/^zqzqb weighs 30, too high\. −50 points, (Z is worth 5, Q is worth 9|Q is worth 9, Z is worth 5)$/);
  // A refused word costs nothing, so the cost isn't said over it.
  await guess(page, "zzzqqqzz");
  await expect(game(page).getByRole("status")).toHaveText("not a word");
  await expect(game(page).getByText(/−50 points/)).toHaveCount(0);
  // Kept in the list, and on the letter's key in place of the note.
  const kept = /^6 zqzqb revealed (Z 5|Q 9) 30\s*$/;
  await expect(guesses(page).last()).toHaveText(kept);
  await expect(game(page).getByRole("group", { name: "Letters" }).getByText("Z 5", { exact: true })).toBeVisible();
  await expect(letter(page, "z")).toHaveCount(0);
  await expect(marks).toHaveCount(0);
  // The next word's total takes it in, as a real value and not a note.
  await page.getByLabel("Your word").fill("za");
  await expect(game(page).getByRole("img", { name: /^triangle weighs 16\./ }).getByText("7", { exact: true })).toBeVisible();
  expect(await lowInBoth(page)).toEqual(NONE_LOW);
  await expectFlat(look(page));
  expect(await sideways(page)).toBe(0);

  await page.reload();
  await expect(guesses(page).last()).toHaveText(kept);
  await expect(game(page).getByRole("group", { name: "Letters" }).getByText("Z 5", { exact: true })).toBeVisible();
});

// The last guess (28j), with nineteen made already.
test("the last guess ends the run, for no points, and shows what every letter was worth", { tag: "@visual" }, async ({ page }, info) => {
  await addDay();
  const name = `tiltx${info.project.name[0]}`;
  await page.goto("/");
  await signInAndPick(page, name);
  await page.goto(LETTER_VALUES.path);
  await start(page).click();
  await expect(page.getByLabel("Your word")).toBeVisible();
  const { rows } = await ADMIN.query<{ id: string }>("select id from auth.users where email = $1", [`${RUN}-${name}@example.test`]);
  for (let n = 1; n <= 19; n++) await ADMIN.query(GUESSED, [rows[0].id, today, n, "b".repeat(n + 8), (n + 8) * 2]);
  await waited();
  await page.reload();
  await expect(guesses(page)).toHaveCount(19);
  await expect(game(page).getByText("1 guess left", { exact: true })).toBeVisible();
  await expect(game(page).getByText("★ 300 points")).toBeVisible();

  await endWith(page, "zqzqb");
  await expect(game(page).getByRole("status")).toHaveText("zqzqb weighs 30, too high. Out of guesses. Here is what every letter was worth.");
  await expect(guesses(page)).toHaveCount(20);
  await expect(game(page).getByText("★ 0 points")).toBeVisible();
  await expect(game(page).getByText(/−50 points/)).toHaveCount(0);
  await expect(game(page).getByText(/guess(es)? left/)).toHaveCount(0);
  await expect(page.getByLabel("Your word")).toHaveCount(0);
  await expect(game(page).getByRole("group", { name: "Letters" }).getByText("Q 9", { exact: true })).toBeVisible();
  expect(await lowInBoth(page)).toEqual(NONE_LOW);
  await expectFlat(look(page));
  expect(await sideways(page)).toBe(0);
  await leave(page);
  await expect(page.getByRole("button", { name: "Share", exact: true })).toBeVisible();

  // Finished on Today as well.
  await page.goto("/");
  await expect(game(page).getByText("Out of guesses", { exact: true })).toBeVisible();
  await expect(game(page).getByText("0 points", { exact: true })).toBeVisible();
  await expect(game(page).getByRole("link", { name: "Result", exact: true })).toBeVisible();
});

// What the totals already tell (28h): "zqzqb" less "zqqz" is B, though Z and Q aren't known; then "zan", whose A and N are given, is
// Z, which leaves only Q in both of the others.
test("a letter the totals give away fills itself in, and says so", { tag: "@visual" }, async ({ page }, info) => {
  await addDay();
  await page.goto("/");
  await signInAndPick(page, `tiltw${info.project.name[0]}`);
  await page.goto(LETTER_VALUES.path);
  await start(page).click();
  const keys = game(page).getByRole("group", { name: "Letters" });
  const status = game(page).getByRole("status");
  await guess(page, "zqqz");
  await expect(status).toHaveText("zqqz weighs 28, too high.");
  await waited();
  await guess(page, "zqzqb");
  await expect(status).toHaveText("zqzqb weighs 30, too high. B is worth 2");
  await expect(keys.getByText("B 2", { exact: true })).toBeVisible();
  await expect(letter(page, "b")).toHaveCount(0);
  await expect(letter(page, "z")).toHaveAccessibleName("z, no notes");
  await waited();
  await guess(page, "zan");
  await expect(status).toHaveText("zan weighs 9, too low. Z is worth 5, Q is worth 9");
  // Shown over the board, not under the word box.
  const said = game(page).locator("p[aria-hidden=true]", { hasText: "Z is worth 5, Q is worth 9" });
  await expect(said).toBeVisible();
  const [line, board] = [(await said.boundingBox())!, (await game(page).getByRole("img", { name: /^triangle weighs 16\./ }).boundingBox())!];
  expect(line.y + line.height).toBeLessThanOrEqual(board.y);
  await expect(keys.getByText("Q 9", { exact: true })).toBeVisible();
  // The next word's total takes them in.
  await page.getByLabel("Your word").fill("zq");
  await expect(game(page).getByRole("img", { name: /^triangle weighs 16\./ }).getByText("14", { exact: true })).toBeVisible();
  expect(await lowInBoth(page)).toEqual(NONE_LOW);
  await expectFlat(look(page));

  await page.reload();
  await expect(guesses(page)).toHaveCount(3);
  await expect(keys.getByText("Z 5", { exact: true })).toBeVisible();
});

// While it waits for a guess (28h). Reduce motion's stillness is the next test's.
test("the bird looks around while the board waits, and watches the word while one is typed", { tag: "@visual" }, async ({ page }, info) => {
  await addDay();
  await page.goto("/");
  await signInAndPick(page, `tilti${info.project.name[0]}`);
  await page.goto(LETTER_VALUES.path);
  await start(page).click();
  const idle = () => look(page).evaluate((el) => [...new Set(el.getAnimations({ subtree: true }).filter((a) => a.effect!.getComputedTiming().iterations === Infinity).map((a) => (a as CSSAnimation).animationName.replace(/^.*(glance|blink|roll).*$/, "$1")))].sort());
  await expect(page.getByLabel("Your word")).toBeVisible();
  expect(await idle()).toEqual(["blink", "glance", "roll"]);
  await page.getByLabel("Your word").fill("z");
  await expect.poll(idle).toEqual([]);
  await page.getByLabel("Your word").fill("");
  await expect.poll(idle).toEqual(["blink", "glance", "roll"]);
});

test("the board turns with a guess, and not at all with Reduce motion on", { tag: "@visual" }, async ({ page }, info) => {
  await addDay();
  await page.goto("/");
  await signInAndPick(page, `tiltm${info.project.name[0]}`);
  await page.goto(LETTER_VALUES.path);
  await start(page).click();
  // The bird's idling goes on whatever the board does (the test before), so it counts only with Reduce motion on.
  const moving = () => look(page).evaluate((el) => el.getAnimations({ subtree: true }).map((a) => a.effect!.getComputedTiming().iterations));
  await guess(page, "zbzb");
  await expect(guesses(page)).toHaveCount(1);
  expect((await moving()).filter((times) => times !== Infinity).length).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await waited();
  await guess(page, "zqzqb");
  await expect(guesses(page)).toHaveCount(2);
  expect(await moving()).toEqual([]);
});

// The beat between a word landing and its total (28e), with the page's clock held so nothing depends on how fast it runs.
test("a word that counts lands and holds its breath before its total shows, unless the next word is typed or motion is reduced", { tag: "@visual" }, async ({ page }, info) => {
  await addDay();
  await page.goto("/");
  await signInAndPick(page, `tiltb${info.project.name[0]}`);
  await page.clock.install();
  await page.goto(LETTER_VALUES.path);
  await start(page).click();
  const box = page.getByLabel("Your word");
  await expect(box).toBeVisible();
  await page.clock.pauseAt(new Date(Date.now() + 60_000));

  await guess(page, "zbzb");
  await expect(box).toHaveValue("");
  const board = game(page).getByRole("img", { name: "triangle weighs 16.", exact: true });
  await expect(board.getByText("Z", { exact: true })).toHaveCount(2);
  await expect(guesses(page)).toHaveCount(0);
  await expect(game(page).getByRole("status")).toHaveText("");
  // Level, whatever it weighs.
  await expect(board.locator("g[style*='rotate']").first()).toHaveAttribute("style", /rotate\(0deg\)/);
  await expect(board.getByText("14", { exact: true })).toHaveCount(0);
  await page.clock.runFor(1200);
  await expect(guesses(page)).toHaveCount(1);
  await expect(game(page).getByRole("status")).toHaveText("zbzb weighs 14, too low.");

  // After a refusal the wait says nothing, not the guess before; and typing the next word tells the last one's total at once.
  await waited();
  await guess(page, "zbzb");
  await expect(game(page).getByRole("status")).toHaveText("already tried");
  await guess(page, "zqzqb");
  await expect(box).toHaveValue("");
  await expect(game(page).getByRole("status")).toHaveText("");
  await expect(guesses(page)).toHaveCount(1);
  await box.fill("z");
  await expect(guesses(page)).toHaveCount(2);
  await expect(box).toHaveValue("z");

  // With Reduce motion on there is no wait: the win shows with the clock still held.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await waited();
  await guess(page, "zqa");
  await expect(guesses(page)).toHaveCount(3);
});

// The sounds (28g), as the page asks the browser for them: how long each recording is, and when it starts.
test("each letter typed taps, a word knocks in one block at a time whatever it weighs, the board creaks as it tips, and the speaker turns it all off", { tag: "@visual" }, async ({ page }, info) => {
  await addDay();
  await page.addInitScript(() => {
    const heard: { long: number; wait: number }[] = [];
    Object.assign(window, { heard });
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (when = 0, ...rest) {
      heard.push({ long: this.buffer!.duration, wait: when - this.context.currentTime });
      start.call(this, when, ...rest);
    };
  });
  // What was asked for since the last look: the knocks' waits in seconds, and how many creaks (0.8 seconds, a knock is 0.3).
  const heard = async () => {
    const all = await page.evaluate(() => (window as unknown as { heard: { long: number; wait: number }[] }).heard.splice(0));
    return { knocks: all.filter((s) => s.long < 0.5).map((s) => Math.round(s.wait * 100) / 100), creaks: all.filter((s) => s.long >= 0.5).length };
  };
  await page.goto("/");
  await signInAndPick(page, `tiltq${info.project.name[0]}`);
  const loaded = page.waitForResponse("**/sounds/tilt/creak.wav");
  await page.goto(LETTER_VALUES.path);
  await start(page).click();
  expect((await loaded).ok()).toBe(true);
  await expect(speaker(page)).toHaveAttribute("aria-pressed", "true");
  const box = page.getByLabel("Your word");
  await box.click();
  // The recordings are ready once a letter is heard.
  await expect(async () => {
    await box.fill("");
    await box.pressSequentially("z");
    expect((await heard()).knocks).toEqual([0]);
  }).toPass();
  await box.pressSequentially("qzqb");
  expect(await heard()).toEqual({ knocks: [0, 0, 0, 0], creaks: 0 });
  await box.press("Backspace");
  await box.fill("");
  expect(await heard()).toEqual({ knocks: [], creaks: 0 });

  // Two words of four letters, one too high and one too low: they land alike, then the board tips.
  const lands = [0.18, 0.25, 0.32, 0.39];
  await guess(page, "zqqz");
  await expect(guesses(page)).toHaveCount(1);
  const high = await heard();
  expect(high).toEqual({ knocks: [0, ...lands], creaks: 1 });
  await waited();
  await guess(page, "zbzb");
  await expect(guesses(page)).toHaveCount(2);
  expect(await heard()).toEqual(high);

  // A word that isn't one doesn't land.
  await waited();
  await guess(page, "zzzqqqzz");
  await expect(game(page).getByRole("status")).toHaveText("not a word");
  expect(await heard()).toEqual({ knocks: [0], creaks: 0 });

  // The next word typed before the total is told: the board waits under it and doesn't tip, so there is no creak.
  await guess(page, "zqzqb");
  await expect(box).toHaveValue("");
  await box.fill("z");
  await expect(guesses(page)).toHaveCount(3);
  expect((await heard()).creaks).toBe(0);

  // Off, and still off after a reload.
  await speaker(page).click();
  await expect(speaker(page)).toHaveAttribute("aria-pressed", "false");
  await page.reload();
  await expect(speaker(page)).toHaveAttribute("aria-pressed", "false");
  await box.click();
  await waited();
  await guess(page, "zan");
  await expect(guesses(page)).toHaveCount(4);
  expect(await heard()).toEqual({ knocks: [], creaks: 0 });

  // On again, it answers with one knock; a win knocks for both jumps and doesn't creak, and the result has no speaker.
  await speaker(page).click();
  expect(await heard()).toEqual({ knocks: [0], creaks: 0 });
  await waited();
  await guess(page, "zqa");
  await expect(guesses(page)).toHaveCount(5);
  const win = await heard();
  expect(win.creaks).toBe(0);
  expect(win.knocks).toHaveLength(1 + 3 + 2 * 4);
  await expect(speaker(page)).toHaveCount(0);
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
  const board = game(page).getByRole("img", { name: "triangle weighs 16. zqa weighs 16, balanced." });
  await expect(board.getByText("Q", { exact: true })).toBeVisible();
  await expect(board.getByText("B", { exact: true })).toHaveCount(0);

  // The next day in the same page, which the app keeps when the player leaves it: a new win is told in the frame too. The day is
  // changed in the server's answers, as the database's can't be.
  const tomorrow = "2099-01-01";
  const next = { date: tomorrow, status: "in_progress", top: 9, clue: "triangle", target: 16, given: { a: 2, n: 2, t: 2 }, guesses: [], points: 1000, values: null };
  await page.route("**/api/letter-values", (route) => route.fulfill({ json: { ok: true, run: next } }));
  await page.unroute("**/api/letter-values/guess");
  await page.route("**/api/letter-values/guess", (route) => route.fulfill({ json: { ok: true, outcome: "counted", run: { ...next, status: "won", guesses: [{ word: "zqa", total: 16, revealed: null }], values: VALUES } } }));
  await page.getByRole("link", { name: "Today" }).filter({ visible: true }).first().click();
  // Both pages carry the heading "Today", so the address says which it is.
  await expect(page).toHaveURL(new URL("/", localStack().appUrl).href);
  await expect(game(page)).toBeHidden();
  await page.goBack();
  await expect(box).toBeVisible();
  await guess(page, "zqa");
  await expect(guesses(page)).toHaveCount(1);
  await expect(speaker(page)).toBeVisible();
  await expect(speaker(page)).toHaveCount(0);
});

// A friend's run with these guesses, written with the rules off; returns their ID.
async function friendPlayed(viewer: string, name: string, guessed: [string, number][]): Promise<string> {
  const client = await ADMIN.connect();
  try {
    await client.query("begin");
    await client.query("set local session_replication_role = replica");
    const { rows } = await client.query<{ id: string }>("insert into auth.users (id, email) values (gen_random_uuid(), $1) returning id", [`${RUN}-${name}@example.test`]);
    const friend = rows[0].id;
    await client.query("insert into private.profile (user_id, username) values ($1, $2)", [friend, `${name}${RUN}`]);
    await client.query("insert into private.friendship (user_a, user_b) select least(id, $1::uuid), greatest(id, $1::uuid) from auth.users where email = $2", [friend, `${RUN}-${viewer}@example.test`]);
    await client.query("insert into private.run (user_id, game_id, puzzle_date) values ($1, $2, $3::date)", [friend, LETTER_VALUES.id, today]);
    for (const [i, [word, total]] of guessed.entries()) await client.query(GUESSED, [friend, today, i + 1, word, total]);
    await client.query("commit");
    return friend;
  } finally {
    client.release();
  }
}

test("a player's run shows on Today, the leaderboard, the live board, the feed, its comments, its share text and Me", { tag: "@visual" }, async ({ page }, info) => {
  test.slow();
  await addDay();
  const name = `tilte${info.project.name[0]}`;
  const friend = `tiltf${info.project.name[0]}`;
  await page.goto("/");
  await signInAndPick(page, name);
  await friendPlayed(name, friend, [...FREE, ["zbzb", 14], ["zqa", 16]]);
  await page.reload();
  const card = game(page);

  // Today's card: Play, then Continue while the run is open. Nothing of the day's word or the friend's shows yet.
  await expect(card.getByText("Find a word that balances", { exact: true })).toBeVisible();
  await expect(card.getByRole("button", { name: "How to play" })).toBeVisible();
  const feed = page.getByRole("region", { name: "Feed", exact: true }).filter({ visible: true }).getByRole("article");
  await expect(page.getByText("No comments yet.", { exact: true }).filter({ visible: true })).toBeVisible();
  await expect(page.getByText(/triangle|zqa/i)).toHaveCount(0);
  await card.getByRole("link", { name: "Play", exact: true }).click();
  await start(page).click();
  await expect(page.getByLabel("Your word")).toBeVisible();
  await missed(name);
  await guess(page, "zqzqb");
  await expect(guesses(page)).toHaveCount(6);
  await page.goto("/");
  await expect(card.getByText("6 guesses so far", { exact: true })).toBeVisible();
  await card.getByRole("link", { name: "Continue", exact: true }).click();
  await waited();
  await guess(page, "zbzb");
  await expect(guesses(page)).toHaveCount(7);
  await waited();
  await guess(page, "zqa");

  // The result, come by itself, has Share, whose text gives no word or total away, and the game's own comments, open now.
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.evaluate(() => Object.defineProperty(navigator, "share", { value: undefined }));
  await page.getByRole("button", { name: "Share", exact: true }).click();
  await expect(page.getByText("Copied", { exact: true })).toBeVisible();
  const day = new Date(`${today}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  // Windows' clipboard hands the line breaks back as CRLF (e2e/play2.e2e.ts).
  const copied = (await page.evaluate(() => navigator.clipboard.readText())).replaceAll("\r\n", "\n");
  expect(copied).toBe(`${LETTER_VALUES.name} · ${day}\n⬆️⬆️⬆️⬆️⬆️⬇️⬆️🟩 900\n${localStack().appUrl}/`);
  const thread = page.getByRole("region", { name: "Comments", exact: true });
  const body = `level at last ${RUN}`;
  await (await commentBox(thread)).fill(body);
  await postButton(thread).click();
  await expect(thread.getByText(body)).toBeVisible();
  expect(await sideways(page)).toBe(0);

  // Today again: the score and the guesses on the card, the comment in the feed, the friend ahead on the leaderboard.
  await page.goto("/");
  await expect(card.getByText("900 points", { exact: true })).toBeVisible();
  await expect(card.getByText("8 guesses", { exact: true })).toBeVisible();
  await expect(card.getByRole("link", { name: "Result", exact: true })).toHaveAttribute("href", LETTER_VALUES.path);
  // The comment alone, with the icon of the game its author finished (docs/milestones/M29-declutter.md).
  await expect(feed).toHaveCount(1);
  await expect(feed.filter({ hasText: body }).getByRole("img", { name: `Finished ${LETTER_VALUES.name}`, exact: true })).toBeVisible();
  await page.goto("/friends");
  const board = page.getByRole("region", { name: "Friends leaderboard", exact: true }).filter({ visible: true });
  await board.getByRole("radiogroup", { name: "Game", exact: true }).getByRole("radio", { name: LETTER_VALUES.name, exact: true }).check();
  await expect(board.getByRole("region", { name: "Today", exact: true }).getByRole("listitem")).toHaveText([`${friend}${RUN}: 950 points`, `${name}${RUN} (you): 900 points`]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  // On the narrowest phone, 320px (WCAG 2.2 1.4.10), the four icons are on one line, in a strip at least 44px tall.
  const size = page.viewportSize()!;
  await page.setViewportSize({ width: 320, height: 640 });
  const choices = board.getByRole("radiogroup", { name: "Game", exact: true });
  const tops = await choices.locator("label").evaluateAll((labels) => labels.map((label) => label.getBoundingClientRect()).map((box) => box.top));
  expect(tops).toHaveLength(4);
  expect(new Set(tops).size).toBe(1);
  expect((await choices.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.setViewportSize(size);

  // Friends today, live now the player has finished too: a friend still playing has no icon lit until their word balances.
  const other = `tiltg${info.project.name[0]}`;
  const playing = await friendPlayed(name, other, [["zbzb", 14]]);
  await page.reload();
  const live = page.getByRole("region", { name: "Friends today", exact: true });
  const row = live.locator(":scope > ul > li").filter({ hasText: `${other}${RUN}` });
  await expect(row.getByRole("img", { name: "No game finished yet", exact: true })).toBeVisible();
  await ADMIN.query(GUESSED, [playing, today, 2, "zqa", 16]);
  await expect(row.getByRole("img", { name: `Finished ${LETTER_VALUES.name}`, exact: true })).toBeVisible();
  await expect(live).not.toContainText(/zbzb|zqa|points/);

  // Me: Tilt's card with its own colour block. The day's points come once it closes.
  await page.goto("/me");
  const me = game(page);
  await expect(me.getByRole("link", { name: `Open ${LETTER_VALUES.name}` })).toHaveAttribute("href", LETTER_VALUES.path);
  await expect(me.locator("dl")).toContainText("day played");
  await expect(me.locator(`svg[data-emblem='${LETTER_VALUES.id}']`)).toBeVisible();
});

test("a guest plays the same game, to a result with the peek and no Share", { tag: "@visual" }, async ({ page }) => {
  await addDay();
  await page.goto(LETTER_VALUES.path);
  await expect(page.getByRole("link", { name: "Sign in", exact: true })).toBeVisible();
  await start(page).click();
  await expect(game(page).getByRole("img", { name: /^triangle weighs 16\./ })).toBeVisible();
  await guess(page, "zqa");
  await expect(guesses(page).first().getByRole("img", { name: "balanced" })).toBeVisible();
  await expect(game(page).getByText("★ 1000 points")).toBeVisible();
  await expect(page.getByRole("link", { name: "Make an account", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Share", exact: true })).toHaveCount(0);
});
