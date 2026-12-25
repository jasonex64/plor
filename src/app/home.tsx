"use client";

// The frame every player page shares (src/app/(shell)/layout.tsx): the profile, loaded once, and the shell around the
// page (docs/milestones/M14-14a-1-shell.md), kept across navigations so a tab switch swaps only the page's own section
// (docs/milestones/M14-14b-6-feel-and-polish.md, design 1; Next.js, "Preserving UI state"). Each page wraps its section
// in Signed: sign-in, then picking a username, then the section: Today (Offbeat's banner and the feed), Friends, Groups
// or Me; Offbeat's game screen (docs/milestones/M14-14a-2b-game-screen.md); the streak's ranks (/streak,
// docs/milestones/M14-14b-2a-streak-ranks.md); the admin area (/admin/…, docs/milestones/M14-14b-2b-2-admin-build.md);
// or, on a group's invite link (/g/<code>), joining it; on a group's page
// (/groups/<id>), the group. Every step goes through the API; errors are shown to the player and never retried
// silently (DECISIONS.md: Error handling).
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Fragment,
  Suspense,
  createContext,
  use,
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { LIVE_GONE_SECONDS } from "@/config/tunables";
import { INVITE_CODE } from "@/friends/invite-code";
import { api } from "@/lib/api-client";
import type { ClockState } from "@/game/clock-state";
import type { Profile } from "@/lib/profile";
import { AdminArea, type AdminPage } from "./admin/admin-area";
import { Board } from "./board";
import { ButtonLink } from "./button-link";
import { PAYLOAD_VERSION, changesThread, useBoardChannel } from "./board-channel";
import { Feed } from "./feed";
import { FriendsList } from "./friends-list";
import { FrontPage } from "./front-page";
import { GroupPage, Groups } from "./groups";
import { PlaceStrip } from "./place-strip";
import { PlayerPage } from "./player";
import { Leaderboard, LeaderboardCard } from "./leaderboard";
import { MeStats } from "./me";
import { useMinWidth } from "./min-width";
import { errorText, messageForRedirect } from "./messages";
import { LiveStatus } from "./live-status";
import { FragmentsScreen } from "./fragments";
import { TiltScreen } from "./tilt";
import { OffbeatScreen } from "./offbeat";
import { SideColumn } from "./side-column";
import { TodayCards } from "./today-cards";
import { signInOpen } from "./sign-in-open";
import { LoadingStatus, PageSkeleton } from "./skeleton";
import { StreakRanks } from "./streak";
import { markSignedIn } from "./signed-in";
import { applyTheme } from "./theme";
import { ClockBar, MeAdminLink, Shell } from "./shell";
import { ShopScreen } from "./shop";
import styles from "./today.module.css";
import { UndoProvider } from "./undo";
import { LiveFriends } from "./live-friends";
import { useWhileVisible } from "./while-visible";
import { BACK } from "./slide";
import { PAGE_BACK } from "./page-back";
import kit from "./kit.module.css";
import { GAME, LETTER_VALUES, SUBSTRINGS } from "@/platform/game";

// GET /api/profile: signed out; signed in without a username yet; or signed in with the profile, which the settings
// sheet shows and Today and Me follow (docs/milestones/M14-14a-3b-settings.md), with the streak, which the shell shows as
// its rank (docs/milestones/M14-14b-2a-streak-ranks.md).
type Me =
  | { signedIn: false }
  | { signedIn: true; username: null; admin: boolean }
  | ({ signedIn: true; admin: boolean; streak: number; msToReset: number } & Profile);

// A player signed in with a username, as the pages inside Signed see them.
type Player = Extract<Me, { streak: number }>;

// The player's name as their comments show it: the display name, or the username without one (src/comments/comments.ts).
function nameOf(player: Player): string {
  return player.displayName ?? player.username;
}

// The pages without the friends feed's column: Today, the game screens and the admin area have their own, and a
// group's invite link is one decision, with nothing beside it (human, 2026-10-26: "Hide it there (Recommended)";
// docs/milestones/M14-14b-2c-review-items.md, answer 12); and the 404, which stands alone (docs/milestones/
// M14-14b-18-headings-today-invites-words.md, answer 11).
function feedBeside(path: string, lost: boolean): boolean {
  return !lost && path !== "/" && path !== GAME.path && path !== SUBSTRINGS.path && path !== LETTER_VALUES.path && !path.startsWith("/admin") && !INVITE_PATH.test(path);
}

// Google sign-in leaves the page and comes back to "/" (src/app/auth/callback/route.ts), so a group's invite link opened
// while signed out is remembered for that round trip in this tab's sessionStorage, as its
// path (M07 7b; M10 10b).
const PENDING_INVITE = "plor.pendingInvite";
const INVITE_PATH = /^\/g\/(.+)$/;

// How often a page that can be seen asks how many live rooms the player is asked into: whoever sent an invite counts as
// gone after as long (docs/milestones/M33-33f-friends-in-live.md, Numbers).
const INVITES_MS = LIVE_GONE_SECONDS * 1000;

// What the frame shares with the page inside it: the profile, null until it loads (or when loading it failed, loadError).
// requestsChanged: a friend request or a group invite was answered on the page, so the Friends and Groups tabs' counts are
// read again (M17 17a, D6; M37).
type FrameState = {
  me: Me | null;
  loadError: string | null;
  loadMe: () => void;
  timeUps: number;
  reloadStreak: () => void;
  requestsChanged: () => void;
  // A frame was bought on the page, so the shell reads the dabloons again (docs/milestones/M34-dabloons.md, 34d).
  dabloonsSpent: () => void;
  // An invite to a live room was ignored on the page, so the Live tab's number is read again (M33 33f).
  invitesChanged: () => void;
};
const FrameContext = createContext<FrameState | null>(null);

function useFrame(): FrameState {
  const frame = use(FrameContext);
  if (!frame) throw new Error("a player page rendered outside the frame (src/app/(shell)/layout.tsx)");
  return frame;
}

// For the sections inside Signed, which renders them only for a player with a username.
function usePlayer(): { player: Player; timeUps: number; reloadStreak: () => void; requestsChanged: () => void; dabloonsSpent: () => void; invitesChanged: () => void } {
  const { me, timeUps, reloadStreak, requestsChanged, dabloonsSpent, invitesChanged } = useFrame();
  if (!me?.signedIn || me.username === null) throw new Error("a player section rendered outside Signed");
  return { player: me, timeUps, reloadStreak, requestsChanged, dabloonsSpent, invitesChanged };
}

// The frame reads no address-bar hooks itself, so the page inside it is in the served HTML (Google's brand check, M02
// 2c) and Next.js can check its navigation is instant: a component that reads the address renders on the client up to
// its nearest Suspense boundary, and on a route with an unknown code or ID even usePathname waits for the request
// (node_modules/next/dist/docs/01-app/03-api-reference/04-functions/use-search-params.md, Prerendering; use-pathname.md,
// Cache Components). The parts that read it are FrameParts, behind their own boundary, and RedirectError, shown only
// on the client; what depends on the session waits inside Signed.
// lost: the 404 page's frame, where the address is no tab's page, whatever it starts with (14b-16 review).
export function Frame({ children, lost = false }: { children: ReactNode; lost?: boolean }) {
  const [me, setMe] = useState<Me | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  // When the daily reset comes, as a moment, from each profile the server sends: a profile changed here (a setting saved)
  // keeps the moment it was read with.
  const [resetAt, setResetAt] = useState<number | null>(null);
  const read = useCallback((profile: Me) => {
    setMe(profile);
    setResetAt(profile.signedIn && profile.username !== null ? Date.now() + profile.msToReset : null);
  }, []);
  const loadMe = useCallback(() => {
    api<Me>("/api/profile", { method: "GET" }).then(read, (err) => setLoadError(errorText(err)));
  }, [read]);
  useEffect(loadMe, [loadMe]);
  // Again once the game screen's Start begins today's run, which counts in the streak at once
  // (docs/milestones/M14-14b-2a-streak-ranks.md). A failure here is shown beside the page, not instead of it: the
  // run's question is already being timed (14b-2a review).
  const [streakError, setStreakError] = useState<string | null>(null);
  // Counts the times the clock bar saw a question's time run out away from the game screen. The database decides a
  // timeout when the run is next read (src/game/status.ts), so the parts of the page that wait for the run to be over
  // read it again then (docs/milestones/M14-14b-2c-review-items.md, items 6 and 46).
  const [timeUps, setTimeUps] = useState(0);
  const timeUp = useCallback(() => setTimeUps((n) => n + 1), []);
  // Counts the friend requests answered on the page: FrameParts reads the Friends tab's count again at each.
  const [requestsVersion, setRequestsVersion] = useState(0);
  const requestsChanged = useCallback(() => setRequestsVersion((n) => n + 1), []);
  const [purchases, setPurchases] = useState(0);
  const dabloonsSpent = useCallback(() => setPurchases((n) => n + 1), []);
  const [invitesVersion, setInvitesVersion] = useState(0);
  const invitesChanged = useCallback(() => setInvitesVersion((n) => n + 1), []);
  const reloadStreak = useCallback(() => {
    setStreakError(null);
    api<Me>("/api/profile", { method: "GET" }).then(read, (err) => setStreakError(errorText(err)));
  }, [read]);
  // Signed out, or before a username, no theme is picked, and this browser's copy is cleared (the copy itself is
  // re-applied on every page by KeepTheme, src/app/keep-theme.tsx). Signed in, the settings sheet, which the shell
  // always holds, applies the theme it shows: the account's, or the one being saved, so a profile reload or another
  // setting's reply landing mid-save doesn't put the page back (docs/milestones/M14-14b-2c-review-items.md, item 33).
  const accountTheme = me?.signedIn === true && me.username !== null;
  useLayoutEffect(() => {
    if (me && !accountTheme) applyTheme(null);
  }, [me, accountTheme]);
  // The streak again at the daily reset, a day over and a new one begun, with the tab still open
  // (docs/milestones/M14-14b-19-controls-layout-and-state.md; 14b-18, answer 16). Each read brings the next reset.
  useEffect(() => {
    if (resetAt === null) return;
    const timer = setTimeout(reloadStreak, resetAt - Date.now());
    return () => clearTimeout(timer);
  }, [resetAt, reloadStreak]);
  // The sign-in mark, from the profile once it's read (src/app/signed-in.ts).
  useLayoutEffect(() => {
    if (me) markSignedIn(me.signedIn);
  }, [me]);

  const player = me?.signedIn && me.username !== null ? me : null;
  return (
    <FrameContext value={{ me, loadError, loadMe, timeUps, reloadStreak, requestsChanged, dabloonsSpent, invitesChanged }}>
      {/* The page's one "Loading", for every skeleton in it (src/app/skeleton.tsx). */}
      <LoadingStatus>
        {/* Around the feed's column too, which holds comments (14b-6b). */}
        <UndoProvider>
          <Suspense fallback={null}>
            <FrameParts
              lost={lost}
              signedIn={me?.signedIn === true}
              player={player}
              timeUp={timeUp}
              timeUps={timeUps}
              streakError={streakError}
              requestsVersion={requestsVersion}
              invitesVersion={invitesVersion}
              shell={({ requests, groupInvites, roomInvites }) =>
                player && (
                  <Shell
                    requests={requests}
                    groupInvites={groupInvites}
                    roomInvites={roomInvites}
                    dabloonChanges={timeUps + purchases}
                    lost={lost}
                    admin={player.admin}
                    profile={player}
                    streak={player.streak}
                    onChanged={loadMe}
                    // The updater form: a profile reload landing while a setting saves isn't overwritten by this render's
                    // copy (docs/milestones/M14-14b-2c-review-items.md, item 29).
                    onSettings={(settings) => setMe((m) => (m?.signedIn && m.username !== null ? { ...m, settings } : m))}
                    onSignedOut={() => setMe({ signedIn: false })}
                  />
                )
              }
            />
          </Suspense>
          {children}
        </UndoProvider>
      </LoadingStatus>
    </FrameContext>
  );
}

// The frame's parts that read the address: the shell (its current tab), the clock bar away from the game screen, the
// friends feed's column, the invite remembered across a Google sign-in, and the counts on the Friends, Groups and Live tabs,
// read on each page (docs/milestones/M17-profiles-and-friend-requests.md, 17a; answer 14, D6).
function FrameParts({ lost, signedIn, player, timeUp, timeUps, streakError, requestsVersion, invitesVersion, shell }: {
  lost: boolean;
  signedIn: boolean;
  player: Player | null;
  timeUp: () => void;
  timeUps: number;
  streakError: string | null;
  requestsVersion: number;
  invitesVersion: number;
  shell: (waiting: { requests: number; groupInvites: number; roomInvites: number }) => ReactNode;
}) {
  const path = usePathname();
  const router = useRouter();
  // From 1200px the other player pages show the friends feed in the right column (FriendsFeed).
  const feedColumn = useMinWidth(1200);
  // Back from Google with an invite pending: go back to its page. On an invite page the remembered one is spent, so
  // a code kept for a Google round trip that was cancelled doesn't send the player back here from the next visit to
  // "/". Storage that can't be read holds nothing, because the write before leaving for Google would have failed and
  // been shown to the player.
  const onInvite = INVITE_PATH.test(path);
  useEffect(() => {
    if (!signedIn) return;
    let pending: string | null;
    try {
      pending = window.sessionStorage.getItem(PENDING_INVITE);
      window.sessionStorage.removeItem(PENDING_INVITE);
    } catch {
      return;
    }
    const code = pending && !onInvite ? INVITE_PATH.exec(pending)?.[1] : undefined;
    if (pending && code && INVITE_CODE.test(code)) router.replace(pending);
  }, [onInvite, signedIn, router]);

  const [waiting, setWaiting] = useState({ requests: 0, groupInvites: 0 });
  const [requestsError, setRequestsError] = useState<string | null>(null);
  const playing = player !== null;
  // Again on each page (path) and after a request is answered on one (requestsVersion); no live nudge (answer 14).
  useEffect(() => {
    if (!playing) return;
    api<{ count: number; groupInvites: number }>("/api/friends/requests/count", { method: "GET" }).then(
      (r) => {
        setWaiting({ requests: r.count, groupInvites: r.groupInvites });
        setRequestsError(null);
      },
      (err) => setRequestsError(errorText(err)),
    );
  }, [playing, path, requestsVersion]);
  // The Live tab's: again on each page and after one is ignored, and while the page can be seen, as an invite is only
  // worth something now.
  const [roomInvites, setRoomInvites] = useState(0);
  const [invitesError, setInvitesError] = useState<string | null>(null);
  const readInvites = useCallback(() => {
    void path;
    void invitesVersion;
    api<{ count: number }>("/api/live/invites/count", { method: "GET" }).then(
      (r) => {
        setRoomInvites(r.count);
        setInvitesError(null);
      },
      (err) => setInvitesError(errorText(err)),
    );
  }, [path, invitesVersion]);
  useWhileVisible(readInvites, INVITES_MS, playing);

  if (!player) return null;
  return (
    <>
      {shell({ ...waiting, roomInvites })}
      {requestsError && <p role="alert">{requestsError}</p>}
      {invitesError && <p role="alert">{invitesError}</p>}
      {/* Away from the game screen, a question left in play keeps its clock in view (M14 L18). */}
      {path !== GAME.path && <ClockBar onTimeUp={timeUp} />}
      {streakError && <p role="alert">{streakError}</p>}
      {feedBeside(path, lost) && feedColumn && <FriendsFeed username={player.username} name={nameOf(player)} timeUps={timeUps} />}
    </>
  );
}

// Around each page's own section: sign-in, then picking a username, then the section. The profile is read on the
// client, so the served HTML holds the skeleton here.
// signedOut: what a signed-out visitor sees in place of the sign-in: the guest game on its route, the front page's
// PlayFirst, or a group invite's InviteSignedOut (docs/milestones/M18-guest-play.md, Design, "What a guest can reach").
export function Signed({ children, signedOut }: { children: ReactNode; signedOut?: ReactNode }) {
  const { me, loadError, loadMe } = useFrame();
  if (loadError) return <p role="alert">{loadError}</p>;
  // Only until the profile first loads (a page opened from its address); afterwards the frame keeps it.
  if (!me) return <PageSkeleton />;
  if (!me.signedIn)
    return (
      <>
        <RedirectError />
        {signedOut ?? <SignIn onSignedIn={loadMe} />}
      </>
    );
  if (me.username === null) return <PickUsername onDone={loadMe} />;
  return children;
}

// The front page for a signed-out visitor: play first, sign in second (human, 2026-11-11: "Play first, sign in second
// (Recommended)"; docs/milestones/M18-guest-play.md, Answers, 26). The games' tiles from the guest's own runs, then what an
// account adds, with the link to sign in (docs/milestones/M27-front-page.md, 27b; src/app/front-page.tsx). The sign-in form
// shows at the address every "Sign in" goes to (M18, answers 32 and 33), first on the page, above the tiles, so a visitor
// sent here to sign in meets it at once; it then holds the page's one raised button (M20, answer 47).
const intoView = (form: HTMLDivElement | null) => form?.scrollIntoView({ block: "nearest" });

export function PlayFirst() {
  const { loadMe } = useFrame();
  const open = signInOpen(useSearchParams());
  const [day, setDay] = useState(0);
  const nextDay = useCallback(() => setDay((d) => d + 1), []);
  return (
    <>
      {open && (
        // The link to here is far down a phone's page, and Next keeps the scroll while any of the page is in view
        // (node_modules/next/dist/docs/01-app/03-api-reference/02-components/link.md, `scroll`), so the form brings itself into view.
        <div ref={intoView} className={styles.signIn}>
          <SignIn onSignedIn={loadMe} />
        </div>
      )}
      <FrontPage signInOpen={open} day={day} onDayOver={nextDay} />
    </>
  );
}

// A group's invite link for a signed-out visitor: sign-up first, then a way to play today's game as a guest, on the
// front page (docs/milestones/M18-guest-play.md, answer 10; Design, "The peek and pages"). The same SignIn, so a Google
// sign-in still comes back to the invite (PENDING_INVITE).
export function InviteSignedOut() {
  const { loadMe } = useFrame();
  return (
    <>
      <SignIn onSignedIn={loadMe} />
      <p>
        <ButtonLink href="/">Play today&apos;s game as a guest</ButtonLink>
      </p>
    </>
  );
}

// A sign-in that came back with an error (src/app/auth/callback/route.ts), above the sign-in it failed.
function RedirectError() {
  const redirectError = useSearchParams().get("error");
  return redirectError && <p role="alert">{messageForRedirect(redirectError)}</p>;
}

// Each page's section, with what it needs from the player.
export function TodayTab() {
  const { player, timeUps } = usePlayer();
  return <Today username={player.username} name={nameOf(player)} timeUps={timeUps} />;
}

export function FriendsTab() {
  const { requestsChanged } = usePlayer();
  return <Friends onRequestsChanged={requestsChanged} />;
}

// The Live tab's part for a player signed in: the friends in a room now (docs/milestones/M33-33f-friends-in-live.md).
export function FriendsInRooms() {
  const { invitesChanged } = usePlayer();
  return <LiveFriends onInvitesChanged={invitesChanged} />;
}

export function MeTab() {
  const { player, timeUps } = usePlayer();
  return (
    <>
      {/* Only the stats (L45); the account is in the settings sheet (14a-3b). */}
      <MeStats timeUps={timeUps} />
      {player.admin && <MeAdminLink />}
    </>
  );
}

// Tilt's screen, likewise.
export function TiltTab() {
  const { player, reloadStreak } = usePlayer();
  return <TiltScreen username={player.username} name={nameOf(player)} onStarted={reloadStreak} />;
}

// Fragments' screen, as the game tab is Offbeat's.
export function FragmentsTab() {
  const { player } = usePlayer();
  return <FragmentsScreen username={player.username} name={nameOf(player)} />;
}

export function GameTab() {
  const { player, reloadStreak } = usePlayer();
  return <OffbeatScreen username={player.username} name={nameOf(player)} onStarted={reloadStreak} />;
}

// The detail pages' way back up, which slides back (docs/milestones/M14-14b-6-feel-and-polish.md, 14b-6e, answer 25),
// as the game screen's "‹ Today" does. Drawn in the shell's place for it, on the heading's line, so the page's first card
// starts where every tab's does (docs/milestones/M20-design-rules-and-clean-up.md, answer 44). Only signed in, so only
// in the browser, where that place is already in the document.
function BackTo({ href, children }: { href: string; children: ReactNode }) {
  return createPortal(
    <ButtonLink href={href} transitionTypes={BACK}>
      <span aria-hidden="true">‹ </span>
      {children}
    </ButtonLink>,
    document.getElementById(PAGE_BACK)!,
  );
}

export function StreakTab() {
  const { player } = usePlayer();
  return (
    <>
      <BackTo href="/me">Me</BackTo>
      <StreakRanks days={player.streak} />
    </>
  );
}

export function ShopTab() {
  const { player, dabloonsSpent } = usePlayer();
  // No way back to Me above it: the Shop is a place of its own, in the sidebar and behind the coin (M34 34f).
  return <ShopScreen name={nameOf(player)} onBought={dabloonsSpent} />;
}

export function AdminTab({ page }: { page: AdminPage }) {
  const { player } = usePlayer();
  return <AdminArea page={page} admin={player.admin} />;
}

export function GroupTab({ id }: { id: string }) {
  const { player, timeUps } = usePlayer();
  return (
    <>
      <BackTo href="/groups">Groups</BackTo>
      <GroupPage id={id} username={player.username} name={nameOf(player)} timeUps={timeUps} />
    </>
  );
}

// The Groups tab: the player's default group, or Create (docs/milestones/M24-groups-tab-and-favourites.md, 24b).
export function GroupsTab() {
  const { player, timeUps, requestsChanged } = usePlayer();
  return <Groups username={player.username} name={nameOf(player)} timeUps={timeUps} onInvitesAnswered={requestsChanged} />;
}

// A player's profile, opened from Find a player or a friend's row (docs/milestones/M17-profiles-and-friend-requests.md,
// 17b, E6). The page starts again for each name.
export function PlayerTab({ username }: { username: string }) {
  const { requestsChanged } = usePlayer();
  return (
    <>
      <BackTo href="/friends">Friends</BackTo>
      <PlayerPage key={username} username={username} onRequestsChanged={requestsChanged} />
    </>
  );
}

function SignIn({ onSignedIn }: { onSignedIn: () => void }) {
  // An invite page's own path, remembered across a Google sign-in (PENDING_INVITE).
  const path = usePathname();
  const returnTo = INVITE_PATH.test(path) ? path : undefined;
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function sendCode(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api("/api/auth/email", { method: "POST", body: { email } });
      setSentTo(email);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  // The emailed code, not a link: mail scanners open links and use them up (docs/milestones/M02-2f-cleanup.md, A3).
  async function verify(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api("/api/auth/email/verify", { method: "POST", body: { email: sentTo, code } });
      onSignedIn();
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  }

  async function google() {
    setBusy(true);
    setError(null);
    try {
      const { url } = await api<{ url: string }>("/api/auth/google", { method: "POST" });
      if (returnTo) window.sessionStorage.setItem(PENDING_INVITE, returnTo);
      window.location.assign(url);
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  }

  if (sentTo) {
    return (
      <form onSubmit={verify}>
        <h2>Enter your code</h2>
        <p>We sent a sign-in code to {sentTo}.</p>
        <label>
          Code
          <input required inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value)} />
        </label>
        <button type="submit" className={kit.primary} disabled={busy}>
          Sign in
        </button>{" "}
        {/* Back to the email step, to fix a mistyped address (docs/milestones/M12-account.md, A6). */}
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            setSentTo(null);
            setCode("");
            setError(null);
          }}
        >
          Use a different email
        </button>
        {error && <p role="alert">{error}</p>}
      </form>
    );
  }
  return (
    <section>
      {/* Not "Sign in to play": play needs no account (docs/milestones/M18-guest-play.md, answer 26). */}
      <h2>Sign in</h2>
      <button type="button" onClick={google} disabled={busy}>
        Continue with Google
      </button>
      <form onSubmit={sendCode}>
        <label>
          Email
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <button type="submit" className={kit.primary} disabled={busy}>
          Email me a sign-in code
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
    </section>
  );
}

function PickUsername({ onDone }: { onDone: () => void }) {
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api("/api/profile", { method: "POST", body: { username } });
      onDone();
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save}>
      <h2>Pick a username</h2>
      <p>Your friends will see it. You can change it later in Settings.</p>
      <label>
        Username
        <input
          required
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          value={username}
          onChange={(e) => setUsername(e.target.value.toLowerCase())}
        />
      </label>
      <button type="submit" className={kit.primary} disabled={busy}>
        Save
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}

// Today (docs/milestones/M14-14a-2a-today.md): the games' cards, which link to their game screens (14a-2b; M16 16f-2),
// the one leaderboard card and the feed;
// from 768px the live board too (L42), and from 1200px the board and the card in the right column (SideColumn). The page listens to
// the board's channel for the feed's nudges (M08 8d, M11 11b); from 768px the board brings its own.
function Today({ username, name, timeUps }: { username: string; name: string; timeUps: number }) {
  const [runOver, setRunOver] = useState(false);
  const [commentsNudge, setCommentsNudge] = useState(0);
  const nudgeComments = useCallback(() => setCommentsNudge((n) => n + 1), []);
  const channel = useBoardChannel({
    joined: nudgeComments,
    changed: (message) => {
      if (message.v !== PAYLOAD_VERSION) console.error("board message with unknown version", message.v);
      if (changesThread(message, "feed")) nudgeComments();
    },
  });
  // Count resets: at midnight Pacific every section that shows a day starts again, from the server's new day (M11 H6).
  // The run itself is played on the game screen, which keeps a game in play to its end.
  const [day, setDay] = useState(0);
  const nextDay = useCallback(() => setDay((d) => d + 1), []);

  const wide = useMinWidth(768);

  return (
    <div className={styles.today}>
      <div className={styles.game}>
        <TodayCards day={day} timeUps={timeUps} onOver={setRunOver} onDayOver={nextDay} />
        {/* Read again when the day turns, a run times out or the player's run ends (M20 20n-6b). */}
        <PlaceStrip key={`place-${day}-${timeUps}-${runOver}`} />
      </div>
      {/* The circle is from 768px only: the feed is endless, so on phones the leaderboard card is off Today (M16 16f-5, the
          human's answer 19). */}
      {wide && (
        <SideColumn label="Your circle" inPlace className={styles.side}>
          <Board key={`board-${day}`} betterWithFriends={false} />
          <LeaderboardCard key={`card-${day}`} />
        </SideColumn>
      )}
      <div className={styles.feed}>
        <LiveStatus channel={channel} />
        <Feed key={`feed-${day}`} username={username} name={name} runOver={runOver} nudge={commentsNudge} />
      </div>
    </div>
  );
}

// The friends feed in the right column of every player page but Today and the game screen, which have their own
// (docs/milestones/M14-14b-2b-1-shell.md, criterion 2; human, 2026-10-26: "The friends feed everywhere (Recommended)").
// As on Today: read again from the top when today's run is over, nudged by the board's channel (M08 8d), and started again
// at midnight Pacific (M11 H6), from the run's state.
function FriendsFeed({ username, name, timeUps }: { username: string; name: string; timeUps: number }) {
  const [day, setDay] = useState(0);
  const [run, setRun] = useState<{ over: boolean; msToReset: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Read again on the new day and when the clock bar's time runs out (the frame's timeUps), so the feed opens once the run
  // is over, whichever page the player is on.
  useEffect(() => {
    type RunResponse = { run: Pick<ClockState, "status" | "msToReset"> } | { run: null; msToReset: number };
    api<RunResponse>("/api/run", { method: "GET" }).then(
      (r) => {
        setRun(r.run ? { over: r.run.status === "over", msToReset: r.run.msToReset } : { over: false, msToReset: r.msToReset });
        setError(null);
      },
      (err) => setError(errorText(err)),
    );
  }, [day, timeUps]);
  useEffect(() => {
    if (!run) return;
    const timer = setTimeout(() => setDay((d) => d + 1), run.msToReset);
    return () => clearTimeout(timer);
  }, [run]);
  const [nudge, setNudge] = useState(0);
  const nudgeFeed = useCallback(() => setNudge((n) => n + 1), []);
  const channel = useBoardChannel({
    joined: nudgeFeed,
    changed: (message) => {
      if (message.v !== PAYLOAD_VERSION) console.error("board message with unknown version", message.v);
      if (changesThread(message, "feed")) nudgeFeed();
    },
  });

  return (
    <SideColumn label="Friends feed">
      <LiveStatus channel={channel} />
      {error && <p role="alert">{error}</p>}
      {run && <Feed key={`feed-${day}`} username={username} name={name} runOver={run.over} nudge={nudge} />}
    </SideColumn>
  );
}

// Friends (M14 14a-1): the live board and the friends leaderboard, moved from the home page, then the friends list
// (human, 2026-10-25: "friends list should be in the friends tab"; "Below the boards (Recommended)";
// docs/milestones/M14-14a-3b-settings.md). With no game on the page,
// the time to the reset comes from the run's state, and the boards start again at midnight Pacific (M11 H6).
function Friends({ onRequestsChanged }: { onRequestsChanged: () => void }) {
  const [day, setDay] = useState(0);
  // Held in an object, so each answer starts the timer again even when it repeats the last (0 right at midnight), and
  // the next reset still fires (14b-2c-1, item 5).
  const [reset, setReset] = useState<{ ms: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Counts the changes made in the friends list (a request answered, a friend removed or blocked): the board starts
  // again at each, so a blocked player leaves it at once (docs/milestones/M17-profiles-and-friend-requests.md, 17a, D5).
  const [changes, setChanges] = useState(0);
  // Today's place strip opens the leaderboard on a game: /friends?board=<game> (M20 20n-6b, answer 92).
  const opensOn = useSearchParams().get("board");
  const router = useRouter();
  useEffect(() => {
    api<{ run: { msToReset: number } } | { run: null; msToReset: number }>("/api/run", { method: "GET" }).then(
      (r) => setReset({ ms: r.run ? r.run.msToReset : r.msToReset }),
      (err) => setError(errorText(err)),
    );
  }, [day]);
  useEffect(() => {
    if (reset === null) return;
    const timer = setTimeout(() => setDay((d) => d + 1), reset.ms);
    return () => clearTimeout(timer);
  }, [reset]);

  return (
    <Fragment key={day}>
      {error && <p role="alert">{error}</p>}
      <Board key={changes} betterWithFriends />
      <Leaderboard title="Friends leaderboard" path="/api/leaderboard" todayPath="/api/leaderboard/today" opensOn={opensOn} onPick={() => router.replace("/friends", { scroll: false })} />
      <FriendsList
        onRequestsChanged={() => {
          setChanges((n) => n + 1);
          onRequestsChanged();
        }}
      />
    </Fragment>
  );
}
