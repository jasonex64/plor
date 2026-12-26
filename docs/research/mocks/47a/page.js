{ // The Overthrown mock's page: one human against bots. Every rule is in rules.js; this file only asks, shows and moves.
const R = globalThis.Overthrown, B = globalThis.OverthrownBots, C = globalThis.OverthrownContent;
const NAMES = ["Egg", "Slime", "Toast", "Mushroom", "Potato", "Frog", "Rock", "Toaster", "Duck", "Cat", "Bomb", "Corn", "Milk", "Bear", "Sushi", "Noodles", "Cheese", "Cone", "Octopus", "Moon", "TV", "Washer", "Fishbowl", "Sock", "Volcano"];   // in the order of mascots.webp, 5 by 5
// Every rule is one short line. Whatever else it needs to say is a picture beside it.
const CURSES = {
  letter: (c) => `No ${caps(c.letters)}`, must: () => "Use 2 set letters", hurry: () => "Half the time", mouth: () => "One more hint", lips: () => "Shows their bounty", ammo: () => "1 more throw each", strict: () => "Few answers fit"
};
const $ = (id) => document.getElementById(id), STILL = matchMedia("(prefers-reduced-motion:reduce)").matches;
const pt = (n) => (n * R.N.show).toLocaleString("en-US");   // every point, damage and health on screen goes through here
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const L = 'stroke="#17122b" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
// The drawings are files in art/, one a name: a new drawing replaces the file and nothing here changes.
const ic = (id, alt = "") => `<img class="ic" src="art/icons/${id}.svg" alt="${esc(alt)}">`;
const GO = `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M6 22h26V9l23 21-23 21V38H6z" fill="#fff" ${L}/></svg>`;
// Pictures in place of small print: a row of icons, faces, words and numbers. With a label, a screen reader gets that instead; without one it reads the row.
const pics = (label, ...parts) => `<div class="pics"${label ? ` role="img" aria-label="${esc(label)}"` : ""}>${parts.join("")}</div>`;
const aloud = (text) => `<span class="vh">${esc(text)}</span>`;   // for a screen reader only: what a picture shows
const num = (text, cls = "") => `<b class="num ${cls}">${text}</b>`;
const wd = (text) => `<i class="wd">${esc(text)}</i>`;
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
// --- one match ---
let m = null, me = 0, list = null, pace = 1, live = 0, tally = [], waiting = null, moving = false;   // moving: throws are in the air, so a resize waits for the redraw after them
// Every pause goes through here, so leaving a match stops its loop: a sleep from an old match never comes back.
const wait = (ms) => { const id = live; return new Promise((ok) => setTimeout(() => { if (id === live) ok(); }, ms)); };
const faces = [];   // which mascot each player wears
let kinds = [];     // and what kind of player each bot is, from STYLES in bots.js
const name = (p, mid = false) => (p === me ? (mid ? "you" : "You") : NAMES[faces[p]]);
const both = (ps, mid = false) => ps.map((p, i) => (p === me && (mid || i) ? "you" : name(p))).join(" and ");   // `mid`: inside a sentence
const word = (i) => list[i][0];
const av = (p, size, crowned = false) => mug(faces[p], size, crowned && (m.kings.find((k) => k.p === p)?.seat ? "crowned second" : "crowned"));   // each throne has its own crown
const who = (p, size, crowned = false) => av(p, size, crowned) + aloud(name(p));   // a face with no name beside it
function mug(f, size, crowned = false) {
  return `<i class="av ${crowned === true ? "crowned" : crowned || ""}" style="--c:${f % 5};--r:${Math.floor(f / 5)};--s:${size}px"></i>`;
}

// --- the stage ---
let spots = {}, typing = false;   // typing: the kings are hiding an answer
// The arena is one drawing, 1600 wide, whose floor is in the same place on every screen. Everything stands on a point of it.
function place() {
  const { clientWidth: W, clientHeight: H } = $("stage"), wide = W >= 900 && W > H * 1.15, S = wide ? Math.max(W / 1600, H / 900) : Math.max(W / 1600, Math.min(W / 780, H / 1500));
  const dx = W / 2 - 800 * S, low = H < 760, dy = wide ? H - 950 * S : H * (low ? 0.61 : 0.53) - 740 * S, at = (x, y) => ({ x: x * S + dx, y: y * S + dy });
  spots = { W, H, S, wide, world: at(0, -700), thrones: [], mask: { x: W / 2, y: H + 10, size: 60 } };   // mask: where throws come from when nobody may see who
  const gap = m?.kings.length > 1 ? 165 : 0;
  m?.kings.forEach((k, s) => {
    const x = 800 + (s ? gap : -gap), size = Math.round(148 * S);
    spots.thrones.push({ ...at(x - 135, 390), width: 270 * S, bar: { ...at(x, 632), width: Math.max(gap ? 100 : 120, 196 * S) } });
    spots[k.p] = { ...at(x, 526), size };
  });
  if (!m?.kings.length) return;
  const crowd = R.crowd(m), n = crowd.length;
  crowd.forEach((p, i) => {
    if (wide) {   // both sides of the throne, in one row or two
      const half = Math.ceil(n / 2), left = i < half, j = left ? i : i - half, rows = half > 3 ? 2 : 1, per = Math.ceil(half / rows), row = Math.floor(j / per), c = j % per;
      const x = (row ? 125 : 85) + c * (n > 8 ? 118 : 142), y = rows > 1 ? (row ? 822 : 655) - c * 10 : 760 - c * 18;
      spots[p] = { x: left ? x * S : W - x * S, y: at(0, y).y, size: Math.round(Math.min(104 * S, 96)), cell: (n > 8 ? 118 : 142) * S, tight: 118 * S < 92 };
    } else {   // rows in front of it, down to where the person types
      const per = low ? Math.max(4, Math.ceil(n / 2)) : n > 8 ? 5 : 4, rows = Math.ceil(n / per), row = Math.floor(i / per), inRow = Math.min(per, n - row * per), top = at(0, low ? 850 : 930).y, step = Math.min(104, (H - 134 - top) / Math.max(1, rows - 1));
      spots[p] = { x: W / 2 + (i % per - (inRow - 1) / 2) * W / per * 0.96, y: top + row * step, size: Math.round(Math.min(W / per * 0.6, 64, step - 24)), cell: W / per * 0.96, tight: true };
    }
  });
}
function plate(k, left = k.health) {
  return `<div class="hp${left <= k.full * 0.3 ? " low" : ""}" role="img" aria-label="${pt(left)} of ${pt(k.full)} health"><i style="width:${100 * left / k.full}%"></i><b>${pt(left)}</b></div>`;
}
// What a king is held to, as badges beside the throne that everyone sees, and their own power, which only they see.
// A badge carries the letters or the number that count, and `data` lights it up when a typed word breaks or meets it.
const badge = (k, id, tag, label, data = "") => `<button type="button" class="badge" data-seat="${k.p}"${data} aria-label="${esc(label)}">${ic(id)}${tag ? `<b>${tag}</b>` : ""}</button>`;
function curses(k) {
  if (m.twist === "strike") return [];   // the kings hide nothing, so nothing holds them
  const t = R.tells(m, k, list), out = [], greedy = m.bounties.filter((_, i) => t.greedy?.[i]);
  if (k.banned.length) out.push(badge(k, "letter", `<s>${caps(k.banned).replaceAll(", ", " ")}</s>`, `No ${caps(k.banned)}`, ` data-l="${k.banned.join("")}"`));
  if (k.must) out.push(badge(k, "must", k.must.toUpperCase(), `Must have ${k.must.toUpperCase()} in it`, ` data-m="${k.must}"`));
  if (R.has(k, "mouth")) out.push(badge(k, "mouth", "+1", "One more hint"));
  if (R.has(k, "lips")) out.push(badge(k, "lips", t.greedy ? (greedy.length ? greedy.map((b) => pays(b)).join(" ") : "None") : "?", t.greedy ? (greedy.length ? `Went for ${greedy.map(askText).join(" and ")}` : "Went for no bounty") : "Shows their bounty"));
  if (R.has(k, "hurry")) out.push(badge(k, "hurry", "", CURSES.hurry()));
  if (R.has(k, "ammo")) out.push(badge(k, "ammo", "+1", CURSES.ammo()));
  if (m.strict) out.push(badge(k, "strict", list.length, `${list.length} possible answers`));
  if (m.twist === "gold") out.push(badge(k, "bounty", "!", "Has to fit a bounty"));
  return out;
}
function powers(k) {
  if (!k.perk || k.perk === "pick" || k.perk === "heal" || (k.p !== me && k.perk !== "clock") || m.twist === "strike") return [];
  return [badge(k, k.perk, { shield: () => av(k.shield, 30), double: () => "×2", bet: () => (k.bet ? "Yes" : "No"), armor: () => "-" + pt(R.N.armor) }[k.perk]?.() || "", perkText(k))];
}
function docks(k) {
  const { bar } = spots.thrones[k.seat], y = spots[k.p].y, one = m.kings.length < 2, dock = (side, x, all) => (all.length ? `<div class="dock ${side}${all.length > 3 && one ? " two" : ""}" style="${side === "left" ? `right:${spots.W - x}px` : `left:${x}px`};top:${y}px;--b:${Math.round(Math.max(48, 84 * spots.S))}px">${all.join("")}</div>` : "");
  if (!one) return dock(k.seat ? "right" : "left", bar.x + (k.seat ? 1 : -1) * (bar.width / 2 + 4), [...curses(k), ...powers(k)]);
  return dock("left", bar.x - bar.width / 2 - 8, curses(k)) + dock("right", bar.x + bar.width / 2 + 8, powers(k));
}
function draw() {
  place();
  const st = $("stage"), { world, S } = spots;
  if (!st.firstChild) st.innerHTML = '<img id="world" src="art/arena.svg" alt=""><div id="cast"></div>';
  $("world").style.cssText = `width:${1600 * S}px;transform:translate(${world.x}px,${world.y}px)`;
  if (!m?.kings.length) return;
  $("cast").innerHTML = m.kings.map((k) => {
    const { x, y, width, bar } = spots.thrones[k.seat];
    return `<img class="throne" src="art/throne${k.seat ? 2 : ""}.svg" alt="" style="left:${x}px;top:${y}px;width:${width}px"><div class="plate" id="plate${k.seat}" style="left:${bar.x}px;top:${bar.y}px;width:${bar.width}px">${plate(k)}</div>${docks(k)}`;
  }).join("") + m.score.map((score, p) => {
    const { x, y, size, tight } = spots[p], k = m.kings.find((q) => q.p === p);
    return `<div class="seat${p === me ? " me" : ""}${k ? " king" : ""}" id="seat${p}" style="left:${x}px;top:${y}px"><button type="button" class="face${k ? " idle" : ""}" data-seat="${p}" aria-label="About ${esc(name(p, true))}">${av(p, size, !!k)}${k && typing && p !== me ? '<span class="typing" role="img" aria-label="Typing"><i></i><i></i><i></i></span>' : ""}</button><div class="who">${tight || k ? "" : esc(name(p))}<b>${pt(score)}</b></div></div>`;
  }).join("");
  const mine = m.score[me], rank = 1 + m.score.filter((s) => s > mine).length;
  $("round").innerHTML = `<span class="pips" role="img" aria-label="Round ${m.round} of ${m.rounds}">${rep(m.rounds, (i) => `<i class="${i + 1 < m.round ? "past" : i + 1 === m.round ? "now" : ""}">${i + 1 === m.rounds ? "×2" : m.twists[i + 1] ? "?" : i + 1}</i>`)}</span>`;
  $("mine").innerHTML = `${av(me, 26)}<span>My stuff</span><b>${pt(mine)}</b><span class="place">#${rank}</span>`;
}
const seat = (p) => $("seat" + p);
function put(cls, html, x, y) {
  const e = document.createElement("div");
  e.className = cls; e.innerHTML = html; e.style.left = x + "px"; e.style.top = y + "px";
  $("cast").append(e);
  return e;
}
function pop(p, text, cls = "") {
  const { x, y, size } = spots[p], e = put("pop " + cls, esc(text), Math.max(60, Math.min(spots.W - 60, x)), y - size * 0.45);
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
const snap = (p) => { if (!STILL) flash(put("snap", ic("trap"), spots[p].x, spots[p].y)); };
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
async function shout(text, more = "", good = false, ms = 1900) {
  const e = document.createElement("div");
  e.id = "shout"; e.className = "big" + (good ? " good" : ""); e.setAttribute("role", "status");
  e.innerHTML = esc(text) + more;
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

// --- the sign: the question, the hints, the bounties and the scores all hang on it, over the arena ---
const flip = [{ transform: "perspective(700px) rotateX(0)" }, { transform: "perspective(700px) rotateX(88deg)", offset: 0.45 }, { transform: "perspective(700px) rotateX(0)" }];
// What the sign says, and the bounties hanging under it. It drops in if it was up, and turns over if it said something else.
function sign(html, flags = "", cls = "") {
  const e = $("sign"), was = $("paper").innerHTML, up = e.classList.contains("up");
  $("paper").innerHTML = html; $("flags").innerHTML = flags; e.className = cls;
  if (STILL || was === html) return;
  if (cls === "tall") $("board").animate([{ clipPath: "inset(-30px -30px 90% -30px)" }, { clipPath: "inset(-30px)" }], { duration: 480, easing: "ease-out" });
  else if (up) e.animate([{ transform: "translate(-50%,-130%)" }, { transform: "translate(-50%,5%)", offset: 0.55 }, { transform: "translate(-50%,-3%)", offset: 0.78 }, { transform: "translate(-50%,0)" }], { duration: 620, easing: "ease-out" });
  else $("board").animate(flip, { duration: 380 });
}
const corner = (id = null) => { $("corner").innerHTML = id ? ic(id) : ""; };   // the badge on the sign's corner
const raise = () => { $("sign").className = "up"; $("paper").innerHTML = $("flags").innerHTML = ""; corner(); hand(); };
// What the person does goes at the bottom of the screen.
function hand(html = "") {
  $("hand").innerHTML = html;
  if (html && !STILL) $("hand").animate([{ transform: "translate(-50%,60%)", opacity: 0 }, { transform: "translate(-50%,0)", opacity: 1 }], { duration: 220, easing: "ease-out" });
}
// The fuse along the top of the sign burns down with the clock. `left` is 1 to 0, null when nothing is timed.
function fuse(left = null, low = false) {
  $("time").hidden = left === null;
  $("time").style.setProperty("--t", Math.max(0, left || 0)); $("time").classList.toggle("low", low);
}
// A badge comes up big in the middle, then flies to where it stays: the sign's corner or beside a throne.
async function splash(id, title, to) {
  const e = document.createElement("div");
  e.id = "splash"; e.innerHTML = `${ic(id)}<h2>${esc(title)}</h2>`; e.setAttribute("role", "status");
  $("game").append(e);
  const art = e.firstChild;
  if (!STILL) { art.animate([{ transform: "scale(.1) rotate(-200deg)" }, { transform: "scale(1.15) rotate(8deg)", offset: 0.65 }, { transform: "none" }], { duration: 520, easing: "ease-out" }); e.lastChild.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1.06)", offset: 0.7 }, { transform: "none" }], { duration: 300, delay: 420, fill: "backwards" }); }
  await wait(1500);
  const a = art.getBoundingClientRect();
  e.remove();
  const at = to(), b = at?.getBoundingClientRect();
  if (!at || STILL) return;
  at.animate([{ transform: `translate(${a.x + a.width / 2 - b.x - b.width / 2}px,${a.y + a.height / 2 - b.y - b.height / 2}px) scale(${a.width / b.width})` }, { transform: "scale(1.25)", offset: 0.8 }, { transform: "none" }], { duration: 480, easing: "ease-in-out" });
  await wait(480);
}
// --- the moments: anything that changes the rules goes on the sign before it happens ---
const seen = new Set();   // what this person has had explained in this match
// `steps` are a picture and a few words each. With `gate` it stays until everyone has tapped, or the time to read runs out.
async function moment({ art = "", title, steps = [], html = "", gate = false, ms = 2800 }) {
  const was = $("corner").innerHTML;
  if (art) corner(art);
  sign(`<div id="moment" ${gate ? `role="dialog" aria-label="${esc(title)}"` : 'role="status"'}><h2>${esc(title)}</h2>${html}${steps.length ? `<ol class="steps">${steps.map(([pic, text]) => `<li><i>${pic}</i>${esc(text)}</li>`).join("")}</ol>` : ""}</div>`);
  hand(gate ? '<button id="gotit">Got it</button>' : "");
  if (gate) {
    const done = clock(R.N.readSecs, lockTimes(m.score.map((_, p) => p), R.N.readSecs), true);
    $("gotit").addEventListener("click", () => { $("gotit").disabled = true; $("gotit").textContent = "Waiting for the others"; waiting?.(); });
    $("gotit").focus({ preventScroll: true });
    await done;
    unready(); hand();
  } else await wait(ms);
  $("corner").innerHTML = was;
}

// --- what hangs on the sign, and what the person types ---
const ASKS = { start: (x) => `Starts with ${x.toUpperCase()}`, words: (x) => (x === 2 ? "Two words" : "One word"), double: () => "Double letter", short: (x) => `${x} letters or less`, long: (x) => `${x}+ letters`, parity: (x) => (x ? "Odd length" : "Even length"), rare: () => "Rare answer" };
const askText = (b) => ASKS[b.kind](b.x);
// Its picture. The letter to start with and a single word are drawn here, because the drawings can't know them.
const askPic = (b) => (b.kind === "start" ? boxes(`${b.x}__`) : b.kind === "words" && b.x === 1 ? '<i class="one"></i>' : ic("word-" + ({ words: "two", parity: b.x ? "odd" : "even" }[b.kind] || b.kind)));
const UPS = {
  common: () => "Common answers", deep: () => "Not common", piece: (x) => `Has ${x.toUpperCase()} in it`, words: () => "2+ words", long: () => "10+ letters", greedy: () => "Fits a bounty", sharp: () => "The king's answer"
};
const nextWorth = () => (m.twists[m.round + 1] === "last" ? R.N.last : 1);   // a perk is picked in the break, for the round after it
const betText = () => `${R.alike(m)}+ players on the same word?`;
// A perk as the king wears it this round. A picked question shows itself.
const perkText = (k) => (k.perk === "shield" ? `${name(k.shield)}'s throws bounce off` : k.perk === "bet" ? `${betText()} ${k.bet ? "Yes" : "No"}` : PERKS[k.perk]());
const caps = (letters) => letters.map((c) => c.toUpperCase()).join(", ");
const QUESTS = { long: "12+ letters", short: "4 letters or less", rare: "Not common", twin: "Match someone", solo: "2 nobody else has", letter: "2, same first letter" };
const PERKS = {
  shield: () => "Block one player", whisper: () => "Get 3 rare answers", pick: () => "Pick the next question", double: () => "Bounty pays double",
  bet: () => `Bet on a match: +${pt(R.N.bet * nextWorth())}`, steel: () => "Trapped words bounce off", leech: () => "Trapped words heal you",
  clock: () => "They get half the time", armor: () => "Every word hits softer", heal: () => `Heal ${100 * R.N.heal}%`
};
const pays = (b, k = null) => "+" + pt((b.pay + (k?.perk === "double" ? b.once : 0)) * R.worth(m));   // what a bounty adds, for one king or for anyone
// The two bounties, hanging under the sign: what it takes, and what it pays. As buttons they are picked with a tap.
const flags = ({ k = null, maybe = false, attr = null, more = () => "" } = {}) => m.bounties.map((b, i) => `<${attr ? `button type="button" ${attr(i)}` : "div"} class="flag" data-b="${i}"><span class="top">${askPic(b)}<b>${pays(b, k)}</b></span><span class="what">${esc(askText(b))}</span>${maybe ? `<i class="maybe" role="img" aria-label="Maybe trapped">${ic("trap")}?</i>` : ""}${more(b, i)}</${attr ? "button" : "div"}>`).join("");
const question = (more = "") => `<h2 class="ask">${esc(C.ask[m.topic])}</h2>${more}`;
// Your own bonuses, over where you type: each lights up when the word being typed earns it.
function gear() {
  if (m.twist === "strike") { const king = R.isKing(m, me); return `<div class="gear">${mineBadge("strike", "+" + pt(king ? R.N.caught : R.N.safe), king ? "Each player you find" : "Not found")}</div>`; }
  const pay = (n) => "+" + pt(n * R.worth(m)), all = [
    ...(m.quests[me] ? [`<button type="button" class="badge quest" data-seat="${me}" data-q="1" aria-label="${esc(`${QUESTS[m.quests[me]]} ${pay(R.N.quest)}`)}">${ic("quest")}<span>${QUESTS[m.quests[me]]}<b>${pay(R.N.quest)}</b></span></button>`] : []),
    ...(m.under[me] ? [mineBadge("underdog", pay(m.under[me]), "Every word")] : []), ...(m.low.includes(me) ? [mineBadge("slayer", pay(R.N.slayer), "Guess the king as they fall")] : []),
    ...m.upgrades[me].map((u, i) => mineBadge(u.id, u.id === "piece" ? u.x.toUpperCase() : pay(R.UPGRADES[u.id].more), `${UPS[u.id](u.x)} ${pay(R.UPGRADES[u.id].more)}`, ` data-u="${i}"`))];
  return all.length ? `<div class="gear">${all.join("")}</div>` : "";
}
const mineBadge = (id, tag, label, data = "") => `<button type="button" class="badge" data-seat="${me}"${data} aria-label="${esc(label.includes(tag) ? label : `${label} ${tag}`)}">${ic(id)}<b>${esc(tag)}</b></button>`;
// Runs the clock. Resolves once everyone is in (waiting() locks the human) or time is up. When most are in, the last few get
// only a little longer, unless `calm`. `ready` are the bots' lock times.
// `alone`: only the bots are waited for, and nothing hurries them.
function clock(secs, ready = {}, calm = false, alone = false) {
  const id = live, bots = { ...ready }, all = Object.keys(bots).length + 1, t0 = performance.now();
  let end = t0 + secs * 1000 * pace, mine = alone, short = false;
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
      if (!calm && !short && R.rushed(locked, all)) { short = true; end = Math.min(end, now + R.N.lastFew[1] * 1000 * pace); }
      fuse((end - now) / (secs * 1000 * pace), !calm && end - now < 6000);
      if (now >= end || locked === all) { waiting = null; fuse(); ok(); } else setTimeout(tick, 60);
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
      fuse(1 - t / secs, secs - t < 6000);
      if (t >= secs || (mine && inNow.length === Object.keys(ready).length)) { fuse(); ok(); } else setTimeout(tick, 60);
    };
    tick();
  });
}
const lockTimes = (players, secs) => Object.fromEntries(players.filter((p) => p !== me).map((p) => [p, (0.2 + 0.4 * Math.random()) * secs * 1000 * pace]));   // looks only: when a bot's dot lights up
const oops = (text) => { if ($("oops")) $("oops").textContent = text; };   // why a word can't go in: empty when nothing is wrong
// A text box for one answer. `check` gives the reason a word can't be used. What the typed word fits lights up as it is typed.
// `price` gives what the button adds, the kings who can't be hiding it, and what is wrong with it.
function box(label, button, check, lock, price = null, into = []) {
  $("hand").insertAdjacentHTML("beforeend", `<p id="oops" role="alert"></p><form class="type"><div class="typed"><input id="word" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" aria-label="${esc(label)}" placeholder="${esc(label)}"><span id="cant"></span></div><button id="send">${esc(button)}</button></form>`);
  const light = () => {
    const text = R.norm($("word").value), i = R.find(list, text), on = (e) => { const d = e.dataset, u = m.upgrades[me][d.u];
      return i >= 0 && (d.b ? R.fits(m.bounties[d.b], list, i) : d.m ? text.includes(d.m) : d.q ? R.QUESTS[m.quests[me]].done(list, [...into, i], [...into, i]) : u ? R.UPGRADES[u.id].on(m, list, i, u.x, false) : false); };
    document.querySelectorAll("#game .flag, #game .badge").forEach((e) => { e.classList.toggle("on", on(e)); e.classList.toggle("broken", [...(e.dataset.l || "")].some((c) => text.includes(c))); });
    const { tag = "", cant = [], no = "" } = price && i >= 0 ? price(i) : {};
    $("send").innerHTML = `${esc(button)}${tag ? ` ${tag}` : ""}`; oops(no);
    $("cant").innerHTML = cant.map((k) => `<i class="cant" role="img" aria-label="Not ${esc(name(k.p, true))}'s answer">${av(k.p, 34, true)}</i>`).join("");
  };
  $("word").addEventListener("input", light);
  $("hand").querySelector("form").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const text = $("word").value, i = R.find(list, text), no = !text.trim() ? "Type an answer first" : i < 0 ? `"${text.trim()}" isn't on the list` : check(i) && `${word(i)} ${check(i)}`;
    if (no) { oops(no); $("word").select(); return; }
    $("word").value = ""; light();
    lock(i);
  });
  if (matchMedia("(hover:hover)").matches) $("word").focus({ preventScroll: true });
}
// Several words, one after another. `into` holds them, so whatever is in when time runs out still counts.
function askWords(into, n, label, button, worth = null, chips = null) {
  hand(`${gear()}<div class="words-in"><div class="slots" id="mine-list"></div><div id="ideas"></div></div>`);
  const tag = (i) => esc(word(i)) + (worth ? ` <em>${worth(i).tag}</em>` : "");
  const show = () => {
    oops("");
    const full = into.length >= n, form = $("hand").querySelector("form");
    $("mine-list").hidden = n < 2 && !into.length;
    $("mine-list").classList.toggle("done", full);
    if (form.hidden !== full) { form.hidden = full; if (!full && matchMedia("(hover:hover)").matches) $("word").focus({ preventScroll: true }); }   // all in: only the words are left, to tap and take back
    $("mine-list").innerHTML = into.map((i, j) => `<button type="button" class="slot full" data-j="${j}" aria-label="Take back ${esc(word(i))}">${tag(i)} <b aria-hidden="true">×</b></button>`).join("") + rep(Math.max(0, n - into.length), (i) => `<span class="slot${i ? "" : " next"}">${into.length + i + 1}</span>`);
    $("mine-list").querySelectorAll("[data-j]").forEach((b) => b.addEventListener("click", () => { into.splice(+b.dataset.j, 1); show(); }));
    chips?.(put);
  };
  const no = (i) => (into.length >= n ? "won't fit" : into.includes(i) ? "is already in" : null), put = (i) => {
    if (no(i)) { oops(`${word(i)} ${no(i)}`); return; }
    thrownAt[i] = stage;
    into.push(i); show();
    if (into.length >= n) waiting?.();
  };
  box(label, button, no, put, worth, into);
  show();
}
// What a word is worth to its thrower, and the kings who can't be hiding it.
const dmg = (i) => ({ tag: `+${pt(R.damage(m, me, list, i) * R.worth(m))}`, cant: m.kings.filter((k) => R.problem(m, k, list, i) || ruled(k, i)) });
const clueText = (c) => (c.kind === "start" ? `My answer starts with ${c.x.toUpperCase()}` : `My answer has ${c.x} letters`);
const clueShort = (c) => (c.kind === "start" ? `Starts with ${c.x.toUpperCase()}` : `Has ${c.x} letters`);
// What everyone knows of a hidden answer: a box for each letter, filled in as the hints come.
let stage = 0, thrownAt = {};   // hints out so far this round, and how many were out when each of the person's words was thrown
const boxes = (shape) => `<span class="shape" style="--n:${Math.max(...shape.split(" ").map((w) => w.length))}" role="img" aria-label="${esc([...shape].map((c) => (c === "_" ? "blank" : c === " " ? "space" : c)).join(", "))}">${shape.split(" ").map((w) => `<span>${[...w].map((c) => `<i class="${c === "_" ? "" : "got"}">${c === "_" ? "" : esc(c.toUpperCase())}</i>`).join("")}</span>`).join("")}</span>`;
const ruled = (k, i) => { const x = R.seen(k, list); return !!x && !R.matches(x, word(i)); }, rules = (i) => m.kings.every((k) => ruled(k, i));   // the hints rule this word out
// Each king with the hints about them, and what guessing them adds: it drops one step with every hint, so all the steps show.
// Only this part changes when a hint comes, so typing isn't lost.
function clueBoard() {
  if (!$("hints")) return;
  $("hints").innerHTML = m.kings.map((k) => { const x = R.seen(k, list), n = R.hints(m, k); return `<div>${m.kings.length > 1 ? av(k.p, 36, true) : ""}${x ? boxes(x) : wd("?")}<span class="ladder" role="img" aria-label="Guess it for ${pt(R.N.crit[k.hinted] * R.worth(m))} more">${rep(n + 1, (i) => num("+" + pt(R.N.crit[i] * R.worth(m)), i < k.hinted ? "past" : i === k.hinted ? "now" : ""))}</span></div>`; }).join("");
}
// The words thought of while the king was hiding, to throw with one tap. The hints cross out what can't be it.
function jotted(ideas, draft, lock) {
  if (!$("ideas")) return;
  $("ideas").innerHTML = ideas.map((i) => `<button type="button" class="chip${rules(i) ? " out" : ""}" data-idea="${i}"${draft.is.includes(i) ? " disabled" : ""}>${esc(word(i))}</button>`).join("");
  $("ideas").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => lock(+b.dataset.idea)));
}
function askThrows(draft, ideas = []) {
  const two = m.kings.length > 1;
  sign(question('<div id="hints"></div>'), flags({ maybe: true }));
  askWords(draft.is, m.throws, two ? "Their answer?" : `${name(m.kings[0].p)}'s answer?`, "Throw", dmg, (lock) => jotted(ideas, draft, lock));
  clueBoard();
}
function askCall(draft, ideas) {   // tall tale: call each clue, and throw
  askThrows(draft, ideas);
  $("hints").outerHTML = `<div class="pics">${wd("?")}${num("+" + pt(R.N.crit[0] * R.worth(m)), "good")}</div><div class="calls">${m.kings.map((k, j) => `<div class="call" data-k="${j}" role="group" aria-label="${esc(name(k.p))}'s clue"><q>${av(k.p, 34)}${esc(clueShort(k.clue))}</q><button type="button" class="quiet" data-c="1">True</button><button type="button" class="quiet" data-c="0">Lie</button></div>`).join("")}</div>`;
  $("board").querySelectorAll("[data-c]").forEach((b) => b.addEventListener("click", () => { draft.calls[b.parentNode.dataset.k] = b.dataset.c === "1"; b.parentNode.querySelectorAll("[data-c]").forEach((x) => x.setAttribute("aria-pressed", x === b)); }));
}
// While the king hides: the crowd writes down as many ideas as it can, to throw once the answer is in.
const IDEAS = 8;
function askIdeas(ideas) {
  sign(question(), flags());
  hand(gear() + '<div class="words-in"><div id="ideas"></div></div>');
  const show = () => {
    $("ideas").innerHTML = ideas.map((i) => `<button type="button" class="chip" data-idea="${i}" aria-label="Remove ${esc(word(i))}">${esc(word(i))} <b aria-hidden="true">×</b></button>`).join("");
    $("ideas").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { ideas.splice(ideas.indexOf(+b.dataset.idea), 1); show(); }));
  };
  box("What could it be?", "Add", (i) => (ideas.includes(i) ? "is already there" : ideas.length >= IDEAS ? "won't fit" : null), (i) => { ideas.push(i); show(); }, dmg);
}
// The king's turn: hide, and in a tall tale the clue. The trap comes while the crowd throws.
function askHide(k, move, then) {
  const tips = k.perk === "whisper" ? (move.tips ??= R.whisper(m, k, list)) : [], lock = (i) => { move.answer = i; then(); };
  sign(question(), flags({ k }));
  hand(tips.length ? `<div class="opts">${ic("whisper")}${tips.map((i) => `<button type="button" class="chip" data-tip="${i}">${esc(word(i))}</button>`).join("")}</div>` : "");
  $("hand").querySelectorAll("[data-tip]").forEach((b) => b.addEventListener("click", () => lock(+b.dataset.tip)));
  box("Your secret answer", "Hide it", (i) => R.problem(m, k, list, i), lock, (i) => {
    const no = R.problem(m, k, list, i), pay = m.bounties.reduce((n, b) => n + (R.fits(b, list, i) ? b.pay + (k.perk === "double" ? b.once : 0) : 0), 0) * R.worth(m);
    return { tag: pay && !no ? `+${pt(pay)}` : "", no: no ? `${word(i)} ${no}` : "" };
  });
}
const hiding = (move) => boxes(R.norm(word(move.answer)));
// While the crowd throws: the king puts letters in line to give away, one a hint, and traps one of the two bounties with a tap.
function askTrap(k, move) {
  const icon = ["steel", "leech"].includes(k.perk) ? k.perk : "trap", need = Math.min(Math.max(0, R.hints(m, k) - 1), Math.max(0, R.hidden(k, list).length - 1));
  move.queue = []; move.need = need;
  sign(question(`<div id="mine-word"></div><p class="do">${need ? `${ic("hint")}Give away ${need > 1 ? `${need} letters` : "a letter"}` : R.hints(m, k) ? `${ic("hint")}They see the length` : `${ic("nohint")}No hints`}</p>`), flags({ k, attr: (i) => `data-t="${i}"`, more: (b) => (R.fits(b, list, move.answer) ? av(me, 34, true) + aloud("Your answer fits") : "") }));
  hand(`<p class="do" id="totrap">${ic(icon)}Tap a bounty to trap it</p>${k.dared ? "" : `<button type="button" class="quiet dare" id="dare" aria-pressed="false">${ic("dare")}<span>Double or nothing</span>${pics("Double pay if nobody guesses you, nothing if somebody does", num("Safe ×2", "good"), num("Guessed 0", "bad"))}</button>`}`);
  giveaway(k, move);
  $("dare")?.addEventListener("click", () => { move.dare = !move.dare; $("dare").setAttribute("aria-pressed", move.dare); });
  $("flags").querySelectorAll("[data-t]").forEach((b) => b.addEventListener("click", () => {
    move.trap = +b.dataset.t;
    $("flags").querySelectorAll(".jaws").forEach((x) => x.remove());
    $("flags").querySelectorAll("[data-t]").forEach((x) => { x.setAttribute("aria-pressed", x === b); x.classList.toggle("shut", x === b); });
    shut(b, icon);
    $("totrap").innerHTML = `${ic(icon)}Each word it catches ${num(`+${pt(R.N.trap[0] * R.worth(m))}`, "good")}`;
    waiting?.();
  }));
}
// A trap closes on a bounty.
function shut(flag, icon = "trap") {
  flag.insertAdjacentHTML("beforeend", `<span class="jaws">${ic(icon, "Trapped")}</span>`);
  if (!STILL) flag.lastChild.animate([{ transform: "translate(-50%,-50%) scale(2.4) rotate(-30deg)", opacity: 0 }, { transform: "translate(-50%,-50%) scale(.85)", offset: 0.6 }, { transform: "translate(-50%,-50%)" }], { duration: 340 });
}
// The king's own answer, a box a letter. Gold ones are out; numbered ones are next in line.
function giveaway(k, move) {
  if (!$("mine-word")) return;
  const text = R.norm(word(k.answer)), open = R.hidden(k, list), left = move.need - k.letters.length;
  move.queue = move.queue.filter((i) => open.includes(i)).slice(0, Math.max(0, left));
  let at = 0;
  $("mine-word").innerHTML = `<div class="shape" style="--n:${Math.max(...text.split(" ").map((w) => w.length))}">${text.split(" ").map((w) => { const out = `<span>${[...w].map((c, j) => { const i = at + j, q = move.queue.indexOf(i); return `<button type="button" class="${k.letters.includes(i) ? "got" : q >= 0 ? "next" : ""}" data-at="${i}"${left > 0 && open.includes(i) ? "" : " disabled"} aria-label="${esc(c)}${q >= 0 ? `, number ${q + 1} in line` : ""}">${esc(c.toUpperCase())}${q >= 0 ? `<small>${q + 1}</small>` : ""}</button>`; }).join("")}</span>`; at += w.length + 1; return out; }).join("")}</div>`;
  $("mine-word").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { const i = +b.dataset.at, q = move.queue.indexOf(i); if (q >= 0) move.queue.splice(q, 1); else { if (move.queue.length >= left) move.queue.pop(); move.queue.push(i); } giveaway(k, move); }));
}
function askClue(k, move) {
  move.clues = R.clues(m, { ...k, answer: move.answer }, list);
  sign(`<h2 class="ask">What do you tell them?</h2>${hiding(move)}`);
  hand(`<div class="cards">${move.clues.map((c, i) => `<button type="button" data-i="${i}">${num(c.real ? "True" : "Lie", c.real ? "good" : "bad")}<span>${esc(clueShort(c))}</span></button>`).join("")}</div>`);
  $("hand").querySelectorAll("[data-i]").forEach((b) => b.addEventListener("click", () => { move.clue = move.clues[+b.dataset.i]; $("hand").querySelectorAll("[data-i]").forEach((x) => x.setAttribute("aria-pressed", x === b)); waiting?.(); }));
}

// --- the reveal ---
let said = [];   // this round's words by player, for the board after it: [{ i, kind, tag }]
const add = (p, why, pts) => { if (pts) tally[p][why] = (tally[p][why] || 0) + pts; };
const bubble = (p, text, cls = "") => { const { x, y, size } = spots[p]; return put("bubble " + cls, esc(text), Math.max(90, Math.min(spots.W - 90, x)), y - size * 0.62); };
const nudge = (p) => { if (!STILL && p !== null) seat(p).animate([{ transform: "translate(-50%,-50%)" }, { transform: "translate(-50%,-50%) scale(1.35)", offset: 0.4 }, { transform: "translate(-50%,-50%) scale(1.15)" }], { duration: 420 }); };
function theatre(on) { if (on) { unready(); hand('<div id="log" aria-live="polite"></div>'); } draw(); moving = on; }
// The words of whoever is throwing now, big, at the bottom. The last word of everyone before them stays over their heads.
function entry(p, who) {
  $("log").innerHTML = `<div class="line now">${p === null ? `<i class="nobody">?</i>` : av(p, 52, R.isKing(m, p))}<div><span class="by">${esc(who)}</span><div class="words"></div></div></div>`;
  const line = $("log").firstChild.querySelector(".words");
  return (text, kind, tag) => line.insertAdjacentHTML("beforeend", `<span class="w ${kind}">${esc(text)}${tag}</span>`);
}
// What became of a word, in marks big enough to read at a glance: its points, the trap, and how many threw it.
const mark = (text, cls = "") => `<b class="${cls}">${text}</b>`;
const kindOf = (w) => (w.kind === "crit" ? "crit" : w.hits.some((h) => h.caught) ? "trap" : w.kind);
const marks = (w, n) => (w.kind === "crit" ? mark("Got it!") : "") + (w.kind === "shield" ? mark("Shielded") : "") + mark(w.pts ? "+" + pt(w.pts) : "0") + (w.hits.some((h) => h.caught) ? mark(ic("trap"), "pic") : "") + (n > 1 ? mark("×" + n) : "") + (w.drawn ? mark("random") : "");
// The word that did the most stays over its thrower's head, with everything the throw paid.
function linger(e) {
  const best = [...e.words].sort((a, b) => b.pts - a.pts)[0];
  if (best) seat(e.p).insertAdjacentHTML("beforeend", `<div class="said ${kindOf(best)}" style="max-width:${spots[e.p].cell}px">${esc(word(best.i))}<b>+${pt(e.pts + e.questPts)}</b></div>`);
}
const answers = (shown) => `<div id="both">${m.kings.map((k) => `<div class="pics">${av(k.p, 48, true)}${boxes(shown ? R.norm(word(k.answer)) : R.seen(k, list) || "???")}</div>`).join("")}</div>`;
async function drum() {   // the wait before the answer, then the trap springs
  sign(`<h2 class="ask reveal">${m.kings.length > 1 ? "The answers" : "The answer"}</h2>${answers(false)}`, flags());
  for (const k of m.kings) if (!STILL) seat(k.p).animate([{ transform: "translate(-50%,-50%)" }, { transform: "translate(-52%,-50%) rotate(-3deg)" }, { transform: "translate(-48%,-50%) rotate(3deg)" }, { transform: "translate(-50%,-50%)" }], { duration: 170, iterations: 8 });
  for (const k of m.kings) if (k.dare) await shout(`${name(k.p)} went double or nothing`, pics("", num("Safe ×2", "good"), num("Guessed 0", "bad")), false, 2600);
  await wait(1500);
  sign(`<h2 class="ask reveal">${m.kings.length > 1 ? "The answers" : "The answer"}</h2>${answers(true)}`, flags());
  await wait(700);
  m.bounties.forEach((b, i) => { const by = m.kings.filter((k) => R.fits(b, list, k.answer)), f = $("flags").children[i]; if (by.length) { f.classList.add("on"); f.insertAdjacentHTML("beforeend", `<span class="fits">${by.map((k) => av(k.p, 34, true)).join("")}</span>`); } });
  await wait(1300);
  for (const [i, f] of [...$("flags").children].entries()) {
    const by = m.kings.filter((k) => k.trap === i);
    if (!by.length) continue;
    f.classList.remove("on"); f.classList.add("shut");
    shut(f, by.length < 2 && ["steel", "leech"].includes(by[0].perk) ? by[0].perk : "trap");
  }
  await wait(2000);
}
async function show(events, typed = {}) {   // typed: how many words each player came up with; the rest were drawn for them
  const masked = m.twist === "masks", late = [];   // masked: who threw what, and what it paid, waits for the guessing
  const count = (i) => events.filter((e) => e.words.some((w) => w.i === i)).length, total = events.reduce((n, e) => n + e.words.length, 0) || 1;
  // One player at a time: their words come up big, fly one by one, and stay up while everyone reads them.
  const step = Math.max(480, Math.min(1000, 22000 / total)), rest = Math.max(600, Math.min(1500, 10000 / events.length));
  for (const e of events) {
    const who = masked ? "mask" : e.p, crit = e.words.some((w) => w.kind === "crit");
    e.words.forEach((w, n) => { w.drawn = n >= (typed[e.p] ?? Infinity); w.tag = marks(w, count(w.i)); said[e.p].push(w); });
    if (!e.words.length) { entry(masked ? null : e.p, masked ? "Somebody" : name(e.p))("Nothing", "none", ""); await wait(rest); continue; }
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
    await wait(rest);
    if (!masked) linger(e);
  }
  await wait(500);
  if (masked) { await whoThrew(events); for (const pay of late) pay(); await wait(900); }
  if (m.twist === "tale") for (const [j, k] of m.kings.entries()) {
    const right = events.filter((e) => e.calls[j]), one = R.N.call * R.worth(m);
    for (const e of right) { pop(e.p, "+" + pt(one)); add(e.p, "called it", one); }
    if (k.foolPts) pop(k.p, "+" + pt(k.foolPts));
    await shout(`${k.p === me ? "Your" : name(k.p) + "'s"} clue was ${k.clue.real ? "true" : "a lie"}`, pics("", right.map((e) => who(e.p, 40)).join(""), num(right.length ? "+" + pt(one) : "Nobody knew")), k.clue.real, 2600);
  }
  for (const k of m.kings) {
    if (k.trapPts + k.copyPts + k.betPts) pop(k.p, "+" + pt(k.trapPts + k.copyPts + k.betPts));
    add(k.p, "trap", k.trapPts); add(k.p, "matched words", k.copyPts); add(k.p, "bet", k.betPts); add(k.p, "fooled them", k.foolPts); add(k.p, "still king", k.kept); add(k.p, "bounty", k.won); add(k.p, "double or nothing", k.darePts);
    said[k.p].push({ i: k.answer, kind: "secret", tag: mark(k.found ? "Guessed!" : "Answer") });
  }
  const lost = m.kings.filter((k) => !k.health), stands = m.kings.filter((k) => k.health);
  for (const k of m.kings) if (k.dare) await shout(k.found ? `${name(k.p)} lost it all` : `${name(k.p)} doubled up`, num(k.found ? `-${pt(k.lostPts)}` : `+${pt(k.darePts)}`), !k.found, 2600);
  if (stands.length) await shout(`${both(stands.map((k) => k.p))} still ${stands.length > 1 || stands[0].p === me ? "stand" : "stands"}`, pics("", ...stands.filter((k) => k.kept + k.won).map((k) => who(k.p, 40, true) + num("+" + pt(k.kept + k.won)) + (k.won ? ic("bounty") : ""))), true, 2400);
  if (lost.length) await shout(`${both(lost.map((k) => k.p))} ${lost.length > 1 || lost[0].p === me ? "go" : "goes"} down`, lost.length < 2 && lost[0].guessers.length ? pics("", ...lost[0].guessers.map((p) => who(p, 40)), wd(word(lost[0].answer))) : "", false, 2400);
}
// Who threw it: one word and a few suspects, everyone guesses at once, then the answer.
let tapped = null;   // set while a tap on a face means something other than "who is this?"
async function whoThrew(events) {
  const shown = R.mask(m, events), guess = {}, king = R.isKing(m, me);
  if (!shown) return;
  await moment({ art: "masks", title: `Who threw "${word(shown.i)}"?`, html: shown.p === me ? pics("You did", av(me, 84)) : num("+" + pt(R.N.accuse[king ? 1 : 0])), ms: 3200 });
  const done = clock(R.N.accuseSecs, lockTimes(m.score.map((_, p) => p), R.N.accuseSecs));
  const pickable = shown.suspects.filter((p) => p !== me);
  for (const p of m.score.keys()) seat(p).classList.toggle("dim", !shown.suspects.includes(p));
  if (shown.p === me) { sign(`<h2 class="ask">They're guessing who threw ${esc(word(shown.i))}</h2>${pics("", num("+" + pt(R.N.suspect)), wd(m.kings.length > 1 ? "If no king taps you" : "If the king misses"))}`); waiting?.(); }
  else {
    const ups = (p) => m.upgrades[p].map((u) => ic(u.id, UPS[u.id](u.x))).join("");
    sign(`<h2 class="ask">Tap who threw "${esc(word(shown.i))}"</h2>`);
    hand(`<div class="suspects">${pickable.map((p) => `<button type="button" class="quiet" data-p="${p}">${av(p, 44)}<span>${esc(name(p))}</span>${ups(p)}</button>`).join("")}</div>`);
    tapped = (p) => { if (!pickable.includes(p)) return; guess[me] = p; $("hand").querySelectorAll("[data-p]").forEach((x) => x.setAttribute("aria-pressed", +x.dataset.p === p)); waiting?.(); };
    $("hand").querySelectorAll("[data-p]").forEach((b) => b.addEventListener("click", () => tapped?.(+b.dataset.p)));
  }
  await done;
  tapped = null; unready();
  document.querySelectorAll(".dim").forEach((e) => e.classList.remove("dim"));
  for (const p of m.score.keys()) if (p !== shown.p && p !== me) guess[p] = B.accuse(m, p, list, shown);
  const { out, safe } = R.accuse(m, shown, guess), knew = m.kings.filter((k) => out.some((e) => e.p === k.p && e.right));
  hand(); sign(`<h2 class="ask">"${esc(word(shown.i))}" was ${esc(name(shown.p, true))}</h2><div class="suspects">${out.filter((e) => e.right).map((e) => `<div class="tile">${av(e.p, 36, R.isKing(m, e.p))}<span>${esc(name(e.p))} knew</span>${num("+" + pt(e.pts))}</div>`).join("") || '<div class="tile"><span>Nobody knew</span></div>'}</div>`);
  nudge(shown.p);
  for (const e of out) if (e.pts) { pop(e.p, "+" + pt(e.pts)); add(e.p, "knew who", e.pts); }
  if (safe) { pop(shown.p, "+" + pt(R.N.suspect)); add(shown.p, "got away", R.N.suspect); }
  await shout(`It was ${name(shown.p, true)}`, pics("", av(shown.p, 48), safe ? num("+" + pt(R.N.suspect)) : knew.map((k) => who(k.p, 40, true)).join("")), safe, 2600);
}
// King strikes back: each king's words fly out one at a time, and find whoever hid them.
async function showStrike(events, thrown) {
  sign(`<h2 class="ask">${R.isKing(m, me) ? "Who did you find?" : "Did they find you?"}</h2>`);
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
      const tag = got.length ? mark(`Caught ${esc(both(got.map((e) => e.p), true))}`) : "";
      put1(word(i), got.length ? "crit" : "none", tag);
      said[k.p].push({ i, kind: got.length ? "crit" : "none", tag });
      await wait(m.kings.length > 1 ? 700 : 1100);
    }
  }
  const safe = events.filter((e) => !e.by.length);
  for (const e of safe) { pop(e.p, "+" + pt(e.pts)); add(e.p, "stayed hidden", e.pts); }
  const caught = events.length - safe.length;
  await shout(caught ? `${caught} of ${events.length} caught` : "Nobody got caught", safe.length ? pics("", ic("nohint"), aloud("Not found:"), ...safe.map((e) => who(e.p, 34))) : "", !caught, 3000);
}

const ranked = () => m.score.map((_, p) => p).sort((a, b) => m.score[b] - m.score[a] || a - b);
const made = (p) => Object.values(tally[p]).reduce((a, b) => a + b, 0);
// What paid besides the words, whose points are on them.
const WHY = { quest: "quest", "called it": "tale", trap: "trap", "matched words": "word-twin", bet: "bet", "fooled them": "tale", "still king": "crown", bounty: "bounty", "double or nothing": "dare", "knew who": "masks", "got away": "masks", "stayed hidden": "nohint", "took the throne": "crown", "giant slayer": "slayer", "last crown": "crown" };
// After every round: what everyone wrote, big, with what it did and who made what. It stays until everyone is ready.
async function board(button = "Ready") {
  sign(`<h2 class="ask">${num(`Round ${m.round}`)}<span>${esc(C.ask[m.topic])}</span></h2><ol class="board">${ranked().map((p) => {
    const why = Object.entries(tally[p]).filter(([w]) => w !== "damage" && w !== "guessed the king").map(([w, n]) => `<span>${ic(WHY[w] || "strike")}${esc(w[0].toUpperCase() + w.slice(1))} <b>+${pt(n)}</b></span>`).join(""), k = m.kings.some((x) => x.p === p);
    return `<li class="${p === me ? "me" : ""}">${av(p, 56, k)}<div class="by">${esc(name(p))}</div><div class="sum">${pt(m.score[p])}${made(p) ? `<em>+${pt(made(p))}</em>` : ""}</div><div class="words">${said[p].length ? said[p].map((w) => `<span class="w ${w.kind === "secret" ? "crit" : w.hits ? kindOf(w) : w.kind}">${esc(word(w.i))}${w.tag}</span>`).join("") : '<span class="w none">Nothing</span>'}</div>${why ? `<div class="why">${why}</div>` : ""}</li>`;
  }).join("")}</ol>`, "", "tall");
  hand(`<button id="next">${esc(button)}</button>`);
  const done = clock(R.N.boardSecs, lockTimes(m.score.map((_, p) => p), R.N.boardSecs), true);
  $("next").addEventListener("click", () => { $("next").textContent = "Waiting for the others"; $("next").disabled = true; waiting?.(); });
  await done;
  unready(); raise();
}
// The break's picks, on one clock: the crowd's curse or upgrades, and the king's secret perk. Then the curse is shown to everyone.
async function rest() {
  const mine = m.kings.find((k) => k.p === me), deck = R.curses(m), perks = m.kings.map((k) => R.perks(m, k)), gifts = mine ? perks[mine.seat] : [];
  const ups = m.score.map((_, p) => (R.isKing(m, p) || deck.length ? [] : R.upgrades(m, p)));
  const picks = deck.length ? Object.fromEntries(R.crowd(m).map((p) => [p, B.vote(m, deck)])) : {}, cursed = m.kings.filter((k) => k.reign);
  const card = (id, art, title, off) => `<button type="button" class="card" id="${id}"${off ? " disabled" : ""}>${art}<span>${esc(title)}</span><span class="votes"></span></button>`;
  const deal = deck.length ? `<div class="cards">${deck.map((c, i) => card("card" + i, ic(c.id), CURSES[c.id](c), mine)).join("")}</div>` : "", on = both(cursed.map((k) => k.p), true);
  const gift = gifts.length ? `<div class="opts" id="arg"></div><div class="cards">${gifts.map((id) => card("perk-" + id, ic(id), PERKS[id]())).join("")}</div>` : "";
  const gear = ups[me].length ? `<div class="cards">${ups[me].map((u, i) => card("up" + i, `${ic(u.id)}${num("+" + pt(R.UPGRADES[u.id].more))}`, UPS[u.id](u.x))).join("")}</div>` : "";
  const busy = deal || gift || gear;
  if (!busy) await moment({ art: "upgrade", title: "The crowd is picking upgrades", ms: 2600 });
  else {   // a king sees the crowd's vote on the sign, over their own cards
    sign(gift ? `<h2 class="ask">Pick a power</h2>${deal ? `<h2>The crowd picks your curse</h2>${deal}` : ""}` : mine ? `<h2 class="ask">The crowd picks your curse</h2>${deal}` : `<h2 class="ask">${deal ? `Curse ${on}` : "Pick an upgrade"}</h2>`);
    hand(`${gift || gear || (mine ? "" : deal)}<button id="next">Ready</button>`);
    const cast = (p, i) => { document.querySelector(`.votes [data-v="${p}"]`)?.remove(); $("card" + i)?.querySelector(".votes").insertAdjacentHTML("beforeend", `<span data-v="${p}">${av(p, 24)}</span>`); };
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
      choose(id, opts[0]?.[0]);
      $("arg").innerHTML = (id === "bet" ? `<p class="do">${esc(betText())}</p>` : "") + opts.map(([v, text], i) => `<button type="button" class="quiet" aria-pressed="${!i}" aria-label="${esc(text)}">${id === "shield" ? av(v, 40) : esc(text)}</button>`).join("");
      $("arg").querySelectorAll("button").forEach((b, i) => b.addEventListener("click", () => { choose(id, opts[i][0]); $("arg").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); }));
    });
    $("next").addEventListener("click", () => { $("next").textContent = "Waiting for the others"; $("next").disabled = true; waiting?.(); });
    await done;
    unready();
    ups.forEach((u, p) => { if (u.length) R.upgrade(m, p, u[p === me ? up : B.vote(m, u)]); });
    m.kings.forEach((k, j) => { const pick = k.p === me ? chosen : perks[j].length ? B.perk(m, k, perks[j]) : null; if (pick) R.perk(m, k, ...pick); });
    raise();
  }
  if (!busy) {
    ups.forEach((u, p) => { if (u.length) R.upgrade(m, p, u[B.vote(m, u)]); });
    m.kings.forEach((k, j) => { if (k.p !== me && perks[j].length) R.perk(m, k, ...B.perk(m, k, perks[j])); });
  }
  if (deck.length) {
    const won = R.vote(m, deck, Object.values(picks), C.strict), voters = Object.entries(picks).filter(([, i]) => deck[i] === won).map(([p]) => +p);
    draw(); raise();
    await splash(won.id, CURSES[won.id](won), () => $("cast").querySelector(`.badge img[src$="/${won.id}.svg"]`));
    await moment({ art: won.id, title: CURSES[won.id](won), html: pics(`On ${on}, picked by ${both(voters)}`, ...voters.map((p) => av(p, 38)), GO, ...cursed.map((k) => av(k.p, 64, true))), ms: 3000 });
    raise();
  }
}

const TWISTS = {
  strike: { name: "The king strikes back", crowd: () => [[ic("nohint"), "Now you hide an answer"], [ic("strike"), `${m.kings.length > 1 ? "Kings throw" : "The king throws"} ${R.hunts(m)} words`], [num("+" + pt(R.N.safe)), "If they don't find you"]], king: () => [[ic("word-solo"), "Everyone else hides an answer"], [ic("strike"), `You throw ${R.hunts(m)} words`], [num("+" + pt(R.N.caught)), "Each player you find"]] },
  tale: { name: "Tall tale", crowd: () => [[ic("tale"), "The king gives a clue"], [ic("whisper"), "It might be a lie"], [num("+" + pt(R.N.call)), "Call it right"]], king: () => [[ic("crown"), "Hide your answer"], [ic("tale"), "Give a clue, true or a lie"], [num("+" + pt(R.N.call)), "Each player you fool"]] },
  gold: { name: "Gold rush", crowd: () => [[num("×" + R.N.rush), "Bounties pay triple"], [ic("crown"), "The king has to fit one"]], king: () => [[num("×" + R.N.rush), "Bounties pay triple"], [ic("crown"), "You have to fit one"]] },
  masks: { name: "Who threw it?", crowd: () => [[ic("masks"), "Throws are secret"], [wd("?"), "One word gets held up"], [num("+" + pt(R.N.accuse[0])), "Tap who threw it"]], king: () => [[ic("masks"), "Throws are secret"], [wd("?"), "One word gets held up"], [num("+" + pt(R.N.accuse[1])), "Tap who threw it"]] },
  auction: { name: "Bounty auction", crowd: () => [[ic("bounty"), "Vote for a bounty"], [num("×2"), "The winner pays double"], [ic("crown"), `Then the ${m.kings.length > 1 ? "kings hide" : "king hides"}`]], king: () => [[ic("bounty"), "Vote for a bounty"], [num("×2"), "The winner pays double"], [ic("crown"), "Then you hide"]] },
  last: { name: "Last stand", crowd: () => [[num("×2"), "All damage and points"], [num("+" + pt(R.N.finale)), "End with the crown"]], king: () => [[num("×2"), "All damage and points"], [num("+" + pt(R.N.finale)), "End with the crown"]] }
};
// Everything that is different this round, each thing on its own, on the sign before the question.
let bans = {};   // the letters each king was shown to be without
let before = { throws: 1 };   // last round: words thrown, and the longest king with their rounds
async function news(mineK) {
  const strike = m.twist === "strike", long = [...m.kings].sort((a, b) => b.reign - a.reign)[0];
  if (mineK && !strike && !seen.has("king")) await moment({ art: "crown", title: "You're the king", steps: [[ic("nohint"), "Hide a hard answer"], [ic("trap"), "Trap a bounty"], [num("+" + pt(R.N.stay[0])), "Survive the round"]], gate: true });
  if (mineK && !strike) seen.add("king");
  if (m.twist) {
    await splash(m.twist, TWISTS[m.twist].name, () => { corner(m.twist); return $("corner").firstChild; });
    await moment({ art: m.twist, title: TWISTS[m.twist].name, steps: TWISTS[m.twist][mineK ? "king" : "crowd"](), gate: true });
  }
  if (m.twist === "auction") await bidding();
  if (!strike && !m.strict) for (const k of m.kings) {   // a letter ban that has gained a letter since it was last on screen
    if (k.banned.length > (bans[k.p] ?? Infinity)) await moment({ art: "letter", title: `No ${caps(k.banned)}`, html: pics("", who(k.p, 84, true), num("+1")), ms: 3400 });
    bans[k.p] = k.banned.length || undefined;
  }
  if (!mineK && m.kings.some((k) => k.perk === "clock") && !strike) await moment({ art: "clock", title: "Half the time!", html: who(m.kings.find((k) => k.perk === "clock").p, 84, true), ms: 2800 });
  if (!mineK && !strike && m.under[me] && !seen.has("under")) { seen.add("under"); await moment({ art: "underdog", title: `You're behind, so +${pt(m.under[me] * R.worth(m))} a word`, ms: 3600 }); }
  if (!mineK && !strike && m.low.includes(me) && !seen.has("slayer")) { seen.add("slayer"); await moment({ art: "slayer", title: "Guess the king as they fall", html: pics("", av(me, 84), GO, av(me, 84, true), num("+" + pt(R.N.slayer * R.worth(m)))), ms: 4200 }); }
  if (m.strict) await moment({ art: "strict", title: `Only ${C.lists[m.topic].length} answers`, html: `<div class="deal"><i style="--i:0">1 word each</i></div>`, ms: 3200 });
  else if (!strike && m.throws !== before.throws) {
    const n = m.throws, ammo = m.kings.some((k) => R.has(k, "ammo"));   // why: a king with a crown for each round survived, and the curse
    await moment({ title: `${mineK ? "Everyone throws" : "You throw"} ${n} word${n > 1 ? "s" : ""} now`, html: pics(`${name(long.p)}: ${long.reign} survived${ammo ? ", extra ammo" : ""}`, av(long.p, 72, true), rep(long.reign, () => ic("crown")), ammo ? ic("ammo") : "") + `<div class="deal">${rep(n, (i) => `<i style="--i:${i}">${i + 1}</i>`)}</div>`, ms: 4200 });
  }
  if (!strike && !m.strict) before = { throws: m.throws, p: long.p, reign: long.reign };
  if (!mineK && m.quests[me] && !seen.has("quest")) { seen.add("quest"); await moment({ art: "quest", title: "Your secret quest", html: pics("", wd(QUESTS[m.quests[me]]), num("+" + pt(R.N.quest * R.worth(m)), "good")), gate: true }); }
}
// Bounty auction: everyone votes at once, the kings too, and the bounty with the most votes pays double.
async function bidding() {
  const votes = m.score.map((_, p) => (p === me ? null : B.bid(m))), times = lockTimes(votes.map((_, p) => p), R.N.bidSecs), done = clock(R.N.bidSecs, times);
  const cast = (p) => { document.querySelector(`.votes [data-v="${p}"]`)?.remove(); $("bid" + votes[p])?.querySelector(".votes").insertAdjacentHTML("beforeend", `<span data-v="${p}">${av(p, 28, R.isKing(m, p))}</span>`); };
  sign(question('<p class="do">Tap the one that pays double</p>'), flags({ attr: (i) => `id="bid${i}"`, more: () => '<span class="votes"></span>' }));
  hand();
  m.bounties.forEach((_, i) => $("bid" + i).addEventListener("click", () => { votes[me] = i; cast(me); m.bounties.forEach((_, j) => $("bid" + j).setAttribute("aria-pressed", j === i)); waiting?.(); }));
  for (const p in times) wait(Math.min(times[p], 900 + 350 * p)).then(() => cast(+p));
  await done;
  unready();
  for (const p of votes.keys()) if (votes[p] !== null) cast(p);
  await wait(900);
  const won = R.auction(m, votes);
  await moment({ art: "auction", title: askText(m.bounties[won]), html: pics("", num("×2"), GO, num(pays(m.bounties[won]))), ms: 3000 });
}
async function round() {
  save();
  tally = m.score.map(() => ({})); said = m.score.map(() => []);
  const start = m.score.slice();
  R.startRound(m, C.lists);
  list = C.lists[m.topic];
  const words = kinds.map((s) => B.know(m, list, s)), everyone = m.score.map((_, p) => p), crowd = R.crowd(m), mineK = m.kings.find((k) => k.p === me);
  raise();
  draw();
  await wait(700);
  await news(mineK);
  if (m.twist === "strike") {
    const n = R.hunts(m), mine = [], done = clock(R.N.writeSecs, lockTimes(everyone, R.N.writeSecs));
    sign(question());
    if (mineK) askWords(mine, n, "Someone's hiding this", "Throw");
    else askWords(mine, 1, "Your secret answer", "Hide it");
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
    const takes = e.heir === me ? "take" : "takes";
    if (e.slayer) await shout("Giant slayer!", pics("", av(e.heir, 48, true), num("+" + pt(e.pts + e.slayer))), true, 3000);
    else await shout(`${name(e.heir)} ${takes} the throne`, e.guessed ? pics("", wd(word(old[e.seat].answer)), num("+" + pt(e.pts))) : num("Last place"), e.guessed, 2800);
  }
  m.kings = now;
  if (R.matchOver(m)) {
    for (const k of m.kings) add(k.p, "last crown", R.N.finale);
    draw();
    await shout(`${both(m.kings.map((k) => k.p))} ${m.kings.length > 1 || m.kings[0].p === me ? "keep" : "keeps"} the crown`, num("+" + pt(R.N.finale)), true, 2600);
  }
  tally.forEach((t, p) => { const sum = Object.values(t).reduce((a, b) => a + b, 0); if (sum !== m.score[p] - start[p]) console.error("tally", p, t, m.score[p] - start[p]); });
  draw();
}
const unready = () => document.querySelectorAll(".ready").forEach((e) => e.classList.remove("ready"));
// Every round but a strike. The kings hide while the crowd writes ideas down. Then the crowd throws as the hints come, while
// the kings set their traps, and it all lands.
async function hunt(words, everyone, crowd, mineK) {
  const tale = m.twist === "tale", move = {}, draft = { is: [], calls: [] }, ideas = [];
  stage = 0; thrownAt = {}; typing = true; draw();
  for (const k of m.kings) if (k.p !== me) { R.hide(m, k, list, B.hide(m, k, list, words[k.p], kinds[k.p])); if (tale) k.clue = B.clue(m, R.clues(m, k, list)); }
  const secs = Math.max(...m.kings.map((k) => R.hideSecs(m, k))), ready = Object.fromEntries(m.kings.filter((k) => k.p !== me).map((k) => [k.p, (0.4 + 0.3 * Math.random()) * R.hideSecs(m, k) * 1000 * pace]));
  const first = clock(mineK ? R.hideSecs(m, mineK) : secs, ready, true, !mineK);
  if (mineK) askHide(mineK, move, () => { if (tale) askClue(mineK, move); else { sign(question(hiding(move)), flags({ k: mineK })); hand(); waiting?.(); } });
  else askIdeas(ideas);
  await first;
  typing = false; unready(); draw();
  if (mineK) {
    $("hand").inert = true;   // the word is in, or was drawn for them: the box stays shut until the traps
    R.hide(m, mineK, list, move.answer ?? null);
    move.answer = mineK.answer;
    if (tale) mineK.clue = move.clue || B.clue(m, R.clues(m, mineK, list));
  }
  if (tale) for (const k of m.kings) { const b = bubble(k.p, clueText(k.clue), "royal"); await wait(m.kings.length > 1 ? 2600 : 3200); b.remove(); }
  else await shout(mineK ? "They throw now" : "Throw now", pics("", ic(R.stages(m) ? "hint" : "nohint"), num(R.stages(m) ? "Hints coming" : "No hints")), true, 1500);
  const plans = Object.fromEntries(crowd.filter((p) => p !== me).map((p) => [p, B.plan(m, m.throws, kinds[p])]));
  const half = $("word")?.value;   // a word still being typed isn't lost
  $("hand").inert = false;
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
  const k = m.kings.find((x) => x.p === p), rows = [], row = (big, text, off = false) => rows.push(`<li${off ? ' class="off"' : ""}><b>${big}</b><span>${esc(text)}</span></li>`);
  if (k) {
    if (k.reign) row(ic("crown"), `${k.reign} round${k.reign > 1 ? "s" : ""} survived`);
    for (const c of k.curses) row(ic(c.id), c.id === "letter" ? `No ${caps(k.banned.length ? k.banned : c.letters)}` : CURSES[c.id](c));
    if (p === me && k.perk) row(ic(k.perk), perkText(k));
  }
  if (p === me && !k && m.quests?.[me]) row(ic("quest") + "+" + pt(R.N.quest * R.worth(m)), QUESTS[m.quests[me]]);
  if (m.low?.includes(p) && !k) row(ic("slayer") + "+" + pt(R.N.slayer * R.worth(m)), "Guess the king as they fall");
  if (m.under[p]) row(ic("underdog") + "+" + pt(m.under[p] * R.worth(m)), "Every word");
  for (const u of m.upgrades[p]) row(ic(u.id) + "+" + pt(R.UPGRADES[u.id].more * R.worth(m)), `${UPS[u.id](u.x)}${k ? ", off as king" : ""}`, !!k);   // an upgrade rests while its player is king
  if (!rows.length) row(ic("upgrade"), "No upgrades yet");
  $("about")?.remove();
  $("game").insertAdjacentHTML("beforeend", `<div id="about"><div role="dialog" aria-label="About ${esc(name(p, true))}"><header>${av(p, 56, !!k)}<h2>${esc(name(p))}</h2>${moving ? "" : `<b class="num">${pt(m.score[p])}</b>`}</header>${k && !moving ? plate(k) : ""}<ul>${rows.join("")}</ul><button id="close">Close</button></div></div>`);
  $("about").addEventListener("click", (e) => { if (e.target.id === "about" || e.target.id === "close") $("about").remove(); });
  $("close").focus();
}
$("game").addEventListener("click", (e) => {
  const b = e.target.closest("[data-seat]");
  if (!b) return;
  if (tapped) tapped(+b.dataset.seat); else about(+b.dataset.seat);
});
$("mine").addEventListener("click", () => { if (m?.kings.length) about(me); });
addEventListener("keydown", (e) => { if (e.key === "Escape") { if ($("help")) $("shut").click(); else $("about")?.remove(); } });

// Spin for the crown: everyone picks a number around the wheel, then the crown goes round and stops at one.
async function opener() {
  const n = R.N.wheel, two = R.thrones(m.score.length) > 1, at = (v, r) => { const a = v / n * 2 * Math.PI; return `left:${50 + r * Math.sin(a)}%;top:${50 - r * Math.cos(a)}%`; };
  moving = true;   // there are no thrones to draw yet
  $("round").innerHTML = $("mine").innerHTML = "";
  draw();
  $("cast").innerHTML = `<div id="wheel"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="80" fill="#93306a" ${L}/><circle cx="100" cy="100" r="50" fill="#ffc22e" ${L}/>${rep(n, (i) => `<path d="M100 ${i % 5 ? 26 : 23}v${i % 5 ? 4 : 10}" transform="rotate(${i / n * 360} 100 100)" stroke="#fff1d6" stroke-width="${i % 5 ? 1.2 : 2.4}"/>`)}</svg>${[n, n / 4, n / 2, n * 3 / 4].map((v) => `<b class="num" style="${at(v, 30)}">${v}</b>`).join("")}<b id="middle">?</b><i class="arrow" id="arrow"></i></div>`;
  sign(`<h2 class="ask">Pick a number, ${two ? "the closest two get crowns" : "closest gets the crown"}</h2>`);
  hand(`<div class="pickn"><input type="range" id="pickn" min="1" max="${n}" aria-label="Your number"><button id="lock">Lock in</button></div>`);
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
  hand();
  $("middle").textContent = "";
  picks.forEach((v, p) => { if (p !== me) mark(p, v); });
  await wait(1100);
  $("arrow").classList.add("on");
  if (!STILL) $("arrow").animate([{ transform: "rotate(0)" }, { transform: `rotate(${3 * 360 + won.at / n * 360}deg)` }], { duration: 4200, fill: "forwards", easing: "cubic-bezier(.12,.6,.1,1)" });
  else $("arrow").style.transform = `rotate(${won.at / n * 360}deg)`;
  await wait(4500);
  $("middle").textContent = won.at;
  const best = m.kings.map((k) => k.p);
  for (const p of best) $("mark" + p).classList.add("won");
  await wait(900);
  await shout(`${both(best)} ${best.length > 1 || best[0] === me ? "take" : "takes"} the ${best.length > 1 ? "crowns" : "crown"}`, pics("", ...best.map((p) => who(p, 48, true) + num(picks[p]))), true, 2800);
  moving = false;
}
async function match() {
  live++; moving = false; tapped = null; before = { throws: 1 }; bans = {}; seen.clear(); typing = false;
  $("splash")?.remove(); $("about")?.remove();
  $("lobby").hidden = true; $("game").hidden = false; $("stage").innerHTML = ""; $("hand").inert = false; fuse(); raise();
  if (!m.kings.length) { save(); await opener(); }
  while (!R.matchOver(m)) await round();
  const top = Math.max(...m.score), winners = m.score.flatMap((s, p) => (s === top ? [name(p)] : []));
  draw();
  sign(`<h2 class="ask">${esc(winners.join(" and "))} ${winners.length > 1 || winners[0] === "You" ? "win" : "wins"} with ${pt(top)}</h2><ol class="tally">${ranked().map((p) => `<li class="${p === me ? "me" : ""}">${av(p, 40, R.isKing(m, p))}<span>${esc(name(p))}</span><span class="sum">${pt(m.score[p])}</span></li>`).join("")}</ol>`, "", "tall");
  hand('<button id="again">Back to the lobby</button>');
  $("again").addEventListener("click", lobby);
}

// --- how to play: a slideshow, before the first match and behind the ? on every screen. The clock keeps running behind it. ---
const plus = (n) => num("+" + pt(n)), king = (size = 92) => mug(3, size, true), rows = (...r) => r.map((x) => `<div class="pics">${x.join("")}</div>`).join("");
const SLIDES = [   // one line each, and a picture of it
  ["The king hides an answer", () => rows([wd("Name a pizza topping")], [king(), GO, wd("?")])],
  ["Everyone else throws words to hurt the king", () => rows([mug(0, 64), wd("bacon"), num("-50", "bad")], [mug(5, 64), wd("olives"), num("-50", "bad")]) + '<div class="hp"><i style="width:55%"></i></div>'],
  ["Guess the king's answer for way more", () => rows([king(72), boxes("p____")], [mug(0, 72), wd("pesto"), num("+" + pt(R.N.crit[2] + 1), "good")])],
  ["Kings earn more each round, but give more hints", () => rows(...["?", "_____", "p____"].map((x, i) => [ic("crown"), num(i + 1), num("+" + pt(R.N.stay[i]), "good"), i ? boxes(x) : wd(x)]))],
  ["Bounties pay extra, but a trapped one pays the king too", () => rows([num("+" + pt(R.N.small[0])), wd("Starts with P")], [num("+" + pt(R.N.big[0])), wd("Two words"), ic("trap")], [GO, king(64), num("+" + pt(R.N.trap[0]), "good")])],
  ["No health left? Whoever guessed the king takes over", () => '<div class="hp"><i style="width:0"></i></div>' + rows([king(), GO, mug(0, 92, true)])],
  ["Nobody guessed? Last place takes over", () => rows([mug(12, 64), num("900")], [mug(7, 64), num("650")], [mug(0, 64, true), num("200"), GO, ic("crown")])],
  ["After each round, power up or curse the king", () => rows([ic("upgrade"), plus(1), wd("Common")], [ic("letter"), wd("No A, I, R"), king(56)])],
  ["The last round counts double, most points wins", () => rows([num("×2"), ic("last")], [mug(0, 92, true), plus(R.N.finale)])]
];
function slides(then = null) {
  if ($("help")) return;
  let at = 0;
  const shut = () => { $("help").remove(); removeEventListener("keydown", keys); then?.(); }, go = (n) => { if (n >= SLIDES.length) shut(); else if (n >= 0) { at = n; show(); } };
  const keys = (e) => { if (e.key === "ArrowRight" && at < SLIDES.length - 1) go(at + 1); if (e.key === "ArrowLeft") go(at - 1); };
  document.body.insertAdjacentHTML("beforeend", `<div id="help"><div role="dialog" aria-modal="true" aria-label="How to play"><button type="button" class="quiet" id="shut">${then ? "Skip" : "Close"}</button><div id="slide" aria-live="polite"></div><div class="dots" aria-hidden="true">${rep(SLIDES.length, () => "<i></i>")}</div><div class="turn"><button type="button" class="quiet" id="back">Back</button><button type="button" id="on"></button></div></div></div>`);
  const show = () => {
    const [title, scene] = SLIDES[at];
    $("slide").innerHTML = `<div class="scene">${scene()}</div><h2>${title}</h2>`;
    document.querySelectorAll(".dots i").forEach((d, i) => d.classList.toggle("now", i === at));
    $("back").disabled = !at; $("on").textContent = at < SLIDES.length - 1 ? "Next" : then ? "Start" : "Done";
  };
  $("shut").addEventListener("click", shut); $("back").addEventListener("click", () => go(at - 1)); $("on").addEventListener("click", () => go(at + 1));
  $("help").addEventListener("click", (e) => { if (e.target.id === "help" && !then) shut(); });
  addEventListener("keydown", keys);
  show(); $("on").focus();
}
document.querySelectorAll(".ask-help").forEach((b) => b.addEventListener("click", () => slides()));

// --- the lobby ---
let mascot = 0;
function lobby() {
  live++; m = null; save();
  for (const id of ["splash", "about"]) $(id)?.remove();
  $("game").hidden = true; $("lobby").hidden = false;
  $("seed").value = 1 + Math.floor(Math.random() * 999999);
}
function choose(i) {
  mascot = i;
  document.querySelectorAll("#pick button").forEach((b, j) => b.setAttribute("aria-pressed", j === i));
  $("face").style.cssText = `--c:${i % 5};--r:${Math.floor(i / 5)}`;
}
document.querySelector(".poster").insertAdjacentHTML("afterbegin", '<img src="art/arena.svg" alt="">');
$("pick").innerHTML = NAMES.map((n, i) => `<button type="button"><i class="av" style="--c:${i % 5};--r:${Math.floor(i / 5)}"></i>${n}</button>`).join("");
document.querySelectorAll("#pick button").forEach((b, i) => b.addEventListener("click", () => choose(i)));
$("players").innerHTML = Array.from({ length: R.N.players[1] - R.N.players[0] + 1 }, (_, i) => { const n = i + R.N.players[0]; return `<option value="${n}"${n === 8 ? " selected" : ""}>${n}${R.thrones(n) > 1 ? ", 2 kings" : ""}`; }).join("");
$("quit").addEventListener("click", () => { lobby(); });
// The match the lobby asks for, after the slides or without them.
function begin() {
  const players = +$("players").value, seed = parseInt($("seed").value, 10) || 1, as = $("as").value;
  $("learn").checked = false;   // once is enough
  me = 0; pace = +$("pace").value;
  m = R.newMatch({ players, seed, rounds: +$("rounds").value, topics: Object.keys(C.lists).filter((t) => !C.strict.includes(t)), kings: as === "spin" ? [] : [0, 1, 2].slice(as === "king" ? 0 : 1).slice(0, R.thrones(players)) });
  const draw = { r: seed };
  kinds = m.score.map(() => R.shuffle(draw, Object.values(B.STYLES))[0]);
  faces.splice(0, faces.length, mascot, ...R.shuffle(draw, NAMES.map((_, i) => i).filter((i) => i !== mascot)).slice(0, players - 1));
  match();
}
$("go").addEventListener("click", () => { if ($("learn").checked) slides(begin); else begin(); });
let raf = 0;
new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const st = $("stage"); if (m?.kings.length && !moving && !$("game").hidden && (st.clientWidth !== spots.W || st.clientHeight !== spots.H)) draw(); }); }).observe($("stage"));

// A new version of this page picks the match up from the start of its round.
let kept = null;
function save() { kept = m && JSON.stringify({ m, faces, kinds, pace }); }
window.claude?.hot?.snapshot(() => ({ kept, mascot }));
const boot = (d) => {
  choose(d?.mascot || 0); lobby();
  if (d?.kept) { const s = JSON.parse(d.kept); m = s.m; faces.splice(0, faces.length, ...s.faces); kinds = s.kinds; pace = s.pace; match(); }
};
if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot(window.claude?.hot?.data);
}
