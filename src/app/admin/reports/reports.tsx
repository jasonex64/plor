"use client";

// Reported comments and profiles (docs/milestones/M08-comments-and-reactions.md, 8c and D5; docs/milestones/M39-report-a-profile.md,
// whose Clear removes a profile's display name and bio and leaves its username): each comment with an open report, the
// oldest first report first, with Keep comment, which leaves it for everyone but its reporters (M14 14b-2b-2b), and
// Delete, which removes it for everyone; then every decision, newest first, with the admin who made it (M12 12d). Laid
// out as round 10 draws it (docs/milestones/M14-14b-2b-2-admin-build.md, criterion 6): Delete asks inline before it
// deletes for everyone.
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { Decision, ReportedComment, ReportedProfile } from "@/admin/reports";
import { api } from "@/lib/api-client";
import { Avatar } from "../../avatar";
import { errorText } from "../../messages";
import admin from "../admin.module.css";
import { Icon } from "../icons";
import kit from "../../kit.module.css";
import { dayText, whenText } from "../../day-text";
import styles from "./reports.module.css";
import { Line, Skeleton } from "../../skeleton";
import { PlayerName } from "../../player-link";

const DECISIONS: Record<Decision["decision"], string> = {
  deleted: "Deleted",
  kept: "Kept",
  profile_cleared: "Profile cleared",
  profile_kept: "Profile kept",
};

export function Reports({ onChanged }: { onChanged: () => void }) {
  const [reports, setReports] = useState<ReportedComment[] | null>(null);
  const [profiles, setProfiles] = useState<ReportedProfile[] | null>(null);
  const [decisions, setDecisions] = useState<Decision[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    api<{ reports: ReportedComment[]; profiles: ReportedProfile[]; decisions: Decision[] }>("/api/admin/reports", { method: "GET" }).then(
      (r) => {
        setReports(r.reports);
        setProfiles(r.profiles);
        setDecisions(r.decisions);
        setError(null);
      },
      (err) => setError(errorText(err)),
    );
  }, []);
  useEffect(load, [load]);

  async function decide(path: "delete" | "keep" | "profile", body: { id: string } | { userId: string; clear: boolean }) {
    setBusy(true);
    setError(null);
    try {
      await api(`/api/admin/reports/${path}`, { method: "POST", body });
      load();
      onChanged();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <p className={admin.note}>
        Keep comment leaves it for everyone but the players who reported it; Delete removes it for everyone. Clear removes a
        profile&apos;s display name and bio, not its username, and tells nobody. Every decision is logged below.
      </p>
      <section aria-label="Reported comments" className={kit.card}>
        <h3 className={admin.cardTitle}>
          Reported comments {reports && reports.length > 0 && <span className={`${kit.chip} ${admin.decide}`}>{reports.length}</span>}
        </h3>
        {reports && reports.length === 0 && <p>No reported comments.</p>}
        {reports && reports.length > 0 && (
          <ul className={kit.rows}>
            {reports.map((r) => (
              <Reported
                key={r.id}
                name={r.name}
                who={
                  <>
                    <strong>{r.name}</strong>{" "}
                    <span className={admin.muted}>
                      ({r.username}) · on {dayText(r.date)} · <Count report={r} />
                    </span>
                  </>
                }
                body={r.body}
                keep="Keep comment"
                remove="Delete"
                question="Delete for everyone? This can't be undone."
                busy={busy}
                onKeep={() => void decide("keep", { id: r.id })}
                onRemove={() => void decide("delete", { id: r.id })}
              />
            ))}
          </ul>
        )}
        {!reports && !error && (
          <Skeleton label="Loading reported comments">
            <Line />
          </Skeleton>
        )}
        {error && <p role="alert">{error}</p>}
      </section>
      <section aria-label="Reported profiles" className={kit.card}>
        <h3 className={admin.cardTitle}>
          Reported profiles {profiles && profiles.length > 0 && <span className={`${kit.chip} ${admin.decide}`}>{profiles.length}</span>}
        </h3>
        {profiles && profiles.length === 0 && <p>No reported profiles.</p>}
        {profiles && profiles.length > 0 && (
          <ul className={kit.rows}>
            {profiles.map((p) => (
              <Reported
                key={p.userId}
                name={p.displayName ?? p.username}
                who={
                  <>
                    <PlayerName username={p.username}>
                      <strong>{p.username}</strong>
                    </PlayerName>{" "}
                    <span className={admin.muted}>
                      · <Count report={p} />
                    </span>
                  </>
                }
                body={
                  <>
                    Display name: {p.displayName ?? "none"}
                    <br />
                    Bio: {p.bio ?? "none"}
                  </>
                }
                keep="Keep profile"
                remove="Clear"
                question="Clear the display name and bio? This can't be undone."
                busy={busy}
                onKeep={() => void decide("profile", { userId: p.userId, clear: false })}
                onRemove={() => void decide("profile", { userId: p.userId, clear: true })}
              />
            ))}
          </ul>
        )}
        {!profiles && !error && (
          <Skeleton label="Loading reported profiles">
            <Line />
          </Skeleton>
        )}
      </section>
      {decisions && (
        <section aria-label="Decisions" className={kit.card}>
          <h3 className={admin.cardTitle}>Decisions</h3>
          {decisions.length === 0 ? (
            <p>No decisions yet.</p>
          ) : (
            <table className={admin.table} role="table">
              <thead role="rowgroup" className="sr-only-on-phones">
                <tr role="row">
                  <th role="columnheader">When</th>
                  <th role="columnheader">Decision</th>
                  <th role="columnheader">By</th>
                  <th role="columnheader">Author</th>
                  <th role="columnheader">What it said</th>
                </tr>
              </thead>
              <tbody role="rowgroup">
                {decisions.map((d) => (
                  // A comment is kept again after a new report, so the time tells its decisions apart.
                  <tr role="row" key={`${d.decision}-${d.id}-${d.at}`}>
                    <td role="cell" className={`${admin.nowrap} ${admin.muted}`} data-label="When">
                      <time dateTime={d.at}>{whenText(d.at)}</time>
                    </td>
                    <td role="cell" data-label="Decision">
                      <span className={kit.chip}>{DECISIONS[d.decision]}</span>
                    </td>
                    <td role="cell" data-label="By">{d.admin ?? `the admin with no username, ${d.adminId}`}</td>
                    <td role="cell" data-label="Author">{d.author}</td>
                    <td role="cell" data-label="What it said">{d.body}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}
    </>
  );
}

// How many reported it, and when the first did.
function Count({ report: r }: { report: { reports: number; firstReportedAt: string } }) {
  return (
    <>
      {r.reports} {r.reports === 1 ? "report" : "reports"}, first <time dateTime={r.firstReportedAt}>{whenText(r.firstReportedAt)}</time>
    </>
  );
}

// A reported comment or profile: whose it is (name: their avatar's) and what it says; then the button that keeps it, and the
// one that removes it, Delete… or Clear…, which asks before it does. The keyboard's focus follows the swap: to Cancel, the safe choice, when it
// asks, and back to that button on Cancel (docs/milestones/M14-14b-2c-review-items.md, item 41).
function Reported({
  name,
  who,
  body,
  keep,
  remove,
  question,
  busy,
  onKeep,
  onRemove,
}: {
  name: string;
  who: ReactNode;
  body: ReactNode;
  keep: string;
  remove: string;
  question: string;
  busy: boolean;
  onKeep: () => void;
  onRemove: () => void;
}) {
  const [asking, setAsking] = useState(false);
  const cancel = useRef<HTMLButtonElement>(null);
  const ask = useRef<HTMLButtonElement>(null);
  const swapped = useRef(false);
  useEffect(() => {
    if (!swapped.current) return;
    (asking ? cancel : ask).current?.focus();
  }, [asking]);
  const swap = (next: boolean) => {
    swapped.current = true;
    setAsking(next);
  };
  return (
    <li className={`${kit.row} ${styles.item}`}>
      <p className={styles.who}>
        <Avatar name={name} /> {who}
      </p>
      <p className={styles.body}>{body}</p>
      {asking ? (
        <div role="group" aria-label={`Confirm ${remove.toLowerCase()}`} className={styles.confirm}>
          <strong className={styles.confirmText}>{question}</strong>
          <button type="button" className={`${admin.button} ${kit.danger}`} disabled={busy} onClick={onRemove}>
            <Icon name="remove" /> {remove}
          </button>
          <button type="button" ref={cancel} className={admin.button} onClick={() => swap(false)}>
            Cancel
          </button>
        </div>
      ) : (
        <div className={kit.chips}>
          <button type="button" className={admin.button} disabled={busy} onClick={onKeep}>
            <Icon name="check" /> {keep}
          </button>
          <button type="button" ref={ask} className={`${admin.button} ${kit.danger}`} onClick={() => swap(true)}>
            <Icon name="remove" /> {remove}…
          </button>
        </div>
      )}
    </li>
  );
}
