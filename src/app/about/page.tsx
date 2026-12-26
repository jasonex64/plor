import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "../button-link";
import { SUBSTRINGS } from "@/platform/game";
import { dictionaryNotices, paletteNotices } from "./licence";

export const metadata: Metadata = { title: "About Plor" };

// What Plor is, who makes it, its credits and its use of AI (docs/milestones/M14-14b-1-themes.md; M14 L48). The
// human chose its parts (2026-10-25: "What Plor is", "Who makes it, contact", "by jason") and the AI line, at the
// bare minimum ("Plor is built with help from AI."). The borrowed themes are
// Monkeytype's (frontend/src/ts/constants/themes.ts, read 2026-10-25 and 2026-12-24), credited with the keycap sets' makers
// that were confirmed and the open palettes' notices (docs/milestones/M31-more-colour-schemes.md). The answer data's credits stay
// on the privacy page. The dictionary's licence notices come from data/licences (docs/milestones/
// M16-game-2-substrings.md, 16h).
export default function About() {
  const notices = dictionaryNotices();
  return (
    <main className="reading">
      <h1>About Plor</h1>
      <p>
        Plor is a small site with three daily word games. Everyone gets the same puzzles each day, and new ones start at
        midnight Pacific time. Play with your friends, compare your scores each week, and talk about the day&apos;s
        answers.
      </p>

      <h2>Who makes it</h2>
      <p>
        Plor is made by Jason. Questions, ideas or problems: <a href="mailto:privacy@plor.app">privacy@plor.app</a>.
      </p>

      <h2>Credits</h2>
      <p>
        Most of Plor&apos;s themes are adapted from <a href="https://monkeytype.com/">Monkeytype</a>&apos;s, some of them
        adjusted so they stay readable here. They keep the names they have there, but for a few that go by our own. Many
        began as keycap sets or code editor themes: Olivia is by olivia, Serika and Nautilus by Zambumon, and Bento and Dots
        by biip. Plor isn&apos;t connected with any of them.
      </p>
      <p>
        <a href="https://rosepinetheme.com/">Rosé Pine</a>, Catppuccin, Dracula, Nord, Solarized, Sonokai, One Dark, Everblush,
        Iceberg and Vesper are open palettes, and the notices their licences ask for follow. Gruvbox and Alduin are code
        editor themes too.
      </p>
      <pre>{paletteNotices()}</pre>
      <p>
        The open data sets behind Plor&apos;s answers are credited on the <Link href="/privacy">privacy policy</Link>.
      </p>

      <h2>Dictionary credits</h2>
      <p>
        {SUBSTRINGS.name}&apos;s dictionary is built from the ENABLE word list, the Moby word lists and the English Speller
        Database. The notices the English Speller Database&apos;s licence requires follow.
      </p>
      <pre>{notices.top}</pre>
      <pre>{notices.ukacd}</pre>

      <h2>AI</h2>
      <p>Plor is built with help from AI.</p>

      <p>
        <ButtonLink href="/">Back to Plor</ButtonLink>
      </p>
    </main>
  );
}
