{ // The Overthrown mock's page: one human against bots. Every rule is in rules.js; this file only asks, shows and moves.
const R = globalThis.Overthrown, B = globalThis.OverthrownBots, C = globalThis.OverthrownContent;
const NAMES = ["Egg", "Slime", "Toast", "Mushroom", "Potato", "Frog", "Rock", "Toaster", "Duck", "Cat", "Bomb", "Corn", "Milk", "Bear", "Sushi", "Noodles", "Cheese", "Cone", "Octopus", "Moon", "TV", "Washer", "Fishbowl", "Sock", "Volcano"];   // in the order of mascots.webp, 5 by 5
const CURSES = {
  letter: ["No ", "The king can't use these letters. One more every round they survive"],
  must: ["Letter combo", "The king's answer needs two set letters in a row, new ones every round"],
  hurry: ["Hurry up", "The king gets half the time to hide"],
  mouth: ["Big mouth", "Everyone gets one more hint, every round"],
  lips: ["Loose lips", "Everyone sees if the king went for a bounty"],
  ammo: ["Extra ammo", "Everyone gets one more throw"],
  strict: ["Strict question", "Next question has only a few answers, like days of the week. One word each"]
};
const $ = (id) => document.getElementById(id), STILL = matchMedia("(prefers-reduced-motion:reduce)").matches;
const pt = (n) => (n * R.N.show).toLocaleString("en-US");   // every point, damage and health on screen goes through here
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const L = 'stroke="#17122b" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
const uri = (svg) => `url('data:image/svg+xml,${encodeURIComponent(svg)}')`;
const ns = 'xmlns="http://www.w3.org/2000/svg"';
document.documentElement.style.setProperty("--crown", uri(`<svg ${ns} viewBox="0 0 80 62"><path d="M11 55 5 17l20 14L40 6l15 25 20-14-6 38z" fill="#ffc22e" stroke="#000" stroke-width="6" stroke-linejoin="round"/></svg>`));
const icon = (body) => `<svg viewBox="0 0 60 60" aria-hidden="true">${body}</svg>`;
const ICONS = {
  trap: icon(`<path d="M4 14h52v8L47 34l-8-11-9 12-9-12-8 11L4 22zM4 52h52v-7l-9-10-8 9-9-9-9 9-8-9-9 10z" fill="#aab3c8" stroke="#17122b" stroke-width="4" stroke-linejoin="round"/>`),
  crown: icon(`<path d="M8 48 5 17l14 12L30 9l11 20 14-12-3 31z" fill="#ffc22e" ${L}/><circle cx="30" cy="38" r="4" fill="#ef4444"/>`),
  letter: icon(`<rect x="7" y="7" width="46" height="46" rx="10" fill="#fff" ${L}/><path d="m20 42 10-25 10 25M24 34h12" fill="none" ${L}/><path d="M11 49 49 11" fill="none" stroke="#ef4444" stroke-width="7" stroke-linecap="round"/>`),
  must: icon(`<rect x="4" y="15" width="25" height="30" rx="6" fill="#fff" ${L}/><rect x="31" y="15" width="25" height="30" rx="6" fill="#fff" ${L}/><path d="m10 38 6-16 6 16M12 33h9M38 22v16h5q7 0 7-8t-7-8z" fill="none" stroke="#17122b" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>`),
  hurry: icon(`<circle cx="30" cy="33" r="21" fill="#fff" ${L}/><path d="M30 20v13l9 6M24 6h12" fill="none" ${L}/>`),
  mouth: icon(`<path d="M5 25c12-16 38-16 50 0-4 28-46 28-50 0z" fill="#ef4444" ${L}/><path d="M12 24c10-6 26-6 36 0l-4 6H16z" fill="#fff" ${L}/>`),
  lips: icon(`<path d="M6 12h48v29H32L18 53V41H6z" fill="#fff" ${L}/><path d="M30 18v11M30 35v.5" fill="none" ${L}/>`),
  ammo: icon(`<rect x="7" y="8" width="34" height="24" rx="7" fill="#ffc22e" ${L}/><rect x="18" y="27" width="34" height="24" rx="7" fill="#fff" ${L}/><path d="M35 33v12M29 39h12" fill="none" ${L}/>`),
  strict: icon(`<rect x="7" y="11" width="46" height="42" rx="7" fill="#fff" ${L}/><path d="M7 24h46M19 6v10M41 6v10" fill="none" ${L}/><circle cx="21" cy="37" r="4" fill="#ef4444"/><circle cx="37" cy="37" r="4" fill="#17122b"/>`),
  strike: icon(`<path d="m13 47 32-37 7-2-1 8-32 37z" fill="#dfe6f2" ${L}/><path d="m9 34 17 16M7 53l9-9" fill="none" ${L}/>`),
  tale: icon(`<path d="M5 9h50v31H31L18 53V40H5z" fill="#fff" ${L}/><path d="M23 19c1-8 15-7 14 1-1 5-7 4-7 9M30 34v.5" fill="none" ${L}/>`),
  gold: icon(`<circle cx="30" cy="30" r="23" fill="#ffc22e" ${L}/><path d="m30 16 4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#fff1d6" stroke="#17122b" stroke-width="3" stroke-linejoin="round"/>`),
  masks: icon(`<path d="M5 18c16-7 34-7 50 0 1 22-14 29-25 20C19 47 4 40 5 18z" fill="#93306a" ${L}/><ellipse cx="19" cy="27" rx="6" ry="4.5" fill="#fff"/><ellipse cx="41" cy="27" rx="6" ry="4.5" fill="#fff"/>`),
  last: icon(`<path d="M31 4 9 34h17l-4 22 26-33H31z" fill="#ffc22e" ${L}/>`),
  auction: icon(`<path d="m17 22 14-14 13 13-14 14z" fill="#ffc22e" ${L}/><path d="m35 26 18 18" fill="none" stroke="#17122b" stroke-width="8" stroke-linecap="round"/><path d="M6 52h28" fill="none" stroke="#17122b" stroke-width="7" stroke-linecap="round"/>`),
  dare: icon(`<rect x="5" y="18" width="28" height="28" rx="6" fill="#fff" ${L} transform="rotate(-12 19 32)"/><rect x="29" y="24" width="26" height="26" rx="6" fill="#ef4444" ${L} transform="rotate(10 42 37)"/><circle cx="15" cy="37" r="3"/><circle cx="23" cy="27" r="3"/><circle cx="42" cy="37" r="3.5" fill="#fff"/>`),
  quest: icon(`<path d="M12 7h36v46H12z" fill="#fff1d6" ${L}/><path d="m21 31 7 8 13-18" fill="none" ${L}/>`),
  up: icon(`<path d="M30 5 53 30H40v24H20V30H7z" fill="#5fd35f" ${L}/>`)
};
const THRONE = `<svg viewBox="0 0 200 230"><path d="M40 60c-20-8-18-34 2-32 6 0 10 4 12 8 6-16 24-10 28-4C84 6 116 6 118 32c4-6 22-12 28 4 2-4 6-8 12-8 20-2 22 24 2 32v90H40z" fill="#ffc22e" ${L}/><path d="M60 70h80v80H60z" fill="#ef4444" ${L}/><rect x="18" y="130" width="164" height="46" rx="16" fill="#ffc22e" ${L}/><circle cx="38" cy="152" r="10" fill="#ef4444" ${L}/><circle cx="162" cy="152" r="10" fill="#ef4444" ${L}/><path d="M34 176h132l8 44H26z" fill="#e59b16" ${L}/></svg>`;
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const ARENA = `<svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <rect width="1200" height="800" fill="#1b1650"/><circle cx="600" cy="120" r="105" fill="#ffeeb0"/><circle cx="565" cy="95" r="14" fill="#f3d98c"/><circle cx="640" cy="150" r="20" fill="#f3d98c"/>
  <g fill="#4b2a80"><path d="M40 90c10-34 60-36 78-10 40-14 70 14 60 34H20c-14-10 0-26 20-24zM900 60c14-30 60-30 76-6 36-12 68 8 60 30H880c-10-12 4-24 20-24z"/></g>
  <g fill="#7a2f86" ${L}><path d="M150 330V190h70v140z"/><path d="m185 182 10-76 24 8-26 66 70 22-8 24-68-28-28 66-24-10 34-66-70-22 8-24z"/><path d="M330 330V170l45-60 45 60v160z"/><path d="M790 330V150h-14v-34h24v16h20v-16h24v16h20v-16h24v34h-14v180z"/><path d="M990 320l-26 14v-60l22-24c0-70 20-120 44-140 24 20 44 70 44 140l22 24v60l-26-14z"/></g>
  <g fill="#ffc22e" ${L}><path d="M362 190h26v36h-26zM822 190h26v36h-26z"/><circle cx="1030" cy="200" r="15"/></g>
  <path d="M0 300q600 90 1200 0v260H0z" fill="#0f3a4a"/>
  <g fill="#1f9a94" ${L}>${rep(3, (i) => `<path d="M-10 ${300 + i * 82}q610 90 1220 0v24q-610 90-1220 0z"/>`)}${rep(9, (i) => `<path d="M${20 + i * 142} 300h22v270h-22z"/>`)}</g>
  <path d="M0 250q300 110 600 40t600-40" fill="none" ${L}/>
  ${rep(20, (i) => { const x = 20 + i * 61, y = 262 + 42 * Math.sin((i + 1) / 21 * Math.PI * 1.02) + (i % 2) * 3; return `<path d="M${x} ${y}h40l-20 38z" fill="${["#ffc22e", "#ef4444", "#5b8def"][i % 3]}" ${L}/>`; })}
  <path d="M0 520q600-60 1200 0v280H0z" fill="#93306a"/><path d="M0 520q600-60 1200 0" fill="none" ${L}/>
  <g fill="#b9518d">${[[90, 640, 60], [330, 740, 44], [820, 700, 70], [1090, 620, 50], [560, 600, 36]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r / 3}"/>`).join("")}</g>
</svg>`;

// --- one match ---
let m = null, me = 0, list = null, pace = 1, live = 0, tally = [], waiting = null, moving = false;   // moving: throws are in the air, so a resize waits for the redraw after them
// Every pause goes through here, so leaving a match stops its loop: a sleep from an old match never comes back.
const wait = (ms) => { const id = live; return new Promise((ok) => setTimeout(() => { if (id === live) ok(); }, ms)); };
const faces = [];   // which mascot each player wears
let kinds = [];     // and what kind of player each bot is, from STYLES in bots.js
const name = (p, mid = false) => (p === me ? (mid ? "you" : "You") : NAMES[faces[p]]);
const both = (ps, mid = false) => ps.map((p, i) => (p === me && (mid || i) ? "you" : name(p))).join(" and ");   // `mid`: inside a sentence
const kings = (mid) => both(m.kings.map((k) => k.p), mid);
const word = (i) => list[i][0];
function av(p, size, crowned = false) {
  const f = faces[p];
  return `<i class="av${crowned ? " crowned" : ""}" style="--c:${f % 5};--r:${Math.floor(f / 5)};--s:${size}px"></i>`;
}

// --- the stage ---
let spots = {};
function place() {
  const { clientWidth: W, clientHeight: H } = $("stage"), S = m.kings.length;
  spots = { W, H, rows: 1, mask: { x: W / 2, y: H + 10, size: 60 } };   // mask: where throws come from when nobody may see who
  m.kings.forEach((k, s) => { const w = W / S, size = Math.round(Math.max(58, Math.min(150, w * 0.42, H * 0.27))); spots[k.p] = { x: w * (s + 0.5), y: size * 0.8 + Math.max(24, H * 0.05), size }; });
  const crowd = R.crowd(m), cols = W > crowd.length * 84 ? crowd.length : Math.ceil(crowd.length / 2), cell = Math.min(96, (W - 10) / cols), rows = spots.rows = Math.ceil(crowd.length / cols);
  const small = Math.round(Math.min(62, cell - 6, H * (rows > 1 ? 0.125 : 0.18)));
  crowd.forEach((p, i) => {
    const row = Math.floor(i / cols), n = Math.min(cols, crowd.length - row * cols);
    spots[p] = { x: W / 2 + (i % cols - (n - 1) / 2) * cell, y: H * (rows > 1 ? 0.67 + row * 0.2 : 0.76), size: small, tight: cell < 64, narrow: cell < 120 };
  });
}
function plate(k, left = k.health) {
  return `<div class="hp${left <= k.full * 0.3 ? " low" : ""}" role="img" aria-label="${pt(left)} of ${pt(k.full)} health"><i style="width:${100 * left / k.full}%"></i><b>${pt(left)}</b></div>`;
}
function draw() {
  place();
  const st = $("stage");
  st.classList.toggle("low", spots.H < (spots.rows > 1 ? 390 : 300));   // names and scores on one line
  if (!st.firstChild) st.innerHTML = ARENA + '<div id="cast"></div>';
  $("cast").innerHTML = m.kings.map((k) => {
    const { x, y, size } = spots[k.p];
    return `<div class="throne" style="left:${x}px;top:${y}px;width:${size * 1.75}px">${THRONE}</div><div class="plate" id="plate${k.seat}" style="left:${x}px;top:${y + size * 0.68}px">${plate(k)}</div>`;
  }).join("") + m.score.map((score, p) => {
    const { x, y, size, tight, narrow } = spots[p], k = m.kings.find((q) => q.p === p);
    return `<div class="seat${p === me ? " me" : ""}" id="seat${p}" style="left:${x}px;top:${y}px;${k ? "z-index:3" : ""}"><button type="button" class="face${k ? " idle" : ""}" data-seat="${p}" aria-label="About ${esc(name(p, true))}">${av(p, size, !!k)}</button><div class="who">${(tight || (narrow && st.classList.contains("low"))) && p !== me ? "" : esc(name(p))}<b>${pt(score)}</b></div></div>`;
  }).join("");
  const mine = m.score[me], rank = 1 + m.score.filter((s) => s > mine).length;
  $("round").innerHTML = `<span class="pips" role="img" aria-label="Round ${m.round} of ${m.rounds}">${rep(m.rounds, (i) => `<i class="${i + 1 < m.round ? "past" : i + 1 === m.round ? "now" : ""}">${i + 1 === m.rounds ? "×2" : m.twists[i + 1] ? "?" : i + 1}</i>`)}</span>`;
  $("mine").innerHTML = `${av(me, 26)}<span>My stuff</span><b>${pt(mine)}</b><span class="place">points, place ${rank}</span>`;
}
const seat = (p) => $("seat" + p);
function put(cls, html, x, y) {
  const e = document.createElement("div");
  e.className = cls; e.innerHTML = html; e.style.left = x + "px"; e.style.top = y + "px";
  $("cast").append(e);
  return e;
}
function pop(p, text, cls = "") {
  const { x, y, size } = spots[p], up = m.kings.some((k) => k.p === p), e = put("pop " + cls, esc(text), up ? Math.min(spots.W - 60, x + size * 0.95) : x, up ? y : y - size * 0.55);   // beside a king, whose answer hangs overhead
  if (!STILL) e.animate([{ transform: "translate(-50%,-10%) scale(.4)" }, { transform: "translate(-50%,-60%) scale(1.15)", offset: 0.2 }, { transform: "translate(-50%,-70%)", offset: 0.75 }, { transform: "translate(-50%,-130%)", opacity: 0 }], { duration: 1300, fill: "forwards", easing: "ease-out" });
  setTimeout(() => e.remove(), 1300);
}
const FLY = 420;
// One throw: the word itself goes up in an arc, then hits, snaps the king's trap or bounces off the shield.
async function fly(from, to, kind, text) {
  if (STILL) return;
  const a = spots[from], b = spots[to], y0 = a.y - a.size * 0.6;
  const at = (x, y, turn, s = 1) => `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${turn}deg) scale(${s})`, f = put("fly word", esc(text), 0, 0);
  const arc = Math.min(b.y, y0) - 40, side = a.x < b.x ? -1 : 1;
  const steps = Array.from({ length: 13 }, (_, i) => { const t = i / 12, q = 1 - t; return { transform: at(q * a.x + t * b.x, q * q * y0 + 2 * q * t * arc + t * t * b.y, t * 14 * side, 1 - t * 0.2) }; });
  f.animate(steps, { duration: FLY, fill: "forwards", easing: "linear" });
  await wait(FLY);
  if (["word", "crit"].includes(kind)) {
    f.animate([{ transform: at(b.x, b.y, 14 * side, 0.8) }, { transform: at(b.x, b.y, 14 * side, 1.25), opacity: 0 }], { duration: 220, fill: "forwards" });
    setTimeout(() => f.remove(), 220);
    return;
  }
  f.animate([{ transform: at(b.x, b.y, 14 * side, 0.8) }, { transform: at(b.x + side * 80, b.y - 60, 60 * side, 0.8), offset: 0.4 }, { transform: at(b.x + side * 140, spots.H + 60, 150 * side, 0.8) }], { duration: 700, fill: "forwards", easing: "ease-in" });
  setTimeout(() => f.remove(), 700);
  if (kind === "trap") { snap(to); return; }
  const g = put("guard shield", "", b.x, b.y);
  g.style.width = g.style.height = b.size * 1.25 + "px";
  flash(g);
}
const snap = (p) => { if (!STILL) flash(put("snap", ICONS.trap, spots[p].x, spots[p].y)); };
function flash(g) {
  g.animate([{ opacity: 1, transform: "translate(-50%,-50%) scale(.6)" }, { opacity: 1, transform: "translate(-50%,-50%) scale(1.25)", offset: 0.25 }, { opacity: 1, transform: "translate(-50%,-50%)", offset: 0.75 }, { opacity: 0, transform: "translate(-50%,-50%) scale(1.1)" }], { duration: 800 });
  setTimeout(() => g.remove(), 800);
}
function hurt(k, h) {   // one word lands on a king
  pop(k.p, h.kind === "crit" ? `Got them! -${pt(h.pts)}` : "-" + pt(h.pts), h.kind === "crit" ? "hit" : "dmg");
  $("plate" + k.seat).innerHTML = plate(k, h.left);
  if (h.kind === "crit" || h.last) splat(k.p);
  else if (!STILL) seat(k.p).animate([{ transform: "translate(-50%,-50%)" }, { transform: "translate(-46%,-52%) rotate(5deg)" }, { transform: "translate(-53%,-49%) rotate(-4deg)" }, { transform: "translate(-50%,-50%)" }], { duration: 240 });
}
function splat(p) {
  if (STILL) return;
  const { x, y, size } = spots[p];
  seat(p).animate([{ transform: "translate(-50%,-50%)" }, { transform: "translate(-50%,-34%) scale(1.25,.68)", offset: 0.18 }, { transform: "translate(-50%,-62%) scale(.88,1.16)", offset: 0.45 }, { transform: "translate(-50%,-48%) scale(1.05,.95)", offset: 0.7 }, { transform: "translate(-50%,-50%)" }], { duration: 620, easing: "ease-out" });
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2, e = put("fly", `<svg viewBox="0 0 60 60"><path d="M30 8c10 12 18 20 14 34-4 12-24 12-28 0C12 28 20 20 30 8z" fill="#ef4444" ${L}/></svg>`, x - 16, y - 16);
    e.style.width = e.style.height = "32px";
    e.animate([{ transform: `rotate(${a + 1.57}rad) scale(.5)` }, { transform: `translate(${Math.cos(a) * size}px,${Math.sin(a) * size * 0.8}px) rotate(${a + 1.57}rad) scale(1)`, opacity: 1, offset: 0.6 }, { transform: `translate(${Math.cos(a) * size * 1.2}px,${Math.sin(a) * size}px) rotate(${a + 1.57}rad) scale(.2)`, opacity: 0 }], { duration: 560, easing: "ease-out", fill: "forwards" });
    setTimeout(() => e.remove(), 560);
  }
}
async function shout(text, small = "", good = false, ms = 1900) {
  const e = document.createElement("div");
  e.id = "shout"; e.className = "big" + (good ? " good" : ""); e.setAttribute("role", "status");
  e.innerHTML = esc(text) + (small ? `<small>${esc(small)}</small>` : "");
  $("stage").append(e);
  if (!STILL) e.animate([{ transform: "translateY(-50%) rotate(-2deg) scaleY(0)" }, { transform: "translateY(-50%) rotate(-2deg) scale(1.1)", offset: 0.6 }, { transform: "translateY(-50%) rotate(-2deg) scale(1.04)" }], { duration: 260 });
  await wait(ms);
  e.remove();
}
// The takeover: the old king is thrown off, the new one jumps up, changes and is crowned.
async function usurp(e) {
  const from = spots[e.king], to = spots[e.heir];
  if (!STILL) {
    seat(e.king).style.zIndex = 4;
    seat(e.king).animate([{ transform: "translate(-50%,-50%)" }, { transform: "translate(-54%,-50%) rotate(-14deg)", offset: 0.12 }, { transform: "translate(-46%,-50%) rotate(14deg)", offset: 0.24 }, { transform: `translate(calc(-50% + ${(to.x - from.x) * 0.5 || 60}px),-170%) rotate(200deg)`, offset: 0.55 }, { transform: `translate(calc(-50% + ${to.x - from.x}px),calc(-50% + ${to.y - from.y}px)) rotate(720deg) scale(${to.size / from.size})` }], { duration: 1150, fill: "forwards", easing: "ease-in-out" });
    await wait(700);
    seat(e.heir).style.zIndex = 5;
    seat(e.heir).animate([{ transform: "translate(-50%,-50%)" }, { transform: "translate(-50%,-20%) scale(1.2,.7)", offset: 0.2 }, { transform: `translate(calc(-50% + ${(from.x - to.x) * 0.6}px),calc(-50% + ${(from.y - to.y) * 1.35}px)) scale(1.5)`, offset: 0.7 }, { transform: `translate(calc(-50% + ${from.x - to.x}px),calc(-50% + ${from.y - to.y}px)) scale(${from.size / to.size})` }], { duration: 750, fill: "forwards", easing: "ease-in-out" });
    await wait(760);
    const f = put("guard", "", from.x, from.y);
    f.style.width = f.style.height = from.size * 1.5 + "px"; f.style.background = "#fff";
    f.animate([{ opacity: 1, transform: "translate(-50%,-50%) scale(.3)" }, { opacity: 1, transform: "translate(-50%,-50%) scale(1.3)", offset: 0.35 }, { opacity: 0, transform: "translate(-50%,-50%) scale(1.6)" }], { duration: 520, fill: "forwards" });
    await wait(180);
  }
}

// --- the moments: anything that changes the rules gets the whole screen before it happens ---
const seen = new Set();   // what this person has had explained in this match
// `steps` are numbered cards. With `gate` it stays until everyone has tapped, or the time to read runs out.
async function moment({ cls = "", art = "", kick = "", title, small = "", steps = [], html = "", gate = false, ms = 2800, button = "Got it" }) {
  $("moment")?.remove();
  $("game").insertAdjacentHTML("beforeend", `<div id="moment" class="${cls}" role="${gate ? "dialog" : "status"}"><div>${art ? `<div class="art">${art}</div>` : ""}${kick ? `<p class="kick">${esc(kick)}</p>` : ""}<h2>${esc(title)}</h2>${small ? `<p class="small">${esc(small)}</p>` : ""}${html}${steps.length ? `<ol class="steps">${steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>` : ""}${gate ? `<button id="gotit">${esc(button)}</button><div id="read"><i></i></div>` : ""}</div></div>`);
  if (gate) {
    const done = clock(R.N.readSecs, lockTimes(m.score.map((_, p) => p), R.N.readSecs), true, "read");
    $("gotit").addEventListener("click", () => { $("gotit").disabled = true; $("gotit").textContent = "Waiting for the others"; waiting?.(); });
    $("gotit").focus();
    await done;
    unready();
  } else await wait(ms);
  $("moment")?.remove();
}

// --- the panel ---
const ASKS = { start: (x) => `Starts with ${x.toUpperCase()}`, words: (x) => (x === 2 ? "Two words" : "One word"), double: () => "A double letter, like tt", short: (x) => `${x} letters or fewer`, long: (x) => `${x} letters or more`, parity: (x) => (x ? "Odd number of letters" : "Even number of letters"), rare: () => "An answer few people think of" };
const askText = (b) => ASKS[b.kind](b.x);
// One rule, big enough to read at a glance. `data` marks it, so a typed word that fits lights it up.
const tile = (cls, big, text, data = "", small = "") => `<div class="tile ${cls}"${data}><b>${big}</b><span>${text}${small ? `<small>${small}</small>` : ""}</span></div>`;
const group = (cls, title, tiles) => (tiles.length ? `<section class="group ${cls}"><h3>${title}</h3><div>${tiles.join("")}</div></section>` : "");
const UPS = {   // its name, what it is, and the same in as few words as fit where you type
  common: ["Crowd pleaser", () => "Common answers", () => "Common"], deep: ["Deep cuts", () => "Uncommon and rare answers", () => "Not common"], piece: ["Word piece", (x) => `Answers with "${x.toUpperCase()}" in them`, (x) => `Has ${x.toUpperCase()}`],
  words: ["Wordy", () => "Answers of two words or more", () => "2+ words"], long: ["Long shot", () => "Answers of 10 letters or more", () => "10+ letters"], greedy: ["Bounty hunter", () => "Answers that fit a bounty", () => "Fits a bounty"], sharp: ["Sniper", () => "Guessing the king's answer", () => "King's answer"]
};
const upText = (u) => `${UPS[u.id][1](u.x)}: +${pt(R.UPGRADES[u.id].more)} damage`;
const nextWorth = () => (m.twists[m.round + 1] === "last" ? R.N.last : 1);   // a perk is picked in the break, for the round after it
const perkCard = (id) => [PERKS[id][0], id === "bet" ? `Will the crowd double up on a word? Call it right for ${pt(R.N.bet * nextWorth())}` : id === "double" ? `Hiding a bounty is worth ${pt(R.N.small[0] * nextWorth())} or ${pt(R.N.big[0] * nextWorth())} more, to you or to whoever guesses you` : PERKS[id][1]];
const betText = () => `${R.alike(m)} or more players on the same word?`;
const perkText = (k) => (k.perk === "shield" ? `${name(k.shield)}'s throws bounce off you this round` : k.perk === "bet" ? `${betText()} You said ${k.bet ? "yes" : "no"}, for ${pt(R.N.bet * R.worth(m))}` : k.perk === "pick" ? (m.strict ? "The crowd forced a strict one" : "You chose this one") : PERKS[k.perk][1]);
const caps = (letters) => letters.map((c) => c.toUpperCase()).join(", ");
const QUESTS = {
  long: "A word of 12 letters or more", short: "A word of 4 letters or fewer", rare: "An answer that isn't common",
  twin: "Match someone else's word", solo: "2 words nobody else throws", letter: "2 words, same first letter"
};
const PERKS = {
  shield: ["Shield", "One player's throws bounce off. They won't know until they throw"],
  whisper: ["Whispers", "Get three obscure answers to choose from"],
  pick: ["Your question", "Choose the next question, unless the crowd forces a strict one"],
  double: ["Double down", `Hiding a bounty is worth ${pt(R.N.small[0])} or ${pt(R.N.big[0])} more, to you or to whoever guesses you`],
  bet: ["Place a bet", `Will the crowd double up on a word? Call it right for ${pt(R.N.bet)}`],
  steel: ["Steel trap", "Words that hit your trap bounce off you"],
  leech: ["Leech trap", `Each word that hits your trap heals you ${pt(R.N.leech)}`],
  clock: ["Rush them", "The crowd gets half the time to guess"],
  armor: ["Armor", `Every word does ${pt(R.N.armor)} less damage`],
  heal: ["Patch up", "Get a quarter of your health back"]
};
// What the king is held to, in the same words for the king and for everyone guessing.
function limits() {
  if (m.twist === "strike") return [];   // the kings hide nothing, so nothing holds them
  const out = [], who = (k) => (k.p === me ? "You" : esc(name(k.p)));
  for (const k of m.kings) {
    const t = R.tells(m, k, list), mine = k.p === me;
    if (k.banned.length) out.push(tile("ban", `<s>${caps(k.banned).replaceAll(", ", " ")}</s>`, `${who(k)} can't use ${k.banned.length > 1 ? "these" : "this"}`, ` data-l="${k.banned.join("")}"`));
    if (k.must) out.push(tile("ban", k.must.toUpperCase(), `${who(k)} ${mine ? "need" : "needs"} this in the answer`, ` data-m="${k.must}"`));
    if (R.has(k, "mouth") && R.hints(m, k)) out.push(tile("ban", "+1", mine ? "They get one more hint about you" : `More hint about ${who(k)}'s answer`));
    if (R.has(k, "lips")) { const on = m.bounties.filter((_, i) => t.greedy?.[i]); out.push(tile("ban", ICONS.lips, mine ? "Everyone sees if you go for a bounty" : !t.greedy ? `Shows if ${who(k)} goes for a bounty` : on.length ? `${who(k)} went for ${on.map((b) => pays(b)).join(" and ")}` : `${who(k)} skipped both bounties`)); }
    if (R.has(k, "hurry")) out.push(tile("ban", ICONS.hurry, `${who(k)} ${mine ? "get" : "gets"} half the time to hide`));
  }
  if (m.twist === "gold") out.push(tile("ban", ICONS.gold, "The king has to fit a bounty"));
  if (m.strict) out.push(tile("ban", list.length, "possible answers"));
  return out;
}
const trapNote = () => (m.kings.length > 1 ? "Bounties (each king trapped one)" : "Bounties (one is trapped)");
const pays = (b, k = null) => "+" + pt((b.pay + (k?.perk === "double" ? b.once : 0)) * R.worth(m));   // what a bounty adds, for one king or for anyone
const bountyTiles = (k) => m.bounties.map((b, i) => tile("bounty", pays(b, k), esc(askText(b)), ` data-b="${i}"`));
function mineTiles(k) {   // your own bonuses
  if (k) return k.perk ? [tile("own", ICONS.up, esc(PERKS[k.perk][0]), "", esc(perkText(k)))] : [];
  return [...(m.under[me] ? [tile("own", "+" + pt(m.under[me] * R.worth(m)), "Every word")] : []), ...(m.low.includes(me) ? [tile("own", "+" + pt(R.N.slayer * R.worth(m)), "Guess the king as they fall")] : []), ...(m.quests[me] ? [tile("quest", "+" + pt(R.N.quest * R.worth(m)), QUESTS[m.quests[me]], ' data-q="1"')] : []),
    ...m.upgrades[me].map((u, i) => tile("own", "+" + pt(R.UPGRADES[u.id].more * R.worth(m)), esc(UPS[u.id][2](u.x)), ` data-u="${i}"`))];
}
function panel(html, k = null) {   // k: the king who is asked; true for the crowd. Both show the question and every rule that counts now
  const hunted = m.twist !== "strike", q = k === true ? null : k;
  $("panel").innerHTML = `<div id="time"><i></i></div>` + (k ? `<h2 class="ask">${esc(C.ask[m.topic])}</h2>${hunted && !q ? '<div id="hints"></div><div class="opts" id="ideas"></div>' : ""}<div class="groups">${group("g-ban", q ? "Your limits" : "The king's limits", limits())}${group("g-bounty", !hunted ? "Bounties" : q ? "Bounties" : trapNote(), bountyTiles(q))}${group("g-own", q ? "Your perk" : "Only for you", !hunted ? [] : mineTiles(q))}</div>` : "") + html;
}
// Runs the clock. Resolves once everyone is in (waiting() locks the human) or time is up. When most are in, the last few get
// only a little longer, unless `calm`. `ready` are the bots' lock times. The walkthrough has no clock: it waits for the person.
// `alone`: only the bots are waited for, and nothing hurries them.
function clock(secs, ready = {}, calm = false, bar = "time", alone = false) {
  const id = live, bots = lesson ? {} : { ...ready }, all = Object.keys(bots).length + 1, t0 = performance.now();
  let end = lesson ? Infinity : t0 + secs * 1000 * pace, mine = alone, short = false;
  return new Promise((ok) => {
    waiting = alone ? null : () => {
      if (mine) return;
      mine = true;
      const now = performance.now() - t0;   // the bots are only pretending to think, so nobody waits long for them
      for (const p in bots) if (bots[p] > now) bots[p] = now + 300 + Math.random() * 2400;
    };
    const tick = () => {
      if (id !== live) return;
      const now = performance.now(), inNow = Object.keys(bots).filter((p) => now - t0 > bots[p]);
      for (const p of inNow) seat(p)?.classList.add("ready");
      if (mine && !alone) seat(me)?.classList.add("ready");
      const locked = inNow.length + mine;
      if (!calm && !short && !lesson && R.rushed(locked, all)) { short = true; end = Math.min(end, now + R.N.lastFew[1] * 1000 * pace); }
      const line = $(bar);
      if (line) { line.hidden = lesson; line.firstChild.style.transform = `scaleX(${Math.max(0, (end - now) / (secs * 1000 * pace))})`; line.classList.toggle("low", !calm && end - now < 6000); }
      if (now >= end || locked === all) { waiting = null; ok(); } else setTimeout(tick, 60);
    };
    tick();
  });
}
// The throwing: the clock runs, and the hints come out evenly along it. It ends when every word is thrown. Once the person has
// nothing left to do, the rest runs four times as fast: the bots are only pretending to think.
function volley(plans, draft, move, mineK) {
  const id = live, total = R.stages(m), secs = R.writeSecs(m) * 1000 * pace, step = secs / (total + 1);
  const ready = Object.fromEntries(Object.entries(plans).map(([p, at]) => [p, (at[at.length - 1] + 0.25 + 0.5 * Math.random()) * step]));
  const done = () => (mineK ? move.trap !== undefined && move.queue.length >= move.need - mineK.letters.length : draft.is.length >= m.throws && (m.twist !== "tale" || m.kings.every((_, j) => typeof draft.calls[j] === "boolean")));
  let t = 0, then = performance.now();
  waiting = null;
  return new Promise((ok) => {
    const tick = () => {
      if (id !== live) return;
      const now = performance.now(), mine = done();
      t += (now - then) * (mine ? 4 : 1); then = now;
      while (stage < total && t >= (stage + 1) * step) {
        stage++;
        for (const k of m.kings) R.hint(m, k, list, k.p === me ? move.queue[0] ?? null : B.letter(m, k, list));
        if (mineK) giveaway(mineK, move); else { clueBoard(); $("word")?.dispatchEvent(new Event("input")); }
        for (const b of document.querySelectorAll("#ideas [data-idea]")) b.classList.toggle("out", rules(+b.dataset.idea));
      }
      const inNow = Object.keys(ready).filter((p) => t > ready[p]);
      for (const p of inNow) seat(p)?.classList.add("ready");
      seat(me)?.classList.toggle("ready", mine);
      const line = $("time");
      if (line) { line.firstChild.style.transform = `scaleX(${Math.max(0, 1 - t / secs)})`; line.classList.toggle("low", secs - t < 6000); }
      if (t >= secs || (mine && inNow.length === Object.keys(ready).length)) ok(); else setTimeout(tick, 60);
    };
    tick();
  });
}
const lockTimes = (players, secs) => Object.fromEntries(players.filter((p) => p !== me).map((p) => [p, (0.2 + 0.4 * Math.random()) * secs * 1000 * pace]));   // looks only: when a bot's dot lights up
const say = (html, no = false) => { if ($("say")) { $("say").className = no ? "say no" : "say"; $("say").innerHTML = html; } };
// A text box for one answer. `check` gives the reason a word can't be used. What the typed word fits lights up as it is
// typed, and `price` gives the button its points and the line under the box its words.
function box(label, button, check, lock, price = null, into = []) {
  $("panel").querySelector("form")?.remove();
  $("say").insertAdjacentHTML("beforebegin", `<form class="row"><input id="word" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" aria-label="${esc(label)}" placeholder="${esc(label)}"><button id="send">${esc(button)}</button></form>`);
  const light = () => {
    const text = R.norm($("word").value), i = R.find(list, text), on = (e) => { const d = e.dataset, u = m.upgrades[me][d.u];
      return i >= 0 && (d.b ? R.fits(m.bounties[d.b], list, i) : d.m ? text.includes(d.m) : d.q ? R.QUESTS[m.quests[me]].done(list, [...into, i], [...into, i]) : u ? R.UPGRADES[u.id].on(m, list, i, u.x, false) : false); };
    document.querySelectorAll("#panel .tile").forEach((e) => { e.classList.toggle("on", on(e)); e.classList.toggle("broken", [...(e.dataset.l || "")].some((c) => text.includes(c))); });
    if (price) { const p = i >= 0 && price(i); $("send").innerHTML = esc(button) + (p?.[0] ? ` ${p[0]}` : ""); if (text) say(p ? p[1] : ""); }
  };
  $("word").addEventListener("input", light);
  $("panel").querySelector("form").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const text = $("word").value, i = R.find(list, text), no = !text.trim() ? "Type an answer first" : i < 0 ? `"${text.trim()}" isn't on the list` : check(i) && `${word(i)} ${check(i)}`;
    if (no) { say(esc(no), true); $("word").select(); return; }
    $("word").value = ""; light();
    lock(i);
  });
  if (matchMedia("(hover:hover)").matches) $("word").focus();
}
// Several words, one after another. `into` holds them, so whatever is in when time runs out still counts.
function askWords(into, n, label, button, k, intro, head = "", worth = null, chips = null) {
  panel(`${head}<div class="slots" id="mine-list"></div><p class="say" id="say">${intro}</p>`, k);
  const tag = (i) => esc(word(i)) + (worth ? ` <em>${worth(i)[0]}</em>` : "");
  const show = () => {
    $("mine-list").hidden = n < 2 && !into.length;
    $("mine-list").innerHTML = into.map((i, j) => `<button type="button" class="slot full" data-j="${j}" aria-label="Take back ${esc(word(i))}">${tag(i)} <b aria-hidden="true">×</b></button>`).join("") + rep(Math.max(0, n - into.length), (i) => `<span class="slot${i ? "" : " next"}">${i ? "?" : `Word ${into.length + 1} of ${n}`}</span>`);
    $("mine-list").querySelectorAll("[data-j]").forEach((b) => b.addEventListener("click", () => { into.splice(+b.dataset.j, 1); show(); }));
    chips?.(put);
  };
  const no = (i) => (into.length >= n ? "won't fit. Take one back first" : into.includes(i) ? "is already in" : lesson && !R.isKing(m, me) && i !== m.kings[0].answer ? "isn't it. Look at the letters again" : null), put = (i) => {
    if (no(i)) { say(esc(`${word(i)} ${no(i)}`), true); return; }
    thrownAt[i] = stage;
    into.push(i); show();
    if (into.length >= n) { say("<b>Locked in.</b> Tap a word to take it back."); waiting?.(); } else say(`<b>${n - into.length} more to go.</b>`);
  };
  box(label, button, no, put, worth, into);
  show();
}
// What a word is worth to its thrower, and why.
function dmg(i) {
  const no = m.kings.filter((k) => R.problem(m, k, list, i));
  return [`+${pt(R.damage(m, me, list, i) * R.worth(m))}`, no.length ? `${both(no.map((k) => k.p))} can't be hiding this. It ${R.problem(m, no[0], list, i)}.` : rules(i) ? "The hints rule this one out." : ""];
}
const clueText = (c) => (c.kind === "start" ? `My answer starts with ${c.x.toUpperCase()}` : `My answer has ${c.x} letters`);
// What everyone knows of a hidden answer: a box for each letter, filled in as the hints come.
let stage = 0, thrownAt = {};   // hints out so far this round, and how many were out when each of the person's words was thrown
const boxes = (shape) => `<span class="shape" role="img" aria-label="${esc([...shape].map((c) => (c === "_" ? "blank" : c === " " ? "space" : c)).join(", "))}">${shape.split(" ").map((w) => `<span>${[...w].map((c) => `<i class="${c === "_" ? "" : "got"}">${c === "_" ? "" : esc(c.toUpperCase())}</i>`).join("")}</span>`).join("")}</span>`;
// What guessing a king's answer adds to a word after n hints: one price, or one for each king when they differ.
function reward(n) {
  const each = m.kings.map((k) => "+" + pt(R.N.crit[Math.min(n, R.hints(m, k))] * R.worth(m)));
  return new Set(each).size < 2 ? each[0] : m.kings.map((k, j) => `${esc(name(k.p))} ${each[j]}`).join(", ");
}
const rules = (i) => m.kings.every((k) => { const x = R.seen(k, list); return x && !R.matches(x, word(i)); });   // the hints rule this word out
// The hints and the price of a guess, on the crowd's screen. Only these parts change when a hint comes, so typing isn't lost.
function clueBoard() {
  if (!$("hints")) return;
  const total = R.stages(m), many = m.kings.length > 1;
  $("hints").innerHTML = m.kings.map((k) => { const x = R.seen(k, list); return x ? `<div>${many ? av(k.p, 34, true) : ""}${boxes(x)}</div>` : ""; }).join("") + (total ? `<p><b>Guess the king for extra: ${reward(stage)}</b>${stage < total ? ` <span>After the next hint: ${reward(stage + 1)}</span>` : ""}</p>` : `<p><b>Guess the king for extra: ${reward(0)}</b> <span>${m.strict || m.twist === "tale" ? "No hints this time" : "No hints about a new king"}</span></p>`);
}
// The words thought of while the king was hiding, to throw with one tap. The hints cross out what can't be it.
function jotted(ideas, draft, lock) {
  if (!$("ideas")) return;
  $("ideas").innerHTML = ideas.map((i) => `<button type="button" class="chip${rules(i) ? " out" : ""}" data-idea="${i}"${draft.is.includes(i) ? " disabled" : ""}>${esc(word(i))}</button>`).join("");
  $("ideas").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => lock(+b.dataset.idea)));
}
function askThrows(draft, ideas = [], head = "") {
  const two = m.kings.length > 1;
  askWords(draft.is, m.throws, two ? "What are the kings hiding?" : `What's ${name(m.kings[0].p)} hiding?`, "Throw", true, head ? `True or a lie? A right call pays ${pt(R.N.call * R.worth(m))}.` : "", head, dmg, (lock) => jotted(ideas, draft, lock));
  clueBoard();
}
function askCall(draft, ideas) {   // tall tale: call each clue, and throw
  askThrows(draft, ideas, `<div class="calls">${m.kings.map((k, j) => `<div class="call" data-k="${j}" role="group" aria-label="${esc(name(k.p))}'s clue"><q>${av(k.p, 34)}${esc(clueText(k.clue))}</q><button type="button" class="quiet" data-c="1">True</button><button type="button" class="quiet" data-c="0">Lie</button></div>`).join("")}</div>`);
  $("panel").querySelectorAll("[data-c]").forEach((b) => b.addEventListener("click", () => { draft.calls[b.parentNode.dataset.k] = b.dataset.c === "1"; b.parentNode.querySelectorAll("[data-c]").forEach((x) => x.setAttribute("aria-pressed", x === b)); }));
}
// While the king hides: the crowd writes down as many ideas as it can, to throw once the answer is in.
const IDEAS = 8;
function askIdeas(ideas) {
  const who = kings(true), many = m.kings.length > 1;
  panel(`<p class="say" id="say">${who} ${many ? "are" : "is"} typing. Write down what it could be. You throw in a second.</p>`, true);
  const show = () => {
    $("ideas").innerHTML = ideas.map((i) => `<button type="button" class="chip" data-idea="${i}" aria-label="Remove ${esc(word(i))}">${esc(word(i))} <b aria-hidden="true">×</b></button>`).join("");
    $("ideas").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { ideas.splice(ideas.indexOf(+b.dataset.idea), 1); show(); }));
  };
  box("What could it be?", "Add", (i) => (ideas.includes(i) ? "is already there" : ideas.length >= IDEAS ? "won't fit. Remove one first" : null), (i) => { ideas.push(i); show(); say(""); }, (i) => dmg(i));
}
// The king's turn: hide, and in a tall tale the clue. The trap comes while the crowd throws.
function askHide(k, move, then) {
  const tips = k.perk === "whisper" ? (move.tips ??= R.whisper(m, k, list)) : [], lock = (i) => { move.answer = i; then(); };
  panel(`${tips.length ? `<div class="opts"><span>Whispers:</span>${tips.map((i) => `<button type="button" class="chip" data-tip="${i}">${esc(word(i))}</button>`).join("")}</div>` : ""}<p class="say" id="say"></p>`, k);
  $("panel").querySelectorAll("[data-tip]").forEach((b) => b.addEventListener("click", () => lock(+b.dataset.tip)));
  box("Your secret answer", "Hide it", (i) => R.problem(m, k, list, i), lock, (i) => {
    const no = R.problem(m, k, list, i), pay = m.bounties.reduce((n, b) => n + (R.fits(b, list, i) ? b.pay + (k.perk === "double" ? b.once : 0) : 0), 0) * R.worth(m);
    return no ? ["", `<span class="no">${esc(word(i))} ${esc(no)}.</span>`] : pay ? [`+${pt(pay)}`, `+${pt(pay)} if nobody guesses it.`] : ["", "Fits no bounty."];
  });
}
const hiding = (move) => `<div class="secret"><span>You're hiding</span><b>${esc(word(move.answer))}</b></div>`;
// While the crowd throws: the king puts letters in line to give away, one a hint, and traps one of the two bounties with a tap.
function askTrap(k, move) {
  const pay = R.N.trap.map((n) => pt(n * R.worth(m))), extra = k.perk === "steel" ? " It also bounces off you." : k.perk === "leech" ? ` It also heals you ${pt(R.N.leech)}.` : "", need = Math.min(Math.max(0, R.hints(m, k) - 1), R.hidden(k, list).length ? R.hidden(k, list).length - 1 : 0);
  move.queue = []; move.need = need;
  $("panel").innerHTML = `<div id="time"><i></i></div><h2 class="ask still">${need ? `Pick ${need > 1 ? `${need} letters` : "a letter"} to give away` : "You're hiding"}</h2><div id="mine-word"></div><p class="say" id="given"></p>${k.dared || lesson ? "" : `<button type="button" class="quiet dare" id="dare" aria-pressed="false">${ICONS.dare}<span>Double or nothing<small>If nobody guesses you, the throws pay you double. If somebody does, they pay you nothing. Once per reign.</small></span></button>`}<h2 class="ask still">Trap a bounty</h2><div class="traps">${m.bounties.map((b, i) => `<button type="button" class="quiet" data-t="${i}">${ICONS.trap}<span>${esc(askText(b))}<small>${R.fits(b, list, move.answer) ? "Your answer fits this one" : "Your answer doesn't fit this one"}</small></span></button>`).join("")}</div><p class="say" id="say">Every word that fits it pays you ${pay[0]}, up to ${pay[1]}.${extra}</p>`;
  giveaway(k, move);
  $("dare")?.addEventListener("click", () => { move.dare = !move.dare; $("dare").setAttribute("aria-pressed", move.dare); });
  $("panel").querySelectorAll("[data-t]").forEach((b) => b.addEventListener("click", () => {
    move.trap = +b.dataset.t;
    $("panel").querySelectorAll("[data-t]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    say("<b>Trap set.</b>"); waiting?.();
  }));
}
// The king's own answer, a box a letter. Gold ones are out; numbered ones are next in line.
function giveaway(k, move) {
  if (!$("mine-word")) return;
  const text = R.norm(word(k.answer)), open = R.hidden(k, list), left = move.need - k.letters.length;
  move.queue = move.queue.filter((i) => open.includes(i)).slice(0, Math.max(0, left));
  let at = 0;
  $("mine-word").innerHTML = `<div class="shape">${text.split(" ").map((w) => { const out = `<span>${[...w].map((c, j) => { const i = at + j, q = move.queue.indexOf(i); return `<button type="button" class="${k.letters.includes(i) ? "got" : q >= 0 ? "next" : ""}" data-at="${i}"${left > 0 && open.includes(i) ? "" : " disabled"} aria-label="${esc(c)}${q >= 0 ? `, number ${q + 1} in line` : ""}">${esc(c.toUpperCase())}${q >= 0 ? `<small>${q + 1}</small>` : ""}</button>`; }).join("")}</span>`; at += w.length + 1; return out; }).join("")}</div>`;
  $("given").textContent = !R.hints(m, k) ? (m.twist === "tale" ? "They only get your clue." : k.reign || m.strict ? "No hints this round." : "No hints in your first round.") : left > 0 ? (move.queue.length < left ? "Tap the ones that help them least. Skip it and one is picked for you." : "Picked. They come out one at a time.") : k.hinted ? "That's all they get." : "They'll see how many letters it has, and nothing else.";
  $("mine-word").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { const i = +b.dataset.at, q = move.queue.indexOf(i); if (q >= 0) move.queue.splice(q, 1); else { if (move.queue.length >= left) move.queue.pop(); move.queue.push(i); } giveaway(k, move); }));
}
function askClue(k, move) {
  move.clues = R.clues(m, { ...k, answer: move.answer }, list);
  $("panel").innerHTML = `<div id="time"><i></i></div><h2 class="ask">What do you tell them?</h2>${hiding(move)}<p class="say" id="say">Everyone who calls it wrong hands you ${pt(R.N.call * R.worth(m))}, up to ${pt(R.N.fooled * R.worth(m))}.</p><div class="opts">${move.clues.map((c, i) => `<button type="button" class="quiet" data-i="${i}">${c.real ? "True" : "Lie"}: ${esc(clueText(c))}</button>`).join("")}</div>`;
  $("panel").querySelectorAll("[data-i]").forEach((b) => b.addEventListener("click", () => { move.clue = move.clues[+b.dataset.i]; $("panel").querySelectorAll("[data-i]").forEach((x) => x.setAttribute("aria-pressed", x === b)); waiting?.(); }));
}

// --- the reveal ---
let said = [];   // this round's words by player, for the board after it: [{ i, kind, tag }]
const add = (p, why, pts) => { if (pts) tally[p][why] = (tally[p][why] || 0) + pts; };
const bubble = (p, text, cls = "") => { const { x, y, size } = spots[p]; return put("bubble " + cls, esc(text), Math.max(90, Math.min(spots.W - 90, x)), y - size * 0.62); };
const nudge = (p) => { if (!STILL && p !== null) seat(p).animate([{ transform: "translate(-50%,-50%)" }, { transform: "translate(-50%,-50%) scale(1.35)", offset: 0.4 }, { transform: "translate(-50%,-50%) scale(1.15)" }], { duration: 420 }); };
// While things fly the panel keeps one height, so the stage under them doesn't move.
function theatre(on) { $("game").classList.toggle("show", on); if (on) unready(); draw(); moving = on; }
// The words thrown so far, the newest on top and biggest. It stays up while the rest are thrown.
function entry(p, who, note = "") {
  document.querySelector("#log .now")?.classList.remove("now");
  $("log").insertAdjacentHTML("afterbegin", `<div class="line now">${p === null ? `<i class="nobody">?</i>` : av(p, 44, R.isKing(m, p))}<div><span class="by">${esc(who)}${note ? ` <em>${esc(note)}</em>` : ""}</span><div class="words"></div></div></div>`);
  $("log").scrollTop = 0;
  const line = $("log").firstChild.querySelector(".words");
  return (text, kind, tag) => line.insertAdjacentHTML("beforeend", `<span class="w ${kind}">${esc(text)}${tag}</span>`);
}
// What became of a word, in marks big enough to read at a glance: its points, the trap, and how many threw it.
const mark = (text, cls = "") => `<b class="${cls}">${text}</b>`;
const kindOf = (w) => (w.kind === "crit" ? "crit" : w.hits.some((h) => h.caught) ? "trap" : w.kind);
const marks = (w, n) => (w.kind === "crit" ? mark("Got it!") : "") + (w.kind === "shield" ? mark("Shielded") : "") + mark(w.pts ? "+" + pt(w.pts) : "0") + (w.hits.some((h) => h.caught) ? mark(ICONS.trap, "pic") : "") + (n > 1 ? mark("×" + n) : "") + (w.drawn ? mark("random") : "");
async function drum() {   // the wait before the answer, then the trap springs
  panel('<p class="say big-say">Everyone\'s in. What was the answer?</p>');
  for (const k of m.kings) if (!STILL) seat(k.p).animate([{ transform: "translate(-50%,-50%)" }, { transform: "translate(-52%,-50%) rotate(-3deg)" }, { transform: "translate(-48%,-50%) rotate(3deg)" }, { transform: "translate(-50%,-50%)" }], { duration: 170, iterations: 8 });
  for (const k of m.kings) if (k.dare) await shout(`${name(k.p)} went double or nothing`, "Double pay, unless somebody guessed it", false, 2600);
  const cards = m.kings.map((k) => { const { x, y, size } = spots[k.p]; return put("answer", "?", x, Math.max(60, y - size * 0.42)); });
  await wait(1700);
  m.kings.forEach((k, s) => {
    const won = m.bounties.filter((b) => R.fits(b, list, k.answer));
    cards[s].innerHTML = `${esc(word(k.answer))}<small>${won.length ? "went for " + esc(won.map((b) => pays(b, k)).join(" and ")) : "played it safe"}</small>`;
    cards[s].style.top = Math.max(cards[s].offsetHeight + 4, parseFloat(cards[s].style.top)) + "px";   // a long answer stays on the stage
    if (!STILL) cards[s].animate([{ transform: "translate(-50%,-100%) scaleX(0)" }, { transform: "translate(-50%,-100%) scale(1.25)", offset: 0.5 }, { transform: "translate(-50%,-100%)" }], { duration: 380, easing: "ease-out" });
  });
  panel(`<h2 class="ask">The answer: ${m.kings.map((k) => esc(word(k.answer))).join(" and ")}</h2>`);
  await wait(2000);
  panel(`<h2 class="ask">And the trap was on...</h2><div class="sprung">${m.bounties.map((b, i) => `<div class="tile bounty" data-t="${i}"><b>${pays(b)}</b><span>${esc(askText(b))}<small></small></span></div>`).join("")}</div>`);
  await wait(1300);
  document.querySelectorAll(".sprung .tile").forEach((e) => {
    const by = m.kings.filter((k) => k.trap === +e.dataset.t);
    e.classList.add(by.length ? "snapped" : "open");
    e.querySelector("b").innerHTML = by.length ? ICONS.trap : e.querySelector("b").innerHTML;
    e.querySelector("small").textContent = by.length ? `Trapped by ${both(by.map((k) => k.p), true)}` : "Not trapped";
  });
  await wait(2400);
}
async function show(events, typed = {}) {   // typed: how many words each player came up with; the rest were drawn for them
  const masked = m.twist === "masks", late = [];   // masked: who threw what, and what it paid, waits for the guessing
  const count = (i) => events.filter((e) => e.words.some((w) => w.i === i)).length, total = events.reduce((n, e) => n + e.words.length, 0) || 1;
  // One player at a time: their words come up big, fly one by one, and stay up while everyone reads them.
  const step = Math.max(480, Math.min(1000, 22000 / total)), linger = Math.max(600, Math.min(1500, 10000 / events.length));
  panel(`<p class="king-line">${m.kings.map((k) => `${av(k.p, 26, true)} hid <b>${esc(word(k.answer))}</b>`).join(" ")}</p><div id="log" aria-live="polite"></div>`);
  for (const e of events) {
    const who = masked ? "mask" : e.p, crit = e.words.some((w) => w.kind === "crit");
    e.words.forEach((w, n) => { w.drawn = n >= (typed[e.p] ?? Infinity); w.tag = marks(w, count(w.i)); said[e.p].push(w); });
    if (!e.words.length) { entry(masked ? null : e.p, masked ? "Somebody" : name(e.p))("Nothing", "none", ""); await wait(linger); continue; }
    if (crit) await wait(700);
    if (!masked) nudge(e.p);
    const put1 = entry(masked ? null : e.p, masked ? "Somebody" : name(e.p)), air = [];
    for (const w of e.words) {
      put1(word(w.i), kindOf(w), w.tag);
      const b = bubble(who, word(w.i));
      await wait(step * 0.55);
      b.remove();
      air.push(Promise.all(m.kings.map(async (k, j) => {
        const h = w.hits[j];
        await fly(who, k.p, h.kind, word(w.i));
        if (h.kind === "word" || h.kind === "crit") hurt(k, h);
        if (h.caught && h.kind === "word") snap(k.p);
        if (h.kind === "shield") pop(k.p, "Shielded!");
        if (h.kind === "trap") pop(k.p, "Snap!", "dmg");
      })));
      await wait(w.kind === "crit" ? 1300 : step * 0.45);
    }
    await Promise.all(air);
    const pay = () => { if (e.pts + e.questPts) pop(e.p, "+" + pt(e.pts + e.questPts)); };
    if (masked) late.push(pay); else pay();
    add(e.p, "quest", e.questPts);
    add(e.p, crit ? "guessed the king" : "damage", e.pts);
    await wait(linger);
  }
  await wait(500);
  if (masked) { await whoThrew(events); for (const pay of late) pay(); await wait(900); }
  if (m.twist === "tale") for (const [j, k] of m.kings.entries()) {
    const calls = events.filter((e) => e.calls[j] !== null), right = calls.filter((e) => e.calls[j]), one = R.N.call * R.worth(m);
    for (const e of right) { pop(e.p, "+" + pt(one)); add(e.p, "called it", one); }
    if (k.foolPts) pop(k.p, "+" + pt(k.foolPts));
    await shout(`${k.p === me ? "Your" : name(k.p) + "'s"} clue was ${k.clue.real ? "true" : "a lie"}`, `"${clueText(k.clue)}." ${right.length} of ${calls.length} called it`, k.clue.real, 2600);
  }
  for (const k of m.kings) {
    if (k.trapPts + k.copyPts + k.betPts) pop(k.p, "+" + pt(k.trapPts + k.copyPts + k.betPts));
    add(k.p, "trap", k.trapPts); add(k.p, "matched words", k.copyPts); add(k.p, "bet", k.betPts); add(k.p, "fooled them", k.foolPts); add(k.p, "still king", k.kept); add(k.p, "bounty", k.won); add(k.p, "double or nothing", k.darePts);
    said[k.p].push({ i: k.answer, kind: "secret", tag: mark(k.found ? "Guessed!" : "Answer") });
  }
  const lost = m.kings.filter((k) => !k.health), stands = m.kings.filter((k) => k.health);
  for (const k of m.kings) if (k.dare) await shout(k.found ? `${name(k.p)} lost it all` : `${name(k.p)} doubled up`, k.found ? `Somebody guessed it. There goes ${pt(k.lostPts)}` : `Nobody guessed it. +${pt(k.darePts)} on top`, !k.found, 2600);
  if (stands.length) await shout(`${both(stands.map((k) => k.p))} still ${stands.length > 1 || stands[0].p === me ? "stand" : "stands"}`, stands.filter((k) => k.kept + k.won).map((k) => `${name(k.p)} +${pt(k.kept + k.won)}${k.won ? " with the bounty" : ""}`).join(", "), true, 2400);
  if (lost.length) await shout(`${both(lost.map((k) => k.p))} ${lost.length > 1 || lost[0].p === me ? "go" : "goes"} down`, lost.length > 1 ? "" : lost[0].guessers.length ? `${both(lost[0].guessers)} guessed it` : "Nobody guessed the answer", false, 2400);
}
// Who threw it: one word and a few suspects, everyone guesses at once, then the answer.
let tapped = null;   // set while a tap on a face means something other than "who is this?"
async function whoThrew(events) {
  const shown = R.mask(m, events), guess = {}, king = R.isKing(m, me);
  if (!shown) return;
  await moment({ cls: "gold", art: ICONS.masks, kick: "Somebody threw this", title: word(shown.i), small: shown.p === me ? "It was you." : `Who was it? Get it right for +${pt(R.N.accuse[king ? 1 : 0])}.`, ms: 3200 });
  const done = clock(R.N.accuseSecs, lockTimes(m.score.map((_, p) => p), R.N.accuseSecs));
  const pickable = shown.suspects.filter((p) => p !== me);
  for (const p of m.score.keys()) seat(p).classList.toggle("dim", !shown.suspects.includes(p));
  if (shown.p === me) { panel(`<h2 class="ask">They're guessing who threw ${esc(word(shown.i))}</h2><p class="say big-say">It was you. If ${m.kings.length > 1 ? "no king" : "the king"} doesn't get it, you make ${pt(R.N.suspect)}.</p>`); waiting?.(); }
  else {
    const ups = (p) => m.upgrades[p].map((u) => `+${pt(R.UPGRADES[u.id].more)} ${UPS[u.id][1](u.x)}`).join(", ") || "No upgrades";
    panel(`<h2 class="ask">Tap who threw "${esc(word(shown.i))}"</h2><div class="suspects">${pickable.map((p) => `<button type="button" class="quiet" data-p="${p}">${av(p, 44)}<span>${esc(name(p))}<small>${esc(ups(p))}</small></span></button>`).join("")}</div>`);
    tapped = (p) => { if (!pickable.includes(p)) return; guess[me] = p; $("panel").querySelectorAll("[data-p]").forEach((x) => x.setAttribute("aria-pressed", +x.dataset.p === p)); waiting?.(); };
    $("panel").querySelectorAll("[data-p]").forEach((b) => b.addEventListener("click", () => tapped?.(+b.dataset.p)));
  }
  await done;
  tapped = null; unready();
  document.querySelectorAll(".dim").forEach((e) => e.classList.remove("dim"));
  for (const p of m.score.keys()) if (p !== shown.p && p !== me) guess[p] = B.accuse(m, p, list, shown);
  const { out, safe } = R.accuse(m, shown, guess), knew = m.kings.filter((k) => out.some((e) => e.p === k.p && e.right));
  panel(`<h2 class="ask">"${esc(word(shown.i))}" was ${esc(name(shown.p, true))}</h2><div class="suspects">${out.filter((e) => e.right).map((e) => `<div class="tile">${av(e.p, 36, R.isKing(m, e.p))}<span>${esc(name(e.p))} knew<small>+${pt(e.pts)}</small></span></div>`).join("") || '<p class="say big-say">Nobody knew.</p>'}</div>`);
  nudge(shown.p);
  for (const e of out) if (e.pts) { pop(e.p, "+" + pt(e.pts)); add(e.p, "knew who", e.pts); }
  if (safe) { pop(shown.p, "+" + pt(R.N.suspect)); add(shown.p, "got away", R.N.suspect); }
  await shout(`It was ${name(shown.p, true)}`, `"${word(shown.i)}." ${safe ? `${kings()} didn't know` : `${both(knew.map((k) => k.p))} knew`}`, safe, 2600);
}
// King strikes back: each king's words fly out one at a time, and find whoever hid them.
async function showStrike(events, thrown) {
  panel('<p class="king-line">Did they find you?</p><div id="log" aria-live="polite"></div>');
  if (R.isKing(m, me)) document.querySelector(".king-line").textContent = "Who did you find?";
  for (const e of events) said[e.p].push({ i: e.i, kind: e.by.length ? "trap" : "word", tag: mark(e.by.length ? "Caught" : "Safe") });
  await wait(900);
  for (const [j, k] of m.kings.entries()) {
    const put1 = entry(k.p, name(k.p));
    for (const i of thrown[j]) {
      const got = events.filter((e) => e.by.includes(j) && e.i === i), b = bubble(k.p, word(i), "royal");
      await wait(900);
      b.remove();
      await Promise.all(got.map(async (e) => {
        await fly(k.p, e.p, "crit", word(i));
        seat(e.p).classList.add("out"); pop(e.p, "Caught!", "hit"); splat(e.p);
        pop(k.p, "+" + pt(R.N.caught)); add(k.p, "caught " + name(e.p, true), R.N.caught);
      }));
      const tag = mark(got.length ? `Caught ${esc(both(got.map((e) => e.p), true))}` : "Nobody");
      put1(word(i), got.length ? "crit" : "none", tag);
      said[k.p].push({ i, kind: got.length ? "crit" : "none", tag });
      await wait(m.kings.length > 1 ? 700 : 1100);
    }
  }
  const safe = events.filter((e) => !e.by.length);
  for (const e of safe) { pop(e.p, "+" + pt(e.pts)); add(e.p, "stayed hidden", e.pts); }
  const caught = events.length - safe.length;
  await shout(caught ? `${caught} of ${events.length} caught` : "Nobody got caught", safe.length ? `${safe.length} stayed hidden` : "", !caught, 3000);
}

function sheet(html) {
  $("sheet")?.remove();
  $("game").insertAdjacentHTML("beforeend", `<div id="sheet" role="dialog" aria-modal="true"><div>${html}</div></div>`);
}
const ranked = () => m.score.map((_, p) => p).sort((a, b) => m.score[b] - m.score[a] || a - b);
const made = (p) => Object.values(tally[p]).reduce((a, b) => a + b, 0);
// After every round: what everyone wrote, big, with what it did and who made what. It stays until everyone is ready.
async function board(button = "Ready", note = "") {
  sheet(`<div id="time"><i></i></div><h2>${esc(C.ask[m.topic])}</h2>${note ? `<p class="say">${esc(note)}</p>` : ""}<ol class="board">${ranked().map((p) => {
    const why = Object.entries(tally[p]).map(([w, n]) => `<span>${esc(w[0].toUpperCase() + w.slice(1))} <b>+${pt(n)}</b></span>`).join(""), k = m.kings.some((x) => x.p === p);
    return `<li class="${p === me ? "me" : ""}">${av(p, 56, k)}<div class="by">${esc(name(p))}</div><div class="sum">${pt(m.score[p])}${made(p) ? `<em>+${pt(made(p))}</em>` : ""}</div><div class="words">${said[p].length ? said[p].map((w) => `<span class="w ${w.kind === "secret" ? "crit" : w.hits ? kindOf(w) : w.kind}">${esc(word(w.i))}${w.tag}</span>`).join("") : '<span class="w none">Nothing</span>'}</div>${why ? `<div class="why">${why}</div>` : ""}</li>`;
  }).join("")}</ol><button id="next">${esc(button)}</button>`);
  $("sheet").classList.add("wide");
  const done = clock(R.N.boardSecs, lockTimes(m.score.map((_, p) => p), R.N.boardSecs), true);
  $("next").addEventListener("click", () => { $("next").textContent = "Waiting for the others"; $("next").disabled = true; waiting?.(); });
  await done;
  unready();
  $("sheet").remove();
}
const CURSED = {
  letter: (c, who, one) => [`No ${caps(c.letters)}`, `${who} can't use them. One more letter goes every round ${one ? `${who} survives` : who === "You" ? "you last" : "they last"}.`],
  must: (c, who, one) => ["Letter combo", `${who} ${one ? "needs" : "need"} two set letters in a row in the answer. New ones every round.`],
  hurry: (c, who, one) => ["Hurry up", `${who} ${one ? "gets" : "get"} half the time to hide an answer.`],
  mouth: (c, who, one) => ["Big mouth", `Everyone gets one more hint about ${one ? `${who}'s` : "the"} answer, every round.`],
  lips: (c, who, one) => ["Loose lips", `Everyone will see if ${who} ${one ? "goes" : "go"} for a bounty.`],
  ammo: () => ["Extra ammo", "Everyone throws one more word."],
  strict: () => ["Strict question", "The next question only has a few answers. Everyone gets one word."]
};
// The break's picks, on one clock: the crowd's curse or upgrades, and the king's secret perk. Then the curse is shown to everyone.
async function rest() {
  const mine = m.kings.find((k) => k.p === me), deck = R.curses(m), perks = m.kings.map((k) => R.perks(m, k)), gifts = mine ? perks[mine.seat] : [];
  const ups = m.score.map((_, p) => (R.isKing(m, p) || deck.length ? [] : R.upgrades(m, p)));
  const picks = deck.length ? Object.fromEntries(R.crowd(m).map((p) => [p, B.vote(m, deck)])) : {}, cursed = m.kings.filter((k) => k.reign);
  const card = (id, art, title, small, off) => `<button type="button" id="${id}"${off ? " disabled" : ""}><i class="pic">${art}</i>${title}<small>${small}</small><span class="votes"></span></button>`;
  const vote = deck.length ? `<h${mine ? 3 : 2}>${mine ? "The crowd is picking" : "Pick"} a curse for ${both(cursed.map((k) => k.p), true)}</h${mine ? 3 : 2}>${mine ? "" : '<p class="say">Most votes wins. It stays until the king falls.</p>'}<div class="cards">${deck.map((c, i) => card("card" + i, ICONS[c.id], CURSES[c.id][0] + (c.letters ? caps(c.letters) : ""), CURSES[c.id][1], mine)).join("")}</div>` : "";
  const gift = gifts.length ? `<h2>Pick a perk for next round</h2><div class="cards">${gifts.map((id) => card("perk-" + id, ICONS.crown, ...perkCard(id))).join("")}</div><p class="say" id="argsay"></p><div class="opts" id="arg"></div>` : "";
  const gear = ups[me].length ? `<h2>Pick an upgrade</h2><p class="say">You keep it all match.</p><div class="cards">${ups[me].map((u, i) => card("up" + i, `<b>+${pt(R.UPGRADES[u.id].more)}</b>`, UPS[u.id][0], esc(upText(u)))).join("")}</div>` : "";
  if (!vote && !gift && !gear) await moment({ cls: "gold", art: ICONS.crown, title: "The crowd is picking upgrades", ms: 2600 });
  else sheet(`<div id="time"><i></i></div>${gift}${gear}${vote}<button id="next">Ready</button>`);
  if ($("sheet")) {
    const cast = (p, i) => { document.querySelector(`#sheet [data-v="${p}"]`)?.remove(); $("card" + i)?.querySelector(".votes").insertAdjacentHTML("beforeend", `<span data-v="${p}">${av(p, 24)}</span>`); };
    const times = lockTimes(m.score.map((_, p) => p), R.N.breakSecs);
    delete picks[me];
    if (deck.length) for (const [p, i] of Object.entries(picks)) wait(Math.min(times[p], 1500 + 500 * Object.keys(picks).indexOf(p))).then(() => cast(+p, i));
    const done = clock(R.N.breakSecs, times, true);
    if (!mine) deck.forEach((_, i) => $("card" + i).addEventListener("click", () => { picks[me] = i; cast(me, i); deck.forEach((_, j) => $("card" + j).setAttribute("aria-pressed", j === i)); }));
    let up = 0, chosen = null;   // nothing picked: the first upgrade, no perk
    ups[me].forEach((_, i) => $("up" + i).addEventListener("click", () => { up = i; ups[me].forEach((_, j) => $("up" + j).setAttribute("aria-pressed", j === i)); }));
    const choose = (id, arg) => { chosen = [id, arg]; };
    if (gift) for (const id of gifts) $("perk-" + id).addEventListener("click", () => {
      gifts.forEach((x) => $("perk-" + x).setAttribute("aria-pressed", x === id));
      const opts = id === "shield" ? R.crowd(m).map((p) => [p, name(p)]) : id === "pick" ? R.questions(m).map((t) => [t, C.ask[t]]) : id === "bet" ? [[true, "Yes"], [false, "No"]] : [];
      $("argsay").textContent = id === "bet" ? betText() : "";
      choose(id, opts[0]?.[0]);
      $("arg").innerHTML = opts.map(([v, text], i) => `<button type="button" class="quiet" aria-pressed="${!i}" data-v="${esc(v)}">${esc(text)}</button>`).join("");
      $("arg").querySelectorAll("button").forEach((b, i) => b.addEventListener("click", () => { choose(id, opts[i][0]); $("arg").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); }));
    });
    $("next").addEventListener("click", () => { $("next").textContent = "Waiting for the others"; $("next").disabled = true; waiting?.(); });
    await done;
    unready();
    ups.forEach((u, p) => { if (u.length) R.upgrade(m, p, u[p === me ? up : B.vote(m, u)]); });
    m.kings.forEach((k, j) => { const pick = k.p === me ? chosen : perks[j].length ? B.perk(m, k, perks[j]) : null; if (pick) R.perk(m, k, ...pick); });
    $("sheet").remove();
  } else {
    ups.forEach((u, p) => { if (u.length) R.upgrade(m, p, u[B.vote(m, u)]); });
    m.kings.forEach((k, j) => { if (k.p !== me && perks[j].length) R.perk(m, k, ...B.perk(m, k, perks[j])); });
  }
  if (deck.length) {
    const won = R.vote(m, deck, Object.values(picks), C.strict), [title, small] = CURSED[won.id](won, both(cursed.map((k) => k.p), won.id === "lips"), cursed.length === 1 && cursed[0].p !== me), voters = Object.entries(picks).filter(([, i]) => deck[i] === won).map(([p]) => +p);
    draw();
    await moment({ cls: "curse", art: ICONS[won.id], kick: `The curse on ${both(cursed.map((k) => k.p), true)}`, title, small, html: `<div class="voters">${voters.map((p) => av(p, 34)).join("")}<span>${voters.length} vote${voters.length === 1 ? "" : "s"}</span></div>`, ms: 4200 });
  }
}

const TWISTS = {
  strike: { name: "The king strikes back", crowd: () => ["Swap! This time you hide an answer", `${m.kings.length > 1 ? "Each" : "The"} king throws ${R.hunts(m)} words at everyone`, `Not found? That's +${pt(R.N.safe)}, plus any bounty you fit`], king: () => ["Swap! Everyone else hides an answer", `You throw ${R.hunts(m)} words at them`, `Each player you find is +${pt(R.N.caught)}`] },
  tale: { name: "Tall tale", crowd: () => ["No hints this round. The king gives a clue instead", "It might be a lie", "Say true or lie, then throw"], king: () => ["Hide your answer", "Give the crowd a clue instead of hints. True or a lie, you pick", `Everyone who gets it wrong hands you ${pt(R.N.call)}, up to ${pt(R.N.fooled)}`] },
  gold: { name: "Gold rush", crowd: () => ["Bounties pay triple this round", "The king has to hide an answer that fits one"], king: () => ["Bounties pay triple this round", "You have to hide an answer that fits one"] },
  masks: { name: "Who threw it?", crowd: () => ["Throw words like normal, but nobody sees who threw what", "Then one word gets held up", "Everyone taps who they think threw it"], king: () => ["Everyone throws, but you won't see who threw what", "Then one word gets held up", `Tap who you think threw it. You get +${pt(R.N.accuse[1])} if you're right`] },
  auction: { name: "Bounty auction", crowd: () => ["Everyone votes for a bounty", "The winner pays double this round", `${m.kings.length > 1 ? "The kings see" : "The king sees"} it before hiding`], king: () => ["Everyone votes for a bounty", "The winner pays double this round", "Then you hide. Go for it, or stay clear?"] },
  last: { name: "Last stand", crowd: () => ["Double damage and double points", `Whoever wears ${m.kings.length > 1 ? "a" : "the"} crown at the end gets +${pt(R.N.finale)}`], king: () => ["Double damage and double points", `Keep the crown to the end for +${pt(R.N.finale)}`] }
};
// Everything that is different this round, each thing on its own, before the question.
let bans = {};   // the letters each king was shown to be without
let before = { throws: 1 };   // last round: words thrown, and the longest king with their rounds
async function news(mineK) {
  const strike = m.twist === "strike", long = [...m.kings].sort((a, b) => b.reign - a.reign)[0];
  if (mineK && !strike && !seen.has("king")) await moment({ cls: "gold", art: ICONS.crown, title: "You're the king", steps: ["Hide an answer nobody will guess", "No hints in your first round. After that they get one more each round", "Survive the round. The longer you last, the more you make"], gate: true });
  if (mineK && !strike) seen.add("king");
  if (m.twist) await moment({ cls: "twist", art: ICONS[m.twist], kick: m.twist === "last" ? "" : "Twist", title: TWISTS[m.twist].name, steps: TWISTS[m.twist][mineK ? "king" : "crowd"](), gate: true });
  if (m.twist === "auction") await bidding(mineK);
  if (!strike && !m.strict) for (const k of m.kings) {   // a letter ban that has gained a letter since it was last on screen
    if (k.banned.length > (bans[k.p] ?? Infinity)) await moment({ cls: "curse", art: ICONS.letter, kick: "One more letter gone", title: `No ${caps(k.banned)}`, small: `${name(k.p)} ${k.p === me ? "keep" : "keeps"} surviving, so the ban keeps growing.`, ms: 3400 });
    bans[k.p] = k.banned.length || undefined;
  }
  if (!mineK && m.kings.some((k) => k.perk === "clock") && !strike) await moment({ cls: "ammo", art: ICONS.hurry, title: "Half the time!", small: `${name(m.kings.find((k) => k.perk === "clock").p)} sped up your clock.`, ms: 2800 });
  if (!mineK && !strike && m.under[me] && !seen.has("under")) { seen.add("under"); await moment({ cls: "teal", art: ICONS.up, kick: "Underdog", title: `+${pt(m.under[me] * R.worth(m))} on every word`, small: "The further behind the leader you are, the harder you hit.", ms: 3600 }); }
  if (!mineK && !strike && m.low.includes(me) && !seen.has("slayer")) { seen.add("slayer"); await moment({ cls: "teal", art: ICONS.strike, kick: "Giant slayer", title: `+${pt(R.N.slayer * R.worth(m))} if you take the crown`, small: "You're near the bottom, so it's worth more to you. Guess the king's answer in the round they fall.", ms: 4200 }); }
  if (m.strict) await moment({ cls: "ammo", art: ICONS.strict, title: mineK ? "Everyone throws 1 word" : "You throw 1 word", small: `There are only ${C.lists[m.topic].length} possible answers.`, ms: 3200 });
  else if (!strike && m.throws !== before.throws) {
    const ammo = m.kings.some((k) => R.has(k, "ammo")), more = m.throws > before.throws, stayed = long.p === before.p && long.reign > before.reign, who = name(long.p);
    await moment({ cls: "ammo", kick: more ? "More words!" : stayed ? "Fewer words" : "Fresh start", title: `${mineK ? "Everyone throws" : "You throw"} ${m.throws} word${m.throws > 1 ? "s" : ""} now`, html: `<div class="deal">${rep(m.throws, (i) => `<i style="--i:${i}">Word ${i + 1}</i>`)}</div>`,
      small: !more ? (stayed ? "Back to the usual number." : long.reign ? `The king who lasted longest is gone. ${who} ${long.p === me ? "have" : "has"} survived ${long.reign} round${long.reign > 1 ? "s" : ""}.` : "There's a new king, so it starts over.") : ammo && !long.reign ? "That's the extra ammo curse." : `${who} ${long.p === me ? "have" : "has"} survived ${long.reign} round${long.reign > 1 ? "s" : ""}. The longer a king lasts, the more words get thrown${ammo ? ", and the curse adds one" : ""}.`, ms: 4200 });
  }
  if (!strike && !m.strict) before = { throws: m.throws, p: long.p, reign: long.reign };
  if (!mineK && m.quests[me] && !seen.has("quest")) { seen.add("quest"); await moment({ cls: "teal", art: ICONS.quest, kick: "New: secret quests", title: QUESTS[m.quests[me]], small: `Do that this round for +${pt(R.N.quest * R.worth(m))}. Nobody else sees yours.`, gate: true }); }
  await moment({ cls: "ask-it", kick: `Round ${m.round} of ${m.rounds}`, title: C.ask[m.topic], html: `<div class="sprung">${[...bountyTiles(null), ...(strike ? [] : limits())].join("")}</div>`, small: strike ? "" : m.kings.length > 1 ? "Each king traps one of the bounties" : "One of the bounties gets trapped", ms: 3400 });
}
// Bounty auction: everyone votes at once, the kings too, and the bounty with the most votes pays double.
async function bidding(mineK) {
  const votes = m.score.map((_, p) => (p === me ? null : B.bid(m))), times = lockTimes(votes.map((_, p) => p), R.N.bidSecs), done = clock(R.N.bidSecs, times);
  const cast = (p) => { document.querySelector(`#panel [data-v="${p}"]`)?.remove(); $("bid" + votes[p])?.querySelector(".votes").insertAdjacentHTML("beforeend", `<span data-v="${p}">${av(p, 28, R.isKing(m, p))}</span>`); };
  panel(`<h2 class="ask">${esc(C.ask[m.topic])}</h2><p class="say" id="say">Which bounty should pay double?${mineK ? " You hide after this." : ""}</p><div class="bids">${m.bounties.map((b, i) => `<button type="button" class="quiet" id="bid${i}"><b>${pays(b)}</b><span>${esc(askText(b))}</span><span class="votes"></span></button>`).join("")}</div>`);
  m.bounties.forEach((_, i) => $("bid" + i).addEventListener("click", () => { votes[me] = i; cast(me); m.bounties.forEach((_, j) => $("bid" + j).setAttribute("aria-pressed", j === i)); waiting?.(); }));
  for (const p in times) wait(Math.min(times[p], 900 + 350 * p)).then(() => cast(+p));
  await done;
  unready();
  for (const p of votes.keys()) if (votes[p] !== null) cast(p);
  await wait(900);
  const won = R.auction(m, votes), n = votes.filter((v) => v === won).length;
  await moment({ cls: "gold", art: ICONS.auction, kick: `${n} of ${votes.length} votes`, title: `${pays(m.bounties[won])} now`, small: askText(m.bounties[won]), ms: 3000 });
}
async function round() {
  save();
  tally = m.score.map(() => ({})); said = m.score.map(() => []);
  const start = m.score.slice();
  R.startRound(m, C.lists);
  list = C.lists[m.topic];
  const words = kinds.map((s) => B.know(m, list, s)), everyone = m.score.map((_, p) => p), crowd = R.crowd(m), mineK = m.kings.find((k) => k.p === me);
  panel(`<p class="say big-say">${mineK ? "You're the king." : `${kings()} ${m.kings.length > 1 ? "are" : "is"} on the throne.`}</p>`);
  draw();
  await wait(700);
  await news(mineK);
  if (m.twist === "strike") {
    const n = R.hunts(m), mine = [], done = clock(R.N.writeSecs, lockTimes(everyone, R.N.writeSecs));
    if (mineK) askWords(mine, n, "Someone's hiding this", "Throw", mineK, `Throw ${n} words. Each player you find pays you ${pt(R.N.caught)}.`);
    else askWords(mine, 1, "Your secret answer", "Hide it", true, `+${pt(R.N.safe)} if ${kings(true)} ${m.kings.length > 1 ? "don't" : "doesn't"} find you.`);
    await done;
    const hides = crowd.map((p) => ({ p, i: p === me ? mine[0] ?? null : B.hide(m, null, list, words[p], kinds[p]) })), thrown = m.kings.map((k) => (k.p === me ? mine : B.hunt(m, k, list, words[k.p], kinds[k.p])));
    theatre(true);
    const events = R.strike(m, list, hides, thrown);
    await showStrike(events, thrown); theatre(false);
  } else await hunt(words, everyone, crowd, mineK);
  await crowning(start);
  await board(R.matchOver(m) ? "Final scores" : "Ready");
  if (!R.matchOver(m)) await rest();
}
// The end of a round: fallen kings are thrown off, and the points listed have to add up to the score.
async function crowning(start) {
  const old = m.kings, falls = R.endRound(m), now = m.kings;
  m.kings = old;   // the stage still shows the round's kings while they fall
  draw();
  for (const e of falls) {
    add(e.heir, "took the throne", e.pts); add(e.heir, "giant slayer", e.slayer);
    moving = true; await usurp(e); moving = false;
    m.kings = m.kings.map((k) => (k.seat === e.seat ? now[e.seat] : k)); draw();
    const [takes, others] = [e.heir === me ? "take" : "takes", falls.length < 2 && old[e.seat].guessers.length > 1];
    if (e.slayer) await shout("Giant slayer!", `${name(e.heir)} ${takes} the throne from the bottom. +${pt(e.pts + e.slayer)}`, true, 3000);
    else await shout(`${name(e.heir)} ${takes} the throne`, e.guessed ? `For guessing the king's answer${others ? ", with the fewest points of those who did" : ""}. +${pt(e.pts)}` : `Nobody ${old[e.seat].guessers.length ? "else " : ""}guessed it, so the crown goes to whoever has the fewest points${falls.length > 1 ? " and no crown" : ""}`, e.guessed, 2800);
  }
  m.kings = now;
  if (R.matchOver(m)) {
    for (const k of m.kings) add(k.p, "last crown", R.N.finale);
    draw();
    await shout(`${both(m.kings.map((k) => k.p))} ${m.kings.length > 1 || m.kings[0].p === me ? "keep" : "keeps"} the crown`, `+${pt(R.N.finale)} for wearing it at the end`, true, 2600);
  }
  tally.forEach((t, p) => { const sum = Object.values(t).reduce((a, b) => a + b, 0); if (sum !== m.score[p] - start[p]) console.error("tally", p, t, m.score[p] - start[p]); });
  draw();
}
const unready = () => document.querySelectorAll(".ready").forEach((e) => e.classList.remove("ready"));
// Every round but a strike. The kings hide while the crowd writes ideas down. Then the crowd throws as the hints come, while
// the kings set their traps, and it all lands.
async function hunt(words, everyone, crowd, mineK) {
  const tale = m.twist === "tale", move = {}, draft = { is: [], calls: [] }, ideas = [];
  stage = 0; thrownAt = {};
  for (const k of m.kings) if (k.p !== me) { R.hide(m, k, list, B.hide(m, k, list, words[k.p], kinds[k.p])); if (tale) k.clue = B.clue(m, R.clues(m, k, list)); }
  const secs = Math.max(...m.kings.map((k) => R.hideSecs(m, k))), ready = Object.fromEntries(m.kings.filter((k) => k.p !== me).map((k) => [k.p, (0.4 + 0.3 * Math.random()) * R.hideSecs(m, k) * 1000 * pace]));
  const first = clock(mineK ? R.hideSecs(m, mineK) : secs, ready, true, "time", !mineK);
  if (mineK) askHide(mineK, move, () => { if (tale) askClue(mineK, move); else { panel(hiding(move)); waiting?.(); } });
  else askIdeas(ideas);
  await first;
  unready();
  if (mineK) {
    R.hide(m, mineK, list, move.answer ?? null);
    move.answer = mineK.answer;
    if (tale) mineK.clue = move.clue || B.clue(m, R.clues(m, mineK, list));
  }
  if (tale) for (const k of m.kings) await moment({ cls: "gold", art: av(k.p, 96, true), kick: `${name(k.p)} ${k.p === me ? "say" : "says"}`, title: `"${clueText(k.clue)}"`, small: mineK ? "" : "True, or a lie?", ms: m.kings.length > 1 ? 2600 : 3200 });
  else { const hints = R.stages(m) > 0, long = hints && !seen.has("hints"), many = m.kings.length > 1; if (hints) seen.add("hints"); await moment({ cls: "ammo", art: ICONS.crown, title: mineK ? "They're throwing now" : many ? "The answers are in" : "The answer is in", small: m.strict ? "" : mineK ? !R.hints(m, mineK) ? "No hints in your first round. Set your trap." : R.hints(m, mineK) > 1 ? "They get hints as they go. Pick which letters, and set your trap." : "They get a hint soon. Set your trap." : long ? "Throw your words. Hints keep coming, but guessing early pays more." : hints ? "Start throwing" : "Start throwing. No hints about a new king.", ms: long ? 3400 : 1600 }); }
  const plans = Object.fromEntries(crowd.filter((p) => p !== me).map((p) => [p, B.plan(m, m.throws, kinds[p])]));
  const half = $("word")?.value;   // a word still being typed isn't lost
  if (mineK) askTrap(mineK, move); else if (tale) askCall(draft, ideas); else askThrows(draft, ideas);
  if (!mineK && half) { $("word").value = half; $("word").dispatchEvent(new Event("input")); }
  await volley(plans, draft, move, mineK);
  const throws = crowd.map((p) => { if (p === me) return { p, ...draft, at: draft.is.map((i) => thrownAt[i]) }; const calls = tale ? m.kings.map(() => B.call(m)) : []; return { p, calls, ...B.guess(m, p, list, words[p], plans[p], m.kings.flatMap((k, j) => (calls[j] ? [k.clue] : [])), kinds[p]) }; });
  for (const k of m.kings) { R.trap(m, k, k.p !== me ? B.trap(m) : move.trap); if (k.p === me ? move.dare : B.dare(m, k)) R.dare(m, k); }
  theatre(true);   // drawn before anything lands, so no bar or score gives the ending away
  const typed = Object.fromEntries(throws.map((s) => [s.p, s.is.length]));
  for (const s of throws) R.fill(m, list, s.is, m.throws);   // short of words when time is up: a common one is drawn
  const events = R.land(m, list, throws);
  await drum(); await show(events, typed); theatre(false);
}

// --- who is this? ---
// Tap any face, or My stuff: what that player has, in plain words. The clock keeps running behind it. While words fly
// it leaves out health and points, which are already the final ones.
function about(p) {
  const k = m.kings.find((x) => x.p === p), rows = [], row = (big, title, text) => rows.push(`<li><b>${big}</b><span>${esc(title)}<small>${esc(text)}</small></span></li>`);
  if (k) {
    row(ICONS.crown, k.p === me ? "You're the king" : "The king", `${moving ? "" : `${pt(k.health)} of ${pt(k.full)} health. `}${k.reign ? `${k.reign} round${k.reign > 1 ? "s" : ""} survived` : "New on the throne"}`);
    for (const c of k.curses) row(ICONS[c.id], CURSES[c.id][0] + (c.letters ? caps(c.letters) : ""), CURSES[c.id][1]);
    if (p === me && k.perk) row(ICONS.up, PERKS[k.perk][0], perkText(k));
  }
  if (p === me && !k && m.quests?.[me]) row("+" + pt(R.N.quest * R.worth(m)), "Your secret quest", QUESTS[m.quests[me]]);
  if (m.low?.includes(p) && !k) row("+" + pt(R.N.slayer * R.worth(m)), "Giant slayer", "For guessing the king's answer in the round they fall, from the bottom");
  if (m.under[p]) row("+" + pt(m.under[p] * R.worth(m)), "Underdog", "On every word, for being behind the leader");
  for (const u of m.upgrades[p]) row("+" + pt(R.UPGRADES[u.id].more * R.worth(m)), UPS[u.id][0], UPS[u.id][1](u.x) + (k ? ". Works when back in the crowd" : ""));
  if (!m.upgrades[p].length) row(ICONS.up, "No upgrades yet", "The crowd picks one after some rounds, and keeps it all match");
  $("about")?.remove();
  $("game").insertAdjacentHTML("beforeend", `<div id="about"><div role="dialog" aria-label="About ${esc(name(p, true))}"><header>${av(p, 56, !!k)}<h2>${esc(name(p))}</h2>${moving ? "" : `<span>${pt(m.score[p])} points</span>`}</header><ul>${rows.join("")}</ul><button id="close">Close</button></div></div>`);
  $("about").addEventListener("click", (e) => { if (e.target.id === "about" || e.target.id === "close") $("about").remove(); });
  $("close").focus();
}
$("game").addEventListener("click", (e) => {
  const b = e.target.closest("[data-seat]");
  if (!b) return;
  if (tapped) tapped(+b.dataset.seat); else about(+b.dataset.seat);
});
$("mine").addEventListener("click", () => { if (m?.kings.length) about(me); });
addEventListener("keydown", (e) => { if (e.key === "Escape") ($("help") || $("about"))?.remove(); });

// --- the walkthrough: two practice rounds on the real screens, with someone pointing at things ---
let lesson = false;
function point(sel) {   // everything but the thing pointed at goes dark
  const spot = $("spot"), r = document.querySelector(sel)?.getBoundingClientRect();
  if (!spot || !r) return;
  Object.assign(spot.style, { left: r.left - 8 + "px", top: r.top - 8 + "px", width: r.width + 16 + "px", height: r.height + 16 + "px" });
  const c = $("coach"), low = r.top + r.height / 2 > innerHeight / 2, edge = document.querySelector(sel).closest("#panel") ? Math.min(r.top, $("panel").getBoundingClientRect().top) : r.top, room = innerHeight - r.bottom - 20;
  Object.assign(c.style, low ? { bottom: Math.min(innerHeight - edge + 14, innerHeight - c.offsetHeight - 8) + "px", top: "auto" } : { top: (room > c.offsetHeight ? r.bottom + 18 : innerHeight - c.offsetHeight - 12) + "px", bottom: "auto" });
}
const hush = () => { $("coach")?.remove(); $("spot")?.remove(); };
// With a button it waits for a tap. Without one it stays while the person does what it says.
function coach(text, sel, button = "Next") {
  hush();
  const id = live;
  $("game").insertAdjacentHTML("beforeend", `<div id="spot"></div><div id="coach" role="status"><p>${text}</p>${button ? `<button id="on">${button}</button>` : ""}</div>`);
  if (button) $("spot").classList.add("block");
  point(sel);
  if (!button) return null;
  $("on").focus();
  return new Promise((ok) => $("on").addEventListener("click", () => { hush(); if (id === live) ok(); }));
}
const at = (...names) => names.map((n) => R.find(list, n)).filter((i) => i >= 0);
async function tutorial() {
  live++; lesson = true; moving = false; tapped = null;
  me = 0; faces.splice(0, faces.length, mascot, ...[3, 1, 12, 5].filter((i) => i !== mascot).slice(0, 3));
  m = R.newMatch({ players: 4, seed: 1, rounds: 4, topics: ["pizza_topping", "ice_cream_flavor", "sport", "job"], kings: [1] });
  m.topics = ["pizza_topping", "ice_cream_flavor", "sport", "job"]; m.twists = {};
  $("lobby").hidden = true; $("game").hidden = false; $("stage").innerHTML = ""; $("sheet")?.remove(); $("quit").textContent = "Skip tutorial";
  const [k] = m.kings, king = esc(name(1)), fresh = (bounties) => { tally = m.score.map(() => ({})); said = m.score.map(() => []); R.startRound(m, C.lists); m.bounties = bounties.map((b) => ({ ...b, once: b.pay })); list = C.lists[m.topic]; };
  // Round 1, in the crowd: a king who has lasted, so the hints are already out, and only the king's answer is taken.
  fresh([{ kind: "start", x: "p", pay: 1 }, { kind: "short", x: 5, pay: 3 }]);
  k.full = 24; k.health = 6;   // low enough that the right answer always takes the crown
  let start = m.score.slice();
  const [mine] = at("pepperoni"), draft = { is: [], calls: [] };
  R.hide(m, k, list, mine); R.trap(m, k, 1); Object.assign(k, { reign: 3, hinted: 3, letters: [0, 5] }); stage = 3; thrownAt = {};
  askThrows(draft); draw();
  document.querySelector("#panel form").inert = true;   // nothing to throw until it says so
  await coach(`This is ${king}, the king. ${king} is secretly hiding one answer to a question.`, "#seat1");
  await coach("This is the question. Everyone in the crowd types an answer, and all of them get thrown at the king.", "#panel .ask");
  await coach(`${king} has been king for a while, so you get hints. The sooner you guess the answer, the more it pays.`, "#hints");
  await coach(`This is ${king}'s health. Every word does damage. When it runs out, whoever guessed the answer is the new king.`, "#plate0");
  await coach("Bounties make a word worth more. But the king trapped one of these two, and you don't know which. A trapped word still hits, but it pays the king too.", ".g-bounty");
  const typed = clock(0);
  document.querySelector("#panel form").inert = false;
  if (matchMedia("(hover:hover)").matches) $("word").focus();
  coach(`Your turn. What pizza topping is ${king} hiding? Look at the letters, then type it and throw it.`, "#panel form", "");
  await typed;
  hush();
  const other = at("mushrooms", "olives", "bacon", "ham", "sausage", "onions").filter((i) => i !== mine);
  const short = other.find((i) => R.trapped(m, k, list, i)), rest3 = other.filter((i) => i !== short && !R.trapped(m, k, list, i));
  theatre(true);
  let events = R.land(m, list, [{ p: 0, ...draft }, { p: 2, is: [short] }, { p: 3, is: [rest3[0]] }]);
  await drum(); await show(events); theatre(false);
  await crowning(start);
  await coach(`You guessed the king's exact answer, which did ${pt(R.N.crit[3])} extra damage. Now you're the king!`, "#seat0");
  await board("Next", "You get this after every round, with where the points came from.");
  // Round 2, on the throne: nobody gets it.
  fresh([{ kind: "words", x: 1, pay: 1 }, { kind: "long", x: 11, pay: 3 }]);
  start = m.score.slice();
  const move = {}, you = m.kings[0];
  let hid; const trapped = new Promise((ok) => { hid = ok; }), locked = clock(0);
  askHide(you, move, () => { R.hide(m, you, list, move.answer); askTrap(you, move); hid(); }); draw();
  coach("Now you hide an answer. The crowd is guessing, so skip the obvious ones. Type any ice cream flavor.", "#panel form", "");
  await trapped;
  coach("You're a new king, so they get no hints. They get one more each round you last. Now trap a bounty. Pick the one you think they'll go for. Every word that fits it pays you.", ".traps", "");
  await locked;
  hush();
  R.trap(m, you, move.trap);
  const guess = at("vanilla", "chocolate", "cookies and cream", "strawberry", "mint chocolate chip", "coffee").filter((i) => i !== move.answer);
  theatre(true);
  events = R.land(m, list, [1, 2, 3].map((p, j) => ({ p, is: [guess[j]] })));
  await drum(); await show(events); theatre(false);
  await crowning(start);
  await coach("You survived! Kings make points every round they last. But the longer you stay, the more words they get to throw.", "#seat0");
  await coach("Tap yourself or <b>My stuff</b> any time to see what you've got. Tap anyone else to see theirs.", "#mine");
  await moment({ cls: "gold", art: ICONS.crown, title: "That's the game", steps: ["Between rounds you pick upgrades, or the crowd puts a curse on the king", "Rounds marked ? have a twist. It gets explained when it happens", "Most points at the end wins, king or not"], gate: true, button: "Start the match" });
  begin();
}

// Spin for the crown: everyone picks a number around the wheel, then the crown goes round and stops at one.
async function opener() {
  const n = R.N.wheel, two = R.thrones(m.score.length) > 1, at = (v, r) => { const a = v / n * 2 * Math.PI; return `left:${50 + r * Math.sin(a)}%;top:${50 - r * Math.cos(a)}%`; };
  moving = true;   // there are no thrones to draw yet
  $("round").innerHTML = $("mine").innerHTML = "";
  $("stage").innerHTML = `${ARENA}<div id="cast"><div id="wheel"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="80" fill="#93306a" ${L}/><circle cx="100" cy="100" r="50" fill="#ffc22e" ${L}/>${rep(n, (i) => `<path d="M100 ${i % 5 ? 26 : 23}v${i % 5 ? 4 : 10}" transform="rotate(${i / n * 360} 100 100)" stroke="#fff1d6" stroke-width="${i % 5 ? 1.2 : 2.4}"/>`)}</svg>${[n, n / 4, n / 2, n * 3 / 4].map((v) => `<b class="num" style="${at(v, 30)}">${v}</b>`).join("")}<b id="middle">?</b><i class="hand" id="hand"></i></div></div>`;
  panel(`<div class="ask"><h2>Spin for the crown</h2></div><p class="say">Pick a number. The ${two ? "two closest are the first kings, and the closest gets more health" : "closest is the first king"}.</p><div class="pickn"><input type="range" id="pickn" min="1" max="${n}" aria-label="Your number"><button id="lock">Lock in</button></div>`);
  let mine = 1 + Math.floor(Math.random() * n), locked = false;
  const mark = (p, v, cls = "") => $("wheel").insertAdjacentHTML("beforeend", `<div class="mark ${cls}" id="mark${p}" style="${at(v, 45)}">${av(p, 34)}</div>`);
  const show = (v) => { if (locked) return; mine = v; $("pickn").value = v; $("middle").textContent = v; $("mark" + me)?.remove(); mark(me, v, "me"); };
  show(mine);
  $("pickn").addEventListener("input", (e) => show(+e.target.value));
  $("wheel").addEventListener("click", (e) => { const b = $("wheel").getBoundingClientRect(), a = Math.atan2(e.clientX - b.left - b.width / 2, b.top + b.height / 2 - e.clientY); show(Math.round(a / 2 / Math.PI * n + n - 1) % n + 1); });
  const done = clock(R.N.spinSecs, lockTimes(m.score.map((_, p) => p), R.N.spinSecs));
  $("lock").addEventListener("click", () => { locked = true; $("lock").disabled = $("pickn").disabled = true; $("lock").textContent = "Locked in"; waiting?.(); });
  await done;
  locked = true;
  const picks = m.score.map((_, p) => (p === me ? mine : B.wheel(m))), won = R.spin(m, picks);
  panel("");
  $("middle").textContent = "";
  picks.forEach((v, p) => { if (p !== me) mark(p, v); });
  await wait(1100);
  $("hand").classList.add("on");
  if (!STILL) $("hand").animate([{ transform: "rotate(0)" }, { transform: `rotate(${3 * 360 + won.at / n * 360}deg)` }], { duration: 4200, fill: "forwards", easing: "cubic-bezier(.12,.6,.1,1)" });
  else $("hand").style.transform = `rotate(${won.at / n * 360}deg)`;
  await wait(4500);
  $("middle").textContent = won.at;
  const best = m.kings.map((k) => k.p);
  for (const p of best) $("mark" + p).classList.add("won");
  await wait(900);
  await shout(`${both(best)} ${best.length > 1 || best[0] === me ? "take" : "takes"} the ${best.length > 1 ? "crowns" : "crown"}`, best.map((p) => `${name(p)} picked ${picks[p]}`).join(", "), true, 2800);
  $("stage").innerHTML = ""; moving = false;
}
async function match() {
  live++; moving = false; tapped = null; before = { throws: 1 }; bans = {}; seen.clear(); hush();
  $("game").classList.remove("show"); $("moment")?.remove(); $("about")?.remove();
  $("lobby").hidden = true; $("game").hidden = false; $("stage").innerHTML = ""; $("sheet")?.remove();
  if (!m.kings.length) { save(); await opener(); }
  while (!R.matchOver(m)) await round();
  const top = Math.max(...m.score), winners = m.score.flatMap((s, p) => (s === top ? [name(p)] : []));
  draw();
  sheet(`<h2>${esc(winners.join(" and "))} ${winners.length > 1 || winners[0] === "You" ? "win" : "wins"} with ${pt(top)}</h2><ol class="tally">${ranked().map((p) => `<li class="${p === me ? "me" : ""}">${av(p, 40, R.isKing(m, p))}<span>${esc(name(p))}</span><span class="sum">${pt(m.score[p])}</span></li>`).join("")}</ol><button id="again">Back to the lobby</button>`);
  $("again").addEventListener("click", lobby);
}

// --- how to play: behind the ? on every screen, the lobby too. The clock keeps running behind it. ---
const HELP = [
  ["crown", "The king hides first", "You write down ideas, then throw them. Most points wins."],
  ["strike", "Every word does damage", "Damage is points. Guessing the king's answer does a lot more."],
  ["mouth", "Hints", `None in a king's first round, then one more each round they last, up to 3. A guess is worth ${pt(R.N.crit[0])} before the first one, and less after each.`],
  ["up", "Take the throne", "When the king falls, whoever guessed the answer takes over. If nobody did, last place does."],
  ["gold", "Bounties", "Answers that fit one are worth more."],
  ["trap", "The trap", "A king traps one bounty. Words that fit it pay them."],
  ["letter", "Curses", "The crowd votes them in. They pile up until the king falls."],
  ["ammo", "Between rounds", "Players pick upgrades to keep. Kings pick a one-round perk."],
  ["dare", "Double or nothing", "Once per reign, a king can bet that nobody guesses them."],
  ["quest", "Falling behind?", `Your words hit harder. Guess your way to the crown from the bottom for +${pt(R.N.slayer)}.`],
  ["last", "The last round", `Everything is double. Ending with the crown pays ${pt(R.N.finale)}.`]
];
function help() {
  if ($("help")) return;
  document.body.insertAdjacentHTML("beforeend", `<div id="help"><div role="dialog" aria-modal="true" aria-label="How to play"><h2>How to play</h2><ul>${HELP.map(([art, title, text]) => `<li>${ICONS[art]}<div><h3>${title}</h3><p>${text}</p></div></li>`).join("")}</ul><button id="shut">Close</button></div></div>`);
  $("help").addEventListener("click", (e) => { if (e.target.id === "help" || e.target.id === "shut") $("help").remove(); });
  $("shut").focus();
}
document.querySelectorAll(".ask-help").forEach((b) => b.addEventListener("click", help));

// --- the lobby ---
let mascot = 0;
function lobby() {
  live++; m = null; lesson = false; save(); hush();
  for (const id of ["sheet", "moment", "about"]) $(id)?.remove();
  $("game").classList.remove("show"); $("quit").textContent = "Leave"; $("game").hidden = true; $("lobby").hidden = false;
  $("seed").value = 1 + Math.floor(Math.random() * 999999);
}
function choose(i) {
  mascot = i;
  document.querySelectorAll("#pick button").forEach((b, j) => b.setAttribute("aria-pressed", j === i));
  $("face").style.cssText = `--c:${i % 5};--r:${Math.floor(i / 5)}`;
}
document.querySelector(".poster").insertAdjacentHTML("afterbegin", ARENA);
$("pick").innerHTML = NAMES.map((n, i) => `<button type="button"><i class="av" style="--c:${i % 5};--r:${Math.floor(i / 5)}"></i>${n}</button>`).join("");
document.querySelectorAll("#pick button").forEach((b, i) => b.addEventListener("click", () => choose(i)));
$("players").innerHTML = Array.from({ length: R.N.players[1] - R.N.players[0] + 1 }, (_, i) => `<option${i + R.N.players[0] === 8 ? " selected" : ""}>${i + R.N.players[0]}`).join("");
$("quit").addEventListener("click", () => { if (lesson) begin(); else lobby(); });
// The match the lobby asks for, after the walkthrough or without it.
function begin() {
  const players = +$("players").value, seed = parseInt($("seed").value, 10) || 1, as = $("as").value;
  lesson = false; $("quit").textContent = "Leave"; $("learn").checked = false;   // once is enough
  me = 0; pace = +$("pace").value;
  m = R.newMatch({ players, seed, rounds: +$("rounds").value, topics: Object.keys(C.lists).filter((t) => !C.strict.includes(t)), kings: as === "spin" ? [] : [0, 1, 2].slice(as === "king" ? 0 : 1).slice(0, R.thrones(players)) });
  const draw = { r: seed };
  kinds = m.score.map(() => R.shuffle(draw, Object.values(B.STYLES))[0]);
  faces.splice(0, faces.length, mascot, ...R.shuffle(draw, NAMES.map((_, i) => i).filter((i) => i !== mascot)).slice(0, players - 1));
  match();
}
$("go").addEventListener("click", () => { if ($("learn").checked) tutorial(); else begin(); });
let raf = 0;
// The stage is whatever the panel leaves, so it is drawn again when its size changes.
new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const st = $("stage"); if (m?.kings.length && !moving && !$("game").hidden && (st.clientWidth !== spots.W || st.clientHeight !== spots.H)) draw(); }); }).observe($("stage"));

// A new version of this page picks the match up from the start of its round.
let kept = null;
function save() { kept = m && !lesson && JSON.stringify({ m, faces, kinds, pace }); }
window.claude?.hot?.snapshot(() => ({ kept, mascot }));
const boot = (d) => {
  choose(d?.mascot || 0); lobby();
  if (d?.kept) { const s = JSON.parse(d.kept); m = s.m; faces.splice(0, faces.length, ...s.faces); kinds = s.kinds; pace = s.pace; match(); }
};
if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot(window.claude?.hot?.data);
}
