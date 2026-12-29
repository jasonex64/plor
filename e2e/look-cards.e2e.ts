// The game cards on Today wear their games' looks all over (docs/milestones/M44-bigger-game-screens.md, 44g; the human,
// 2026-12-27: "the cards on the carousel should be the themed ones"): Speed Dial's its radio, Fragments' its cut paper and
// Tilt's its toy, marked data-look, in a light and a dark version by the theme's color-scheme; every text is at 4.5 to 1, no
// decoration crosses what is read or pressed, and the three are one size. And the games' icons. Offbeat's day is the
// fixture's and Fragments' this file's own, as today-games.e2e.ts's.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { Pool } from "pg";
import { GAME, LETTER_VALUES, SUBSTRINGS } from "../src/platform/game";
import { expectUncovered, lowContrast } from "./looks";
import { RUN, signInAndPick } from "./players";
import { removePuzzle, todayPuzzle, type TodayPuzzle } from "./puzzle";
import { localStack } from "../scripts/slot.ts";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });
const ROUNDS = ["bk", "bm", "bnp", "brs", "btv", "bwx", "byz"];
let puzzle: TodayPuzzle;

test.beforeAll(async () => {
  puzzle = await todayPuzzle(DB);
  await DB.query("insert into private.puzzle (game_id, puzzle_date, content) values ('substrings', $1::date, $2) on conflict do nothing", [
    puzzle.created,
    { format: 1, game_id: "substrings", date: puzzle.created, rounds: ROUNDS, bonus_letter: "j" },
  ]);
  await DB.query("insert into private.puzzle (game_id, puzzle_date, content) values ($1, $2::date, $3) on conflict do nothing", [
    LETTER_VALUES.id,
    puzzle.created,
    { format: 1, game_id: LETTER_VALUES.id, date: puzzle.created, clue: "triangle", target: 16, given: { a: 2, n: 2, t: 2 } },
  ]);
});

test.afterAll(async () => {
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await DB.query("delete from private.puzzle where game_id = any($1) and puzzle_date = $2::date", [[SUBSTRINGS.id, LETTER_VALUES.id], puzzle.created]);
  await removePuzzle(DB, puzzle);
  await DB.end();
});

// Each game's card: its look's name and the attribute that look's decorations carry (e2e/looks.ts).
const CARDS = [
  { game: GAME, look: "radio", mark: "data-radio" },
  { game: SUBSTRINGS, look: "cutpaper", mark: "data-cutpaper" },
  { game: LETTER_VALUES, look: "toy", mark: "data-toy" },
] as const;

// Waits for a new scheme's colours, which a button's ease to (globals.css, the hover rule's transition).
async function scheme(page: Page, colorScheme: "light" | "dark") {
  await page.emulateMedia({ colorScheme });
  await page.locator("main").evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((moving) => (moving instanceof CSSTransition ? moving.finished : null))));
}
// How much of a card is moving now: a motion that has ended can still hold its last frame.
const moves = (card: Locator) => card.evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length);

test("on Today each game's card is its look all over, light and dark, moves as it comes to the front and is still at the side", { tag: "@visual" }, async ({ page }) => {
  await page.goto("/");
  await signInAndPick(page, "bz");
  await expect(page.getByRole("heading", { name: "Plor, Today" })).toBeVisible();
  const next = page.getByRole("button", { name: "Next game", exact: true });
  const sizes: unknown[] = [];
  for (const [i, { game, look, mark }] of CARDS.entries()) {
    const region = page.getByRole("region", { name: game.name, exact: true });
    const card = region.locator("[data-look]");
    await expect(card).toHaveAttribute("data-look", look);
    if (i > 0) {
      // At the side nothing of it moves; brought to the front, its drawing does.
      expect(await moves(card)).toBe(0);
      await next.click();
    }
    await expect.poll(() => moves(card)).toBeGreaterThan(0);
    // Once, and then it is still.
    await expect.poll(() => moves(card)).toBe(0);
    await expect(page.getByRole("group", { name: `${i + 1} of 3`, exact: true })).toBeInViewport({ ratio: 0.99 });

    // Its name is its heading, over the day, the way in and How to play, and the drawing covers none of what is read.
    await expect(card.getByRole("heading", { level: 2, name: game.name, exact: true })).toHaveCount(1);
    const day = card.locator("[data-base] > p").first();
    await expect(day).toHaveText(/^\w+day \d{1,2} \w+$/);
    const kept = [day, card.getByRole("link", { name: "Play", exact: true }), card.getByRole("button", { name: "How to play", exact: true })];
    const ground = () => card.locator("[data-stage], [data-table]").last().evaluate((el) => getComputedStyle(el.closest("[data-table]") ?? el.parentElement!).background);
    await scheme(page, "light");
    const light = await ground();
    await expectUncovered(card, kept, mark);
    // Nor of the longest day there is, whatever today's is: from 2026-12-28 a longer one reached a loose piece.
    const today = (await day.textContent())!;
    await day.evaluate((el, longest) => void (el.textContent = longest), "Wednesday 23 September");
    await expectUncovered(card, [day], mark);
    await day.evaluate((el, back) => void (el.textContent = back), today);
    expect(await lowContrast(card)).toEqual([]);
    await scheme(page, "dark");
    expect(await ground()).not.toBe(light);
    expect(await lowContrast(card)).toEqual([]);
    const { width, height } = (await card.boundingBox())!;
    sizes.push({ width, height });
  }
  expect(sizes).toEqual([sizes[0], sizes[0], sizes[0]]);
  // With Reduce motion on, nothing moves (WCAG 2.2 2.3.3).
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  for (const { game } of CARDS) {
    const card = page.getByRole("region", { name: game.name, exact: true }).locator("[data-look]");
    await expect(card).toHaveCount(1);
    expect(await moves(card)).toBe(0);
    await next.click();
  }
});

// The human, 2026-12-27: "same with the game icons [...] we can do nicer ones that look like the games now".
test("each game's icon is drawn on a ground of its own, one size, in the Leaderboard's Game switch", async ({ page }) => {
  // From 1200px, where the switch shows the icons; a phone's has none on Today.
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/");
  await signInAndPick(page, "by");
  const icons = page.getByRole("radiogroup", { name: "Game" }).locator("svg[data-emblem]");
  await expect(icons).toHaveCount(4);
  const drawn = await icons.evaluateAll((els) => els.map((el) => ({ size: [el.clientWidth, el.clientHeight], ground: el.querySelector("rect")!.getAttribute("fill"), full: el.querySelector("rect")!.getAttribute("width") })));
  expect(drawn.map((d) => d.size)).toEqual(drawn.map(() => [24, 24]));
  expect(drawn.map((d) => d.full)).toEqual(drawn.map(() => "24"));
  expect(new Set(drawn.map((d) => d.ground)).size).toBe(4);
});
