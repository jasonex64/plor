// Signing players in on a page, shared by the e2e tests: an emailed code read from the local Mailpit inbox, then a
// username. Every player's email starts with RUN, so each file's afterAll can delete its players.
import { createHash } from "node:crypto";
import { expect, type Locator, type Page } from "@playwright/test";
import { GAME } from "../src/platform/game";
import { finishClockRun } from "./game";
import { localStack } from "../scripts/slot.ts";

const MAILPIT = localStack().mailpitUrl;
export const RUN = Date.now().toString(36);

const mailTo = async (email: string) => (await (await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:"${email}"`)}`)).json()).messages ?? [];

// How many emails the address has had: read before asking for a sign-in code, and given to emailedCode.
export const emailsTo = async (email: string): Promise<number> => (await mailTo(email)).length;

// The code in the email that came after the `had` the address already had. Without that, an address another test
// used earlier in the run (a name used twice) gave its old email's code at once, the sign-in was refused and the
// username step never came (feel.e2e.ts after feed.e2e.ts, both "fl", on every CI run until PR #318's were read).
export async function emailedCode(email: string, had: number): Promise<string> {
  let code: string | undefined;
  await expect
    .poll(async () => {
      // Newest first.
      const mail = await mailTo(email);
      if (mail.length <= had) return false;
      const message = await (await fetch(`${MAILPIT}/api/v1/message/${mail[0].ID}`)).json();
      code = /<strong>(\d+)<\/strong>/.exec(message.HTML)?.[1];
      return Boolean(code);
    })
    .toBe(true);
  return code!;
}

// Gives the page's sign-in requests a player IP of their own, as Vercel would forward it, so the sign-in limits
// (docs/milestones/M12-12e-sign-in-limits.md) count each test player apart. 10.0.0.0/8 is private: no real player has one.
export async function forwardPlayerIp(page: Page, email: string): Promise<void> {
  const [a, b, c] = createHash("sha256").update(email).digest();
  await page.route("**/api/auth/email**", (route) =>
    route.continue({ headers: { ...route.request().headers(), "x-forwarded-for": `10.${a}.${b}.${c}` } }),
  );
}

// Signs in on the page it's on (home, a guest game, a group's invite link or a tab) and picks a username. The front page and
// the guest games show a small "Sign in" link that opens the form at /?sign-in; other pages show the form itself
// (docs/milestones/M18-guest-play.md, answers 32 and 33). Signed in through the link, it goes Back to the page it was
// on, so the tests' history has that page where it always had it (a Back from a game lands on "/", not "/?sign-in").
// Once what is opening has come up: a box is measured at its full size, not part of the way there (src/app/globals.css, "Every box
// over the dimmed page"; docs/milestones/M48-visual-audit.md). Motions without end, as a mascot's, aren't waited for,
// nor a clock's line, which drains as long as its round lasts (src/app/countdown-bar.module.css), or Speed Dial's dial (src/app/clock-dial.module.css).
export const still = (page: Page) =>
  expect.poll(() => page.evaluate(() => document.getAnimations().filter((a) => a.effect!.getComputedTiming().endTime !== Infinity && a.playState === "running" && !(a instanceof CSSAnimation && a.animationName.includes("drain")) && !(a.effect as KeyframeEffect).target?.closest("[data-clock]")).length)).toBe(0);

export async function signInAndPick(page: Page, name: string): Promise<void> {
  const email = `${RUN}-${name}@example.test`;
  await forwardPlayerIp(page, email);
  const field = page.getByLabel("Email");
  // The front page's "Sign in" beside its logo, the first of its two (M27 27c; the other is under "Better with
  // friends", 27b), or a guest game's "Sign in".
  const link = page.getByRole("link", { name: /^Sign in( to see how your friends did)?$/ }).first();
  await expect(field.or(link)).toBeVisible();
  const throughLink = !(await field.isVisible());
  const from = page.url();
  if (throughLink) {
    // A press that lands while the page is still starting up can go nowhere (seen on shell.e2e.ts, 2026-11-12): pressed
    // again until the address is the form's. Pressed without scrolling to it: the button is at the foot of the front
    // page since M20 20n-7, and on a phone the scroll a real press makes there came back later, on Back, on another
    // page (jumps-and-finds.e2e.ts failed on it in PR #309; ROADMAP, "For M20", has the behaviour as its own item).
    await expect(async () => {
      if (!/\/\?sign-in$/.test(page.url())) await link.dispatchEvent("click");
      await expect(page).toHaveURL(/\/\?sign-in$/);
    }).toPass();
  }
  await field.fill(email);
  const had = await emailsTo(email);
  await page.getByRole("button", { name: "Email me a sign-in code" }).click();
  await page.getByLabel("Code", { exact: true }).fill(await emailedCode(email, had));
  await page.getByRole("button", { name: "Sign in" }).click();
  // The visible step: signed in from a guest game, the game's page is still in the document, hidden, with a step of its
  // own (seen in guest-play.e2e.ts, 2026-11-12: two Username fields).
  await page.getByLabel("Username").filter({ visible: true }).fill(`${name}${RUN}`);
  await page.getByRole("button", { name: "Save" }).filter({ visible: true }).click();
  // Saved once the step is gone: a test that navigates straight after would otherwise leave before the save lands
  // and find the step again (seen in M14 14a-1's e2e run).
  await expect(page.getByRole("heading", { name: "Pick a username" }).filter({ visible: true })).toHaveCount(0);
  // Back in the page's own history, not a new load: a load would show Today again before it can take a click.
  if (throughLink) {
    await page.goBack();
    await expect(page).toHaveURL(from);
    // Until Back's transition is over the tab bar isn't hit-tested, so a test's next tap could miss (as shell.e2e.ts
    // waits, docs/milestones/M14-14b-19-controls-layout-and-state.md, answer 5).
    await page.waitForFunction(() => !document.documentElement.matches(":active-view-transition"));
  }
}

// From Today, Play opens Offbeat's game screen and Start there begins question 1
// (docs/milestones/M14-14a-2b-game-screen.md, criterion 2).
export async function play(page: Page): Promise<void> {
  // Offbeat's own Play: Today has a card a game since M16 16f-2, and Fragments' can be drawn first.
  await page.getByRole("region", { name: GAME.name, exact: true }).getByRole("link", { name: "Play", exact: true }).click();
  await expect(page).toHaveURL(/\/play$/);
  await page.getByRole("button", { name: "Start", exact: true }).click();
}

// From Today, a whole run on a clock: Play, Start, then question 1 to the result (finishClockRun), giving `onFirst` on question 1. With
// no answer the run scores 0 points, the points of the tests that only need a finished run.
export async function playToEnd(page: Page, onFirst: string[] = []): Promise<void> {
  await page.getByRole("region", { name: GAME.name, exact: true }).getByRole("link", { name: "Play", exact: true }).click();
  await expect(page).toHaveURL(/\/play$/);
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await finishClockRun(page, onFirst);
}

// Makes two signed-in players friends on the screens: one sends a friend request from the other's profile, who
// accepts it from the sender's (docs/milestones/M17-profiles-and-friend-requests.md, 17a and 17b; friend invite links
// ended in 17c). Players are named by the name they signed in with (signInAndPick). Each is left on the other's profile.
export async function befriend(sender: Page, senderName: string, receiver: Page, receiverName: string): Promise<void> {
  const you = (page: Page) => page.getByRole("region", { name: "You and this player" });
  await sender.goto(`/u/${receiverName}${RUN}`);
  await you(sender).getByRole("button", { name: "Add friend" }).click();
  await expect(you(sender)).toContainText("Friend request sent.");
  await receiver.goto(`/u/${senderName}${RUN}`);
  await you(receiver).getByRole("button", { name: "Accept" }).click();
  await expect(you(receiver)).toContainText("You're friends.");
}

// A card's text box for a comment, by its name: the writing box's (src/app/post-box.tsx; M26), opened first by the
// card's Post button unless it is open already. The scope is the card, or the page when it shows one such card.
export async function commentBox(scope: Page | Locator, label = "Comment to friends"): Promise<Locator> {
  const box = scope.getByRole("textbox", { name: label, exact: true });
  // The last one posted from is on its way out for a moment (M48).
  await expect(scope.locator("dialog:not([open])").filter({ visible: true })).toHaveCount(0);
  if (!(await box.isVisible())) await scope.getByRole("button", { name: "Post", exact: true }).click();
  await expect(box).toBeVisible();
  return box;
}

// The Post that sends what the box holds: the writing box's, which comes after the card's own Post button.
export const postButton = (scope: Page | Locator): Locator => scope.getByRole("button", { name: "Post", exact: true }).last();

// Opens a card that is a closed heading until tapped (src/app/fold.tsx; M25 25c), named by its region, if it isn't open.
export async function openCard(page: Page, name: string): Promise<void> {
  const card = page.getByRole("region", { name, exact: true }).locator("details");
  await expect(card.locator("summary")).toBeVisible();
  if (!(await card.evaluate((d) => (d as HTMLDetailsElement).open))) await card.locator("summary").click();
}

// Unrolls a search row, a button until it is pressed (src/app/search-row.tsx; M48), if it isn't a field yet.
export async function openFind(scope: Page | Locator): Promise<void> {
  const row = scope.getByRole("button", { name: "Find a player", exact: true });
  if ((await row.getAttribute("aria-expanded")) === "false") await row.click();
}

// Picks from one of the site's drop-downs (src/app/dropdown.tsx; M42): its label, and the choice by its whole name, or a part.
export async function pick(scope: Page | Locator, label: string, choice: string | RegExp): Promise<void> {
  await scope.getByRole("combobox", { name: label, exact: true }).click();
  await scope.getByRole("listbox", { name: label, exact: true }).getByRole("option", { name: choice, exact: true }).click();
}

// What a group's ⋯ holds (src/app/groups.tsx; M42): opened, and one of its lines pressed.
export async function groupOption(page: Page, name: string): Promise<void> {
  const card = page.getByRole("region", { name: "Group", exact: true });
  await card.getByRole("button", { name: "Group options", exact: true }).click();
  await card.getByRole("button", { name, exact: true }).click();
}

// The box a group's Invite opens (M42).
export async function openInvite(page: Page): Promise<Locator> {
  await page.getByRole("region", { name: "Group", exact: true }).getByRole("button", { name: "Invite", exact: true }).click();
  return page.getByRole("dialog", { name: "Invite players", exact: true });
}

// Opens a page, the Friends tab unless another is named, and waits until its board channel has joined (Realtime
// replies ok to the join). Today joins the channel too, for the feed.
export async function openBoard(page: Page, path = "/friends"): Promise<void> {
  // Leave the page first, so a channel the old page was still opening can't be the one waited on: it closes with the
  // page, and its join never comes (seen in M14 14a-1, once signing in waits for the username to save).
  await page.goto("about:blank");
  // The dev server's hot-reload socket opens too; only Realtime's counts.
  const joined = page.waitForEvent("websocket", (ws) => ws.url().includes("/realtime/v1")).then((ws) =>
    ws.waitForEvent("framereceived", { predicate: (f) => String(f.payload).includes("phx_reply") && String(f.payload).includes('"status":"ok"') && String(f.payload).includes("board:") }),
  );
  await page.goto(path);
  await joined;
}

// The link a share button gives (M14 14b-3: a group's invite link is shared, never shown). These browsers have no share sheet,
// so it's copied (src/app/share.tsx) as its text, a line break and the URL; this presses the button and returns the URL.
export async function sharedLink(page: Page, button: Locator): Promise<string> {
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await button.click();
  await expect(page.getByText("Copied.").first()).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  return copied.split("\n").pop()!;
}

// A comment or reaction shows at once for whoever made it and is sent when its Undo toast's 5 seconds end
// (docs/milestones/M14-14b-6-feel-and-polish.md, 14b-6b): another player's screen, or the database, has it only after
// this send.
export async function sent(page: Page, path: "/api/comments" | "/api/comments/delete" | "/api/reactions"): Promise<void> {
  await page.waitForResponse((r) => new URL(r.url()).pathname === path && r.request().method() === "POST" && r.ok());
}

// Types a name and presses a live game's Make a room or Join. Typed again until it is kept: what is typed before the page
// has started up is lost, and a signed-in player's own name can land in the field while another is being typed.
export async function enterRoom(page: Page, name: string, go: string): Promise<void> {
  await expect(async () => {
    await page.getByLabel("Your name").fill(name);
    await expect(page.getByRole("button", { name: go })).toBeEnabled();
    await expect(page.getByLabel("Your name")).toHaveValue(name);
  }).toPass();
  await page.getByRole("button", { name: go }).click();
}
