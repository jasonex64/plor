import { GuestPlay } from "../../guest-play";
import { Signed } from "../../home";
import { Slide } from "../../slide";
import { TiltScreen } from "../../tilt";

// Tilt's screen (docs/milestones/M28-letter-values.md, 28c). Nothing links here until 28d puts the game on Today. Signed out, it is
// the bare guest game (src/app/guest-game.tsx).
export default function Page() {
  return (
    <Slide>
      <Signed signedOut={<GuestPlay game="letter-values" />}>
        <TiltScreen />
      </Signed>
    </Slide>
  );
}
