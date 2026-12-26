"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import { FrontPage } from "../front-page";
import { SignIn, useFrame } from "../home";
import { signInOpen } from "../sign-in-open";
import styles from "../today.module.css";

// The front page for a signed-out visitor: play first, sign in second (human, 2026-11-11: "Play first, sign in second
// (Recommended)"; docs/milestones/M18-guest-play.md, Answers, 26). The games' tiles from the guest's own runs, then what an
// account adds, with the link to sign in (docs/milestones/M27-front-page.md, 27b; src/app/front-page.tsx). The sign-in form
// shows at the address every "Sign in" goes to (M18, answers 32 and 33), first on the page, above the tiles, so a visitor
// sent here to sign in meets it at once; it then holds the page's one raised button (M20, answer 47).
const intoView = (form: HTMLDivElement | null) => form?.scrollIntoView({ block: "nearest" });

export function PlayFirst() {
  const { loadMe } = useFrame();
  const open = signInOpen(useSearchParams());
  const [day, setDay] = useState(0);
  const nextDay = useCallback(() => setDay((d) => d + 1), []);
  return (
    <>
      {open && (
        // The link to here is far down a phone's page, and Next keeps the scroll while any of the page is in view
        // (node_modules/next/dist/docs/01-app/03-api-reference/02-components/link.md, `scroll`), so the form brings itself into view.
        <div ref={intoView} className={styles.signIn}>
          <SignIn onSignedIn={loadMe} />
        </div>
      )}
      <FrontPage signInOpen={open} day={day} onDayOver={nextDay} />
    </>
  );
}
