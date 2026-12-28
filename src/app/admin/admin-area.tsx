"use client";

// The admin area in Plor's shell (docs/milestones/M14-14b-2b-2-admin-build.md, 14b-2b-2a; round 10; M43-faster-admin.md): the
// page's name; the sub-tabs, each with its icon, in two groups split by a space, the first with what waits in each (human,
// 2026-10-26: "Drop the labels, keep the divider (Recommended)"); on phones one menu and a row of what's waiting; from
// 1200px what needs the admin in the right column ("What needs you, always (Recommended)"). The counts come from the
// admin APIs the pages already use, and again whenever a page changes something.
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { ReportedComment, ReportedProfile } from "@/admin/reports";
import { api } from "@/lib/api-client";
import { ButtonLink } from "../button-link";
import { GameIcon } from "../game-icons";
import kit from "../kit.module.css";
import { errorText, messageFor } from "../messages";
import { useDismiss } from "../dismiss";
import { useMinWidth } from "../min-width";
import { usePresence } from "../presence";
import { SideColumn } from "../side-column";
import { AnswerBase } from "./base/base";
import { Icon, type AdminIcon } from "./icons";
import { dayText, whenText } from "../day-text";
import { Kit } from "./kit/kit";
import { Lists } from "./lists/lists";
import { LiveGames } from "./live/live";
import { Puzzles } from "./puzzles/puzzles";
import { openDates, readyDates, tomorrowWarning, type PuzzleDays } from "./puzzle-dates";
import { Reports } from "./reports/reports";
import styles from "./admin.module.css";
import { Line, Skeleton } from "../skeleton";

export type AdminPage = "puzzles" | "reports" | "lists" | "live" | "base" | "kit";

// What waits for the admin: the days of the coming week that lack a game (and the first), reported comments and
// profiles (when each was first reported, the oldest first), the days after today that have every game (and the last), the warning when
// tomorrow lacks one (14b-6f), and the researched lists not approved (M23 23b-2).
type Counts = { open: string[]; ahead: string[]; reports: string[]; unseen: number; warning: ReturnType<typeof tomorrowWarning> };

const TO_DO: { page: AdminPage; name: string; count: (c: Counts) => number }[] = [
  { page: "puzzles", name: "Puzzles", count: (c) => c.open.length },
  { page: "reports", name: "Reports", count: (c) => c.reports.length },
  { page: "lists", name: "Lists", count: (c) => c.unseen },
];
const LOOK_UP: { page: AdminPage; name: string }[] = [
  // What players wrote waits here without a count: a full room writes up to 24 a match (docs/milestones/M33-33d-live-games-admin.md).
  { page: "live", name: "Live games" },
  { page: "base", name: "Database" },
  // The kit's sample page (docs/milestones/M20-design-rules-and-clean-up.md, 20a).
  { page: "kit", name: "Kit" },
];
const NAMES = Object.fromEntries([...TO_DO, ...LOOK_UP].map((p) => [p.page, p.name])) as Record<AdminPage, string>;

function useCounts(): { counts: Counts | null; error: string | null; refresh: () => void } {
  const [counts, setCounts] = useState<Counts | null>(null);
  const [error, setError] = useState<string | null>(null);
  const refresh = useCallback(() => {
    Promise.all([
      api<PuzzleDays>("/api/admin/puzzles", { method: "GET" }),
      api<{ reports: ReportedComment[]; profiles: ReportedProfile[] }>("/api/admin/reports", { method: "GET" }),
      api<{ lists: { seen: string | null }[] }>("/api/admin/lists", { method: "GET" }),
    ]).then(
      ([puzzles, reports, lists]) => {
        setCounts({
          open: openDates(puzzles),
          ahead: readyDates(puzzles),
          reports: [...reports.reports, ...reports.profiles].map((r) => r.firstReportedAt).sort(),
          unseen: lists.lists.filter((l) => !l.seen).length,
          warning: tomorrowWarning(puzzles),
        });
        setError(null);
      },
      (err) => setError(errorText(err)),
    );
  }, []);
  useEffect(refresh, [refresh]);
  return { counts, error, refresh };
}

export function AdminArea({ page, admin }: { page: AdminPage; admin: boolean }) {
  // A player who isn't an admin gets the page itself, which shows the API's refusal; the kit's page reads no API, so it
  // shows the same refusal itself.
  if (!admin) return page === "kit" ? <p role="alert">{messageFor("admins_only")}</p> : <Page page={page} onChanged={() => {}} />;
  return <Area page={page} />;
}

function Area({ page }: { page: AdminPage }) {
  const { counts, error, refresh } = useCounts();
  const wide = useMinWidth(768); // docs/milestones/M14-14a-1-shell.md, Numbers (768px)
  const column = useMinWidth(1200); // docs/milestones/M14-14b-2b-1-shell.md, Numbers (1200px)
  return (
    <div className={styles.area}>
      <div className={styles.head}>
        {/* From 768px the page's own heading says Admin just above (globals.css, .page-name). */}
        {!wide && <span className={styles.eyebrow}>Admin</span>}
        <h2 className={styles.title}>{NAMES[page]}</h2>
      </div>
      {wide ? <SubTabs page={page} counts={counts} /> : <PhoneMenu page={page} counts={counts} />}
      {error && <p role="alert">{error}</p>}
      <Page page={page} onChanged={refresh} />
      {column && <SideColumn label="What needs you">{counts ? <NeedsYou counts={counts} /> : <NeedsYouSkeleton />}</SideColumn>}
    </div>
  );
}

function Page({ page, onChanged }: { page: AdminPage; onChanged: () => void }) {
  switch (page) {
    case "puzzles":
      return <Puzzles onChanged={onChanged} />;
    case "reports":
      return <Reports onChanged={onChanged} />;
    case "lists":
      return <Lists onChanged={onChanged} />;
    case "live":
      return <LiveGames />;
    case "base":
      return <AnswerBase />;
    case "kit":
      return <Kit />;
  }
}

function Count({ n }: { n: number }) {
  if (n === 0) return null;
  return (
    <>
      <span className={`${kit.chip} ${styles.decide}`}>{n}</span>
      <span className="sr-only"> waiting</span>
    </>
  );
}

function SubTabs({ page, counts }: { page: AdminPage; counts: Counts | null }) {
  const tab = (p: AdminPage, name: string, count?: number): ReactNode => (
    <Link key={p} href={`/admin/${p}`} className={p === page ? `${styles.tab} ${styles.on}` : styles.tab} aria-current={p === page ? "page" : undefined}>
      <Icon name={p} />
      {name}
      {count !== undefined && <Count n={count} />}
    </Link>
  );
  return (
    <nav aria-label="Admin" className={styles.tabs}>
      <div role="group" aria-label="To do" className={styles.group}>
        {TO_DO.map((t) => tab(t.page, t.name, counts ? t.count(counts) : undefined))}
      </div>
      <div role="group" aria-label="Look up" className={styles.group}>
        {LOOK_UP.map((t) => tab(t.page, t.name))}
      </div>
    </nav>
  );
}

// On phones: one menu in the sub-tabs' order, the groups split by a space, then what's waiting as buttons. It closes the
// site's one way (dismiss.ts; item 41).
function PhoneMenu({ page, counts }: { page: AdminPage; counts: Counts | null }) {
  const [open, setOpen] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useDismiss(open, useCallback(() => setOpen(false), []), nav, button);
  const menu = useRef<HTMLDivElement>(null);
  const shown = usePresence(open, menu);
  const current = TO_DO.find((t) => t.page === page);
  const warning = counts?.warning;
  const waiting = counts
    ? [
        { href: "/admin/puzzles", n: counts.open.length, one: "day", many: "days" },
        { href: "/admin/reports", n: counts.reports.length, one: "report", many: "reports" },
        { href: "/admin/lists", n: counts.unseen, one: "list to approve", many: "lists to approve" },
      ].filter((w) => w.n > 0)
    : [];
  const item = (p: AdminPage, name: string, count?: number) => (
    <li key={p}>
      <Link href={`/admin/${p}`} className={styles.menuItem} aria-current={p === page ? "page" : undefined}>
        <span className={styles.menuName}>
          <Icon name={p} /> {name}
        </span>
        {count !== undefined && <Count n={count} />}
      </Link>
    </li>
  );
  return (
    <nav ref={nav} aria-label="Admin" className={styles.phone}>
      <button type="button" ref={button} className={styles.menuButton} aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>
          <Icon name={page} /> {NAMES[page]}
          {current && counts && <Count n={current.count(counts)} />}
        </span>
        <span className="sr-only"> (admin pages)</span>
      </button>
      {shown && (
        <div ref={menu} className={`${kit.card} ${styles.menu} ${kit.pop} ${kit.float}`} data-closing={!open || undefined} inert={!open}>
          <ul aria-label="To do">{TO_DO.map((t) => item(t.page, t.name, counts ? t.count(counts) : undefined))}</ul>
          <ul aria-label="Look up" className={styles.menuLookUp}>
            {LOOK_UP.map((t) => item(t.page, t.name))}
          </ul>
        </div>
      )}
      {!counts && (
        <Skeleton label="Loading what's waiting">
          <p className={styles.waiting}>
            <Line />
          </p>
        </Skeleton>
      )}
      {(warning || waiting.length > 0) && (
        <p className={styles.waiting}>
          <span className={styles.muted}>Waiting:</span>
          {/* Tomorrow first: at midnight Pacific a missed game picks a puzzle nobody checked (design 7; M40). */}
          {warning && (
            <ButtonLink href="/admin/puzzles" className={kit.danger}>
              {warning.what}
            </ButtonLink>
          )}
          {waiting.map((w) => (
            <ButtonLink key={w.href} href={w.href}>
              {w.n} {w.n === 1 ? w.one : w.many}
            </ButtonLink>
          ))}
        </p>
      )}
    </nav>
  );
}

// The rail before the counts load: its title and its rows (NeedsYou), each a line.
function NeedsYouSkeleton() {
  return (
    <Skeleton label="Loading what needs you">
      <div className={kit.card}>
        <h2>What needs you</h2>
        <ul className={kit.rows}>
          {["puzzles", "reports", "lists", "ahead"].map((row) => (
            <li key={row} className={kit.row}>
              <Line />
            </li>
          ))}
        </ul>
      </div>
    </Skeleton>
  );
}

function NeedsYou({ counts }: { counts: Counts }) {
  const first = counts.reports[0];
  const { warning } = counts;
  const rows: { icon: AdminIcon; href: string; n: number | null; what: string; more: ReactNode; danger?: boolean }[] = [
    // When tomorrow lacks a game's puzzle, the days-ahead row is this warning, at the top in the danger colour (design 7;
    // answers 27 and 28), with no number: how many days are ahead says nothing about tomorrow.
    ...(warning ? [
          {
            icon: "warning" as const,
            href: "/admin/puzzles",
            n: null,
            what: warning.what,
            more: (
              <>
                <span className={styles.missing}>
                  <span>Missing</span>
                  {warning.missing.map((g) => (
                    <span key={g.id}>
                      <GameIcon game={g.id} />
                      <span className="sr-only"> {g.name}</span>
                    </span>
                  ))}
                </span>
                A missed game picks its own puzzle.
              </>
            ),
            danger: true,
          },
        ] : []),
    {
      icon: "puzzles",
      href: "/admin/puzzles",
      n: counts.open.length,
      what: counts.open.length === 1 ? "day to fill" : "days to fill",
      more: counts.open.length ? `Next: ${dayText(counts.open[0])}` : "The week ahead is ready",
    },
    {
      icon: "reports",
      href: "/admin/reports",
      n: counts.reports.length,
      what: counts.reports.length === 1 ? "report to look at" : "reports to look at",
      more: first ? `First reported ${whenText(first)}` : "None",
    },
    {
      icon: "lists",
      href: "/admin/lists",
      n: counts.unseen,
      what: counts.unseen === 1 ? "list to approve" : "lists to approve",
      more: counts.unseen ? "Tick the ones that look fine" : "All approved",
    },
    ...(warning
      ? []
      : [
          {
            icon: "ready" as const,
            href: "/admin/puzzles",
            n: counts.ahead.length,
            what: counts.ahead.length === 1 ? "day approved ahead" : "days approved ahead",
            more: `Through ${dayText(counts.ahead[counts.ahead.length - 1])}`,
          },
        ]),
  ];
  return (
    // A card of the kit's rows, as the player pages' right column holds cards; the warning edged in the danger colour.
    <div className={kit.card}>
      <h2>What needs you</h2>
      <ul className={kit.rows}>
        {rows.map((r, i) => (
          <li key={i}>
            <Link href={r.href} className={r.danger ? `${kit.row} ${kit.opens} ${styles.need} ${kit.danger}` : `${kit.row} ${kit.opens} ${styles.need}`}>
              <span className={styles.needIcon}>
                <Icon name={r.icon} />
              </span>
              <span className={styles.needWhat}>
                {r.n} {r.what}
              </span>
              <span className={styles.muted}>{r.more}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
