// The streak's ranks (docs/milestones/M14-14b-2a-streak-ranks.md): the pill in the phone's top bar and in the sidebar
// from 768px, Seed at 0 and Daisy once the game screen's Start begins today's run, and /streak's ranks.
import { expect, test, type Browser } from "@playwright/test";
import { Pool } from "pg";
import { RUN, signInAndPick } from "./players";
import { removePuzzle, todayPuzzle, type TodayPuzzle } from "./puzzle";
import { asked } from "./game";
import { localStack } from "../scripts/slot.ts";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });
let puzzle: TodayPuzzle;

test.beforeAll(async () => {
  puzzle = await todayPuzzle(DB);
});

test.afterAll(async () => {
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await removePuzzle(DB, puzzle);
  await DB.end();
});

async function player(browser: Browser, name: string, viewport: { width: number; height: number }) {
  const page = await (await browser.newContext({ viewport })).newPage();
  await page.goto("/");
  await signInAndPick(page, name);
  return page;
}

const RANKS = [
  ["Seed", "0 days"],
  ["Daisy", "1–4 days"],
  ["Morning glory", "5–14 days"],
  ["Hibiscus", "15–29 days"],
  ["Lotus", "30–89 days"],
  ["Sakura", "90 days and up"],
];

// The human, 2026-12-24 (docs/milestones/M29-declutter.md): "the streak thing still doesn't look quite right. Even like lined
// up with the other profile icon". The sidebar shows the two side by side from 768px, so this sets its own screen.
test("the sidebar's streak pill lines up with the picture beside it, its flower and number on one middle", async ({ browser }) => {
  const page = await player(browser, "sl", { width: 1280, height: 720 });
  const pill = page.getByRole("link", { name: "0 day streak, Seed" });
  await expect(pill).toBeVisible();
  // Two boxes share a middle when half a pixel or less is between them.
  const measured = await pill.evaluate((el) => {
    const frame = (e: Element) => {
      const r = e.getBoundingClientRect();
      return { middle: r.top + r.height / 2, height: r.height, border: getComputedStyle(e).borderTopWidth };
    };
    // The number's own ink box: the text, not the element around it.
    const texts = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let number = texts.nextNode();
    while (number && !/^\d/.test(number.textContent!)) number = texts.nextNode();
    const range = document.createRange();
    range.selectNodeContents(number!);
    const n = range.getBoundingClientRect();
    return { pill: frame(el), picture: frame(el.parentElement!.querySelector("[data-initial]")!), flower: frame(el.querySelector("svg")!), number: n.top + n.height / 2 };
  });
  expect(measured.pill.height).toBe(measured.picture.height);
  expect(measured.pill.border).toBe(measured.picture.border);
  expect(Math.abs(measured.pill.middle - measured.picture.middle)).toBeLessThanOrEqual(0.5);
  expect(Math.abs(measured.flower.middle - measured.pill.middle)).toBeLessThanOrEqual(0.5);
  expect(Math.abs(measured.number - measured.pill.middle)).toBeLessThanOrEqual(0.5);
});

// Criteria 1 to 4, on a phone.
test("a phone's top bar shows the streak's rank beside the gear, and it grows when a run starts", async ({ browser }) => {
  const page = await player(browser, "st", { width: 360, height: 800 });
  const top = page.getByRole("banner");
  const pill = top.getByRole("link", { name: "0 day streak, Seed" });
  await expect(pill).toBeVisible();
  // Between the wordmark and the gear.
  const [word, box, gear] = await Promise.all([top.locator("svg[data-logo]"), pill, top.getByRole("button", { name: "Settings" })].map((l) => l.boundingBox()));
  expect(word!.x + word!.width).toBeLessThan(box!.x);
  expect(box!.x + box!.width).toBeLessThanOrEqual(gear!.x);
  // Today's old line is gone (criterion 4).
  await expect(page.getByText(/played in a row/)).toHaveCount(0);

  // /streak: how it counts, the six ranks, the player's marked (criterion 3).
  await pill.click();
  await expect(page).toHaveURL("/streak");
  const streak = page.getByRole("region", { name: "Streak" });
  await expect(streak.getByRole("heading", { name: "Your streak: 0 days" })).toBeVisible();
  await expect(streak).toContainText("A day with no puzzle neither counts nor breaks it.");
  const ranks = streak.getByRole("listitem");
  await expect(ranks).toHaveCount(RANKS.length);
  for (const [i, [name, days]] of RANKS.entries()) {
    await expect(ranks.nth(i)).toContainText(name);
    await expect(ranks.nth(i)).toContainText(days);
    // "each with its flower" (criterion 3): a drawing with shapes in it, at a real size (14b-2c-4, item 50).
    const flower = ranks.nth(i).locator("svg");
    await expect(flower).toHaveCount(1);
    expect(await flower.evaluate((svg) => svg.querySelectorAll("path, circle, ellipse, rect, polygon").length)).toBeGreaterThan(0);
    const box = (await flower.boundingBox())!;
    expect(box.width * box.height).toBeGreaterThan(0);
  }
  await expect(streak.locator("[aria-current]")).toHaveCount(1);
  await expect(streak.locator("[aria-current]")).toContainText("Seed0 daysYour rank");

  // Start on the game screen begins today's run, which counts at once: the pill moves to Daisy without a reload
  // (criterion 2). The run is full screen, with no top bar (docs/milestones/M14-14c-8-plain-game-1.md),
  // so the pill is read back on Today.
  await page.goto("/");
  await page.getByRole("link", { name: "Play", exact: true }).click();
  await expect(page).toHaveURL("/play");
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await asked(page, "Name an animal");
  await page.goBack();
  await expect(top.getByRole("link", { name: "1 day streak, Daisy" })).toBeVisible();
  // Then /streak itself counts the run: this click opens the page afresh, so it checks /streak's own reading of the
  // streak, not the pill's change without a reload, which the line above checks (14b-2c-4, item 50).
  await top.getByRole("link", { name: "1 day streak, Daisy" }).click();
  await expect(streak.locator("[aria-current]")).toContainText("Daisy");
  await expect(streak.getByRole("heading", { name: "Your streak: 1 day" })).toBeVisible();
});

// Criterion 1, from 768px.
test("from 768px the sidebar shows the avatar slot and the streak's pill under the wordmark", async ({ browser }) => {
  const page = await player(browser, "su", { width: 1440, height: 900 });
  await expect(page.getByRole("banner")).toBeHidden();
  const nav = page.getByRole("navigation", { name: "Main" });
  const pill = nav.getByRole("link", { name: "0 day streak, Seed" });
  await expect(pill).toBeVisible();
  const slot = nav.locator("[data-initial='S']");
  await expect(slot).toBeVisible();
  const [word, slotBox, box, today] = await Promise.all(
    [nav.locator("svg[data-logo]"), slot, pill, nav.getByRole("link", { name: "Today" })].map((l) => l.boundingBox()),
  );
  // Slot then pill, side by side, under the wordmark and above the tabs.
  expect(slotBox!.x + slotBox!.width).toBeLessThan(box!.x);
  expect(word!.y + word!.height).toBeLessThan(box!.y);
  expect(box!.y + box!.height).toBeLessThan(today!.y);
});
