import type { Metadata } from "next";
import { PLANTED_NAME } from "./name";

// Planted's pages (docs/milestones/M36-36b-match.md): the live rooms' layout with Planted's name in the tab. The robots
// rule is the live pages' own (src/app/live/layout.tsx).
export const metadata: Metadata = { title: PLANTED_NAME };

export default function PlantedLayout({ children }: LayoutProps<"/live/planted">) {
  return children;
}
