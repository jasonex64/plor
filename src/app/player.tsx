"use client";

// Another player's profile, at /u/<username>, which is also what Find a player opens
// (docs/milestones/M17-profiles-and-friend-requests.md, "17b design", E1 and E6): the cards the Me tab shows, as far as
// the viewer may see them (the server decides: a stranger's totals and game card, a friend's calendar
// and last days too), and one row of actions for how the two players stand, each calling 17a's routes.
import { useEffect, useState, type ReactNode } from "react";
import type { PlayerProfile } from "@/friends/players";
import { api } from "@/lib/api-client";
import { Bio } from "./bio";
import { ButtonLink } from "./button-link";
import { blockQuestion } from "./friends-list";
import kit from "./kit.module.css";
import { StatsCards } from "./me";
import { InviteToGroup } from "./group-invites";
import { roomNow } from "./live-friends";
import { lookupErrorText } from "./messages";
import { Line, Skeleton } from "./skeleton";
import { FORWARD } from "./slide";

// onRequestsChanged: a request was sent or answered here, so
// the Friends tab's count is read again (src/app/home.tsx).
export function PlayerPage({ username, onRequestsChanged }: { username: string; onRequestsChanged: () => void }) {
  const [player, setPlayer] = useState<PlayerProfile | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function load() {
    api<{ player: PlayerProfile }>(`/api/players/${encodeURIComponent(username)}`, { method: "GET" }).then(
      (r) => setPlayer(r.player),
      (err) => {
        setPlayer(null);
        setError(lookupErrorText(err));
      },
    );
  }
  useEffect(load, [username]);

  // One change between the viewer and this player, then the profile again: what the viewer may see can change with it.
  // Removing a friend names the ID, not the username, which can change hands while the page is open (M19 19e).
  async function change(path: string, question?: string) {
    if (!player || (question && !window.confirm(question))) return;
    setBusy(true);
    setError(null);
    try {
      await api(path, { method: "POST", body: path === "/api/friends/remove" ? { userId: player.userId } : { username: player.username } });
      load();
    } catch (err) {
      setError(lookupErrorText(err));
    } finally {
      onRequestsChanged();
      setBusy(false);
    }
  }

  if (!player) {
    if (error) return <p role="alert">{error}</p>;
    return (
      <Skeleton label="Loading the player">
        <section className={kit.card}>
          <Line />
        </section>
      </Skeleton>
    );
  }
  const action = (label: string, path: string, question?: string) => (
    <button type="button" disabled={busy} onClick={() => void change(path, question)}>
      {label}
    </button>
  );
  const actions: Record<PlayerProfile["relation"], ReactNode> = {
    self: (
      <>
        <span className={kit.grow}>This is you.</span>
        <ButtonLink href="/me">Your Me page</ButtonLink>
      </>
    ),
    none: (
      <button type="button" className={kit.primary} disabled={busy} onClick={() => void change("/api/friends/requests")}>
        Add friend
      </button>
    ),
    sent: (
      <>
        <span className={kit.grow}>Friend request sent.</span>
        {action("Cancel request", "/api/friends/requests/cancel")}
      </>
    ),
    received: (
      // The buttons go under the words, as in a request's row on the Friends tab: beside three of them a phone has no
      // room for a sentence.
      <div className={kit.grow}>
        <span>{player.name} sent you a friend request.</span>
        <div className={kit.below}>
          {action("Accept", "/api/friends/requests/accept")}
          {action("Decline", "/api/friends/requests/decline")}
          {/* The block alone: a decline would tell the sender, whose request must look unanswered (answer 28). */}
          {action("Block", "/api/friends/block", blockQuestion(player.name))}
        </div>
      </div>
    ),
    friend: (
      <>
        <span className={kit.grow} style={{ whiteSpace: "nowrap" }}>You&apos;re friends.</span>
        {action("Remove", "/api/friends/remove", `Remove ${player.name} as a friend?`)}
        {action("Block", "/api/friends/block", blockQuestion(player.name))}
      </>
    ),
    blocked: (
      <>
        <span className={kit.grow}>You&apos;ve blocked this player.</span>
        {action("Unblock", "/api/friends/unblock")}
      </>
    ),
  };
  return (
    <StatsCards
      name={player.name}
      username={player.username}
      frame={player.frame}
      friends={player.friends}
      bio={<Bio text={player.bio} />}
      since={player.since}
      totals={player.totals}
      offbeat={player.offbeat}
      month={player.month}
      recent={player.recent}
      live={player.live}
    >
      <section aria-label="You and this player" className={kit.card}>
        <div className={kit.chips}>{actions[player.relation]}</div>
        {player.room && (
          <div className={kit.chips}>
            <span className={kit.grow}>In a live room: {roomNow(player.room)}.</span>
            <ButtonLink href={`/live/${player.room.code}`} transitionTypes={FORWARD}>
              Join
            </ButtonLink>
          </div>
        )}
        {player.groups && <InviteToGroup player={player} groups={player.groups} />}
        {player.reported !== undefined && (
          <div className={kit.chips}>
            {player.reported ? (
              <span className={kit.grow}>You reported this profile. An admin will look at it.</span>
            ) : (
              action("Report profile", "/api/friends/report", `Report ${player.name}'s profile? An admin will look at it. They won't be told you did.`)
            )}
          </div>
        )}
        {error && <p role="alert">{error}</p>}
      </section>
    </StatsCards>
  );
}
