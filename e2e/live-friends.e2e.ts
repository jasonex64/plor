// Live rooms with friends (docs/milestones/M33-33f-friends-in-live.md, Acceptance criteria): a player in a room asks a
// friend in, who sees it as the Live tab's number and on the Live tab, joins, and is there; a friend's room shows without
// an invite too, and on their profile; and an invite ignored is gone. Who may see and ask whom is
// src/live/friends.plor-app.db.test.ts's.
import { expect as patiently, test, type Page } from "@playwright/test";
import { Pool } from "pg";
import { RUN, befriend, signInAndPick } from "./players";
import { LIVE_HERE_MS } from "../src/config/tunables";
import { localStack } from "../scripts/slot.ts";

// The Live tab asks every LIVE_HERE_MS, so everything is waited for that long, and Playwright's own 5 s more.
const expect = patiently.configure({ timeout: LIVE_HERE_MS + 5_000 });

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });
const codes: string[] = [];
test.afterAll(async () => {
  await DB.query("delete from private.live_room where code = any($1)", [codes]);
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await DB.end();
});

const tab = (page: Page) => page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: /^Live/ });
const card = (page: Page) => page.getByRole("region", { name: "Friends in a room" });
const fits = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

test("a friend is asked into a room, sees it on the Live tab, and joins", { tag: "@visual" }, async ({ page, browser }) => {
  test.slow();
  const phone = test.info().project.name === "phone" ? "p" : "";
  const [ann, bo] = [`fa${phone}`, `fb${phone}`];
  const friend = await (await browser.newContext()).newPage();
  for (const [p, name] of [[page, ann], [friend, bo]] as const) {
    await p.goto("/");
    await signInAndPick(p, name);
  }
  await befriend(page, ann, friend, bo);

  // Nobody is in a room, so the tab says nothing of friends.
  await friend.goto("/live");
  await expect(friend.getByRole("region", { name: "Join a room" })).toBeVisible();
  await expect(card(friend)).toHaveCount(0);

  await page.goto("/live/biggest-fan");
  await page.getByLabel("Your name").fill("Ann");
  await page.getByRole("button", { name: "Make a room" }).click();
  await expect(page).toHaveURL(/\/live\/[A-Z]{4}$/);
  const code = page.url().slice(-4);
  codes.push(code);

  // The room shows without an invite, and on her profile.
  await expect(card(friend)).toContainText(`${ann}${RUN}`);
  await expect(card(friend)).toContainText("1 player, not started yet");
  await fits(friend);
  await friend.goto(`/u/${ann}${RUN}`);
  await expect(friend.getByRole("region", { name: "You and this player" }).getByRole("link", { name: "Join" })).toHaveAttribute("href", `/live/${code}`);

  // Asked, seen as the tab's number, ignored, and asked again.
  const invite = async (label: string) => {
    await page.getByRole("button", { name: "Invite friends" }).click();
    const dialog = page.getByRole("dialog", { name: "Invite friends" });
    await fits(page);
    if (label === "Invite") await dialog.getByRole("button", { name: `Invite ${bo}${RUN}` }).click();
    await expect(dialog.getByRole("list", { name: "Friends" })).toContainText(label === "Invite" ? "Invited" : label);
    await dialog.getByRole("button", { name: "Done" }).click();
    await expect(dialog).toHaveCount(0);
  };
  await invite("Invite");
  await friend.goto("/friends");
  await expect(tab(friend)).toHaveAccessibleName(/1 room invite/);
  await tab(friend).click();
  await expect(card(friend)).toContainText("invited you");
  await fits(friend);
  await card(friend).getByRole("button", { name: /^Ignore/ }).click();
  await expect(card(friend)).not.toContainText("invited you");
  await expect(tab(friend)).not.toHaveAccessibleName(/invite/);
  await invite("Invite");
  await expect(card(friend)).toContainText("invited you");

  await card(friend).getByRole("link", { name: /^Join/ }).click();
  await expect(friend).toHaveURL(new RegExp(`/live/${code}$`));
  await friend.getByLabel("Your name").fill("Bo");
  await friend.getByRole("button", { name: "Join" }).click();
  await expect(page.getByRole("list", { name: "Players" })).toContainText("Bo");
  await invite("Here");
});
