"use client";

import { BackTo, usePlayer } from "../home";
import { StreakRanks } from "../streak";

export function StreakTab() {
  const { player } = usePlayer();
  return (
    <>
      <BackTo href="/me">Me</BackTo>
      <StreakRanks days={player.streak} />
    </>
  );
}
