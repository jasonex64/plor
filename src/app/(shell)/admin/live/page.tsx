import { Signed } from "../../../home";
import { AdminTab } from "../../../tabs/admin";

// What the live games are played with (docs/milestones/M33-33d-live-games-admin.md). In the admin area of Plor's shell.
// The page itself shows nothing private: its data comes from the admin API, which checks the signed-in user against
// private.admin.
export default function Page() {
  return (
    <Signed>
      <AdminTab page="live" />
    </Signed>
  );
}
