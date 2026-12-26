{ // The Overthrown mock's page: one human against bots. Every rule is in rules.js; this file only asks, shows and moves.
const R = globalThis.Overthrown, B = globalThis.OverthrownBots, C = globalThis.OverthrownContent;
const NAMES = ["Frog", "Toast", "Ghost", "Cactus", "Egg", "Cat", "Cone", "Mushroom", "Shark", "Garlic", "Potato", "Blob", "Duck", "Rock", "Goose", "Toaster"];
const TIERS = ["common", "uncommon", "rare"], CURSES = {
  lips: ["Loose lips", "Everyone sees if the answer is common, uncommon or rare"],
  mouth: ["Big mouth", "Everyone sees how many letters the answer has"],
  hurry: ["Hurry up", "The king gets half the time to hide"],
  letter: ["No letter ", "The answer can't have this letter in it"]
};
const $ = (id) => document.getElementById(id), STILL = matchMedia("(prefers-reduced-motion:reduce)").matches;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const L = 'stroke="#17122b" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
const uri = (svg) => `url('data:image/svg+xml,${encodeURIComponent(svg)}')`;
const ns = 'xmlns="http://www.w3.org/2000/svg"';
document.documentElement.style.setProperty("--crown", uri(`<svg ${ns} viewBox="0 0 80 60"><path d="M10 52 5 16l20 14L40 6l15 24 20-14-5 36z" fill="#ffc22e" ${L}/><circle cx="40" cy="42" r="5" fill="#ef4444"/></svg>`));
document.documentElement.style.setProperty("--heart", uri(`<svg ${ns} viewBox="0 0 60 54"><path d="M30 49C4 30 3 18 7 11c5-8 17-8 23 2 6-10 18-10 23-2 4 7 3 19-23 38z" fill="#ef4444" ${L}/><path d="M15 15c2-3 5-3 7-2" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/></svg>`));
const THINGS = [
  `<svg viewBox="0 0 60 60"><circle cx="30" cy="34" r="21" fill="#ef4444" ${L}/><path d="m30 16-9-7 3 10-10 2 12 4 4 7 4-7 12-4-10-2 3-10z" fill="#3fae5a" stroke="#17122b" stroke-width="3"/></svg>`,
  `<svg viewBox="0 0 60 60"><path d="M14 6h22l-2 24 18 10c5 4 4 13 0 13H13C8 40 16 26 14 6z" fill="#a4532d" ${L}/><path d="M12 46h42" ${L}/></svg>`,
  `<svg viewBox="0 0 60 60"><path d="M6 30C16 12 34 14 43 27l12-10v26L43 33C34 46 16 48 6 30z" fill="#ffc22e" ${L}/><circle cx="17" cy="27" r="3.5" fill="#17122b"/></svg>`
];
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
let m = null, me = 0, list = null, pace = 1, live = 0, tally = [], words = [], waiting = null, moving = false;   // moving: throws are in the air, so a resize waits for the redraw after them
// Every pause goes through here, so leaving a match stops its loop: a sleep from an old match never comes back.
const wait = (ms) => { const id = live; return new Promise((ok) => setTimeout(() => { if (id === live) ok(); }, ms)); };
const faces = [];   // which mascot each player wears
const name = (p) => (p === me ? "You" : NAMES[faces[p]]);
const word = (i) => list[i][0];
function av(p, size, crowned = false) {
  const f = faces[p], drawn = crowned && f < 3;   // three mascots have a king drawing so far; the rest get a crown
  return `<i class="av${crowned && !drawn ? " crowned plain" : ""}" style="--c:${f % 8};--r:${drawn ? 2 : f >> 3};--s:${size}px"></i>`;
}
const curseChip = (k, c) => {
  const t = R.tells(k, list);
  if (c.id === "letter") return "no " + c.letter.toUpperCase();
  if (c.id === "hurry") return "half time";
  if (c.id === "lips") return t.tier === null ? "loose lips" : TIERS[t.tier];
  return t.size === null ? "big mouth" : t.size + " letters";
};

// --- the stage ---
let spots = {};
function place() {
  const { clientWidth: W, clientHeight: H } = $("stage"), S = m.kings.length;
  spots = { H };
  m.kings.forEach((k, s) => {
    const w = W / S, x = w * (s + 0.5), size = Math.round(Math.max(58, Math.min(150, w * 0.42, H * 0.3)));
    spots[k.p] = { x, y: H * 0.29, size };
    const crowd = R.crowd(m, s), cols = w > crowd.length * 84 ? crowd.length : Math.ceil(crowd.length / 2), cell = Math.min(96, (w * (S > 1 ? 0.92 : 1) - 10) / cols), rows = Math.ceil(crowd.length / cols);
    const small = Math.round(Math.min(62, cell - 6, H * (rows > 1 ? 0.125 : 0.18)));
    crowd.forEach((p, i) => {
      const row = Math.floor(i / cols), n = Math.min(cols, crowd.length - row * cols);
      spots[p] = { x: x + (i % cols - (n - 1) / 2) * cell, y: H * (rows > 1 ? 0.67 + row * 0.215 : 0.76), size: small, tight: cell < 64 };
    });
  });
}
function plate(k) {
  const hearts = Array.from({ length: R.N.hearts }, (_, i) => `<i class="heart${i < k.hearts ? "" : " gone"}"></i>`).join("");
  return `<div class="row" role="img" aria-label="${k.hearts} hearts left">${hearts}</div><div class="row">${k.curses.map((c) => `<span class="chip bad">${esc(curseChip(k, c))}</span>`).join("")}</div>`;
}
function draw() {
  place();
  const st = $("stage");
  if (!st.firstChild) st.innerHTML = ARENA + '<div id="cast"></div>';
  $("cast").innerHTML = m.kings.map((k) => {
    const { x, y, size } = spots[k.p];
    return `<div class="throne" style="left:${x}px;top:${y}px;width:${size * 1.75}px">${THRONE}</div><div class="plate" id="plate${k.side}" style="left:${x}px;top:${y + size * 0.68}px">${plate(k)}</div>`;
  }).join("") + m.score.map((score, p) => {
    const { x, y, size, tight } = spots[p], k = m.kings.find((q) => q.p === p);
    return `<div class="seat${p === me ? " me" : ""}${m.kings.some((q) => q.shield === p && R.open(m, q)) ? " shielded" : ""}" id="seat${p}" style="left:${x}px;top:${y}px;${k ? "z-index:3" : ""}"><div class="${k ? "idle" : ""}">${av(p, size, !!k)}</div><div class="who"${k ? ' style="top:auto;bottom:calc(100% + 14px)"' : ""}>${tight && p !== me ? "" : esc(name(p))}<b>${score}</b></div></div>`;
  }).join("");
  const mine = m.score[me], rank = 1 + m.score.filter((s) => s > mine).length;
  $("round").textContent = `Round ${m.round} of ${m.rounds}`;
  $("mine").innerHTML = `<b>${mine}</b> ${mine === 1 ? "point" : "points"}, place ${rank}`;
}
const seat = (p) => $("seat" + p);
function put(cls, html, x, y) {
  const e = document.createElement("div");
  e.className = cls; e.innerHTML = html; e.style.left = x + "px"; e.style.top = y + "px";
  $("cast").append(e);
  return e;
}
function pop(p, text, cls = "") {
  const { x, y, size } = spots[p], e = put("pop " + cls, esc(text), x, y - size * 0.55);
  if (!STILL) e.animate([{ transform: "translate(-50%,-10%) scale(.4)" }, { transform: "translate(-50%,-60%) scale(1.15)", offset: 0.2 }, { transform: "translate(-50%,-70%)", offset: 0.75 }, { transform: "translate(-50%,-130%)", opacity: 0 }], { duration: 1300, fill: "forwards", easing: "ease-out" });
  setTimeout(() => e.remove(), 1300);
}
const FLY = 420;
// One throw: up in an arc, then off the king's guard, or a splat.
async function fly(e) {
  if (STILL) return;
  const a = spots[e.p], b = spots[e.king], hit = e.kind === "hit", x = b.x - 22, y = b.y - 22, x0 = a.x - 22, y0 = a.y - 22;
  const at = (px, py, turn, s = 1) => `translate(${px}px,${py}px) rotate(${turn}deg) scale(${s})`, f = put("fly", THINGS[e.p % 3], 0, 0);
  const arc = Math.min(y, y0) - 30, side = a.x < b.x ? -1 : 1;
  const steps = Array.from({ length: 13 }, (_, i) => { const t = i / 12, q = 1 - t; return { transform: at(q * x0 + t * x, q * q * y0 + 2 * q * t * arc + t * t * y, t * 420 * side, 0.8 + t * 0.5) }; });
  f.animate(steps, { duration: FLY, fill: "forwards", easing: "linear" });
  await wait(FLY);
  if (hit) { f.remove(); return; }
  f.animate([{ transform: at(x, y, 420 * side, 1.3) }, { transform: at(x + side * 90, y - 60, 700 * side), offset: 0.4 }, { transform: at(x + side * 150, spots.H + 60, 1100 * side) }], { duration: 650, fill: "forwards", easing: "ease-in" });
  setTimeout(() => f.remove(), 650);
  const g = put("guard", "", b.x, b.y);
  g.style.width = g.style.height = b.size * 1.25 + "px";
  g.animate([{ opacity: 1, transform: "translate(-50%,-50%) scale(.92)" }, { opacity: 0, transform: "translate(-50%,-50%) scale(1.12)" }], { duration: 320 });
  setTimeout(() => g.remove(), 320);
}
function ouch(k) {
  pop(k.p, "Hit!", "hit");
  $("plate" + k.side).innerHTML = plate(k);
  if (STILL) return;
  const { x, y, size } = spots[k.p];
  seat(k.p).animate([{ transform: "translate(-50%,-50%)" }, { transform: "translate(-50%,-34%) scale(1.25,.68)", offset: 0.18 }, { transform: "translate(-50%,-62%) scale(.88,1.16)", offset: 0.45 }, { transform: "translate(-50%,-48%) scale(1.05,.95)", offset: 0.7 }, { transform: "translate(-50%,-50%)" }], { duration: 620, easing: "ease-out" });
  for (let i = 0; i < 9; i++) {   // splat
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

// --- the panel ---
const chips = (k) => [k.start.length ? `<span class="chip">starts with ${k.start.map((c) => c.toUpperCase()).join(", ")}</span>` : '<span class="chip">any letter</span>',
  ...k.curses.filter((c) => c.id !== "hurry").map((c) => `<span class="chip bad">${esc(curseChip(k, c))}</span>`), k.waves > 1 ? `<span class="chip">wave ${Math.min(m.wave + 1, k.waves)} of ${k.waves}</span>` : ""].join("");
const crossed = (k) => (k.missed.length ? `<div class="list" aria-label="Already thrown">${k.missed.map((i) => `<span class="chip miss"><span>${esc(word(i))}</span></span>`).join("")}</div>` : "");
function panel(html, k = null) {
  $("panel").innerHTML = `<div id="time"><i></i></div>` + (k ? `<div class="ask"><h2>${esc(C.ask[m.topic])}</h2><div class="rules">${chips(k)}</div></div>` : "") + html;
}
// Runs the clock. Resolves with what the human last locked (waiting(value)), or null; ends early once all are in, and
// leaves the last few only a few seconds. `ready` are the bots' lock times.
function clock(secs, ready = {}) {
  const id = live, bots = Object.entries(ready), all = bots.length + 1;
  let end = performance.now() + secs * 1000 * pace, mine, rushed = false;
  const t0 = performance.now();
  return new Promise((ok) => {
    waiting = (v) => { mine = v; seat(me)?.classList.add("ready"); };
    const tick = () => {
      if (id !== live) return;
      const now = performance.now(), inNow = bots.filter(([, at]) => now - t0 > at);
      for (const [p] of inNow) seat(p)?.classList.add("ready");
      const locked = inNow.length + (mine !== undefined ? 1 : 0);
      if (!rushed && R.rushed(locked, all)) { rushed = true; end = Math.min(end, now + R.N.rush[1] * 1000 * pace); }
      const bar = $("time");
      if (bar) { bar.firstChild.style.transform = `scaleX(${Math.max(0, (end - now) / (secs * 1000 * pace))})`; bar.classList.toggle("low", end - now < 6000); }
      if (now >= end || locked === all) { waiting = null; ok(mine ?? null); } else setTimeout(tick, 60);
    };
    tick();
  });
}
const lockTimes = (players, secs) => Object.fromEntries(players.filter((p) => p !== me).map((p) => [p, (0.15 + 0.4 * Math.random()) * secs * 1000 * pace]));   // looks only: when a bot's dot lights up
// A text box for one answer. `check` gives the reason a word can't be used.
function box(label, button, check, lock) {
  $("say").insertAdjacentHTML("beforebegin", `<form class="row"><input id="word" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" aria-label="${esc(label)}" placeholder="${esc(label)}"><button>${esc(button)}</button></form>`);
  const form = $("panel").querySelector("form");
  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const text = $("word").value, i = R.find(list, text), no = !text.trim() ? "Type an answer first" : i < 0 ? `"${text.trim()}" isn't on the list` : check(i) && `${word(i)} ${check(i)}`;
    $("say").className = no ? "say no" : "say";
    $("say").textContent = no || "";
    if (no) { $("word").select(); return; }
    $("word").value = "";
    lock(i);
  });
  if (matchMedia("(hover:hover)").matches) $("word").focus();
}
const worth = (i) => `${word(i)}, ${TIERS[list[i][1]]}`;

function askThrow(k) {
  const open = R.open(m, k), shielded = open && k.shield === me;
  panel(`${crossed(k)}<p class="say" id="say">${open ? (shielded ? `${esc(name(k.p))} shielded against you. Your throw will bounce, but it still pays.` : "Throw what you think the king is hiding.") : "Your king is done for this round. Keep throwing for points."}</p>`, k);
  box("Your answer", "Throw", (i) => R.shotProblem(k, list, i), (i) => {
    $("say").innerHTML = `<b>Locked in: ${esc(worth(i))}.</b> You can change it until everyone is in.`;
    waiting(i);
  });
}
function askHide(k, done, move = {}) {   // the human king: the answer, then, with two kings, the guess at the other one
  const foe = m.kings.find((x) => x !== k);
  panel('<p class="say" id="say">Hide an answer nobody will throw. If you run out of time, the game picks a common one.</p>', k);
  box("Your secret answer", "Hide it", (i) => R.problem(k, list, i), (i) => {
    move.answer = i; done(move);
    if (!foe) { $("say").innerHTML = `<b>You're hiding ${esc(worth(i))}.</b> You can change it until everyone is in.`; waiting(0); return; }
    panel(`<div class="opts" style="flex-wrap:nowrap"><span>You're hiding ${esc(worth(i))}.</span><button type="button" class="quiet" id="swap">Change</button></div><p class="say" id="say">Now guess what ${esc(name(foe.p))} is hiding. If only you are right, they lose a heart.</p>`, foe);
    $("swap").addEventListener("click", () => askHide(k, done, move));
    box(`${name(foe.p)}'s answer`, "Attack", (x) => R.problem(foe, list, x), (x) => { move.raid = x; done(move); $("say").innerHTML = `<b>Attacking with ${esc(word(x))}.</b> You can change it until everyone is in.`; waiting(0); });
  });
}
function askTrap(k) {   // the king's job while the crowd picks a throw
  if (!R.open(m, k)) { panel(`${crossed(k)}<p class="say">They found ${esc(word(k.answer))}. You're safe until the next round.</p>`, k); waiting(null); return; }
  panel(`${crossed(k)}<p class="say" id="say">You're hiding ${esc(worth(k.answer))}. Plant a trap: whoever throws it gets nothing, and you get ${R.N.trap} each.</p>`, k);
  box("A word they'll throw", "Set trap", (i) => R.trapProblem(k, list, i), (i) => { $("say").innerHTML = `<b>Trap set on ${esc(word(i))}.</b> You can change it until everyone is in.`; waiting(i); });
}

// --- showing a wave ---
const add = (p, why, pts) => { if (pts) (tally[p][why] = (tally[p][why] || 0) + pts); };
async function show(events, before) {
  const mineK = m.kings.find((k) => k.p === me) || m.kings[m.side[me]];
  const order = { late: 0, miss: 1, shield: 2, trap: 3, raid: 4, clash: 5, hit: 6 }, all = [...events].sort((a, b) => order[a.kind] - order[b.kind] || a.t - b.t || a.p - b.p);
  panel(`<div class="list" id="thrown"></div><p class="say" id="say">Here they come.</p>`, mineK);
  const shown = (e) => {
    const near = e.king === mineK.p || e.p === me;   // the list shows the throws at your own king
    if (near && $("thrown")) { $("thrown").insertAdjacentHTML("beforeend", `<span class="chip ${e.kind === "hit" ? "hit" : e.kind === "trap" ? "trap" : e.kind === "shield" ? "shield" : "miss"}">${av(e.p, 22, false)}<span>${esc(word(e.i))}</span></span>`); $("thrown").scrollTop = 9999; }
    if (e.pts) pop(e.p, "+" + e.pts);
    const king = m.kings.find((k) => k.p === e.king);
    if (e.kind === "trap") { pop(e.p, "Trap!"); pop(king.p, "+" + R.N.trap); }
    if (e.kind === "clash") pop(e.p, "Clash!");
    const isKing = before.kings.includes(e.p);
    if (isKing) add(e.p, "hit the other king", e.pts);
    else { const base = e.kind === "hit" ? e.pts - R.N.hit : e.pts; add(e.p, "throws", base); add(e.p, "hit", e.pts - base); }
    if (e.kind === "trap") add(king.p, "trap", R.N.trap);
  };
  const quick = all.filter((e) => e.kind !== "hit"), hits = all.filter((e) => e.kind === "hit"), gap = Math.max(130, Math.min(420, 3000 / (quick.length || 1)));
  for (const e of quick) {
    if (e.kind === "late") shown(e); else fly(e).then(() => shown(e));
    await wait(gap);
  }
  await wait(FLY + 250);
  if (hits.length) {
    await wait(350);
    for (const e of hits) { fly(e).then(() => { shown(e); ouch(m.kings.find((k) => k.p === e.king)); }); await wait(260); }
    await wait(FLY + 500);
    const down = m.kings.filter((k) => hits.some((e) => e.king === k.p));
    await shout(`${down.map((k) => name(k.p)).join(" and ")} got hit`, down.map((k) => `${word(k.answer)}, by ${hits.filter((e) => e.king === k.p).map((e) => name(e.p)).join(", ")}`).join(". "));
  }
  for (const k of m.kings) if (k.held > before.held[k.side]) { pop(k.p, "+" + R.N.survive); add(k.p, "stayed hidden", R.N.survive); }
  if ($("say")) $("say").textContent = mineK.found ? `The answer was ${word(mineK.answer)}.` : "Nobody has it yet.";
  await wait(900);
}

function sheet(html) {
  $("sheet")?.remove();
  $("game").insertAdjacentHTML("beforeend", `<div id="sheet" role="dialog" aria-modal="true"><div>${html}</div></div>`);
}
const ranks = () => {
  const order = m.score.map((_, p) => p).sort((a, b) => m.score[b] - m.score[a] || a - b);
  return `<ol class="tally">${order.map((p) => {
    const why = Object.entries(tally[p]).map(([w, n]) => `${w} ${n}`).join(", "), plus = Object.values(tally[p]).reduce((a, b) => a + b, 0);
    return `<li class="${p === me ? "me" : ""}">${av(p, 32, R.isKing(m, p))}<span>${esc(name(p))}<span class="why"><br>${esc(why || "nothing this round")}</span></span><span class="plus">${plus ? "+" + plus : ""}</span><span class="sum">${m.score[p]}</span></li>`;
  }).join("")}</ol>`;
};
// Between rounds, on one screen and one clock: the points, the crowd's vote on a curse, and the king's shield.
async function rest() {
  const mine = m.kings[m.side[me]], king = mine.p === me, jobs = [];
  if (R.matchOver(m)) return;
  for (const k of m.kings) if (k.reign) jobs.push({ k, deck: R.cards(m, k) });
  const job = jobs.find((j) => j.k === mine), crowd = R.crowd(m, mine.side), deck = job?.deck || [];
  const votes = new Map(jobs.map((j) => [j.k, Object.fromEntries(R.crowd(m, j.k.side).map((p) => [p, j.deck.length ? B.vote(m, j.deck) : 0]))]));
  let shield = null;
  const cards = deck.map((c, i) => `<button type="button" id="card${i}"${king ? " disabled" : ""}>${CURSES[c.id][0]}${c.letter ? c.letter.toUpperCase() : ""}<small>${CURSES[c.id][1]}</small><span class="votes"></span></button>`).join("");
  const shields = king && mine.reign && !mine.shielded ? `<h3>Shield against one player next round?</h3><div class="opts">${crowd.map((p) => `<button type="button" class="quiet" data-p="${p}">${esc(name(p))}</button>`).join("")}</div><p class="say">Their throws bounce off. You get one shield per reign.</p>` : "";
  sheet(`<div id="time"><i></i></div>${deck.length ? `<h2>${king ? "Your crowd is picking your curse" : `Pick a curse for ${esc(name(mine.p))}`}</h2><div class="cards">${cards}</div>` : `<h2>${king && !mine.reign ? "You're the king now" : mine.reign ? "Every curse is on" : `${esc(name(mine.p))} is the new king`}</h2>`}${shields}<h3>After round ${m.round}</h3>${ranks()}<button id="next" class="quiet">${deck.length && !king ? "Skip" : "Ready"}</button>`);
  const cast = (p, i) => { $("card" + i)?.querySelectorAll(".votes").forEach((e) => { document.querySelector(`#sheet [data-v="${p}"]`)?.remove(); e.insertAdjacentHTML("beforeend", `<span data-v="${p}">${av(p, 24)}</span>`); }); };
  const times = lockTimes(m.score.map((_, p) => p), R.N.voteSecs), picks = votes.get(mine);
  if (picks) { delete picks[me]; for (const [p, i] of Object.entries(picks)) if (deck.length) wait(times[p]).then(() => cast(+p, i)); }
  const done = clock(R.N.voteSecs, times);
  deck.forEach((_, i) => $("card" + i).addEventListener("click", () => { picks[me] = i; cast(me, i); $("next").textContent = "Voted"; waiting?.(0); }));
  $("sheet").querySelectorAll("[data-p]").forEach((b) => b.addEventListener("click", () => {
    shield = +b.dataset.p;
    $("sheet").querySelectorAll("[data-p]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    waiting?.(0);
  }));
  $("next").addEventListener("click", () => { $("next").textContent = "Waiting for the others"; waiting?.(0); });
  await done;
  for (const j of jobs) {
    const p = j.k.p === me ? shield : B.shield(m, j.k);
    if (p !== null) R.shield(m, j.k, p);
    j.won = j.deck.length ? R.curse(m, j.k, j.deck, Object.values(votes.get(j.k))) : null;
  }
  if (job?.won) { $("card" + deck.indexOf(job.won)).classList.add("won"); await wait(900); }
  $("sheet").remove();
}

async function round() {
  save();
  tally = m.score.map(() => ({}));
  const start = m.score.slice();
  R.startRound(m, C.lists);
  list = C.lists[m.topic];
  words = m.score.map(() => B.know(m, list));
  draw();
  const mineK = m.kings.find((k) => k.p === me);
  panel(`<p class="say">${mineK ? "You're the king. Hide something they won't think of." : `${esc(name(m.kings[m.side[me]].p))} is on the throne.`}</p>`, mineK || m.kings[m.side[me]]);
  await shout(C.ask[m.topic], `Round ${m.round} of ${m.rounds}${m.kings.length > 1 ? ". Two kings, one question" : ""}`, true, 1400);
  // Everyone writes at once: the kings hide while the crowd picks its first throw.
  let move = {}, throwing = null;
  for (const k of m.kings) if (k.p !== me) R.hide(m, k, list, B.hide(m, k, list, words[k.p]));
  const everyone = m.score.map((_, p) => p), secs = mineK ? R.hideSecs(mineK) : R.N.hideSecs;
  m.kings.forEach((k) => { $("plate" + k.side).innerHTML = plate(k); });
  const first = clock(secs, lockTimes(everyone, secs));
  if (mineK) askHide(mineK, (v) => { move = v; }); else askThrow(m.kings[m.side[me]]);
  throwing = await first;
  if (mineK) R.hide(m, mineK, list, move.answer ?? null);
  if (m.kings.length === 2) m.kings.forEach((k, i) => R.raid(m, k, list, k.p === me ? move.raid ?? null : B.guess(m, m.kings[1 - i], list, words[k.p])));
  while (true) {
    const shots = everyone.flatMap((p) => {
      if (R.isKing(m, p)) return [];
      const i = p === me ? throwing : B.shoot(m, p, list, words[p]);
      return i === null ? [] : [{ p, i, t: Math.floor(R.roll(m) * 20000) }];
    });
    const before = { held: m.kings.map((k) => k.held), kings: m.kings.map((k) => k.p) }, events = R.wave(m, list, shots);
    m.kings.forEach((k) => { $("plate" + k.side).innerHTML = plate({ ...k, hearts: k.hearts + (events.some((e) => e.kind === "hit" && e.king === k.p) ? 1 : 0) }); });
    document.querySelectorAll(".ready").forEach((e) => e.classList.remove("ready"));
    moving = true; await show(events, before); moving = false;
    draw();
    if (R.roundOver(m)) break;
    const next = clock(R.N.waveSecs, lockTimes(everyone, R.N.waveSecs));
    if (mineK) askTrap(mineK); else askThrow(m.kings[m.side[me]]);
    throwing = await next;
    for (const k of m.kings) if (R.open(m, k)) R.trap(m, k, list, k.p === me ? throwing : B.trap(m, k, list, words[k.p]));
  }
  const safe = m.kings.filter((k) => !k.found);
  if (safe.length) await shout(`${safe.map((k) => name(k.p)).join(" and ")} got away with it`, safe.map((k) => `${name(k.p)} hid ${word(k.answer)}`).join(". "), true);
  const old = m.kings, events = R.endRound(m), falls = events.filter((e) => e.kind === "fell");
  const now = m.kings;
  m.kings = old;   // the stage still shows the round's kings while they fall
  for (const e of falls) { if (e.own) add(e.heir, "took the throne", R.N.throne); moving = true; await usurp(e); moving = false; m.kings = m.kings.map((k) => (k.side === e.side ? now[e.side] : k)); draw(); await shout(`${name(e.heir)} ${e.heir === me ? "take" : "takes"} the throne`, e.own ? `${name(e.king)} ${e.king === me ? "are" : "is"} out. +${R.N.throne} for the crown` : "The other king knocked them out, so the crown passes on"); }
  m.kings = now;
  tally.forEach((t, p) => { const sum = Object.values(t).reduce((a, b) => a + b, 0); if (sum !== m.score[p] - start[p]) console.error("tally", p, t, m.score[p] - start[p]); });
  draw();
  await rest();
}
async function match() {
  live++; moving = false;
  $("lobby").hidden = true; $("game").hidden = false; $("stage").innerHTML = ""; $("sheet")?.remove();
  while (!R.matchOver(m)) await round();
  const top = Math.max(...m.score), winners = m.score.flatMap((s, p) => (s === top ? [name(p)] : []));
  draw();
  sheet(`<h2>${esc(winners.join(" and "))} ${winners.length > 1 || winners[0] === "You" ? "win" : "wins"} with ${top}</h2><p class="say">With what everyone made in the last round.</p>${ranks()}<button id="again">Back to the lobby</button>`);
  $("again").addEventListener("click", lobby);
}

// --- the lobby ---
let mascot = 0;
function lobby() {
  live++; m = null; save();
  $("sheet")?.remove(); $("game").hidden = true; $("lobby").hidden = false;
  $("seed").value = 1 + Math.floor(Math.random() * 999999);
}
function choose(i) {
  mascot = i;
  document.querySelectorAll("#pick button").forEach((b, j) => b.setAttribute("aria-pressed", j === i));
  $("face").style.cssText = `--c:${i % 8};--r:${i >> 3}`;
}
document.querySelector(".poster").insertAdjacentHTML("afterbegin", ARENA);
$("pick").innerHTML = NAMES.map((n, i) => `<button type="button"><i class="av" style="--c:${i % 8};--r:${i >> 3}"></i>${n}</button>`).join("");
document.querySelectorAll("#pick button").forEach((b, i) => b.addEventListener("click", () => choose(i)));
$("players").innerHTML = Array.from({ length: R.N.players[1] - R.N.players[0] + 1 }, (_, i) => `<option${i + R.N.players[0] === 8 ? " selected" : ""}>${i + R.N.players[0]}`).join("");
$("quit").addEventListener("click", lobby);
$("go").addEventListener("click", () => {
  const players = +$("players").value, seed = parseInt($("seed").value, 10) || 1, as = $("as").value;
  me = 0; pace = +$("pace").value;
  faces.splice(0, faces.length, mascot, ...NAMES.map((_, i) => i).filter((i) => i !== mascot).slice(0, players - 1));
  m = R.newMatch({ players, seed, rounds: +$("rounds").value, topics: Object.keys(C.lists), first: as === "king" ? 0 : undefined, last: as === "crowd" ? 0 : undefined });
  match();
});
let raf = 0;
addEventListener("resize", () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { if (m && !moving && !$("game").hidden) draw(); }); });

// A new version of this page picks the match up from the start of its round.
let kept = null;
function save() { kept = m && JSON.stringify({ m, faces, pace }); }
window.claude?.hot?.snapshot(() => ({ kept, mascot }));
const boot = (d) => {
  choose(d?.mascot || 0); lobby();
  if (d?.kept) { const s = JSON.parse(d.kept); m = s.m; faces.splice(0, faces.length, ...s.faces); pace = s.pace; match(); }
};
if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot(window.claude?.hot?.data);
}
