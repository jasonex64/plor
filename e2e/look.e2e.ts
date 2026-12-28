// The Filled kit (docs/milestones/M30-filled-kit.md; the human, 2026-12-24: "yeah ets do filled"), read from computed
// styles on real elements: round corners, a grey fill on a button in place of an outline, an outline only on a box you
// type in, the main button on a darker edge of its own colour, and hairlines on the tab bar and the sidebar. Buttons
// press down unless the player asks for less motion. Since 14b-10a (docs/milestones/M14-14b-10-calm-and-alive.md, answer
// 3) only what can be pressed has a shadow: cards, stats and the current tab or sub-tab are flat (calm.e2e.ts).
import { expect, test, type Locator, type Page } from "@playwright/test";
import { Pool } from "pg";
import { RUN, signInAndPick } from "./players";
import { GAME } from "../src/platform/game";
import { removePuzzle, todayPuzzle, TOMORROW_WARNING, type TodayPuzzle } from "./puzzle";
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

test("the tab bar and the sidebar are not ruled off from the page, and the current item is a fill", async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  await page.goto("/");
  await signInAndPick(page, "lk");
  const nav = page.getByRole("navigation", { name: "Main" });
  // Fewer lines (M48): the bars take the page's own colour.
  expect(await nav.evaluate((el) => getComputedStyle(el).borderTopWidth)).toBe("0px");

  // The gear is an icon, not one of the kit's buttons: held down, it neither moves nor gains a shadow (14b-8a review).
  const gear = page.getByRole("button", { name: "Settings" });
  const box = (await gear.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  expect(await gear.evaluate((el) => [getComputedStyle(el).transform, getComputedStyle(el).boxShadow])).toEqual(["none", "none"]);
  await page.mouse.up();
  await page.keyboard.press("Escape");

  await page.setViewportSize({ width: 1440, height: 900 });
  expect(await nav.evaluate((el) => getComputedStyle(el).borderRightWidth)).toBe("0px");
  const current = nav.getByRole("link", { name: "Today" });
  expect(await look(current)).toEqual({ border: `2px ${CLEAR}`, corners: "12px", shadow: "none" });
  await expect.poll(() => current.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(CLEAR);
});

test("a card takes the kit's corners, flat with no outline, and its day is a quiet line", async ({ browser }) => {
  // From 768px: phones have no leaderboard card on Today (M16 16f-5, answer 19).
  const page = await (await browser.newContext({ viewport: { width: 768, height: 1024 } })).newPage();
  await page.goto("/");
  await signInAndPick(page, "lc");
  const card = page.getByRole("region", { name: "Leaderboard" });
  expect(await look(card)).toEqual({ border: `0px ${CLEAR}`, corners: "20px", shadow: "none" });
  // The card's day, once its scores have loaded.
  const day = card.getByText(/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun) \d+ \w+$|^From /).first();
  await expect(day).toBeVisible();
  // No box of its own: it isn't pressed (M48).
  expect(await day.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(CLEAR);
});

// Signed in, Today starts with the game: the introduction is gone (answer 12); since M44 44g the game's card is its
// look all over, so its chips are the kit's plain chip, soft-filled since 20n-9, their text in the look's ink, as the day's is; and with no
// friends Today says nothing of it, on a phone or from 768px: "Plor is better with friends" went from Today with the
// invite link (docs/milestones/M17-profiles-and-friend-requests.md, 17c, answer 34).
test("signed-in Today: no introduction, the banner's own chips, and no words about friends", async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  await page.goto("/");
  await signInAndPick(page, "lt");
  const banner = page.getByRole("region", { name: GAME.name, exact: true });
  const chip = banner.getByText("3 questions", { exact: true });
  await expect(chip).toBeVisible();
  await expect(page.getByText("Everyone gets the same puzzles. Play right now, no account needed.")).toBeHidden();
  const color = await banner.locator("[data-base]").evaluate((el) => getComputedStyle(el).color);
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
  // 14b-15: the totals are cells on their card, centred, with no line between them (M48); the card is
  // the screen's one tinted card (docs/milestones/M14-14b-15-stats-on-the-card.md, answers 1, 3, 5, 6 and 7).
  const totals = page.getByRole("region", { name: "All games" });
  const cells = totals.locator("dl > div");
  await expect(cells).toHaveCount(4);
  const sides = (i: number) =>
    cells.nth(i).evaluate((el) => {
      const s = getComputedStyle(el);
      return { left: `${s.borderLeftWidth} ${s.borderLeftColor}`, top: `${s.borderTopWidth} ${s.borderTopColor}`, corners: s.borderTopLeftRadius, fill: s.backgroundColor, align: s.textAlign };
    });
  const none = "0px rgb(26, 26, 24)";
  expect(await sides(0)).toEqual({ left: none, top: none, corners: "0px", fill: "rgba(0, 0, 0, 0)", align: "center" });
  for (const i of [1, 2, 3]) expect(await sides(i)).toMatchObject({ left: none, top: none });
  const tinted = await page.evaluate(() => {
    const probe = document.createElement("span");
    probe.style.backgroundColor = "var(--soft-card)";
    document.body.append(probe);
    const c = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return c;
  });
  // The pointer rests where it last pressed, over a card that opens and so takes the tint: off them all, and the tint fades.
  await page.mouse.move(1, 1);
  const cards = () => page.locator("main section").evaluateAll((all, soft) => all.filter((s) => getComputedStyle(s).backgroundColor === soft).map((s) => s.getAttribute("aria-label")), tinted);
  await expect.poll(cards).toEqual(["All games"]);
  expect(await page.getByRole("region", { name: "Calendar" }).locator("[data-date]").first().evaluate((el) => getComputedStyle(el).borderTopLeftRadius)).toBe("6px");

  await page.goto("/streak");
  const own = page.locator("li[aria-current]");
  await expect(own).toContainText("Your rank");
  // Lit from behind its flower, in the same tint (M48).
  expect(await own.evaluate((el) => getComputedStyle(el).backgroundImage)).toMatch(/^radial-gradient/);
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
  const warning = page.getByRole("complementary", { name: "What needs you" }).getByRole("link", { name: new RegExp(TOMORROW_WARNING) });
  expect(await warning.evaluate((el) => getComputedStyle(el).color)).toBe(await slot(page, "--danger"));
});
