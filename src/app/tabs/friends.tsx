"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Fragment, useEffect, useState } from "react";
import { api } from "@/lib/api-client";
import { Board } from "../board";
import { FriendsList } from "../friends-list";
import { usePlayer } from "../home";
import { Leaderboard } from "../leaderboard";
import { errorText } from "../messages";

export function FriendsTab() {
  const { requestsChanged } = usePlayer();
  return <Friends onRequestsChanged={requestsChanged} />;
}

// Friends (M14 14a-1): the live board and the friends leaderboard, moved from the home page, then the friends list
// (human, 2026-10-25: "friends list should be in the friends tab"; "Below the boards (Recommended)";
// docs/milestones/M14-14a-3b-settings.md). With no game on the page,
// the time to the reset comes from the run's state, and the boards start again at midnight Pacific (M11 H6).
function Friends({ onRequestsChanged }: { onRequestsChanged: () => void }) {
  const [day, setDay] = useState(0);
  // Held in an object, so each answer starts the timer again even when it repeats the last (0 right at midnight), and
  // the next reset still fires (14b-2c-1, item 5).
  const [reset, setReset] = useState<{ ms: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Counts the changes made in the friends list (a request answered, a friend removed or blocked): the board starts
  // again at each, so a blocked player leaves it at once (docs/milestones/M17-profiles-and-friend-requests.md, 17a, D5).
  const [changes, setChanges] = useState(0);
  // Today's place strip opens the leaderboard on a game: /friends?board=<game> (M20 20n-6b, answer 92).
  const opensOn = useSearchParams().get("board");
  const router = useRouter();
  useEffect(() => {
    api<{ run: { msToReset: number } } | { run: null; msToReset: number }>("/api/run", { method: "GET" }).then(
      (r) => setReset({ ms: r.run ? r.run.msToReset : r.msToReset }),
      (err) => setError(errorText(err)),
    );
  }, [day]);
  useEffect(() => {
    if (reset === null) return;
    const timer = setTimeout(() => setDay((d) => d + 1), reset.ms);
    return () => clearTimeout(timer);
  }, [reset]);

  return (
    <Fragment key={day}>
      {error && <p role="alert">{error}</p>}
      <Board key={changes} betterWithFriends />
      <Leaderboard title="Friends leaderboard" path="/api/leaderboard" todayPath="/api/leaderboard/today" opensOn={opensOn} onPick={() => router.replace("/friends", { scroll: false })} />
      <FriendsList
        onRequestsChanged={() => {
          setChanges((n) => n + 1);
          onRequestsChanged();
        }}
      />
    </Fragment>
  );
}
