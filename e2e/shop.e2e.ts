// The shop of frames as a player meets it (docs/milestones/M34-dabloons.md, 34d and 34e): opened from the coin, one of today's
// frames bought in two presses, worn only once Wear is pressed (34l), changed, tried on and taken off from the collection on Me, and seen by a friend and a
// group member round the player's row and on their profile. What buying refuses is src/dabloons/shop.plor-app.db.test.ts's.
import { randomUUID } from "node:crypto";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { Pool } from "pg";
import { FRAME_PRICES, SHOP } from "../src/config/tunables";
import { FRAMES, SPECIAL_FRAMES } from "../src/dabloons/frames";
import { todaysFrames } from "../src/dabloons/rotation";
import { RUN, openBoard, playToEnd, signInAndPick } from "./players";
import { removePuzzle, todayPuzzle, type TodayPuzzle } from "./puzzle";
import { localStack } from "../scripts/slot.ts";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });
// Players this file adds straight to the database.
const extra: string[] = [];
let puzzle: TodayPuzzle;

test.beforeAll(async () => {
  puzzle = await todayPuzzle(DB);
});

test.afterAll(async () => {
  await DB.query("delete from auth.users where email like $1 or id = any($2::uuid[])", [`${RUN}-%@example.test`, extra]);
  await removePuzzle(DB, puzzle);
  await DB.end();
});

const counter = (page: Page, total: string) => page.locator("[data-purse]").filter({ visible: true }).filter({ hasText: new RegExp(`^${total} dabloons$`) });
const shop = (page: Page) => page.getByRole("region", { name: "Shop", exact: true });
const idOf = async (name: string) => (await DB.query<{ id: string }>("select id from auth.users where email = $1", [`${RUN}-${name}@example.test`])).rows[0].id;

// Dabloons the player has already been shown, from a day before the launch.
async function give(name: string, amount: number): Promise<string> {
  const id = await idOf(name);
  await DB.query("with paid as (insert into private.dabloon_ledger (user_id, reason, day, amount) values ($1, 'daily', '2001-03-05', $2) returning id) insert into private.dabloon_seen (user_id, payment_id) select $1, id from paid", [id, amount]);
  return id;
}
// The second press, once it is more than half a second after the first (src/app/shop.tsx, ONE_PRESS_MS).
async function confirm(page: Page, frame: Offer): Promise<void> {
  await page.waitForTimeout(600);
  await shop(page).getByRole("button", { name: `Buy for ${frame.cost}? ${frame.name}` }).click();
}
// What the shop offers this player today, cheapest first (src/dabloons/rotation.ts).
type Offer = { id: string; name: string; price: number; cost: string };
async function offers(name: string): Promise<Offer[]> {
  const { rows } = await DB.query<{ day: string }>("select private.today()::text as day");
  const today = todaysFrames(await idOf(name), rows[0].day, []);
  return FRAMES.filter((f) => today.includes(f.id))
    .map((f) => ({ id: f.id, name: f.name, price: FRAME_PRICES[f.tier], cost: FRAME_PRICES[f.tier].toLocaleString("en-US") }))
    .toSorted((a, b) => a.price - b.price);
}
const WORN = ["ticket", "tape", "neon", "vines", "dragon", "bedtime", "arcade", "botanical"];
const noSideScroll = (page: Page) => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

test("the coin opens today's shop: a frame is bought in two presses and worn with its Wear button, then changed, tried on and taken off in the collection", { tag: "@visual" }, async ({ page }, { project }) => {
  const name = `sh${project.name[0]}`;
  await page.goto("/");
  await signInAndPick(page, name);
  await expect(counter(page, "0")).toBeVisible();
  const [first, second, third] = await offers(name);
  await give(name, first.price + second.price);
  await page.reload();
  // The Shop is a page of its own, named so, with the odds of each rarity said (M34 34g).
  await page.goto("/shop");
  await expect(shop(page).getByRole("list", { name: "Odds" }).getByRole("listitem")).toHaveText(["Legendary4%", "Epic11.5%", "Rare25.3%", "Uncommon59.1%"]);
  // A press on a frame's picture tries it on: a sample board and a sample profile, and the page behind is as it was.
  await shop(page).getByRole("button", { name: `Preview ${first.name}` }).click();
  const preview = page.getByRole("dialog", { name: first.name });
  // With its line of flavor text (34l).
  await expect(preview.getByText(FRAMES.find((f) => f.id === first.id)!.flavor, { exact: true })).toBeVisible();
  await expect(preview.getByText("How to get it")).toHaveCount(0);
  await expect(preview.getByRole("list", { name: "Sample leaderboard" }).locator(`[data-frame=${first.id}]`)).toBeVisible();
  await expect(preview.getByRole("group", { name: "Sample profile" })).toHaveAttribute("data-frame", first.id);
  await preview.getByRole("button", { name: "Close" }).click();
  await expect(preview).toBeHidden();
  // Every frame there is, by rarity, each rarity shut until pressed, with its price; one of them is tried on from there.
  const catalog = shop(page).getByRole("region", { name: "All frames" });
  for (const tier of ["legendary", "epic", "rare", "uncommon"] as const) {
    const all = FRAMES.filter((f) => f.tier === tier && !SPECIAL_FRAMES.includes(f.id));
    await catalog.getByText(`${all.length} frames${FRAME_PRICES[tier].toLocaleString("en-US")} dabloons each`).click();
    await expect(catalog.getByRole("list", { name: new RegExp(`^${tier} frames$`, "i") }).getByRole("listitem")).toHaveCount(all.length);
  }
  // The special frames are listed, to look at and try on, with nothing to buy them with (M34 34h and 34k).
  await catalog.getByText("SpecialNot for sale").click();
  const special = catalog.getByRole("list", { name: "Special frames" }).getByRole("listitem");
  await expect(special).toHaveCount(SPECIAL_FRAMES.length);
  await expect(special.filter({ hasText: "Knitted scarf" }).getByText("Not for sale")).toBeVisible();
  // Each says how it is got, on its card and in its preview (34l).
  await expect(special.filter({ hasText: "Knitted scarf" }).getByText("How to get it A gift to every player, Christmas 2026.")).toBeVisible();
  const founder = special.filter({ hasText: "Founder" });
  await expect(founder.getByText("Not for sale")).toBeVisible();
  await expect(founder.getByRole("button")).toHaveAccessibleName("Preview Founder");
  await founder.getByRole("button").click();
  const own = page.getByRole("dialog", { name: "Founder" });
  await expect(own.getByText("Legendary")).toHaveCount(0);
  await expect(own.getByText("How to get it Only for Plor's founder.")).toBeVisible();
  // Its tier is Special, under Plor's logo in place of a rarity's symbol.
  await expect(own.locator("[data-tier=special]")).toHaveText("Special");
  await expect(own.locator("[data-tier=special] svg path")).toHaveCount(3);
  await expect(own.locator("[data-frame=founder] > span[aria-hidden]:last-child")).toHaveCount(2);
  await page.keyboard.press("Escape");
  await expect(catalog.locator("[data-frame] > span[aria-hidden]:last-child")).toHaveCount(FRAMES.length);
  await noSideScroll(page);
  // Ocean wave's waves reach furthest past a row's sides: the preview cuts them and does not scroll sideways.
  await catalog.getByRole("button", { name: "Preview Ocean wave", exact: true }).click();
  const wide = page.getByRole("dialog", { name: "Ocean wave" });
  await expect(wide.locator("[data-frame=oceanwave] > span[aria-hidden]:last-child")).toHaveCount(2);
  expect(await wide.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
  await page.keyboard.press("Escape");
  await page.goto("/");
  await counter(page, (first.price + second.price).toLocaleString("en-US")).click();
  await expect(page).toHaveURL("/shop");
  const row = page.locator("[data-frame]").filter({ visible: true });
  await expect(row).toHaveCount(SHOP.slots);
  await noSideScroll(page);

  // A last row that isn't full is in the middle, and the odds fill their row to both ends (the human, 2026-12-27).
  const today = shop(page).getByRole("region", { name: "Today's frames" });
  const spare = (list: Locator) =>
    list.evaluate((ul) => {
      const [box, all] = [ul.getBoundingClientRect(), [...ul.children].map((li) => li.getBoundingClientRect())];
      const last = all.filter((li) => Math.abs(li.bottom - all.at(-1)!.bottom) < 1);
      return { left: Math.round(last[0].left - box.left), right: Math.round(box.right - last.at(-1)!.right) };
    });
  const frames = await spare(today.getByRole("list").first());
  expect(Math.abs(frames.left - frames.right)).toBeLessThanOrEqual(1);
  expect(await spare(today.getByRole("list", { name: "Odds" }))).toEqual({ left: 0, right: 0 });

  // A frame's name, rarity and price are over its picture, its button under it (34l).
  const offer = shop(page).getByRole("region", { name: "Today's frames" }).getByRole("listitem").filter({ has: page.getByRole("button", { name: `Preview ${first.name}`, exact: true }) });
  const [head, picture, buy] = await Promise.all(
    [offer.getByText(`${first.cost} dabloons`), offer.locator("[data-frame]"), offer.getByRole("button", { name: `Buy ${first.name}`, exact: true })].map((l) => l.boundingBox()),
  );
  expect(head!.y + head!.height).toBeLessThanOrEqual(picture!.y);
  expect(buy!.y).toBeGreaterThanOrEqual(picture!.y + picture!.height);
  // The first press only asks; asking for another takes the question back.
  // So does a double tap.
  await shop(page).getByRole("button", { name: `Buy ${first.name}`, exact: true }).dblclick();
  await expect(shop(page).getByRole("button", { name: `Buy for ${first.cost}? ${first.name}` })).toBeVisible();
  await shop(page).getByRole("button", { name: `Buy ${second.name}`, exact: true }).click();
  await expect(shop(page).getByRole("button", { name: /^Buy for/ })).toHaveCount(1);
  await confirm(page, second);
  // It says it is owned, and its price is gone (the human, 2026-12-27).
  const bought = shop(page).getByRole("region", { name: "Today's frames" }).getByRole("listitem").filter({ has: page.getByRole("button", { name: `Preview ${second.name}`, exact: true }) });
  await expect(bought.getByText("Owned", { exact: true })).toBeVisible();
  await expect(bought.getByText(`${second.cost} dabloons`)).toHaveCount(0);
  await expect(shop(page).getByRole("region", { name: "Today's frames" }).getByText("Owned", { exact: true })).toHaveCount(1);
  // Bought is not worn: its button now offers to wear it (34l).
  await expect(shop(page).getByRole("button", { name: `Wear ${second.name}`, exact: true })).toBeVisible();
  await expect(shop(page).getByRole("button", { name: /^Wearing/ })).toHaveCount(0);
  await expect(counter(page, first.cost)).toBeVisible();

  await shop(page).getByRole("button", { name: `Buy ${first.name}`, exact: true }).click();
  await confirm(page, first);
  await expect(counter(page, "0")).toBeVisible();
  await shop(page).getByRole("button", { name: `Wear ${first.name}`, exact: true }).click();
  await expect(shop(page).getByRole("button", { name: `Wearing ${first.name}, take it off` })).toBeVisible();
  // Bought today, both stay in today's shop; one it can't pay for says how far off it is.
  await expect(row).toHaveCount(SHOP.slots);
  await expect(shop(page).getByRole("button", { name: `Buy ${third.name}`, exact: true })).toBeDisabled();
  await expect(shop(page).getByText(`${third.cost} to go`).first()).toBeVisible();

  // On Me it's round the player's card, and the collection changes it and takes it off.
  await shop(page).getByRole("link", { name: "Your collection" }).click();
  const card = page.locator("[data-frame]").filter({ has: page.getByRole("heading", { name: `${name}${RUN}` }) }).filter({ visible: true });
  await expect(card).toHaveAttribute("data-frame", first.id);
  const collection = page.getByRole("region", { name: "Collection" }).filter({ visible: true });
  await expect(collection.getByText(`2 of ${FRAMES.length} frames`)).toBeVisible();
  // A press on a frame's picture there tries it on, as in the shop (34l).
  await collection.getByRole("button", { name: `Preview ${second.name}`, exact: true }).click();
  const tried = page.getByRole("dialog", { name: second.name });
  await expect(tried.getByRole("group", { name: "Sample profile" })).toHaveAttribute("data-frame", second.id);
  await expect(tried.getByText(FRAMES.find((f) => f.id === second.id)!.flavor, { exact: true })).toBeVisible();
  await tried.getByRole("button", { name: "Close" }).click();
  await expect(tried).toBeHidden();
  await collection.getByRole("button", { name: `Wear ${second.name}` }).click();
  await expect(card).toHaveAttribute("data-frame", second.id);
  await expect(collection.getByRole("button", { name: `Wear ${first.name}` })).toBeVisible();
  await collection.getByRole("button", { name: `Wearing ${second.name}, take it off` }).click();
  await expect(collection.getByRole("button", { name: /^Wearing/ })).toHaveCount(0);
  await expect(card).toHaveCount(0);
  await noSideScroll(page);
  await page.reload();
  await expect(page.getByRole("heading", { name: `${name}${RUN}` })).toBeVisible();
  await expect(card).toHaveCount(0);
});

test("a friend and a group member see the frame round the player's row and on their profile", { tag: "@visual" }, async ({ page }, { project }) => {
  const name = `sv${project.name[0]}`;
  await page.goto("/");
  await signInAndPick(page, name);
  await expect(counter(page, "0")).toBeVisible();
  const viewer = await idOf(name);
  // Played, so today's boards are open to them (docs/milestones/M22-todays-board.md, answer 1).
  await playToEnd(page);
  // Eight players with a frame each, friends of the viewer and in a group with them: the three that fill their row, and
  // one of each way of drawing (flat, doodle, paper, pixel, line art).
  const group = (await DB.query<{ id: string }>(
    "with g as (insert into private.player_group (name, creator_id, invite_code) values ('Frames', $1, $2) returning id), m as (insert into private.group_member (group_id, user_id) select id, $1 from g) select id from g",
    [viewer, randomUUID().replaceAll("-", "").slice(0, 10)],
  )).rows[0].id;
  const called = (frame: string) => `${frame}${project.name[0]}${RUN}`.slice(0, 20);
  for (const frame of WORN) {
    const id = randomUUID();
    extra.push(id);
    await DB.query("insert into auth.users (id, email) values ($1, $2)", [id, `${id}@example.test`]);
    await DB.query("insert into private.profile (user_id, username) values ($1, $2)", [id, called(frame)]);
    await DB.query("insert into private.dabloon_purchase (user_id, frame, price) values ($1, $2, 1)", [id, frame]);
    await DB.query("update private.profile set frame = $2 where user_id = $1", [id, frame]);
    await DB.query("insert into private.friendship (user_a, user_b) values (least($1::uuid, $2::uuid), greatest($1::uuid, $2::uuid))", [id, viewer]);
    await DB.query("insert into private.group_member (group_id, user_id) values ($1, $2)", [group, id]);
  }
  for (const path of ["/friends", `/groups/${group}`]) {
    await openBoard(page, path);
    for (const period of ["Today", "This week"]) {
      await page.getByRole("region", { name: /leaderboard/i }).filter({ visible: true }).getByText(period, { exact: true }).first().click();
      const list = page.getByRole("region", { name: period, exact: true }).filter({ visible: true });
      for (const frame of WORN) await expect(list.locator(`li[data-frame=${frame}]`).filter({ hasText: called(frame) })).toHaveCount(1);
    }
    await expect(page.getByRole("listitem").filter({ hasText: "(you)" }).filter({ visible: true })).not.toHaveAttribute("data-frame");
    await noSideScroll(page);
  }
  // A comment wears its author's frame too, in a group's thread and in the feed (M34 34i): the viewer's own, in the
  // frame that draws the most past its row, with a long comment so the row is a tall one.
  await DB.query("insert into private.dabloon_purchase (user_id, frame, price) values ($1, 'founder', 0)", [viewer]);
  await DB.query("update private.profile set frame = 'founder' where user_id = $1", [viewer]);
  const long = "Framed words that run on for a while so the comment takes more than one line on a phone, as real ones do.";
  for (const [body, thread] of [["Framed in the feed", null], ["Framed first", group], [long, group]]) {
    await DB.query(
      "insert into private.comment (user_id, game_id, puzzle_date, body, group_id) select user_id, game_id, puzzle_date, $2, $3 from private.run where user_id = $1 and puzzle_date = private.today() limit 1",
      [viewer, body, thread],
    );
  }
  await page.reload();
  const comments = page.getByRole("region", { name: "Comments", exact: true }).filter({ visible: true });
  await comments.locator("summary").click();
  const inThread = comments.locator("li[data-frame=founder]").filter({ hasText: long });
  await expect(inThread.locator("> span[aria-hidden]:last-child")).toBeVisible();
  // The words stay inside the row, clear of the seal on its corner.
  const [row, words] = [(await inThread.boundingBox())!, (await inThread.getByText(long).boundingBox())!];
  expect(words.x).toBeGreaterThanOrEqual(row.x);
  expect(words.x + words.width).toBeLessThanOrEqual(row.x + row.width);
  // A framed comment's menu opens over the framed comment after it: Delete can be pressed.
  const firstOne = comments.locator("li[data-frame=founder]").filter({ hasText: "Framed first" });
  await firstOne.locator("button[aria-expanded]").click();
  await firstOne.getByRole("button", { name: "Delete" }).click();
  await expect(firstOne).toHaveCount(0);
  await noSideScroll(page);
  // The founder's dabloons (34i): a count in the millions stays on one line in its pill, down to the narrowest phone.
  await DB.query(
    "with paid as (insert into private.dabloon_ledger (user_id, reason, day, amount) values ($1, 'founder', private.today(), 9999999) returning id) insert into private.dabloon_seen (user_id, payment_id) select $1, id from paid on conflict (user_id) do update set payment_id = excluded.payment_id",
    [viewer],
  );
  const size = page.viewportSize()!;
  if (size.width < 600) await page.setViewportSize({ width: 320, height: size.height });
  await page.goto("/");
  const purse = page.locator("[data-purse]").filter({ visible: true }).filter({ hasText: /^\d{1,2},\d{3},\d{3} dabloons$/ });
  await expect(purse).toBeVisible();
  // 1.875rem, the pill's one line (shell.module.css, .streak).
  expect((await purse.boundingBox())!.height).toBeLessThanOrEqual(31);
  expect(await purse.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  await noSideScroll(page);
  await page.setViewportSize(size);
  await page.goto("/");
  await expect(page.locator("[data-frame=founder]").filter({ hasText: "Framed in the feed" }).filter({ visible: true }).locator("> span[aria-hidden]:last-child")).toBeVisible();
  await noSideScroll(page);
  await openBoard(page, "/friends");
  await page.getByRole("link", { name: called("vines"), exact: true }).filter({ visible: true }).first().click();
  await expect(page.locator("[data-frame=vines]").getByRole("heading", { name: called("vines") }).filter({ visible: true })).toBeVisible();
  await noSideScroll(page);
});

// Each of a row's words against what is really drawn behind it, textures and shadows too: the row's picture with its words
// clear is read where the words are (WCAG 2.2 1.4.3). src/app/colors.test.ts holds the plain fills to it in every theme.
// The whole collection is pictured twice a theme, with and without its words, and each row is read out of the two pictures:
// a picture a row took CI past the test's time once there were 125 frames.
async function contrast(page: Page, region: Locator): Promise<Record<string, number>> {
  const rows = region.locator("[data-frame]");
  const words = await region.screenshot({ scale: "css" });
  await rows.evaluateAll((all) => all.forEach((el) => el.setAttribute("data-clear", "")));
  const behind = await region.screenshot({ scale: "css" });
  await rows.evaluateAll((all) => all.forEach((el) => el.removeAttribute("data-clear")));
  const boxes = await region.evaluate((el) => {
    const origin = el.getBoundingClientRect();
    return [...el.querySelectorAll("[data-frame]")].map((row) => {
      const box = row.getBoundingClientRect();
      const corner = [box.left - origin.left, box.top - origin.top, box.width, box.height].map(Math.round);
      return { id: row.getAttribute("data-frame")!, box: corner, colour: getComputedStyle(row.querySelector("b")!).color };
    });
  });
  return page.evaluate(
    async ([a, b, all]) => {
      const read = async (png: string) => {
        const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
        const ctx = new OffscreenCanvas(image.width, image.height).getContext("2d")!;
        ctx.drawImage(image, 0, 0);
        return ctx;
      };
      const luminance = (r: number, g: number, bl: number) => {
        const [x, y, z] = [r, g, bl].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
        return 0.2126 * x + 0.7152 * y + 0.0722 * z;
      };
      const [shownAll, clearAll] = [await read(a), await read(b)];
      const found: Record<string, number> = {};
      for (const { id, box, colour } of all) {
        const [shown, clear] = [shownAll, clearAll].map((ctx) => ctx.getImageData(box[0], box[1], box[2], box[3]).data);
        const ink = colour.match(/[\d.]+/g)!.slice(0, 3).map(Number);
        const front = luminance(ink[0], ink[1], ink[2]);
        let [worst, count] = [Infinity, 0];
        for (let i = 0; i < shown.length; i += 4) {
          // A pixel well inside a letter: fully the text's colour, and changed by the words.
          const isInk = [0, 1, 2].every((c) => Math.abs(shown[i + c] - ink[c]) < 12) && [0, 1, 2].some((c) => Math.abs(shown[i + c] - clear[i + c]) > 12);
          if (!isInk) continue;
          count++;
          const back = luminance(clear[i], clear[i + 1], clear[i + 2]);
          worst = Math.min(worst, (Math.max(front, back) + 0.05) / (Math.min(front, back) + 0.05));
        }
        found[id] = count > 50 ? worst : 0;
      }
      return found;
    },
    [words.toString("base64"), behind.toString("base64"), boxes] as const,
  );
}

test("every frame keeps its row's words at 4.5:1 over what it draws, in a light and a dark theme", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await signInAndPick(page, "sq");
  // A player with every frame sees them all in their collection.
  await DB.query("insert into private.dabloon_purchase (user_id, frame, price) select $1, frame, 1 from unnest($2::text[]) frame", [await idOf("sq"), FRAMES.map((f) => f.id)]);
  // Marquee's lights reach furthest past a row's sides, here round the header too.
  await DB.query("update private.profile set frame = 'marquee' where user_id = $1", [await idOf("sq")]);
  await page.goto("/me");
  const collection = page.getByRole("region", { name: "Collection" });
  const rows = collection.locator("[data-frame]");
  await expect(rows).toHaveCount(FRAMES.length);
  await expect(rows.locator("> span[aria-hidden]:last-child")).toHaveCount(FRAMES.length);
  // In as many columns as fit, so each is read from its own row's edge.
  // No frame moves its row or what is in it (the human, 2026-12-25: "i dont really want frames to shift the actual text"):
  // every row starts and ends where the others do, and so do its picture, its name and its points' last digit. (Ticket's
  // dotted stub line is to the left of its points, inside their own box.)
  const places = await rows.evaluateAll((all) =>
    all.map((row) => {
      const at = (el: Element) => el.getBoundingClientRect();
      return [at(row).right, at(row.children[0]).left, at(row.children[0]).right, at(row.children[1]).left, at(row.querySelector("b")!).right].map((x) => Math.round(x - at(row).left)).join(" ");
    }),
  );
  const moved = await rows.evaluateAll((all, at) => all.filter((_, i) => at[i] !== at[0]).map((row) => row.getAttribute("data-frame")), places);
  expect(moved).toEqual([]);
  await page.addStyleTag({ content: "[data-clear] > :is(b, span):not(:last-child) { color: transparent !important }" });
  for (const theme of ["paper", "night"]) {
    await page.evaluate((to) => (document.documentElement.dataset.theme = to), theme);
    const found = await contrast(page, collection);
    for (const { id } of FRAMES) expect.soft(found[id], `${id} in ${theme}`).toBeGreaterThanOrEqual(4.5);
  }
  // What the drawings name is on the page once, and on a phone no drawing makes the page scroll sideways.
  expect(await page.evaluate(() => [...document.querySelectorAll("svg [id]")].map((el) => el.id).filter((id, i, all) => all.indexOf(id) !== i))).toEqual([]);
  await page.setViewportSize({ width: 390, height: 844 });
  await noSideScroll(page);
});
