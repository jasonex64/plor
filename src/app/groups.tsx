"use client";

// Groups (docs/milestones/M10-groups.md, 10b; G1, G6, G7): the Groups tab, a group's page and its
// invite link. Every step goes through the API; errors are shown and never retried silently (DECISIONS.md: Error
// handling). The look is M14's.
import { ButtonLink } from "./button-link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type FormEvent, type RefObject } from "react";
import type { Friend } from "@/friends/friends";
import { api } from "@/lib/api-client";
import { latestOnly } from "@/lib/latest";
import { PAYLOAD_VERSION, changesThread, useBoardChannel } from "./board-channel";
import { LiveStatus } from "./live-status";
import { PlayerAvatar, PlayerName } from "./player-link";
import { Box } from "./box";
import { Comments } from "./comments";
import { Dropdown } from "./dropdown";
import { Fold } from "./fold";
import { GroupInvites, InvitePlayers } from "./group-invites";
import styles from "./groups.module.css";
import kit from "./kit.module.css";
import { Leaderboard } from "./leaderboard";
import { errorText } from "./messages";
import { ReactMenu } from "./reactions";
import { CopyField, shareLink, type Shared } from "./share";
import { Line, Skeleton } from "./skeleton";
import { FORWARD } from "./slide";

type GroupSummary = { id: string; name: string };
// A group in the player's own list: starred is their one default, which the Groups tab opens (M24, answers 9 and 11);
// members is how many are in it.
type ListedGroup = GroupSummary & { starred: boolean; members: number };
type GroupList = { groups: ListedGroup[]; defaultId: string | null };
// The drop-down's last line (M24, answer 14); no group has this ID.
const NEW_GROUP = "new";
// How many members' avatars the group's card draws (docs/milestones/M42-menus-and-group-page.md, Numbers).
const FACES = 5;
type Member = { userId: string; username: string; name: string; creator: boolean };
type Group = GroupSummary & { inviteCode: string; creator: boolean; startedOn: string; members: Member[] };

const members = (n: number) => (n === 1 ? "1 member" : `${n} members`);

// Beside a name in the list of groups: its first letter, or a "+".
const Tile = ({ letter }: { letter: string }) => (
  <span aria-hidden="true" className={styles.tile}>
    {letter}
  </span>
);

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

// The name box and Create group: all the Groups tab shows a player in no group, and what "New group" opens in a box on a
// group's page (M42; field: where that box's focus starts). A new group opens on its own page.
function CreateGroup({ field }: { field?: RefObject<HTMLInputElement | null> }) {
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
          <input ref={field} value={name} onChange={(e) => setName(e.target.value)} />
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

// What opens over a group's page (M42; the human, 2026-12-25, picked "A. Name is the drop-down"): a new group, this group's
// name, inviting to it.
type Open = "new" | "rename" | "invite";

function NewGroupBox({ onClose }: { onClose: () => void }) {
  const field = useRef<HTMLInputElement>(null);
  return (
    <Box title="New group" onClose={onClose} first={field}>
      <CreateGroup field={field} />
    </Box>
  );
}

// The creator's: the group's new name, which the page takes once it is saved.
function RenameBox({ id, name, onRenamed, onClose }: { id: string; name: string; onRenamed: (name: string) => void; onClose: () => void }) {
  const field = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState(name);
  const { busy, error, run } = useAction();
  const rename = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const box = event.currentTarget.closest("dialog")!;
    void run(async () => {
      const r = await api<{ name: string }>("/api/groups/rename", { method: "POST", body: { id, name: draft } });
      onRenamed(r.name);
      box.close();
    });
  };
  return (
    <Box title="Rename group" onClose={onClose} first={field}>
      <form onSubmit={rename} className={kit.chips}>
        <label className={kit.grow}>
          Group name
          <input ref={field} value={draft} onChange={(e) => setDraft(e.target.value)} />
        </label>
        <button type="submit" className={kit.primary} disabled={busy}>
          Rename
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
    </Box>
  );
}

function InviteBox({ group, invited, onInvited, onClose }: { group: Group; invited: Friend[]; onInvited: (invited: Friend[]) => void; onClose: () => void }) {
  const link = `${window.location.origin}/g/${group.inviteCode}`;
  const [shared, setShared] = useState<Shared | null>(null);
  const { busy, error, run } = useAction();
  const share = () => {
    setShared(null);
    void run(async () => setShared(await shareLink(`Join ${group.name} on Plor`, link)));
  };
  return (
    <Box title="Invite players" onClose={onClose}>
      <InvitePlayers group={group.id} members={group.members} invited={invited} onInvited={onInvited} />
      <h3 className={styles.others}>Not on Plor yet?</h3>
      <p className={kit.chips}>
        {/* For someone with no account yet, the group's link (M37). Shared from a button
            (docs/milestones/M14-14b-3-invite-button.md, answer 9): the share sheet, or the clipboard where there's
            none; shown only when the clipboard refuses it (14b-18, answer 9). */}
        <button type="button" disabled={busy} onClick={share}>
          Share group link
        </button>
        {shared === "copied" && " Copied."}
      </p>
      {shared === "refused" && <CopyField value={link} />}
      {error && <p role="alert">{error}</p>}
    </Box>
  );
}

// A group's page (G1, G6; M42, layout A): its card, the group's weekly leaderboard (10c), its thread, live (10d; G4, G5), and
// its members. username is the signed-in player's. On the card the group's name is the drop-down of the player's groups (M24
// 24b), a ⋯ holds what the player may do with the group, and Invite is the page's main button; listed is that list when the
// Groups tab has already loaded it.
export function GroupPage({ id, username, name, timeUps, listed }: { id: string; username: string; name: string; timeUps: number; listed?: ListedGroup[] }) {
  const router = useRouter();
  const [group, setGroup] = useState<Group | null>(null);
  const [groups, setGroups] = useState<ListedGroup[] | null>(listed ?? null);
  const [open, setOpen] = useState<Open | null>(null);
  const close = () => setOpen(null);
  // The player's own invites to this group that wait for an answer (M37).
  const [invited, setInvited] = useState<Friend[]>([]);
  // What the ⋯ last did, where the page wouldn't show it.
  const [said, setSaid] = useState<string | null>(null);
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
    setSaid(null);
    void run(action);
  };
  const renamed = (to: string) => {
    setGroup((g) => g && { ...g, name: to });
    setGroups((all) => all && all.map((g) => (g.id === id ? { ...g, name: to } : g)));
  };
  // Choosing a group goes to its page, which stays a link of its own (M24, answer 10); the last line opens the name box.
  const switchTo = (value: string) => {
    if (value === NEW_GROUP) setOpen("new");
    else if (value !== id) router.push(`/groups/${value}`, { transitionTypes: FORWARD });
  };
  // The player's one star (M24, answers 11 and 15): starring this group takes it from any other, and doing it again clears
  // it (answer 17).
  const starred = groups?.some((g) => g.id === id && g.starred) ?? false;
  const toggleStar = () =>
    act(async () => {
      await api("/api/groups/star", { method: "POST", body: { id, starred: !starred } });
      setGroups((all) => all && all.map((g) => ({ ...g, starred: g.id === id && !starred })));
      setSaid(starred ? "This group no longer opens first." : "The Groups tab opens this group first now.");
    });
  // The link isn't shown (docs/milestones/M14-14b-3-invite-button.md), so a reset says it happened, as the friend
  // link's does.
  const resetLink = () =>
    act(async () => {
      const { inviteCode } = await api<{ inviteCode: string }>("/api/groups/invite", { method: "POST", body: { id } });
      setGroup((g) => g && { ...g, inviteCode });
      setSaid("New link made. The old one no longer works.");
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

  return (
    <>
      <section aria-label="Group" className={kit.card}>
        <LiveStatus channel={channel} />
        {group && (
          <>
            {/* The name is the drop-down (M24, answer 10), so the heading is for screen readers and the page's outline. */}
            <h2 className="sr-only">{group.name}</h2>
            <div className={styles.top}>
              <Dropdown
                title
                label="Group"
                value={id}
                onPick={switchTo}
                choices={[
                  ...(groups ?? [{ id, name: group.name, starred: false, members: 0 }]).map((g) => ({
                    value: g.id,
                    name: g.name,
                    note: members(g.id === id ? group.members.length : g.members),
                    lead: <Tile letter={[...g.name][0].toUpperCase()} />,
                    // Said, not only drawn: the group that opens first (M24, answer 18).
                    mark: g.starred && (
                      <span>
                        <span aria-hidden="true">★</span>
                        <span className="sr-only">Opens first</span>
                      </span>
                    ),
                  })),
                  { value: NEW_GROUP, name: "New group", lead: <Tile letter="+" />, apart: true },
                ]}
              />
              {/* The creator's powers are only in the creator's menu (G6). */}
              <ReactMenu
                shown
                disabled={busy}
                label="Group options"
                actions={[
                  ...(groups ? [{ name: starred ? "Don't open this first" : "Open this group first", run: toggleStar }] : []),
                  ...(group.creator
                    ? [
                        { name: "Rename group", run: () => setOpen("rename") },
                        { name: "Reset invite link", run: resetLink },
                      ]
                    : []),
                  { name: "Leave group", run: leave, danger: true },
                  ...(group.creator ? [{ name: "Delete group", run: deleteGroup, danger: true }] : []),
                ]}
              />
            </div>
            <div className={styles.about}>
              <div className={styles.faces}>
                {group.members.slice(0, FACES).map((m) => (
                  <PlayerAvatar key={m.username} name={m.name} username={m.username} me={m.username === username} />
                ))}
              </div>
              {/* How old the group is (inbox #233): the day is already Pacific text, so it's read in UTC and can't shift a day. */}
              <p>
                <span>{members(group.members.length)}</span>{" "}
                <span className={styles.since}>
                  Since {new Date(`${group.startedOn}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}
                </span>
              </p>
              <button type="button" className={kit.primary} disabled={busy} onClick={() => setOpen("invite")}>
                Invite
              </button>
            </div>
            {said && <p role="status">{said}</p>}
          </>
        )}
        {!group && !error && (
          <Skeleton label="Loading the group">
            <Line />
          </Skeleton>
        )}
        {error && <p role="alert">{error}</p>}
        {!group && (
          <p>
            <ButtonLink href="/">Go to today&apos;s puzzle</ButtonLink>
          </p>
        )}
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
      {group && open === "new" && <NewGroupBox onClose={close} />}
      {group && open === "rename" && <RenameBox id={id} name={group.name} onRenamed={renamed} onClose={close} />}
      {group && open === "invite" && <InviteBox group={group} invited={invited} onInvited={setInvited} onClose={close} />}
      {group && (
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
                </span>
                {m.creator && <span className={styles.since}>Creator</span>}
                {group.creator && !m.creator && (
                  <button type="button" className={kit.link} disabled={busy} onClick={() => removeMember(m)}>
                    Remove
                  </button>
                )}
              </li>
            ))}
          </ul>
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
