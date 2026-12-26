"use client";

// The Live tab's way into a friend's room (docs/milestones/M33-33f-friends-in-live.md): who has asked the player in, and
// which friends are in a room now, each with Join. Nothing to say, nothing shown. Read while the page is open, as often
// as a room's own pages ask.
import { useCallback, useState } from "react";
import { LIVE_HERE_MS } from "@/config/tunables";
import type { FriendsRoom, OpenRoom, RoomInvite } from "@/live/friends";
import { api, lastRead } from "@/lib/api-client";
import { ButtonLink } from "./button-link";
import kit from "./kit.module.css";
import styles from "./live-friends.module.css";
import { errorText } from "./messages";
import { PlayerAvatar, PlayerName } from "./player-link";
import { FORWARD } from "./slide";
import { useWhileVisible } from "./while-visible";

type Rooms = { invites: RoomInvite[]; rooms: FriendsRoom[] };

// How a room stands, in a few words.
export const roomNow = ({ players, started }: OpenRoom) => `${players} ${players === 1 ? "player" : "players"}, ${started ? "playing now" : "not started yet"}`;

// onInvitesChanged: one was ignored here, so the Live tab's number is read again (src/app/home.tsx).
export function LiveFriends({ onInvitesChanged }: { onInvitesChanged: () => void }) {
  const [live, setLive] = useState<Rooms | null>(() => lastRead<Rooms>("/api/live/friends"));
  const [error, setError] = useState<string | null>(null);
  const read = useCallback(() => {
    api<Rooms>("/api/live/friends", { method: "GET" }).then(
      ({ invites, rooms }) => {
        setLive({ invites, rooms });
        setError(null);
      },
      (err) => setError(errorText(err)),
    );
  }, []);
  useWhileVisible(read, LIVE_HERE_MS);

  const ignore = async (code: string) => {
    try {
      await api("/api/live/invite/ignore", { method: "POST", body: { code } });
    } catch (err) {
      setError(errorText(err));
      return;
    }
    read();
    onInvitesChanged();
  };
  if (!live) return error && <p role="alert">{error}</p>;
  // A room the player is asked into is there once, as the invite.
  const rooms = live.rooms.filter((room) => !live.invites.some((invite) => invite.code === room.code));
  if (!error && live.invites.length + rooms.length === 0) return null;
  return (
    <section aria-label="Friends in a room" className={`${kit.card} ${styles.friends}`}>
      <h2>Friends in a room</h2>
      {error && <p role="alert">{error}</p>}
      <ul className={kit.rows}>
        {live.invites.map((invite) => (
          <li key={invite.code} className={kit.row}>
            <PlayerAvatar name={invite.from.name} username={invite.from.username} />
            <div className={kit.grow}>
              <PlayerName username={invite.from.username}>{invite.from.name}</PlayerName> invited you
              <div className={styles.now}>{roomNow(invite)}</div>
              {/* Under the words, as a friend request's are: beside two of them a phone has no room for a name. */}
              <div className={kit.below}>
                <Join code={invite.code} name={invite.from.name} />
                <button type="button" className={kit.link} aria-label={`Ignore ${invite.from.name}'s invite`} onClick={() => void ignore(invite.code)}>
                  Ignore
                </button>
              </div>
            </div>
          </li>
        ))}
        {rooms.map((room) => (
          <li key={room.code} className={kit.row}>
            <PlayerAvatar name={room.friends[0].name} username={room.friends[0].username} />
            <div className={kit.grow}>
              {room.friends.map((friend, i) => (
                <span key={friend.username}>
                  {i > 0 && ", "}
                  <PlayerName username={friend.username}>{friend.name}</PlayerName>
                </span>
              ))}
              <div className={styles.now}>{roomNow(room)}</div>
            </div>
            <Join code={room.code} name={room.friends[0].name} />
          </li>
        ))}
      </ul>
    </section>
  );
}

// Flat, as a screen has one raised button (docs/DESIGN.md), and that is a game's Play.
function Join({ code, name }: { code: string; name: string }) {
  return (
    <ButtonLink href={`/live/${code}`} transitionTypes={FORWARD} aria-label={`Join ${name}'s room`}>
      Join
    </ButtonLink>
  );
}
