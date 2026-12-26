"use client";

import { nameOf, usePlayer } from "../home";
import { OffbeatScreen } from "../offbeat";

export function GameTab() {
  const { player, reloadStreak } = usePlayer();
  return <OffbeatScreen username={player.username} name={nameOf(player)} onStarted={reloadStreak} />;
}
