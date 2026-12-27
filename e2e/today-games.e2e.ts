// Today's game cards (docs/milestones/M16-16f-the-shared-pieces.md, 16f-2): Fragments' card before, during and after a
// run, and the cards as a carousel at every size (the card left to play in front, arrows and keyboard, one card a day when
// only one game has a day), the ones beside it peeking in. Fragments' day and words are this file's own, as the real list
// isn't in git (as play2.e2e.ts); its runs are put in their states in the database, as each state's screens are other
// files' (play2.e2e.ts plays a whole day).
import { expect, test, type Browser, type BrowserContext, type Locator, type Page } from "@playwright/test";
import { Pool } from "pg";
import { PERCENTILE_MIN_PLAYERS, SUBSTRING_ROUNDS } from "../src/config/tunables";
import { GAME, LETTER_VALUES, SUBSTRINGS } from "../src/platform/game";
import { finishClockRun } from "./game";
import { RUN, signInAndPick, playToEnd } from "./players";
import { removePuzzle, todayPuzzle, type TodayPuzzle } from "./puzzle";
import { localStack } from "../scripts/slot.ts";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });
// Runs of players who never played are written with the round rules off, which needs the local superuser.
const ADMIN = new Pool({ connectionString: localStack().adminDatabaseUrl, max: 1 });
const PHONE = { width: 390, height: 844 };
// The app's tablet width (src/app/min-width.ts, used by src/app/today-cards.tsx).
const TABLET = { width: 768, height: 1024 };
// Beside the 280px sidebar, a row wide enough for a card's band to read on one line.
const ROOMY = { width: 1100, height: 900 };
// The desktop size every @visual test runs at (CLAUDE.md, Testing): the right column leaves the row 592px.
const DESKTOP = { width: 1280, height: 720 };
const ROUNDS = ["qk", "qm", "qnp", "qrs", "qtv", "qwx", "qyz"];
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
// Tilt's day, as look-bands.e2e.ts's.
const addTilt = () =>
  DB.query("insert into private.puzzle (game_id, puzzle_date, content) values ($1, $2::date, $3) on conflict do nothing", [
    LETTER_VALUES.id,
    today,
    { format: 1, game_id: LETTER_VALUES.id, date: today, clue: "triangle", target: 16, given: { a: 2, n: 2, t: 2 } },
  ]);
const removeTilt = () => DB.query("delete from private.puzzle where game_id = $1 and puzzle_date = $2::date", [LETTER_VALUES.id, today]);
const removeDay = () => DB.query("delete from private.puzzle where game_id = 'substrings' and puzzle_date = $1::date", [today]);

// Each test leaves nothing the next depends on: its pages are closed, so none is still fetching, and its players' runs
// of Fragments go (their rows cascade), so the next test can take the day away.
const contexts: BrowserContext[] = [];
test.afterEach(async () => {
  await Promise.all(contexts.splice(0).map((context) => context.close()));
  await DB.query("delete from private.run where game_id = 'substrings' and user_id in (select id from auth.users where email like $1)", [`${RUN}-gc%@example.test`]);
  await removeTilt();
});

async function player(browser: Browser, name: string, viewport = PHONE) {
  const context = await browser.newContext({ viewport });
  contexts.push(context);
  const page = await context.newPage();
  await page.goto("/");
  await signInAndPick(page, name);
  return page;
}

const idOf = async (name: string) => (await DB.query<{ id: string }>("select id from auth.users where email = $1", [`${RUN}-${name}@example.test`])).rows[0].id;

const offbeat = (page: Page) => page.getByRole("region", { name: GAME.name, exact: true });
const fragments = (page: Page) => page.getByRole("region", { name: SUBSTRINGS.name, exact: true });
const tilt = (page: Page) => page.getByRole("region", { name: LETTER_VALUES.name, exact: true });
const previous = (page: Page) => page.getByRole("button", { name: "Previous game", exact: true });
const next = (page: Page) => page.getByRole("button", { name: "Next game", exact: true });
// A card's place in the carousel, "1 of 3", which its slide is named by; the slide in front is the one wholly in view.
const slide = (page: Page, name: string) => page.getByRole("group", { name, exact: true });
const inFront = async (page: Page, name: string) => {
  // In the middle of the row and at rest there; the sides leave room for a card to be wholly in view before it is.
  await expect.poll(() => slide(page, name).evaluate((el) => {
    const [card, row] = [el, el.parentElement!].map((e) => e.getBoundingClientRect());
    return Math.abs(card.left + card.width / 2 - row.left - row.width / 2);
  })).toBeLessThan(0.5);
  await expect(slide(page, name)).toBeInViewport({ ratio: 0.99 });
};
// A card at the side peeks in: some of it shows, and nothing in it can be used until it is in front.
const expectPeek = async (page: Page, name: string) => {
  await expect(slide(page, name)).toBeInViewport();
  await expect(slide(page, name)).not.toBeInViewport({ ratio: 0.3 });
  await expect(slide(page, name)).toHaveAttribute("inert");
};
const carousel = (page: Page) => page.getByRole("group", { name: "Today's games", exact: true });
const noArrows = async (page: Page) => {
  await expect(previous(page)).toHaveCount(0);
  await expect(next(page)).toHaveCount(0);
  await expect(carousel(page)).toHaveCount(0);
};
// The arrows stand on the card (the human, 2026-12-25: "the arrow should be large and somewhere on the on the card itself"),
// each a finger's size or more, and cover none of its words or buttons.
async function expectArrowsOnCard(page: Page, card: Locator) {
  const box = (await card.boundingBox())!;
  const things = await card.evaluate((el) => {
    const boxes = [...el.querySelectorAll("a, button, [data-look-band]")].map((e) => ({ name: e.textContent ?? "", box: e.getBoundingClientRect().toJSON() as DOMRect }));
    const words = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (words.nextNode()) {
      const range = document.createRange();
      range.selectNodeContents(words.currentNode);
      for (const rect of range.getClientRects()) if (rect.width > 1) boxes.push({ name: words.currentNode.textContent ?? "", box: rect.toJSON() as DOMRect });
    }
    return boxes;
  });
  expect(things.length).toBeGreaterThan(2);
  for (const button of [previous(page), next(page)]) {
    const arrow = (await button.boundingBox())!;
    expect(Math.min(arrow.width, arrow.height)).toBeGreaterThanOrEqual(44);
    expect(arrow.x).toBeGreaterThanOrEqual(box.x);
    expect(arrow.x + arrow.width).toBeLessThanOrEqual(box.x + box.width);
    expect(arrow.y).toBeGreaterThanOrEqual(box.y);
    expect(arrow.y + arrow.height).toBeLessThanOrEqual(box.y + box.height);
    const covered = things.filter(({ box: b }) => b.left < arrow.x + arrow.width && b.right > arrow.x && b.top < arrow.y + arrow.height && b.bottom > arrow.y);
    expect(covered.map((c) => c.name)).toEqual([]);
  }
}

// Plays Offbeat's run on a clock from Today's card to its result, with no answer, and leaves the player on Today.
async function finishOffbeat(page: Page) {
  await playToEnd(page);
  await page.goto("/");
}

// A player who never signs in, as play2.e2e.ts makes a friend: written with the rules off, which the local superuser may.
async function otherPlayer(email: string): Promise<string> {
  const client = await ADMIN.connect();
  try {
    await client.query("begin");
    await client.query("set local session_replication_role = replica");
    const { rows } = await client.query<{ id: string }>("insert into auth.users (id, email) values (gen_random_uuid(), $1) returning id", [email]);
    await client.query("commit");
    return rows[0].id;
  } finally {
    client.release();
  }
}

// A finished run of Fragments, written as play2.e2e.ts writes a friend's: round 7 opened an hour ago, with no word.
async function finishFragments(userId: string) {
  const client = await ADMIN.connect();
  try {
    await client.query("begin");
    await client.query("set local session_replication_role = replica");
    await client.query("delete from private.question_open where user_id = $1 and game_id = 'substrings' and puzzle_date = $2::date", [userId, today]);
    await client.query("delete from private.run where user_id = $1 and game_id = 'substrings' and puzzle_date = $2::date", [userId, today]);
    await client.query("insert into private.run (user_id, game_id, puzzle_date, started_at) values ($1, 'substrings', $2::date, now() - interval '1 hour')", [userId, today]);
    await client.query("insert into private.question_open (user_id, game_id, puzzle_date, question_idx, opened_at) values ($1, 'substrings', $2::date, 6, now() - interval '1 hour')", [userId, today]);
    await client.query("commit");
  } finally {
    client.release();
  }
}

test("on a phone Today opens on the game left to play, one card in the row, and the arrows on it go round", async ({ browser }) => {
  await addDay();
  const page = await player(browser, "gca");
  await inFront(page, "1 of 2");
  await expect(offbeat(page).getByRole("link", { name: "Play", exact: true })).toBeInViewport();
  const [front, row] = await Promise.all([slide(page, "1 of 2").boundingBox(), carousel(page).boundingBox()]);
  // The card in front leaves 28px a side, on a phone, for a card to peek in (today-cards.module.css).
  expect(front!.width).toBeCloseTo(row!.width - 2 * 28, 0);
  await expectPeek(page, "2 of 2");
  await expectArrowsOnCard(page, offbeat(page));
  // The narrowest phone too, on the card with the most under its band.
  await page.setViewportSize({ width: 320, height: 640 });
  await expectArrowsOnCard(page, offbeat(page));
  await next(page).click();
  await inFront(page, "2 of 2");
  await expectArrowsOnCard(page, fragments(page));
  await page.setViewportSize(PHONE);
  // How to play, opened from the card, isn't narrowed with the card's words: it is as wide as the same dialog outside it.
  await fragments(page).getByRole("button", { name: "How to play", exact: true }).click();
  const [inCard, outside] = await page.getByRole("dialog").evaluate((el) => {
    const copy = el.cloneNode(true) as HTMLDialogElement;
    copy.close();
    document.body.append(copy);
    copy.showModal();
    const widths = [(el as HTMLElement).offsetWidth, copy.offsetWidth];
    copy.close();
    copy.remove();
    return widths;
  });
  expect(inCard).toBe(outside);
  await page.keyboard.press("Escape");
  await previous(page).click();

  // Offbeat over, Fragments left to play: Fragments is in front, and Offbeat's Result is out of view.
  await finishOffbeat(page);
  await inFront(page, "2 of 2");
  await expect(fragments(page).getByRole("link", { name: "Play", exact: true })).toBeInViewport();
  await expect(offbeat(page).getByRole("link", { name: "Result", exact: true })).not.toBeInViewport();
  await expectArrowsOnCard(page, fragments(page));

  // The arrows move between the cards, and so does the keyboard on them.
  await previous(page).click();
  await inFront(page, "1 of 2");
  await expect(offbeat(page).getByRole("link", { name: "Result", exact: true })).toBeInViewport();
  await expectArrowsOnCard(page, offbeat(page));
  // Past an end is the other end.
  await previous(page).click();
  await inFront(page, "2 of 2");
  await previous(page).focus();
  await page.keyboard.press("Enter");
  await inFront(page, "1 of 2");
  await next(page).focus();
  await page.keyboard.press("Space");
  await inFront(page, "2 of 2");

  // Both over, Offbeat is in front again.
  await finishFragments(await idOf("gca"));
  await page.goto("/");
  await inFront(page, "1 of 2");
  await next(page).click();
  await inFront(page, "2 of 2");
  await expect(fragments(page).getByRole("link", { name: "Result", exact: true })).toBeVisible();
  await expectArrowsOnCard(page, fragments(page));
});

// The human, 2026-12-25: "we should just have one screen and then have like arrows that like do a carousel [...] having one
// card bigger than the other two doesn't make sense".
test("in a wider row too one card is in front, every card is one size, and the arrows bring the others", async ({ browser }) => {
  await addDay();
  await addTilt();
  const page = await player(browser, "gcb", ROOMY);
  const cards = [offbeat(page), fragments(page), tilt(page)];
  for (const viewport of [ROOMY, DESKTOP]) {
    await page.setViewportSize(viewport);
    await inFront(page, "1 of 3");
    const row = (await carousel(page).boundingBox())!;
    for (const card of cards) {
      const [box, first] = [(await card.boundingBox())!, (await cards[0].boundingBox())!];
      // 60px a side, on a computer, for the cards that peek in (today-cards.module.css).
      expect(box.width).toBeCloseTo(row.width - 2 * 60, 0);
      expect(box.height).toBeCloseTo(first.height, 0);
    }
    for (const [i, card] of cards.entries()) {
      if (i > 0) await next(page).click();
      await inFront(page, `${i + 1} of 3`);
      await expect(card).toBeInViewport({ ratio: 1 });
      // The page's one main button is the card in front's.
      await expect(page.locator("a[class*='primary'], button[class*='primary']").filter({ visible: true })).toHaveCount(1);
      await expect(card.locator("a[class*='primary']")).toHaveText("Play");
      await expectArrowsOnCard(page, card);
      for (const other of cards.filter((c) => c !== card)) await expect(other).not.toBeInViewport({ ratio: 0.3 });
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    // Two presses in a row are two cards back, though the cards are still gliding at the second.
    await previous(page).click();
    await previous(page).click();
    await inFront(page, "1 of 3");
    await expect(offbeat(page)).toBeInViewport({ ratio: 1 });
    // Before the first card is the last, and past the last the first.
    await previous(page).click();
    await inFront(page, "3 of 3");
    await next(page).click();
    await inFront(page, "1 of 3");
  }
  // The last card stays in front through a change of width, too.
  await next(page).click();
  await next(page).click();
  await inFront(page, "3 of 3");
  await expect(tilt(page)).toBeInViewport({ ratio: 1 });
  for (const viewport of [PHONE, ROOMY]) {
    await page.setViewportSize(viewport);
    await inFront(page, "3 of 3");
    await expect(tilt(page)).toBeInViewport({ ratio: 1 });
  }
  await previous(page).click();
  await previous(page).click();
  await expect(offbeat(page)).toBeInViewport({ ratio: 1 });
  // A window made narrower keeps the card in front in front.
  await next(page).click();
  await inFront(page, "2 of 3");
  await expect(fragments(page)).toBeInViewport({ ratio: 1 });
  await page.setViewportSize(PHONE);
  await inFront(page, "2 of 3");
  await expect(fragments(page).getByRole("link", { name: "Play", exact: true })).toBeInViewport();
});

// Runs what moves the cards and says how they went: each frame, how far each card's middle stands from the row's middle,
// in card widths, until they have moved and then stood still for half a second (30 frames at 60 a second).
async function glide(page: Page, move: () => Promise<void>): Promise<number[][]> {
  const frames = await carousel(page).evaluateHandle((el) => {
    const row = el.getBoundingClientRect();
    const slides = [...el.querySelectorAll(":scope > div > [aria-roledescription='slide']")];
    const read = () => slides.map((s) => s.getBoundingClientRect()).map((b) => (b.left + b.width / 2 - row.left - row.width / 2) / b.width);
    const seen = [read()];
    return {
      still: (async () => {
        for (let still = 0; still < 30 || seen.length < 2; ) {
          await new Promise(requestAnimationFrame);
          const now = read();
          if (now.join() === seen.at(-1)!.join()) still++;
          else {
            seen.push(now);
            still = 0;
          }
        }
        return seen;
      })(),
    };
  });
  await move();
  return frames.evaluate((f) => f.still);
}
// The cards in the middle, counted from 1, in the order they came there.
const middles = (frames: number[][]) => frames.map((f) => f.findIndex((x) => Math.abs(x) < 0.5) + 1).filter((m, i, all) => m > 0 && m !== all[i - 1]);
// Which way the card in the middle moved, in every frame in which it stayed the one in the middle.
function expectOneWay(frames: number[][], way: "left" | "right") {
  for (const [i, frame] of frames.entries()) {
    const middle = frame.findIndex((x) => Math.abs(x) < 0.5);
    const before = frames[i - 1]?.[middle];
    if (before === undefined || Math.abs(before) >= 0.5) continue;
    expect(way === "left" ? before - frame[middle] : frame[middle] - before, `card ${middle + 1} in frame ${i}`).toBeGreaterThanOrEqual(-0.001);
  }
}

// The human, 2026-12-26: "once u get to the end on tilt, and u click right, it goes left to fragments?" and "a real carousel in
// that u can see the next and previous options".
test("the cards before and after peek in, and the arrows go round without end, always the way they point", { tag: "@visual" }, async ({ page }) => {
  await addDay();
  await addTilt();
  await page.goto("/");
  await signInAndPick(page, "gcw");
  const press = (arrow: Locator, times = 1) => async () => {
    for (let i = 0; i < times; i++) await arrow.click();
  };
  for (const [arrow, way, places] of [
    [next(page), "left", [1, 2, 3, 1, 2]],
    [previous(page), "right", [2, 1, 3, 2, 1]],
  ] as const) {
    for (const [i, from] of places.slice(0, -1).entries()) {
      await inFront(page, `${from} of 3`);
      const [after, before] = [(from % 3) + 1, ((from + 1) % 3) + 1];
      await expectPeek(page, `${after} of 3`);
      await expectPeek(page, `${before} of 3`);
      const middle = (await slide(page, `${from} of 3`).boundingBox())!;
      expect((await slide(page, `${after} of 3`).boundingBox())!.x).toBeGreaterThan(middle.x);
      expect((await slide(page, `${before} of 3`).boundingBox())!.x).toBeLessThan(middle.x);
      const frames = await glide(page, press(arrow));
      expect(frames.length).toBeGreaterThan(3);
      expect(middles(frames), `${way} from ${from}`).toEqual([from, places[i + 1]]);
      expectOneWay(frames, way);
    }
  }
  // Two quick presses over the end keep going the same way, and end two cards on.
  for (const [arrow, way, order] of [[previous(page), "right", [1, 3, 2]], [next(page), "left", [2, 3, 1]]] as const) {
    const frames = await glide(page, press(arrow, 2));
    expect(middles(frames)).toEqual(order);
    expectOneWay(frames, way);
  }
  // A press on a card at the side brings it to the front, and opens nothing in it.
  const row = (await carousel(page).boundingBox())!;
  await page.mouse.click(row.x + row.width - 6, row.y + row.height / 2);
  await inFront(page, "2 of 3");
  await page.mouse.click(row.x + 6, row.y + row.height / 2);
  await inFront(page, "1 of 3");
  await expect(page).toHaveURL(/\/$/);
  // With less motion asked for, the next card is simply there.
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(middles(await glide(page, press(previous(page))))).toEqual([1, 3]);
  expect(await glide(page, press(next(page)))).toHaveLength(2);
  await inFront(page, "1 of 3");
});

test("a finger's swipe moves the cards with it, round the ends too, and a short one or a scroll of the page doesn't", async ({ browser }) => {
  await addDay();
  await addTilt();
  const context = await browser.newContext({ viewport: PHONE, hasTouch: true });
  contexts.push(context);
  const page = await context.newPage();
  await page.goto("/");
  await signInAndPick(page, "gct");
  await inFront(page, "1 of 3");
  // Real touches, which the browser itself sorts into swipes and scrolls.
  const touch = await context.newCDPSession(page);
  const drag = async (dx: number, dy: number, held = async () => {}) => {
    const box = (await slide(page, "1 of 3").locator("..").boundingBox())!;
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    for (let i = 1; i <= 10; i++) await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x + (dx * i) / 10, y: y + (dy * i) / 10 }] });
    await held();
    await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  };
  const rest = (await slide(page, "1 of 3").boundingBox())!;
  await drag(120, 0, async () => {
    // The card is under the finger while it is held.
    await expect.poll(async () => (await slide(page, "1 of 3").boundingBox())!.x - rest.x).toBeGreaterThan(100);
  });
  await inFront(page, "3 of 3");
  await drag(-120, 0);
  await inFront(page, "1 of 3");
  await drag(-120, 0);
  await inFront(page, "2 of 3");
  expect(middles(await glide(page, () => drag(-30, 0)))).toEqual([2]);
  await inFront(page, "2 of 3");
  // A window too short for the page, so it has somewhere to scroll to.
  await page.setViewportSize({ width: 390, height: 500 });
  await drag(-80, -160);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(50);
  await expect(slide(page, "2 of 3")).not.toHaveAttribute("inert");
});

test("signed out, the front page's three tiles are one size at every width", async ({ browser }) => {
  await addDay();
  await addTilt();
  const context = await browser.newContext({ viewport: DESKTOP });
  contexts.push(context);
  const page = await context.newPage();
  await page.goto("/");
  await expect(tilt(page)).toBeVisible();
  for (const width of [1280, 1100, 800, 390]) {
    await page.setViewportSize({ width, height: 900 });
    const widths = await Promise.all([offbeat(page), fragments(page), tilt(page)].map(async (tile) => (await tile.boundingBox())!.width));
    for (const other of widths) expect(other, `at ${width}px`).toBeCloseTo(widths[0], 0);
  }
});

test("a day with an approved day in only one game shows that card and no arrows", async ({ browser }) => {
  await removeDay();
  const page = await player(browser, "gcc");
  await expect(offbeat(page)).toBeVisible();
  await expect(fragments(page)).toHaveCount(0);
  await noArrows(page);
});

test("Fragments' card has Play before the run, Continue during it, and the score and its place after", async ({ browser }) => {
  await addDay();
  const page = await player(browser, "gcd", TABLET);
  const card = fragments(page);
  // Fragments' own colour, #5A2F5E, whatever the theme.
  const block = card.getByRole("heading", { name: SUBSTRINGS.name }).locator("..");
  expect(await block.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgb(90, 47, 94)");
  await expect(card.getByText(`${SUBSTRING_ROUNDS.length} rounds`, { exact: true })).toBeVisible();
  await expect(card.getByText("20 seconds each", { exact: true })).toBeVisible();
  await expect(card.getByRole("button", { name: "How to play" })).toBeVisible();
  await expect(card.getByRole("link", { name: "Play", exact: true })).toHaveAttribute("href", SUBSTRINGS.path);

  await next(page).click();
  await card.getByRole("link", { name: "Play", exact: true }).click();
  await expect(page).toHaveURL(/\/play2$/);
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await expect(page.getByText("Round 1 of 7")).toBeVisible();
  await page.goto("/");
  await expect(card.getByText("Your run is still going", { exact: true })).toBeVisible();
  await expect(card.getByRole("link", { name: "Continue", exact: true })).toHaveAttribute("href", SUBSTRINGS.path);

  // Over, with too few players to place the run: the score, and no percent.
  await finishFragments(await idOf("gcd"));
  await page.goto("/");
  await expect(card.getByText("0 points", { exact: true })).toBeVisible();
  await expect(card.getByText(/better than/)).toHaveCount(0);
  await expect(card.getByRole("link", { name: "Result", exact: true })).toHaveAttribute("href", SUBSTRINGS.path);

  // With enough finished players the card adds where the run stands, the percent the result screen shows.
  for (let i = 0; i < PERCENTILE_MIN_PLAYERS; i++) {
    await finishFragments(await otherPlayer(`${RUN}-gcdo${i}@example.test`));
  }
  await page.goto("/");
  await expect(card.getByText(/^better than \d+(\.\d+)?% of players$/)).toBeVisible();
});

// Inbox #246 (human, 2026-11-17: "you should just have the same content"): the two cards are one height
// in each state, and a finished Fragments card holds the next-puzzle line a finished Offbeat card does.
test("the cards are the same height before and after the runs, both with the next-puzzle line once over", async ({ browser }) => {
  await addDay();
  const page = await player(browser, "gce", ROOMY);
  const heights = async () => {
    const [a, b] = await Promise.all([offbeat(page).boundingBox(), fragments(page).boundingBox()]);
    return [a!.height, b!.height];
  };
  await expect(fragments(page).getByRole("link", { name: "Play", exact: true })).toBeVisible();
  const before = await heights();
  expect(before[1]).toBeCloseTo(before[0], 0);

  await finishOffbeat(page);
  await finishFragments(await idOf("gce"));
  await page.goto("/");
  await expect(fragments(page).getByRole("link", { name: "Result", exact: true })).toBeVisible();
  await expect(offbeat(page).getByRole("timer")).toContainText("Next puzzle in");
  await expect(fragments(page).getByRole("timer")).toContainText("Next puzzle in");
  const after = await heights();
  expect(after[1]).toBeCloseTo(after[0], 0);
});

// M20 20k-3 (docs/milestones/M20-design-rules-and-clean-up.md, answers 54, 55 and 57): each game's card is a white card
// with a band in its game's colour holding its name and date; once played its score is the big number (30px), popping in
// over 300ms. The top of Speed Dial's own screen, once its run is over, is the same card.
test("each game's card is a white card with its game's band, and once played the score is big and pops in", async ({ browser }) => {
  test.slow();
  await addDay();
  const page = await player(browser, "gck", ROOMY);
  const slot = (name: string) =>
    page.evaluate((name) => {
      const probe = document.createElement("span");
      probe.style.color = `var(${name})`;
      document.body.append(probe);
      const color = getComputedStyle(probe).color;
      probe.remove();
      return color;
    }, name);
  const cardOf = (region: Locator) => region.locator("[class*='banner']").first();
  const band = (region: Locator) => region.getByRole("heading", { level: 2, name: /^(Speed Dial|Fragments)$/ }).locator("..");
  const score = (region: Locator) => region.locator("[class*='score']").first();
  const fill = (el: Locator) => el.evaluate((e) => getComputedStyle(e).backgroundColor);
  // Before playing: white cards, each with its band.
  for (const [region, game] of [[offbeat(page), "--offbeat"], [fragments(page), "--fragments"]] as const) {
    await expect(band(region)).toBeVisible();
    expect(await fill(cardOf(region))).toBe(await slot("--surface"));
    expect(await fill(band(region))).toBe(await slot(game));
    // 20n-7 (answers 100 to 103): the game's emblem is in the band before its name, 24px, and hidden from screen readers.
    const emblem = band(region).locator("svg[data-emblem]");
    await expect(emblem).toHaveAttribute("aria-hidden", "true");
    const [mark, name] = [(await emblem.boundingBox())!, (await band(region).getByRole("heading", { level: 2 }).boundingBox())!];
    expect([mark.width, mark.height]).toEqual([24, 24]);
    expect(mark.x + mark.width).toBeLessThanOrEqual(name.x);
  }
  // Once played: the score big and popping in, on Today's card and at the top of Speed Dial's own screen. Fragments' has its
  // points in pieces of paper instead (e2e/fragments-look.e2e.ts; docs/milestones/M44-bigger-game-screens.md, 44f).
  await finishOffbeat(page);
  await finishFragments(await idOf("gck"));
  await page.goto("/");
  for (const region of [offbeat(page), fragments(page)]) {
    await expect(score(region)).toBeVisible();
    expect(await score(region).evaluate((e) => [getComputedStyle(e).fontSize, /pop/.test(getComputedStyle(e).animationName), getComputedStyle(e).animationDuration])).toEqual(["30px", true, "0.3s"]);
  }
  await page.goto(GAME.path);
  await expect(score(offbeat(page))).toBeVisible();
  expect(await fill(band(offbeat(page)))).toBe(await slot("--offbeat"));
  expect(await score(offbeat(page)).evaluate((e) => getComputedStyle(e).fontSize)).toBe("30px");
});

// M20 20n-4 (the second look audit's findings 6 and 8; answers 83 and 84): each game's start screen has Back to Today
// above one card that holds the game's name, the rules, Start and How to play, with Today marked; each result is one
// card, the name and the score over the details, with no Result button leading to where the player already is. The three
// start cards are one size (docs/milestones/M44-bigger-game-screens.md, 44f; the human, 2026-12-26: "all 3 should be stylized
// and the same size").
test("each game's start is Back to Today and one card with its name, the rules, Start and How to play, all three one size; each result is one card", { tag: "@visual" }, async ({ page }) => {
  test.slow();
  await addDay();
  await addTilt();
  await page.goto("/");
  await signInAndPick(page, "gcs");
  const main = page.getByRole("main");
  const tab = page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: /^Today/ }).filter({ visible: true });
  // The card an element is in: its name (Fragments' and Tilt's is drawn, and said in text for a screen reader), and the card's buttons on show (How to play's closed dialog is in the card too).
  // A class that ends in "_card", as the build names the .card of kit.module.css and start-card.module.css.
  const CARD = "[class$='_card'], [class*='_card ']";
  const cardOf = (el: Locator) =>
    el.evaluate((node, CARD) => {
      const card = node.closest(CARD);
      return { name: (card?.querySelector("h2 > .sr-only") ?? card?.querySelector("h2"))?.textContent ?? null, buttons: [...(card?.querySelectorAll("button") ?? [])].filter((b) => b.checkVisibility()).map((b) => b.textContent) };
    }, CARD);
  // The card's size in the test's own window, and in two where the sidebar leaves it least room (from 768px, and from 1200px,
  // where the comments column comes in too).
  const sizes: Record<string, { width: number; height: number }> = {};
  const own = page.viewportSize()!;
  for (const [game, rules] of [[GAME, /3 questions/], [SUBSTRINGS, /7 rounds/], [LETTER_VALUES, /free misses/]] as const) {
    await page.goto(game.path);
    const start = main.getByRole("button", { name: "Start", exact: true }).filter({ visible: true });
    await expect(start).toBeVisible();
    await expect(main.getByRole("link", { name: "Today", exact: true }).filter({ visible: true })).toHaveAttribute("href", "/");
    await expect(tab).toHaveAttribute("aria-current", "true");
    expect(await cardOf(start), game.name).toEqual({ name: game.name, buttons: ["Start", "How to play"] });
    // The emblems are on Today's cards and the front page, not on the game's own screen (20n-7, answer 100).
    await expect(main.locator("svg[data-emblem]")).toHaveCount(0);
    // The rules are in the card too, above Start, and the card has its game's look.
    const card = start.locator("xpath=ancestor::section[1]");
    await expect(card).toContainText(rules);
    await expect(page.getByRole("region", { name: game.name, exact: true })).toHaveCount(1);
    await expect(page.locator("[data-look]").filter({ has: page.getByRole("button", { name: "Start", exact: true }) })).toHaveCount(1);
    for (const window of [820, 1200, own.width]) {
      await page.setViewportSize({ width: window, height: own.height });
      const size = async () => {
        const { width, height } = (await card.boundingBox())!;
        return { width, height };
      };
      // The comments column comes in, or goes, a moment after the window is its new size (src/app/side-column.tsx).
      await expect(page.locator("body[data-column]")).toHaveCount(window >= 1200 ? 1 : 0);
      // The first game's is every game's.
      if (game === GAME) sizes[window] = await size();
      else await expect.poll(size, `${game.name} at ${window}px`).toEqual(sizes[window]);
    }
  }

  await page.goto("/");
  await finishOffbeat(page);
  await finishFragments(await idOf("gcs"));
  for (const [game, detail] of [[GAME, /^0 answers$/], [SUBSTRINGS, "Your score"]] as const) {
    await page.goto(game.path);
    const words = main.getByText(detail).filter({ visible: true });
    await expect(words).toBeVisible();
    expect((await cardOf(words)).name, game.name).toBe(game.name);
    await expect(main.getByRole("link", { name: "Result", exact: true }).filter({ visible: true })).toHaveCount(0);
    await expect(main.getByRole("link", { name: "Today", exact: true }).filter({ visible: true })).toHaveAttribute("href", "/");
  }
});

// M20 20n-5 (the second look audit's finding 7; answer 88), as the result on a clock keeps it: a question's row is stacked, not a
// sentence: the question in bold, then its count and points, the answers given each with its tier chip, then the ones missed.
test("Offbeat's result rows are stacked: the question in bold, its count and points, the answers with their tiers, then what was missed", { tag: "@visual" }, async ({ page }) => {
  test.slow();
  await page.goto("/");
  await signInAndPick(page, "gcr");
  await offbeat(page).getByRole("link", { name: "Play", exact: true }).click();
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await finishClockRun(page, ["dog", "cat"]);

  const result = page.locator("#result");
  const rows = result.locator(":scope > ol > li");
  await expect(rows).toHaveCount(3);
  const read = (row: Locator) =>
    row.evaluate((li) => {
      const [question, count, given, missed] = [li.querySelector("strong")!, li.querySelector("span[class*='small']")!, li.querySelector("ul")!, li.querySelectorAll("ul")[1]];
      const top = (el: Element | undefined) => (el ? Math.round(el.getBoundingClientRect().top) : null);
      return {
        question: question.textContent,
        bold: Number(getComputedStyle(question).fontWeight) >= 700,
        count: count.textContent,
        chips: [...(given?.querySelectorAll("[class*='_chip']") ?? [])].map((c) => c.textContent),
        stacked: top(question)! < top(count)! && top(count)! < (top(given) ?? Infinity) && (top(given) ?? 0) <= (top(missed) ?? Infinity),
        missed: li.textContent!.includes("You missed"),
      };
    });
  expect(await read(rows.nth(0))).toEqual({ question: "Name an animal", bold: true, count: "2 answers · 35 points", chips: ["Common", "Uncommon"], stacked: true, missed: true });
  expect(await read(rows.nth(1))).toMatchObject({ question: "Name a fruit", bold: true, count: "0 answers · 0 points", missed: true });
  await expect(result).not.toContainText("you said");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

// M20 20n-10 (answers 114 to 116): on Me, each game's card has its emblem inside the game's colour block beside the
// name, the same 24px as on Today's band, hidden from screen readers.
test("Me's game cards each have the game's emblem inside its colour block", { tag: "@visual" }, async ({ page }) => {
  await page.goto("/");
  await signInAndPick(page, "gcm");
  await page.goto("/me");
  const slot = (name: string) =>
    page.evaluate((n) => {
      const probe = document.body.appendChild(document.createElement("i"));
      probe.style.color = `var(${n})`;
      const color = getComputedStyle(probe).color;
      probe.remove();
      return color;
    }, name);
  for (const [game, colour] of [[GAME, "--offbeat"], [SUBSTRINGS, "--fragments"]] as const) {
    const name = page.getByRole("region", { name: game.name, exact: true }).getByRole("heading", { level: 2, name: game.name, exact: true });
    await expect(name).toBeVisible();
    const emblem = name.locator("..").locator(`svg[data-emblem='${game.id}']`);
    await expect(emblem).toHaveAttribute("aria-hidden", "true");
    const block = emblem.locator("..");
    expect(await block.evaluate((el) => getComputedStyle(el).backgroundColor), game.name).toBe(await slot(colour));
    const [mark, tile, text] = [(await emblem.boundingBox())!, (await block.boundingBox())!, (await name.boundingBox())!];
    expect([mark.width, mark.height], game.name).toEqual([24, 24]);
    // Centred in the block, and the block before the name.
    expect(Math.abs(mark.x + mark.width / 2 - (tile.x + tile.width / 2)), game.name).toBeLessThanOrEqual(0.5);
    expect(Math.abs(mark.y + mark.height / 2 - (tile.y + tile.height / 2)), game.name).toBeLessThanOrEqual(0.5);
    expect(tile.x + tile.width, game.name).toBeLessThanOrEqual(text.x);
  }
});
