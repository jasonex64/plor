import styles from "../front-hero.module.css";
import { Signed } from "../home";
import { Petals } from "../logo";
import { PlayFirst } from "../tabs/play-first";
import { TodayTab } from "../tabs/today";
import { Slide } from "../slide";

// The introduction is static, so it is in the served HTML before any script runs: Google's brand verification rejected
// a home page that showed only a sign-in form, didn't explain the app, and was headed "Offbeat" while the app is "Plor"
// (human, 2026-10-19; M02 ticket, 2c). The heading and the privacy link are the shell's
// (src/app/shell-page.tsx). Everything that depends on the session or the address bar renders on the client
// (node_modules/next/dist/docs/01-app/02-guides/authentication-with-cache-components.md).
// Signed out, down the page: the headline and one line saying what Plor is, over the logo's petals, large and quiet
// (docs/milestones/M27-front-page.md, 27c; the human, 2026-12-25, of docs/research/mocks/27c: "looks good"); then the day,
// the games' tiles, what an account adds with Sign in, and the live games (src/app/front-page.tsx).
export default function Page() {
  return (
    <Slide>
      {/* For signed-out visitors only: hidden by globals.css when <html data-signed-in>, set before the first paint
          (src/app/signed-in.ts; 14b-8b, answer 12; 14b-18, answer 6). */}
      <div data-signed-out className={styles.hero}>
        <Petals className={styles.mark} />
        <p className={styles.headline}>
          Three word games.
          <br />
          New every day.
        </p>
        <p className={styles.sub}>Everyone gets the same puzzles. Play right now, no account needed.</p>
      </div>
      <Signed signedOut={<PlayFirst />}>
        <TodayTab />
      </Signed>
    </Slide>
  );
}
