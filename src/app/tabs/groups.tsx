"use client";

import { GroupPage, Groups } from "../groups";
import { BackTo, nameOf, usePlayer } from "../home";

export function GroupTab({ id }: { id: string }) {
  const { player, timeUps } = usePlayer();
  return (
    <>
      <BackTo href="/groups">Groups</BackTo>
      <GroupPage id={id} username={player.username} name={nameOf(player)} timeUps={timeUps} />
    </>
  );
}

// The Groups tab: the player's default group, or Create (docs/milestones/M24-groups-tab-and-favourites.md, 24b).
export function GroupsTab() {
  const { player, timeUps, requestsChanged } = usePlayer();
  return <Groups username={player.username} name={nameOf(player)} timeUps={timeUps} onInvitesAnswered={requestsChanged} />;
}
