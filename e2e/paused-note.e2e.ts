// A day with no puzzle (docs/milestones/M23-23f-the-switch.md, 23f-1 and 23f-3b; answers 69 to 71): Offbeat says "There's no
// puzzle today." with "A new day starts in" and its countdown, signed in or not; Fragments, which has no days for now, says
// "Plor is being rebuilt. Back soon." and no countdown (answer 70). Like play2.e2e.ts's test of a day with no puzzle, it needs today free of a day for each game, and says so if one is
// there (as e2e/puzzle.ts does): the other files add their days to the shared database and remove them in afterAll.
import { expect, test } from "@playwright/test";
import { Pool } from "pg";
import { GAME, SUBSTRINGS } from "../src/platform/game";
import { RUN, signInAndPick } from "./players";
import { localStack } from "../scripts/slot.ts";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });
const NOTE = "Plor is being rebuilt. Back soon.";
const NO_PUZZLE = "There's no puzzle today.";
const COUNTDOWN = "A new day starts in";

test.beforeAll(async () => {
  const { rows } = await DB.query<{ game_id: string }>("select game_id from private.puzzle where puzzle_date = private.today()");
  if (rows.length > 0) throw new Error(`today has a day for ${rows.map((r) => r.game_id).join(", ")}; this file needs both games paused`);
});

test.afterAll(async () => {
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await DB.end();
});

test("a guest's front page says there is no puzzle today", { tag: "@visual" }, async ({ page }) => {
  await page.goto("/");
  // With no game's day approved there are no tiles: Offbeat's place carries the line and its countdown, and the page has no
  // second countdown (src/app/front-page.tsx).
  const card = page.getByRole("region", { name: GAME.name, exact: true });
  await expect(card.getByText(NO_PUZZLE)).toBeVisible();
  await expect(card.getByText(COUNTDOWN)).toBeVisible();
  await expect(page.getByText(NOTE)).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Next puzzles in", exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Sign in to see how your friends did", exact: true })).toBeVisible();
});

test("a player's Today says there is no puzzle today", { tag: "@visual" }, async ({ page }) => {
  await page.goto("/");
  await signInAndPick(page, "pnote");
  const card = page.getByRole("region", { name: GAME.name, exact: true });
  await expect(card.getByText(NO_PUZZLE)).toBeVisible();
  await expect(card.getByText(COUNTDOWN)).toBeVisible();
  await expect(page.getByText(NOTE)).toHaveCount(0);
});

test("Offbeat's page says there is no puzzle today, with the countdown", { tag: "@visual" }, async ({ page }) => {
  await page.goto("/");
  await signInAndPick(page, "pnoteo");
  await page.goto(GAME.path);
  await expect(page.getByText(NO_PUZZLE)).toBeVisible();
  await expect(page.getByText(COUNTDOWN)).toBeVisible();
  await expect(page.getByText(NOTE)).toHaveCount(0);
});

test("Fragments' page says the site is being rebuilt", { tag: "@visual" }, async ({ page }) => {
  await page.goto("/");
  await signInAndPick(page, "pnotef");
  await page.goto("/play2");
  await expect(page.getByRole("heading", { name: SUBSTRINGS.name, exact: true })).toBeVisible();
  await expect(page.getByText(NOTE)).toBeVisible();
  await expect(page.getByText(NO_PUZZLE)).toHaveCount(0);
  await expect(page.getByText(COUNTDOWN)).toHaveCount(0);
});
