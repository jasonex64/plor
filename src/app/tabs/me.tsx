"use client";

import { usePlayer } from "../home";
import { MeStats } from "../me";
import { MeAdminLink } from "../shell";

export function MeTab() {
  const { player, timeUps } = usePlayer();
  return (
    <>
      {/* Only the stats (L45); the account is in the settings sheet (14a-3b). */}
      <MeStats timeUps={timeUps} />
      {player.admin && <MeAdminLink />}
    </>
  );
}
