"use client";

// Asking friends into the room (docs/milestones/M33-33f-friends-in-live.md): for a player signed in, a button by the room's
// link opens a list of their friends, their favourites first, and their groups, each with Invite. Not in the mock: drawn
// from its button and dialog.
import { useState } from "react";
import { api } from "@/lib/api-client";
import type { GroupSummary } from "@/groups/groups";
import type { Askable } from "@/live/friends";
import { liveErrorText } from "../messages";
import { Btn, Modal } from "./parts";
import styles from "./live.module.css";

type People = { friends: Askable[]; groups: GroupSummary[] };

export function InviteFriends({ code, onError }: { code: string; onError: (error: string) => void }) {
  const [people, setPeople] = useState<People | null>(null);
  const open = async () => {
    try {
      const { friends, groups } = await api<People>("/api/live/invite/people", { method: "POST", body: { code } });
      setPeople({ friends, groups });
    } catch (err) {
      onError(liveErrorText(err));
    }
  };
  return (
    <>
      <Btn small onClick={() => void open()}>
        Invite friends
      </Btn>
      {people && <Dialog code={code} people={people} onClose={() => setPeople(null)} />}
    </>
  );
}

function Dialog({ code, people, onClose }: { code: string; people: People; onClose: () => void }) {
  // Who has been asked here, by their user ID or the group's, beside those asked before.
  const [asked, setAsked] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const ask = async (whom: { userId: string } | { groupId: string }, id: string) => {
    setError(null);
    try {
      await api("/api/live/invite", { method: "POST", body: { code, ...whom } });
      setAsked((was) => [...was, id]);
    } catch (err) {
      setError(liveErrorText(err));
    }
  };
  const row = (id: string, name: string, done: string | null, whom: { userId: string } | { groupId: string }) => (
    <li key={id}>
      <span className={styles.askname}>{name}</span>
      {done ? (
        <span className={styles.hint}>{done}</span>
      ) : (
        <Btn small aria-label={`Invite ${name}`} onClick={() => void ask(whom, id)}>
          Invite
        </Btn>
      )}
    </li>
  );
  return (
    <Modal label="Invite friends" onClose={onClose}>
      <h2 className={styles.title}>Invite friends</h2>
      <p className={styles.hint}>They&apos;ll see it on their Live tab.</p>
      {error && <p role="alert">{error}</p>}
      {people.friends.length === 0 && <p>No friends to invite yet. Add some on the Friends tab.</p>}
      {people.friends.length > 0 && (
        <ul className={styles.asks} aria-label="Friends">
          {people.friends.map((f) => row(f.userId, f.name, f.here ? "Here" : f.asked || asked.includes(f.userId) ? "Invited" : null, { userId: f.userId }))}
        </ul>
      )}
      {people.groups.length > 0 && (
        <>
          <h3 className={styles.hint}>A whole group</h3>
          <ul className={styles.asks} aria-label="Groups">
            {people.groups.map((g) => row(g.id, g.name, asked.includes(g.id) ? "Invited" : null, { groupId: g.id }))}
          </ul>
        </>
      )}
      <Btn main type="submit">
        Done
      </Btn>
    </Modal>
  );
}
