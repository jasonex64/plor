"use client";

// A room's page, /live/<code> (docs/milestones/M33-33b-rooms.md, "What a player can do"; the look is the mock's "room"
// screen, docs/research/mocks/33a/favorites-scribble.html): the code and its link, eight seats with their portraits, who
// is watching, the player's own name and picture, chat, and for the host the next match's settings, Start and removing a
// player. While a match is on, its screens take the lobby's place (docs/milestones/M33-33c-match.md, 33c-2;
// src/app/live/match.tsx); the header, the chat and Leave stay, and the host can end the match early.
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LIVE_MIN_PLAYERS, LIVE_NAME_MAX_LENGTH, LIVE_SEATS } from "@/config/tunables";
import { api } from "@/lib/api-client";
import type { LiveMessage, LivePlayer, LiveRoom } from "@/live/state";
import { liveErrorText } from "../messages";
import { Chat } from "./chat";
import { Decor, Icon, Outline, Paper, Portrait } from "./crayon";
import { PENCIL, SHEET } from "./crayon-lines";
import { Entry, useVisitor } from "./entry";
import { InviteFriends } from "./invite";
import { Front, WayOut, Wordmark } from "./landing";
import { Match, atTable } from "./match";
import { useMedia } from "./match-parts";
import { Pad } from "./pad";
import { PlantedGate } from "./planted/landing";
import { PlantedRoom } from "./planted/room";
import { Btn, Field, Modal } from "./parts";
import { cleanName, keepName, seatFree, seated, watching } from "./rooms";
import { HostSettings } from "./settings";
import { useRoom, type Room } from "./use-room";
import styles from "./live.module.css";

// planted: the address says this is a Planted room (src/app/live/planted/[code]/page.tsx), so a browser with no seat in it
// gets the join form in Planted's look. Once in, the room says which game it is.
export function RoomScreen({ code, siteKey, planted = false }: { code: string; siteKey: string; planted?: boolean }) {
  const router = useRouter();
  const room = useRoom(code);
  const { state } = room;
  // Another room's code typed here goes to that room's page; this room's is shown where it stands.
  const onJoined = (joined: LiveRoom) => (joined.code === code ? room.joined(joined) : router.replace(`/live/${joined.code}`));
  // A room is for one game, and the page is that game's (docs/milestones/M36-36b-match.md, "One room, one game").
  if (state.at === "room") {
    if (state.room.game === "planted") return <PlantedRoom room={room} live={state.room} arrived={state.arrived} siteKey={siteKey} />;
    // The crayon sheet (src/app/live/crayon.tsx) is each crayon page's own: Planted's mat isn't drawn inside it.
    return (
      <Paper>
        <RoomView room={room} live={state.room} arrived={state.arrived} siteKey={siteKey} />
      </Paper>
    );
  }
  if (planted) {
    return <PlantedGate siteKey={siteKey} code={code} state={state.at === "failed" ? { error: state.error } : state.at} onJoined={onJoined} onRetry={room.retry} />;
  }
  return (
    <Paper>
      <main className={styles.game}>
        <Decor />
        <header className={styles.ghead}>
          {state.at === "join" ? <span className={styles.spring} /> : <Wordmark />}
          <WayOut />
        </header>
        {state.at === "join" ? (
          <Front>
            <Entry siteKey={siteKey} code={code} onJoined={onJoined} />
          </Front>
        ) : (
        <section className={styles.screen}>
          {state.at === "removed" && (
            <div className={`${styles.col} ${styles.gone}`}>
              <p className={styles.title}>The host removed you.</p>
            </div>
          )}
          {state.at === "failed" && (
            <div className={`${styles.col} ${styles.gone}`}>
              <p role="alert">{state.error}</p>
              <Btn onClick={room.retry}>Try again</Btn>
            </div>
          )}
        </section>
        )}
      </main>
    </Paper>
  );
}

// The code as four tiles, and its link to copy (docs/research/mocks/33a/favorites-scribble.html, .codeblock).
// inviting: the player is signed in, so may ask their friends in too (docs/milestones/M33-33f-friends-in-live.md).
function CodeBlock({ code, inviting, onError }: { code: string; inviting: boolean; onError: (error: string) => void }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/live/${code}`);
    } catch (err) {
      onError(`The link couldn't be copied: ${String(err)}`);
      return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    // Long enough to read one word (docs/milestones/M33-33b-rooms.md, Numbers).
    timer.current = setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className={styles.codeblock}>
      <span className={styles.hint}>Friends join with this code</span>
      <div className={styles.code} role="img" aria-label={`Room code ${[...code].join(" ")}`}>
        {[...code].map((letter, i) => (
          <span key={i} className={styles.rough} aria-hidden="true">
            <Outline fill={SHEET} sw={3.6} /* docs/research/mocks/33a/favorites-scribble.html, buildCode */ />
            {letter}
          </span>
        ))}
      </div>
      <div className={styles.share}>
        <Btn small onClick={() => void copy()}>
          <span aria-live="polite">{copied ? "Copied" : "Copy link"}</span>
        </Btn>
        {inviting && <InviteFriends code={code} onError={onError} />}
      </div>
    </div>
  );
}

function Bubble({ message }: { message: LiveMessage }) {
  // For the eye: the same line is read out from the page's one live region (RoomView).
  return (
    <div className={`${styles.bub} ${styles.rough}`} aria-hidden="true">
      <Outline fill={SHEET} sw={2.6} r={12} still /* docs/research/mocks/33a/favorites-scribble.html, bubble */ />
      <span>{message.text}</span>
      <svg className={styles.tail} viewBox="0 0 14 10">
        <path d="M1 0L7 9L13 0" />
      </svg>
    </div>
  );
}

function Seat({ player, live, room, onDraw, onRemove }: { player: LivePlayer; live: Pick<LiveRoom, "me" | "hostId">; room: Room; onDraw: () => void; onRemove: (player: LivePlayer) => void }) {
  const mine = player.id === live.me;
  const portrait = <Portrait player={player.id} colour={player.colour} drawing={room.drawings[player.id]?.drawing} />;
  const bubble = room.bubbles.find((b) => b.playerId === player.id);
  return (
    <li className={`${styles.seat} ${styles.in} ${player.away ? styles.away : ""}`}>
      {mine ? (
        <button type="button" className={styles.drawbtn} aria-label="Draw your picture" onClick={onDraw}>
          {portrait}
          <span className={`${styles.pen} ${styles.rough}`}>
            <Outline shape="circle" fill={SHEET} sw={2.4} still /* docs/research/mocks/33a/favorites-scribble.html, seatFor */ />
            <Icon name="pencil" />
          </span>
        </button>
      ) : (
        portrait
      )}
      {player.id === live.hostId && (
        <span className={styles.tag}>
          <Icon name="crown" />
          <span className={styles.vh}>Host</span>
        </span>
      )}
      {live.me === live.hostId && !mine && (
        <button type="button" className={styles.remove} aria-label={`Remove ${player.name}`} onClick={() => onRemove(player)}>
          <span className={styles.rough}>
            <Outline shape="circle" fill={SHEET} stroke={PENCIL} sw={2.4} still /* the pen badge's line, docs/research/mocks/33a/favorites-scribble.html, seatFor */ />
            <Icon name="x" />
          </span>
        </button>
      )}
      <span className={styles.nm}>{player.name}</span>
      <span className={styles.un}>{player.username ? `@${player.username}` : ""}</span>
      {player.away && <span className={styles.vh}>away</span>}
      {bubble && <Bubble key={bubble.id} message={bubble} />}
    </li>
  );
}

function EmptySeat() {
  return (
    <li className={styles.seat}>
      <span className={`${styles.av} ${styles.rough}`}>
        <Outline shape="circle" stroke={PENCIL} sw={2.6} dash="3 9" /* docs/research/mocks/33a/favorites-scribble.html, emptySeat */ />
      </span>
      <span className={styles.nm} />
      <span className={styles.un} />
    </li>
  );
}

// A watcher's way to a seat that has come free: a join again, which for a signed-out person runs the bot check
// (docs/milestones/M33-33b-rooms.md, "How a player without an account is let in", 2).
function TakeSeat({ name, room, siteKey }: { name: string; room: Room; siteKey: string }) {
  const { visitor, error, token, widget } = useVisitor(siteKey);
  const [busy, setBusy] = useState(false);
  const sit = async () => {
    setBusy(true);
    try {
      await room.sit(name, await token());
    } catch (err) {
      room.fail(liveErrorText(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <Btn main disabled={!visitor || busy} onClick={() => void sit()}>
        Take a seat
      </Btn>
      {error && <p role="alert">{error}</p>}
      {widget}
    </>
  );
}

// The host's way to end a match early. Its question goes when the match ends by itself.
function EndMatch({ onEnd }: { onEnd: () => void }) {
  const [asking, setAsking] = useState(false);
  return (
    <>
      <button type="button" className={styles.iconbtn} aria-label="End the match" onClick={() => setAsking(true)}>
        <Icon name="stop" />
      </button>
      {asking && (
        <Modal label="End the match?" onClose={() => setAsking(false)}>
          <h2 className={styles.title}>End the match for everyone?</h2>
          <div className={styles.row2}>
            <Btn type="submit" autoFocus>
              Keep playing
            </Btn>
            <Btn main type="submit" onClick={onEnd}>
              End match
            </Btn>
          </div>
        </Modal>
      )}
    </>
  );
}

function RoomView({ room, live, arrived, siteKey }: { room: Room; live: LiveRoom & { game: "favorites" }; arrived: number; siteKey: string }) {
  const router = useRouter();
  const chatButton = useRef<HTMLButtonElement>(null);
  const [pad, setPad] = useState(false);
  const [removing, setRemoving] = useState<LivePlayer | null>(null);
  // The name as it is being typed, or null while the field shows the name the room has.
  const [typed, setTyped] = useState<string | null>(null);
  const me = live.players.find((p) => p.id === live.me)!;
  const seats = seated(live.players);
  const watchers = watching(live.players);
  const host = live.players.find((p) => p.id === live.hostId);
  const hosting = live.me === live.hostId;
  const enough = seats.length >= LIVE_MIN_PLAYERS;

  const saveName = async () => {
    if (typed === null) return;
    if (typed !== "" && typed !== me.name) {
      keepName(typed);
      await room.rename(typed);
    }
    setTyped(null);
  };
  const leave = async () => {
    try {
      await api("/api/live/leave", { method: "POST", body: { code: live.code } });
    } catch (err) {
      room.fail(liveErrorText(err));
      return;
    }
    router.push("/live");
  };
  const note = room.error ?? room.readError;
  const { match } = live;
  // Wide enough, at the table, the header's things sit in the player's own row
  // (docs/research/mocks/33a/favorites-scribble.html, placeBars: from 1180px; 90px more for the longer name, src/app/live/name.ts,
  // measured beside "Best rank wins", the widest objective).
  // An open chat takes 340px of the window (live.module.css, .chat).
  const inbar = useMedia(room.chatOpen ? "(min-width: 1610px)" : "(min-width: 1270px)") && atTable(match);
  // Started while the pad was open: the match comes first.
  if (match && pad) setPad(false);
  const controls = (
    <>
      {match && (
        <span className={styles.gcode} role="img" aria-label={`Room code ${[...live.code].join(" ")}`}>
          {live.code}
        </span>
      )}
      {match && match.phase !== "end" && hosting && <EndMatch onEnd={() => void room.toLobby()} />}
      <button type="button" className={styles.iconbtn} aria-label="Leave the room" onClick={() => void leave()}>
        <Icon name="leave" />
      </button>
      <button ref={chatButton} type="button" className={styles.iconbtn} aria-label={room.unread ? `Open chat, ${room.unread} unread` : "Open chat"} aria-expanded={room.chatOpen} onClick={() => room.openChat(!room.chatOpen)}>
        <Icon name="chat" />
        {room.unread > 0 && (
          <span className={styles.unread} aria-hidden="true">
            {room.unread}
          </span>
        )}
      </button>
    </>
  );

  return (
    <>
      <main className={`${styles.game} ${atTable(match) ? styles.playing : ""} ${inbar ? styles.inbar : ""}`}>
        <Decor />
        {!inbar && (
          <header className={styles.ghead}>
            <Wordmark />
            {controls}
          </header>
        )}
        {match && (room.paused || note) && (
          <p role={note ? "alert" : "status"} className={styles.matchnote}>
            {note ?? "Live updates paused, reconnecting…"}
          </p>
        )}
        {match ? (
          <Match live={live} room={room} match={match} arrived={arrived} inbar={inbar} controls={controls} />
        ) : (
          <section className={styles.screen} aria-label="Room">
            <div className={styles.col}>
              <CodeBlock code={live.code} inviting={me.username !== null} onError={room.fail} />
              <ul className={styles.seats} aria-label="Players">
                {seats.map((player) => (
                  <Seat key={player.id} player={player} live={live} room={room} onDraw={() => setPad(true)} onRemove={setRemoving} />
                ))}
                {Array.from({ length: LIVE_SEATS - seats.length }, (_, i) => (
                  <EmptySeat key={`empty-${i}`} />
                ))}
              </ul>
              {watchers.length > 0 && (
                <ul className={styles.watchers} aria-label="Watching">
                  <li aria-hidden="true">
                    <Icon name="eye" />
                  </li>
                  {watchers.map((player) => (
                    <li key={player.id} className={player.away ? styles.away : ""}>
                      {player.name}
                      {hosting && (
                        <button type="button" className={styles.unwatch} aria-label={`Remove ${player.name}`} onClick={() => setRemoving(player)}>
                          <Icon name="x" />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
              <HostSettings settings={live.settings} hosting={hosting} onChange={room.setSettings} />
              <div className={styles.namerow}>
                <label className={styles.label}>
                  Your name
                  <Field
                    value={typed ?? me.name}
                    maxLength={LIVE_NAME_MAX_LENGTH}
                    onChange={(event) => setTyped(cleanName(event.target.value))}
                    onBlur={() => void saveName()}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") event.currentTarget.blur();
                    }}
                  />
                </label>
                {hosting ? (
                  <Btn main disabled={!enough} onClick={() => void room.start()}>
                    Start
                  </Btn>
                ) : me.colour === null ? (
                  seatFree(live.players) ? (
                    <TakeSeat name={me.name} room={room} siteKey={siteKey} />
                  ) : (
                    <p className={styles.waiting}>Watching</p>
                  )
                ) : (
                  <p className={styles.waiting}>Waiting for {host ? host.name : "a host"}</p>
                )}
              </div>
              <p className={styles.note} role="status">
                {room.paused ? "Live updates paused, reconnecting…" : hosting && !enough ? `Needs ${LIVE_MIN_PLAYERS} players` : ""}
              </p>
              {note && (
                <p role="alert" className={styles.alert}>
                  {note}
                </p>
              )}
            </div>
          </section>
        )}
        {/* Each new line from someone else, read out once wherever the drawer is; the bubbles are the same lines for the eye. */}
        <div className={styles.vh} aria-live="polite">
          {room.bubbles.map((line) => (
            <p key={line.id}>
              {line.name}: {line.text}
            </p>
          ))}
        </div>
        {pad && <Pad drawing={room.drawings[me.id]?.drawing ?? []} colour={me.colour} onDone={(drawing) => void room.draw(drawing)} onClose={() => setPad(false)} />}
        {removing && (
          <Modal label={`Remove ${removing.name}?`} onClose={() => setRemoving(null)}>
            <h2 className={styles.title}>Remove {removing.name}?</h2>
            <div className={styles.row2}>
              <Btn type="submit" autoFocus>
                Keep
              </Btn>
              <Btn main type="submit" onClick={() => void room.remove(removing.id)}>
                Remove
              </Btn>
            </div>
          </Modal>
        )}
      </main>
      <Chat open={room.chatOpen} chat={live.chat} drawings={room.drawings} opener={chatButton} onClose={() => room.openChat(false)} onSay={room.say} />
    </>
  );
}
