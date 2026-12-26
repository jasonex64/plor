// Offbeat as the sticker album (docs/milestones/M20-20o-game-looks.md, 20o-2; the look is docs/research/mocks/20m-3/
// e3-fancier-page-and-stickers.html): the clock game's start card, play screen and result each wear the look, marked
// data-look="album", in a light and a dark version by the theme's color-scheme; the question and the score are in the
// look's own font and the controls are not; the page is dressed up a step at a time as the run's points pass 100, 175
// and 250, and never undressed; each accepted answer leaves one small sticker of its tier, in the order given; no
// decoration covers what the player reads or presses; every text is at 4.5 to 1 in both versions; nothing moves for a
// player who asks for less motion; and the font comes from the app's own host, asked for only once an Offbeat screen
// is open. The day is the fixture's (src/test/answer-fixture.ts, as clock.e2e.ts): dog and bear are common, cat, fish and
// horse uncommon, horde rare; apple and banana common, kiwi and mango uncommon, cherry rare; red common.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { Pool } from "pg";
import { GAME } from "../src/platform/game";
import { answerBox, say } from "./game";
import { expectUncovered, lowContrast } from "./looks";
import { RUN, signInAndPick } from "./players";
import { removePuzzle, todayPuzzle } from "./puzzle";
import { localStack } from "../scripts/slot.ts";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });
let day: { created: string };

test.beforeAll(async () => {
  day = await todayPuzzle(DB);
});

test.afterAll(async () => {
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await DB.query("delete from private.guest_run where puzzle_date = $1::date", [day.created]);
  await removePuzzle(DB, day);
  await DB.end();
});

const look = (page: Page) => page.locator('[data-look="album"]').filter({ visible: true });
const step = (page: Page) => look(page).getAttribute("data-step");
// The row's small stickers, as their tiers, in the order they lie in the page.
const stickers = (page: Page) => look(page).locator('[data-album="sticker"]').evaluateAll((els) => els.map((el) => el.getAttribute("data-tier")));
const outcome = (page: Page) => page.getByRole("status", { name: "Last answer" });
// The first fill behind a thing: its own background colour or the nearest one around it.
const fillBehind = (thing: Locator) =>
  thing.evaluate((el) => {
    for (let at: Element | null = el; at; at = at.parentElement) {
      const colour = getComputedStyle(at).backgroundColor;
      if (colour !== "rgba(0, 0, 0, 0)") return colour;
    }
    return "none";
  });
const lightness = (rgb: string) => Math.max(...rgb.match(/\d+/g)!.slice(0, 3).map(Number));
// The texts under 4.5 to 1 in each version of the look, the device's light and dark standing for the themes' (a new
// player follows the device: Paper and Night), as fragments-look.e2e.ts reads them.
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
// What a run in play must keep clear of every decoration: the question, the score, the clock, the input, the last
// answer, the count and the main button, and the frame's own two buttons.
const kept = (page: Page, prompt: string, points: number, count: string, button: string) => [
  page.getByRole("heading", { name: prompt, exact: true }),
  page.getByText(`${points} points`, { exact: true }),
  page.getByRole("timer"),
  answerBox(page),
  outcome(page),
  page.getByText(count, { exact: true }),
  page.getByRole("button", { name: button, exact: true }),
  page.getByRole("button", { name: "How to play" }),
  page.getByRole("button", { name: "Back to Today" }),
];

test("Offbeat's start card, play screen and result wear the album, light and dark, its page a step fancier at 100, 175 and 250 points, a sticker for each answer and nothing covered", { tag: "@visual" }, async ({ page, browser }) => {
  test.slow();
  await page.emulateMedia({ colorScheme: "light" });
  const fonts = new Set<string>();
  page.on("request", (request) => {
    if (request.resourceType() === "font") fonts.add(request.url());
  });
  // Signed in through a page of its own, and the session carried over: the signed-out front page draws the live games'
  // tiles in Gochi Hand (M27 27c; src/app/live-games.tsx), the same file as this look's font, and the count below is of
  // what Today and Offbeat's screens ask for.
  const door = await browser.newContext();
  const entry = await door.newPage();
  await entry.goto("/");
  await signInAndPick(entry, "og");
  await expect(entry.getByRole("heading", { name: "Plor, Today" })).toBeVisible();
  await page.context().addCookies(await door.cookies());
  await door.close();
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Plor, Today" })).toBeVisible();
  // Today has asked for no font of the look's: the band of the card there wears the look in the app's own font (20o-3).
  await page.evaluate(() => document.fonts.ready);
  const before = fonts.size;

  // The start card: the look at step 0, its page light in a light theme and dark in a dark one.
  await page.goto(GAME.path);
  const start = page.getByRole("button", { name: "Start", exact: true });
  await expect(start).toBeVisible();
  await expect(look(page)).toHaveCount(1);
  await expect(look(page).getByRole("button", { name: "Start", exact: true })).toBeVisible();
  expect(await step(page)).toBe("0");
  const rules = page.getByText("Every answer adds time.");
  await expectUncovered(look(page), [start, page.getByRole("button", { name: "How to play" }), rules, page.getByText("3 questions, one clock."), page.getByRole("heading", { name: GAME.name, exact: true })], "data-album");
  const light = { page: await fillBehind(rules), cover: await fillBehind(look(page)) };
  await page.emulateMedia({ colorScheme: "dark" });
  const dark = { page: await fillBehind(rules), cover: await fillBehind(look(page)) };
  expect(lightness(light.page)).toBeGreaterThan(200);
  expect(lightness(dark.page)).toBeLessThan(80);
  expect(dark.cover).not.toBe(light.cover);
  expect(await lowInBoth(page)).toEqual(NONE_LOW);

  // The play screen. The run's clock is given ten minutes more in the database, so the checks below never race it;
  // the page reads the run again.
  await start.click();
  const question = page.getByRole("heading", { name: "Name an animal", exact: true });
  await expect(question).toBeVisible();
  await DB.query("update private.run set started_at = started_at + interval '10 minutes' where user_id = (select id from auth.users where email = $1)", [`${RUN}-og@example.test`]);
  await page.reload();
  await expect(question).toBeVisible();
  await expect(look(page)).toHaveCount(1);
  await expect(look(page).getByRole("heading", { name: "Name an animal", exact: true })).toBeVisible();
  expect(await step(page)).toBe("0");
  expect(await stickers(page)).toEqual([]);

  // The question and the score in the look's font, which the page has loaded; the controls in the app's own.
  await page.evaluate(() => document.fonts.ready);
  const family = (await look(page).evaluate((el) => getComputedStyle(el).getPropertyValue("--font-album"))).split(",")[0].trim();
  expect(family).toMatch(/gochi/i);
  const bare = (name: string) => name.replace(/["']/g, "");
  const firstFont = (thing: Locator) => thing.evaluate((el) => getComputedStyle(el).fontFamily.split(",")[0]);
  expect(bare(await firstFont(question))).toBe(bare(family));
  expect(bare(await firstFont(page.getByText("0 points", { exact: true })))).toBe(bare(family));
  expect(await page.evaluate((name) => [...document.fonts].some((face) => face.status === "loaded" && face.family.replace(/["']/g, "") === name), bare(family))).toBe(true);
  const next = page.getByRole("button", { name: "Next question", exact: true });
  for (const control of [next, answerBox(page), page.getByRole("button", { name: "How to play" }), page.getByRole("button", { name: "Back to Today" })]) {
    expect(await control.evaluate((el) => getComputedStyle(el).fontFamily)).not.toMatch(/gochi/i);
  }
  // The last answer's line is empty but still there for a screen reader: a live region hidden until its words arrive is
  // not read out by some of them (docs/milestones/M14-14b-21-screen-readers.md).
  expect(await outcome(page).evaluate((el) => [el.textContent, el.checkVisibility({ visibilityProperty: true })])).toEqual(["", true]);
  expect(await lowInBoth(page)).toEqual(NONE_LOW);

  // Step 0. An accepted answer leaves one sticker of its tier, coming in with the look's own motion.
  await say(page, "dog");
  await expect(outcome(page)).toHaveText("dogCommon+3 s+10 points");
  expect(await stickers(page)).toEqual(["common"]);
  expect(await moving(page)).toBeGreaterThan(0);
  expect(await step(page)).toBe("0");
  await expectUncovered(look(page), kept(page, "Name an animal", 10, "1 answer", "Next question"), "data-album");
  expect(await lowInBoth(page)).toEqual(NONE_LOW);
  // Text that names nothing and an answer already said leave none, and are read on the page.
  await say(page, "zzz qqq");
  await expect(outcome(page)).toHaveText("Not on the list");
  expect(await lowInBoth(page)).toEqual(NONE_LOW);
  await say(page, "dogs");
  await expect(outcome(page)).toHaveText("Already said");
  expect(await stickers(page)).toEqual(["common"]);

  // 95 points: still step 0.
  const steps: (string | null)[] = [];
  for (const [text, points] of [["cat", 35], ["fish", 60], ["horse", 85], ["bear", 95]] as const) {
    await say(page, text);
    await expect(page.getByText(`${points} points`, { exact: true })).toBeVisible();
    steps.push(await step(page));
  }
  expect(steps).toEqual(["0", "0", "0", "0"]);
  expect(await stickers(page)).toEqual(["common", "uncommon", "uncommon", "uncommon", "common"]);

  // Step 1 at 100 points: a rare answer takes the run to 145, and the page draws its doodles. The rare sticker has no
  // foil star yet.
  await say(page, "horde");
  await expect(page.getByText("145 points", { exact: true })).toBeVisible();
  await expect(outcome(page)).toContainText("Rare");
  expect(await step(page)).toBe("1");
  expect(await moving(page)).toBeGreaterThan(0);
  expect(await stickers(page)).toEqual(["common", "uncommon", "uncommon", "uncommon", "common", "rare"]);
  const foilOnRare = look(page).locator('[data-album="sticker"][data-tier="rare"] [data-album="foil-star"]');
  await expect(foilOnRare.filter({ visible: true })).toHaveCount(0);
  await expectUncovered(look(page), kept(page, "Name an animal", 145, "6 answers", "Next question"), "data-album");
  expect(await lowInBoth(page)).toEqual(NONE_LOW);

  // Next question: the stickers and the step stay, the run's own.
  await next.click();
  await expect(page.getByRole("heading", { name: "Name a fruit", exact: true })).toBeVisible();
  expect(await step(page)).toBe("1");
  expect((await stickers(page)).length).toBe(6);
  for (const [text, points] of [["apple", 155], ["banana", 165]] as const) {
    await say(page, text);
    await expect(page.getByText(`${points} points`, { exact: true })).toBeVisible();
    expect(await step(page)).toBe("1");
  }

  // Step 2 at 175 points.
  await say(page, "kiwi");
  await expect(page.getByText("190 points", { exact: true })).toBeVisible();
  expect(await step(page)).toBe("2");
  await expectUncovered(look(page), kept(page, "Name a fruit", 190, "3 answers", "Next question"), "data-album");
  expect(await lowInBoth(page)).toEqual(NONE_LOW);
  // The step is read from the run's points, so a reload shows the same page and the same stickers, with nothing
  // drawing itself on again.
  await page.reload();
  await expect(page.getByRole("heading", { name: "Name a fruit", exact: true })).toBeVisible();
  expect(await step(page)).toBe("2");
  expect(await stickers(page)).toEqual(["common", "uncommon", "uncommon", "uncommon", "common", "rare", "common", "common", "uncommon"]);
  await say(page, "mango");
  await expect(page.getByText("215 points", { exact: true })).toBeVisible();
  expect(await step(page)).toBe("2");

  // Step 3 at 250 points, with Reduce motion on: the page changes at once and nothing of the look moves (WCAG 2.2
  // 2.3.3). The row's rare stickers gain their foil star.
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
  await say(page, "cherry");
  await expect(page.getByText("265 points", { exact: true })).toBeVisible();
  expect(await step(page)).toBe("3");
  expect(await moving(page)).toBe(0);
  await expect(foilOnRare.filter({ visible: true })).toHaveCount(2);
  await expectUncovered(look(page), kept(page, "Name a fruit", 265, "5 answers", "Next question"), "data-album");
  expect(await lowInBoth(page)).toEqual(NONE_LOW);
  await say(page, "zzz qqq");
  await expect(outcome(page)).toHaveText("Not on the list");
  expect(await moving(page)).toBe(0);
  await page.emulateMedia({ reducedMotion: "no-preference", colorScheme: "light" });

  // The last question keeps the step: it never goes down in a run.
  await next.click();
  await expect(page.getByRole("heading", { name: "Name a color", exact: true })).toBeVisible();
  expect(await step(page)).toBe("3");
  await say(page, "red");
  await expect(page.getByText("275 points", { exact: true })).toBeVisible();
  expect(await step(page)).toBe("3");
  const all = ["common", "uncommon", "uncommon", "uncommon", "common", "rare", "common", "common", "uncommon", "uncommon", "rare", "common"];
  expect(await stickers(page)).toEqual(all);
  await expectUncovered(look(page), kept(page, "Name a color", 275, "1 answer", "Finish"), "data-album");

  // The result: the look at the step the run ended on, with the run's stickers.
  await page.getByRole("button", { name: "Finish", exact: true }).click();
  const heading = page.getByRole("heading", { name: "Your answers", exact: true });
  await expect(heading).toBeVisible();
  await expect(look(page)).toHaveCount(1);
  await expect(look(page).getByRole("heading", { name: "Your answers", exact: true })).toBeVisible();
  expect(await step(page)).toBe("3");
  expect(await stickers(page)).toEqual(all);
  const total = page.getByText("275 points", { exact: true });
  expect(bare(await firstFont(total))).toBe(bare(family));
  await expectUncovered(
    look(page),
    [heading, total, page.getByText("12 answers", { exact: true }), page.locator("#result").getByRole("button", { name: "Share", exact: true }), page.locator("#result > ol"), page.getByRole("timer"), page.getByRole("heading", { name: GAME.name, exact: true })],
    "data-album",
  );
  expect(await lowInBoth(page)).toEqual(NONE_LOW);

  // Every font came from the app's own host, and Offbeat's screens asked for one more than Today had: the look's.
  const host = new URL(localStack().appUrl).host;
  expect([...fonts].map((url) => new URL(url).host).filter((from) => from !== host)).toEqual([]);
  expect(fonts.size - before).toBe(1);
});

// A guest's game is the same screen (src/app/guest-game.tsx), so it wears the look too.
test("a guest's Offbeat wears the album", { tag: "@visual" }, async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto(GAME.path);
  await expect(look(page).getByRole("button", { name: "Start", exact: true })).toBeVisible();
  expect(await step(page)).toBe("0");
  expect(await lowInBoth(page)).toEqual(NONE_LOW);
  await look(page).getByRole("button", { name: "Start", exact: true }).click();
  await expect(look(page).getByRole("heading", { name: "Name an animal", exact: true })).toBeVisible();
  await say(page, "cat");
  expect(await stickers(page)).toEqual(["uncommon"]);
  expect(await lowInBoth(page)).toEqual(NONE_LOW);
});
