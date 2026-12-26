import { Signed } from "../../home";
import { ShopTab } from "../../tabs/shop";
import { Slide } from "../../slide";

// The shop of frames, opened from the coin in the top bar or sidebar (docs/milestones/M34-dabloons.md, 34d).
// Signed out, it shows sign-in first, as every page does through Signed.
export default function Page() {
  return (
    <Slide>
      <Signed>
        <ShopTab />
      </Signed>
    </Slide>
  );
}
