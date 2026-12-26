"use client";

// How a frame is shown wherever there is one: its rarity's chip, and the player's own row in it. Apart from the shop's screen
// (shop.tsx), so Me's collection and the preview don't load that with them (docs/milestones/M46-faster-site.md).
import type { ReactNode } from "react";
import { FOUNDER_FRAME, type FrameId, type Tier } from "@/dabloons/frames";
import { Avatar } from "./avatar";
import { FrameArt, framed } from "./frame";
import kit from "./kit.module.css";
import { BOX, CORNER, PETAL, PETALS } from "./logo-shape";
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

// The red of the seal on the founder's frame (docs/research/mocks/34e/founder.py, `shrine('founder', …)`, its `red`).
const SEAL = "#d2463c";

// The founder's frame is a tier of its own, and its symbol is the frame's own seal: Plor's petals stamped in red (the
// human, 2026-12-25: "The founder should just have like a founder tier, and then instead of a legendary like icon like
// the rest of them, the icon should just be like the plur stamp"). The petals are the logo's, in the logo's 64 box.
export function FounderChip({ named = true, children }: { named?: boolean; children?: ReactNode }) {
  const { turns, about, scale, from, at } = PETALS;
  return (
    <span className={`${kit.chip} ${styles.tier}`} data-tier="founder">
      <svg className={styles.seal} width="16" height="16" viewBox={`0 0 ${BOX} ${BOX}`} aria-hidden="true">
        <rect width={BOX} height={BOX} rx={CORNER} fill={SEAL} />
        <g fill="#fff" transform={`translate(${at[0]} ${at[1]}) scale(${scale}) translate(${-from[0]} ${-from[1]})`}>
          {turns.map((deg) => (
            <path key={deg} d={PETAL} transform={`rotate(${deg} ${about[0]} ${about[1]})`} />
          ))}
        </g>
      </svg>
      {named && "Founder"}
      {children}
    </span>
  );
}

// A frame's tier wherever one is shown: a rarity's chip, or the founder's (34h).
export function FrameChip({ frame, tier }: { frame: FrameId; tier: Tier }) {
  return frame === FOUNDER_FRAME ? <FounderChip /> : <TierChip tier={tier} />;
}

// A picture of the player's row on a board in a frame, its points made up (docs/research/mocks/34d/index.html).
export function FrameSample({ frame, name }: { frame: FrameId; name: string }) {
  return (
    <div aria-hidden="true" {...framed(`${kit.row} ${kit.board}`, frame)}>
      <Avatar name={name} />
      <span className={`${kit.grow} ${styles.name}`}>{name}</span>
      <b>150 points</b>
      <FrameArt frame={frame} />
    </div>
  );
}
