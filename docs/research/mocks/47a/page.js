{ // The Overthrown mock's page: one human against bots. Every rule is in rules.js; this file only asks, shows and moves.
const R = globalThis.Overthrown, B = globalThis.OverthrownBots, C = globalThis.OverthrownContent;
const NAMES = ["Frog", "Toast", "Ghost", "Cactus", "Egg", "Cat", "Cone", "Mushroom", "Shark", "Garlic", "Potato", "Blob", "Duck", "Rock", "Goose", "Toaster"];
const CURSES = {
  letter: ["No letter ", "The king's answer can't have this letter in it"],
  hurry: ["Hurry up", "The king gets half the time to hide"],
  mouth: ["Big mouth", "Everyone sees how many letters the answer has"],
  lips: ["Loose lips", "Everyone sees if the king went for a bounty"],
  ammo: ["Extra ammo", "Everyone gets one more throw"],
  strict: ["Strict question", "The next question only has a few answers, like days of the week"]
};
const $ = (id) => document.getElementById(id), STILL = matchMedia("(prefers-reduced-motion:reduce)").matches;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const L = 'stroke="#17122b" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
const uri = (svg) => `url('data:image/svg+xml,${encodeURIComponent(svg)}')`;
const ns = 'xmlns="http://www.w3.org/2000/svg"';
document.documentElement.style.setProperty("--crown", uri(`<svg ${ns} viewBox="0 0 80 60"><path d="M10 52 5 16l20 14L40 6l15 24 20-14-5 36z" fill="#ffc22e" ${L}/><circle cx="40" cy="42" r="5" fill="#ef4444"/></svg>`));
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
let m = null, me = 0, list = null, pace = 1, live = 0, tally = [], waiting = null, moving = false;   // moving: throws are in the air, so a resize waits for the redraw after them
// Every pause goes through here, so leaving a match stops its loop: a sleep from an old match never comes back.
const wait = (ms) => { const id = live; return new Promise((ok) => setTimeout(() => { if (id === live) ok(); }, ms)); };
const faces = [];   // which mascot each player wears
const name = (p) => (p === me ? "You" : NAMES[faces[p]]);
const both = (ps, mid = false) => ps.map((p, i) => (p === me && (mid || i) ? "you" : name(p))).join(" and ");   // `mid`: inside a sentence
const kings = (mid) => both(m.kings.map((k) => k.p), mid);
const word = (i) => list[i][0];
function av(p, size, crowned = false) {
  const f = faces[p], drawn = crowned && f < 3;   // three mascots have a king drawing so far; the rest get a crown
  return `<i class="av${crowned && !drawn ? " crowned plain" : ""}" style="--c:${f % 8};--r:${drawn ? 2 : f >> 3};--s:${size}px"></i>`;
}
const curseChip = (c) => (c.id === "letter" ? "no " + c.letter.toUpperCase() : CURSES[c.id][0].toLowerCase());

// --- the stage ---
let spots = {};
function place() {
  const { clientWidth: W, clientHeight: H } = $("stage"), S = m.kings.length;
  spots = { H, mask: { x: W / 2, y: H + 10, size: 60 } };   // mask: where throws come from when nobody may see who
  m.kings.forEach((k, s) => { const w = W / S; spots[k.p] = { x: w * (s + 0.5), y: H * 0.29, size: Math.round(Math.max(58, Math.min(150, w * 0.42, H * 0.3))) }; });
  const crowd = R.crowd(m), cols = W > crowd.length * 84 ? crowd.length : Math.ceil(crowd.length / 2), cell = Math.min(96, (W - 10) / cols), rows = Math.ceil(crowd.length / cols);
  const small = Math.round(Math.min(62, cell - 6, H * (rows > 1 ? 0.125 : 0.18)));
  crowd.forEach((p, i) => {
    const row = Math.floor(i / cols), n = Math.min(cols, crowd.length - row * cols);
    spots[p] = { x: W / 2 + (i % cols - (n - 1) / 2) * cell, y: H * (rows > 1 ? 0.65 + row * 0.2 : 0.76), size: small, tight: cell < 64 };
  });
}
function plate(k, left = k.health) {
  return `<div class="hp${left <= k.full * 0.3 ? " low" : ""}" role="img" aria-label="${left} of ${k.full} health"><i style="width:${100 * left / k.full}%"></i><b>${left}</b></div><div class="row">${k.curse ? `<span class="chip bad">${esc(curseChip(k.curse))}</span>` : ""}</div>`;
}
function draw() {
  place();
  const st = $("stage");
  if (!st.firstChild) st.innerHTML = ARENA + '<div id="cast"></div>';
  $("cast").innerHTML = m.kings.map((k) => {
    const { x, y, size } = spots[k.p];
    return `<div class="throne" style="left:${x}px;top:${y}px;width:${size * 1.75}px">${THRONE}</div><div class="plate" id="plate${k.seat}" style="left:${x}px;top:${y + size * 0.68}px">${plate(k)}</div>`;
  }).join("") + m.score.map((score, p) => {
    const { x, y, size, tight } = spots[p], k = m.kings.find((q) => q.p === p);
    return `<div class="seat${p === me ? " me" : ""}" id="seat${p}" style="left:${x}px;top:${y}px;${k ? "z-index:3" : ""}"><div class="${k ? "idle" : ""}">${av(p, size, !!k)}</div><div class="who"${k ? ' style="top:auto;bottom:calc(100% + 14px)"' : ""}>${tight && p !== me ? "" : esc(name(p))}<b>${score}</b></div></div>`;
  }).join("");
  const mine = m.score[me], rank = 1 + m.score.filter((s) => s > mine).length;
  $("round").innerHTML = `<span class="pips" role="img" aria-label="Round ${m.round} of ${m.rounds}">${rep(m.rounds, (i) => `<i class="${i + 1 < m.round ? "past" : i + 1 === m.round ? "now" : ""}">${i + 1 === m.rounds ? "×2" : m.twists[i + 1] ? "?" : i + 1}</i>`)}</span>`;
  $("mine").innerHTML = `<b>${mine}</b> ${mine === 1 ? "point" : "points"}<span class="place">, place ${rank}</span>`;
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
// One throw: up in an arc, then off the guard, or gone in a splat (the caller draws that).
async function fly(from, to, kind) {
  if (STILL) return;
  const a = spots[from], b = spots[to], x = b.x - 22, y = b.y - 22, x0 = a.x - 22, y0 = a.y - 22;
  const at = (px, py, turn, s = 1) => `translate(${px}px,${py}px) rotate(${turn}deg) scale(${s})`, f = put("fly", THINGS[from % 3], 0, 0);
  const arc = Math.min(y, y0) - 30, side = a.x < b.x ? -1 : 1;
  const steps = Array.from({ length: 13 }, (_, i) => { const t = i / 12, q = 1 - t; return { transform: at(q * x0 + t * x, q * q * y0 + 2 * q * t * arc + t * t * y, t * 420 * side, 0.8 + t * 0.5) }; });
  f.animate(steps, { duration: FLY, fill: "forwards", easing: "linear" });
  await wait(FLY);
  if (["word", "crit"].includes(kind)) { f.remove(); return; }
  f.animate([{ transform: at(x, y, 420 * side, 1.3) }, { transform: at(x + side * 90, y - 60, 700 * side), offset: 0.4 }, { transform: at(x + side * 150, spots.H + 60, 1100 * side) }], { duration: 650, fill: "forwards", easing: "ease-in" });
  setTimeout(() => f.remove(), 650);
  const g = put("guard" + (kind === "shield" ? " shield" : ""), "", b.x, b.y), ms = kind === "shield" ? 800 : 320;
  g.style.width = g.style.height = b.size * 1.25 + "px";
  g.animate([{ opacity: 1, transform: "translate(-50%,-50%) scale(.92)" }, { opacity: 0, transform: "translate(-50%,-50%) scale(1.12)" }], { duration: ms });
  setTimeout(() => g.remove(), ms);
}
function hurt(k, h) {   // one word lands on a king
  pop(k.p, h.kind === "crit" ? `Got them! -${h.pts}` : "-" + h.pts, h.kind === "crit" ? "hit" : "dmg");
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

// --- the panel ---
const ASKS = { start: (x) => `starts with ${x.toUpperCase()}`, words: (x) => (x === 2 ? "two words" : "one word"), double: () => "a double letter", short: (x) => `${x} letters max`, long: (x) => `${x}+ letters` };
const bountyText = (b) => `+${b.pay}: ${ASKS[b.kind](b.x)}`;
const bounties = (k) => `<div class="rules" aria-label="Bounties">${m.bounties.map((b, i) => `<span class="chip bounty" data-b="${i}">${esc(bountyText(k?.p === me && k.perk === "double" ? { ...b, pay: b.pay + b.once } : b))}</span>`).join("")}</div>`;
function panel(html, k = null) {   // k: the king whose bounties to show; true for the question alone
  $("panel").innerHTML = `<div id="time"><i></i></div>` + (k ? `<div class="ask"><h2>${esc(C.ask[m.topic])}</h2>${bounties(k)}</div>` : "") + html;
}
// Runs the clock. Resolves once everyone is in (waiting() locks the human) or time is up. When most are in, the last few get
// only a little longer, unless `calm`. `ready` are the bots' lock times.
function clock(secs, ready = {}, calm = false) {
  const id = live, bots = { ...ready }, all = Object.keys(bots).length + 1, t0 = performance.now();
  let end = t0 + secs * 1000 * pace, mine = false, short = false;
  return new Promise((ok) => {
    waiting = () => {
      if (mine) return;
      mine = true; seat(me)?.classList.add("ready");
      const now = performance.now() - t0;   // the bots are only pretending to think, so nobody waits long for them
      for (const p in bots) if (bots[p] > now) bots[p] = now + 300 + Math.random() * 2400;
    };
    const tick = () => {
      if (id !== live) return;
      const now = performance.now(), inNow = Object.keys(bots).filter((p) => now - t0 > bots[p]);
      for (const p of inNow) seat(p)?.classList.add("ready");
      const locked = inNow.length + mine;
      if (!calm && !short && R.rushed(locked, all)) { short = true; end = Math.min(end, now + R.N.lastFew[1] * 1000 * pace); }
      const bar = $("time");
      if (bar) { bar.firstChild.style.transform = `scaleX(${Math.max(0, (end - now) / (secs * 1000 * pace))})`; bar.classList.toggle("low", !calm && end - now < 6000); }
      if (now >= end || locked === all) { waiting = null; ok(); } else setTimeout(tick, 60);
    };
    tick();
  });
}
const lockTimes = (players, secs) => Object.fromEntries(players.filter((p) => p !== me).map((p) => [p, (0.2 + 0.4 * Math.random()) * secs * 1000 * pace]));   // looks only: when a bot's dot lights up
const say = (html, no = false) => { if ($("say")) { $("say").className = no ? "say no" : "say"; $("say").innerHTML = html; } };
// A text box for one answer. `check` gives the reason a word can't be used. Bounties the typed word fits light up.
function box(label, button, check, lock) {
  $("panel").querySelector("form")?.remove();
  $("say").insertAdjacentHTML("beforebegin", `<form class="row"><input id="word" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" aria-label="${esc(label)}" placeholder="${esc(label)}"><button>${esc(button)}</button></form>`);
  const light = () => { const i = R.find(list, $("word").value); document.querySelectorAll("#panel [data-b]").forEach((e) => e.classList.toggle("on", i >= 0 && R.fits(m.bounties[+e.dataset.b], list, i))); };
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
function askWords(into, n, label, button, k, intro, head = "", worth = null) {
  const from = into.length;   // words from an earlier step stay
  panel(`${head}<div class="list" id="mine-list"></div><p class="say" id="say">${intro}</p>`, k);
  const tag = (i) => esc(word(i)) + (worth ? ` <em>${worth(i)}</em>` : "");
  const show = () => {
    $("mine-list").innerHTML = into.map((i, j) => (j < from ? `<span class="chip">${tag(i)}</span>` : `<button type="button" class="chip" data-j="${j}" aria-label="Take back ${esc(word(i))}">${tag(i)} <b aria-hidden="true">×</b></button>`)).join("") + rep(Math.max(0, n - into.length), () => '<span class="chip slot">?</span>');
    $("mine-list").querySelectorAll("[data-j]").forEach((b) => b.addEventListener("click", () => { into.splice(+b.dataset.j, 1); show(); }));
  };
  box(label, button, (i) => (into.length >= n ? "won't fit. Take one back first" : into.includes(i) ? "is already in" : null), (i) => {
    into.push(i); show();
    if (into.length >= n) { say("<b>Locked in.</b> Tap a word to take it back while the others finish."); waiting?.(); } else say(`${n - into.length} more to go.`);
  });
  show();
}
function tell(k) {   // what a curse gives away about one king
  const t = R.tells(m, k, list), who = esc(name(k.p));
  if (t.size) return ` ${who}: <b>${t.size} letters</b>.`;
  if (t.greedy) { const on = m.bounties.filter((_, i) => t.greedy[i]); return on.length ? ` ${who} went for <b>${on.map((b) => "+" + b.pay).join(" and ")}</b>.` : ` ${who} <b>didn't</b> go for a bounty.`; }
  return R.has(k, "letter") ? ` ${who}: <b>no ${k.curse.letter.toUpperCase()}</b>.` : "";
}
const tells = () => m.kings.map(tell).join("");
const UPS = {
  common: ["Crowd pleaser", () => "Common answers"], deep: ["Deep cuts", () => "Uncommon and rare answers"], piece: ["Word piece", (x) => `Answers with "${x.toUpperCase()}" in them`],
  words: ["Wordy", () => "Answers of two words or more"], long: ["Long shot", () => "Answers of 10 letters or more"], greedy: ["Bounty hunter", () => "Answers that fit a bounty"], sharp: ["Sniper", () => "Guessing the king's answer"]
};
const upText = (u) => `${UPS[u.id][1](u.x)}: +${R.UPGRADES[u.id].more} damage`;
const QUESTS = {
  long: "a word with 12+ letters", short: "a word with 4 letters max", rare: "an answer that isn't common",
  twin: "match someone else's word", solo: "2+ words nobody else throws", letter: "two words with the same first letter"
};
const quest = () => (m.quests[me] ? `<p class="quest">Quest <b>+${R.N.quest * R.worth(m)}</b>: ${QUESTS[m.quests[me]]}</p>` : "");
const kit = () => (m.upgrades[me].length ? `<div class="kit">${m.upgrades[me].map((u) => `<span>+${R.UPGRADES[u.id].more} ${esc(u.id === "piece" ? u.x.toUpperCase() : UPS[u.id][0])}</span>`).join("")}</div>` : "");
const dmg = (i) => R.damage(m, me, list, i) * R.worth(m);
const clueText = (c) => (c.kind === "start" ? `My answer starts with ${c.x.toUpperCase()}` : `My answer has ${c.x} letters`);
function askThrows(draft, n) {
  const two = m.kings.length > 1;
  askWords(draft.is, n, two ? "What are the kings hiding?" : "What's the king hiding?", "Throw", true, `${two ? "Every word hits both kings" : "Every word does damage"}. Guessing ${two ? "an" : "the"} answer does a lot more.${tells()}`, quest() + kit(), dmg);
}
function askCall(draft) {   // tall tale, second step: call each clue, throw the rest
  const calls = `<div class="calls">${m.kings.map((k, j) => `<div class="opts call" data-k="${j}" role="group" aria-label="${esc(name(k.p))}'s clue"><q>${av(k.p, 26)}${esc(clueText(k.clue).replace("My answer ", ""))}</q><button type="button" class="quiet" data-c="1">True</button><button type="button" class="quiet" data-c="0">Lie</button></div>`).join("")}</div>`;
  askWords(draft.is, m.throws, "Throw again", "Throw", true, `A right call pays ${R.N.call}.${tells()}`, calls, dmg);
  $("panel").querySelectorAll("[data-c]").forEach((b) => b.addEventListener("click", () => { draft.calls[b.parentNode.dataset.k] = b.dataset.c === "1"; b.parentNode.querySelectorAll("[data-c]").forEach((x) => x.setAttribute("aria-pressed", x === b)); }));
}
// The king's turn: hide, then the clue in a tall tale, then the trap.
function askHide(k, move, then) {
  const tips = k.perk === "whisper" ? (move.tips ??= R.whisper(m, k, list)) : [];
  panel(`${tips.length ? `<div class="opts"><span>Whispers:</span>${tips.map((i) => `<button type="button" class="chip" data-tip="${i}">${esc(word(i))}</button>`).join("")}</div>` : ""}<p class="say" id="say">${m.twist === "gold" ? "You have to fit a bounty this time." : "Fit a bounty for extra points, or play it safe. They can see the bounties too."}${R.has(k, "letter") ? ` <b>No ${k.curse.letter.toUpperCase()}</b> allowed.` : ""}</p>`, k);
  const lock = (i) => { move.answer = i; then(); };
  $("panel").querySelectorAll("[data-tip]").forEach((b) => b.addEventListener("click", () => lock(+b.dataset.tip)));
  box("Your secret answer", "Hide it", (i) => R.problem(m, k, list, i), lock);
}
const hiding = (move, back) => `<div class="opts"><span>You're hiding <b>${esc(word(move.answer))}</b>.</span>${back ? '<button type="button" class="quiet" id="swap">Change</button>' : ""}</div>`;
function askTrap(k, move, back) {
  panel(`${hiding(move, back)}<p class="say" id="say">Now set a trap. Anyone who throws that word hands you ${R.N.trap[0] * R.worth(m)} points, up to ${R.N.trap[1] * R.worth(m)}.</p>`, k);
  if (back) $("swap").addEventListener("click", back);
  box("A word they'll throw", "Set trap", (i) => (i === move.answer ? "is your own answer" : null), (i) => { move.trap = i; say(`<b>Trap set on ${esc(word(i))}.</b> You can change it until everyone is in.`); waiting?.(); });
}
function askClue(k, move) {
  move.clues = R.clues(m, { ...k, answer: move.answer }, list);
  panel(`${hiding(move)}<p class="say" id="say">Pick what to tell them. Whoever calls it wrong hands you ${R.N.call} points.</p><div class="opts">${move.clues.map((c, i) => `<button type="button" class="quiet" data-i="${i}">${c.real ? "True" : "Lie"}: ${esc(clueText(c))}</button>`).join("")}</div>`, k);
  $("panel").querySelectorAll("[data-i]").forEach((b) => b.addEventListener("click", () => { move.clue = move.clues[+b.dataset.i]; $("panel").querySelectorAll("[data-i]").forEach((x) => x.setAttribute("aria-pressed", x === b)); waiting?.(); }));
}

// --- the reveal ---
const add = (p, why, pts) => { if (pts) tally[p][why] = (tally[p][why] || 0) + pts; };
const bubble = (p, text, cls = "") => { const { x, y, size } = spots[p]; return put("bubble " + cls, esc(text), Math.max(70, Math.min($("stage").clientWidth - 70, x)), y - size * 0.62); };
const nudge = (p) => { if (!STILL && p !== null) seat(p).animate([{ transform: "translate(-50%,-50%)" }, { transform: "translate(-50%,-50%) scale(1.3)", offset: 0.4 }, { transform: "translate(-50%,-50%) scale(1.12)" }], { duration: 420 }); };
async function drum() {   // the wait before the answer
  panel('<p class="say big-say">Everyone\'s in.</p>');
  for (const k of m.kings) if (!STILL) seat(k.p).animate([{ transform: "translate(-50%,-50%)" }, { transform: "translate(-52%,-50%) rotate(-3deg)" }, { transform: "translate(-48%,-50%) rotate(3deg)" }, { transform: "translate(-50%,-50%)" }], { duration: 170, iterations: 8 });
  const cards = m.kings.map((k) => { const { x, y, size } = spots[k.p]; return put("answer", "?", x, Math.max(60, y - size * 0.42)); });
  await wait(1700);
  m.kings.forEach((k, s) => {
    const won = m.bounties.filter((b) => R.fits(b, list, k.answer));
    cards[s].innerHTML = `${esc(word(k.answer))}<small>${won.length ? "went for " + esc(won.map((b) => "+" + b.pay).join(" and ")) : "played it safe"}${won.length && k.perk === "double" ? ", doubled" : ""}</small>`;
    cards[s].style.top = Math.max(cards[s].offsetHeight + 4, parseFloat(cards[s].style.top)) + "px";   // a long answer stays on the stage
    if (!STILL) cards[s].animate([{ transform: "translate(-50%,-100%) scaleX(0)" }, { transform: "translate(-50%,-100%) scale(1.25)", offset: 0.5 }, { transform: "translate(-50%,-100%)" }], { duration: 380, easing: "ease-out" });
  });
  await wait(1700);
}
const were = (ks) => ks.map((k) => `${esc(name(k.p))} ${k.p === me ? "were" : "was"} hiding <b>${esc(word(k.answer))}</b>.`).join(" ");
async function show(events) {
  const masked = m.twist === "masks", late = [], air = [];   // masked: who threw what, and what it paid, waits for the guessing
  const total = Math.max(1, events.reduce((n, e) => n + e.words.length, 0)), gap = Math.max(330, Math.min(1000, 12000 / total));
  panel(`<div class="list" id="thrown"></div><p class="say" id="say">${were(m.kings)}</p>`, m.kings.find((k) => k.p === me) || true);
  // Words leave one after another, the next one before the last has landed. A king's own answer waits for a clear stage.
  const toss = async (who, w) => {
    const b = bubble(who, word(w.i));
    await wait(gap * 0.3);
    await Promise.all(m.kings.map(async (k, j) => {
      const h = w.hits[j];
      await fly(who, k.p, h.kind);
      if (h.kind === "word" || h.kind === "crit") hurt(k, h);
      if (h.kind === "shield") pop(k.p, "Shielded!");
    }));
    if (w.kind === "trap") pop(who, "Trap!");
    if ($("thrown")) { $("thrown").insertAdjacentHTML("beforeend", `<span class="chip ${w.kind}">${who === "mask" ? "" : av(who, 22)}<span>${esc(word(w.i))}</span></span>`); $("thrown").scrollTop = 9999; }
    await wait(260);
    b.remove();
  };
  for (const e of events) {
    const who = masked ? "mask" : e.p, done = [];
    if (e.words.some((w) => w.kind === "crit")) { await Promise.all(air); await wait(450); }
    if (!masked) nudge(e.p);
    for (const w of e.words) { const t = toss(who, w); done.push(t); air.push(t); await wait(w.kind === "crit" ? 1300 : gap); }
    const pay = () => { if (e.pts + e.questPts) pop(e.p, "+" + (e.pts + e.questPts)); };
    if (masked) late.push(pay); else air.push(Promise.all(done).then(pay));
    add(e.p, "quest", e.questPts);
    add(e.p, e.words.some((w) => w.kind === "crit") ? "guessed the king" : "damage", e.pts);
  }
  await Promise.all(air);
  await wait(500);
  if (masked) { await whoThrew(events); for (const pay of late) pay(); await wait(900); }
  if (m.twist === "tale") for (const [j, k] of m.kings.entries()) {
    const calls = events.filter((e) => e.calls[j] !== null), right = calls.filter((e) => e.calls[j]), one = R.N.call * R.worth(m);
    for (const e of right) { pop(e.p, "+" + one); add(e.p, "called it", one); }
    if (k.foolPts) pop(k.p, "+" + k.foolPts);
    await shout(`${k.p === me ? "Your" : name(k.p) + "'s"} clue was ${k.clue.real ? "true" : "a lie"}`, `"${clueText(k.clue)}." ${right.length} of ${calls.length} called it`, k.clue.real, 2600);
  }
  for (const k of m.kings) {
    if (k.trapPts + k.copyPts) pop(k.p, "+" + (k.trapPts + k.copyPts));
    add(k.p, "trap", k.trapPts); add(k.p, "copycats", k.copyPts); add(k.p, "fooled them", k.foolPts); add(k.p, "still king", k.kept); add(k.p, "bounty", k.won);
  }
  const lost = m.kings.filter((k) => k.down !== null), stands = m.kings.filter((k) => k.down === null);
  if (stands.length) await shout(`${both(stands.map((k) => k.p))} still ${stands.length > 1 || stands[0].p === me ? "stand" : "stands"}`, stands.map((k) => `${name(k.p)} +${k.kept + k.won}${k.won ? " with the bounty" : ""}`).join(", "), true, 2400);
  if (lost.length) await shout(`${both(lost.map((k) => k.p))} ${lost.length > 1 || lost[0].p === me ? "go" : "goes"} down`, `Last blow by ${both([...new Set(lost.map((k) => k.blow))], true)}`, false, 2400);
}
// Who threw it: one word and a few suspects, everyone guesses at once, then the answer.
async function whoThrew(events) {
  const shown = R.mask(m, events), guess = {};
  if (!shown) return;
  const done = clock(R.N.accuseSecs, lockTimes(m.score.map((_, p) => p), R.N.accuseSecs));
  if (shown.p === me) { panel(`<p class="say big-say">They're holding up <b>${esc(word(shown.i))}</b>. That's yours. Act natural.</p>`); waiting?.(); }
  else {
    const ups = (p) => m.upgrades[p].map((u) => (u.id === "piece" ? u.x.toUpperCase() : UPS[u.id][0])).join(", ") || "no upgrades";
    panel(`<div class="ask"><h2>Who threw "${esc(word(shown.i))}"?</h2></div><div class="opts suspects">${shown.suspects.filter((p) => p !== me).map((p) => `<button type="button" class="quiet" data-p="${p}">${av(p, 30)}<span>${esc(name(p))}<small>${esc(ups(p))}</small></span></button>`).join("")}</div>`);
    $("panel").querySelectorAll("[data-p]").forEach((b) => b.addEventListener("click", () => { guess[me] = +b.dataset.p; $("panel").querySelectorAll("[data-p]").forEach((x) => x.setAttribute("aria-pressed", x === b)); waiting?.(); }));
  }
  await done;
  unready();
  for (const p of m.score.keys()) if (p !== shown.p && p !== me) guess[p] = B.accuse(m, p, list, shown);
  const { out, safe } = R.accuse(m, shown, guess), knew = m.kings.filter((k) => out.some((e) => e.p === k.p && e.right));
  nudge(shown.p);
  for (const e of out) if (e.pts) { pop(e.p, "+" + e.pts); add(e.p, "knew who", e.pts); }
  if (safe) { pop(shown.p, "+" + R.N.suspect); add(shown.p, "got away", R.N.suspect); }
  await shout(`It was ${shown.p === me ? "you" : name(shown.p)}`, `"${word(shown.i)}." ${safe ? `${kings()} didn't know` : `${both(knew.map((k) => k.p))} knew`}`, safe, 2600);
}
// King strikes back: each king's words fly out one at a time, and find whoever hid them.
async function showStrike(events, thrown) {
  panel(`<div class="list" id="thrown"></div><p class="say" id="say">${R.isKing(m, me) ? "Let's see who you find." : "Keep your head down."}</p>`, true);
  await wait(900);
  await Promise.all(m.kings.map(async (k, j) => {
    await wait(j * 950);   // two kings take turns
    for (const i of thrown[j]) {
      const got = events.filter((e) => e.by.includes(j) && e.i === i), b = bubble(k.p, word(i), "royal");
      await wait(1000);
      await Promise.all(got.map(async (e) => {
        await fly(k.p, e.p, "crit");
        seat(e.p).classList.add("out"); pop(e.p, "Caught!", "hit"); splat(e.p);
        pop(k.p, "+" + R.N.caught); add(k.p, "caught " + name(e.p), R.N.caught);
      }));
      if ($("thrown")) $("thrown").insertAdjacentHTML("beforeend", `<span class="chip ${got.length ? "hit" : "miss"}"><span>${esc(word(i))}</span></span>`);
      if (!got.length) pop(k.p, "Nobody");
      await wait(900);
      b.remove();
    }
  }));
  const safe = events.filter((e) => !e.by.length), signs = safe.filter((e) => !spots[e.p].tight).map((e) => bubble(e.p, word(e.i)));
  for (const e of safe) { pop(e.p, "+" + e.pts); add(e.p, "stayed hidden", e.pts); }
  const caught = events.length - safe.length;
  await shout(caught ? `${caught} of ${events.length} caught` : "Nobody got caught", safe.length ? `${safe.length} stayed hidden` : "", !caught, 3000);
  signs.forEach((e) => e.remove());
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
const PERKS = {
  shield: ["Shield", "One player's throws bounce off. They won't know until they throw"],
  whisper: ["Whispers", "Get three obscure answers to choose from"],
  pick: ["Your question", "Choose the next question, unless the crowd forces a strict one"],
  double: ["Double down", "Your bounty counts double, for you or for whoever guesses you"],
  copy: ["Copycats", `You get ${R.N.copyPerk[0]} points for every word the crowd doubles up on, up to ${R.N.copyPerk[1]}`],
  armor: ["Armor", "Every word does 1 less damage"],
  heal: ["Patch up", "Get a quarter of your health back"]
};
// The break, on one screen and one clock: the points, the crowd's curse or upgrades, and the king's secret perk.
async function rest() {
  if (R.matchOver(m)) return;
  const mine = m.kings.find((k) => k.p === me), deck = R.curses(m), perks = m.kings.map((k) => R.perks(m, k)), gifts = mine ? perks[mine.seat] : [];
  const ups = m.score.map((_, p) => (R.isKing(m, p) || deck.length ? [] : R.upgrades(m, p)));
  const picks = deck.length ? Object.fromEntries(R.crowd(m).map((p) => [p, B.vote(m, deck)])) : {}, cursed = m.kings.filter((k) => k.reign);
  const card = (id, title, small, off) => `<button type="button" id="${id}"${off ? " disabled" : ""}>${title}<small>${small}</small><span class="votes"></span></button>`;
  const vote = deck.length ? `<h${mine ? 3 : 2}>${mine ? "The crowd is picking" : "Pick"} a curse for ${both(cursed.map((k) => k.p), true)}</h${mine ? 3 : 2}><div class="cards">${deck.map((c, i) => card("card" + i, CURSES[c.id][0] + (c.letter ? c.letter.toUpperCase() : ""), CURSES[c.id][1], mine)).join("")}</div>` : "";
  const gift = gifts.length ? `<h2>Pick a perk. Nobody sees it</h2><div class="cards">${gifts.map((id) => card("perk-" + id, ...PERKS[id])).join("")}</div><div class="opts" id="arg"></div>` : "";
  const gear = ups[me].length ? `<h2>Pick an upgrade. You keep it all match</h2><div class="cards">${ups[me].map((u, i) => card("up" + i, UPS[u.id][0], esc(upText(u)))).join("")}</div>` : "";
  const title = !deck.length && !gift && !gear ? `<h2>${R.quiet(m) ? "Something's coming" : `${kings()} on the throne`}</h2>` : "";
  sheet(`<div id="time"><i></i></div>${title}${gift}${gear}${vote}<h3>After round ${m.round}</h3>${ranks()}<button id="next">Ready</button>`);
  const cast = (p, i) => { document.querySelector(`#sheet [data-v="${p}"]`)?.remove(); $("card" + i)?.querySelector(".votes").insertAdjacentHTML("beforeend", `<span data-v="${p}">${av(p, 24)}</span>`); };
  const times = lockTimes(m.score.map((_, p) => p), R.N.breakSecs);
  delete picks[me];
  if (deck.length) for (const [p, i] of Object.entries(picks)) wait(Math.min(times[p], 1500 + 500 * Object.keys(picks).indexOf(p))).then(() => cast(+p, i));
  const done = clock(R.N.breakSecs, times, true);
  if (!mine) deck.forEach((_, i) => $("card" + i).addEventListener("click", () => { picks[me] = i; cast(me, i); }));
  let up = 0;   // nothing picked: the first card
  ups[me].forEach((_, i) => $("up" + i).addEventListener("click", () => { up = i; ups[me].forEach((_, j) => $("up" + j).setAttribute("aria-pressed", j === i)); }));
  let chosen = null;
  const choose = (id, arg) => { chosen = [id, arg]; };
  if (gift) for (const id of gifts) $("perk-" + id).addEventListener("click", () => {
    gifts.forEach((x) => $("perk-" + x).setAttribute("aria-pressed", x === id));
    const opts = id === "shield" ? R.crowd(m).map((p) => [p, name(p)]) : id === "pick" ? R.questions(m).map((t) => [t, C.ask[t]]) : [];
    choose(id, opts[0]?.[0]);
    $("arg").innerHTML = opts.map(([v, text], i) => `<button type="button" class="quiet" aria-pressed="${!i}" data-v="${esc(v)}">${esc(text)}</button>`).join("");
    $("arg").querySelectorAll("button").forEach((b, i) => b.addEventListener("click", () => { choose(id, opts[i][0]); $("arg").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); }));
  });
  $("next").addEventListener("click", () => { $("next").textContent = "Waiting for the others"; $("next").disabled = true; waiting?.(); });
  await done;
  ups.forEach((u, p) => { if (u.length) R.upgrade(m, p, u[p === me ? up : B.vote(m, u)]); });
  m.kings.forEach((k, j) => {
    const pick = k.p === me ? chosen : perks[j].length ? B.perk(m, k, perks[j]) : null;
    if (pick) R.perk(m, k, ...pick);
  });
  for (const [p, i] of Object.entries(picks)) cast(+p, i);   // whoever hasn't shown their vote yet
  if (deck.length) { const won = R.vote(m, deck, Object.values(picks), C.strict); $("card" + deck.indexOf(won)).classList.add("won"); await wait(1300); }
  $("sheet").remove();
}

const TWISTS = {
  strike: ["The king strikes back", "Everyone hides an answer. The king does the throwing"],
  tale: ["Tall tale", "The king has to give a clue. It might be a lie"],
  gold: ["Gold rush", "The king has to go for a bounty, and it pays triple"],
  masks: ["Who threw it?", "You won't see who throws what. Then everyone guesses"],
  last: ["Last stand", "All damage and every point counts double"]
};
async function round() {
  save();
  tally = m.score.map(() => ({}));
  const start = m.score.slice();
  R.startRound(m, C.lists);
  list = C.lists[m.topic];
  const words = m.score.map(() => B.know(m, list)), everyone = m.score.map((_, p) => p), crowd = R.crowd(m), mineK = m.kings.find((k) => k.p === me);
  draw();
  panel(`<p class="say big-say">${mineK ? "You're the king." : `${kings()} ${m.kings.length > 1 ? "are" : "is"} on the throne.`}</p>`);
  if (m.twist) await shout(...TWISTS[m.twist], false, 3200);
  panel('<p class="say big-say">Get ready.</p>', mineK || true);
  await shout(C.ask[m.topic], m.bounties.map(bountyText).join("   "), true, 3000);
  if (m.twist === "strike") {
    const n = R.hunts(m), mine = [], done = clock(R.N.writeSecs, lockTimes(everyone, R.N.writeSecs));
    if (mineK) askWords(mine, n, "Someone's hiding this", "Throw", mineK, `Throw ${n} words. Each player you catch pays you ${R.N.caught}.`);
    else askWords(mine, 1, "Your secret answer", "Hide it", true, `Hide from ${kings(true)}. Staying hidden pays ${R.N.safe}, plus any bounty you fit.`);
    await done;
    const hides = crowd.map((p) => ({ p, i: p === me ? mine[0] ?? null : B.hide(m, null, list, words[p]) })), thrown = m.kings.map((k) => (k.p === me ? mine : B.hunt(m, k, list, words[k.p])));
    const events = R.strike(m, list, hides, thrown);
    unready(); moving = true; await showStrike(events, thrown); moving = false;
  } else await hunt(words, everyone, crowd, mineK);
  const old = m.kings, falls = R.endRound(m), now = m.kings;
  m.kings = old;   // the stage still shows the round's kings while they fall
  draw();
  for (const e of falls) { add(e.heir, "took the throne", e.pts); moving = true; await usurp(e); moving = false; m.kings = m.kings.map((k) => (k.seat === e.seat ? now[e.seat] : k)); draw(); await shout(`${name(e.heir)} ${e.heir === me ? "take" : "takes"} the throne`, e.heir === e.blow ? `${name(e.king)} ${e.king === me ? "are" : "is"} out. +${e.pts} for the crown` : `${name(e.blow)} can't wear two crowns. +${e.pts} for the next in line`, false, 2400); }
  m.kings = now;
  tally.forEach((t, p) => { const sum = Object.values(t).reduce((a, b) => a + b, 0); if (sum !== m.score[p] - start[p]) console.error("tally", p, t, m.score[p] - start[p]); });
  draw();
  await wait(700);
  await rest();
}
const unready = () => document.querySelectorAll(".ready").forEach((e) => e.classList.remove("ready"));
// Every round but a strike: the kings hide while the crowd throws, then it all lands.
async function hunt(words, everyone, crowd, mineK) {
  const tale = m.twist === "tale", move = {}, draft = { is: [], calls: [] };
  for (const k of m.kings) if (k.p !== me) { R.hide(m, k, list, B.hide(m, k, list, words[k.p])); if (tale) k.clue = B.clue(m, R.clues(m, k, list)); }
  draw();
  const secs = R.writeSecs(mineK), first = clock(secs, lockTimes(everyone, secs));
  if (mineK) { const hideIt = () => askHide(mineK, move, () => (tale ? askClue(mineK, move) : askTrap(mineK, move, hideIt))); hideIt(); }
  else askThrows(draft, tale ? 1 : m.throws);
  await first;
  if (mineK) {
    R.hide(m, mineK, list, move.answer ?? null);
    move.answer = mineK.answer;
    if (tale) mineK.clue = move.clue || B.clue(m, R.clues(m, mineK, list));
  }
  const throws = crowd.map((p) => (p === me ? { p, ...draft } : { p, is: B.guess(m, p, list, words[p], tale ? 1 : m.throws) }));
  if (tale) {
    unready();
    panel('<p class="say big-say">Time for a clue.</p>');
    for (const k of m.kings) await shout(`"${clueText(k.clue)}"`, `${name(k.p)} said it. True or a lie?`, true, m.kings.length > 1 ? 2000 : 2600);
    const next = clock(R.N.clueSecs, lockTimes(everyone, R.N.clueSecs));
    if (mineK) askTrap(mineK, move); else askCall(draft);
    await next;
    for (const s of throws) if (s.p !== me) { s.calls = m.kings.map(() => B.call(m)); s.is.push(...B.guess(m, s.p, list, words[s.p], m.throws - 1, s.is, m.kings.flatMap((k, j) => (s.calls[j] ? [k.clue] : [])))); }
  }
  for (const k of m.kings) R.trap(m, k, k.p !== me ? B.trap(m, k, words[k.p]) : move.trap === k.answer ? null : move.trap ?? null);
  const events = R.land(m, list, throws);
  unready(); moving = true; await drum(); await show(events); moving = false;
}
// Spin for the crown: everyone picks a number around the wheel, then the crown goes round and stops at one.
async function opener() {
  const n = R.N.wheel, two = R.thrones(m.score.length) > 1, at = (v, r) => { const a = v / n * 2 * Math.PI; return `left:${50 + r * Math.sin(a)}%;top:${50 - r * Math.cos(a)}%`; };
  moving = true;   // there are no thrones to draw yet
  $("round").innerHTML = $("mine").innerHTML = "";
  $("stage").innerHTML = `${ARENA}<div id="cast"><div id="wheel"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="80" fill="#93306a" ${L}/><circle cx="100" cy="100" r="50" fill="#ffc22e" ${L}/>${rep(n, (i) => `<path d="M100 ${i % 5 ? 26 : 23}v${i % 5 ? 4 : 10}" transform="rotate(${i / n * 360} 100 100)" stroke="#fff1d6" stroke-width="${i % 5 ? 1.2 : 2.4}"/>`)}</svg>${[n, n / 4, n / 2, n * 3 / 4].map((v) => `<b class="num" style="${at(v, 30)}">${v}</b>`).join("")}<b id="middle">?</b><i class="hand" id="hand"></i></div></div>`;
  panel(`<div class="ask"><h2>Spin for the crown</h2></div><p class="say">Pick a number. The ${two ? "two closest are the first kings, and the closest gets more health" : "closest is the first king"}. ${n} is next to 1, so no number is better than another.</p><div class="pickn"><input type="range" id="pickn" min="1" max="${n}" aria-label="Your number"><button id="lock">Lock in</button></div>`);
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
  panel('<p class="say big-say">Here it goes.</p>');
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
  live++; moving = false;
  $("lobby").hidden = true; $("game").hidden = false; $("stage").innerHTML = ""; $("sheet")?.remove();
  if (!m.kings.length) { save(); await opener(); }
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
  m = R.newMatch({ players, seed, rounds: +$("rounds").value, topics: Object.keys(C.lists).filter((t) => !C.strict.includes(t)), kings: as === "spin" ? [] : [0, 1, 2].slice(as === "king" ? 0 : 1).slice(0, R.thrones(players)) });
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
