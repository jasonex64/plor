"use client";

// A Planted room's page (docs/milestones/M36-36b-match.md, "The screens"): the bar across the top (the title, the round,
// the clock, the scores, the room's code, Leave and Chat), and under it the lobby or the match's step. The room itself is
// the live rooms' own (src/app/live/use-room.ts; docs/milestones/M33-33b-rooms.md): only its look and its game are
// Planted's. The look is the mock's (docs/research/mocks/36a/index.html); what the mock had no room for (a code, seats,
// a name, chat) is drawn from its notes, chips and typewriter fields.
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { LIVE_CHAT_MAX_LENGTH, LIVE_NAME_MAX_LENGTH, PLANTED_MIN_PLAYERS, PLANTED_ROUNDS } from "@/config/tunables";
import { api } from "@/lib/api-client";
import { SETTINGS, type PlantedView, type Settings } from "@/live/planted/state";
import type { LiveMessage, LivePlayer, LiveRoom } from "@/live/state";
import { liveErrorText } from "../../messages";
import { useVisitor } from "../entry";
import { leftAt } from "../match-play";
import { cleanName, keepName, seatFree, seated, watching } from "../rooms";
import type { Room } from "../use-room";
import { Btn, Clip, Desk, Face, Figure, Mat, Note, Photo, Prop, Ransom, Scribble, c, hueOf } from "./look";
import { KIND, PlantedMatch, useBeats } from "./match";
import { PLANTED_NAME } from "./name";
import { shownScores } from "./play";
import { usePlanted } from "./use-planted";
import styles from "./planted.module.css";

type Live = LiveRoom & { game: "planted" };

// The front page of The Plor Post, for the lobby and the page that makes a room (docs/research/mocks/36d/index.html,
// lobby): who is here in the photograph, and how a round goes in three lines.
export function FrontPage({ children }: { children: ReactNode }) {
  return (
    <Clip front head="Someone here is sneaking words into the news">
      {children}
      <ol className={styles.how}>
        <li>
          <b>Plant</b>
          You and a rival write a sentence each for the same story. Hide your secret word in yours.
        </li>
        <li>
          <b>Spot</b>
          Read everyone else&apos;s, and circle the word you think was planted in each.
        </li>
        <li>
          <b>Score</b>
          Fool people, and catch them. Weirder words pay more, and so do kudos for a sentence people like.
        </li>
      </ol>
    </Clip>
  );
}

// The seconds left on a running clock, read four times a second; null when no clock runs.
function useSeconds(left: number | null, arrived: number): number | null {
  const [now, setNow] = useState(arrived);
  useEffect(() => {
    if (left === null) return;
    // docs/milestones/M36-36b-match.md, Numbers: the page's own timers (four readings a second).
    const id = setInterval(() => setNow(performance.now()), 250);
    return () => clearInterval(id);
  }, [left]);
  return left === null ? null : Math.ceil(leftAt(left, arrived, Math.max(now, arrived)) / 1000);
}

// The clock as m:ss (docs/research/mocks/36a/index.html, startClock).
const clockText = (seconds: number): string => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

// The host's two timers: buttons for the host, a line for everyone else.
const SETTING_LABELS: Record<keyof Settings, string> = { write: "Time to write", guess: "Time to guess, per sentence" };
function HostSettings({ settings, hosting, onChange }: { settings: Settings; hosting: boolean; onChange: (settings: Settings) => Promise<boolean> }) {
  // What the host has just chosen, until the room answers with it.
  const [sent, setSent] = useState<Settings | null>(null);
  const now = sent ?? settings;
  const set = async (next: Settings) => {
    setSent(next);
    await onChange(next);
    setSent((was) => (was === next ? null : was));
  };
  const names = Object.keys(SETTINGS) as (keyof Settings)[];
  return (
    <>
      <div className={styles.set} role="group" aria-label="Game settings">
        {names.map((name) => (
          <SettingRow key={name} label={SETTING_LABELS[name]}>
            {hosting ? (
              <span className={styles.seg}>
                {SETTINGS[name].map((seconds) => (
                  <button key={seconds} type="button" className={now[name] === seconds ? styles.on : undefined} aria-pressed={now[name] === seconds} onClick={() => void set({ ...now, [name]: seconds })}>
                    {seconds} s
                  </button>
                ))}
              </span>
            ) : (
              <b>{now[name]} s</b>
            )}
          </SettingRow>
        ))}
      </div>
      {!hosting && <p className={styles.small}>The host sets these.</p>}
    </>
  );
}
const SettingRow = ({ label, children }: { label: string; children: ReactNode }) => (
  <>
    <span>{label}</span>
    {children}
  </>
);

// The room's code as cut-out letters, and its link to copy.
function Code({ code, onError }: { code: string; onError: (error: string) => void }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/live/planted/${code}`);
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
    <div>
      <p className={styles.small}>Friends join with this code</p>
      <div className={styles.codeline}>
        <span role="img" aria-label={`Room code ${[...code].join(" ")}`}>
          <Ransom text={code} />
        </span>
        <Btn quiet onClick={() => void copy()}>
          <span aria-live="polite">{copied ? "Copied" : "Copy link"}</span>
        </Btn>
      </div>
    </div>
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
      <Btn go disabled={!visitor || busy} onClick={() => void sit()}>
        Take a seat
      </Btn>
      {error && (
        <p role="alert" className={styles.alert}>
          {error}
        </p>
      )}
      {widget}
    </>
  );
}

function Lobby({ live, room, siteKey }: { live: Live; room: Room; siteKey: string }) {
  const [typed, setTyped] = useState<string | null>(null);
  const [removing, setRemoving] = useState<LivePlayer | null>(null);
  const me = live.players.find((p) => p.id === live.me)!;
  const seats = seated(live.players);
  const watchers = watching(live.players);
  const host = live.players.find((p) => p.id === live.hostId);
  const hosting = live.me === live.hostId;
  const enough = seats.length >= PLANTED_MIN_PLAYERS;
  const saveName = async () => {
    if (typed === null) return;
    if (typed !== "" && typed !== me.name) {
      keepName(typed);
      await room.rename(typed);
    }
    setTyped(null);
  };
  return (
    <Desk
      on="gluepot"
      first
      side={
        <>
          <Code code={live.code} onError={room.fail} />
          {hosting ? (
            <Btn go disabled={!enough} onClick={() => void room.start()}>
              Start
            </Btn>
          ) : me.colour !== null ? (
            <p className={styles.small}>Waiting for {host ? host.name : "a host"}</p>
          ) : seatFree(live.players) ? (
            <TakeSeat name={me.name} room={room} siteKey={siteKey} />
          ) : (
            <p className={styles.small}>Watching</p>
          )}
          {hosting && !enough && (
            <p className={styles.small} role="status">
              Needs {PLANTED_MIN_PLAYERS} players
            </p>
          )}
          <label className={styles.label}>
            Your name
            <input
              className={styles.field}
              value={typed ?? me.name}
              maxLength={LIVE_NAME_MAX_LENGTH}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              onChange={(event) => setTyped(cleanName(event.target.value))}
              onBlur={() => void saveName()}
              onKeyDown={(event) => {
                if (event.key === "Enter") event.currentTarget.blur();
              }}
            />
          </label>
          <HostSettings settings={live.settings} hosting={hosting} onChange={room.setSettings} />
        </>
      }
    >
      {removing && (
        <Note>
          <h3>Remove {removing.name}?</h3>
          <div className={styles.row}>
            <Btn quiet onClick={() => setRemoving(null)}>
              Keep
            </Btn>
            <Btn
              go
              onClick={() => {
                void room.remove(removing.id);
                setRemoving(null);
              }}
            >
              Remove
            </Btn>
          </div>
        </Note>
      )}
      <FrontPage>
        <Photo label="Players">
          {seats.map((player) => (
            <li key={player.id} className={player.away ? styles.gone : undefined}>
              <Figure player={player} />
              {player.name}
              {player.id === live.hostId && <span className={styles.host}>Host</span>}
              {player.away && <span className={styles.vh}>away</span>}
              {hosting && player.id !== live.me && (
                <button type="button" className={styles.kick} aria-label={`Remove ${player.name}`} onClick={() => setRemoving(player)}>
                  ✕
                </button>
              )}
            </li>
          ))}
        </Photo>
      </FrontPage>
      {watchers.length > 0 && (
        <p className={styles.ask} aria-label="Watching">
          Watching: {watchers.map((p) => p.name).join(", ")}
        </p>
      )}
    </Desk>
  );
}

// The room's chat: typewriter lines, each under its sender's colour.
function Chat({ open, chat, onClose, onSay }: { open: boolean; chat: LiveMessage[]; onClose: () => void; onSay: (text: string) => Promise<boolean> }) {
  const [text, setText] = useState("");
  const list = useRef<HTMLOListElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const count = chat.length;
  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);
  // The newest line is the one in view, when the drawer opens and as each line comes.
  useEffect(() => {
    if (open && list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [open, count]);
  const send = async (event: FormEvent) => {
    event.preventDefault();
    const line = text.trim();
    if (line && (await onSay(line))) setText((now) => (now === text ? "" : now));
  };
  return (
    <aside
      className={c("chat", open && "open")}
      aria-label="Chat"
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
      }}
    >
      <div className={styles.chathead}>
        <h3>Chat</h3>
        <button type="button" className={styles.tool} onClick={onClose}>
          Close
        </button>
      </div>
      <ol>
        {chat.map((line) => (
          <li key={line.id} style={{ "--hue": hueOf({ id: line.playerId, name: line.name, colour: line.colour }) } as CSSProperties}>
            <b>{line.name}</b>
            {line.text}
          </li>
        ))}
      </ol>
      <form onSubmit={(event) => void send(event)}>
        <input ref={input} className={styles.field} value={text} maxLength={LIVE_CHAT_MAX_LENGTH} aria-label="Message" autoComplete="off" onChange={(event) => setText(event.target.value)} />
        <Btn type="submit">Send</Btn>
      </form>
    </aside>
  );
}

// The staff along the edge of the desk (docs/research/mocks/36d/index.html, .staff): every player with their score, and
// where they are in the step: still at it, done, or a writer whose clipping is being read. On a phone only faces fit.
// gains: what each made from the sentence under review, once its points are told.
function Staff({ match, me, scores, gains }: { match: PlantedView; me: number; scores: Record<string, number>; gains: Record<string, number> | null }) {
  const acting = match.phase === "give" || match.phase === "write" || match.phase === "guess";
  return (
    <ul className={styles.staff} aria-label="Scores">
      {match.players.map((p) => {
        const writer = match.guess !== null && !match.guess.readers.includes(p.id);
        const busy = acting && !p.in && !p.away;
        return (
          <li key={p.id} className={c(p.away && "gone", writer && "idle", busy && "busy", Boolean(gains?.[p.id]) && "hop")}>
            {writer ? (
              <span className={c("state", "wide")}>writer</span>
            ) : gains?.[p.id] ? (
              <span className={styles.state}>+{gains[p.id]}</span>
            ) : busy ? (
              <span className={c("state", "wide")}>
                <Scribble />
              </span>
            ) : (
              acting &&
              p.in && (
                <span className={styles.state}>
                  <svg viewBox="0 0 13 12" role="img" aria-label="done" /* docs/research/mocks/36d/index.html, tick */>
                    <path d="M1.5 6.5L5 10L11.5 1.5" />
                  </svg>
                </span>
              )
            )}
            <Figure player={p} />
            <Face player={p} size={36} /* docs/research/mocks/36d/index.html, .staff .face */ />
            <span className={styles.name}>{p.id === me ? "You" : p.name}</span>
            <b>{scores[p.id]}</b>
          </li>
        );
      })}
    </ul>
  );
}
// What each player made from the sentence under review.
function gainsOf({ review }: PlantedView): Record<string, number> {
  const gains: Record<string, number> = { [review!.writer]: review!.got };
  for (const [reader, from] of Object.entries(review!.from)) gains[reader] = from.reader;
  for (const [id, bonus] of Object.entries(review!.rival ?? {})) gains[id] = (gains[id] ?? 0) + bonus;
  return gains;
}

// The match's part of the page: the hook that holds the draft and ends the clock, and the scores as far as shown.
function Playing({ live, room, match, arrived }: { live: Live; room: Room; match: PlantedView; arrived: number }) {
  const hold = usePlanted(room, match, live.me, arrived);
  const shown = useBeats(match, arrived);
  const told = match.review?.beats[shown - 1]?.k === "tally";
  const scores = shownScores(match, match.review === null || told);
  return (
    <>
      <main className={styles.stage}>
        <Trouble room={room} />
        <PlantedMatch live={live} room={room} match={{ ...match, players: match.players.map((p) => ({ ...p, score: scores[p.id] })) }} hold={hold} shown={shown} />
      </main>
      {/* The scores between rounds and at the end are the page itself. */}
      {match.phase !== "board" && match.phase !== "end" && <Staff match={match} me={live.me} scores={scores} gains={told ? gainsOf(match) : null} />}
    </>
  );
}

// What is wrong with the room's connection, over the desk; nothing when nothing is.
function Trouble({ room }: { room: Room }) {
  const note = room.error ?? room.readError;
  if (!note && !room.paused) return null;
  return (
    <p role={note ? "alert" : "status"} className={styles.alert}>
      {note ?? "Live updates paused, reconnecting…"}
    </p>
  );
}

export function PlantedRoom({ room, live, arrived, siteKey }: { room: Room; live: Live; arrived: number; siteKey: string }) {
  const router = useRouter();
  const [ending, setEnding] = useState(false);
  const { match } = live;
  const hosting = live.me === live.hostId;
  // A clock shows on the steps a player acts in; a review and the scores run by themselves.
  const acted = match !== null && (match.phase === "give" || match.phase === "write" || match.phase === "guess");
  const seconds = useSeconds(acted ? match.left : null, arrived);
  // docs/research/mocks/36a/index.html, startClock: the page turns red in the last 10 seconds, and faster in the last 5.
  const low = seconds !== null && seconds <= 10;
  const low5 = seconds !== null && seconds <= 5; // docs/research/mocks/36a/index.html, startClock
  const leave = async () => {
    try {
      await api("/api/live/leave", { method: "POST", body: { code: live.code } });
    } catch (err) {
      room.fail(liveErrorText(err));
      return;
    }
    router.push("/live");
  };
  const bar = (
    <header className={c("top", match && "playing")}>
      <Ransom as={match ? "span" : "h1"} text={PLANTED_NAME} />
      <span className={styles.where}>{!match ? "the lobby" : match.phase === "end" ? "final scores" : `Round ${match.round + 1} of ${PLANTED_ROUNDS} · ${KIND[match.round]}`}</span>
      {seconds !== null && (
        <span className={styles.clock}>
          <Prop name="clock" />
          <span role="timer" aria-label="Time left">
            {clockText(seconds)}
          </span>
        </span>
      )}
      <div className={styles.tools}>
        {match && (
          <span className={styles.roomcode} role="img" aria-label={`Room code ${[...live.code].join(" ")}`}>
            {live.code}
          </span>
        )}
        {match && match.phase !== "end" && hosting && (
          <button type="button" className={styles.tool} onClick={() => setEnding(true)}>
            End match
          </button>
        )}
        <button type="button" className={styles.tool} onClick={() => void leave()}>
          Leave
        </button>
        <button type="button" className={styles.tool} aria-label={room.unread ? `Open chat, ${room.unread} unread` : "Open chat"} aria-expanded={room.chatOpen} onClick={() => room.openChat(!room.chatOpen)}>
          Chat
          {room.unread > 0 && (
            <span className={styles.unread} aria-hidden="true">
              {room.unread}
            </span>
          )}
        </button>
      </div>
    </header>
  );
  return (
    <Mat low={low} low5={low5}>
      {bar}
      {match ? (
        <Playing live={live} room={room} match={match} arrived={arrived} />
      ) : (
        <main className={styles.stage}>
          <Trouble room={room} />
          <Lobby live={live} room={room} siteKey={siteKey} />
        </main>
      )}
      {ending && match && match.phase !== "end" && (
        <div className={styles.confirm} role="dialog" aria-label="End the match?">
          <h3>End the match for everyone?</h3>
          <div className={styles.row}>
            <Btn quiet onClick={() => setEnding(false)}>
              Keep playing
            </Btn>
            <Btn
              go
              onClick={() => {
                setEnding(false);
                void room.toLobby();
              }}
            >
              End match
            </Btn>
          </div>
        </div>
      )}
      {/* Each new line from someone else, read out once wherever the drawer is. */}
      <div className={styles.vh} aria-live="polite">
        {room.bubbles.map((line) => (
          <p key={line.id}>
            {line.name}: {line.text}
          </p>
        ))}
      </div>
      <Chat open={room.chatOpen} chat={live.chat} onClose={() => room.openChat(false)} onSay={room.say} />
    </Mat>
  );
}
