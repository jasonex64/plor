"use client";

// /live/planted: make a Planted room, or join one by its code, opened from the Live tab, which the way out goes back to
// (docs/milestones/M36-36b-match.md, "The screens"; docs/milestones/M33-33e-live-tab.md). The form is the live rooms'
// own (src/app/live/entry.tsx; docs/milestones/M33-33b-rooms.md, "What a player can do") in Planted's look; a room made
// here is Planted's. Also what a room's page shows a browser with no seat there.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { LIVE_CODE_LENGTH, LIVE_NAME_MAX_LENGTH } from "@/config/tunables";
import { api } from "@/lib/api-client";
import type { LiveRoom } from "@/live/state";
import { liveErrorText } from "../../messages";
import { useVisitor } from "../entry";
import { cleanCode, cleanName, keepName } from "../rooms";
import { Btn, Desk, Figure, Mat, Photo, Ransom, STAFF } from "./look";
import { PLANTED_NAME } from "./name";
import { FrontPage } from "./room";
import styles from "./planted.module.css";

// code: the room this page is for, when it is a room's page. onMade: given on the page that can make a room.
function Entry({ siteKey, code = "", onMade, onJoined }: { siteKey: string; code?: string; onMade?: (code: string) => void; onJoined: (room: LiveRoom) => void }) {
  const { visitor, error: visitorError, token, widget } = useVisitor(siteKey);
  // null until the person types: the field then starts from the name the visit gives it.
  const [typed, setTyped] = useState<string | null>(null);
  const [room, setRoom] = useState(code);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const name = typed ?? visitor?.name ?? "";
  const ready = visitor !== null && !busy && name !== "";

  const go = async (act: (turnstileToken: string | undefined) => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      const turnstileToken = await token();
      keepName(name);
      await act(turnstileToken);
    } catch (err) {
      setError(liveErrorText(err));
    } finally {
      setBusy(false);
    }
  };
  const make = () =>
    go(async (turnstileToken) => {
      const reply = await api<{ code: string }>("/api/live/make", { method: "POST", body: { name, game: "planted", turnstileToken } });
      onMade!(reply.code);
    });
  const join = (event: FormEvent) => {
    event.preventDefault();
    void go(async (turnstileToken) => {
      const reply = await api<{ room: LiveRoom }>("/api/live/join", { method: "POST", body: { code: room, name, turnstileToken } });
      onJoined(reply.room);
    });
  };

  return (
    <>
      <label className={styles.label}>
        Your name
        <input className={styles.field} value={name} maxLength={LIVE_NAME_MAX_LENGTH} autoComplete="off" autoCapitalize="off" spellCheck={false} onChange={(event) => setTyped(cleanName(event.target.value))} />
      </label>
      {onMade && (
        <>
          <Btn go disabled={!ready} onClick={() => void make()}>
            Make a room
          </Btn>
          <p className={styles.small}>or</p>
        </>
      )}
      <form className={styles.joinrow} onSubmit={join}>
        <label className={styles.label}>
          Room code
          <input className={`${styles.field} ${styles.codefield}`} value={room} inputMode="text" autoComplete="off" autoCapitalize="characters" spellCheck={false} onChange={(event) => setRoom(cleanCode(event.target.value))} />
        </label>
        <Btn type="submit" go={!onMade} disabled={!ready || room.length !== LIVE_CODE_LENGTH}>
          Join
        </Btn>
      </form>
      {(error ?? visitorError) && (
        <p role="alert" className={styles.alert}>
          {error ?? visitorError}
        </p>
      )}
      {widget}
    </>
  );
}

// A Planted page with no room on it yet: the front page, the title and the way back to the Live tab.
function Front({ children }: { children: ReactNode }) {
  return (
    <Mat>
      <header className={styles.top}>
        <Ransom as="h1" text={PLANTED_NAME} />
        <div className={styles.tools}>
          <Link href="/live" className={styles.tool} aria-label="Back to Live">
            Back
          </Link>
        </div>
      </header>
      <main className={styles.stage}>
        <Desk on="gluepot" first side={children}>
          <FrontPage>
            <div aria-hidden="true">
            <Photo>
              {STAFF.map((player) => (
                <li key={player.id}>
                  <Figure player={player} />
                </li>
              ))}
            </Photo>
            </div>
          </FrontPage>
        </Desk>
      </main>
    </Mat>
  );
}

export function PlantedLanding({ siteKey }: { siteKey: string }) {
  const router = useRouter();
  const open = (code: string) => router.push(`/live/planted/${code}`);
  return (
    <Front>
      <Entry siteKey={siteKey} onMade={open} onJoined={(room) => open(room.code)} />
    </Front>
  );
}

// A room's page, /live/planted/<code>, for a browser with no seat in it: the join form, or why there is none; and the
// bare mat while the first read is out.
export function PlantedGate({ siteKey, code, state, onJoined, onRetry }: { siteKey: string; code: string; state: "loading" | "join" | "removed" | { error: string }; onJoined: (room: LiveRoom) => void; onRetry: () => void }) {
  return (
    <Front>
      {state === "join" && <Entry siteKey={siteKey} code={code} onJoined={onJoined} />}
      {state === "removed" && (
        <h3>The host removed you.</h3>
      )}
      {typeof state === "object" && (
        <>
          <p role="alert">{state.error}</p>
          <Btn onClick={onRetry}>Try again</Btn>
        </>
      )}
    </Front>
  );
}
