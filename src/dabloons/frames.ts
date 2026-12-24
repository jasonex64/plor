// The shop's frames (docs/milestones/M34-dabloons.md, 34d), in the shop's order: a new one is a line here and its art in
// src/app/frame-art.tsx. A frame's price is its tier's (FRAME_PRICES).
import type { FRAME_PRICES } from "@/config/tunables";

export type Tier = keyof typeof FRAME_PRICES;
export const FRAMES = [
  { id: "ticket", name: "Ticket", tier: "common" },
  { id: "tape", name: "Taped note", tier: "common" },
  { id: "circuit", name: "Circuit", tier: "rare" },
  { id: "neon", name: "Neon", tier: "rare" },
  { id: "vines", name: "Vines", tier: "rare" },
  { id: "frost", name: "Frost", tier: "legendary" },
  { id: "molten", name: "Molten", tier: "legendary" },
  { id: "gilded", name: "Gilded", tier: "legendary" },
] as const satisfies readonly { id: string; name: string; tier: Tier }[];
export type FrameId = (typeof FRAMES)[number]["id"];
