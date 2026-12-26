"use client";

import { useCallback, useEffect, useState } from "react";
import type { ClockState } from "@/game/clock-state";
import { api, lastRead } from "@/lib/api-client";
import { PAYLOAD_VERSION, changesThread, useBoardChannel } from "./board-channel";
import { Feed } from "./feed";
import { LiveStatus } from "./live-status";
import { errorText } from "./messages";
import { SideColumn } from "./side-column";

type RunResponse = { run: Pick<ClockState, "status" | "msToReset"> } | { run: null; msToReset: number };
const opened = (r: RunResponse) => (r.run ? { over: r.run.status === "over", msToReset: r.run.msToReset } : { over: false, msToReset: r.msToReset });

// The friends feed in the right column of every player page but Today and the game screen, which have their own
// (docs/milestones/M14-14b-2b-1-shell.md, criterion 2; human, 2026-10-26: "The friends feed everywhere (Recommended)").
// As on Today: read again from the top when today's run is over, nudged by the board's channel (M08 8d), and started again
// at midnight Pacific (M11 H6), from the run's state.
export function FriendsFeed({ username, name, timeUps }: { username: string; name: string; timeUps: number }) {
  const [day, setDay] = useState(0);
  const [run, setRun] = useState(() => {
    const r = lastRead<RunResponse>("/api/run");
    return r && opened(r);
  });
  const [error, setError] = useState<string | null>(null);
  // Read again on the new day and when the clock bar's time runs out (the frame's timeUps), so the feed opens once the run
  // is over, whichever page the player is on.
  useEffect(() => {
    api<RunResponse>("/api/run", { method: "GET" }).then(
      (r) => {
        setRun(opened(r));
        setError(null);
      },
      (err) => setError(errorText(err)),
    );
  }, [day, timeUps]);
  useEffect(() => {
    if (!run) return;
    const timer = setTimeout(() => setDay((d) => d + 1), run.msToReset);
    return () => clearTimeout(timer);
  }, [run]);
  const [nudge, setNudge] = useState(0);
  const nudgeFeed = useCallback(() => setNudge((n) => n + 1), []);
  const channel = useBoardChannel({
    joined: nudgeFeed,
    changed: (message) => {
      if (message.v !== PAYLOAD_VERSION) console.error("board message with unknown version", message.v);
      if (changesThread(message, "feed")) nudgeFeed();
    },
  });

  return (
    <SideColumn label="Friends feed">
      <LiveStatus channel={channel} />
      {error && <p role="alert">{error}</p>}
      {run && <Feed key={`feed-${day}`} username={username} name={name} runOver={run.over} nudge={nudge} />}
    </SideColumn>
  );
}
