"use client";

// A room's Realtime topic (docs/milestones/M33-33b-rooms.md, "How a player without an account is let in", 4): the page
// listens with the project's public key and no user token, on a private channel whose name only the room's people are
// given, and all it ever hears is "changed", after which it asks our server (src/app/live/use-room.ts). One channel per
// page, closed when the page is left; opened as the board's is (src/app/board-channel.ts).
import { RealtimeClient } from "@supabase/realtime-js";
import { useEffect, useRef, useState } from "react";
import type { LiveRoom } from "@/live/state";

// changed: something in the room changed, or the channel joined, the first time or after an interruption, when a
// "changed" may have been missed (delivery during a disconnect isn't documented: Supabase Realtime /broadcast). The
// payload is only {v: 1} and holds nothing to read, so an unknown v is met the same way: the page asks again
// (docs/milestones/M00-data-design.md §2). Returns whether the channel is down while realtime-js reconnects, for the
// page to say so (docs/milestones/M11-home-screen.md, H6: "fail loudly").
export function useRoomChannel(listen: LiveRoom["listen"] | null, changed: () => void): boolean {
  const handler = useRef(changed);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    handler.current = changed;
  });
  // The three strings, not the object: every reply carries a new object with the same address, key and topic.
  const url = listen?.url;
  const publishableKey = listen?.publishableKey;
  const topic = listen?.topic;
  useEffect(() => {
    if (!url || !publishableKey || !topic) return;
    const endpoint = new URL("realtime/v1", url);
    endpoint.protocol = endpoint.protocol.replace("http", "ws");
    const client = new RealtimeClient(endpoint.href, { params: { apikey: publishableKey } });
    let closed = false;
    client
      .channel(topic, { config: { private: true } })
      .on("broadcast", { event: "changed" }, () => handler.current())
      .subscribe((status, err) => {
        if (closed) return;
        if (status === "SUBSCRIBED") {
          setPaused(false);
          handler.current();
        } else {
          setPaused(true);
          console.error("room channel", status, err?.message);
        }
      });
    return () => {
      closed = true;
      void client.removeAllChannels();
      client.disconnect();
    };
  }, [url, publishableKey, topic]);
  return paused;
}
