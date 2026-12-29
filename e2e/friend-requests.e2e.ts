// M17 17a, friend requests and blocks on the screens (docs/milestones/M17-profiles-and-friend-requests.md, 17a, D7):
// two players in two browsers. Sending has no screen until 17b's search, so each send is the player's own request to
// the route, from their signed-in page; everything after it is done on the screens: the Friends tab's count, Accept,
// Cancel's list, Block on a friend, Block on a sender's profile, and Settings' blocked list with Unblock.
import { expect, test, type Page } from "@playwright/test";
import { Pool } from "pg";
import { PROTOCOL_VERSION } from "../src/lib/protocol";
import { RUN, befriend, openCard, signInAndPick, still } from "./players";
import { localStack } from "../scripts/slot.ts";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });

test.afterAll(async () => {
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await DB.end();
});

const A = `fra${RUN}`;
const B = `frb${RUN}`;

async function send(page: Page, username: string) {
  const response = await page.request.post("/api/friends/requests", { data: { username }, headers: { "x-protocol": String(PROTOCOL_VERSION) } });
  expect(await response.json()).toEqual({ ok: true, state: "sent" });
}
const tab = (page: Page) => page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: /^Friends/ });
const requests = (page: Page) => page.getByRole("region", { name: "Friend requests" });
const friends = (page: Page) => page.getByRole("region", { name: "Your friends" });
async function blockedList(page: Page) {
  await page.getByRole("button", { name: "Settings" }).filter({ visible: true }).click();
  return page.getByRole("dialog", { name: "Settings" }).getByRole("region", { name: "Blocked players" });
}

test("a request shows on the Friends tab and its page, is accepted, and a block ends the friendship until Unblock", async ({ page, browser }) => {
  test.slow();
  const other = await (await browser.newContext()).newPage();
  await page.goto("/friends");
  await signInAndPick(page, "fra");
  await other.goto("/friends");
  await signInAndPick(other, "frb");
  await expect(requests(other)).toHaveCount(0);
  await expect(tab(other)).toHaveAccessibleName("Friends");

  // A sends; B sees the count on the tab and the request on the page when it next loads, A their sent list.
  await send(page, B);
  await other.reload();
  await expect(tab(other)).toHaveAccessibleName("Friends 1 friend request");
  await expect(tab(other)).toContainText("Friends (1)");
  await expect(requests(other).getByRole("list", { name: "Requests to you" }).getByRole("listitem")).toHaveText([new RegExp(`^${A}`)]);
  await page.reload();
  await openCard(page, "Friend requests");
  const sentList = requests(page).getByRole("list", { name: "Requests you sent" });
  await expect(sentList.getByRole("listitem")).toContainText([B]);
  await expect(sentList.getByRole("button", { name: "Cancel" })).toBeVisible();
  await expect(tab(page)).toHaveAccessibleName("Friends");

  // B accepts: the request and the count go, and each is in the other's friends.
  await requests(other).getByRole("button", { name: "Accept" }).click();
  await openCard(other, "Your friends");
  await expect(friends(other).getByRole("listitem")).toContainText([A]);
  await expect(requests(other)).toHaveCount(0);
  await expect(tab(other)).toHaveAccessibleName("Friends");
  await page.reload();
  await openCard(page, "Your friends");
  await expect(friends(page).getByRole("listitem")).toContainText([B]);
  await expect(requests(page)).toHaveCount(0);

  // A blocks B from the friends list, after the question: the friendship ends for both, and B leaves A's live board at
  // once, with no reload (D5).
  const board = page.getByRole("region", { name: "Friends today" });
  await expect(board).toContainText(B);
  page.once("dialog", (dialog) => {
    expect(dialog.message()).toContain(`Block ${B}?`);
    void dialog.accept();
  });
  await friends(page).getByRole("button", { name: /^Actions for / }).click();
  await friends(page).getByRole("button", { name: "Block" }).click();
  await expect(friends(page).getByText("No friends yet.")).toBeVisible();
  await expect(board).not.toContainText(B);
  await other.reload();
  await openCard(other, "Your friends");
  await expect(friends(other).getByText("No friends yet.")).toBeVisible();

  // Settings lists B as blocked; Unblock empties the list and brings back no friendship.
  const blocked = await blockedList(page);
  await expect(blocked.getByRole("listitem")).toContainText([B]);
  // Unblock is in the sheet's button column, at the other buttons' size (docs/milestones/M30-filled-kit.md).
  const sizeOf = async (name: string) => {
    const { x, width, height } = (await page.getByRole("dialog", { name: "Settings" }).getByRole("button", { name, exact: true }).boundingBox())!;
    return { x, width, height };
  };
  // Measured once the sheet has slid in (globals.css, dialog): mid-slide the second is read further along than the first.
  await still(page);
  expect(await sizeOf("Unblock")).toEqual(await sizeOf("Sign out"));
  await blocked.getByRole("button", { name: "Unblock" }).click();
  await expect(blocked.getByText("You haven't blocked anyone.")).toBeVisible();
  await page.reload();
  await openCard(page, "Your friends");
  await expect(friends(page).getByText("No friends yet.")).toBeVisible();
  await other.context().close();
});

test("a sender is blocked from their profile, which takes the request off the blocker's page, and the sender still sees it waiting", async ({ page, browser }) => {
  test.slow();
  const other = await (await browser.newContext()).newPage();
  await page.goto("/friends");
  await signInAndPick(page, "frc");
  await other.goto("/friends");
  await signInAndPick(other, "frd");
  await send(other, `frc${RUN}`);
  await page.reload();
  await expect(tab(page)).toHaveAccessibleName("Friends 1 friend request");
  // The request is answered with two buttons; blocking its sender is on their profile, a tap on the name away.
  await expect(requests(page).getByRole("listitem").getByRole("button")).toHaveText(["Accept", "Decline"]);
  await requests(page).getByRole("link", { name: `frd${RUN}`, exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/u/frd${RUN}$`));
  page.once("dialog", (dialog) => void dialog.accept());
  const you = page.getByRole("region", { name: "You and this player" });
  await you.getByRole("button", { name: "Block", exact: true }).click();
  await expect(you).toContainText("You've blocked this player.");
  // Back by the tab, as a player goes. The lists have loaded once the friends card says there are none, so a missing
  // requests card means the request is gone, not still loading.
  await tab(page).click();
  await openCard(page, "Your friends");
  await expect(friends(page).getByText("No friends yet.")).toBeVisible();
  await expect(requests(page)).toHaveCount(0);
  await expect(tab(page)).toHaveAccessibleName("Friends");
  await expect((await blockedList(page)).getByRole("listitem")).toContainText([`frd${RUN}`]);
  // The blocked sender's page reads as if nothing happened.
  await other.reload();
  await openCard(other, "Friend requests");
  await expect(requests(other).getByRole("list", { name: "Requests you sent" }).getByRole("listitem")).toContainText([`frc${RUN}`]);
  await other.context().close();
});

// M20 20n-3 (the second look audit's finding 2; answers 79 and 80): on a phone a friend's row is the avatar and name, one
// line, as the link to their profile, and a ⋯ that holds Remove and Block; no Profile button. Sets its own phone size.
test("on a phone a friend's row is their name on one line, the link to their profile, with Remove and Block behind its ⋯", async ({ browser }) => {
  test.slow(); // two sign-ins and a friendship made on the screens, as the test above
  const PHONE = { width: 390, height: 844 };
  const page = await (await browser.newContext({ viewport: PHONE })).newPage();
  await page.goto("/friends");
  await signInAndPick(page, "fre");
  const other = await (await browser.newContext({ viewport: PHONE })).newPage();
  await other.goto("/friends");
  await signInAndPick(other, "frf");
  await befriend(page, "fre", other, "frf");
  const name = "Bartholomew Fitzwilliams";
  await DB.query("update private.profile set display_name = $2 where username = $1", [`frf${RUN}`, name]);
  await page.goto("/friends");
  await openCard(page, "Your friends");

  const row = friends(page).getByRole("listitem");
  const link = row.getByRole("link", { name, exact: true });
  await expect(link).toHaveAttribute("href", `/u/frf${RUN}`);
  // One line: the row is the controls' 44px and its borders and padding, not a name broken a letter a line.
  expect((await row.boundingBox())!.height).toBeLessThan(70);
  expect((await link.getByText(name).boundingBox())!.height).toBeLessThan(30);
  await expect(page.getByRole("link", { name: /profile/i })).toHaveCount(0);
  await expect(row.getByRole("button", { name: "Remove" })).toHaveCount(0);
  await expect(row.getByRole("button", { name: "Block" })).toHaveCount(0);

  const more = row.getByRole("button", { name: `Actions for ${name}`, exact: true });
  await more.click();
  await expect(row.getByRole("button", { name: "Remove", exact: true })).toBeVisible();
  await expect(row.getByRole("button", { name: "Block", exact: true })).toBeVisible();
  // The open menu stays on the screen, with no sideways scroll.
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.keyboard.press("Escape");

  await link.click();
  await expect(page).toHaveURL(new RegExp(`/u/frf${RUN}$`));
});

// M24 24c (docs/milestones/M24-groups-tab-and-favourites.md, answers 16 and 19): a star on a friend's row makes them a
// favourite, first in Your friends and on the Friends today card, kept after a reload; the friend sees nothing of it.
// M25 25c (docs/milestones/M25-less-on-the-page.md, answers 3, 8, 13 and 14): Find a player, Friend requests and Your
// friends are closed headings that open on a tap, closed again on each visit; Friend requests isn't there with no
// request, and is open by itself while one waits for the player's answer.
test("the Friends tab's lists are closed headings with their counts, and Friend requests opens by itself while one waits", { tag: "@visual" }, async ({ page, browser }) => {
  test.slow();
  // The test runs at phone and desktop size at once, so each size has its own two players.
  const size = page.viewportSize()!.width < 600 ? "p" : "d";
  const [me, them] = [`fl${size}m`, `fl${size}t`];
  const other = await (await browser.newContext({ viewport: page.viewportSize() })).newPage();
  await page.goto("/friends");
  await signInAndPick(page, me);
  await other.goto("/friends");
  await signInAndPick(other, them);
  const find = page.getByRole("region", { name: "Find a player" });
  const open = (card: ReturnType<typeof friends>) => card.locator("details[open]");

  // No request: a closed search row (M48) and a closed heading, each a 44px control, nothing of theirs shown, no sideways scroll.
  await expect(friends(page).locator("summary")).toHaveText("Your friends0 friends");
  const search = find.getByRole("button", { name: "Find a player", exact: true });
  await expect(search).toHaveAttribute("aria-expanded", "false");
  await expect(requests(page)).toHaveCount(0);
  await expect(open(friends(page))).toHaveCount(0);
  for (const control of [search, friends(page).locator("summary")]) expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(find.getByLabel("Their exact username")).toHaveCount(0);
  await expect(friends(page).getByText("No friends yet.")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);

  // A tap opens one, Enter on it closes and opens it, and a reload closes it.
  await search.click();
  await expect(find.getByLabel("Their exact username")).toBeFocused();
  await friends(page).locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(friends(page).getByText("No friends yet. Find a player by their username, above.")).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(friends(page).getByText("No friends yet.")).toHaveCount(0);
  await page.reload();
  await expect(search).toHaveAttribute("aria-expanded", "false");

  // A request sent: the sender's card is there, closed, as nothing waits for their answer.
  await send(other, `${me}${RUN}`);
  await other.reload();
  await expect(requests(other).locator("summary")).toHaveText("Friend requests");
  await expect(open(requests(other))).toHaveCount(0);
  await requests(other).locator("summary").click();
  await expect(requests(other).getByRole("list", { name: "Requests you sent" }).getByRole("listitem")).toContainText([`${me}${RUN}`]);

  // The one it waits for sees the card open by itself, with its count, and the other two closed.
  await page.reload();
  await expect(requests(page).locator("summary")).toHaveText("Friend requests1 waiting for your answer");
  await expect(requests(page).getByRole("button", { name: "Accept" })).toBeVisible();
  await expect(search).toHaveAttribute("aria-expanded", "false");
  await expect(open(friends(page))).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  // Closed by a tap, it stays closed; back on the tab without a reload, it is open by itself again.
  await requests(page).locator("summary").click();
  await expect(requests(page).getByRole("button", { name: "Accept" })).toHaveCount(0);
  const nav = page.getByRole("navigation", { name: "Main" });
  await nav.getByRole("link", { name: "Today", exact: true }).click();
  await expect(page).toHaveURL((url) => url.pathname === "/");
  await nav.getByRole("link", { name: /^Friends/ }).click();
  await expect(page).toHaveURL((url) => url.pathname === "/friends");

  // Accepted: the card goes, and Your friends counts one, still closed.
  await requests(page).getByRole("button", { name: "Accept" }).click();
  await expect(requests(page)).toHaveCount(0);
  await expect(friends(page).locator("summary")).toHaveText("Your friends1 friend");
  await expect(open(friends(page))).toHaveCount(0);
  await friends(page).locator("summary").click();
  await expect(friends(page).getByRole("listitem")).toContainText([`${them}${RUN}`]);
});

test("a starred friend comes first in Your friends and on Friends today, after a reload too, and isn't told", { tag: "@visual" }, async ({ page, browser }) => {
  test.slow(); // three sign-ins and two friendships made on the screens
  // The test runs at phone and desktop size at once, so each size has its own three players.
  const size = page.viewportSize()!.width < 600 ? "p" : "d";
  const [me, abe, zed] = [`fv${size}m`, `fv${size}a`, `fv${size}z`];
  await page.goto("/friends");
  await signInAndPick(page, me);
  let zedsPage = page;
  for (const [name, shown] of [[abe, "Abe"], [zed, "Zed"]] as const) {
    const other = await (await browser.newContext({ viewport: page.viewportSize() })).newPage();
    await other.goto("/friends");
    await signInAndPick(other, name);
    await befriend(page, me, other, name);
    await DB.query("update private.profile set display_name = $2 where username = $1", [`${name}${RUN}`, shown]);
    if (name === abe) await other.context().close();
    else zedsPage = other;
  }
  await page.goto("/friends");
  await openCard(page, "Your friends");
  const rows = friends(page).getByRole("listitem");
  const today = page.getByRole("region", { name: "Friends today" }).getByRole("listitem");
  await expect(rows).toContainText(["Abe", "Zed"]);
  await expect(today).toContainText(["Abe", "Zed"]);

  const star = friends(page).getByRole("button", { name: "Favourite Zed", exact: true });
  await expect(star).toHaveAttribute("aria-pressed", "false");
  await expect(star).toHaveText("☆");
  // The star is a 44px control in the row, which stays one line with no sideways scroll.
  const [box, row] = [(await star.boundingBox())!, (await rows.filter({ hasText: "Zed" }).boundingBox())!];
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(box.x + box.width).toBeLessThanOrEqual(row.x + row.width);
  expect(row.height).toBeLessThan(70);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await star.click();
  await expect(star).toHaveAttribute("aria-pressed", "true");
  await expect(star).toHaveText("★");
  await expect(rows).toContainText(["Zed", "Abe"]);
  await expect(today).toContainText(["Zed", "Abe"]);
  await page.reload();
  await openCard(page, "Your friends");
  await expect(rows).toContainText(["Zed", "Abe"]);
  await expect(today).toContainText(["Zed", "Abe"]);
  await expect(star).toHaveAttribute("aria-pressed", "true");
  // Zed's own list says nothing of it: their star on the player is still empty.
  await zedsPage.goto("/friends");
  await openCard(zedsPage, "Your friends");
  await expect(friends(zedsPage).getByRole("button", { name: /^Favourite / })).toHaveAttribute("aria-pressed", "false");

  // Tapped again, the star clears and the names are in their usual order.
  await star.click();
  await expect(star).toHaveAttribute("aria-pressed", "false");
  await expect(rows).toContainText(["Abe", "Zed"]);
  await expect(today).toContainText(["Abe", "Zed"]);
});

// The human, 2026-12-24 (docs/milestones/M29-declutter.md): "you click the ... and it says remove or block, like the text is
// like all vertical for some reason".
test("the words in a friend's ⋯ menu each stay on one line, inside the screen", { tag: "@visual" }, async ({ page, browser }) => {
  test.slow(); // two sign-ins and a friendship made on the screens
  // The test runs at phone and desktop size at once, so each size has its own players.
  const size = page.viewportSize()!.width < 600 ? "p" : "d";
  await page.goto("/friends");
  await signInAndPick(page, `fw${size}m`);
  const other = await (await browser.newContext({ viewport: page.viewportSize() })).newPage();
  await other.goto("/friends");
  await signInAndPick(other, `fw${size}o`);
  await befriend(page, `fw${size}m`, other, `fw${size}o`);
  await other.context().close();
  await page.goto("/friends");
  await openCard(page, "Your friends");
  await friends(page).getByRole("button", { name: /^Actions for / }).click();
  // Measured once it has popped in: mid-pop it's scaled down (kit .pop).
  await friends(page).getByRole("button", { name: "Block", exact: true }).evaluate((el) => Promise.all(document.getAnimations().filter((a) => (a.effect as KeyframeEffect).target?.contains(el)).map((a) => a.finished)));
  for (const word of ["Remove", "Block"]) {
    const action = friends(page).getByRole("button", { name: word, exact: true });
    await expect(action).toBeVisible();
    const lines = await action.evaluate((el) => {
      const text = document.createRange();
      text.selectNodeContents(el);
      return new Set([...text.getClientRects()].map((r) => Math.round(r.top))).size;
    });
    expect(lines, word).toBe(1);
    const box = (await action.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  }
});
