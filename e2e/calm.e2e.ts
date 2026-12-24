// 14b-10a, the still look (docs/milestones/M14-14b-10-calm-and-alive.md): only what can be pressed has a shadow, in
// each theme; every button, field and select is 44px tall (the reactions too, since 14b-13 put them behind a ⋯), so
// Rename lines up with the group's name; the streak pill is fully round; card headings 24px and the stat numbers 40px; your own row on a
// board, the streak pill and Me's "All games" card (since 14b-15) take the soft tint; a stat's number shrinks to fit a phone (answer 23).
import { expect, test, type Page } from "@playwright/test";
import { Pool } from "pg";
import { removePuzzle, todayPuzzle, type TodayPuzzle } from "./puzzle";
import { localStack } from "../scripts/slot.ts";
import { RUN, sent, signInAndPick, befriend, openCard, playToEnd, commentBox, postButton } from "./players";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });
const PHONE = { width: 390, height: 844 };
const WIDE = { width: 1440, height: 900 };
let puzzle: TodayPuzzle;

test.beforeAll(async () => {
  puzzle = await todayPuzzle(DB);
});

test.afterAll(async () => {
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await removePuzzle(DB, puzzle);
  await DB.end();
});

// A theme slot as the browser computes it.
const slot = (page: Page, name: string) =>
  page.evaluate((name) => {
    const probe = document.createElement("span");
    probe.style.backgroundColor = `var(${name})`;
    document.body.append(probe);
    const color = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return color;
  }, name);

// What's drawn with a shadow, anything that isn't an enabled button or a link listed: only the main action is raised
// (docs/milestones/M20-design-rules-and-clean-up.md, answers 6 and 45), and a disabled button can't be pressed, so it's
// flat too and listed if it isn't (docs/milestones/M14-14b-19-controls-layout-and-state.md, answer 6). checked counts
// the buttons and links drawn as buttons looked at, raised, flat or disabled, so a page with no raised one is still
// measured. A shadow here is one cast below or around an element; an inset one draws a flat stripe inside it, as a
// feed result's game-colour edge does (M20 20h, answers 19 and 34), and isn't counted.
const shadowed = (page: Page) =>
  page.evaluate(() => {
    const shown = [...document.querySelectorAll("body *")].filter((el) => el.getClientRects().length > 0);
    const cast = (shadow: string) => shadow !== "none" && shadow.split(/,(?![^(]*\))/).some((layer) => !layer.includes("inset"));
    const all = shown.filter((el) => cast(getComputedStyle(el).boxShadow));
    const pressable = all.filter((el) => (el.tagName === "BUTTON" && !(el as HTMLButtonElement).disabled) || el.tagName === "A");
    const stray = all.filter((el) => !pressable.includes(el)).map((el) => `${el.tagName.toLowerCase()} "${(el.textContent ?? "").trim().slice(0, 40)}"`);
    const controls = shown.filter((el) => el.tagName === "BUTTON" || (el.tagName === "A" && /button|primary/.test(String(el.className))));
    return { checked: controls.length, stray };
  });

// Buttons, links drawn as buttons (button-link.tsx, or the main action's), text fields and selects under 44px tall,
// counting a raised button's edge below its face: a 40px face on a 4px edge is 44px in all (M20 answer 11).
const short = (page: Page) =>
  page.evaluate(() => {
    const controls = [...document.querySelectorAll("button, a, input, select")].filter((el) => {
      if (el.getClientRects().length === 0) return false;
      if (el.tagName === "A") return /button|primary/.test(String(el.className));
      if (el.tagName === "INPUT") return !["checkbox", "radio", "hidden"].includes((el as HTMLInputElement).type);
      return true;
    });
    const drop = (el: Element) => {
      const shadow = getComputedStyle(el).boxShadow;
      return shadow === "none" ? 0 : parseFloat(shadow.replace(/^\w+\([^)]*\)\s*/, "").split(/\s+/)[1]);
    };
    const low = controls
      .map((el) => ({ el, height: el.getBoundingClientRect().height + drop(el) }))
      .filter(({ height }) => height < 43.5)
      .map(({ el, height }) => `${el.tagName.toLowerCase()} "${(el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 30)}" ${height}px`);
    return { measured: controls.length, low };
  });

// Controls each page must show before it's measured: the small kinds that were under 44px before 14b-10a.
// A comment's Report and Delete are behind its ⋯ since 14b-13; the ⋯ itself is measured.
const SHOWN: Record<string, (string | RegExp)[]> = { "/": ["Post", /^Actions for /], "/friends": [/^Actions for /], "/groups": ["Rename"] };

test("only what can be pressed has a shadow, and every control is 44px tall", async ({ browser }) => {
  // Two players who are friends, share a group, and have both played and commented, so the friends list's ⋯ (Remove and Block are behind it since M20 20n-3), the
  // group's Rename, a comment's Report and Delete, and the feed's Post are all on screen. Two sign-ins, two runs and 23
  // pages measured took 96s on the Windows PC (2026-10-30), past test.slow()'s 90s.
  test.setTimeout(3 * 60_000);
  const friend = await (await browser.newContext({ viewport: PHONE, permissions: ["clipboard-read", "clipboard-write"] })).newPage();
  await friend.goto("/friends");
  await signInAndPick(friend, "kb");
  const page = await (await browser.newContext({ viewport: PHONE, permissions: ["clipboard-read", "clipboard-write"] })).newPage();
  await page.goto("/friends");
  await signInAndPick(page, "ka");
  await befriend(page, "ka", friend, "kb");
  await DB.query("insert into private.admin (user_id) select id from auth.users where email = $1", [`${RUN}-ka@example.test`]);
  await page.goto("/groups");
  await page.getByRole("region", { name: "Groups" }).getByLabel("New group's name").fill("Calm Club");
  await page.getByRole("region", { name: "Groups" }).getByRole("button", { name: "Create group" }).click();
  await expect(page).toHaveURL(/\/groups\/[0-9a-f-]{36}$/);
  const group = new URL(page.url()).pathname;
  for (const [player, body] of [[friend, "Bear, first question."], [page, "Bear for me too."]] as const) {
    await player.goto("/");
    await playToEnd(player);
    await expect(player.getByText("0 points", { exact: true })).toBeVisible();
    await player.goto("/");
    await (await commentBox(player)).fill(body);
    await postButton(player).click();
    await sent(player, "/api/comments");
  }

  for (const viewport of [PHONE, WIDE]) {
    await page.setViewportSize(viewport);
    for (const path of ["/", "/friends", "/groups", group, "/me", "/streak", "/play", "/admin/puzzles", "/admin/lists"]) {
      await page.goto(path);
      // Measured once every section has loaded: no skeleton left, and the page's own small controls on screen.
      await expect(page.locator("[data-loading]")).toHaveCount(0);
      // The Friends tab's lists are closed headings (M25 25c): opened, so their controls are measured too.
      if (path === "/friends") for (const card of ["Find a player", "Your friends"]) await openCard(page, card);
      // So are a group's details, thread and members (25d); the Groups tab opens the player's group.
      if (path === "/groups" || path === group) for (const card of ["Group", "Comments", "Members"]) await openCard(page, card);
      for (const name of SHOWN[path] ?? (path === group ? ["Rename"] : [])) await expect(page.getByRole("button", { name, exact: true }).first()).toBeVisible();
      const where = `${path} at ${viewport.width}px`;
      const shadows = await shadowed(page);
      expect(shadows.stray, where).toEqual([]);
      expect(shadows.checked, where).toBeGreaterThan(0);
      const heights = await short(page);
      expect(heights.low, where).toEqual([]);
      expect(heights.measured, where).toBeGreaterThan(0);
    }
  }

  // The group's name and Rename line up, top and bottom.
  await page.goto(group);
  await openCard(page, "Group");
  const name = page.getByLabel("Group name");
  const rename = page.getByRole("button", { name: "Rename" });
  const [a, b] = [(await name.boundingBox())!, (await rename.boundingBox())!];
  expect(Math.abs(a.y - b.y)).toBeLessThan(0.5);
  expect(Math.abs(a.y + a.height - (b.y + b.height))).toBeLessThan(0.5);

  // Your own row takes the soft tint: on the leaderboard ("(you)").
  // On a tablet's width: phones have no leaderboard card on Today (M16 16f-5, answer 19).
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto("/");
  const soft = await slot(page, "--soft");
  const yours = page.getByRole("region", { name: "Leaderboard" }).getByRole("listitem").filter({ hasText: "(you)" });
  await expect(yours).toBeVisible();
  expect(await yours.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(soft);

  // The same in every theme, on Today.
  await page.setViewportSize(PHONE);
  for (const theme of ["paper", "night", "sky", "moonlit", "ink"]) {
    await DB.query("update private.profile set theme = $1 where user_id = (select id from auth.users where email = $2)", [theme, `${RUN}-ka@example.test`]);
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    await expect(page.locator("[data-loading]")).toHaveCount(0);
    const shadows = await shadowed(page);
    expect(shadows.stray, theme).toEqual([]);
    expect(shadows.checked, theme).toBeGreaterThan(0);
  }
});

// A stat tile's number fits its tile: written in as the widest the tile can show (answers 23 and 24), then its text's
// width measured against the room inside the tile. The text, not the dd: a dd may stretch to the tile or shrink to its text.
const fits = (number: import("@playwright/test").Locator, widest: string) =>
  number.evaluate((el, widest) => {
    el.textContent = widest;
    const text = document.createRange();
    text.selectNodeContents(el);
    const tile = getComputedStyle(el.parentElement!);
    const room = el.parentElement!.clientWidth - parseFloat(tile.paddingLeft) - parseFloat(tile.paddingRight);
    return text.getBoundingClientRect().width <= room;
  }, widest);

test("the streak pill is round and tinted, and the sizes are the new ones", async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: PHONE })).newPage();
  await page.goto("/");
  await signInAndPick(page, "kc");
  await playToEnd(page);
  await expect(page.getByText("0 points", { exact: true })).toBeVisible();
  const soft = await slot(page, "--soft");

  const pill = page.getByRole("banner").getByRole("link", { name: /day streak/ });
  const round = await pill.evaluate((el) => parseFloat(getComputedStyle(el).borderTopLeftRadius) >= el.getBoundingClientRect().height / 2);
  expect(round).toBe(true);
  expect(await pill.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(soft);

  // The game screen's stats, after the run: on a phone the best score's most, "1,500", fits its cell; on a desktop
  // the numbers are 40px. They're cells on the card with a 1px --line between neighbours, no tile of their own (14b-15).
  const stats = page.getByRole("region", { name: /^Your / }).locator("dd");
  await expect(stats.first()).toBeVisible();
  const line = await slot(page, "--line");
  const edges = await stats.evaluateAll((all) => all.map((dd) => { const s = getComputedStyle(dd.parentElement!); return [s.borderTopWidth, s.borderLeftWidth, s.borderLeftColor]; }));
  expect(edges.map(([top, left]) => [top, left])).toEqual([["0px", "0px"], ["0px", "1px"], ["0px", "1px"]]);
  expect(edges[1][2]).toBe(line);
  expect(await fits(stats.nth(1), "1,500")).toBe(true);
  await page.setViewportSize(WIDE);
  await page.reload();
  await expect(stats.first()).toBeVisible();
  expect(await stats.first().evaluate((el) => getComputedStyle(el).fontSize)).toBe("40px");
  await page.setViewportSize(PHONE);

  // Today: a card's heading, on a tablet's width, as phones have no leaderboard card (M16 16f-5, answer 19).
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto("/");
  const board = page.getByRole("region", { name: "Leaderboard" });
  expect(await board.getByRole("heading", { name: "Leaderboard" }).evaluate((el) => getComputedStyle(el).fontSize)).toBe("24px");
  await page.setViewportSize(PHONE);

  // Me: the four headline numbers on their card, which is tinted, not each cell (14b-15, answer 3); on a 360px phone
  // "999,999" points fits a cell, and on a desktop the numbers are 40px.
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/me");
  const tiles = page.getByRole("region", { name: "All games" }).locator("dd");
  await expect(tiles).toHaveCount(4);
  expect(await page.getByRole("region", { name: "All games" }).evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(await slot(page, "--soft-card"));
  for (const tile of await tiles.all()) expect(await tile.evaluate((el) => getComputedStyle(el.parentElement!).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
  expect(await fits(tiles.first(), "999,999")).toBe(true);
  await page.setViewportSize(WIDE);
  await page.reload();
  await expect(tiles).toHaveCount(4);
  // 30px, the scale's big numbers (M20 20f, answer 60; 40px before it).
  for (const tile of await tiles.all()) expect(await tile.evaluate((el) => getComputedStyle(el).fontSize)).toBe("30px");

  // /streak's number.
  await page.goto("/streak");
  const number = page.getByRole("heading", { name: /^Your streak/ }).locator("span");
  expect(await number.evaluate((el) => getComputedStyle(el).fontSize)).toBe("30px");
});
