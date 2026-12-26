"use client";

import { nameOf, usePlayer } from "../home";
import { ShopScreen } from "../shop";

export function ShopTab() {
  const { player, dabloonsSpent } = usePlayer();
  // No way back to Me above it: the Shop is a place of its own, in the sidebar and behind the coin (M34 34g).
  return <ShopScreen name={nameOf(player)} onBought={dabloonsSpent} />;
}
