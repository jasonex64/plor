// The daily shop (docs/milestones/M34-dabloons.md, 34e): the few frames a player is offered on a day. The same player on the
// same day always gets the same ones, with no table to keep them in: every roll is a hash of the player, the day, the slot
// and what the roll is for. Each slot's tier is rolled from the dearest down (SHOP.odds), then a frame of that tier the
// player doesn't have and isn't already offered today.
import { createHash } from "node:crypto";
import { SHOP } from "@/config/tunables";
import { FRAMES, SPECIAL_FRAMES, type FrameId, type Tier } from "./frames";

// Dearest first, the order the odds are rolled in; the last is what a slot is when no roll lands.
const ROLLED: Tier[] = ["legendary", "epic", "rare", "uncommon"];

// A number from 0 up to, not including, 1: the hash's first 6 bytes, the most readUIntBE reads as one exact number, over
// 2 to the 48 (https://nodejs.org/api/buffer.html#bufreaduintbeoffset-bytelength).
function roll(...parts: (string | number)[]) {
  return createHash("sha256").update(parts.join("|")).digest().readUIntBE(0, 6) / 2 ** 48;
}

// owned: what the player had before the day began, so buying one today doesn't change today's shop. A special frame is
// never offered (docs/milestones/M34-dabloons.md, 34h and 34k).
export function todaysFrames(userId: string, day: string, owned: readonly FrameId[]): FrameId[] {
  const offered: FrameId[] = [];
  for (let slot = 0; slot < SHOP.slots; slot++) {
    const rolled = ROLLED.findIndex((tier) => tier === "uncommon" || roll(userId, day, slot, tier) < SHOP.odds[tier]);
    // A tier with nothing left to offer gives its slot to the next cheaper one, then to the next dearer.
    const left = [...ROLLED.slice(rolled), ...ROLLED.slice(0, rolled).toReversed()]
      .map((tier) => FRAMES.filter((f) => f.tier === tier && !SPECIAL_FRAMES.includes(f.id) && !owned.includes(f.id) && !offered.includes(f.id)))
      .find((frames) => frames.length > 0);
    if (!left) break;
    offered.push(left[Math.floor(roll(userId, day, slot, "frame") * left.length)].id);
  }
  return offered;
}
