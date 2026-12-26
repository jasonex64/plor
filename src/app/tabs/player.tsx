"use client";

import { BackTo, usePlayer } from "../home";
import { PlayerPage } from "../player";

// A player's profile, opened from Find a player or a friend's row (docs/milestones/M17-profiles-and-friend-requests.md,
// 17b, E6). The page starts again for each name.
export function PlayerTab({ username }: { username: string }) {
  const { requestsChanged } = usePlayer();
  return (
    <>
      <BackTo href="/friends">Friends</BackTo>
      <PlayerPage key={username} username={username} onRequestsChanged={requestsChanged} />
    </>
  );
}
