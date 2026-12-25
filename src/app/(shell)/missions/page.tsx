import { Signed } from "../../home";
import { MissionsScreen } from "../../missions";
import { Slide } from "../../slide";

// The weekly missions, beside the shop (docs/milestones/M34-34f-missions.md). Signed out, it shows sign-in first, as every
// page does through Signed.
export default function Page() {
  return (
    <Slide>
      <Signed>
        <MissionsScreen />
      </Signed>
    </Slide>
  );
}
