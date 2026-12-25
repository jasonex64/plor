"use client";

// Group invites on the screens (docs/milestones/M37-group-invites.md): on a group's page a member picks from their friends
// or types a username; a player's profile offers the viewer's groups; and the invited player joins or declines on the
// Groups tab. One tap sends an invite, and the same row takes it back.
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import type { Friend, ListedFriend } from "@/friends/friends";
import type { GroupInvite, InvitableGroup } from "@/groups/invites";
import { api } from "@/lib/api-client";
import { ButtonLink } from "./button-link";
import { Folded } from "./fold";
import kit from "./kit.module.css";
import { errorText, lookupErrorText } from "./messages";
import { PlayerAvatar, PlayerLink, PlayerName } from "./player-link";
import { Line, Skeleton } from "./skeleton";
import { FORWARD } from "./slide";

// Runs one send, cancel or answer at a time, its refusal shown beside what was tapped.
function useSend() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (err) {
      setError(lookupErrorText(err));
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, setError, run };
}

// A row's end: Invite, or once it is sent, Invited with Cancel in its place. `to` ends each button's name for a screen reader.
function InviteButton({ invited, to, busy, onInvite, onCancel }: { invited: boolean; to: string; busy: boolean; onInvite: () => void; onCancel: () => void }) {
  if (!invited)
    return (
      <button type="button" className={kit.link} aria-label={`Invite ${to}`} disabled={busy} onClick={onInvite}>
        Invite
      </button>
    );
  return (
    <>
      <span className={kit.chip}>Invited</span>
      <button type="button" className={kit.link} aria-label={`Cancel invite ${to}`} disabled={busy} onClick={onCancel}>
        Cancel
      </button>
    </>
  );
}

// On a group's page: the player's friends who aren't in it, then anyone else they invited, and a box for a username.
// invited is the player's own waiting invites, kept by the page, which every send and cancel answers with.
export function InvitePlayers({ group, members, invited, onInvited }: { group: string; members: { username: string }[]; invited: Friend[]; onInvited: (invited: Friend[]) => void }) {
  const [friends, setFriends] = useState<ListedFriend[] | null>(null);
  const [find, setFind] = useState("");
  const [loadError, setLoadError] = useState<string | null>(null);
  const { busy, error, run } = useSend();
  useEffect(() => {
    api<{ friends: ListedFriend[] }>("/api/friends", { method: "GET" }).then(
      (r) => setFriends(r.friends),
      (err) => setLoadError(errorText(err)),
    );
  }, []);

  const send = async (path: "/api/groups/invites" | "/api/groups/invites/cancel", username: string) => {
    const r = await api<{ invited: Friend[] }>(path, { method: "POST", body: { id: group, username } });
    onInvited(r.invited);
  };
  // Usernames have no capitals or spaces, as in Find a player (src/app/friends-list.tsx).
  const lookUp = (event: FormEvent) => {
    event.preventDefault();
    const username = find.trim().toLowerCase();
    if (!username) return;
    void run(async () => {
      await send("/api/groups/invites", username);
      setFind("");
    });
  };

  const inGroup = new Set(members.map((m) => m.username));
  const waiting = new Set(invited.map((p) => p.username));
  const known = new Set(friends?.map((f) => f.username));
  const rows: Friend[] = [...(friends ?? []).filter((f) => !inGroup.has(f.username)), ...invited.filter((p) => !known.has(p.username))];
  return (
    <>
      {rows.length > 0 && (
        <ul className={kit.rows} aria-label="Players to invite">
          {rows.map((p) => (
            <li key={p.username} className={kit.row}>
              <PlayerLink name={p.name} username={p.username} />
              <InviteButton
                invited={waiting.has(p.username)}
                to={`to ${p.name}`}
                busy={busy}
                onInvite={() => void run(() => send("/api/groups/invites", p.username))}
                onCancel={() => void run(() => send("/api/groups/invites/cancel", p.username))}
              />
            </li>
          ))}
        </ul>
      )}
      {friends && rows.length === 0 && <p>{friends.length === 0 ? "No friends to pick from yet." : "All your friends are in this group."}</p>}
      {loadError && <p role="alert">{loadError}</p>}
      {!friends && !loadError && (
        <Skeleton label="Loading your friends">
          <Line />
        </Skeleton>
      )}
      <form onSubmit={lookUp} className={kit.chips}>
        <label className={kit.grow}>
          Someone else&apos;s exact username
          <input value={find} onChange={(e) => setFind(e.target.value)} autoCapitalize="none" autoCorrect="off" spellCheck={false} />
        </label>
        <button type="submit" disabled={busy}>
          Invite
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
    </>
  );
}

// On a player's profile: each of the viewer's groups, to invite them to. What was sent or taken back here is kept here: reading
// the profile again would count as one more lookup of a player who isn't a friend.
export function InviteToGroup({ player, groups }: { player: Friend; groups: InvitableGroup[] }) {
  const [changed, setChanged] = useState<Record<string, boolean>>({});
  const { busy, error, run } = useSend();
  const send = (path: "/api/groups/invites" | "/api/groups/invites/cancel", id: string) =>
    void run(async () => {
      await api(path, { method: "POST", body: { id, username: player.username } });
      setChanged((c) => ({ ...c, [id]: path === "/api/groups/invites" }));
    });
  return (
    <Folded title="Invite to a group" inCard>
      {groups.length === 0 && (
        <p>
          You&apos;re not in a group yet. <ButtonLink href="/groups">Make a group</ButtonLink>
        </p>
      )}
      {groups.length > 0 && (
        <ul className={kit.rows} aria-label="Your groups">
          {groups.map((g) => (
            <li key={g.id} className={kit.row}>
              <span className={kit.grow}>{g.name}</span>
              {g.state === "member" ? (
                <span className={kit.chip}>In this group</span>
              ) : (
                <InviteButton
                  invited={changed[g.id] ?? g.state === "invited"}
                  to={`to ${g.name}`}
                  busy={busy}
                  onInvite={() => send("/api/groups/invites", g.id)}
                  onCancel={() => send("/api/groups/invites/cancel", g.id)}
                />
              )}
            </li>
          ))}
        </ul>
      )}
      {error && <p role="alert">{error}</p>}
    </Folded>
  );
}

// At the top of the Groups tab: the invites waiting for the player's answer; nothing with none.
export function GroupInvites({ onAnswered }: { onAnswered: () => void }) {
  const router = useRouter();
  const [invites, setInvites] = useState<GroupInvite[]>([]);
  const { busy, error, setError, run } = useSend();
  const [answers, setAnswers] = useState(0);
  useEffect(() => {
    api<{ invites: GroupInvite[] }>("/api/groups/invites", { method: "GET" }).then(
      (r) => setInvites(r.invites),
      (err) => setError(errorText(err)),
    );
  }, [answers, setError]);

  // A refusal usually means the invite changed elsewhere (its sender took it back), so the list is read again either way.
  const answer = (path: string, id: string) =>
    void run(async () => {
      try {
        await api(path, { method: "POST", body: { id } });
        if (path === "/api/groups/invites/accept") router.push(`/groups/${id}`, { transitionTypes: FORWARD });
      } finally {
        setAnswers((n) => n + 1);
        onAnswered();
      }
    });

  if (invites.length === 0 && !error) return null;
  return (
    <section aria-label="Group invites" className={kit.card}>
      <h2>Group invites</h2>
      {invites.length > 0 && (
        <ul className={kit.rows}>
          {invites.map((g) => (
            <li key={g.id} className={kit.row}>
              <PlayerAvatar name={g.from.name} username={g.from.username} />
              <div className={kit.grow}>
                <PlayerName username={g.from.username}>{g.from.name}</PlayerName> invited you to <strong>{g.name}</strong>
                <div className={kit.below}>
                  <button type="button" className={kit.link} aria-label={`Join ${g.name}`} disabled={busy} onClick={() => answer("/api/groups/invites/accept", g.id)}>
                    Join
                  </button>
                  <button type="button" className={kit.link} aria-label={`Decline ${g.name}`} disabled={busy} onClick={() => answer("/api/groups/invites/decline", g.id)}>
                    Decline
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
