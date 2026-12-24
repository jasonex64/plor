import { GuestPlay } from "../../guest-play";
import { Signed, TiltTab } from "../../home";
import { Slide } from "../../slide";

// Tilt's screen (docs/milestones/M28-letter-values.md, 28c), with its own comments (28d). Signed out, it is the bare guest game
// (src/app/guest-game.tsx).
export default function Page() {
  return (
    <Slide>
      <Signed signedOut={<GuestPlay game="letter-values" />}>
        <TiltTab />
      </Signed>
    </Slide>
  );
}
