// What a page shows first (docs/milestones/M46-faster-site.md): what it asks for before its code is there is what it then reads, and a
// tab opened again shows what it last did while it reads again.
import { expect, test } from "@playwright/test";
import { Pool } from "pg";
import { localStack } from "../scripts/slot.ts";
import { RUN, signInAndPick } from "./players";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });
test.afterAll(async () => {
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await DB.end();
});

// An answer nobody takes is asked for twice, for nothing: src/lib/early.ts's list then no longer fits its page.
test("every answer asked for early is one the page takes", async ({ page }) => {
  await page.goto("/");
  await signInAndPick(page, "early");
  // Notes what is left when the page forgets the rest (dropEarly, src/lib/early.ts).
  await page.addInitScript(() => {
    const clear = Map.prototype.clear;
    Map.prototype.clear = function () {
      if (this === window.plorEarly) (window as unknown as { left: string[] }).left = [...this.keys()] as string[];
      clear.call(this);
    };
  });
  for (const path of ["/", "/friends", "/groups", "/live", "/me", "/missions", "/play", "/play2", "/play3", "/shop", "/streak"]) {
    const profile = page.waitForRequest((r) => r.url().endsWith("/api/profile"));
    await page.goto(path);
    await profile;
    await expect.poll(() => page.evaluate(() => (window as unknown as { left?: string[] }).left), { message: path }).toEqual([]);
  }
});

test("a tab opened again shows what it last did, with its new answers still on the way", { tag: "@visual" }, async ({ page }) => {
  await page.goto("/");
  await signInAndPick(page, "again");
  const nav = page.getByRole("navigation", { name: "Main" });
  const open = async (tab: string) => {
    await nav.getByRole("link", { name: new RegExp(`^${tab}`) }).click();
    await expect(nav.locator("a[aria-current=page]", { hasText: tab })).toBeVisible();
  };
  // More tabs than Next.js keeps, so the first is let go.
  for (const tab of ["Friends", "Me", "Live", "Today"]) {
    await open(tab);
    await page.waitForLoadState("networkidle");
    await expect(page.locator("[data-loading]:visible")).toHaveCount(0);
  }
  let held = 0;
  await page.route("**/api/**", () => void held++);
  await open("Friends");
  await expect.poll(() => held).toBeGreaterThan(0);
  await expect(page.getByRole("region", { name: "Friends today" }).getByText("Plor is better with friends")).toBeVisible();
  await expect(page.locator("[data-loading]:visible")).toHaveCount(0);
  await page.unrouteAll({ behavior: "ignoreErrors" });
});

// Midnight comes 4 seconds after the run is first read. Today reads the day again, from placeholders: nothing of yesterday's stays.
test("at the reset Today starts again with nothing of the day before", async ({ page }) => {
  await page.goto("/");
  await signInAndPick(page, "midnight");
  let runs = 0;
  await page.route("**/api/run", async (route) => {
    const response = await route.fetch();
    const state = await response.json();
    if (runs++ === 0) (state.run ?? state).msToReset = 4000;
    await route.fulfill({ response, json: state });
  });
  await page.reload();
  const board = page.getByRole("region", { name: "Friends today" });
  await expect(board).toBeVisible();
  await expect(page.locator("[data-loading]:visible")).toHaveCount(0);
  const before = runs;
  await page.route("**/api/board*", () => {});
  await expect.poll(() => runs, { timeout: 10_000 }).toBeGreaterThan(before);
  await expect(board.locator("[data-loading]")).toBeVisible();
  await page.unrouteAll({ behavior: "ignoreErrors" });
});

// A stylesheet that brings a font of its own makes Chromium load every font again, the site's too, and a page that slides in waits for
// that. So the looks' fonts are all declared up front (src/app/look-fonts.ts), and going round the pages loads each at most once.
test("going from page to page never loads the site's font again", async ({ page, browser }) => {
  // Signed in through another window: the signed-out front page shows Live's tiles too (M27 27c), and this window must not
  // have that tile's font yet, or the check below that the event is heard has nothing to hear.
  const door = await browser.newContext();
  const entry = await door.newPage();
  await entry.goto("/");
  await signInAndPick(entry, "fonts");
  await expect(entry.getByRole("heading", { name: "Plor, Today" })).toBeVisible();
  await page.context().addCookies(await door.cookies());
  await door.close();
  await page.goto("/");
  await expect(page.locator("[data-loading]:visible")).toHaveCount(0);
  await page.evaluate(async () => {
    await document.fonts.ready;
    const w = window as unknown as { loaded: string[] };
    w.loaded = [];
    document.fonts.addEventListener("loadingdone", (e) => w.loaded.push(...e.fontfaces.map((f) => `${f.family} ${f.weight}`)));
  });
  const nav = page.getByRole("navigation", { name: "Main" });
  for (const tab of ["Friends", "Groups", "Live", "Me", "Shop", "Today"]) {
    await nav.getByRole("link", { name: new RegExp(`^${tab}`) }).click();
    await expect(nav.locator("a[aria-current=page]", { hasText: tab })).toBeVisible();
    await expect(page.locator("[data-loading]:visible")).toHaveCount(0);
  }
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready;
    return (window as unknown as { loaded: string[] }).loaded;
  });
  // Live's tile draws in a font of its own, which shows the event is heard.
  expect(loaded).toContainEqual(expect.stringMatching(/^"?gochiHandTile/));
  expect(loaded.filter((name) => /^"?font /.test(name))).toEqual([]);
});
