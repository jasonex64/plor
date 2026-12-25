// Group invites on the screens (docs/milestones/M37-group-invites.md): a member invites a friend from the group's page and
// takes it back, invites someone by username, and invites from a player's profile; the invited player sees the count on
// the Groups tab and joins or declines there.
import { expect, test, type Page } from "@playwright/test";
import { Pool } from "pg";
import { befriend, openCard, RUN, signInAndPick } from "./players";
import { localStack } from "../scripts/slot.ts";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });

test.afterAll(async () => {
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await DB.end();
});

const tab = (page: Page) => page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: /^Groups/ });
const received = (page: Page) => page.getByRole("region", { name: "Group invites", exact: true });
const noSideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

test("a friend and a player looked up are invited to a group, and join or decline on the Groups tab", { tag: "@visual" }, async ({ page, browser }) => {
  test.slow(); // three sign-ins and a friendship made on the screens
  const size = page.viewportSize()!;
  // The phone and desktop runs happen at once, so each has its own players.
  const s = size.width < 768 ? "p" : "d";
  const [host, pal, other] = [`gih${s}`, `gip${s}`, `gio${s}`];
  const open = async (name: string) => {
    const p = await (await browser.newContext({ viewport: size })).newPage();
    await p.goto("/groups");
    await signInAndPick(p, name);
    return p;
  };
  await page.goto("/groups");
  await signInAndPick(page, host);
  const friend = await open(pal);
  const stranger = await open(other);
  await befriend(page, host, friend, pal);

  // From the friends on the group's page: one tap sends it, the same row takes it back.
  await page.goto("/groups");
  await page.getByLabel("New group's name").fill("Book Club");
  await page.getByRole("button", { name: "Create group" }).click();
  await expect(page).toHaveURL(/\/groups\/[0-9a-f-]{36}$/);
  const groupUrl = page.url();
  await openCard(page, "Invite players");
  const card = page.getByRole("region", { name: "Invite players", exact: true });
  const rows = card.getByRole("list", { name: "Players to invite" }).getByRole("listitem");
  const palRow = rows.filter({ hasText: `${pal}${RUN}` });
  await expect(rows).toHaveCount(1);
  await palRow.getByRole("button", { name: `Invite to ${pal}${RUN}`, exact: true }).click();
  await expect(palRow).toContainText("Invited");
  await palRow.getByRole("button", { name: `Cancel invite to ${pal}${RUN}`, exact: true }).click();
  await palRow.getByRole("button", { name: `Invite to ${pal}${RUN}`, exact: true }).click();
  await expect(palRow).toContainText("Invited");

  // Someone who isn't a friend, by username; a name nobody has says so.
  const box = card.getByLabel("Someone else's exact username");
  await box.fill(`nobody${RUN}`);
  await card.getByRole("button", { name: "Invite", exact: true }).click();
  await expect(card.getByRole("alert")).toHaveText("There's no player with that username.");
  await box.fill(` ${other}${RUN}`.toUpperCase());
  await card.getByRole("button", { name: "Invite", exact: true }).click();
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(1)).toContainText(`${other}${RUN}`);
  await expect(card.getByRole("alert")).toHaveCount(0);
  await expect(box).toHaveValue("");
  expect(await noSideways(page)).toBe(true);

  // The friend sees the count on the tab, and who invited them to what; Join opens the group and clears the count.
  await friend.goto("/friends");
  await expect(tab(friend)).toHaveAccessibleName("Groups 1 group invite");
  // The count is on the name's line and inside the tab; on a phone it had dropped under it, cut off by the screen's edge.
  const count = (await tab(friend).getByText("(1)", { exact: true }).boundingBox())!;
  const bar = (await tab(friend).boundingBox())!;
  expect(count.y + count.height).toBeLessThanOrEqual(bar.y + bar.height);
  expect(count.y + count.height).toBeLessThanOrEqual(size.height);
  await tab(friend).click();
  await expect(received(friend).getByRole("listitem")).toContainText(`${host}${RUN} invited you to Book Club`);
  expect(await noSideways(friend)).toBe(true);
  await received(friend).getByRole("button", { name: "Join Book Club", exact: true }).click();
  await expect(friend).toHaveURL(groupUrl);
  await expect(friend.getByRole("heading", { name: "Book Club" })).toBeVisible();
  await expect(tab(friend)).toHaveAccessibleName("Groups");

  // The other player says no, and is in no group.
  await stranger.goto("/groups");
  await received(stranger).getByRole("button", { name: "Decline Book Club", exact: true }).click();
  await expect(received(stranger)).toHaveCount(0);
  await expect(tab(stranger)).toHaveAccessibleName("Groups");
  await expect(stranger.getByText("No groups yet.")).toBeVisible();

  // Back on the group's page both are off the list: one joined, one said no.
  await page.reload();
  await expect(page.getByRole("region", { name: "Members", exact: true }).locator("summary")).toHaveText("Members2 members");
  await openCard(page, "Invite players");
  await expect(card.getByText("All your friends are in this group.")).toBeVisible();
  await friend.context().close();
  await stranger.context().close();
});

test("a player looked up is invited to a group from their profile", { tag: "@visual" }, async ({ page, browser }) => {
  test.slow(); // two sign-ins
  const size = page.viewportSize()!;
  const s = size.width < 768 ? "p" : "d";
  const [host, other] = [`gjh${s}`, `gjo${s}`];
  const stranger = await (await browser.newContext({ viewport: size })).newPage();
  await stranger.goto("/groups");
  await signInAndPick(stranger, other);
  await page.goto("/friends");
  await signInAndPick(page, host);

  // Looked up on the Friends tab, which opens the profile. In no group, it points to where one is made.
  await openCard(page, "Find a player");
  await page.getByLabel("Their exact username").fill(`${other}${RUN}`);
  await page.getByRole("button", { name: "Find", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/u/${other}${RUN}$`));
  const you = page.getByRole("region", { name: "You and this player" });
  await openCard(page, "You and this player");
  await you.getByRole("link", { name: "Make a group" }).click();
  await page.getByLabel("New group's name").fill("Film Club");
  await page.getByRole("button", { name: "Create group" }).click();
  await expect(page).toHaveURL(/\/groups\/[0-9a-f-]{36}$/);

  await page.goto(`/u/${other}${RUN}`);
  await openCard(page, "You and this player");
  const row = you.getByRole("list", { name: "Your groups" }).getByRole("listitem");
  await row.getByRole("button", { name: "Invite to Film Club", exact: true }).click();
  await expect(row).toContainText("Invited");
  expect(await noSideways(page)).toBe(true);

  await stranger.goto("/groups");
  await received(stranger).getByRole("button", { name: "Join Film Club", exact: true }).click();
  await expect(stranger).toHaveURL(/\/groups\/[0-9a-f-]{36}$/);
  await page.reload();
  await openCard(page, "You and this player");
  await expect(row).toContainText("In this group");
  await stranger.context().close();
});
