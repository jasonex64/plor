import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // In development, Next.js's indicator sits bottom-left by default, over the phone's tab bar and the sidebar, and
  // takes their clicks (docs/milestones/M14-14a-1-shell.md, Evidence); top-right now holds the phone's gear
  // (docs/milestones/M14-14a-3b-settings.md). Top-left is the wordmark's, which takes no clicks
  // (next.config.js "devIndicators").
  devIndicators: { position: "top-left" },
  partialPrefetching: true,
  // Each page loads close to only its own styles: by default Turbopack merged every game's into one file that every page waited for
  // (next.config.js "cssChunking"; docs/milestones/M46-faster-site.md).
  experimental: { cssChunking: "graph" },
  // These routes read content files at request time, so the files must be in their server traces (next.config.js "output",
  // outputFileTracingIncludes). A day of Offbeat is built from the lists, with the bank's wording (M23 23e-1): drafted, changed and
  // approved by an admin, or filled in on the first read of a day nobody approved (src/game/fill-today.ts).
  outputFileTracingIncludes: {
    "/api/admin/puzzles/draft": ["./content/lists/*.json", "./content/bank.json"],
    "/api/admin/puzzles/clock": ["./content/lists/*.json", "./content/bank.json"],
    "/api/admin/puzzles/clock/approve": ["./content/lists/*.json", "./content/bank.json"],
    "/api/run": ["./content/lists/*.json", "./content/bank.json"],
    "/api/run/start": ["./content/lists/*.json", "./content/bank.json"],
    "/api/guest/run": ["./content/lists/*.json", "./content/bank.json"],
    "/api/guest/run/start": ["./content/lists/*.json", "./content/bank.json"],
    // The review of researched lists reads the lists' files and the bank's prompts (M23 23b-2).
    "/api/admin/lists": ["./content/lists/*.json", "./content/bank.json"],
  },
};

export default nextConfig;
