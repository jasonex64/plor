// M27 27c: the signed-out page as a landing page, a mock. node build.mjs <snapshot folder> <repo> <out.html>
// The snapshot folder holds front.json and live.json: plor.app's own signed-out pages (their HTML and style rules), so the
// tiles, buttons and cards here are the site's real ones. Only what this file adds under "lp-" is new.
import { readFileSync as R, writeFileSync as W } from "node:fs";
import { join } from "node:path";
const [snap, repo, out] = process.argv.slice(2);
const front = JSON.parse(R(join(snap, "front.json"), "utf8")), live = JSON.parse(R(join(snap, "live.json"), "utf8"));
const font = (f) => `url(data:font/woff2;base64,${R(join(repo, "src/app/fonts", f)).toString("base64")})`;
// The site's rules, its fonts read from the repo's own files (the built names are Baloo2_latin-…, the files Baloo2-latin).
const css = front.css.replace(/url\("\.\.\/media\/([A-Za-z0-9]+)_latin[^"]*"\)/g, (_, n) => font(`${n}-latin.woff2`));
// A hashed class by its module's prefix and name, as the site's own rules spell it.
const c = (mod, name) => { const m = css.match(new RegExp(`\\.(${mod}_${name})\\b`)); if (!m) throw new Error(`no class ${mod}_${name}`); return m[1]; };
const KIT = "lKMdvG", cut = (html, from, to) => { const a = html.indexOf(from), b = html.indexOf(to, a); if (a < 0 || b < 0) throw new Error(`no ${from}`); return html.slice(a, b); };
const tiles = cut(front.body, `<div class="${c("UKHMrq", "tiles")}"`, `<div class="${c("UKHMrq", "under")}"`).replace(/<dialog[\s\S]*?<\/dialog>/g, "");
const liveGrid = cut(live.body, `<div class="${c("d1-h7G", "grid")}"`, `<p><a class=`).replace(/<\/div>\s*$/, "");
const btn = `${c("EvooMa", "button")} ${c(KIT, "hover")}`;

// The logo, from src/app/logo-shape.ts and logo.tsx.
const shape = R(join(repo, "src/app/logo-shape.ts"), "utf8"), word = shape.match(/d: "([^"]+)"/)[1], PETAL = shape.match(/PETAL = "([^"]+)"/)[1];
const petals = [0, 120, 240].map((d) => `<path d="${PETAL}" transform="rotate(${d} 32 34)"/>`).join("");
const icon = `<rect width="64" height="64" rx="18" fill="#2457d6"/><g fill="#fff" transform="translate(33.5 32.5) scale(0.62) translate(-32 -33)">${petals}</g>`;
const logo = `<svg class="lp-logo" role="img" aria-label="Plor" viewBox="0 0 325.9 112"><g transform="scale(1.75)">${icon}</g><path d="${word}" fill="currentColor" transform="translate(138 91)"/></svg>`;

// A board's rows as the site draws them (src/app/leaderboard.tsx, place-badge.tsx, avatar.tsx, frame.tsx), two in frames.
const frame = (id) => JSON.parse(R(join(repo, "src/app/frame-art", `${id}.json`), "utf8"));
const FRAMES = ["botanical", "ticket"].map((id) => ({ id, ...frame(id) }));
const badge = (n) => `<span class="${c(KIT, "badge")} ${n === 1 ? c(KIT, "hot") : ""} ${c("xWlH0q", "place")}" data-place="${n}">${n === 1 ? `<svg data-crown viewBox="-12 -12 24 24" class="${c("xWlH0q", "crown")}"><path d="M-7.5 0 L-8 -7 L-3.8 -3.5 L0 -8.5 L3.8 -3.5 L8 -7 L7.5 0 Z" transform="translate(0 -11.5) rotate(-14) translate(-3 1)"/></svg>` : n < 4 ? `<svg data-tails viewBox="-12 -12 24 24" class="${c("xWlH0q", "tails")}"><path d="M-7 8 L-9 19 L-5 16.5 L-2.5 20 L-1 10 Z"/><path d="M7 8 L9 19 L5 16.5 L2.5 20 L1 10 Z"/></svg>` : ""}</span>`;
const row = ([name, points, f], i) => `<li class="${c(KIT, "row")} ${c(KIT, "board")} ${f ? `${c("_23XTLq", "framed")} f-${f.id}" data-frame="${f.id}` : ""}">${badge(i + 1)}<span class="${c("NtzrKG", "slot")}" data-initial="${name[0].toUpperCase()}"></span><span class="${c(KIT, "grow")} lp-name">${name}</span><span class="lp-points">${points}</span>${f ? `<span class="${c("_23XTLq", "art")}">${f.html}</span>` : ""}</li>`;
const board = `<ol class="${c(KIT, "rows")} lp-board" aria-hidden="true">${[["mossy", 412, FRAMES[0]], ["quietfox", 388], ["dee", 351, FRAMES[1]], ["you?", "", null]].map(row).join("")}</ol>`;

const page = `<!DOCTYPE html>
<html lang="en" data-theme="paper" class="${front.htmlAttrs.find(([k]) => k === "class")[1]}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Plor signed-out page mock</title><meta name="claude:search" content="A design mock of the page a visitor sees on a daily word-game site before signing in: the logo, a large headline, three coloured game cards, a sample leaderboard with decorated rows, and two party games played in rooms.">
<style>${css}
${FRAMES.map((f) => f.css).join("\n")}
${R(new URL("lp.css", import.meta.url), "utf8")}</style></head>
<body>${FRAMES.map((f) => (f.defs ? `<svg aria-hidden="true" class="${c("_23XTLq", "defs")}">${f.defs}</svg>` : "")).join("")}
<main class="lp">
  <header class="lp-top">${logo}<a class="${btn}" href="#">Sign in</a></header>
  <section class="lp-hero">
    <svg class="lp-mark" viewBox="-6 -4 76 76" aria-hidden="true">${petals}</svg>
    <h1>Three word games.<br>New every day.</h1>
    <p class="lp-sub">Everyone gets the same puzzles. Play right now, no account needed.</p>
    <p class="lp-when"><span class="${c(KIT, "chip")}">Friday 25 December</span><span class="${c(KIT, "chip")}">Next puzzles in 8:44:13</span></p>
  </section>
  <div class="${c("UKHMrq", "front")}">${tiles}</div>
  <section class="lp-band">
    <div class="lp-say"><h2>Better with friends</h2><p>Add your friends and see who won the day. Keep a streak, earn dabloons, and spend them on a frame for your name.</p><p><a class="${btn}" href="#">Sign in</a></p></div>
    <div class="${c(KIT, "card")} lp-show"><div class="${c(KIT, "head")}"><h3>Leaderboard</h3><span class="${c(KIT, "chip")}">Fri 25 Dec</span></div>${board}</div>
  </section>
  <section class="lp-live">
    <div class="lp-say"><h2>Friends over? Play live</h2><p>Make a room, share the code, and play together on your phones.</p></div>
    <div class="${c("d1-h7G", "live")}">${liveGrid}</div></div>
  </section>
  <footer class="lp-foot"><span>New puzzles at midnight Pacific, every day.</span><span class="lp-links"><a class="${btn}" href="#">Privacy policy</a><a class="${btn}" href="#">About Plor</a></span></footer>
</main>
<script>for (const a of document.querySelectorAll("a, button")) a.addEventListener("click", (e) => e.preventDefault());</script>
</body></html>`;
W(out, page);
