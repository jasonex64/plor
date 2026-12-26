// The admin area's icons (docs/milestones/M43-faster-admin.md; the human, 2026-12-25: "icon should be used in the admin page as well"),
// drawn as the shell's are: 24 units, a 2-unit round stroke in the text's colour. Each stands beside its words, or on a button whose
// label says them, so none is read out.
import type { ReactNode } from "react";
import styles from "./icons.module.css";

const ART = {
  puzzles: <path d="M4 8.5h4.2a2.4 2.4 0 1 1 4.6 0H17v4.2a2.4 2.4 0 1 1 0 4.6V20H4z" />,
  reports: <path d="M6 21V4M6 4.5h11.5l-2.8 4 2.8 4H6" />,
  lists: <path d="m3.5 6 1.5 1.5L7.5 5M3.5 12.5 5 14l2.5-2.5M3.5 19 5 20.5 7.5 18M11.5 6.5h9M11.5 13h9M11.5 19.5h9" />,
  live: (
    <>
      <circle cx="12" cy="12" r="1.6" fill="currentColor" />
      <path d="M8.3 15.7a5.2 5.2 0 0 1 0-7.4M15.7 8.3a5.2 5.2 0 0 1 0 7.4M5.3 18.7a9.5 9.5 0 0 1 0-13.4M18.7 5.3a9.5 9.5 0 0 1 0 13.4" />
    </>
  ),
  base: (
    <>
      <ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" />
      <path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8" />
    </>
  ),
  kit: (
    <>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
      <circle cx="16.8" cy="7.2" r="3.4" />
      <path d="m16.8 13.2 3.7 6.8h-7.4z" />
    </>
  ),
  warning: <path d="M12 4 2.8 20h18.4zM12 10v4.5M12 17.4v.1" />,
  ready: <path d="M4 10h16M9 3v4M15 3v4M7 5h10a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3zM9 14.8l2.2 2.2 4-4" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  search: (
    <>
      <circle cx="10.8" cy="10.8" r="6.3" />
      <path d="m15.6 15.6 4.9 4.9" />
    </>
  ),
  up: <path d="M12 19V5M6 11l6-6 6 6" />,
  down: <path d="M12 5v14M6 13l6 6 6-6" />,
  back: <path d="m14.5 5.5-6.5 6.5 6.5 6.5" />,
  open: <path d="m9.5 5.5 6.5 6.5-6.5 6.5" />,
  edit: <path d="M4 20l1-4.5L16 4.5a2.1 2.1 0 0 1 3 0l.5.5a2.1 2.1 0 0 1 0 3L8.5 19zM13.8 6.7l3.5 3.5" />,
  again: <path d="M20 11.5A8 8 0 1 0 18 17.3M20 5.5v6h-6" />,
  roll: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="4" />
      <path d="M8.8 8.8v.01M15.2 8.8v.01M12 12v.01M8.8 15.2v.01M15.2 15.2v.01" strokeWidth="2.6" />
    </>
  ),
  remove: <path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.8 12.5h9.4L17.5 7M10.2 11v5M13.8 11v5" />,
  add: <path d="M12 5v14M5 12h14" />,
  strike: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M6.5 6.5l11 11" />
    </>
  ),
  undo: <path d="M8.5 5 4 9.5 8.5 14M4.5 9.5h9.2a5.3 5.3 0 0 1 0 10.6H9" />,
  draft: <path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9-1.9 5.1-1.9-5.1L5 10.5l5.1-1.9zM18.5 16v4.5M16.2 18.2h4.6" />,
} satisfies Record<string, ReactNode>;

export type AdminIcon = keyof typeof ART;

export function Icon({ name }: { name: AdminIcon }) {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ART[name]}
    </svg>
  );
}
