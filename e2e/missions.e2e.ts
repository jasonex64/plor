// The weekly missions as a player meets them (docs/milestones/M34-34f-missions.md): from the Live tab and beside the shop, how
// far each is, and a finished mission's dabloons. Which matches count is src/dabloons/missions.db.test.ts's.
import { expect, test, type Page } from "@playwright/test";
import { Pool } from "pg";
import { MISSION_NAMES } from "../src/app/mission-names";
import { missionsOf } from "../src/dabloons/missions";
import { RUN, signInAndPick } from "./players";
import { localStack } from "../scripts/slot.ts";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });
test.afterAll(async () => {
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await DB.end();
});

const week = (page: Page) => page.getByRole("region", { name: "This week" });
const fits = (page: Page) => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

test("the Live tab leads to this week's missions, which fill as live games are finished and then pay", { tag: "@visual" }, async ({ page }, { project }) => {
  const name = `mi${project.name[0]}`;
  await page.goto("/");
  await signInAndPick(page, name);
  const nav = page.getByRole("navigation", { name: "Main" });
  await nav.getByRole("link", { name: "Live" }).click();
  // A phone's bar has no Missions tab, so the Live tab has the way; a computer's sidebar has the tab, so it doesn't.
  const way = page.getByRole("link", { name: /^Weekly missions/ });
  if (project.name === "phone") await way.filter({ hasText: "0 of 3 done" }).click();
  else {
    await expect(page.getByRole("region", { name: "Join a room" })).toBeVisible();
    await expect(way).toHaveCount(0);
    await nav.getByRole("link", { name: "Missions" }).click();
  }
  await expect(page).toHaveURL("/missions");
  const { rows } = await DB.query<{ monday: string }>("select date_trunc('week', private.today()::timestamp)::date::text as monday");
  const missions = missionsOf(rows[0].monday);
  const items = week(page).getByRole("listitem");
  await expect(items).toHaveCount(missions.length);
  for (const [i, { id, pay }] of missions.entries()) await expect(items.nth(i)).toContainText(new RegExp(`${MISSION_NAMES[id]}.*\\+${pay} dabloons`));
  await fits(page);

  // One match, as a room's end writes it: won, in a full room of Biggest Fan.
  const finish = (match: number, game: string) =>
    DB.query("insert into private.live_result (match_id, user_id, game, place, players) select $1, id, $2, 1, 5 from auth.users where email = $3", [match, game, `${RUN}-${name}@example.test`]);
  await finish(-1, "favorites");
  await finish(-2, "planted");
  await page.reload();
  const results = [
    { day: "a", game: "favorites" as const, place: 1, players: 5, friend: false },
    { day: "a", game: "planted" as const, place: 1, players: 5, friend: false },
  ];
  const done = missions.filter(({ have, need }) => have(results) >= need);
  expect(done.length).toBeGreaterThan(0);
  await expect(week(page).getByText("Done", { exact: true })).toHaveCount(done.length);
  await expect(page.getByRole("status").filter({ hasText: /You got/ })).toContainText(`You got ${done.reduce((sum, m) => sum + m.pay, 0)} dabloons: live mission`);

  if (project.name === "phone") await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Live" })).toHaveAttribute("aria-current", "true");
  const tabs = page.getByRole("navigation", { name: "Dabloons" }).filter({ visible: true });
  // On a computer the sidebar has its tab; on a phone the shop is the page's other choice, and leads back.
  if (project.name !== "phone") {
    await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Missions" })).toHaveAttribute("aria-current", "page");
    await expect(tabs).toHaveCount(0);
    return;
  }
  await tabs.getByRole("link", { name: "Shop" }).click();
  await expect(page).toHaveURL("/shop");
  await expect(tabs.getByRole("link", { name: "Shop" })).toHaveAttribute("aria-current", "page");
  await fits(page);
  await tabs.getByRole("link", { name: "Missions" }).click();
  await expect(page).toHaveURL("/missions");
});
