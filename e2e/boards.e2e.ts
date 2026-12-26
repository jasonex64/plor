// The boards for two games (docs/milestones/M16-16f-the-shared-pieces.md, 16f-6; the human's answers 4, 20, 24, 56 and 57):
// a friend's row on Friends today lights a game's icon live once they finish it (docs/milestones/M29-declutter.md); Today's
// leaderboard card switches between the games and Overall. The viewer's friend is written in
// the database, with the triggers on, so the live board hears each change as it would from a browser (the phone's own game
// is play2.e2e.ts's). Fragments' day and words are this file's own, as the real list isn't in git.
import { expect, test, type Browser, type BrowserContext, type Page } from "@playwright/test";
import { Pool } from "pg";
import { GAME, LETTER_VALUES, SUBSTRINGS } from "../src/platform/game";
import { removePuzzle, todayPuzzle, type TodayPuzzle } from "./puzzle";
import { localStack } from "../scripts/slot.ts";
import { RUN, openBoard, signInAndPick, playToEnd } from "./players";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });
// A player who never signs in, and a finished run of Fragments with no word, are written with the round rules off, which needs
// the local superuser.
const ADMIN = new Pool({ connectionString: localStack().adminDatabaseUrl, max: 1 });
const PHONE = { width: 390, height: 844 };
// Wide enough that Today's cards sit side by side (e2e/today-games.e2e.ts), beside the right column: their row needs
// 560px (M20 answer 78) and is far past it here.
const WIDE = { width: 1920, height: 900 };
const ROUNDS = ["qk", "qm", "qnp", "qrs", "qtv", "qwx", "qyz"];
// A word for each round, as the keys score: the run's score is the scoring function's, from them.
const WORDS = ["aqkb", "aqmb", "aqnpb", "aqrsb", "aqtvb", "aqwxb", "aqyzb"];
let puzzle: TodayPuzzle;
let today = "";

test.beforeAll(async () => {
  puzzle = await todayPuzzle(DB);
  today = (await DB.query<{ d: string }>("select private.today()::text as d")).rows[0].d;
});

test.afterAll(async () => {
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await removeDay();
  await removePuzzle(DB, puzzle);
  await DB.end();
  await ADMIN.end();
});

const addDay = () =>
  DB.query("insert into private.puzzle (game_id, puzzle_date, content) values ('substrings', $1::date, $2) on conflict do nothing", [
    today,
    { format: 1, game_id: "substrings", date: today, rounds: ROUNDS, bonus_letter: "j" },
  ]);
const removeDay = () => DB.query("delete from private.puzzle where game_id = 'substrings' and puzzle_date = $1::date", [today]);

// Each test leaves nothing the next depends on: its pages are closed, so none is still fetching, and its players' runs of
// Fragments go (their rows cascade), so the next test can take the day away.
const contexts: BrowserContext[] = [];
test.afterEach(async () => {
  await Promise.all(contexts.splice(0).map((context) => context.close()));
  await DB.query("delete from private.run where game_id = 'substrings' and user_id in (select id from auth.users where email like $1)", [`${RUN}-b%@example.test`]);
});

// A signed-in viewer, whose account is from before yesterday: yesterday's friends board lists a player only from the day they
// signed up (M19 19c).
async function viewer(browser: Browser, name: string, viewport?: { width: number; height: number }) {
  const context = await browser.newContext({ viewport });
  contexts.push(context);
  const page = await context.newPage();
  await page.goto("/");
  await signInAndPick(page, name);
  await DB.query("update private.profile set created_at = now() - interval '14 days' where username = $1", [`${name}${RUN}`]);
  return page;
}

const idOf = async (name: string) => (await DB.query<{ id: string }>("select id from auth.users where email = $1", [`${RUN}-${name}@example.test`])).rows[0].id;

// The viewer's friend, who never signs in.
async function friendOf(viewerName: string, name: string): Promise<{ id: string; username: string }> {
  const email = `${RUN}-${name}@example.test`;
  const client = await ADMIN.connect();
  let id: string;
  try {
    await client.query("begin");
    await client.query("set local session_replication_role = replica");
    id = (await client.query<{ id: string }>("insert into auth.users (id, email) values (gen_random_uuid(), $1) returning id", [email])).rows[0].id;
    await client.query("commit");
  } finally {
    client.release();
  }
  const username = `${name}${RUN}`;
  await DB.query("insert into private.profile (user_id, username, created_at) values ($1, $2, now() - interval '14 days')", [id, username]);
  const viewerId = await idOf(viewerName);
  await DB.query("insert into private.friendship (user_a, user_b) values (least($1::uuid, $2::uuid), greatest($1::uuid, $2::uuid))", [id, viewerId]);
  return { id, username };
}

// A friend's Fragments run, each step with the triggers on, so the viewer's board hears it.
const beginRun = (id: string) => DB.query("insert into private.run (user_id, game_id, puzzle_date) values ($1, 'substrings', $2::date)", [id, today]);
const giveWord = (id: string, round: number) =>
  DB.query("insert into private.round_word (user_id, game_id, puzzle_date, round_idx, word_key, word) values ($1, 'substrings', $2::date, $3, $4, $4)", [id, today, round, WORDS[round]]);
const openRound = (id: string, round: number) =>
  DB.query("insert into private.question_open (user_id, game_id, puzzle_date, question_idx) values ($1, 'substrings', $2::date, $3)", [id, today, round]);

// The viewer's own run of Fragments, over: round 7 opened an hour ago, with no word, as play2.e2e.ts writes a friend's.
async function finishFragments(userId: string) {
  const client = await ADMIN.connect();
  try {
    await client.query("begin");
    await client.query("set local session_replication_role = replica");
    await client.query("insert into private.run (user_id, game_id, puzzle_date, started_at) values ($1, 'substrings', $2::date, now() - interval '1 hour')", [userId, today]);
    await client.query("insert into private.question_open (user_id, game_id, puzzle_date, question_idx, opened_at) values ($1, 'substrings', $2::date, 6, now() - interval '1 hour')", [userId, today]);
    await client.query("commit");
  } finally {
    client.release();
  }
}

// A player's points for Offbeat on last week's Monday, as a run settled after its day.
async function scoreLastWeek(userId: string, points: number) {
  const client = await ADMIN.connect();
  try {
    await client.query("begin");
    await client.query("set local session_replication_role = replica");
    const monday = "date_trunc('week', $2::date::timestamp)::date - 7";
    await client.query(`insert into private.run (user_id, game_id, puzzle_date) values ($1, 'offbeat', ${monday})`, [userId, today]);
    await client.query(`insert into private.points_ledger (user_id, game_id, puzzle_date, points, bonus) values ($1, 'offbeat', ${monday}, $3, 0)`, [userId, today, points]);
    await client.query("commit");
  } finally {
    client.release();
  }
}

// Plays Offbeat's run on a clock from Today's card to its result, and leaves the player on Today.
async function finishOffbeat(page: Page) {
  await playToEnd(page);
  await page.goto("/");
}

const board = (page: Page) => page.getByRole("region", { name: "Friends today", exact: true });
// A friend's row on Friends today, and the icons in it, read as one picture.
const row = (page: Page, username: string) => board(page).locator(":scope > ul > li").filter({ hasText: username });
const none = "No game finished yet";

test("a friend's Fragments icon lights live once they finish, beside the day's other games", async ({ browser }) => {
  test.slow();
  await addDay();
  const page = await viewer(browser, "bva");
  const friend = await friendOf("bva", "bfa");
  await finishFragments(await idOf("bva"));
  await openBoard(page);

  // One card for every game of the day, with no switch, and an icon for each (docs/milestones/M29-declutter.md).
  await expect(board(page).getByRole("radiogroup")).toHaveCount(0);
  const icons = row(page, friend.username).getByRole("img");
  await expect(icons).toHaveAccessibleName(none);
  await expect(icons.locator("svg")).toHaveCount(2);

  // The viewer has finished Fragments, so the friend's finish is announced; their rounds before it light nothing.
  await beginRun(friend.id);
  await giveWord(friend.id, 0);
  for (let round = 1; round < ROUNDS.length - 1; round++) {
    await openRound(friend.id, round);
    await giveWord(friend.id, round);
  }
  await openRound(friend.id, ROUNDS.length - 1);
  await expect(icons).toHaveAccessibleName(none);
  await giveWord(friend.id, ROUNDS.length - 1);
  await expect(icons).toHaveAccessibleName(`Finished ${SUBSTRINGS.name}`);
  // Neither their score nor their words reach the card.
  await expect(row(page, friend.username)).toHaveText(friend.username);
  await expect(board(page)).not.toContainText(WORDS[0]);
});

test("a day with an approved day in one game only shows that game's icon alone", async ({ browser }) => {
  await removeDay();
  const page = await viewer(browser, "bvb", PHONE);
  await friendOf("bvb", "bfb");
  await openBoard(page);
  await expect(row(page, `bfb${RUN}`).getByRole("img")).toHaveAccessibleName(none);
  await expect(row(page, `bfb${RUN}`).locator("[role='img'] svg")).toHaveCount(1);
});

test("Today's leaderboard card switches between the games and Overall", { tag: "@visual" }, async ({ browser }) => {
  await addDay();
  const page = await viewer(browser, "bve");
  const friend = await friendOf("bve", "bfe");
  const card = page.getByRole("region", { name: "Leaderboard", exact: true });
  const choices = card.getByRole("radiogroup", { name: "Game", exact: true });
  const names = [friend.username, `bve${RUN}`].sort();
  const list = (day: "Yesterday" | "This week") => card.getByRole("region", { name: day, exact: true }).getByRole("listitem");

  // Offbeat on load, as the other leaderboards, in points.
  await expect(choices.getByRole("radio", { name: GAME.name, exact: true })).toBeChecked();
  await expect(choices.getByRole("radio")).toHaveCount(4);
  // Each choice is its icon, its name for a screen reader only (docs/milestones/M29-declutter.md).
  for (const [i, name] of [GAME.name, SUBSTRINGS.name, LETTER_VALUES.name, "Overall"].entries()) {
    const choice = choices.locator("label").nth(i);
    await expect(choice.getByRole("radio", { name, exact: true })).toHaveCount(1);
    await expect(choice.locator("svg")).toBeVisible();
    expect((await choice.getByText(name, { exact: true }).boundingBox())!.width).toBeLessThanOrEqual(1);
  }
  // Today on load, closed until the viewer has finished that game, or each game with a par for Overall, Fragments alone
  // while Offbeat has none (docs/milestones/M22-todays-board.md, answers 3, 6 and 10; M23 23f-2, answer 60).
  await expect(card.getByRole("radio", { name: "Today", exact: true })).toBeChecked();
  for (const [game, line] of [
    [SUBSTRINGS.name, `Finish today's ${SUBSTRINGS.name} to see today's board.`],
    [LETTER_VALUES.name, `No ${LETTER_VALUES.name} today.`],
    ["Overall", `Finish today's ${SUBSTRINGS.name} to see today's board.`],
    [GAME.name, `Finish today's ${GAME.name} to see today's board.`],
  ] as const) {
    await choices.getByRole("radio", { name: game, exact: true }).check();
    await expect(card.getByRole("region", { name: "Today", exact: true })).toHaveText(line);
  }
  // Yesterday is read once chosen, after the viewer's account was dated back and the friend made.
  await card.getByText("Yesterday", { exact: true }).click();
  await expect(list("Yesterday")).toHaveText(names.map((n) => `${n}${n === `bve${RUN}` ? " (you)" : ""}: 0 points`));

  // Fragments' are points too (issue #265), Overall's a plain number, and the route is told the game.
  for (const [game, id, shown] of [[SUBSTRINGS.name, "substrings", "0 points"], [LETTER_VALUES.name, LETTER_VALUES.id, "0 points"], ["Overall", "overall", "0"]] as const) {
    const asked = page.waitForRequest((r) => new URL(r.url()).pathname === "/api/leaderboard/yesterday" && new URL(r.url()).searchParams.get("game") === id);
    await choices.getByRole("radio", { name: game, exact: true }).check();
    await asked;
    await expect(list("Yesterday")).toHaveText(names.map((n) => `${n}${n === `bve${RUN}` ? " (you)" : ""}: ${shown}`));
  }
  // The week follows the game too.
  const week = page.waitForRequest((r) => new URL(r.url()).pathname === "/api/leaderboard" && new URL(r.url()).searchParams.get("game") === "overall");
  await card.getByText("This week", { exact: true }).click();
  await week;
  await expect(list("This week")).toHaveCount(2);
});

// Today's board (docs/milestones/M22-todays-board.md): open once the viewer's own run is over, with their result screen's
// score, and a friend who hasn't played below it, on Today's card and on the Friends tab's board (answers 5 and 9).
test("today's board opens once the viewer has finished, on Today's card and the Friends tab", async ({ browser }) => {
  const page = await viewer(browser, "bvt", WIDE);
  const friend = await friendOf("bvt", "bft");
  await playToEnd(page);
  await expect(page.getByText("0 points", { exact: true })).toBeVisible();
  const rows = [`bvt${RUN} (you): 0 points`, `${friend.username}: not played yet`];
  await page.goto("/");
  const card = page.getByRole("region", { name: "Leaderboard", exact: true });
  await expect(card.getByRole("region", { name: "Today", exact: true }).getByRole("listitem")).toHaveText(rows);
  await openBoard(page);
  await expect(page.getByRole("region", { name: "Friends leaderboard" }).getByRole("region", { name: "Today", exact: true }).getByRole("listitem")).toHaveText(rows);

  // Beside a long name "not played yet" stays on one line, on the Friends tab from the narrowest phone to a computer
  // and on Today's card, which only a wide window shows (human, 2026-12-25: "the not played yet shouldnt ever bleed into
  // another line").
  await DB.query("update private.profile set display_name = $2 where username = $1", [friend.username, "W".repeat(24)]);
  for (const [path, title, widths] of [["/", "Leaderboard", [1280, 1920]], ["/friends", "Friends leaderboard", [320, 390, 1280, 1920]]] as const) {
    await page.goto(path);
    const state = page.getByRole("region", { name: title, exact: true }).getByText("not played yet", { exact: true });
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await expect(state).toBeVisible();
      const lines = await state.evaluate((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        return range.getClientRects().length;
      });
      expect(lines, `lines of "not played yet" on ${path} at ${width}px`).toBe(1);
    }
  }
});

// Inbox #250 (human, 2026-11-17, M20 answers 5 and 9): a long name is cut on one line, and each friend's icons sit in their
// own column at the row's right edge, in the same place on every row.
test("a long name is cut with an ellipsis on one line and every row's icons end at its right edge", async ({ browser }) => {
  await removeDay();
  const page = await viewer(browser, "bvf", { width: 320, height: 640 });
  const longName = "W".repeat(24);
  const [long, short] = [await friendOf("bvf", "bff"), await friendOf("bvf", "bfg")];
  await DB.query("update private.profile set display_name = $2 where username = $1", [long.username, longName]);
  await openBoard(page);
  const rows = [row(page, longName), row(page, short.username)];
  await expect(rows[0]).toHaveText(longName);
  const icons = rows.map((r) => r.getByRole("img", { name: none, exact: true }));
  const [longRow, shortRow] = await Promise.all(rows.map((r) => r.boundingBox()));
  const [longIcons, shortIcons] = await Promise.all(icons.map((c) => c.boundingBox()));
  // One line: the long name's row is as tall as the short one's, and its name keeps the 24 letters, cut by an ellipsis.
  expect(longRow!.height).toBeCloseTo(shortRow!.height, 0);
  expect(await rows[0].getByText(longName, { exact: true }).evaluate((el) => getComputedStyle(el).textOverflow)).toBe("ellipsis");
  // The icons are inside their row, with the same right edge on both.
  expect(longIcons!.x + longIcons!.width).toBeLessThanOrEqual(longRow!.x + longRow!.width);
  expect(longIcons!.x + longIcons!.width).toBeCloseTo(shortIcons!.x + shortIcons!.width, 0);
});

// M20 20i (inbox #248; docs/milestones/M20-design-rules-and-clean-up.md, answer 27): the Friends tab's and a group's
// leaderboard are one board with a Period switch, Today, This week and Last week, opened on Today on every load.
test("the Friends tab's and a group's leaderboard are one board with a Period switch, opened on Today", async ({ browser }) => {
  test.slow();
  const page = await viewer(browser, "bvp");
  await page.goto("/groups");
  await page.getByRole("region", { name: "Groups" }).getByLabel("New group's name").fill("Period Club");
  await page.getByRole("button", { name: "Create group" }).click();
  await expect(page).toHaveURL(/\/groups\/[0-9a-f-]{36}$/);
  const group = new URL(page.url()).pathname;
  for (const [path, title] of [["/friends", "Friends leaderboard"], [group, "Group leaderboard"]] as const) {
    await page.goto(path);
    const card = page.getByRole("region", { name: title });
    const period = card.getByRole("radiogroup", { name: "Period", exact: true });
    await expect(period.getByRole("radio")).toHaveCount(3);
    await expect(period.getByRole("radio", { name: "Today", exact: true })).toBeChecked();
    const shown = () => card.getByRole("region").filter({ has: page.getByRole("heading", { level: 3 }) });
    await expect(card.getByRole("region", { name: "Today", exact: true })).toBeVisible();
    await expect(shown()).toHaveCount(1);
    for (const name of ["This week", "Last week", "Today"]) {
      await period.getByRole("radio", { name, exact: true }).check();
      await expect(card.getByRole("region", { name, exact: true })).toBeVisible();
      await expect(shown()).toHaveCount(1);
    }
    // Opened on Today again on the next load.
    await period.getByRole("radio", { name: "Last week", exact: true }).check();
    await page.reload();
    await expect(page.getByRole("region", { name: title }).getByRole("radiogroup", { name: "Period", exact: true }).getByRole("radio", { name: "Today", exact: true })).toBeChecked();
  }
});

// M30 (docs/milestones/M30-filled-kit.md): no outline and no stripe on any board's row. Your own row is the tinted one,
// in bold.
test("a board's rows have no outline, and your own row is tinted and bold", async ({ browser }) => {
  test.slow();
  const page = await viewer(browser, "bvk");
  const friend = await friendOf("bvk", "bfk");
  await finishOffbeat(page);
  const slot = (name: string) =>
    page.evaluate((name) => {
      const probe = document.createElement("span");
      probe.style.color = `var(${name})`;
      document.body.append(probe);
      const color = getComputedStyle(probe).color;
      probe.remove();
      return color;
    }, name);
  const looks = (row: ReturnType<typeof page.locator>) =>
    row.evaluate((el) => ({ border: getComputedStyle(el).borderTopColor, edge: getComputedStyle(el).boxShadow, fill: getComputedStyle(el).backgroundColor, weight: getComputedStyle(el).fontWeight }));
  const CLEAR = "rgba(0, 0, 0, 0)";
  await page.goto("/friends");
  const friendRow = row(page, friend.username);
  await expect(friendRow).toBeVisible();
  expect(await looks(friendRow)).toEqual({ border: CLEAR, edge: "none", fill: await slot("--surface"), weight: "400" });
  const leaderboard = page.getByRole("region", { name: "Friends leaderboard" });
  await leaderboard.getByRole("radio", { name: "This week", exact: true }).check();
  const mine = leaderboard.getByRole("region", { name: "This week" }).getByRole("listitem").filter({ hasText: "(you)" });
  await expect(mine).toBeVisible();
  const theirs = leaderboard.getByRole("region", { name: "This week" }).getByRole("listitem").filter({ hasText: friend.username });
  expect(await looks(theirs)).toEqual({ border: CLEAR, edge: "none", fill: await slot("--surface"), weight: "400" });
  expect(await looks(mine)).toEqual({ border: CLEAR, edge: "none", fill: await slot("--soft"), weight: "700" });
});

// M20 20n-6a (inbox #268; answers 90 and 94 to 96): on a board, 1st's avatar wears a small crown and no number, the
// rest a small number on its corner, 2nd's and 3rd's with two ribbon tails; the drawings are for the eye only and make no
// row taller. The avatar starts the row, so the place takes no column (human, 2026-12-25: "just put the crown on the pfp
// area so u save space"). Players level on points share a place ("make sure ties are accounted for as just the same number").
test("the avatar wears its place on a board: a crown on 1st, a number on the rest, ribbon tails on 2nd and 3rd, a tie sharing one", async ({ browser }) => {
  const page = await viewer(browser, "bvm", WIDE);
  // Last week's Monday, with the viewer on nothing: 1st, 2nd, two level in 3rd, 5th.
  for (const [name, points] of [["bfm", 900], ["bfn", 600], ["bfo", 300], ["bfp", 300]] as const) await scoreLastWeek((await friendOf("bvm", name)).id, points);
  await page.goto("/friends");
  const card = page.getByRole("region", { name: "Friends leaderboard", exact: true });
  await card.getByRole("radiogroup", { name: "Period", exact: true }).getByText("Last week", { exact: true }).click();
  const places = card.getByRole("region", { name: "Last week", exact: true }).locator("ol > li");
  await expect(places).toHaveCount(5);
  const drawn = await places.evaluateAll((rows) =>
    rows.map((li) => {
      const badge = li.querySelector("[data-place]");
      const crown = li.querySelector("[data-crown]");
      const style = getComputedStyle(li);
      return {
        place: badge?.getAttribute("data-place") ?? null,
        crown: crown !== null,
        tails: li.querySelector("[data-tails]") !== null,
        hidden: (badge ?? crown)!.getAttribute("aria-hidden") === "true",
        height: Math.round(li.getBoundingClientRect().height),
        // How far the avatar is from the row's own padding.
        indent: Math.round(li.querySelector("[data-initial]")!.getBoundingClientRect().left - li.getBoundingClientRect().left - parseFloat(style.paddingLeft) - parseFloat(style.borderLeftWidth)),
      };
    }),
  );
  const height = drawn[4].height;
  expect(drawn).toEqual([
    { place: null, crown: true, tails: false, hidden: true, height, indent: 0 },
    { place: "2", crown: false, tails: true, hidden: true, height, indent: 0 },
    { place: "3", crown: false, tails: true, hidden: true, height, indent: 0 },
    { place: "3", crown: false, tails: true, hidden: true, height, indent: 0 },
    { place: "5", crown: false, tails: false, hidden: true, height, indent: 0 },
  ]);
  // The crown shows over the avatar's top and the tails under the number's foot, both inside the row.
  const box = (selector: string) => places.locator(selector).first().boundingBox();
  const [row1, avatar, crown, second, tails] = [await places.first().boundingBox(), await box("[data-initial]"), await box("[data-crown] path"), await box("[data-place='2']"), await box("[data-tails] path")];
  const row2 = await places.nth(1).boundingBox();
  expect(crown!.y).toBeLessThan(avatar!.y);
  expect(crown!.y).toBeGreaterThanOrEqual(row1!.y);
  expect(tails!.y + tails!.height).toBeGreaterThan(second!.y + second!.height);
  expect(tails!.y + tails!.height).toBeLessThanOrEqual(row2!.y + row2!.height);
});

// M20 20n-6b (the second look audit's finding 3; answers 77 and 91 to 93): once the player has finished a game that a
// friend has finished too, Today says the player's place in it under the cards, one line a game, and the line opens the
// Friends tab's board on that game. No friend finished, no strip.
test("Today says your place in each game you and a friend have finished, and the line opens that game's board on Friends", async ({ browser }) => {
  test.slow(); // a sign-in, two page loads and two trips to Friends
  await addDay();
  const page = await viewer(browser, "bvq", PHONE);
  const friend = await friendOf("bvq", "bfq");
  const strip = page.getByRole("region", { name: "Among friends today", exact: true });
  await finishFragments(await idOf("bvq"));
  await page.goto("/");
  await expect(page.getByRole("region", { name: SUBSTRINGS.name, exact: true }).getByRole("link", { name: "Result", exact: true })).toBeVisible();
  // Alone on the board: nothing to stand among.
  await page.waitForLoadState("networkidle");
  await expect(strip).toHaveCount(0);

  await finishFragments(friend.id);
  await page.reload();
  const line = strip.getByRole("link");
  await expect(line).toHaveCount(1);
  // Both finished with no word, so level on 0 points: they share 1st.
  await expect(line).toHaveText(`${SUBSTRINGS.name}: 1st of 2`);
  await expect(line).toHaveAttribute("href", "/friends?board=substrings");
  // Under the cards, above the feed.
  const [cards, place, feed] = await Promise.all([page.getByRole("group", { name: "Today's games", exact: true }).boundingBox(), strip.boundingBox(), page.getByRole("region", { name: "Feed", exact: true }).boundingBox()]);
  expect(place!.y).toBeGreaterThan(cards!.y + cards!.height - 1);
  expect(place!.y + place!.height).toBeLessThan(feed!.y + 1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await line.click();
  await expect(page).toHaveURL(/\/friends\?board=substrings$/);
  const card = page.getByRole("region", { name: "Friends leaderboard", exact: true });
  await expect(card.getByRole("radiogroup", { name: "Game", exact: true }).getByRole("radio", { name: SUBSTRINGS.name, exact: true })).toBeChecked();
  await expect(card.getByRole("radiogroup", { name: "Period", exact: true }).getByRole("radio", { name: "Today", exact: true })).toBeChecked();

  // Pressed again after the board was moved to another game, with Friends already visited: it opens on the line's game
  // again (20n-6b's review).
  await card.getByRole("radiogroup", { name: "Game", exact: true }).getByRole("radio", { name: GAME.name, exact: true }).click();
  await expect(card.getByRole("radiogroup", { name: "Game", exact: true }).getByRole("radio", { name: GAME.name, exact: true })).toBeChecked();
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: /^Today/ }).filter({ visible: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await strip.getByRole("link").click();
  await expect(page).toHaveURL(/\/friends\?board=substrings$/);
  await expect(page.getByRole("region", { name: "Friends leaderboard", exact: true }).filter({ visible: true }).getByRole("radiogroup", { name: "Game", exact: true }).getByRole("radio", { name: SUBSTRINGS.name, exact: true })).toBeChecked();
});
