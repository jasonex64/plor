"use client";

// How a person gets into a room (docs/milestones/M33-33b-rooms.md): a name, then Make a room, or a four-letter code and
// Join. One form for the page that starts it all (/live/biggest-fan) and for a room's own page when this browser has no seat there,
// where the code is filled in and there is nothing to make. A signed-out person's make or join carries a bot-check token
// ("How a player without an account is let in", 2); a signed-in one needs none, so nothing of Cloudflare's is loaded for them.
import { useEffect, useState, type FormEvent } from "react";
import { LIVE_CODE_LENGTH, LIVE_NAME_MAX_LENGTH } from "@/config/tunables";
import { api } from "@/lib/api-client";
import type { LiveRoom } from "@/live/state";
import { useBotCheck } from "../bot-check";
import { liveErrorText } from "../messages";
import { Btn, Field } from "./parts";
import { cleanCode, cleanName, keepName, lastName } from "./rooms";
import styles from "./live.module.css";

type Profile = { signedIn: boolean; username?: string | null };
// name: what the name field starts from, the last name used on this browser, or the username without what a name can't hold.
type Visitor = { signedIn: boolean; name: string };

// Who is asking, from the profile route every page uses: whether to run the bot check, and what the name field starts
// from. token: the bot check's token for a signed-out person's make or join, and nothing for a signed-in one.
// widget: Cloudflare's script and box, only once the person is known to be signed out.
export function useVisitor(siteKey: string) {
  const [visitor, setVisitor] = useState<Visitor | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { botCheck, widget } = useBotCheck(siteKey);
  useEffect(() => {
    let left = false;
    api<Profile>("/api/profile", { method: "GET" }).then(
      (reply) => {
        if (!left) setVisitor({ signedIn: reply.signedIn, name: lastName() || cleanName(reply.username ?? "") });
      },
      (err) => {
        if (!left) setError(liveErrorText(err));
      },
    );
    return () => {
      left = true;
    };
  }, []);
  return {
    visitor,
    error,
    token: async (): Promise<string | undefined> => (visitor?.signedIn ? undefined : await botCheck()),
    widget: visitor && !visitor.signedIn ? widget : null,
  };
}

// code: the room this page is for, when it is a room's page. onMade: given on the page that can make a room.
export function Entry({ siteKey, code = "", onMade, onJoined }: { siteKey: string; code?: string; onMade?: (code: string) => void; onJoined: (room: LiveRoom) => void }) {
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
      const reply = await api<{ code: string }>("/api/live/make", { method: "POST", body: { name, turnstileToken } });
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
    <div className={`${styles.col} ${styles.narrow}`}>
      <label className={styles.label}>
        Your name
        <Field value={name} maxLength={LIVE_NAME_MAX_LENGTH} onChange={(event) => setTyped(cleanName(event.target.value))} />
      </label>
      {onMade && (
        <>
          <Btn main disabled={!ready} onClick={() => void make()}>
            Make a room
          </Btn>
          <p className={styles.or}>or</p>
        </>
      )}
      <form className={styles.joinrow} onSubmit={join}>
        <label className={styles.label}>
          Room code
          <Field className={styles.codefield} value={room} inputMode="text" onChange={(event) => setRoom(cleanCode(event.target.value))} />
        </label>
        <Btn type="submit" main={!onMade} disabled={!ready || room.length !== LIVE_CODE_LENGTH}>
          Join
        </Btn>
      </form>
      {(error ?? visitorError) && (
        <p role="alert" className={styles.alert}>
          {error ?? visitorError}
        </p>
      )}
      {widget}
    </div>
  );
}
