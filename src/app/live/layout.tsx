import type { Metadata } from "next";
import { Paper } from "./crayon";
import { GAME_NAME } from "./name";

// The live rooms' pages (docs/milestones/M33-33b-rooms.md): full-window screens of their own, outside the shell, opened
// from the Live tab (docs/milestones/M33-33e-live-tab.md). A room is its players' own, so search engines are asked to stay out (`robots`,
// node_modules/next/dist/docs/01-app/03-api-reference/04-functions/generate-metadata.md).
export const metadata: Metadata = { title: GAME_NAME, robots: { index: false, follow: false } };

export default function LiveLayout({ children }: LayoutProps<"/live">) {
  return <Paper>{children}</Paper>;
}
