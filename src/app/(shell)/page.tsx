import { Signed } from "../home";
import { PlayFirst } from "../tabs/play-first";
import { TodayTab } from "../tabs/today";
import { Slide } from "../slide";

// The introduction is static, so it is in the served HTML before any script runs: Google's brand verification rejected
// a home page that showed only a sign-in form, didn't explain the app, and was headed "Offbeat" while the app is "Plor"
// (human, 2026-10-19; M02 ticket, 2c). The heading and the privacy link are the shell's
// (src/app/shell-page.tsx). Everything that depends on the session or the address bar renders on the client
// (node_modules/next/dist/docs/01-app/02-guides/authentication-with-cache-components.md).
// Signed out, down the page: one line saying what Plor is, then the games' tiles, what an account adds with Sign in, and
// when the next puzzles start (docs/milestones/M27-front-page.md, 27b; the line from M20 20n-7, answer 97).
export default function Page() {
  return (
    <Slide>
      {/* For signed-out visitors only: hidden by globals.css when <html data-signed-in>, set before the first paint
          (src/app/signed-in.ts; 14b-8b, answer 12; 14b-18, answer 6). */}
      <div data-signed-out className="reading">
        <p>
          Plor is a small site with three daily word games. Everyone gets the same puzzles each day, and new ones start at
          midnight Pacific time.
        </p>
      </div>
      <Signed signedOut={<PlayFirst />}>
        <TodayTab />
      </Signed>
    </Slide>
  );
}
