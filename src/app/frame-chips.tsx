"use client";

// How a frame is shown wherever there is one: its rarity's chip, and the player's own row in it. Apart from the shop's screen
// (shop.tsx), so Me's collection and the preview don't load that with them (docs/milestones/M46-faster-site.md).
import type { ReactNode } from "react";
import { SPECIAL_FRAMES, SPECIAL_HOW, type FrameId, type Tier } from "@/dabloons/frames";
import { Avatar } from "./avatar";
import { FrameArt, framed } from "./frame";
import kit from "./kit.module.css";
import { Icon } from "./logo";
import { BOX, CORNER } from "./logo-shape";
import styles from "./shop.module.css";

export const TIER_NAMES: Record<Tier, string> = { uncommon: "Uncommon", rare: "Rare", epic: "Epic", legendary: "Legendary" };

// Each rarity's own shape in its own colour, so they are told apart without reading (the human, 2026-12-25: "rarities
// should be displayed with different color symbols, not just text that's the same color"): a green dot, a blue diamond,
// a purple star, a gold crown. The colours are shop.module.css's; the rarity's name is always written beside its symbol.
const TIER_SHAPES: Record<Tier, string> = {
  uncommon: "M8 2.5a5.500 5.500 0 1 0 0 11a5.500 5.500 0 1 0 0-11z",
  rare: "M8 1.200 14.200 8 8 14.800 1.800 8z",
  epic: "M8 1l2.060 4.400 4.800.580-3.540 3.300.940 4.740L8 11.660 3.740 14.020l.940-4.740L1.140 5.980l4.800-.580z",
  legendary: "M1.500 4.500 5 8l3-5.500L11 8l3.500-3.500-1.300 8.500H2.800z",
};

// named: the rarity's name after its symbol, left out where a heading beside the chip already says it.
export function TierChip({ tier, named = true, children }: { tier: Tier; named?: boolean; children?: ReactNode }) {
  return (
    <span className={`${kit.chip} ${styles.tier}`} data-tier={tier}>
      <svg className={styles.mark} width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <path d={TIER_SHAPES[tier]} />
      </svg>
      {named && TIER_NAMES[tier]}
      {children}
    </span>
  );
}

// The special frames are a tier of their own, under Plor's logo in place of a rarity's symbol (the human, 2026-12-26:
// "rename \"founder\" tier to just \"special\" tier (special will just be like all the unusual frames) and it will have the
// plor logo as the symbol for rarity").
export function SpecialChip({ named = true, children }: { named?: boolean; children?: ReactNode }) {
  return (
    <span className={`${kit.chip} ${styles.tier}`} data-tier="special">
      <svg className={styles.seal} width="16" height="16" viewBox={`0 0 ${BOX} ${BOX}`} aria-hidden="true">
        <Icon corner={CORNER} />
      </svg>
      {named && "Special"}
      {children}
    </span>
  );
}

// A frame's tier wherever one is shown: a rarity's chip, or Special's (34k).
export function FrameChip({ frame, tier }: { frame: FrameId; tier: Tier }) {
  return SPECIAL_FRAMES.includes(frame) ? <SpecialChip /> : <TierChip tier={tier} />;
}

// On a frame the player has, its price gone, so it reads as theirs and no longer for sale (the human, 2026-12-27: "it
// should show a little thing that clarifies that it is now owned and cannot be purcahsed anymore. a giant X out would be the
// most obvious but probably not the most tasteful"). fresh: bought just now, so it pops in.
export function OwnedChip({ fresh = false }: { fresh?: boolean }) {
  return (
    <span className={`${kit.chip} ${kit.safe} ${styles.owned}`} data-fresh={fresh || undefined}>
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r="7" />
        <path d="M4.800 8.300 7.100 10.500 11.200 5.900" />
      </svg>
      Owned
    </span>
  );
}

// A picture of the player's row on a board in a frame, its points made up (docs/research/mocks/34d/index.html).
function FrameSample({ frame, name }: { frame: FrameId; name: string }) {
  return (
    <div aria-hidden="true" {...framed(`${kit.row} ${kit.board}`, frame)}>
      <Avatar name={name} />
      <span className={`${kit.grow} ${styles.name}`}>{name}</span>
      <b>150 points</b>
      <FrameArt frame={frame} />
    </div>
  );
}

// A frame's picture; the whole of it is the button that tries the frame on (frame-preview.tsx).
export function FrameLook({ frame, title, name, onLook }: { frame: FrameId; title: string; name: string; onLook: (frame: FrameId) => void }) {
  return (
    <div className={styles.sample}>
      <FrameSample frame={frame} name={name} />
      <button type="button" className={styles.look} onClick={() => onLook(frame)}>
        <span className="sr-only">Preview {title}</span>
      </button>
    </div>
  );
}

// How a special frame is got, in a box under its picture (34l; the human, 2026-12-26: "there should be a little
// detail/description box for each of the special frames for how u cna get it").
export function HowToGet({ frame }: { frame: FrameId }) {
  const how = SPECIAL_HOW[frame];
  return how ? (
    <p className={styles.how}>
      <b>How to get it</b> {how}
    </p>
  ) : null;
}
