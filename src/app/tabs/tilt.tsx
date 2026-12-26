"use client";

import { nameOf, usePlayer } from "../home";
import { TiltScreen } from "../tilt";

// Tilt's screen, likewise.
export function TiltTab() {
  const { player, reloadStreak } = usePlayer();
  return <TiltScreen username={player.username} name={nameOf(player)} onStarted={reloadStreak} />;
}
