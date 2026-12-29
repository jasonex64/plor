// M17 17b, finding a player and their profile on the screens (docs/milestones/M17-profiles-and-friend-requests.md,
// "17b design", Screens): two players in two browsers. One finds the other by username from the Friends page, sees the
// stranger's profile, and sends a request from it; the other accepts from the sender's profile; each then sees the
// friend's fuller profile, reached from the friends list too.
import { expect, test, type Page } from "@playwright/test";
import { Pool } from "pg";
import { RUN, befriend, openCard, openFind, signInAndPick } from "./players";
import { removePuzzle, todayPuzzle, type TodayPuzzle } from "./puzzle";
import { localStack } from "../scripts/slot.ts";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });

// Today's Offbeat, for the run a fixture comment hangs on (the last test).
let puzzle: TodayPuzzle;
test.beforeAll(async () => {
  puzzle = await todayPuzzle(DB);
});

test.afterAll(async () => {
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await removePuzzle(DB, puzzle);
  await DB.end();
});

const A = `pfa${RUN}`;
const B = `pfb${RUN}`;

const tab = (page: Page) => page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: /^Friends/ });
const you = (page: Page) => page.getByRole("region", { name: "You and this player" });
async function find(page: Page, typed: string) {
  const card = page.getByRole("region", { name: "Find a player" });
  await openFind(page);
  await card.getByLabel("Their exact username").fill(typed);
  await card.getByRole("button", { name: "Find", exact: true }).click();
}

test("a player is found by username, sent a request from their profile, and shows more once a friend", { tag: "@visual" }, async ({ page, browser }) => {
  test.slow();
  const other = await (await browser.newContext()).newPage();
  await page.goto("/friends");
  await signInAndPick(page, "pfa");
  await other.goto("/friends");
  await signInAndPick(other, "pfb");

  // A name nobody has: the page says so, and offers nothing.
  await find(page, `nobody${RUN}`);
  await expect(page.getByRole("main").getByText("There's no player with that username.")).toBeVisible();
  await expect(you(page)).toHaveCount(0);

  // B's name, typed with capitals and spaces: B's profile as a stranger sees it, under the Friends tab.
  await page.goto("/friends");
  await find(page, ` ${B.toUpperCase()} `);
  await expect(page).toHaveURL(new RegExp(`/u/${B}$`));
  await expect(page.getByRole("heading", { level: 2, name: B })).toBeVisible();
  await expect(tab(page)).toHaveAttribute("aria-current", "true");
  await expect(page.getByRole("region", { name: "All games" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Calendar" })).toHaveCount(0);
  await expect(page.getByText(/^Playing since /)).toHaveCount(0);

  // A adds B from the profile; B's tab counts it, and A's profile says who asked.
  await you(page).getByRole("button", { name: "Add friend" }).click();
  await expect(you(page)).toContainText("Friend request sent.");
  await expect(you(page).getByRole("button", { name: "Cancel request" })).toBeVisible();
  await other.reload();
  await expect(tab(other)).toHaveAccessibleName("Friends 1 friend request");
  await other.goto(`/u/${A}`);
  await expect(you(other)).toContainText(`${A} sent you a friend request.`);
  // The three answers are one line under the sentence, not beside it squeezing it (M29).
  const answers = you(other).getByRole("button", { name: /^(Accept|Decline|Block)$/ });
  await expect(answers).toHaveText(["Accept", "Decline", "Block"]);
  const words = (await you(other).getByText(`${A} sent you a friend request.`).boundingBox())!;
  const tops = await answers.evaluateAll((all) => all.map((b) => b.getBoundingClientRect().top));
  expect(new Set(tops).size).toBe(1);
  expect(tops[0]).toBeGreaterThanOrEqual(words.y + words.height);
  await you(other).getByRole("button", { name: "Accept" }).click();

  // Friends now: the calendar shows, no chart until a day has a score to draw (M48), and the tab's count is gone.
  await expect(you(other)).toContainText("You're friends.");
  await expect(other.getByRole("region", { name: "Calendar" })).toBeVisible();
  await expect(other.getByText("Points, last 7 days")).toHaveCount(0);
  await expect(other.getByText(/^Playing since /)).toBeVisible();
  await expect(tab(other)).toHaveAccessibleName("Friends");

  // A reaches B's profile from the friends list, and their own name opens with a way to Me.
  await page.goto("/friends");
  await openCard(page, "Your friends");
  await page.getByRole("region", { name: "Your friends" }).getByRole("link", { name: B, exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/u/${B}$`));
  await expect(you(page)).toContainText("You're friends.");
  await expect(page.getByRole("region", { name: "Calendar" })).toBeVisible();
  await page.goto(`/u/${A}`);
  await expect(you(page)).toContainText("This is you.");
  await expect(you(page).getByRole("link", { name: "Your Me page" })).toBeVisible();
});

// M20 20e (answers 81 and 82): a name opens its profile on the live board, the leaderboard, the feed and a group's
// members, with its avatar; your own name opens Me. Sets its own screen: Today has its board and leaderboard from 1200px.
test("a name opens its profile on the board, the leaderboard, the feed and a group's members; your own opens Me", async ({ browser }) => {
  test.slow(); // two sign-ins and a friendship made on the screens
  const SCREEN = { width: 1280, height: 900 };
  const page = await (await browser.newContext({ viewport: SCREEN })).newPage();
  await page.goto("/friends");
  await signInAndPick(page, "pfc");
  const other = await (await browser.newContext({ viewport: SCREEN })).newPage();
  await other.goto("/friends");
  await signInAndPick(other, "pfd");
  await befriend(page, "pfc", other, "pfd");
  const [me, friend] = [`pfc${RUN}`, `pfd${RUN}`];
  const idOf = async (name: string) => (await DB.query<{ user_id: string }>("select user_id from private.profile where username = $1", [name])).rows[0].user_id;
  const friendId = await idOf(friend);
  // Old enough for the leaderboard, as boards.e2e.ts makes its players.
  await DB.query("update private.profile set created_at = now() - interval '14 days' where username = any($1::text[])", [[me, friend]]);
  // The friend's comment in the friends' thread, written in the database with the run it hangs on: posting on the
  // screens needs a whole run played.
  await DB.query("insert into private.run (user_id, game_id, puzzle_date) values ($1, 'offbeat', private.today())", [friendId]);
  await DB.query("insert into private.comment (user_id, game_id, puzzle_date, body, group_id) values ($1, 'offbeat', private.today(), $2, null)", [friendId, `hello ${RUN}`]);
  const toProfile = (region: ReturnType<Page["getByRole"]>, name: string, href: string) => expect(region.getByRole("link", { name, exact: true })).toHaveAttribute("href", href);

  await page.goto("/friends");
  // On Friends today the whole row is the link, with no Profile button (docs/milestones/M29-declutter.md).
  const today = page.getByRole("region", { name: "Friends today" });
  await toProfile(today, `${friend} No game finished yet`, `/u/${friend}`);
  await expect(today.getByRole("link", { name: "Profile", exact: true })).toHaveCount(0);
  const board = page.getByRole("region", { name: "Friends leaderboard" });
  // Today's board waits for the viewer's own run; the week's doesn't.
  await board.getByRole("radiogroup", { name: "Period", exact: true }).getByText("This week", { exact: true }).click();
  await toProfile(board, friend, `/u/${friend}`);
  await toProfile(board, `${me} (you)`, "/me");
  // The avatar and the rest of the row are part of the way in, and not more stops for the keyboard or a screen reader.
  await expect(board.locator(`a[href="/u/${friend}"]`)).toHaveCount(3);
  await expect(board.locator(`a[href="/u/${friend}"]:not([aria-hidden])`)).toHaveCount(1);
  await expect(board.locator(`a[href="/u/${friend}"][aria-hidden="true"][tabindex="-1"] [data-initial]`)).toHaveCount(1);
  // The initial isn't underlined as a link's text is.
  expect(await board.locator(`a[href="/u/${friend}"][aria-hidden="true"]:has([data-initial])`).evaluate((a) => getComputedStyle(a).textDecorationLine)).toBe("none");

  // The picture beside a comment opens the profile as the name does, which says how many friends they have; so does Me.
  const feed = page.getByRole("region", { name: "Feed" });
  await toProfile(feed, friend, `/u/${friend}`);
  await feed.locator(`a[href="/u/${friend}"][aria-hidden="true"]`).click();
  await expect(page).toHaveURL(new RegExp(`/u/${friend}$`));
  await expect(page.getByRole("main").getByText("1 friend", { exact: true }).filter({ visible: true })).toHaveCount(1);
  await page.goto("/me");
  await expect(page.getByRole("main").getByText("1 friend", { exact: true }).filter({ visible: true })).toHaveCount(1);

  await page.goto("/groups");
  await page.getByRole("region", { name: "Groups" }).getByLabel("New group's name").fill("Name Club");
  await page.getByRole("region", { name: "Groups" }).getByRole("button", { name: "Create group" }).click();
  await expect(page).toHaveURL(/\/groups\/[0-9a-f-]{36}$/);
  await DB.query("insert into private.group_member (group_id, user_id) values ($1, $2)", [page.url().split("/").pop(), friendId]);
  await page.reload();
  const members = page.getByRole("region", { name: "Members" });
  await openCard(page, "Members");
  await toProfile(members, friend, `/u/${friend}`);
  await toProfile(members, me, "/me");

  await members.getByRole("link", { name: friend, exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/u/${friend}$`));
  await page.goto("/friends");
  await board.getByRole("radiogroup", { name: "Period", exact: true }).getByText("This week", { exact: true }).click();
  await board.getByRole("link", { name: `${me} (you)`, exact: true }).click();
  await expect(page).toHaveURL(/\/me$/);
});
