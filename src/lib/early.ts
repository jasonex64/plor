// What a page is going to ask the API first, asked while its code is still on the way (docs/milestones/M46-faster-site.md): on a
// phone the code takes over a second to arrive, and the profile was asked for only after it, then the page's own data only after
// the profile. EARLY_SCRIPT runs in <head> as THEME_SCRIPT does (src/app/theme.ts) and keeps each request's answer to come under
// its address; the first call for that address takes it (src/lib/api-client.ts), so nothing else changes: a later call asks again.
import { PROTOCOL_VERSION } from "@/lib/protocol";

// The page's first reads, by its address, for a signed-in player and for a visitor. A page not here asks for the profile alone; an
// address outside the shell (a live room, About) for nothing. Each must be one its page reads as soon as it shows, or it is asked for twice.
const TODAY = ["/api/run", "/api/substrings", "/api/letter-values", "/api/feed/items"];
const SIGNED_IN: Record<string, string[]> = {
  "/": TODAY,
  "/friends": ["/api/board", "/api/leaderboard/today?game=offbeat", "/api/leaderboard?game=offbeat", "/api/friends"],
  "/groups": ["/api/groups"],
  "/live": ["/api/live/friends"],
  "/me": ["/api/me", "/api/shop"],
  "/missions": ["/api/missions"],
  "/play": ["/api/run", "/api/offbeat"],
  "/play2": ["/api/substrings"],
  "/play3": ["/api/letter-values"],
  "/shop": ["/api/shop"],
  "/streak": [],
};
const VISITOR: Record<string, string[]> = {
  "/": ["/api/guest/run", "/api/guest/substrings", "/api/guest/letter-values"],
  "/play": ["/api/guest/run"],
  "/play2": ["/api/guest/substrings"],
  "/play3": ["/api/guest/letter-values"],
};

type Early = Map<string, Promise<Response>>;
declare global {
  interface Window {
    plorEarly?: Early;
  }
}

// The headers api() sends, or a route refuses the request as an old page's. Signed in or not is read as SIGNED_IN_SCRIPT reads it
// (src/app/signed-in.ts), which has run by now. The empty catch only marks a request nobody took as seen: who takes it gets its error.
export const EARLY_SCRIPT = `(function(){var a=${JSON.stringify(SIGNED_IN)},v=${JSON.stringify(VISITOR)},p=location.pathname;if(!(p in a))return;var m=window.plorEarly=new Map();["/api/profile"].concat((document.documentElement.hasAttribute("data-signed-in")?a:v)[p]||[]).forEach(function(u){var r=fetch(u,{headers:{"x-protocol":"${PROTOCOL_VERSION}","content-type":"application/json"}});r.catch(function(){});m.set(u,r)})})()`;

// The answer to come for this address, once.
export function takeEarly(path: string): Promise<Response> | undefined {
  const early = globalThis.window?.plorEarly;
  const response = early?.get(path);
  early?.delete(path);
  return response;
}

// Forgets what the page didn't take when it first showed: read before anything the player then did, it would be out of date.
export function dropEarly(): void {
  window.plorEarly?.clear();
}
