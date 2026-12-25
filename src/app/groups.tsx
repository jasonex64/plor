"use client";

// Groups (docs/milestones/M10-groups.md, 10b; G1, G6, G7): the Groups tab, a group's page and its
// invite link. Every step goes through the API; errors are shown and never retried silently (DECISIONS.md: Error
// handling). The look is M14's.
import { ButtonLink } from "./button-link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { Friend } from "@/friends/friends";
import { api } from "@/lib/api-client";
import { latestOnly } from "@/lib/latest";
import { PAYLOAD_VERSION, changesThread, useBoardChannel } from "./board-channel";
import { LiveStatus } from "./live-status";
import { PlayerAvatar, PlayerName } from "./player-link";
import { Comments } from "./comments";
import { Fold, Folded } from "./fold";
import { GroupInvites, InvitePlayers } from "./group-invites";
import kit from "./kit.module.css";
import { Leaderboard } from "./leaderboard";
import { errorText } from "./messages";
import { CopyField, shareLink, type Shared } from "./share";
import { Line, Skeleton } from "./skeleton";
import { FORWARD } from "./slide";

type GroupSummary = { id: string; name: string };
// A group in the player's own list: starred is their one default, which the Groups tab opens (M24, answers 9 and 11).
type ListedGroup = GroupSummary & { starred: boolean };
type GroupList = { groups: ListedGroup[]; defaultId: string | null };
// The dropdown's last line (M24, answer 14); no group has this ID.
const NEW_GROUP = "new";
type Member = { userId: string; username: string; name: string; creator: boolean };
type Group = GroupSummary & { inviteCode: string; creator: boolean; startedOn: string; members: Member[] };

// Runs one action at a time with its error shown, as the Friends section does.
function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, setError, run };
}

// The name box and Create group: all the Groups tab shows a player in no group, and what "New group…" opens on a
// group's page (M24, answer 14). A new group opens on its own page.
function CreateGroup() {
  const router = useRouter();
  const [name, setName] = useState("");
  const { busy, error, run } = useAction();
  const create = (event: FormEvent) => {
    event.preventDefault();
    void run(async () => {
      const { group } = await api<{ group: GroupSummary }>("/api/groups/create", { method: "POST", body: { name } });
      router.push(`/groups/${group.id}`, { transitionTypes: FORWARD });
    });
  };
  return (
    <>
      <form onSubmit={create} className={kit.chips}>
        <label className={kit.grow}>
          New group&apos;s name
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <button type="submit" className={kit.primary} disabled={busy}>
          Create group
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
    </>
  );
}

// The Groups tab (G7; M24 24b, answer 9): the page of the group the player starred, or with no star the first they
// joined; in no group, Create. Above either, the invites waiting for the player's answer (M37); onInvitesAnswered: one was
// answered here, so the tab's count is read again (src/app/home.tsx). username, name and timeUps are the signed-in
// player's, as GroupPage takes them.
export function Groups({ onInvitesAnswered, ...player }: { username: string; name: string; timeUps: number; onInvitesAnswered: () => void }) {
  const [list, setList] = useState<GroupList | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<GroupList>("/api/groups", { method: "GET" }).then(setList, (err) => setError(errorText(err)));
  }, []);

  const invites = <GroupInvites onAnswered={onInvitesAnswered} />;
  if (list?.defaultId)
    return (
      <>
        {invites}
        <GroupPage key={list.defaultId} id={list.defaultId} listed={list.groups} {...player} />
      </>
    );
  return (
    <>
      {invites}
      <section aria-label="Groups" className={kit.card}>
        <h2>Groups</h2>
        {list && (
          <>
            <p>No groups yet. Make one and invite your friends.</p>
            <CreateGroup />
          </>
        )}
        {!list && !error && (
          <Skeleton label="Loading your groups">
            <Line />
          </Skeleton>
        )}
        {error && <p role="alert">{error}</p>}
      </section>
    </>
  );
}

// A group's page: members, the invite link every member can share, the creator's powers (G1, G6), the group's weekly
// leaderboard (10c) and its thread, live (10d; G4, G5). username is the signed-in player's. The group's name is a
// dropdown of the player's groups, with this group's star beside it (M24 24b); listed is that list when the Groups tab
// has already loaded it.
export function GroupPage({ id, username, name, timeUps, listed }: { id: string; username: string; name: string; timeUps: number; listed?: ListedGroup[] }) {
  const router = useRouter();
  const [group, setGroup] = useState<Group | null>(null);
  const [groups, setGroups] = useState<ListedGroup[] | null>(listed ?? null);
  // "New group…" is chosen in the dropdown: the name box shows under it.
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState("");
  // The player's own invites to this group that wait for an answer (M37).
  const [invited, setInvited] = useState<Friend[]>([]);
  const [shared, setShared] = useState<Shared | null>(null);
  const { busy, error, setError, run } = useAction();
  // Counts nudges that this group's thread changed; the page has no game, so the thread opens once loaded after the
  // player's run is over.
  const [threadNudge, setThreadNudge] = useState(0);
  const nudgeThread = useCallback(() => setThreadNudge((n) => n + 1), []);
  const channel = useBoardChannel({
    joined: nudgeThread,
    changed: (message) => {
      if (message.v !== PAYLOAD_VERSION) console.error("board message with unknown version", message.v);
      if (changesThread(message, { group: id })) nudgeThread();
    },
  });

  // A reload after a removal can overlap the first load: only the newest answer is shown (M11 H6).
  const [latest] = useState(latestOnly);
  // The time to the reset, from the last load, and a count of resets: the thread and the board start again at midnight
  // Pacific, from the server's new day (M11 H6).
  // An object, so a repeated answer (0 right at midnight) still starts the timer again (14b-2c-1, item 5).
  const [reset, setReset] = useState<{ ms: number } | null>(null);
  const [day, setDay] = useState(0);
  function load() {
    latest(
      api<{ group: Group; invited: Friend[]; msToReset: number }>(`/api/groups/detail?id=${encodeURIComponent(id)}`, { method: "GET" }),
      (r) => {
        setGroup(r.group);
        setDraft(r.group.name);
        setInvited(r.invited);
        setReset({ ms: r.msToReset });
      },
      (err) => setError(errorText(err)),
    );
  }
  useEffect(load, [id, setError, latest, day]);
  useEffect(() => {
    if (listed) return;
    api<GroupList>("/api/groups", { method: "GET" }).then(
      (r) => setGroups(r.groups),
      (err) => setError(errorText(err)),
    );
  }, [listed, setError]);
  useEffect(() => {
    if (reset === null) return;
    const timer = setTimeout(() => setDay((d) => d + 1), reset.ms);
    return () => clearTimeout(timer);
  }, [reset]);

  const act = (action: () => Promise<void>) => {
    setShared(null);
    setLinkReset(false);
    void run(action);
  };
  const rename = (event: FormEvent) => {
    event.preventDefault();
    act(async () => {
      const r = await api<{ name: string }>("/api/groups/rename", { method: "POST", body: { id, name: draft } });
      setGroup((g) => g && { ...g, name: r.name });
      setGroups((all) => all && all.map((g) => (g.id === id ? { ...g, name: r.name } : g)));
    });
  };
  // Choosing a group goes to its page, which stays a link of its own (answer 10); the last line opens the name box.
  const switchTo = (value: string) => {
    setCreating(value === NEW_GROUP);
    if (value !== NEW_GROUP && value !== id) router.push(`/groups/${value}`, { transitionTypes: FORWARD });
  };
  // The player's one star (answers 11 and 15): starring this group takes it from any other, and tapping a filled star
  // clears it (answer 17).
  const starred = groups?.some((g) => g.id === id && g.starred) ?? false;
  const toggleStar = () =>
    act(async () => {
      await api("/api/groups/star", { method: "POST", body: { id, starred: !starred } });
      setGroups((all) => all && all.map((g) => ({ ...g, starred: g.id === id && !starred })));
    });
  const starLabel = starred ? "Opens first" : "Open this group first";
  // The link isn't shown (docs/milestones/M14-14b-3-invite-button.md), so a reset says it happened, as the friend
  // link's does.
  const [linkReset, setLinkReset] = useState(false);
  const resetLink = () =>
    act(async () => {
      const { inviteCode } = await api<{ inviteCode: string }>("/api/groups/invite", { method: "POST", body: { id } });
      setGroup((g) => g && { ...g, inviteCode });
      setLinkReset(true);
    });
  // Leaving or removing deletes that member's comments in the group (G6), so both ask first, like Delete
  // (docs/milestones/M12-12f-review-fixes.md, F3).
  const removeMember = (member: Member) => {
    if (!window.confirm(`Remove ${member.name} from ${group?.name}? Their comments in it are deleted.`)) return;
    act(async () => {
      await api("/api/groups/remove", { method: "POST", body: { id, userId: member.userId } });
      load();
    });
  };
  const leave = () => {
    if (!window.confirm(`Leave ${group?.name}? Your comments in it are deleted.`)) return;
    act(async () => {
      await api("/api/groups/leave", { method: "POST", body: { id } });
      router.push("/");
    });
  };
  const deleteGroup = () => {
    if (!window.confirm(`Delete ${group?.name} for everyone in it?`)) return;
    act(async () => {
      await api("/api/groups/delete", { method: "POST", body: { id } });
      router.push("/");
    });
  };

  const link = group ? `${window.location.origin}/g/${group.inviteCode}` : null;
  const goToday = (
    <p>
      <ButtonLink href="/">Go to today&apos;s puzzle</ButtonLink>
    </p>
  );
  return (
    <>
      {/* By analogy with mockup 3's Friends: a card, the members as rows, Share the main button and the rest flat, those that can't be undone in the danger colour. */}
      <section aria-label="Group" className={kit.card}>
        <LiveStatus channel={channel} />
        {group && link && (
          <>
            {/* The name is the dropdown (answer 10), so the heading is for screen readers and the page's outline. */}
            <h2 className="sr-only">{group.name}</h2>
            <div className={kit.chips}>
              <label className={`${kit.select} ${kit.grow}`}>
                <span className="sr-only">Group</span>
                <select value={creating ? NEW_GROUP : id} onChange={(e) => switchTo(e.target.value)}>
                  {(groups ?? [{ id, name: group.name, starred: false }]).map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.starred ? `${g.name} ★` : g.name}
                    </option>
                  ))}
                  <option value={NEW_GROUP}>New group…</option>
                </select>
              </label>
              {/* Filled or outlined, not only coloured (WCAG 1.4.1); the words are answer 18's. */}
              <button type="button" aria-label={starLabel} title={starLabel} disabled={busy || !groups} onClick={toggleStar}>
                {starred ? "★" : "☆"}
              </button>
            </div>
            {creating && <CreateGroup />}
            {/* Behind "Group details" until tapped (M25 25d, answer 10). How old the group is (inbox #233; the human
                2026-11-16: "Started Nov 2"): the day is already Pacific text, so it's read in UTC and can't shift a
                day. */}
            <Folded title="Group details" inCard>
              <p>
                Started {new Date(`${group.startedOn}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}
              </p>
              {group.creator && (
                <form onSubmit={rename} className={kit.chips}>
                  <label className={kit.grow}>
                    Group name
                    <input value={draft} onChange={(e) => setDraft(e.target.value)} />
                  </label>
                  <button type="submit" disabled={busy}>
                    Rename
                  </button>
                </form>
              )}
            </Folded>
          </>
        )}
        {!group && !error && (
          <Skeleton label="Loading the group">
            <Line />
          </Skeleton>
        )}
        {error && <p role="alert">{error}</p>}
        {!group && goToday}
      </section>
      {/* Shown once the page proves membership, and reloaded when the members change (a removal). */}
      {group && (
        <Leaderboard
          key={`${day} ${group.members.map((m) => m.username).join(" ")}`}
          title="Group leaderboard"
          path={`/api/groups/leaderboard?id=${encodeURIComponent(id)}`}
          todayPath={`/api/leaderboard/today?group=${encodeURIComponent(id)}`}
        />
      )}
      {/* Loaded again when the clock bar's time runs out: the box opens once the run is over (the frame's timeUps). */}
      {group && <Comments key={`${day}-${timeUps}`} username={username} name={name} runOver={false} nudge={threadNudge} group={id} />}
      {group && link && (
        <Fold label="Invite players" title="Invite players">
          <InvitePlayers group={id} members={group.members} invited={invited} onInvited={setInvited} />
          <h3>Not on Plor yet?</h3>
          <p className={kit.chips}>
            {/* For someone with no account yet, the group's link (M37). Shared from a button
                (docs/milestones/M14-14b-3-invite-button.md, answer 9): the share sheet, or the clipboard where there's
                none; shown only when the clipboard refuses it (14b-18, answer 9). */}
            <button
              type="button"
              className={kit.link}
              disabled={busy}
              onClick={() =>
                act(async () => {
                  setShared(await shareLink(`Join ${group.name} on Plor`, link));
                })
              }
            >
              Share group link
            </button>
            {group.creator && (
              <button type="button" className={`${kit.link} ${kit.danger}`} disabled={busy} onClick={resetLink}>
                Reset link
              </button>
            )}
            {shared === "copied" && " Copied."}
            {linkReset && " New link made. The old one no longer works."}
          </p>
          {shared === "refused" && <CopyField value={link} />}
        </Fold>
      )}
      {group && link && (
        <Fold
          label="Members"
          title="Members"
          chip={
            <span className={kit.chip}>
              {group.members.length}
              <span className="sr-only"> {group.members.length === 1 ? "member" : "members"}</span>
            </span>
          }
        >
          <ul className={kit.rows}>
            {group.members.map((m) => (
              <li key={m.username} className={kit.row}>
                <PlayerAvatar name={m.name} username={m.username} me={m.username === username} />
                <span className={kit.grow}>
                  <PlayerName username={m.username} me={m.username === username}>
                    {m.name}
                  </PlayerName>
                  {m.creator && " (creator)"}
                </span>
                {group.creator && !m.creator && (
                  <button type="button" className={kit.link} disabled={busy} onClick={() => removeMember(m)}>
                    Remove
                  </button>
                )}
              </li>
            ))}
          </ul>
          <p className={kit.chips}>
            <button type="button" className={kit.link} disabled={busy} onClick={leave}>
              Leave group
            </button>
            {group.creator && (
              <button type="button" className={`${kit.link} ${kit.danger}`} disabled={busy} onClick={deleteGroup}>
                Delete group
              </button>
            )}
          </p>
          {goToday}
        </Fold>
      )}
    </>
  );
}

// What a group's invite link opens, once signed in with a username (G7).
export function JoinGroup({ code }: { code: string }) {
  const router = useRouter();
  const [name, setName] = useState<string | null>(null);
  const { busy, error, setError, run } = useAction();

  useEffect(() => {
    api<{ group: { name: string } }>(`/api/groups/preview?code=${encodeURIComponent(code)}`, { method: "GET" }).then(
      (r) => setName(r.group.name),
      (err) => setError(errorText(err)),
    );
  }, [code, setError]);

  const join = () =>
    void run(async () => {
      const { group } = await api<{ group: GroupSummary }>("/api/groups/join", { method: "POST", body: { code } });
      router.push(`/groups/${group.id}`, { transitionTypes: FORWARD });
    });

  return (
    <section aria-label="Join group" className={kit.card}>
      {name && (
        <>
          <h2>Join {name}?</h2>
          <button type="button" className={kit.primary} disabled={busy} onClick={join}>
            Join group
          </button>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <p>
        <ButtonLink href="/">Go to today&apos;s puzzle</ButtonLink>
      </p>
    </section>
  );
}
