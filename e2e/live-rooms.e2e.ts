// Live rooms (docs/milestones/M33-33b-rooms.md, Acceptance criteria): nine browsers, two of them signed in, get into one
// room by its link and code, through Cloudflare's always-pass test check (CI's .env.local); each sees the others' names,
// drawings and chat as they happen; the ninth watches; one who closes the page comes back to the same seat; and one the
// host removes can't. The rules themselves are src/live/rooms.plor-app.db.test.ts's and src/app/api/live/live.db.test.ts's.
import { expect as patiently, test, type Browser, type Page } from "@playwright/test";
import { Pool } from "pg";
import { RUN, signInAndPick } from "./players";
import { LIVE_HERE_MS, LIVE_NAME_MAX_LENGTH } from "../src/config/tunables";
import { localStack } from "../scripts/slot.ts";

// A page that misses a "changed" catches up when it next asks, at most LIVE_HERE_MS later, so everything is waited for that
// long, and Playwright's own 5 s more. It does happen: the local stack's Realtime drops its database connection ten minutes
// after each start ("Rebalancing Tenant database connection" in its log), and what is sent in the next 3 s is lost.
const expect = patiently.configure({ timeout: LIVE_HERE_MS + 5_000 });

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });
const codes: string[] = [];
test.afterAll(async () => {
  await DB.query("delete from private.live_room where code = any($1)", [codes]);
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await DB.end();
});

const seats = (page: Page) => page.getByRole("list", { name: "Players" }).getByRole("listitem");
const seat = (page: Page, name: string) => seats(page).filter({ has: page.getByText(name, { exact: true }) });
const strokes = (page: Page, name: string) => seat(page, name).locator("svg path");

// An IP of its own for each test and run, as Vercel would forward it, so the limits (10 rooms an hour, 30 codes in five
// minutes) count each apart, as forwardPlayerIp does for signing in.
let ip = 0;
const newIp = () => `10.33.${Date.now() % 250}.${++ip}`;
const from = (page: Page, address: string) =>
  page.route("**/api/live/**", (route) => route.continue({ headers: { ...route.request().headers(), "x-forwarded-for": address } }));

async function friend(browser: Browser, address: string): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await from(page, address);
  return page;
}

async function makeRoom(page: Page, name: string): Promise<string> {
  await page.goto("/live/biggest-fan");
  await page.getByLabel("Your name").fill(name);
  await page.getByRole("button", { name: "Make a room" }).click();
  await expect(page).toHaveURL(/\/live\/[A-Z]{4}$/);
  const code = page.url().slice(-4);
  codes.push(code);
  await expect(seat(page, name)).toBeVisible();
  return code;
}

async function joinByLink(page: Page, code: string, name: string): Promise<void> {
  await page.goto(`/live/${code}`);
  await expect(page.getByLabel("Room code")).toHaveValue(code);
  await page.getByLabel("Your name").fill(name);
  await page.getByRole("button", { name: "Join" }).click();
  await expect(page.getByRole("list", { name: "Players" })).toBeVisible();
}

async function say(page: Page, text: string): Promise<void> {
  await page.getByRole("button", { name: /^Open chat/ }).click();
  await page.getByLabel("Message", { exact: true }).fill(text);
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("list", { name: "Messages" })).toContainText(text);
  await page.getByRole("button", { name: "Close chat" }).click();
}

test("eight friends, two of them signed in, share a room as it happens, and a ninth watches", { tag: "@visual" }, async ({ page, browser }) => {
  test.slow();
  const address = newIp();
  await from(page, address);
  const heard: string[] = [];
  page.on("websocket", (socket) => socket.on("framereceived", ({ payload }) => heard.push(String(payload))));
  const code = await makeRoom(page, "Ann");
  await expect(page.getByRole("button", { name: "Start" })).toBeDisabled();

  const names = ["Bea", "Cal", "Dee", "Eli", "Fay", "Gus", "Hal"];
  const friends = await Promise.all(names.map(() => friend(browser, address)));
  // Two sign in; the username is shown under the name they pick, and nothing of Cloudflare's is loaded for them.
  for (const [i, tag] of [[0, "lb"], [1, "lc"]] as const) {
    await friends[i].goto("/");
    await signInAndPick(friends[i], `${tag}${test.info().project.name === "phone" ? "p" : ""}`);
  }
  // Everyone at the same moment.
  await Promise.all(friends.map((f, i) => joinByLink(f, code, names[i])));
  for (const name of names) await expect(seat(page, name)).toBeVisible();
  await expect(seat(page, "Bea")).toContainText(`@lb`);
  await expect(page.getByRole("button", { name: "Start" })).toBeEnabled();

  const ninth = await friend(browser, address);
  await joinByLink(ninth, code, "Ivy");
  await expect(ninth.getByText("Watching", { exact: true })).toBeVisible();
  await expect(page.getByRole("list", { name: "Watching" })).toContainText("Ivy");

  // A drawing, seen by the host and by the one watching. The squiggle everyone starts with has fewer lines.
  const dee = friends[2];
  const before = await strokes(ninth, "Dee").count();
  await dee.getByRole("button", { name: "Draw your picture" }).click();
  const pad = (await dee.getByRole("dialog").locator("form > div").first().boundingBox())!;
  for (const y of [0.2, 0.35, 0.5, 0.65, 0.8]) {
    await dee.mouse.move(pad.x + pad.width * 0.2, pad.y + pad.height * y);
    await dee.mouse.down();
    await dee.mouse.move(pad.x + pad.width * 0.8, pad.y + pad.height * y, { steps: 5 });
    await dee.mouse.up();
  }
  await dee.getByRole("button", { name: "Done" }).click();
  for (const p of [page, ninth]) await expect.poll(() => strokes(p, "Dee").count()).not.toBe(before);

  // Chat, as a bubble by whoever said it and in the drawer; and a changed name.
  const nudges = () => heard.filter((frame) => frame.includes("changed{"));
  const had = nudges().length;
  await say(dee, "draw yourself, cowards");
  await expect(seat(page, "Dee")).toContainText("draw yourself, cowards");
  await dee.getByLabel("Your name").fill("Dora");
  await dee.getByLabel("Your name").press("Enter");
  await expect(seat(page, "Dora")).toBeVisible();
  // The host's page was told that something changed, and nothing of what: no name, picture or message is ever broadcast.
  await expect.poll(() => nudges().length).toBeGreaterThanOrEqual(had + 2);
  for (const frame of nudges()) expect(frame).toMatch(/changed\{"id":"[^"]+"\}\{"v": 1, "id": "[^"]+"\}$/);
  expect(heard.filter((frame) => /cowards|Dee|Dora/.test(frame))).toEqual([]);

  // No screen is wider than its window.
  for (const p of [page, ninth]) expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

// The human, 2026-12-25: "if you're signed in and set a display name in ur account, the default should be that (u can edit in
// the lobby) and if not itll be username".
test("a signed-in player's name starts as their display name, or their username, and can be changed in the lobby", { tag: "@visual" }, async ({ page }) => {
  await from(page, newIp());
  const name = `ln${test.info().project.name === "phone" ? "p" : ""}`;
  await page.goto("/");
  await signInAndPick(page, name);
  // Of the page on screen: the app keeps the one it left in the document, hidden.
  const field = page.getByLabel("Your name").filter({ visible: true });
  await page.goto("/live/biggest-fan");
  await expect(field).toHaveValue(`${name}${RUN}`.slice(0, LIVE_NAME_MAX_LENGTH));

  await DB.query("update private.profile set display_name = 'Zo\u00eb Ann' where username = $1", [`${name}${RUN}`]);
  for (const game of ["planted", "biggest-fan"]) {
    await page.goto(`/live/${game}`);
    await expect(field).toHaveValue("ZoeAnn");
  }
  await page.getByRole("button", { name: "Make a room" }).click();
  await expect(page).toHaveURL(/\/live\/[A-Z]{4}$/);
  codes.push(page.url().slice(-4));
  await expect(seat(page, "ZoeAnn")).toBeVisible();
  await field.fill("Zed");
  await field.press("Enter");
  await expect(seat(page, "Zed")).toBeVisible();

  // The next room starts from the account again, not from the last room's name.
  await page.goto("/live/biggest-fan");
  await expect(field).toHaveValue("ZoeAnn");
});

test("someone who closes the page comes back to their seat, and someone the host removes can't", { tag: "@visual" }, async ({ page, browser }) => {
  const address = newIp();
  await from(page, address);
  const code = await makeRoom(page, "Ann");
  const bea = await friend(browser, address);
  // By the code typed on the Live tab, in lower case; the room's page asks for the name.
  await bea.goto("/live");
  await bea.getByLabel("Room code").fill(code.toLowerCase());
  await bea.getByRole("button", { name: "Join" }).click();
  await expect(bea).toHaveURL(`/live/${code}`);
  await bea.getByLabel("Your name").fill("Bea");
  await bea.getByRole("button", { name: "Join" }).click();
  await expect(seat(page, "Bea")).toBeVisible();

  const context = bea.context();
  await bea.close();
  const back = await context.newPage();
  await back.goto(`/live/${code}`);
  await expect(seat(back, "Bea")).toBeVisible();
  await expect(back.getByRole("button", { name: "Draw your picture" })).toBeVisible();
  await expect(seats(page).filter({ hasText: /\w/ })).toHaveCount(2);

  await page.getByRole("button", { name: "Remove Bea" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Remove" }).click();
  await expect(back.getByText("The host removed you.")).toBeVisible();
  await expect(seat(page, "Bea")).toHaveCount(0);
  await back.reload();
  await expect(back.getByText("The host removed you.")).toBeVisible();

  // The host leaves, back to the Live tab: a seat given up is a join form again.
  await page.getByRole("button", { name: "Leave the room" }).click();
  await expect(page).toHaveURL(/\/live$/);
  // And another room straight after, with no reload: the page kept from before (cacheComponents) checks for bots again.
  // Signed out there are no tabs, so the page has its own way to the daily games.
  await expect(page.getByRole("link", { name: "Today's games" })).toHaveAttribute("href", "/");
  const play = page.getByRole("region", { name: "Biggest Fan" }).getByRole("link", { name: "Play" });
  await play.click();
  await page.getByRole("link", { name: "Back to Live" }).click();
  await expect(page).toHaveURL(/\/live$/);
  await play.click();
  await page.getByRole("button", { name: "Make a room" }).click();
  await expect(page).toHaveURL(/\/live\/[A-Z]{4}$/);
  codes.push(page.url().slice(-4));
  await expect(seat(page, "Ann")).toBeVisible();
  await page.goto(`/live/${code}`);
  await expect(page.getByLabel("Room code")).toHaveValue(code);
});
