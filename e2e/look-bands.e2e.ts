// The bands of the game cards wear their games' looks (docs/milestones/M20-20o-game-looks.md, 20o-3; answers 138 to
// 140): on Today and on the signed-out front page, Offbeat's band is a strip of its sticker album and Fragments' a strip
// of its marker doodle, and Tilt's its toy's (docs/milestones/M28-letter-values.md, 28d), marked data-look-band, in a light and a dark version by the theme's color-scheme. Only the band:
// the emblem and the band's words are as they were, the card under it is Plor's own card in the theme's own colours, no
// decoration crosses what the band says, nothing in it casts a shadow or moves, every text is at 4.5 to 1, and neither
// page asks for a look's font. Offbeat's day is the fixture's and Fragments' this file's own, as today-games.e2e.ts's.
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

// Each game's band: its look's name and the attribute that look's decorations carry (e2e/looks.ts).
const BANDS = [
  { game: GAME, look: "album", mark: "data-album" },
  { game: SUBSTRINGS, look: "doodle", mark: "data-doodle" },
  { game: LETTER_VALUES, look: "toy", mark: "data-toy" },
] as const;
// The theme's slots a look's own screens set again for everything inside them (src/app/album.module.css and
// doodle.module.css, .look): on a card they must be the page's, in the band too.
const SLOTS = ["--bg", "--surface", "--text", "--ink", "--muted", "--line", "--edge", "--accent", "--on-accent", "--soft", "--soft-strong", "--danger", "--r-button", "--r-small"];
const LOOK_FONT = /caveat|gochi|lilita/i;

// What a band is drawn on, and the fill behind the game's name.
const ground = (band: Locator) =>
  band.evaluate((el) => {
    const fillBehind = (from: Element) => {
      for (let at: Element | null = from; at; at = at.parentElement) {
        const colour = getComputedStyle(at).backgroundColor;
        if (colour !== "rgba(0, 0, 0, 0)") return colour;
      }
      return "none";
    };
    const style = getComputedStyle(el);
    return { background: `${style.backgroundColor} ${style.backgroundImage}`, behindName: fillBehind(el.querySelector("h2")!) };
  });
const lightness = (rgb: string) => Math.max(...rgb.match(/\d+/g)!.slice(0, 3).map(Number));
// A button's colours ease to the new version's (globals.css, the hover rule's transition); read once they have.
async function scheme(page: Page, colorScheme: "light" | "dark") {
  await page.emulateMedia({ colorScheme });
  await page.locator("main").evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((moving) => (moving instanceof CSSTransition ? moving.finished : null))));
}

// The page's three cards, as a signed-in player's Today and a visitor's front page both draw them.
async function expectLookBands(page: Page) {
  await scheme(page, "light");
  for (const { game, look, mark } of BANDS) {
    const region = page.getByRole("region", { name: game.name, exact: true });
    const card = region.locator("[class*='banner']").first();
    const band = card.locator("[data-look-band]");
    await expect(band).toHaveCount(1);
    await expect(band).toHaveAttribute("data-look-band", look);

    // The band's own things are as they were: the emblem, 24px and before the name, the game's name as the card's
    // heading, and the day.
    const emblem = band.locator(`svg[data-emblem='${game.id}']`);
    const name = band.getByRole("heading", { level: 2, name: game.name, exact: true });
    const day = band.locator("p");
    await expect(day).toHaveText(/^\w+day \d{1,2} \w+$/);
    const [mark24, nameBox] = [(await emblem.boundingBox())!, (await name.boundingBox())!];
    expect([mark24.width, mark24.height]).toEqual([24, 24]);
    expect(mark24.x + mark24.width).toBeLessThanOrEqual(nameBox.x);
    // In the app's own font: neither page asks for a look's.
    for (const text of [name, day]) expect(await text.evaluate((el) => getComputedStyle(el).fontFamily)).toBe(await page.evaluate(() => getComputedStyle(document.body).fontFamily));

    // The look's decorations are for the eye only, cross neither the emblem nor the words, and nothing in the band casts
    // a shadow (expectUncovered) or moves.
    const decorations = band.locator(`[${mark}]`);
    expect(await decorations.evaluateAll((els) => els.map((el) => el.closest("[aria-hidden='true']") !== null))).not.toContain(false);
    await expectUncovered(band, [emblem, name, day], mark);
    expect(await band.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);

    // A light and a dark version: what the band is drawn on changes, the name lies on something light in one and dark
    // in the other, and every text is at 4.5 to 1 in both.
    const light = await ground(band);
    expect(await lowContrast(band)).toEqual([]);
    await scheme(page, "dark");
    const dark = await ground(band);
    expect(await lowContrast(band)).toEqual([]);
    await expectUncovered(band, [emblem, name, day], mark);
    expect(dark.background).not.toBe(light.background);
    expect(lightness(light.behindName)).toBeGreaterThan(200);
    expect(lightness(dark.behindName)).toBeLessThan(80);

    // Only the band: the card is Plor's own card in each version, its fill and text the theme's and no edge (M30), and neither it,
    // the band nor anything under the band has a theme slot of the look's.
    for (const version of ["dark", "light"] as const) {
      await scheme(page, version);
      const drawn = await card.evaluate((el, slots) => {
        const probe = document.createElement("span");
        document.body.append(probe);
        const slot = (name: string) => {
          probe.style.color = `var(${name})`;
          return getComputedStyle(probe).color;
        };
        const theme = { fill: slot("--surface"), edge: "0px", text: slot("--text") };
        probe.remove();
        const style = getComputedStyle(el);
        const page = getComputedStyle(document.body);
        const changed = [el, ...el.children].flatMap((part) => slots.filter((name) => getComputedStyle(part).getPropertyValue(name) !== page.getPropertyValue(name)).map((name) => `${part.tagName.toLowerCase()} ${name}`));
        return { card: { fill: style.backgroundColor, edge: style.borderTopWidth, text: style.color }, theme, changed, parts: el.children.length };
      }, SLOTS);
      expect(drawn.card, `${game.name}, ${version}`).toEqual(drawn.theme);
      expect(drawn.changed, `${game.name}, ${version}`).toEqual([]);
      expect(drawn.parts).toBeGreaterThan(1);
    }
  }
  // No font of a look's was asked for: the only faces the page has loaded or is loading are the app's own.
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => [...document.fonts].filter((face) => face.status !== "unloaded").map((face) => face.family))).not.toContainEqual(expect.stringMatching(LOOK_FONT));
  expect(await page.evaluate(() => [...document.fonts].filter((face) => face.status === "loaded").length)).toBeGreaterThan(0);
}

test("on the signed-out front page each game's band wears its look, light and dark, and only the band", { tag: "@visual" }, async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Plor is a small site with three daily word games.")).toBeVisible();
  await expectLookBands(page);
});

test("on Today each game's band wears its look, light and dark, and only the band", { tag: "@visual" }, async ({ page }) => {
  await page.goto("/");
  await signInAndPick(page, "bz");
  await expect(page.getByRole("heading", { name: "Plor, Today" })).toBeVisible();
  await expectLookBands(page);
  // Three cards (docs/milestones/M28-letter-values.md, 28d): Tilt's has the row under the other two on a computer; on a phone it is the
  // carousel's last.
  const [first, second, third] = await Promise.all(BANDS.map(({ game }) => page.getByRole("region", { name: game.name, exact: true }).boundingBox()));
  const next = page.getByRole("button", { name: "Next game", exact: true });
  if (await next.count() === 0) {
    expect(third!.y).toBeGreaterThanOrEqual(first!.y + first!.height);
    expect(third!.x).toBeCloseTo(first!.x, 0);
    expect(third!.x + third!.width).toBeCloseTo(second!.x + second!.width, 0);
  } else {
    await next.click();
    await expect(page.getByText("2 of 3", { exact: true })).toBeVisible();
    await next.click();
    await expect(page.getByText("3 of 3", { exact: true })).toBeVisible();
    await expect(page.getByRole("region", { name: LETTER_VALUES.name, exact: true })).toBeInViewport({ ratio: 0.9 });
    await expect(next).toHaveAttribute("aria-disabled", "true");
  }
});
