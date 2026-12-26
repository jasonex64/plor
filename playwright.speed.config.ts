// The site's speed, measured (docs/milestones/M46-faster-site.md): `npm run speed`. The same built app, port, local stack and
// web server as the e2e suite (playwright.config.ts), but its own file, e2e/site.speed.ts, which the suite's `*.e2e.ts` pattern
// never matches, so CI never runs it: a machine's load moves its times, so it compares two versions on one machine.
import { defineConfig, devices } from "@playwright/test";
import e2e from "./playwright.config.ts";

// How long the whole measurement may take: 15 minutes, for about 40 throttled page loads.
const SPEED_MS = 15 * 60_000;

export default defineConfig({
  ...e2e,
  testMatch: "site.speed.ts",
  retries: 0,
  // A trace or a video would add its own work to what is timed.
  use: { ...e2e.use, trace: "off", video: "off" },
  timeout: SPEED_MS,
  projects: [{ name: "speed", use: { ...devices["Desktop Chrome"] } }],
  reporter: "list",
});
