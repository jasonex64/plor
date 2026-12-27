"use client";

// The player's friends on the Friends tab (human, 2026-10-25: "friends list should be in the friends tab";
// docs/milestones/M14-14a-3b-settings.md), moved from the Me tab's account section (M12 12a): each with an avatar slot
// (L37) and Remove (M07 D4), which asks first, since a new friend request is the only way back
// (docs/milestones/M12-12f-review-fixes.md, F3; M17 17c, G3). Above them, while there are any, the friend requests waiting for the player's answer and the ones
// they sent, and on each friend a Block (docs/milestones/M17-profiles-and-friend-requests.md, 17a, D7). At the top, Find
// a player: a username opens that player's profile, which is the search (17b, E1 and E6); each friend's row opens theirs.
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import type { Friend, ListedFriend } from "@/friends/friends";
import { api, lastRead } from "@/lib/api-client";
import { Fold } from "./fold";
import kit from "./kit.module.css";
import { errorText } from "./messages";
import { useOpen } from "./open";
import { PlayerAvatar, PlayerCover, PlayerLink, PlayerName } from "./player-link";
import { ReactMenu } from "./reactions";
import { SearchRow } from "./search-row";
import { Line, Skeleton } from "./skeleton";

type Who = { username: string } | { userId: string };
const byName = (p: Friend): Who => ({ username: p.username });

type Lists = { friends: ListedFriend[]; requests: Friend[]; sent: Friend[] };

// What a block does, said before it happens, as it ends a friendship and is undone only from Settings (answers 12, 13,
// 20 and 21).
export const blockQuestion = (name: string) =>
  `Block ${name}? You won't be friends, and you won't see each other's comments or reactions. They won't be told. You can unblock them in Settings.`;

// onRequestsChanged: a change was made here, so the Friends tab's count and the live board are read again
// (src/app/home.tsx).
export function FriendsList({ onRequestsChanged }: { onRequestsChanged: () => void }) {
  const [lists, setLists] = useState<Lists | null>(() => lastRead<Lists>("/api/friends"));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [find, setFind] = useState("");
  const [finding, setFinding] = useOpen();
  const router = useRouter();

  // Usernames have no capitals or spaces, so what's typed is read without them; the profile's page says when nobody
  // has the name.
  function open(event: FormEvent) {
    event.preventDefault();
    const name = find.trim().toLowerCase();
    if (name) router.push(`/u/${encodeURIComponent(name)}`);
  }

  function load() {
    api<Lists>("/api/friends", { method: "GET" }).then(
      (r) => setLists({ friends: r.friends, requests: r.requests, sent: r.sent }),
      (err) => setError(errorText(err)),
    );
  }
  useEffect(load, []);

  // One change to a player, named by `who`, then the lists again. A refusal is shown, and the lists are still read
  // again: it usually means they changed elsewhere (a request its sender cancelled). Removing a friend names the ID, not
  // the username, which can change hands while the page is open (M19 19e).
  async function change(path: string, who: Who | { userId: string; favourite: boolean }, question?: string) {
    if (question && !window.confirm(question)) return;
    setBusy(true);
    setError(null);
    try {
      await api(path, { method: "POST", body: who });
    } catch (err) {
      setError(errorText(err));
    } finally {
      load();
      onRequestsChanged();
      setBusy(false);
    }
  }

  const friends = lists?.friends;
  const action = (label: string, path: string, who: Who, question?: string) => (
    <button type="button" className={kit.link} disabled={busy} onClick={() => void change(path, who, question)}>
      {label}
    </button>
  );
  return (
    <>
      {/* Each list is a heading that opens on a tap (M25 25c, answers 8 and 14), so what a change answered is said
          here, above them, where a closed card can't hide it. */}
      {error && <p role="alert">{error}</p>}
      <section aria-label="Find a player">
        <SearchRow label="Find a player" open={finding} onOpen={setFinding} empty={find === ""}>
          <form role="search" onSubmit={open}>
            <input
              value={find}
              onChange={(e) => setFind(e.target.value)}
              aria-label="Their exact username"
              placeholder="Their exact username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="search"
            />
            <button type="submit">Find</button>
          </form>
        </SearchRow>
      </section>
      {/* Not there with no request; open by itself while one waits for the player's answer. */}
      {lists && lists.requests.length + lists.sent.length > 0 && (
        <Fold
          label="Friend requests"
          title="Friend requests"
          byItself={lists.requests.length > 0}
          chip={
            lists.requests.length > 0 && (
              <span className={kit.chip}>
                {lists.requests.length}
                <span className="sr-only"> waiting for your answer</span>
              </span>
            )
          }
        >
          {lists.requests.length > 0 && (
            <ul className={kit.rows} aria-label="Requests to you">
              {lists.requests.map((p) => (
                <li key={p.username} className={kit.row}>
                  <PlayerAvatar name={p.name} username={p.username} />
                  <div className={kit.grow}>
                    <PlayerName username={p.username}>{p.name}</PlayerName>
                    {/* Blocking a sender is on their profile, a tap on the name away (docs/milestones/M29-declutter.md). */}
                    <div className={kit.below}>
                      {action("Accept", "/api/friends/requests/accept", byName(p))}
                      {action("Decline", "/api/friends/requests/decline", byName(p))}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {lists.sent.length > 0 && (
            <>
              <h3>Sent, waiting for an answer</h3>
              <ul className={kit.rows} aria-label="Requests you sent">
                {lists.sent.map((p) => (
                  <li key={p.username} className={kit.row}>
                    <PlayerAvatar name={p.name} username={p.username} />
                    <span className={kit.grow}>
                      <PlayerName username={p.username}>{p.name}</PlayerName>
                    </span>
                    {action("Cancel", "/api/friends/requests/cancel", byName(p))}
                  </li>
                ))}
              </ul>
            </>
          )}
        </Fold>
      )}
      {/* Mockup 3's "Your friends": a card, its count as a chip, a row for each friend with Remove as a minor button. */}
      <Fold
        label="Your friends"
        title="Your friends"
        chip={
          friends && (
            <span className={kit.chip}>
              {friends.length}
              <span className="sr-only"> {friends.length === 1 ? "friend" : "friends"}</span>
            </span>
          )
        }
      >
        {friends && friends.length === 0 && <p>No friends yet. Find a player by their username, above.</p>}
        {friends && friends.length > 0 && (
          <ul className={kit.rows}>
            {friends.map((f) => (
              <li key={f.username} className={`${kit.row} ${kit.opens}`}>
                <PlayerLink name={f.name} username={f.username} />
                <PlayerCover username={f.username} />
                {/* The player's own star on a friend, whom it puts first here and on Friends today; the friend isn't
                    told (M24 24c, answers 16 and 19). Filled or outlined, not only coloured (WCAG 1.4.1). */}
                <button
                  type="button"
                  className={kit.star}
                  aria-label={`Favourite ${f.name}`}
                  title="Favourite"
                  aria-pressed={f.favourite}
                  disabled={busy}
                  onClick={() => void change("/api/friends/favourite", { userId: f.userId, favourite: !f.favourite })}
                >
                  {f.favourite ? "★" : "☆"}
                </button>
                {/* Remove and Block are behind the row's ⋯, so a phone's row keeps the name whole (M20 answer 79). */}
                <ReactMenu
                  label={`Actions for ${f.name}`}
                  actions={[
                    {
                      name: "Remove",
                      run: () =>
                        !busy && void change("/api/friends/remove", { userId: f.userId }, `Remove ${f.name} as a friend? To be friends again, one of you sends a friend request.`),
                    },
                    { name: "Block", run: () => !busy && void change("/api/friends/block", byName(f), blockQuestion(f.name)) },
                  ]}
                />
              </li>
            ))}
          </ul>
        )}
        {!friends && !error && (
          <Skeleton label="Loading your friends">
            <Line />
          </Skeleton>
        )}
      </Fold>
    </>
  );
}
