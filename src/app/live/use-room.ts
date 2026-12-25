"use client";

// A room as its page holds it (docs/milestones/M33-33b-rooms.md): the one read, /api/live/here, which also says "I'm still
// here", on load, every LIVE_HERE_MS, when Realtime says "changed" or joins again, and when the tab comes back; the
// drawings, asked for only when a player's art isn't the one held; and each thing a player does, a move in the match
// among them (docs/milestones/M33-33c-match.md), whose reply is the room again. A reply that arrives out of order never overwrites a newer one (src/app/live/rooms.ts, inOrder).
import { useCallback, useEffect, useRef, useState } from "react";
import { LIVE_HERE_MS } from "@/config/tunables";
import { ApiError, api } from "@/lib/api-client";
import type { Move, Settings } from "@/live/favorites/state";
import type { Move as PlantedMove, Settings as PlantedSettings } from "@/live/planted/state";
import type { Drawing, LiveDrawings, LiveMessage, LiveRoom } from "@/live/state";
import { liveErrorText } from "../messages";
import { useRoomChannel } from "./room-channel";
import { artStale, inOrder, messagesSince, newestId } from "./rooms";

// loading: the first read is out. join: this browser has no seat here (no_seat), so the page shows the join form.
// removed: the host removed this player, who can't come back. failed: the first read failed some other way.
// arrived: when the room's reply came, by performance.now(), from which a match's clock counts down (src/app/live/match-play.ts).
export type RoomState = { at: "loading" } | { at: "join" } | { at: "removed" } | { at: "failed"; error: string } | { at: "room"; room: LiveRoom; arrived: number };

// How long a chat line stays by its sender (docs/research/mocks/33a/favorites-scribble.html, bubble: 3600).
const BUBBLE_MS = 3600;

type RoomReply = { room: LiveRoom };

export function useRoom(code: string) {
  const [state, setState] = useState<RoomState>({ at: "loading" });
  const [drawings, setDrawings] = useState<LiveDrawings>({});
  // What a player's own action failed with, until their next one; and the read's own failure, until a read works.
  const [error, setError] = useState<string | null>(null);
  const [readError, setReadError] = useState<string | null>(null);
  // The newest line from each player who spoke in the last BUBBLE_MS, and the lines not yet seen in the drawer.
  const [bubbles, setBubbles] = useState<LiveMessage[]>([]);
  const [unread, setUnread] = useState(0);
  const [chatOpen, setChatOpen] = useState(false);

  const order = useRef(inOrder());
  const held = useRef<LiveDrawings>({});
  const fetching = useRef(false);
  const newest = useRef<number | null>(null);
  const chatSeen = useRef(false);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());

  const keepDrawings = useCallback((next: LiveDrawings) => {
    held.current = next;
    setDrawings(next);
  }, []);

  const loadDrawings = useCallback(async () => {
    if (fetching.current) return;
    fetching.current = true;
    try {
      const reply = await api<{ drawings: LiveDrawings }>("/api/live/drawings", { method: "POST", body: { code } });
      keepDrawings(reply.drawings);
    } catch (err) {
      setReadError(liveErrorText(err));
    } finally {
      fetching.current = false;
    }
  }, [code, keepDrawings]);

  const show = useCallback(
    (room: LiveRoom) => {
      setState({ at: "room", room, arrived: performance.now() });
      const fresh = messagesSince(room.chat, newest.current).filter((m) => m.playerId !== room.me);
      newest.current = newestId(room.chat);
      if (fresh.length) {
        setBubbles((was) => [...was.filter((b) => !fresh.some((m) => m.playerId === b.playerId)), ...fresh.filter((m, i) => !fresh.slice(i + 1).some((later) => later.playerId === m.playerId))]);
        const timer = setTimeout(() => {
          timers.current.delete(timer);
          setBubbles((was) => was.filter((b) => !fresh.includes(b)));
        }, BUBBLE_MS);
        timers.current.add(timer);
        if (!chatSeen.current) setUnread((n) => n + fresh.length);
      }
      if (artStale(room.players, held.current)) void loadDrawings();
    },
    [loadDrawings],
  );

  // One call to a route that answers with the room. before: what the caller does with a reply that worked, ahead of the
  // room being shown, and even when a newer reply had been shown already. Resolves to whether the call worked.
  const call = useCallback(
    async (path: string, body: Record<string, unknown>, read: boolean, before?: (room: LiveRoom) => void): Promise<boolean> => {
      const n = order.current.sent();
      if (!read) setError(null);
      try {
        const { room } = await api<RoomReply>(path, { method: "POST", body: { code, ...body } });
        before?.(room);
        if (read) setReadError(null);
        if (order.current.take(n)) show(room);
        return true;
      } catch (err) {
        const gone = err instanceof ApiError && (err.code === "no_seat" || err.code === "removed") ? err.code : null;
        if (gone) {
          if (order.current.take(n)) setState({ at: gone === "removed" ? "removed" : "join" });
        } else if (read) {
          setReadError(liveErrorText(err));
          setState((was) => (was.at === "loading" ? { at: "failed", error: liveErrorText(err) } : was));
        } else setError(liveErrorText(err));
        return false;
      }
    },
    [code, show],
  );

  const here = useCallback(() => void call("/api/live/here", {}, true), [call]);
  const inRoom = state.at === "room";

  useEffect(() => {
    here();
  }, [here]);
  useEffect(() => {
    if (!inRoom) return;
    const timer = setInterval(here, LIVE_HERE_MS);
    const visible = () => {
      if (document.visibilityState === "visible") here();
    };
    document.addEventListener("visibilitychange", visible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [inRoom, here]);
  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const paused = useRoomChannel(state.at === "room" ? state.room.listen : null, here);

  const openChat = useCallback((open: boolean) => {
    chatSeen.current = open;
    setChatOpen(open);
    if (open) setUnread(0);
  }, []);

  return {
    state,
    drawings,
    error,
    readError,
    paused,
    bubbles,
    unread,
    chatOpen,
    openChat,
    // The room a join by the page's own form answered with: newer than every reply still on its way.
    joined: (room: LiveRoom) => {
      order.current.take(order.current.sent());
      show(room);
    },
    retry: here,
    // The match (docs/milestones/M33-33c-match.md): the host starts one, plays again, goes back to the lobby or sets the
    // next one's settings; a player moves in the step they see.
    start: () => call("/api/live/start", {}, false),
    toLobby: () => call("/api/live/lobby", {}, false),
    setSettings: (settings: Settings | PlantedSettings) => call("/api/live/settings", { settings }, false),
    move: (step: number, move: Move | PlantedMove) => call("/api/live/move", { step, move }, false),
    // A watcher taking a free seat.
    sit: (name: string, turnstileToken: string | undefined) => call("/api/live/join", { name, turnstileToken }, false),
    rename: (name: string) => call("/api/live/me", { name }, false),
    say: (text: string) => call("/api/live/say", { text }, false),
    remove: (player: number) => call("/api/live/remove", { player }, false),
    // The drawing is held as soon as the server has it, with the art the server gave it, so it isn't asked for again.
    draw: (drawing: Drawing) =>
      call("/api/live/me", { drawing }, false, (room) => {
        const mine = room.players.find((p) => p.id === room.me);
        if (mine) keepDrawings({ ...held.current, [mine.id]: { art: mine.art, drawing } });
      }),
    fail: setError,
  };
}

export type Room = ReturnType<typeof useRoom>;
