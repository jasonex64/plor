import type { Metadata } from "next";
import { GAME_NAME } from "./name";

// The live rooms' pages (docs/milestones/M33-33b-rooms.md): full-window screens of their own, outside the shell, each
// on its game's own sheet (the crayon paper, src/app/live/crayon.tsx, or Planted's mat, src/app/live/planted/look.tsx), opened
// from the Live tab (docs/milestones/M33-33e-live-tab.md). A room is its players' own, so search engines are asked to stay out (`robots`,
// node_modules/next/dist/docs/01-app/03-api-reference/04-functions/generate-metadata.md).
export const metadata: Metadata = { title: GAME_NAME, robots: { index: false, follow: false } };

export default function LiveLayout({ children }: LayoutProps<"/live">) {
  return children;
}
