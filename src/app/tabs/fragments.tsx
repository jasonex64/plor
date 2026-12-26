"use client";

import { FragmentsScreen } from "../fragments";
import { nameOf, usePlayer } from "../home";

// Fragments' screen, as the game tab is Offbeat's.
export function FragmentsTab() {
  const { player } = usePlayer();
  return <FragmentsScreen username={player.username} name={nameOf(player)} />;
}
