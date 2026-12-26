import { ButtonLink } from "../../button-link";
import { Signed } from "../../home";
import { FriendsInRooms } from "../../tabs/live";
import { LiveGames } from "../../live-games";
import { MissionsLink } from "../../missions";
import { Slide } from "../../slide";

// The Live tab: the live games, and a friend's room by its code (docs/milestones/M33-33e-live-tab.md). Live games need no
// account, so a signed-out visitor gets the same page, with a way to the daily games in place of the tabs they don't have.
export default function Page() {
  return (
    <Slide>
      <Signed
        signedOut={
          <>
            <LiveGames />
            <p>
              <ButtonLink href="/">Today&apos;s games</ButtonLink>
            </p>
          </>
        }
      >
        <FriendsInRooms />
        <MissionsLink />
        <LiveGames />
      </Signed>
    </Slide>
  );
}
