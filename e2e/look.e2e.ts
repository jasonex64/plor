// The Filled kit (docs/milestones/M30-filled-kit.md; the human, 2026-12-24: "yeah ets do filled"), read from computed
// styles on real elements: round corners, a grey fill on a button in place of an outline, an outline only on a box you
// type in, the main button on a darker edge of its own colour, and hairlines on the tab bar and the sidebar. Buttons
// press down unless the player asks for less motion. Since 14b-10a (docs/milestones/M14-14b-10-calm-and-alive.md, answer
// 3) only what can be pressed has a shadow: cards, stats and the current tab or sub-tab are flat (calm.e2e.ts).
import { expect, test, type Locator, type Page } from "@playwright/test";
import { Pool } from "pg";
import { RUN, signInAndPick } from "./players";
import { GAME } from "../src/platform/game";
import { removePuzzle, todayPuzzle, tomorrowWarning, type TodayPuzzle } from "./puzzle";
import { localStack } from "../scripts/slot.ts";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });
// Today's banner shows the day's facts only when there is a day: the fixture day, removed again after.
let puzzle: TodayPuzzle;

test.beforeAll(async () => {
  puzzle = await todayPuzzle(DB);
});

test.afterAll(async () => {
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await removePuzzle(DB, puzzle);
  await DB.end();
});

const CLEAR = "rgba(0, 0, 0, 0)";

// A colour slot of the theme, as the browser computes it.
const slot = (page: Page, name: string) =>
  page.evaluate((name) => {
    const probe = document.createElement("span");
    probe.style.color = `var(${name})`;
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  }, name);
const ink = (page: Page) => slot(page, "--text");

const look = (el: Locator) =>
  el.evaluate((node) => {
    const s = getComputedStyle(node);
    return { border: `${s.borderTopWidth} ${s.borderTopColor}`, corners: s.borderTopLeftRadius, shadow: s.boxShadow };
  });

// Since M20 20b (docs/milestones/M20-design-rules-and-clean-up.md, answers 6 and 45) only the main action is raised; a
// link drawn as a button is flat: a grey fill, its 1.5px edge clear (Chromium draws it 1px wide on this 1x screen).
test("buttons, button links and fields take the kit's fill, corners and edge, in each theme", async ({ browser }) => {
  for (const colorScheme of ["light", "dark"] as const) {
    const page = await (await browser.newContext({ colorScheme })).newPage();
    await page.goto("/");
    // The form is behind the front page's Sign in button (M18, answer 32; M20 20n-7, answer 99).
    await page.getByRole("link", { name: "Sign in to see how your friends did", exact: true }).click();
    expect(await look(page.getByRole("button", { name: "Email me a sign-in code" }))).toEqual({
      border: `2px ${CLEAR}`,
      corners: "12px",
      shadow: `${await slot(page, "--under")} 0px 4px 0px 0px`,
    });
    const link = page.getByRole("link", { name: "About Plor" });
    expect(await look(link)).toEqual({ border: `1px ${CLEAR}`, corners: "12px", shadow: "none" });
    expect(await link.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(await slot(page, "--fill"));
    expect(await look(page.getByLabel("Email"))).toEqual({ border: `1px ${await slot(page, "--edge")}`, corners: "12px", shadow: "none" });
  }
});

test("a button presses down onto its shadow, and doesn't move under reduced motion", async ({ browser }) => {
  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    const page = await (await browser.newContext({ reducedMotion })).newPage();
    await page.goto("/");
    await page.getByRole("link", { name: "Sign in to see how your friends did", exact: true }).click();
    const button = page.getByRole("button", { name: "Email me a sign-in code" });
    // Since the front page offers each game to a guest (M18 18d), this button sits at the fold of the test's window:
    // a pointer pressed below the window's edge presses nothing.
    await button.scrollIntoViewIfNeeded();
    const box = (await button.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    const pressed = () => button.evaluate((el) => getComputedStyle(el).transform);
    if (reducedMotion === "reduce") expect(await pressed()).toBe("none");
    else await expect.poll(pressed).toBe("matrix(1, 0, 0, 1, 0, 4)");
    await page.mouse.up();
  }
});

test("the tab bar and the sidebar are ruled with a hairline, and the current item is a fill", async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  await page.goto("/");
  await signInAndPick(page, "lk");
  const line = await slot(page, "--line");
  const nav = page.getByRole("navigation", { name: "Main" });
  expect(await nav.evaluate((el) => `${getComputedStyle(el).borderTopWidth} ${getComputedStyle(el).borderTopColor}`)).toBe(`1px ${line}`);

  // The gear is an icon, not one of the kit's buttons: held down, it neither moves nor gains a shadow (14b-8a review).
  const gear = page.getByRole("button", { name: "Settings" });
  const box = (await gear.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  expect(await gear.evaluate((el) => [getComputedStyle(el).transform, getComputedStyle(el).boxShadow])).toEqual(["none", "none"]);
  await page.mouse.up();
  await page.keyboard.press("Escape");

  await page.setViewportSize({ width: 1440, height: 900 });
  expect(await nav.evaluate((el) => `${getComputedStyle(el).borderRightWidth} ${getComputedStyle(el).borderRightColor}`)).toBe(`1px ${line}`);
  const current = nav.getByRole("link", { name: "Today" });
  expect(await look(current)).toEqual({ border: `2px ${CLEAR}`, corners: "12px", shadow: "none" });
  expect(await current.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(CLEAR);
});

test("a card takes the kit's corners, flat with no outline, and a chip its soft fill", async ({ browser }) => {
  // From 768px: phones have no leaderboard card on Today (M16 16f-5, answer 19).
  const page = await (await browser.newContext({ viewport: { width: 768, height: 1024 } })).newPage();
  await page.goto("/");
  await signInAndPick(page, "lc");
  const card = page.getByRole("region", { name: "Leaderboard" });
  expect(await look(card)).toEqual({ border: `0px ${CLEAR}`, corners: "20px", shadow: "none" });
  // The card's date chip, once its scores have loaded.
  const chip = card.getByText(/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun) \d+ \w+$|^From /).first();
  await expect(chip).toBeVisible();
  // Soft-filled since M20 20n-9: the 1.5px edge is still there, clear (Chromium floors it to 1px), and the fill is the
  // theme's tint, not the card's.
  expect(await look(chip)).toEqual({ border: "1px rgba(0, 0, 0, 0)", corners: "999px", shadow: "none" });
  expect(await chip.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(await card.evaluate((el) => getComputedStyle(el).backgroundColor));
});

// Signed in, Today starts with the game: the introduction is gone (answer 12); since M20 20k-3 the game's card is white
// with its colour in a band (answer 54), so its chips are the kit's plain chip, soft-filled since 20n-9, their text in the ink; and with no
// friends Today says nothing of it, on a phone or from 768px: "Plor is better with friends" went from Today with the
// invite link (docs/milestones/M17-profiles-and-friend-requests.md, 17c, answer 34).
test("signed-in Today: no introduction, the banner's own chips, and no words about friends", async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  await page.goto("/");
  await signInAndPick(page, "lt");
  const banner = page.getByRole("region", { name: GAME.name, exact: true });
  const chip = banner.getByText("3 questions", { exact: true });
  await expect(chip).toBeVisible();
  await expect(page.getByText("Plor is a small site with three daily word games.")).toBeHidden();
  const color = await ink(page);
  expect(await chip.evaluate((el) => [getComputedStyle(el).color, getComputedStyle(el).borderTopColor])).toEqual([color, "rgba(0, 0, 0, 0)"]);

  // The feed has loaded, so a card that came after it would be there by now.
  await expect(page.getByRole("region", { name: "Feed" })).toBeVisible();
  await expect(page.getByText("Plor is better with friends")).toHaveCount(0);
  await page.setViewportSize({ width: 1440, height: 900 });
  const board = page.getByRole("region", { name: "Friends today" });
  await expect(board.getByRole("heading", { name: "Friends today" })).toBeVisible();
  await expect(board.locator('[data-loading]')).toHaveCount(0);
  await expect(page.getByText("Plor is better with friends")).toHaveCount(0);
  await expect(page.getByRole("main").getByRole("link", { name: "Find a player" })).toHaveCount(0);
});

// 14b-8c: Me's header card lays its avatar beside the name, the avatar has no ring, the totals are stats on their card (14b-15) and
// the days take the cells' corners; /streak's own rank is the tinted one. The header and the rank are scoped above the kit's card, which
// a production CSS order could otherwise let win (14b-8b review).
test("Me's header, totals and days, and /streak's own rank, in the kit", async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  await page.goto("/me");
  await signInAndPick(page, "lm");
  const header = page.getByText(/^Playing since /).locator("xpath=../..");
  await expect(header).toBeVisible();
  expect(await header.evaluate((el) => getComputedStyle(el).flexDirection)).toBe("row");
  expect(await look(header)).toEqual({ border: `0px ${CLEAR}`, corners: "20px", shadow: "none" });
  expect(await header.locator("[data-initial]").evaluate((el) => getComputedStyle(el).borderTopWidth)).toBe("0px");
  // 14b-15: the totals are cells on their card, centred, with a thin cross of --line between them; the card is
  // the screen's one tinted card (docs/milestones/M14-14b-15-stats-on-the-card.md, answers 1, 3, 5, 6 and 7).
  const totals = page.getByRole("region", { name: "All games" });
  const cells = totals.locator("dl > div");
  await expect(cells).toHaveCount(4);
  const line = await page.evaluate(() => {
    const probe = document.createElement("span");
    probe.style.color = "var(--line)";
    document.body.append(probe);
    const c = getComputedStyle(probe).color;
    probe.remove();
    return c;
  });
  const sides = (i: number) =>
    cells.nth(i).evaluate((el) => {
      const s = getComputedStyle(el);
      return { left: `${s.borderLeftWidth} ${s.borderLeftColor}`, top: `${s.borderTopWidth} ${s.borderTopColor}`, corners: s.borderTopLeftRadius, fill: s.backgroundColor, align: s.textAlign };
    });
  const none = "0px rgb(26, 26, 24)";
  expect(await sides(0)).toEqual({ left: none, top: none, corners: "0px", fill: "rgba(0, 0, 0, 0)", align: "center" });
  expect(await sides(1)).toMatchObject({ left: `1px ${line}`, top: none });
  expect(await sides(2)).toMatchObject({ left: none, top: `1px ${line}` });
  expect(await sides(3)).toMatchObject({ left: `1px ${line}`, top: `1px ${line}` });
  const tinted = await page.evaluate(() => {
    const probe = document.createElement("span");
    probe.style.backgroundColor = "var(--soft-card)";
    document.body.append(probe);
    const c = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return c;
  });
  const cards = await page.locator("main section").evaluateAll((all, soft) => all.filter((s) => getComputedStyle(s).backgroundColor === soft).map((s) => s.getAttribute("aria-label")), tinted);
  expect(cards).toEqual(["All games"]);
  expect(await page.getByRole("region", { name: "Calendar" }).locator("[data-date]").first().evaluate((el) => getComputedStyle(el).borderTopLeftRadius)).toBe("6px");

  await page.goto("/streak");
  const own = page.locator("li[aria-current]");
  await expect(own).toContainText("Your rank");
  expect(await own.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(tinted);
});

// 14b-8d: the admin area's current sub-tab is drawn as the sidebar's current item, a page's section is the kit's card,
// and the rail's warning row is written in the danger colour, not the ink (tomorrow isn't approved in this file).
test("the admin area's current sub-tab, a card and the rail's warning, in the kit", async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await page.goto("/");
  await signInAndPick(page, "la");
  await DB.query("insert into private.admin (user_id) select id from auth.users where email = $1", [`${RUN}-la@example.test`]);
  await page.goto("/admin/lists");
  const tab = page.getByRole("navigation", { name: "Admin" }).getByRole("link", { name: "Lists" });
  expect(await look(tab)).toEqual({ border: `2px ${CLEAR}`, corners: "12px", shadow: "none" });
  const card = page.getByRole("region", { name: "Researched questions" });
  await expect(card).toBeVisible();
  expect(await look(card)).toEqual({ border: `0px ${CLEAR}`, corners: "20px", shadow: "none" });
  const { what } = await tomorrowWarning(DB);
  const warning = page.getByRole("complementary", { name: "What needs you" }).getByRole("link", { name: new RegExp(what) });
  expect(await warning.evaluate((el) => getComputedStyle(el).color)).toBe(await slot(page, "--danger"));
});
