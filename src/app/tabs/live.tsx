"use client";

import { usePlayer } from "../home";
import { LiveFriends } from "../live-friends";

// The Live tab's part for a player signed in: the friends in a room now (docs/milestones/M33-33f-friends-in-live.md).
export function FriendsInRooms() {
  const { invitesChanged } = usePlayer();
  return <LiveFriends onInvitesChanged={invitesChanged} />;
}
