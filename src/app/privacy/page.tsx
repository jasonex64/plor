import type { Metadata } from "next";
import { GAME } from "@/platform/game";
import { ButtonLink } from "../button-link";

export const metadata: Metadata = { title: "Plor privacy policy" };

// The privacy page Google brand verification asks for (M02 ticket, 2c; D5). Every statement here must match what
// the code and the services actually do; the facts the human chose (contact, minimum age, AI use) are in the
// ticket's Numbers table. Update "Last updated" whenever the text changes.
export default function Privacy() {
  return (
    <main className="reading">
      <h1>Plor privacy policy</h1>
      <p>Last updated: 2026-12-25</p>
      <p>
        Plor (plor.app) is a small daily word game. This page says what we keep about you, why, and how to have it
        deleted. Questions: <a href="mailto:privacy@plor.app">privacy@plor.app</a>.
      </p>

      <h2>What we keep</h2>
      <ul>
        <li>
          <strong>Your account:</strong> your email address, the username you pick, your display name and bio if you set them, and your settings (Skip the game
          screen, your theme). If you sign in with Google,
          Google also shares your name, and your profile picture if you have one; they are stored with your
          account. Plor doesn&apos;t show or use them.
        </li>
        {/* "Your games" and the guest item's "kept with your run": docs/milestones/M23-23f-the-switch.md, answer 76 (the
            human, 2026-12-01: the wording is the agent's to write). What is stored: private.clock_answer, missed_answer,
            round_word, round_reject and letter_guess; docs/milestones/M28-letter-values.md, 28d, for Tilt's words here and its notes
            below. */}
        <li>
          <strong>Your games:</strong> each day you play, the answers you gave and when. In {GAME.name}, also how rare each
          answer was and the time and points it earned; if you type an answer that isn&apos;t on our list, we keep what
          you typed (up to 40 characters) so a person can review it. In Fragments, a word that isn&apos;t accepted
          isn&apos;t kept, only when you tried it. In Tilt, a word that isn&apos;t accepted isn&apos;t kept at all.
        </li>
        {/* The next two, the guest cookie under "Sign-in cookies" and Cloudflare below: docs/milestones/M18-guest-play.md,
            "Privacy page draft" (approved 2026-11-13); the guest item's run-keeping words: docs/milestones/M19-pre-beta-fixes.md,
            answer 16 (approved 2026-11-13). */}
        <li>
          <strong>Playing without an account:</strong> you can play a day&apos;s game as a guest. While you play, a
          cookie holds a random code so the game knows which run is yours; it is not an account and has no name.
          Your answers are kept with your run, with nothing that says who you are. Your run is kept until that day ends, so you can see your result again, and is then deleted,
          finished or not. Text you type that isn&apos;t on our list isn&apos;t kept. A guest has no streak, points or history;
          making an account starts fresh.
        </li>
        <li>
          <strong>The bot check:</strong> when a guest presses Start, or makes or joins a live room, Cloudflare Turnstile checks that a person, not a
          program, is there. For that, your browser loads a script from Cloudflare, which sees your IP address and
          details of your browser. Plor gets back only whether the check passed.
        </li>
        {/* Live rooms: docs/milestones/M33-33b-rooms.md, acceptance criterion 7; sentences and words: docs/milestones/M36-36b-match.md. */}
        <li>
          <strong>Live rooms:</strong> when you make or join a room, with an account or without one, we keep the name you
          type, your drawing, your messages, and the categories, answers, sentences, words and moves you make in a game there, and show them to the people in that room; with an account, your username
          too. A cookie holds a random code for a day so you can come back to your seat. Once nobody has been in a room for
          a day, it is deleted with everything in it, the next time anyone makes a room. One thing stays: a category you make up for
          Biggest Fan, with how often it was written and picked and nothing that says who wrote it, so we can add the good ones to the game. We also count recent rooms made and
          codes tried by a scrambled form of your IP address, never the address itself.
        </li>
        {/* docs/milestones/M33-33f-friends-in-live.md, acceptance criterion 7. */}
        <li>
          <strong>Live rooms and your friends:</strong> with an account, your friends can see when you are in a live room and
          can join it, and people in a room can invite their friends and the members of their groups. An invite is deleted with its room. We
          keep how each match you play to the end went: your place, how many played and when. You and your friends see how many you
          have played and won, and it goes when your account does.
        </li>
        <li>
          <strong>Your friends:</strong> who you are friends with. Your friends can see your username and your display
          name if you set one.
        </li>
        {/* The next three: docs/milestones/M17-profiles-and-friend-requests.md, "17c design", Privacy page (answer 33); the friend count: docs/milestones/M29-declutter.md. */}
        <li>
          <strong>Your profile and who can find it:</strong> any signed-in player can look you up by your exact
          username (not by display name or part of a username) and open your profile. A signed-in player who isn&apos;t
          your friend sees your username, your display name and bio if you set them, how many friends you have (not who),
          your points, days played and streaks, and your best and average results in the daily game. Your friends also see when you started playing, your
          calendar of days played this month and a chart of your last 7 days. Nobody who is signed
          out can see a profile. If you change your username, the old one still opens your profile for 30 days and no
          one else can take it; if you delete your account in that time, the old username is freed at once.
        </li>
        <li>
          <strong>Friend requests and blocks:</strong> we keep the friend requests you send and receive, and the players
          you block. Blocking someone ends any friendship with them, stops their requests and group invites reaching you, and makes your
          profile and username show nothing to them. You and they stop seeing each other&apos;s comments and reactions,
          though results on a shared group&apos;s board still show. They are not told. You can unblock someone from a
          list in Settings.
        </li>
        <li>
          <strong>Lookup counts:</strong> to stop anyone listing usernames, we count how many times each signed-in
          player looks up a username that isn&apos;t their own or a friend&apos;s, and how many friend requests, profile
          reports and group invites to players who aren&apos;t their friends they send, in an hour. We count by a scrambled form of your account&apos;s ID. An entry stops counting after an
          hour, and is deleted the next time anyone&apos;s lookup is counted after that.
        </li>
        <li>
          <strong>Your groups:</strong> which groups you are in, and the comments and reactions you post in them.
          Everyone in a group, friends or not, can see your username and display name, your points for the week, and
          your comments and reactions in that group. Anyone signed in who opens a group&apos;s invite link sees its
          name. We also keep the group invites you send and receive until they are answered: the player you invite sees the
          group&apos;s name and yours, and nobody joins a group without choosing to.
        </li>
        {/* docs/milestones/M34-dabloons.md, 34b: private.dabloon_ledger and private.dabloon_seen; 34d: private.dabloon_purchase
            and private.profile.frame. */}
        <li>
          <strong>Your dabloons:</strong> each time you earned some, how many, what for and for which day, and which of
          them we have already shown you; and each frame you bought with them, its price and when. Only you can see your
          total. The frame you wear shows round your name to everyone who can see you on a leaderboard or open your profile.
        </li>
        <li>
          <strong>Deleted comments:</strong> if an admin deletes one of your comments after it was reported, we keep
          its text, and which admin deleted it, until you delete your account.
        </li>
        {/* docs/milestones/M39-report-a-profile.md: private.profile_report and private.profile_decision. */}
        <li>
          <strong>Reported profiles:</strong> if you report a player&apos;s profile, we keep that you did until an admin has
          looked at it; the player isn&apos;t told. An admin can clear a reported profile&apos;s display name and bio. We keep what
          they said, what was decided and which admin decided it, until that player deletes their account.
        </li>
        <li>
          <strong>Sign-in cookies:</strong> they keep you signed in. Also the guest cookie above, which lasts until you
          close the browser, and the live rooms&apos; cookie, which lasts a day. Plor has no ads, no analytics and no tracking cookies.
        </li>
        <li>
          <strong>Your theme, in this browser:</strong> a copy of the theme you picked, kept in this browser&apos;s
          storage so pages open in it straight away. Signing out removes it.
        </li>
        <li>
          <strong>Your Tilt notes, in this browser:</strong> the numbers you mark on letters, kept in this browser&apos;s
          storage until you mark another day&apos;s. They are never sent to us.
        </li>
        <li>
          <strong>Sign-in attempts:</strong> to stop anyone guessing sign-in codes or flooding sign-in, we count recent
          attempts by a scrambled form of your IP address and email address, never the addresses themselves. An
          attempt stops counting after an hour or less, and is deleted the next time anyone signs in after that.
        </li>
        <li>
          <strong>Technical logs:</strong> our providers keep logs, which can include your email address, your IP
          address and when you signed in, to run and protect the service.
        </li>
      </ul>

      <h2>How we use it</h2>
      <ul>
        <li>To sign you in, run the game and show your results.</li>
        <li>
          To make better puzzles: we look at answers and unlisted answers across all players, without emails or
          usernames, including by giving those statistics to AI tools that help write puzzles.
        </li>
        <li>We never sell your data and never use it for advertising.</li>
      </ul>

      <h2>Who handles it for us</h2>
      <ul>
        <li>Supabase: database and sign-in, in the United States.</li>
        <li>Vercel: hosts the website; Plor&apos;s servers run in the United States.</li>
        <li>Resend: sends the sign-in emails, so it sees your email address.</li>
        <li>An email forwarding service: passes mail sent to privacy@plor.app on to us.</li>
        <li>Google: only if you choose to sign in with Google.</li>
        <li>Cloudflare: the bot check when a guest starts a game or enters a live room.</li>
      </ul>

      <h2>Keeping and deleting</h2>
      <p>
        We keep your account and games until you delete them. You can delete your account yourself in Settings (the
        gear): it removes your account together with all your games, unlisted answers, points, dabloons, comments, reactions,
        reports, friends, friend requests, blocks and any old username held for you, straight away. A group you made stays with its other members, and an answer we added
        to a list after players typed it stays in the game, without your name. For anything else, email{" "}
        <a href="mailto:privacy@plor.app">privacy@plor.app</a> from the address you sign in with. Our providers&apos;
        logs are not part of your account and expire on their own schedules.
      </p>

      <h2>Children</h2>
      <p>Plor is not for children under 13. If you are under 13, please don&apos;t sign up.</p>

      {/* Credits for the answer database's sources (docs/milestones/M13-13a-the-base.md; SOURCES.md, M13 D2): CC BY
          asks for attribution; CC0 asks for none, and Plor names those sources anyway. A source is listed once
          its data is in the game: Catalogue of Life joins when it's used. LDNOOBW (13b) is CC BY too. */}
      <h2>Data sources</h2>
      <p>The answers Plor accepts are built partly from these open data sets:</p>
      <ul>
        <li>
          <a href="https://www.wikidata.org/">Wikidata</a> (CC0).
        </li>
        <li>
          <a href="https://github.com/globalwordnet/english-wordnet">Open English WordNet</a>, 2025 Edition, adapted: Plor normalizes its words and links them to the other sets (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>).
        </li>
        <li>
          <a href="https://fdc.nal.usda.gov/">USDA FoodData Central</a>, SR Legacy (CC0).
        </li>
      </ul>
      <p>
        To find words to keep out of the game, Plor checks its word lists against the English list of{" "}
        <a href="https://github.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words">
          List of Dirty, Naughty, Obscene and Otherwise Bad Words
        </a>{" "}
        (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>).
      </p>

      <h2>Changes</h2>
      <p>If this page changes, the date at the top changes too.</p>

      <p>
        <ButtonLink href="/">Back to Plor</ButtonLink>
      </p>
    </main>
  );
}
