{ // The Overthrown mock's page: one human against bots. Every rule is in rules.js; this file only asks, shows and moves.
const R = globalThis.Overthrown, B = globalThis.OverthrownBots, C = globalThis.OverthrownContent;
const NAMES = ["Egg", "Slime", "Toast", "Mushroom", "Potato", "Frog", "Rock", "Toaster", "Duck", "Cat", "Bomb", "Corn", "Milk", "Bear", "Sushi", "Noodles", "Cheese", "Cone", "Octopus", "Moon", "TV", "Washer", "Fishbowl", "Sock", "Volcano"];   // in the order of mascots.webp, 5 by 5
// Every rule is a full sentence that says what happens and to whom, for someone who has never played.
// `whose` is "The king's", "Each king's" or "Your": who the sentence is about (`whoseIs`).
const CURSES = {
  letter: (c, whose) => `${whose} answer can't have the letters ${either(c.letters)} in it`,
  must: (c, whose) => (c.must ? `${whose} answer has to have ${c.must.toUpperCase()} in it` : `${whose} answer has to have a pair of letters we pick in it, like CH`),
  hurry: (c, whose) => `${whose} time to hide an answer is cut in half`,
  mouth: (c, whose) => `The crowd gets one more hint about ${low(whose)} answer`,
  lips: (c, whose) => `The crowd can see if ${low(whose)} answer fits a bounty`,
  ammo: () => "Everyone in the crowd throws one more word each round",
  strict: (c, whose) => `The next question only has a few right answers, so ${low(whose)} answer is easy to guess`
};
const $ = (id) => document.getElementById(id), STILL = matchMedia("(prefers-reduced-motion:reduce)").matches;
const pt = (n) => (n * R.N.show).toLocaleString("en-US");   // every point, damage and health on screen goes through here
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const ARENA = `art/arena${STILL ? "-still" : ""}.svg`;   // an image doesn't see the reader's reduced-motion setting, so it gets its own drawing
const L = 'stroke="#17122b" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
// The drawings are files in art/, one a name: a new drawing replaces the file and nothing here changes.
const low = (text) => text[0].toLowerCase() + text.slice(1);
const either = (letters) => letters.map((c) => c.toUpperCase()).join(", ").replace(/, (?=[^,]*$)/, " or ");   // A, B or C
const whoseIs = (kings) => (kings.some((k) => k.p === me) && kings.length < 2 ? "Your" : kings.length > 1 ? "Each king's" : "The king's");
// A sentence with its points and letters picked out: what it pays is what people look for first.
const say = (text) => `<p class="say">${esc(text).replace(/[+-]\d[\d,]*|×\d/g, (x) => `<b>${x}</b>`)}</p>`;
const ic = (id, alt = "") => `<img class="ic" src="art/icons/${id}.svg" alt="${esc(alt)}">`;
// Text in the logo's own lettering: thick cream letters that stand a bit crooked. A whole sentence stays plain, or it's hard to read.
const letters = (text) => `<span class="ttl" style="--n:${Math.max(...text.split(" ").map((w) => w.length))}"><b class="vh">${esc(text)}</b>${text.split(" ").map((w) => `<span aria-hidden="true">${[...w].map((c) => `<i data-c="${esc(c)}">${esc(c)}</i>`).join("")}</span>`).join(" ")}</span>`;
const lettered = (text) => (text.length <= 23 ? letters(text) : esc(text)), title = (text, after = "", cls = "ask") => `<h2 class="${cls}">${lettered(text)}${after}</h2>`;
const sm = (id, alt = "") => `<img class="sm" src="art/small/${id}.svg" alt="${esc(alt)}">`;   // the flatter drawing, for small sizes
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
const mates = (ps) => `<span class="mates">${ps.slice(0, 5).map((p) => who(p, 30)).join("")}${ps.length > 5 ? `<b>+${ps.length - 5}</b>` : ""}</span>`;   // several players on one thing: their faces, overlapping
const who = (p, size, crowned = false) => av(p, size, crowned) + aloud(name(p));   // a face with no name beside it
function mug(f, size, crowned = false) {
  return `<i class="av ${crowned === true ? "crowned" : crowned || ""}" style="--c:${f % 5};--r:${Math.floor(f / 5)};--s:${size}px"></i>`;
}

// --- the stage ---
let spots = {}, typing = false;   // typing: the kings are hiding an answer
// How far the sign hangs down over the arena. A sign that takes over the screen, for a new rule or the scores, doesn't count.
const hangs = () => ($("sign").classList.length || $("paper").querySelector("#moment") ? 0 : $("sign").offsetTop + $("sign").offsetHeight + ($("flags").querySelector(".maybe") && innerWidth < 1060 ? 18 : 0));
// The arena is one drawing, 1600 wide, and everything stands on a point of it. Players fit between the sign and the strip at the
// bottom where the person taps. With no strip on a phone they stay clear of its usual place, which the rack of words needs.
function place() {
  const { clientWidth: W, clientHeight: H } = $("stage"), wide = W >= 900 && W > H * 1.15, crowd = m?.kings.length ? R.crowd(m) : [], n = crowd.length, two = m?.kings.length > 1;
  let U, top;
  const measure = () => { U = H - ($("hand").classList.contains("strip") ? $("hand").offsetHeight + 8 : wide ? 0 : spare); top = lid || hangs(); };
  measure();
  let S = wide ? Math.max(W / 1600, H / 900) : Math.max(W / 1600, Math.min(W / 780, H / 1500)), dy, stand;
  if (wide) {   // both sides of the throne, in one row or two
    const half = Math.ceil(n / 2), rows = half > 3 ? 2 : 1, per = Math.ceil(half / rows), size = Math.round(Math.min(104 * S, 96)), under = size / 2 + 44;
    dy = Math.min(H - 950 * S, Math.max(Math.min(U - under - 822 * S, U - 30 - 632 * S), top + (92 - 526) * S));
    const last = Math.min(dy + (rows > 1 ? 822 : 760) * S, U - under);
    stand = (i) => {
      const left = i < half, j = left ? i : i - half, row = Math.floor(j / per), c = j % per, x = ((rows > 1 && row ? 125 : 85) + c * (n > 8 ? 118 : 142)) * S;
      return { x: left ? x : W - x, y: (rows > 1 && !row ? Math.min(dy + 655 * S, last - size - 40) : last) - c * (rows > 1 ? 10 : 18) * S, size, tight: 118 * S < 92 };
    };
  } else {   // rows in front of the throne. When they don't fit, more stand in a row, then everything gets smaller
    const low = H < 760, full = S, sit = H * (low ? 0.61 : 0.53), least = low ? Math.max(4, Math.ceil(n / 2)) : n > 8 ? 5 : 4;
    const tryOut = (z, per) => {
      S = Math.max(full * z, W / 1600);
      const rows = Math.ceil(n / per), size = Math.round(Math.min(W / per * (per > 5 ? 0.82 : 0.6), 64 * Math.max(z, 0.8))), many = per > 6, last = Math.min(H - 134, U - size / 2 - (many ? 20 : 26)), row = size + (many ? 17 : 22);
      const first = Math.min(sit + (low ? 110 : 190) * full, last - (rows - 1) * row), step = Math.min(104, (last - first) / Math.max(1, rows - 1)), lowest = first - size / 2 - 18 - 106 * S, highest = top + 108 * S, face = Math.max(highest, Math.min(lowest, sit - 214 * full));
      dy = face - 526 * S;
      stand = (i) => { const at = Math.floor(i / per), inRow = Math.min(per, n - at * per); return { x: W / 2 + (i % per - (inRow - 1) / 2) * W / per * 0.96, y: first + at * step, size, tight: true, many }; };
      return face <= lowest + 1;
    };
    const search = () => [1, 0.9, 0.8, 0.72, 0.64].some((z) => Array.from({ length: Math.max(1, 9 - least) }, (_, i) => least + i).some((per) => tryOut(z, per)));
    $("game").classList.remove("dense"); measure();
    let fits = search();
    if (!fits) { $("game").classList.add("dense"); measure(); fits = search(); }   // the sign and the strip pull in before anyone is left out
    if (!fits) dy = (top + U) / 2 - 540 * S;   // a keyboard is up: only the kings, between the sign and the strip
    $("stage").classList.toggle("packed", !fits);
  }
  const dx = W / 2 - 800 * S, at = (x, y) => ({ x: x * S + dx, y: y * S + dy }), gap = two ? Math.max(165, 56 / S) : 0;
  spots = { W, H, S, wide, world: at(0, -700), thrones: [] };
  m?.kings.forEach((k, s) => {
    const x = 800 + (s ? gap : -gap), size = Math.round(148 * S);
    spots.thrones.push({ ...at(x - 135, 390), width: 270 * S, bar: { ...at(x, 632), width: Math.max(two ? 100 : 120, 196 * S) } });
    spots[k.p] = { ...at(x, 526), size };
  });
  crowd.forEach((p, i) => { spots[p] = stand(i); });
}
function plate(k, left = k.health) {
  const at = `style="width:${100 * left / k.full}%"`;
  return `<div class="hp${faint(k, left) ? " low" : ""}" data-left="${left}" role="img" aria-label="${pt(left)} of ${pt(k.full)} health"><i class="lost" ${at}></i><i class="fill" ${at}></i><b>${pt(left)}</b></div>`;
}
const faint = (k, left) => left > 0 && left <= k.full * 0.3;
// What a king is held to, as badges beside the throne that everyone sees, and their own power, which only they see.
// A badge carries the letters or the number that count, and `data` lights it up when a typed word breaks or meets it.
const badge = (k, id, tag, label, data = "") => `<button type="button" class="badge" data-seat="${k.p}"${data} aria-label="${esc(CALLED[id] ? `${CALLED[id]}: ${label}` : label)}">${ic(id)}${tag ? `<b>${tag}</b>` : ""}</button>`;
function curses(k) {
  if (m.twist === "strike") return [];   // the kings hide nothing, so nothing holds them
  const t = R.tells(m, k, list), out = [], greedy = m.bounties.filter((_, i) => t.greedy?.[i]);
  if (k.banned.length) out.push(badge(k, "letter", `<s>${caps(k.banned).replaceAll(", ", " ")}</s>`, `No ${caps(k.banned)}`, ` data-l="${k.banned.join("")}"`));
  if (k.must) out.push(badge(k, "must", k.must.toUpperCase(), `Must have ${k.must.toUpperCase()} in it`, ` data-m="${k.must}"`));
  if (R.has(k, "mouth")) out.push(badge(k, "mouth", "+1", "One more hint"));
  if (R.has(k, "lips")) out.push(badge(k, "lips", t.greedy ? (greedy.length ? greedy.map((b) => pays(b)).join(" ") : "None") : "?", t.greedy ? (greedy.length ? `Went for ${greedy.map(askText).join(" and ")}` : "Went for no bounty") : "Shows their bounty"));
  if (R.has(k, "hurry")) out.push(badge(k, "hurry", "", CURSES.hurry({}, whoseIs([k]))));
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
  const dock = (side, all) => (all.length ? `<div class="dock ${side}${all.length > 3 && m.kings.length < 2 ? " two" : ""}" data-k="${k.seat}">${all.join("")}</div>` : "");
  return m.kings.length > 1 ? dock(k.seat ? "right" : "left", [...curses(k), ...powers(k)]) : dock("left", curses(k)) + dock("right", powers(k));
}
// Puts everything that is on the stage where it stands now.
function pose() {
  const { world, S } = spots, to = (e, css) => { e.style.cssText = css; };
  to($("world"), `width:${1600 * S}px;transform:translate(${world.x}px,${world.y}px)`);
  if (!m?.kings.length) return;
  for (const k of m.kings) {
    const { x, y, width, bar } = spots.thrones[k.seat], side = (bar.width / 2) + (m.kings.length > 1 ? 4 : 8);
    to($("throne" + k.seat), `left:${x}px;top:${y}px;width:${width}px`); to($("plate" + k.seat), `left:${bar.x}px;top:${bar.y}px;width:${bar.width}px`);
    for (const d of document.querySelectorAll(`.dock[data-k="${k.seat}"]`)) to(d, `${d.classList.contains("left") ? `right:${spots.W - bar.x + side}px` : `left:${bar.x + side}px`};top:${spots[k.p].y}px;--b:${Math.round(Math.max(S < 0.4 ? 38 : 48, 84 * S))}px`);
  }
  for (const p of m.score.keys()) { const { x, y, size, tight, many } = spots[p], e = seat(p); to(e, `left:${x}px;top:${y}px;--i:${p * 7 % 11}`); e.classList.toggle("tight", !!tight); e.classList.toggle("many", !!many); e.querySelector(".av").style.setProperty("--s", size + "px"); }
}
function draw() {
  const st = $("stage");
  st.className = "";   // leaving a match can stop a throw or a drum roll halfway
  place();
  if (!st.firstChild) st.innerHTML = `<img id="world" src="${ARENA}" alt=""><div id="cast"></div>`;
  if (m?.kings.length) $("cast").innerHTML = m.kings.map((k) => `<img class="throne" id="throne${k.seat}" src="art/throne${k.seat ? 2 : ""}.svg" alt=""><div class="plate" id="plate${k.seat}">${plate(k)}</div>${docks(k)}`).join("") + m.score.map((score, p) => {
    const k = m.kings.find((q) => q.p === p);
    return `<div class="seat${p === me ? " me" : ""}${k ? " king" : ""}" id="seat${p}"><button type="button" class="face" data-seat="${p}" aria-label="About ${esc(name(p, true))}">${av(p, 48, !!k)}${k && typing && p !== me ? '<span class="typing" role="img" aria-label="Typing"><i></i><i></i><i></i></span>' : ""}</button><div class="who"><span>${esc(name(p))}</span><b>${pt(score)}</b></div></div>`;
  }).join("");
  pose();
  if (!m?.kings.length) return;
  for (const k of m.kings) ail(k);
  $("round").innerHTML = track();
  $("mine").innerHTML = `${av(me, 26, R.isKing(m, me))}<span>My stuff</span><b>${pt(m.score[me])}</b><span class="place">#${rankOf(me)}</span>`;
  m.score.forEach((score, p) => {
    const from = shown[p] ?? score;
    if (p === me) roll($("mine").querySelector("b"), from, score, F.score);
    roll(seat(p).querySelector(".who b"), from, score, F.score, (n) => { shown[p] = n; });
  });
}
let shown = [];   // each score as the screen has it: a new one runs up from there, also when the stage is drawn again halfway
const rankOf = (p) => 1 + m.score.filter((s) => s > m.score[p]).length;   // 1 for the leader
// Where the match is: this round, the next one with a twist, and the last one.
function track() {
  const after = Object.keys(m.twists).map(Number).find((n) => n > m.round && n < m.rounds), over = m.round >= m.rounds;
  return `<span class="track" role="img" aria-label="Round ${m.round} of ${m.rounds}${after ? `, a twist in round ${after}` : ""}">${over ? "" : `<span class="now">${m.round || 1}</span>`}${after ? `<span style="background-image:url(art/small/${m.twists[after]}.svg)"><sub>${after}</sub></span>` : ""}<span class="last"><sub>${m.rounds}</sub></span></span>`;
}
let raf = 0, resting = false, spare = 0, lid = 0;   // resting: words are out, but nothing flies while everyone guesses who threw one. spare: room kept at the bottom of a phone for a king's thrown words. lid: how far down the sign with the answers will hang
const settle = () => { if (m?.kings.length && (!moving || resting) && $("seat0")) { place(); pose(); } };   // the sign or the strip changed size: everyone moves to fit
const refit = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { fitRecap(); settle(); }); };
const seat = (p) => $("seat" + p);
function put(cls, html, x, y) {
  const e = document.createElement("div");
  e.className = cls; e.innerHTML = html; e.style.left = x + "px"; e.style.top = y + "px";
  $("cast").append(e);
  return e;
}
function pop(p, text, cls = "", side = 0) {   // side: beside them (-1 left, 1 right), not over them
  const { x, y, size } = spots[p], e = put("pop " + cls, esc(text), Math.max(60, Math.min(spots.W - 60, x + side * size * 0.95)), y - size * (side ? -0.1 : 0.45));
  if (!STILL) e.animate([{ transform: "translate(-50%,-10%) scale(.4)" }, { transform: "translate(-50%,-60%) scale(1.15)", offset: 0.2 }, { transform: "translate(-50%,-70%)", offset: 0.75 }, { transform: "translate(-50%,-130%)", opacity: 0 }], { duration: 1300, fill: "forwards", easing: "ease-out" });
  setTimeout(() => e.remove(), 1300);
  return e;
}
// --- the throws: the main lengths, sizes and counts are here, to tune in one place (milliseconds, unless it says so) ---
const T = {
  hold: 140, wind: 260, fly: 340, gap: 140,                                    // a word: held up, wind-up, flight, pause after
  big: 3,                                                                      // from this many times a plain word's points it is worth more
  bHold: 180, bWind: 480, bFly: 260, bStop: 50, bShake: 380, bPush: 6, bGap: 280,        // worth more: longer wind-up, faster flight, a short freeze, a shake
  xHush: 300, xWind: 800, xFly: 520, xStop: 120, xFrame: 50, xShake: 600, xPush: 14,      // catches the king: stillness, wind-up, flight, freeze, one flat frame, a shake
  kRise: 320, kHold: 520, kFall: 460, kStay: 420,                              // a king's hammer: up, held to be read, over and down, left where it fell
  bite: 260, turn: 0.72, fall: 420,                                            // the trap's jaws; a steel trap snaps a word this far (0 to 1) along, and it drops
  show: 14000, least: 0.45,                                                    // what a round's words should fit in, but never shorter than this much of their own length
  read: 1200, readWord: 70, readMost: 3000,                                    // the rack is up: a pause to read it, more for each word, and the longest
  text: [30, 22, 12],                                                          // the rack's text in px: the largest, the smallest beside the crowd, the smallest in the crowd's place before the rack packs tighter
  sparks: 10, coins: 6, scraps: 16, parts: 28                                  // bits that fly out, and the most in the air at once
};
// A thrown word is a weapon: a dart, a sword when it is worth more, a battering ram when it catches a king. The word is the shaft
// between a tail and a head, which point right, or left with side -1. A long one goes on two lines, and shrinks to fit the screen.
// The same word from several players is one bundle of roped darts. `from` rides on top: the faces of whoever threw it.
const INK = 'stroke="#17122b" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"', end = (w, art) => `<svg viewBox="0 0 ${w} 40" aria-hidden="true">${art}</svg>`;
const ENDS = {
  v: ['<img src="art/volley-tail.svg" alt="">', '<img src="art/volley-head.svg" alt="">'],
  n: [end(30, `<path d="M4 6H18L28 20L18 34H4L12 20Z" fill="#ef4444" ${INK}/><path d="M12 20H30" ${INK}/>`), end(30, `<path d="M3 5L28 20L3 35L8 20Z" fill="#cbd3e2" ${INK}/><path d="M8 20H20" stroke="#f4f7fc" stroke-width="3" stroke-linecap="round"/>`)],
  b: [end(38, `<path d="M10 15H28V25H10Z" fill="#8a4f2a" ${INK}/><circle cx="8" cy="20" r="6" fill="#ffc22e" ${INK}/><path d="M26 3H34V37H26Z" fill="#ffc22e" ${INK}/>`), end(34, `<path d="M0 6.500H12L32 20L12 33.500H0" fill="#e9eef8" ${INK}/><path d="M0 30H12L24 22" stroke="#b9c4d8" stroke-width="4" fill="none"/>`)],
  x: [end(38, `<path d="M36 7Q22 2 4 9Q14 12 12 16Q6 17 1 22Q10 23 12 27Q9 31 7 36Q24 39 36 33Z" fill="#ff7a1a" ${INK}/><path d="M36 14Q26 12 19 16Q24 19 18 22Q24 24 22 28Q30 29 36 27Z" fill="#ffd84a"/>`), end(46, `<path d="M2 6H20Q40 8 43 22Q43 30 34 31Q26 34 2 34Z" fill="#9aa5bd" ${INK}/><path d="M29 10Q12-4 7 10Q5 22 16 22Q23 20 20 14" fill="none" stroke="#17122b" stroke-width="11" stroke-linecap="round"/><path d="M29 10Q12-4 7 10Q5 22 16 22Q23 20 20 14" fill="none" stroke="#ffe2a8" stroke-width="4.500" stroke-linecap="round"/><circle cx="32" cy="18" r="2.500" fill="#17122b"/><path d="M33 26H39" stroke="#17122b" stroke-width="3" stroke-linecap="round"/>`)]
};
function broken(text) {   // a long one, on two lines
  const gaps = [...text].flatMap((c, i) => (c === " " ? [i] : [])), at = text.length > 20 && gaps.length ? gaps.reduce((a, b) => (Math.abs(b - text.length / 2) < Math.abs(a - text.length / 2) ? b : a)) : 0;
  return at ? [text.slice(0, at), text.slice(at + 1)] : [text];
}
function weapon(text, cls, side, from = "") {
  const lines = broken(text), [tail, head] = ENDS[cls || "n"];
  return `<span class="weapon ${cls}${lines.length > 1 ? " two" : ""}${side < 0 ? " left" : ""}" style="--n:${Math.max(...lines.map((l) => l.length))}">${from && `<i class="from">${from}</i>`}${tail}<span>${lines.map(esc).join("<br>")}</span>${head}</span>`;
}
const face = (p) => seat(p)?.querySelector(".face");
// --- what a hit, a heal and an upgrade look like. None of it makes the throwing wait. Lengths in milliseconds ---
const F = {
  chip: 300, drain: 300, count: 250,             // the bar: the lost bit stays pale, then drains; the number counts
  barPop: 480, slash: 300, ring: 260, lines: 180, stars: 600, split: 300, crack: 500, splat: 180, echo: 520,
  heal: 700, gain: 900, pillar: 380, press: 260, score: 420, confetti: 1700,
  race: 2600, out: 170, in: 340, slam: 460, tip: 170, back: 380, drop: 340   // a line leaving and the next one coming, players on a banner, the sign turning over, a bounty dropping from it, and the race after a round
};
const MID = "translate(-50%,-50%)", brief = (e, ms) => setTimeout(() => e.remove(), ms - 20);   // gone just before its last frame ends
// A number that runs to another. The newest run wins when two meet.
const runs = new WeakMap();
function roll(e, from, to, ms, tell = () => {}) {   // tell: hears each number it passes
  if (!e) return;
  const key = {}, t0 = performance.now(), step = () => {
    if (runs.get(e) !== key || !e.isConnected) return;
    const t = Math.min(1, (performance.now() - t0) / ms), n = Math.round(from + (to - from) * t);
    e.textContent = pt(n); tell(n);
    if (t < 1) requestAnimationFrame(step);
  };
  runs.set(e, key);
  if (STILL || from === to) { e.textContent = pt(to); tell(to); } else step();
}
// A king's bar goes to `left`. Losing: the bar drops at once, and the lost bit stays pale for a moment before it drains, with a
// star on the new end. Gaining: a pale bit runs ahead and the bar fills up to it. `power` as in flinch(): a hard hit pops the bar.
function gauge(k, left, power = 1) {
  const e = $("plate" + k.seat).firstChild, fill = e.querySelector(".fill"), lost = e.querySelector(".lost"), was = +e.dataset.left, down = left < was, at = 100 * left / k.full + "%", now = lost.offsetWidth / e.clientWidth * 100 + "%";
  if (left === was) return;
  e.dataset.left = left; e.setAttribute("aria-label", `${pt(left)} of ${pt(k.full)} health`); e.classList.toggle("low", faint(k, left));
  fill.style.width = lost.style.width = at;
  roll(e.querySelector("b"), was, left, F.count);
  if (down) {
    anim(lost, [{ width: now }, { width: now, offset: F.chip / (F.chip + F.drain) }, { width: at }], F.chip + F.drain);
    const { x, y, width } = spots.thrones[k.seat].bar;
    star(x - width / 2 + width * left / k.full, y, 34, 360);
    if (power > 1) anim(e, [{ transform: "none" }, { transform: "scale(1.2)", offset: 0.15 }, { transform: "scale(1.2)", offset: 0.6 }, { transform: "scale(.96)", offset: 0.82 }, { transform: "none" }], F.barPop);
  } else anim(fill, [{ width: 100 * was / k.full + "%" }, { width: at }], F.heal * 0.6, { easing: "ease-in" });
  anim(e.querySelector("b"), [{ transform: "none" }, { transform: "scale(1.3)", offset: 0.4 }, { transform: "none" }], F.count * 1.4);
  ail(k, left);
}
// A king who is nearly out sweats and pants. If it's you, the edges of your screen beat red.
function ail(k, left = k.health) {
  const on = faint(k, left), f = face(k.p);
  seat(k.p).classList.toggle("weak", on);
  f.querySelector(".sweat")?.remove();
  if (on) f.insertAdjacentHTML("beforeend", '<span class="sweat" aria-hidden="true"><i></i><i></i></span>');
  if (k.p === me) $("stage").classList.toggle("peril", on);
}
// A drawing over the stage, its middle at x, y.
function sketch(cls, art, x, y, size) {
  const e = put("sketch " + cls, `<svg viewBox="-50 -50 100 100" aria-hidden="true">${art}</svg>`, x, y);
  e.style.width = e.style.height = size + "px";
  return e;
}
const slab = (d, w, colour) => `<path d="${d}" fill="none" stroke="${INKED}" stroke-width="${w + 4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, INKED = "#17122b";
function ring(x, y, size, colour) {
  if (STILL) return;
  const e = put("ripple", "", x, y);
  e.style.cssText += `;width:${size}px;height:${size}px;border-color:${colour}`;
  anim(e, [{ transform: MID + " scale(.2)" }, { transform: MID, opacity: 1, offset: 0.75 }, { transform: MID + " scale(1.08)", opacity: 0 }], F.ring, { easing: "ease-out" });
  brief(e, F.ring);
}
function slash({ x, y, size }, side) {   // a sword's cut across the king
  if (STILL) return;
  const e = sketch("", '<path d="M-48 -30Q4 -14 48 30Q-4 2 -48 -30Z" fill="#fff" stroke="#17122b" stroke-width="3" stroke-linejoin="round"/>', x, y, size * 1.7), flip = `${MID} scaleX(${side}) `;
  anim(e, [{ transform: flip + "scale(.1)" }, { transform: flip + "scale(1)", offset: 0.14 }, { transform: flip + "scale(1.05,1)", opacity: 1, offset: 0.4 }, { transform: flip + "rotate(18deg) scale(1.1,.1)", opacity: 0 }], F.slash);
  brief(e, F.slash);
}
function speedLines({ x, y, size }) {   // lines from all around point at the hit, drawn twice
  if (STILL) return;
  const reach = Math.hypot(spots.W, spots.H), hole = 100 * size / reach, wedges = (turn) => rep(14, (i) => { const a = (i + turn + 0.3 * Math.random()) / 14 * 2 * Math.PI, w = 0.035 + 0.03 * Math.random(), r = hole * (1.1 + 0.6 * Math.random()), at = (q, d) => `${(Math.cos(q) * d).toFixed(1)} ${(Math.sin(q) * d).toFixed(1)}`; return `<path d="M${at(a, r)}L${at(a - w, 72)}L${at(a + w, 72)}Z" fill="#fff1d6"/>`; });
  [0, 0.5].forEach((turn, i) => setTimeout(() => { const e = sketch("lines", wedges(turn), x, y, reach * 2); setTimeout(() => e.remove(), F.lines / 2); }, i * F.lines / 2));
}
function starRing({ x, y, size }) {   // six stars burst out, go half round, and shrink
  if (STILL) return;
  for (let i = 0; i < 6; i++) {
    const e = put("star", "", x, y), at = (turn, r, z) => ({ transform: `${MID} rotate(${i * 60 + turn}deg) translateX(${size * r}px) scale(${z})` });
    e.style.width = "34px";
    anim(e, [at(0, 0.2, 0.3), { ...at(50, 1.05, 1), offset: 0.25 }, { ...at(150, 1.05, 1), offset: 0.75 }, at(180, 0.9, 0)], F.stars, { easing: "ease-out" });
    brief(e, F.stars);
  }
}
function split(p) {   // orange and mint copies slide back together
  const two = (d) => ({ filter: `drop-shadow(${d}px 0 0 #ff7a1a) drop-shadow(${-d}px 0 0 #54d6b5)` });
  anim(face(p), [two(14), { ...two(12), offset: 0.4 }, two(0)], F.split);
}
function shatter({ x, y }) {   // the whole screen cracks from the last hit
  if (STILL) return;
  const e = sketch("", rep(8, (i) => { let a = i / 8 * 2 * Math.PI + 0.3 * Math.random(), d = "M0 0", r = 0; for (let j = 0; j < 4; j++) { r += 11 + 8 * Math.random(); const b = a + (j % 2 ? 0.13 : -0.13); d += `L${(Math.cos(b) * r).toFixed(1)} ${(Math.sin(b) * r).toFixed(1)}`; } return `<path d="${d}" fill="none" stroke="#17122b" stroke-width="1" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width=".45" stroke-linejoin="round"/>`; }), x, y, Math.max(spots.W, spots.H) * 1.3);
  anim(e, [{ transform: MID + " scale(.1)" }, { transform: MID, opacity: 1, offset: 0.08 }, { transform: MID, opacity: 1, offset: 0.5 }, { transform: MID, opacity: 0 }], F.crack);
  brief(e, F.crack);
}
function glow(p, colour) {   // white first, then the colour, then gone
  const lit = (c, blur, bright) => ({ filter: `brightness(${bright}) drop-shadow(0 0 ${blur}px ${c})` });
  anim(face(p), [lit("#fff", 4, 2.2), { ...lit(colour, 16, 1.25), offset: 0.2 }, { ...lit(colour, 12, 1.15), offset: 0.6 }, lit(colour, 0, 1)], F.heal);
}
function mend(k, up) {   // a king gets health back: pluses rise around them while the bar fills
  gauge(k, k.health); glow(k.p, "#54d6b5"); pop(k.p, `+${pt(up)} health`, "heal", 1);
  const { x, y, size } = spots[k.p];
  for (let i = 0; i < 8 && !STILL; i++) {
    const e = sketch("", slab("M-22 0H22M0 -22V22", 15, i % 2 ? "#fff" : "#54d6b5"), x + (i / 7 - 0.5) * size * 1.5, y + size * (0.2 + 0.3 * (i % 3)), 26), late = i * 45;
    anim(e, [{ transform: MID + " scale(.3)", opacity: 0 }, { transform: MID, opacity: 1, offset: 0.2 }, { transform: `${MID} translateY(${-size}px)`, opacity: 0 }], F.heal, { delay: late });
    brief(e, F.heal + late);
  }
}
function gain(p, id) {   // an upgrade lands: lines rush in, its picture jumps up, and they grow for a moment
  const { x, y, size } = spots[p], e = put("gain", sm(id), x, y - size * 0.55);
  if (!STILL) {
    for (let i = 0; i < 8; i++) { const l = put("rush", "", x, y), at = (r, z) => ({ transform: `${MID} rotate(${i * 45 + 20}deg) translateX(${size * r}px) scaleX(${z})` }); anim(l, [at(1.7, 1), at(0.5, 0.2)], 200, { easing: "ease-in" }); brief(l, 200); }
    anim(face(p), [{ transform: "none" }, { transform: "scale(1.35)", offset: 0.12 }, { transform: "scale(1.2)", offset: 0.6 }, { transform: "none" }], F.gain, { delay: 180 });
    anim(e, [{ transform: MID + " scale(.2)", opacity: 0 }, { transform: MID + " scale(1.3)", opacity: 1, offset: 0.2 }, { transform: `${MID} translateY(-14px)`, opacity: 1, offset: 0.75 }, { transform: `${MID} translateY(-24px)`, opacity: 0 }], F.gain, { delay: 180, fill: "both" });
  }
  brief(e, F.gain + 180);
}
function pillar({ x, y, size }) {   // light comes down on a new king
  if (STILL) return;
  const e = put("pillar", "", x, 0);
  e.style.width = size * 1.3 + "px"; e.style.height = y + size / 2 + "px";
  anim(e, [{ transform: "translateX(-50%) scaleX(1)" }, { transform: "translateX(-50%) scaleX(1)", offset: 0.3 }, { transform: "translateX(-50%) scaleX(0)" }], F.pillar);
  brief(e, F.pillar);
  ring(x, y, size * 2.6, "#fff");
}
function confetti() {   // the match is won
  for (let i = 0; i < 40 && !STILL; i++) {
    const e = document.createElement("i"), x = spots.W / 2, dx = (Math.random() - 0.5) * spots.W * 1.1, up = spots.H * (0.25 + 0.35 * Math.random()), turn = 720 * (Math.random() - 0.5), at = (u, v, w) => `translate(${x + u}px,${v}px) rotate(${w}deg) rotateX(${w * 3}deg)`;
    e.className = "confetti"; e.style.background = ["#ff7a1a", "#54d6b5", "#fff1d6", "#8fc8f4", "#ef4444"][i % 5];
    $("game").append(e);
    anim(e, [{ transform: at(0, spots.H * 0.75, 0), easing: "cubic-bezier(.1,.7,.4,1)" }, { transform: at(dx * 0.8, spots.H * 0.75 - up, turn), offset: 0.35, easing: "ease-in" }, { transform: at(dx, spots.H + 30, turn * 3) }], F.confetti + 500 * Math.random(), { fill: "both" });
    setTimeout(() => e.remove(), F.confetti + 500);
  }
}
// Every button answers a tap: it squashes and springs back, and a card you pick flashes.
$("game").addEventListener("click", (e) => {
  const b = e.target.closest("button:not(.face)");
  if (!b || b.disabled) return;
  const card = b.matches(".pick button, .traps button, .clues button, .dare");
  anim(b, [{ transform: "scale(1.04,.88)", filter: card ? "brightness(1.6)" : "none" }, { transform: "scale(1.04,.88)", filter: "none", offset: 0.3 }, { transform: "scale(1.05)", offset: 0.65 }, { transform: "none" }], F.press);
}, true);
// A king doesn't throw darts: their word is a war hammer in their house's colours. It rises over the throne, long enough to read,
// then comes straight down on whoever hid that word, or on the bare floor.
async function slam(k, targets, text) {
  const a = spots[k.p], floor = Math.min(...m.score.flatMap((_, p) => (R.isKing(m, p) ? [] : [spots[p].y - spots[p].size]))), at = targets.length ? targets.map((t) => spots[t.p]) : [{ x: spots.W / 2, y: Math.max(floor, a.y + a.size * 1.55), size: 0 }];
  const [first, second = ""] = broken(text), html = `<img src="art/icons/crown${k.seat ? 2 : ""}.svg" alt=""><b style="--n:${Math.max(first.length, second.length)}">${esc(first)}${second && "<br>" + esc(second)}</b>`, up = { x: a.x, y: a.y - a.size * 0.45 };
  const all = at.map(() => put("maul s" + k.seat, html, 0, 0)), half = all[0].offsetWidth / 2 + 4, keep = (x) => Math.max(half, Math.min(spots.W - half, x)), pose = (x, y, z = 1, turn = 0) => `translate(${keep(x)}px,${y}px) translate(-50%,-100%) rotate(${turn}deg) scale(${z})`;
  all.forEach((e) => { e.style.transform = pose(up.x, up.y); });
  anim(face(k.p), [{ transform: "none" }, { transform: "translateY(5%) scale(1.06,.92)", offset: 0.4 }, { transform: "translateY(-9%) scale(.96,1.08)" }, { transform: "none" }], T.kRise + T.kHold);
  all.forEach((e) => anim(e, [{ transform: pose(up.x, up.y + a.size, 0.3) }, { transform: pose(up.x, up.y - 10, 1.06), offset: 0.8 }, { transform: pose(up.x, up.y) }], T.kRise, { easing: "ease-out" }));
  await wait(T.kRise + T.kHold);
  all.forEach((e, i) => {
    const b = at[i], low = b.y - b.size * 0.3, high = Math.min(up.y, low - 120);
    anim(e, [{ transform: pose(up.x, up.y), easing: "ease-out" }, { transform: pose(b.x, high, 1.1, b.x < a.x ? -7 : 7), offset: 0.6, easing: "cubic-bezier(.7,0,1,.6)" }, { transform: pose(b.x, low) }], T.kFall);
    e.style.transform = pose(b.x, low);
  });
  if (!STILL) await wait(T.kFall);
  shake(targets.length ? T.xPush : T.bPush, T.bShake);
  at.forEach((b, i) => {
    const y = b.y - b.size * 0.3;
    if (!STILL) { const e = put("quake", "", b.x, y); anim(e, [{ transform: "translate(-50%,-50%) scale(.2)" }, { transform: "translate(-50%,-50%)", opacity: 0 }], 520, { easing: "ease-out" }); setTimeout(() => e.remove(), 500); }
    burst({ x: b.x, y }, targets.length ? "spark" : "scrap", targets.length ? T.sparks : 6, 1.2);
    if (targets.length) { targets[i].land(); flinch(targets[i].p, 1, 3); }
  });
  await wait(T.kStay);
  all.forEach((e) => { anim(e, [{ opacity: 1 }, { opacity: 0 }], 200, { fill: "forwards" }); setTimeout(() => e.remove(), 200); });
}
const anim = (e, frames, ms, more = {}) => (STILL || !e ? null : e.animate(frames, { duration: ms, fill: "backwards", ...more }));
const size = (v) => (v.crit ? "x" : Math.max(...v.by.map((b) => b.w.pts)) >= T.big * R.N.word * R.worth(m) ? "b" : "");
// How much shorter every word gets, so that a big crowd's throws don't take a minute. The one that catches the king never does.
function pacing(all) {
  const long = all.map(size).filter((s) => s !== "x").reduce((n, s) => n + (s ? T.bHold + T.bWind + T.bFly + T.bStop + T.bGap : T.hold + T.wind + T.fly + T.gap), 0);
  return long > T.show ? Math.max(T.least, T.show / long) : 1;
}
function shake(px, ms) {
  const n = Math.round(ms / 45), left = (i) => px * (1 - i / n), { W, H } = spots;
  anim($("stage"), [...Array.from({ length: n }, (_, i) => ({ transform: `translate(${(i % 2 ? -1 : 1) * left(i)}px,${(i % 3 - 1) * 0.6 * left(i)}px) scale(${1 + 2.2 * left(i) / Math.min(W, H)})` })), { transform: "none" }], ms);
}
function burst({ x, y }, kind, n, power = 1) {   // sparks, coins or scraps fly out and fall
  for (let i = 0; i < n && !STILL && document.querySelectorAll(".bit").length < T.parts; i++) {
    const e = put("bit " + kind, "", 0, 0), a = Math.PI * (1.1 + 0.8 * Math.random()), r = (90 + 120 * Math.random()) * power, dx = Math.cos(a) * r, dy = Math.sin(a) * r, ms = 520 + 260 * Math.random();
    anim(e, [{ transform: `translate(${x}px,${y}px) scale(.4)` }, { transform: `translate(${x + dx * 0.75}px,${y + dy}px) rotate(${dx * 2}deg)`, offset: 0.4, easing: "ease-in" }, { transform: `translate(${x + dx * 1.25}px,${y + dy + r * 1.5}px) rotate(${dx * 5}deg)`, opacity: 0 }], ms, { easing: "ease-out", fill: "both" });
    setTimeout(() => e.remove(), ms);
  }
}
function star(x, y, width, ms) {
  if (STILL) return;
  const e = put("star", "", x, y);
  e.style.width = width + "px";
  anim(e, [{ transform: "translate(-50%,-50%) scale(.3) rotate(-20deg)" }, { transform: "translate(-50%,-50%)", offset: 0.45 }, { transform: "translate(-50%,-50%) scale(1.25) rotate(15deg)", opacity: 0 }], ms);
  setTimeout(() => e.remove(), ms - 20);
}
function flinch(p, side, power) {   // power: 1 a word, 2 one worth more, 3 caught
  if (power === 2) anim(face(p), [{ transform: "none" }, { transform: `translate(${side * 14}%,-5%) rotate(${side * 20}deg)`, offset: 0.09 }, { transform: `rotate(${-side * 11}deg)`, offset: 0.38 }, { transform: `rotate(${side * 5}deg)`, offset: 0.64 }, { transform: `rotate(${-side * 2}deg)`, offset: 0.84 }, { transform: "none" }], 600);   // tips back on their heel and wobbles upright
  else anim(face(p), [{ transform: "none" }, { transform: `translate(${side * 7 * power}%,${-3 * power}%) rotate(${side * 8 * power}deg) scale(${1 - 0.05 * power},${1 + 0.05 * power})`, offset: 0.25 }, { transform: `translate(${-side * 4 * power}%,1%) rotate(${-side * 5 * power}deg)`, offset: 0.6 }, { transform: "none" }], 200 + power * 60);
  const k = m.kings.find((q) => q.p === p);
  if (k) anim($("throne" + k.seat), [{ transform: "none" }, { transform: `translate(${side * 4 * power}px,0)` }, { transform: `translate(${-side * 3 * power}px,0)` }, { transform: "none" }], 240);
}
function jaws(x, y, width, id = "trap") {   // the trap shuts on a word, and lets go by itself
  if (STILL) return;
  const e = put("snap", ic(id), x, y);
  e.style.width = width + "px";
  anim(e, [{ transform: "translate(-50%,-50%) scale(.2) rotate(-30deg)" }, { transform: "translate(-50%,-50%) scale(1.25)", offset: 0.5 }, { transform: "translate(-50%,-50%)" }], 180);
  setTimeout(() => e.remove(), 2 * T.bite);
}
// One word thrown, by one player or by several together, at everyone it hits at once. `cls` is "" for a word, "b" for one worth
// more, "x" for one that catches a king; each has its own wind-up, flight and landing. from: { x, y, size }, where it starts;
// bodies: what winds up, faces or the word's place on the rack. targets: [{ p, kind, land }], where kind is how the rules say it
// ends: word, crit, trap (a steel trap snaps it on the way) or shield. land() shows what it did to them. together: roped as one.
async function toss(from, bodies, targets, text, cls = "", { q = 1, together = false, faces = "", gone = () => {} } = {}) {   // gone: called as it leaves the hand
  const power = { "": 1, b: 2, x: 3 }[cls], side = targets.length && from.x > spots[targets[0].p].x ? -1 : 1, art = (s) => weapon(text, together && cls !== "x" ? "v" : cls, s, faces);
  const [hold, wind, flight] = { "": [T.hold, T.wind, T.fly], b: [T.bHold, T.bWind, T.bFly], x: [T.xHush, T.xWind, T.xFly] }[cls].map((ms) => ms * (cls === "x" ? 1 : q));
  const said = bubble(from, art(side), "arm " + cls);
  if (cls === "x") $("stage").classList.add("hush");
  await wait(hold);
  // The wind-up: a small shake with the word held up, a squash and a lean back, then the release.
  for (const e of bodies) anim(e, [{ transform: "none" }, ...Array.from({ length: 6 }, (_, i) => ({ transform: `translateX(${(i % 2 ? -1 : 1) * 2 * power}%)`, offset: 0.08 + i * 0.07 })), { transform: `translate(${-side * 5 * power}%,4%) rotate(${-side * (6 + 4 * power)}deg) scale(${1 + 0.04 * power},${1 - 0.06 * power})`, offset: 0.78 }, { transform: `translate(${side * 12}%,-10%) rotate(${side * 10}deg) scale(.94,1.08)`, offset: 0.92 }, { transform: "none" }], wind * 1.25);
  await wait(wind);
  said.remove(); $("stage").classList.remove("hush"); gone();
  await Promise.all(targets.map((t, n) => arrive(from, t, art, cls, flight, n === (cls === "x" ? targets.findIndex((z) => z.kind === "crit") : 0))));
  if (cls !== "x") await wait((cls ? T.bGap : T.gap) * q);
}
async function arrive(a, { p, kind, land }, draw, cls, flight, first) {   // first: of those it hits this hard, so the screen flashes and shakes once
  const b = spots[p], s = a.x > b.x ? -1 : 1, art = draw(s), y0 = a.y - a.size * 0.8, reach = kind === "trap" ? T.turn : 1, arc = { "": 90, b: 40, x: 130 }[cls];
  let grow = { "": 1, b: 1.2, x: 1.35 }[cls], half = 0;   // it grows on the way, but no wider than the screen; half: of its full width, to keep it on there
  const spot = (t) => ({ x: Math.max(half, Math.min(spots.W - half, a.x + (b.x - a.x) * t)), y: y0 + (b.y - y0) * t - Math.sin(Math.PI * t) * arc }), pose = ({ x, y }, turn, z = 1) => `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${turn}deg) scale(${z})`;
  // The point leads: it turns along the arc as it flies.
  const turns = (t) => Math.max(-68, Math.min(68, Math.atan2((b.y - y0 - Math.PI * Math.cos(Math.PI * t) * arc) * s, Math.max(1, Math.abs(b.x - a.x))) * 180 / Math.PI)), path = () => Array.from({ length: 13 }, (_, i) => { const t = i / 12 * reach; return { transform: pose(spot(t), turns(t), 1 + (grow - 1) * t) }; });
  let f = null;
  if (!STILL) {
    const easing = { "": "linear", b: "ease-in", x: "cubic-bezier(.5,0,.9,.6)" }[cls], send = (late) => {
      const e = put("fly", art, 0, 0);
      grow = Math.min(grow, Math.max(1, (spots.W - 8) / e.offsetWidth)); half = Math.min(e.offsetWidth * grow, spots.W) / 2;
      anim(e, path(), flight * reach, { delay: late, fill: "both", easing });
      return e;
    };
    if (cls) for (let g = 1; g <= 3; g++) { const e = send(g * 30); e.style.opacity = 0.5 - g * 0.12; setTimeout(() => e.remove(), flight * reach + g * 30); }   // the trail
    f = send(0);
    await wait(flight * reach);
  }
  const drop = (at) => {   // the word goes no further, and falls
    anim(f, [{ transform: pose(at, turns(reach), grow) }, { transform: pose({ x: at.x - s * 40, y: at.y - 50 }, -s * 70), offset: 0.3, easing: "ease-in" }, { transform: pose({ x: at.x - s * 90, y: at.y + b.size * 1.3 }, -s * 200), opacity: 0 }], T.fall, { fill: "both", easing: "ease-out" });
    setTimeout(() => f?.remove(), T.fall);
  };
  if (kind === "trap") { const at = spot(reach); jaws(at.x, at.y, b.size * 0.8, "steel"); drop(at); land(-s); await wait(T.fall); return; }
  if (kind === "shield") {   // it splats on the bubble, and the bubble rings outwards
    if (!STILL) {
      const g = put("guard shield", "", b.x, b.y); g.style.width = g.style.height = b.size * 1.25 + "px"; flash(g);
      for (let i = 1; i <= 3; i++) { const w = put("guard", "", b.x, b.y); w.style.width = w.style.height = b.size * 1.25 + "px"; anim(w, [{ transform: MID, opacity: 0.8 }, { transform: MID + " scale(1.6)", opacity: 0 }], F.echo, { delay: i * 70, fill: "none" }); brief(w, F.echo + i * 70); }
      const edge = { x: Math.max(half, Math.min(spots.W - half, b.x - s * (half + b.size * 0.5))), y: b.y };
      anim(f, [{ transform: pose(b, 0, grow) }, { transform: pose(b, 0, grow) + " scaleX(.58)", offset: 0.4 }, { transform: pose(edge, 0, grow) }], F.splat);
      await wait(F.splat);
      anim(face(p), [{ transform: "none" }, { transform: `rotate(${s * 12}deg)`, offset: 0.25 }, { transform: `rotate(${-s * 5}deg)`, offset: 0.6 }, { transform: "none" }], F.echo);
      drop(edge); land(-s); await wait(Math.max(0, T.fall - F.splat)); return;
    }
    drop(b); land(-s); await wait(T.fall); return;
  }
  const caught = kind === "crit", stop = caught ? T.xStop : cls ? T.bStop : 0;
  if (stop && !STILL) {   // everything holds for a moment
    const lean = anim(face(p), [{ transform: "none" }, { transform: `translate(${s * 6}%,-2%) rotate(${s * 12}deg) scale(.9,1.1)` }], 40, { fill: "forwards" });
    await wait(stop);
    if (caught) {   // one flat frame
      const bang = put("flash", "", b.x, b.y), back = first ? put("frame", "", 0, 0) : null;
      bang.style.width = b.size * 4 + "px"; seat(p).classList.add("sil");
      await wait(T.xFrame);
      bang.remove(); back?.remove(); seat(p).classList.remove("sil");
    }
    lean.cancel();
  }
  f?.remove();
  const hit = caught ? 3 : cls ? 2 : 1;
  star(b.x - s * b.size * 0.3, b.y, b.size * [0.55, 1.2, 2.2][hit - 1], [200, 320, 460][hit - 1]);
  land(s); flinch(p, s, hit);
  if (hit === 2) { slash(b, s); ring(b.x, b.y, b.size * 2, "#fff1d6"); }
  if (hit === 3) { split(p); starRing(b); if (first) speedLines(b); }
  if (hit === 2) { if (first) shake(T.bPush, T.bShake); burst(b, "spark", T.sparks); burst(b, "coin", T.coins); }
  if (hit === 3) { if (first) shake(T.xPush, T.xShake); burst(b, "spark", T.sparks, 1.5); burst(b, "scrap", T.scraps, 1.6); }
}
function flash(g) {
  g.animate([{ opacity: 1, transform: "translate(-50%,-50%) scale(.6)" }, { opacity: 1, transform: "translate(-50%,-50%) scale(1.25)", offset: 0.25 }, { opacity: 1, transform: "translate(-50%,-50%)", offset: 0.75 }, { opacity: 0, transform: "translate(-50%,-50%) scale(1.1)" }], { duration: 800 });
  setTimeout(() => g.remove(), 800);
}
function hurt(k, h, side, power = 1) {   // one word lands on a king: the number rises beside the throne, on the far side from the thrower
  const crit = h.kind === "crit", twice = power > 1 && R.worth(m) > 1, said = (n) => (crit ? "Got them! -" : "-") + pt(n), e = pop(k.p, said(h.pts), crit ? "hit" : "dmg", crit ? 0 : side);
  if (twice && !STILL) {   // the last round doubles it: the plain number first, then ×2 slams on and it doubles
    e.textContent = said(Math.round(h.pts / R.worth(m)));
    setTimeout(() => e.insertAdjacentHTML("beforeend", `<em>×${R.worth(m)}</em>`), 200);
    setTimeout(() => { e.textContent = said(h.pts); }, 560);
  }
  gauge(k, h.left, h.last ? 3 : power);
  if (k.p === me && !STILL && !faint(k, h.left)) { const v = put("sting", "", 0, 0); anim(v, [{ opacity: 0.9 }, { opacity: 0 }], 400); brief(v, 400); }
  if (h.last) { shatter(spots[k.p]); if (!crit) { shake(T.xPush, T.xShake); burst(spots[k.p], "scrap", T.scraps, 1.6); } }   // the word that empties the bar
}
// One thing at a time: `next` takes the place of what `box` (.beats) says. Both lie on the same spot, so nothing around them moves.
const beats = (first, next = "") => `<div class="beats"><div>${first}</div>${next ? `<div class="later">${next}</div>` : ""}</div>`;
function beat(box) {
  const [old, next] = box?.children || [];
  if (!next) return;
  old.classList.add("later"); next.classList.remove("later");
  if (STILL) return;
  old.animate([{ visibility: "visible", transform: "none" }, { visibility: "visible", transform: "translateY(-45%) scale(.9)", opacity: 0 }], { duration: F.out, easing: "ease-in" });
  anim(next, [{ transform: "translateY(55%) scale(.8)", opacity: 0 }, { transform: "translateY(-5%) scale(1.05)", opacity: 1, offset: 0.6 }, { transform: "none" }], F.in, { delay: F.out * 0.7, easing: "ease-out" });
}
// A banner across the arena. It says `text`, then `more` takes its place. `tone`: crown for anything about the throne, good, go
// when the throwing starts, or none for bad news; `then` is the tone once `more` is up. With `hero` those players stand on it in
// big, and with `foes` it is them against everyone. `fell`: the heroes topple over.
async function shout(text, more = "", tone = "", ms = 1900, { hero = [], foes = [], fell = false, then = tone } = {}) {
  const e = document.createElement("div"), big = (p) => `<div class="hero">${who(p, 0, R.isKing(m, p))}</div>`, split = hero.length > 1 && !foes.length;
  e.id = "shout"; e.className = "big" + (hero.length ? " duel" : "") + (hero.length > 1 || foes.length ? " two" : "") + (fell ? " fell" : ""); e.dataset.tone = tone; e.setAttribute("role", "status");
  e.innerHTML = (hero.length ? `<div class="side">${(split ? hero.slice(0, 1) : hero).map(big).join("")}</div>` : "") + beats(lettered(text), more) + (split ? `<div class="side">${big(hero[1])}</div>` : foes.length ? `<div class="side foes" style="--n:${Math.ceil(foes.length / 2)}">${foes.map((p) => av(p, 0)).join("")}</div>` : "");
  $("stage").append(e);
  const flat = "translateY(-50%) rotate(-2deg) ", box = e.querySelector(".beats"), [one, two] = e.querySelectorAll(".side");
  if (!STILL) {
    e.animate([{ transform: flat + "scale(1.04,0)" }, { transform: flat + "scale(1.04,1.1)", offset: 0.6 }, { transform: flat + "scale(1.04)" }], { duration: 260 });
    const slam = (side, from) => anim(side, [{ transform: `translateX(${from}vw) rotate(${from / 5}deg)` }, { transform: `translateX(${-from / 25}vw) scale(.92,1.08)`, offset: 0.6 }, { transform: "scale(1.06,.95)", offset: 0.8 }, { transform: "none" }], F.slam, { delay: 120, easing: "ease-out" });
    if (one) {
      slam(one, -70); slam(two, 70);
      anim(box, [{ transform: "scale(2.2)", opacity: 0 }, { transform: "scale(.94)", opacity: 1, offset: 0.7 }, { transform: "none" }], 300, { delay: 330, easing: "ease-in" });
      if (fell) e.querySelectorAll(".hero").forEach((h) => anim(h, [{ transform: "none", filter: "none" }, { transform: "rotate(7deg)", filter: "none", offset: 0.3 }, { transform: "translateY(20%) rotate(-24deg)", offset: 0.75 }, { transform: "translateY(4%) rotate(-16deg)" }], 620, { delay: 700, easing: "ease-in" }));
    }
  }
  if (more) { const first = Math.min(hero.length ? 1300 : 1000, ms * 0.45); await wait(first); beat(box); e.dataset.tone = then; await wait(ms - first); } else await wait(ms);
  if (!STILL) { e.animate([{ transform: flat + "scale(1.04)" }, { transform: flat + "scale(1.04,0)" }], { duration: F.out, easing: "ease-in", fill: "forwards" }); await wait(F.out); }
  e.remove();
}
// A thing thrown up with some spin: gravity and three bounces, worked out ahead as frames. It ends the right way up.
function tumble(a, b, unit, up, spin, bounce = 0.45) {
  const g = 22 * unit, floor = Math.max(b.y, a.y + 1), path = [];
  let t = 0, y = a.y, v = -up * unit, hits = 0, turn = 0, w = spin;
  while (hits < 3 && t < 3) {
    path.push([t, y, turn]);
    v += g / 60; y += v / 60; turn += w / 60; t += 1 / 60;
    if (y >= floor && v > 0) { y = floor; v *= -bounce; w *= 0.45; hits++; }
  }
  path.push([t, floor, turn]);
  const even = (Math.round(turn / 360) || Math.sign(spin)) * 360 / turn, z = b.size / a.size;
  return { ms: t * 1000, frames: path.filter((_, i) => i % 2 === 0 || i === path.length - 1).map(([u, h, r]) => ({ offset: u / t, transform: `translate(-50%,-50%) translate(${(b.x - a.x) * u / t}px,${h - a.y}px) rotate(${r * even}deg) scale(${1 + (z - 1) * u / t})` })) };
}
// The takeover: the crown comes loose, the old king tumbles off the throne, the new one jumps up and the crown hops onto their head.
async function usurp(e) {
  if (STILL) { await wait(300); return; }
  const from = spots[e.king], to = spots[e.heir], d = from.size, s = to.x < from.x ? 1 : -1, mid = "translate(-50%,-50%)", old = seat(e.king), heir = seat(e.heir), dx = from.x - to.x, dy = from.y - to.y;
  const c0 = { x: from.x + d * 0.4, y: from.y - d * 0.53, size: 1 }, c1 = { x: from.x + s * d * 0.95, y: from.y + d * 0.78, size: 1 }, crown = put("loose" + (e.seat ? " second" : ""), "", c0.x, c0.y), loose = tumble(c0, c1, d, 9, s * 500, 0.4), body = tumble(from, to, d, 8.5, -s * 820);
  crown.style.width = d * 0.72 + "px"; old.classList.add("nocrown");
  anim(crown, loose.frames.map((f) => ({ ...f, transform: f.transform + " rotate(24deg)" })), loose.ms, { fill: "both" });
  anim($("plate" + e.seat), [{ transform: mid }, { transform: mid + " rotate(-7deg)", offset: 0.25 }, { transform: "translate(-50%,260%) rotate(22deg)", opacity: 0 }], 650, { delay: 150, fill: "both", easing: "ease-in" });
  document.querySelectorAll(`.badge[data-seat="${e.king}"]`).forEach((b) => anim(b, [{ transform: "none" }, { transform: "translateY(160%) rotate(40deg)", opacity: 0 }], 500, { delay: 200, fill: "both", easing: "ease-in" }));
  old.style.zIndex = 9;
  anim(old, body.frames, body.ms, { fill: "both" });
  await wait(body.ms * 0.5);
  heir.style.zIndex = 9; heir.querySelector(".who").hidden = true;
  anim(heir, [{ transform: mid }, { transform: mid + " translateY(14%) scale(1.2,.75)", offset: 0.2 }, { transform: `${mid} translate(${dx * 0.6}px,${dy - d}px) scale(${d / to.size * 1.1})`, offset: 0.7 }, { transform: `${mid} translate(${dx}px,${dy}px) scale(${d / to.size * 1.12},${d / to.size * 0.84})`, offset: 0.92 }, { transform: `${mid} translate(${dx}px,${dy}px) scale(${d / to.size})` }], 720, { fill: "both", easing: "ease-in-out" });
  await wait(680);
  pillar(from); shake(7, 280); burst({ x: from.x, y: from.y + d * 0.5 }, "coin", 2 * T.coins, 1.3);
  await wait(Math.max(120, Math.max(body.ms * 0.5, loose.ms - body.ms * 0.5) - 680));
  anim(crown, [{ transform: `${mid} translate(${c1.x - c0.x}px,${c1.y - c0.y}px) rotate(24deg)` }, { transform: `${mid} translate(${(c1.x - c0.x) * 0.4}px,${-d * 0.9}px) rotate(-150deg)`, offset: 0.55, easing: "ease-in" }, { transform: mid + " rotate(24deg)" }], 460, { fill: "both", easing: "ease-out" });
  await wait(460);
}
function hail(p) {   // the new king settles, and the crowd hops
  anim(face(p), [{ transform: "scale(1.12,.86)" }, { transform: "scale(.95,1.07)", offset: 0.5 }, { transform: "none" }], 300);
  R.crowd(m).forEach((q, i) => anim(face(q), [{ transform: "none" }, { transform: "translateY(-26%) scale(.96,1.06)", offset: 0.4 }, { transform: "scale(1.06,.92)", offset: 0.8 }, { transform: "none" }], 400, { delay: i * 50, iterations: 2 }));
}

// --- the sign: the question, the hints, the bounties and the scores all hang on it, over the arena ---
const tip = (deg) => `perspective(700px) rotateX(${deg}deg)`;
// What the sign says, and the bounties hanging under it. It drops in if it was up, and turns over if it said something else: the old
// side tips away with its words still on it, and the new one swings up. Then new bounties drop from it one by one.
const hop = (is, from) => is.forEach((e, i) => anim(e, [{ translate: "0 -70%", scale: "1 1.3" }, { translate: "0 8%", scale: "1.15 .8", offset: 0.6 }, { translate: "0 0", scale: "1" }], 260, { delay: from + 24 * i, easing: "ease-out" }));   // the letters of a title land one after another
function sign(html, flags = "", cls = "") {
  const e = $("sign"), board = $("board"), up = e.classList.contains("up"), was = $("paper").innerHTML, hung = $("flags").innerHTML, next = document.createElement("div"), tall = board.offsetHeight, old = STILL || up ? null : board.cloneNode(true);
  $("turned")?.remove();
  next.innerHTML = flags;
  const same = next.innerHTML === hung;   // the same bounties stay up as they are
  $("paper").innerHTML = html; if (!same) $("flags").innerHTML = flags; e.className = cls; refit();
  const turns = $("paper").innerHTML !== was;
  if (STILL || (same && !turns)) return;
  if (turns) hop($("paper").querySelectorAll(".ask .ttl i, #moment .ttl i"), up || cls ? 200 : F.tip + 200);
  if (cls === "tall") {
    board.animate([{ clipPath: "inset(-30px -30px 90% -30px)" }, { clipPath: "inset(-30px)" }], { duration: 480, easing: "ease-out" });
    return;
  }
  if (up) e.animate([{ transform: "translate(-50%,-130%)" }, { transform: "translate(-50%,5%)", offset: 0.55 }, { transform: "translate(-50%,-3%)", offset: 0.78 }, { transform: "translate(-50%,0)" }], { duration: 620, easing: "ease-out" });
  else if (turns) {
    const back = document.createElement("div");
    back.id = "turned"; back.setAttribute("aria-hidden", "true"); back.inert = true; back.append(old); e.append(back);
    anim(old, [{ transform: tip(0), filter: "none" }, { transform: tip(-8), offset: 0.3 }, { transform: tip(90), filter: "brightness(.6)" }], F.tip, { easing: "ease-in", fill: "both" });
    brief(back, F.tip + 20);
    anim(board, [{ transform: tip(-90), filter: "brightness(.6)" }, { transform: tip(16), filter: "none", offset: 0.5 }, { transform: tip(-6), offset: 0.78 }, { transform: tip(0) }], F.back, { delay: F.tip, easing: "ease-out" });
    if (same && flags) anim($("flags"), [{ transform: `translateY(${tall - board.offsetHeight}px)` }, { transform: "none" }], F.back, { delay: F.tip * 0.6, easing: "ease-out" });
  }
  if (!same) [...$("flags").children].forEach((f, i) => anim(f, [{ transform: "translateY(-115%)" }, { transform: "translateY(9%)", offset: 0.6 }, { transform: "translateY(-4%)", offset: 0.82 }, { transform: "none" }], F.drop, { delay: (up ? 480 : F.tip + 260) + i * 130, easing: "ease-out" }));
}
const corner = (id = null) => { $("corner").innerHTML = id ? ic(id) : ""; };   // the badge on the sign's corner
const raise = () => { $("sign").className = "up"; $("paper").innerHTML = $("flags").innerHTML = ""; corner(); hand(); };
// What the person does goes at the bottom of the screen.
function hand(html = "", kind = "strip throw") {   // "strip" is blue, for saving ideas; "bare" has nothing to tap
  $("hand").innerHTML = html; $("hand").className = html ? kind : "";
  if (html && !STILL) $("hand").animate([{ transform: "translateY(60%)" }, { transform: "none" }], { duration: 220, easing: "ease-out" });
  refit();
}
// The hourglass on the sign's corner: the sand and the number run with the clock. `left` is 1 to 0, null when nothing is timed;
// `ms` is what is really left. Near the end it turns red and rattles.
function timer(left = null, ms = 0, hurry = false) {
  const e = $("timer"), n = Math.max(0, Math.ceil(ms / 1000));
  e.hidden = left === null;
  e.style.setProperty("--t", Math.max(0, left || 0)); e.classList.toggle("low", hurry && n <= 5);
  if ($("secs").textContent !== String(n)) $("secs").textContent = n;
}
// A badge comes up big in the middle, then flies to where it stays: the sign's corner or beside a throne.
async function splash(id, name, to) {
  const e = document.createElement("div");
  e.id = "splash"; e.innerHTML = `${ic(id)}${title(name, "", "")}`; e.setAttribute("role", "status");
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
// `text` says in full sentences what is about to happen, under a picture of it (`html`). With `gate` it stays until everyone has tapped, or the time to read runs out.
async function moment({ art = "", title: name, text = "", html = "", gate = false, ms = 2800 }) {
  const was = $("corner").innerHTML;
  if (art) corner(art);
  sign(`<div id="moment" ${gate ? `role="dialog" aria-label="${esc(name)}"` : 'role="status"'}>${html}${beats(title(name, "", ""), text && say(text))}</div>`);
  const box = $("moment").querySelector(".beats"), first = text ? 1400 : 0;   // its name, then what it does in the same spot
  hand(gate ? '<button id="gotit" class="go">Got it</button>' : "");
  if (gate) {
    const done = clock(R.N.readSecs, lockTimes(m.score.map((_, p) => p), R.N.readSecs), true);
    $("gotit").addEventListener("click", () => { $("gotit").disabled = true; $("gotit").textContent = "Waiting for the others"; waiting?.(); });
    $("gotit").focus({ preventScroll: true });
    wait(first).then(() => beat(box.isConnected ? box : null));
    await done;
    unready(); hand();
  } else { await wait(first); beat(box); await wait(ms); }
  $("corner").innerHTML = was;
}

// --- what hangs on the sign, and what the person types ---
const ASKS = { start: (x) => `Starts with ${x.toUpperCase()}`, words: (x) => (x === 2 ? "Two words" : "One word"), double: () => "Double letter", short: (x) => `${x} letters or less`, long: (x) => `${x}+ letters`, parity: (x) => (x ? "Odd length" : "Even length"), rare: () => "Rare answer" };
const askText = (b) => ASKS[b.kind](b.x);
// Its picture. The letter to start with and a single word are drawn here, because the drawings can't know them.
// What each curse and power is called. An upgrade has no name: its sentence (`UPS`) is all there is to know.
const CALLED = {
  letter: "Forbidden runes", must: "Chained runes", hurry: "Borrowed time", mouth: "Town crier", lips: "Open secret", ammo: "Full quiver", strict: "Slim pickings",
  shield: "Royal guard", whisper: "Court whispers", pick: "Royal decree", double: "King's ransom", bet: "High stakes", steel: "Iron jaw", leech: "Bloodsucker", clock: "Swift justice", armor: "Thick skin", heal: "Second wind",
  slayer: "Kingslayer", underdog: "Comeback", quest: "Secret quest"
};
const askPic = (b) => (b.kind === "start" ? boxes(`${b.x}__`) : b.kind === "words" && b.x === 1 ? '<i class="one"></i>' : ic("word-" + ({ words: "two", parity: b.x ? "odd" : "even" }[b.kind] || b.kind)));
// What an upgrade adds, said in full. `like` is an answer that would have earned it on the last question everyone saw, so
// nothing about the next one shows.
const UPS = {
  common: (n, x, like) => `Your answer gets ${n} if it's common${like}`, deep: (n, x, like) => `Your answer gets ${n} if it isn't common${like}`,
  piece: (n, x, like) => `Your answer gets ${n} if it has ${x.toUpperCase()} in it${like}`, words: (n, x, like) => `Your answer gets ${n} if it's two words or more${like}`,
  long: (n, x, like) => `Your answer gets ${n} if it has 10 letters or more${like}`, greedy: (n) => `Your answer gets ${n} if it fits a bounty`, sharp: (n) => `You get ${n} more when you guess the king's answer`
};
let seenList = null;   // that question's answers
function upText(u, times = 1) {
  const like = ["greedy", "sharp"].includes(u.id) ? null : seenList?.find(([text], i) => text.length <= 14 && R.UPGRADES[u.id].on(m, seenList, i, u.x))?.[0];
  return UPS[u.id]("+" + pt(R.UPGRADES[u.id].more * times), u.x, like ? `, like ${like}` : "");
}
// The same about another player.
const upTextOf = (p, u) => (p === me ? upText(u, R.worth(m)) : upText(u, R.worth(m)).replace(/^Your/, "Their").replace(/^You get/, "They get").replace("when you", "when they"));
const nextWorth = () => (m.twists[m.round + 1] === "last" ? R.N.last : 1);   // a perk is picked in the break, for the round after it
const betText = () => `Will ${R.alike(m)} or more players throw the same word?`;
// A perk as the king wears it this round. A picked question shows itself.
const perkText = (k) => (k.perk === "shield" ? `${name(k.shield)}'s words can't hurt you` : k.perk === "bet" ? `You bet that ${R.alike(m)} or more players ${k.bet ? "will" : "won't"} throw the same word` : PERKS[k.perk]());
const caps = (letters) => letters.map((c) => c.toUpperCase()).join(", ");
const QUESTS = { long: "12+ letters", short: "4 letters or less", rare: "Not common", twin: "Match someone", solo: "2 nobody else has", letter: "2, same first letter" };
// The quests in full, for whoever has to do one.
const GOALS = { long: "one of your words has 12 letters or more", short: "one of your words has 4 letters or less", rare: "one of your words isn't common", twin: "someone else throws the same word as you", solo: "nobody else throws any of your words", letter: "2 of your words start with the same letter" };
const goal = () => `You get +${pt(R.N.quest * R.worth(m))} if ${GOALS[m.quests[me]]}`;
const slayerText = (who = "you") => `If ${who} guess the king's answer and the king gets knocked out, ${who} can take the throne for +${pt(R.N.slayer)}`;
const comeback = (p) => `Every word ${p === me ? "you" : "they"} throw gets +${pt(m.under[p] * R.worth(m))}`;
const PERKS = {
  shield: () => "Pick one player, and their words can't hurt you", whisper: () => "You get shown 3 uncommon answers you could use", pick: () => "You choose the next question", double: () => "If your answer fits a bounty you get paid for it twice, but so does anyone who guesses you",
  bet: () => `Bet on whether ${R.alike(m)} or more players throw the same word, and get +${pt(R.N.bet * nextWorth())} if you're right`, steel: () => "Words that fit the bounty you trapped can't hurt you", leech: () => "Words that fit the bounty you trapped heal you",
  clock: () => "Everyone else gets half the time to write", armor: () => `Every word does ${pt(R.N.armor)} less damage to you`, heal: () => `You get ${100 * R.N.heal}% of your health back`
};
const pays = (b, k = null) => "+" + pt((b.pay + (k?.perk === "double" ? b.once : 0)) * R.worth(m));   // what a bounty adds, for one king or for anyone
// The two bounties, hanging under the sign: what it takes, and what it pays.
const flags = ({ k = null, maybe = false } = {}) => m.bounties.map((b, i) => `<div class="flag" data-b="${i}"><span class="top">${askPic(b)}<b>${pays(b, k)}</b></span><span class="what">${esc(askText(b))}</span>${maybe ? `<i class="maybe" role="img" aria-label="Maybe trapped">${ic("trap")}?</i>` : ""}</div>`).join("");
// The same two in the strip, to pick one with a tap. `kind` is "trap" for open jaws.
const baits = (kind, attr, k = null, more = () => "") => `<div class="traps">${m.bounties.map((b, i) => `<button type="button" class="${kind}" ${attr(i)}><i></i><span class="pic">${askPic(b)}</span><span>${esc(askText(b))}</span><b>${pays(b, k)}</b>${more(b)}</button>`).join("")}</div>`;
const question = (more = "") => `<h2 class="ask">${esc(C.ask[m.topic])}</h2>${more}`;
// Your own bonuses, in the strip where you type: a banner each with its name on it, which lights up when the typed word earns it.
const TAGS = { underdog: "Comeback", slayer: "Slayer", deep: "Uncommon", greedy: "Bounty", words: "2 words", common: "Common", long: "10+", sharp: "Guess" };
const banner = (id, tag, pts, label, data = "", cls = "") => `<button type="button" class="${cls}" data-seat="${me}"${data} aria-label="${esc(`${CALLED[id] ? CALLED[id] + ": " : ""}${label}`)}">${sm(id)}<span>${esc(tag)}</span><em>+${pt(pts)}</em></button>`;
function gear() {
  if (m.twist === "strike") { const king = R.isKing(m, me); return `<div class="bon">${banner("strike", king ? "Each player you find" : "If they don't find you", king ? R.N.caught : R.N.safe, `${king ? "Each player you find" : "If they don't find you"} +${pt(king ? R.N.caught : R.N.safe)}`, "", "wide")}</div>`; }
  const x = R.worth(m), ups = m.upgrades[me], many = ups.length > 4, all = [
    ...(m.quests[me] ? [banner("quest", many ? "Quest" : QUESTS[m.quests[me]], R.N.quest * x, goal(), ' data-q="1"', many ? "" : "wide")] : []),
    ...(m.under[me] ? [banner("underdog", TAGS.underdog, m.under[me] * x, comeback(me), ' data-w="1"')] : []), ...(m.low.includes(me) ? [banner("slayer", TAGS.slayer, R.N.slayer, slayerText())] : []),
    ...ups.map((u, i) => banner(u.id, u.id === "piece" ? u.x.toUpperCase() : TAGS[u.id], R.UPGRADES[u.id].more * x, upText(u, x), ` data-u="${i}"`))];
  return all.length ? `<div class="bon">${all.join("")}</div>` : "";
}
// Whether adding this word does your quest. Two of the quests depend on what others throw, so nobody can tell yet.
const questing = (into, i) => { const id = m.quests?.[me]; return !!id && !["twin", "solo"].includes(id) && !R.QUESTS[id].done(list, into, into) && R.QUESTS[id].done(list, [...into, i], [...into, i]); };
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
      timer((end - now) / (secs * 1000 * pace), end - now, !calm);
      if (now >= end || locked === all) { waiting = null; timer(); ok(); } else setTimeout(tick, 60);
    };
    tick();
  });
}
// The throwing: the clock runs, and the hints come out evenly along it. It ends when everyone is ready. Once the person has
// nothing left to do, the rest runs four times as fast: the bots are only pretending to think.
function volley(plans, draft, move, mineK) {
  const id = live, total = R.stages(m), secs = R.writeSecs(m) * 1000 * pace, step = secs / (total + 1);
  const ready = Object.fromEntries(Object.entries(plans).map(([p, at]) => [p, (at[at.length - 1] + 0.25 + 0.5 * Math.random()) * step]));
  const done = () => (mineK ? move.trap !== undefined && move.queue.length >= move.need - mineK.letters.length : draft.ready && (m.twist !== "tale" || m.kings.every((_, j) => typeof draft.calls[j] === "boolean")));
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
        for (const b of document.querySelectorAll("#words [data-i]")) b.classList.toggle("out", rules(+b.dataset.i));
      }
      const inNow = Object.keys(ready).filter((p) => t > ready[p]);
      for (const p of inNow) seat(p)?.classList.add("ready");
      seat(me)?.classList.toggle("ready", mine);
      timer(1 - t / secs, secs - t, true);
      if (t >= secs || (mine && inNow.length === Object.keys(ready).length)) { timer(); ok(); } else setTimeout(tick, 60);
    };
    tick();
  });
}
const lockTimes = (players, secs) => Object.fromEntries(players.filter((p) => p !== me).map((p) => [p, (0.2 + 0.4 * Math.random()) * secs * 1000 * pace]));   // looks only: when a bot's dot lights up
// What is wrong with a word, over the row above the text box. `miss`: it isn't on the list, so the player can say it should be.
function oops(text = "", miss = false) {
  if (!$("oops")) return;
  $("oops").textContent = text;
  if (!miss) return;
  $("oops").insertAdjacentHTML("beforeend", '<button type="button" id="miss">Report it</button>');
  $("miss").addEventListener("click", () => { $("oops").textContent = "Reported, thanks"; });
}
// The row over the text box: words saved or thrown. What the game has to say about the word being typed covers it.
const shelf = (html = "") => `<div class="mid"><div class="words-in">${html}</div><p id="heard" role="status"></p><p id="oops" role="alert"></p></div>`;
const THERE = "is already there";
// A text box for one answer. `check` gives the reason a word can't be used. What the typed word fits lights up as it is typed.
// `price` gives what the button adds and the kings who can't be hiding it. `into`: the words already in, before the typed one.
// `ready`: what an empty box's button does once every throw has a word, or null.
function box(label, button, check, lock, price = null, into = () => [], ready = () => null) {
  const face = `${button === "Save" ? '<img src="art/quill.svg" alt="">' : ""}${esc(button)}`;
  $("hand").insertAdjacentHTML("beforeend", `<form class="type"><div class="typed"><input id="word" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" aria-label="${esc(label)}" placeholder="${esc(label)}"><span id="cant"></span></div><button id="send" class="go${button === "Save" ? " save" : ""}">${face}</button></form>`);
  const light = () => {
    if ($("word").disabled) return;
    const text = R.norm($("word").value), i = R.find(list, text), why = i >= 0 ? check(i) : null, good = i >= 0 && !why, u = good && !R.isKing(m, me) ? R.boost(m, me, list, i) : null;   // of your upgrades only the best one counts
    const on = ({ dataset: d }) => good && !!(d.b ? R.fits(m.bounties[d.b], list, i) : d.m ? text.includes(d.m) : d.q ? questing(into(), i) : d.u ? m.upgrades[me][d.u] === u : d.w);
    document.querySelectorAll("#game .flag, #game .badge, .bon button").forEach((e) => { e.classList.toggle("on", on(e)); e.classList.toggle("broken", [...(e.dataset.l || "")].some((c) => text.includes(c))); });
    document.querySelectorAll("#hand [data-i]").forEach((e) => e.classList.toggle("dupe", why === THERE && +e.dataset.i === i));
    const { tag = "", cant = [] } = price && good ? price(i) : {};
    $("word").classList.toggle("no", !!why); $("send").classList.toggle("no", !!why);
    $("send").innerHTML = why === THERE ? "Already there" : !text && ready() ? "Ready" : face + (tag ? `<b>${tag}</b>` : "");
    oops(why && why !== THERE ? `${word(i)} ${why}` : "");
    $("heard").innerHTML = good && R.norm(word(i)) !== text ? `Counts as <b>${esc(word(i))}</b>` : "";
    $("cant").innerHTML = cant.map((k) => `<i class="cant" role="img" aria-label="Not ${esc(name(k.p, true))}'s answer">${av(k.p, 34, true)}</i>`).join("");
  };
  $("word").addEventListener("input", light);
  $("hand").querySelector("form").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const text = $("word").value.trim(), i = R.find(list, text);
    if (i >= 0 && !check(i)) { $("word").value = ""; light(); lock(i); return; }
    if (!text && ready()) { ready()(); return; }
    $("word").select();
    if (!text) anim($("word"), [0, -6, 6, -4, 4, 0].map((x) => ({ transform: `translateX(${x}px)` })), 260); else if (i < 0) oops(`"${text}" isn't on the list`, true);
  });
  focus();
}
const focus = () => { if (matchMedia("(hover:hover)").matches) $("word").focus({ preventScroll: true }); };
// A word on the strip, stuck on a dart. The tap that comes with it takes it back or, for a word that waits its turn, throws it.
const dart = (i, on, cls = "") => `<button type="button" class="used${on ? "" : " wait"}${cls}" data-i="${i}" aria-label="${on ? "Take back" : "Put in"} ${esc(word(i))}"><span>${esc(word(i))} ${on ? "×" : "+"}</span></button>`;
const spareDarts = (n) => rep(Math.max(0, n), () => '<i class="dart" role="img" aria-label="A throw left"></i>');
// A strike's words, one after another. `into` holds them, so whatever is in when time runs out still counts.
function askWords(into, n, label, button) {
  hand(gear() + shelf('<div id="words"></div>'));
  const show = () => {
    const full = into.length >= n;
    $("words").innerHTML = into.map((i) => dart(i, true)).join("") + (button === "Throw" ? spareDarts(n - into.length) : "");
    $("words").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { into.splice(into.indexOf(+b.dataset.i), 1); show(); }));
    lockBox(full, button === "Throw" ? "All thrown" : "Hidden");
  };
  box(label, button, (i) => (into.includes(i) ? THERE : null), (i) => { into.push(i); show(); if (into.length >= n) waiting?.(); });
  show();
}
// Closes the text box with `text` on its button, or opens it again.
function lockBox(on, text) {
  if ($("word").disabled !== on) { $("word").disabled = on; if (!on) focus(); }
  $("send").disabled = on; $("send").classList.toggle("no", on);
  if (on) { $("send").textContent = text; $("heard").textContent = $("cant").textContent = ""; oops(); } else $("word").dispatchEvent(new Event("input"));
}
// The crowd's words, the same while the king hides and once the throwing starts. `draft.all` is every word written down and
// `draft.is` the ones that fly: the newest word goes in, and past the round's throws the oldest one in steps out and waits.
const WORDS = 8;
function askDraft(draft, label, button) {
  const n = m.throws, throwing = button === "Throw", left = () => (draft.is.length < n ? draft.is : draft.is.slice(1)), chip = (i, on) => dart(i, on, rules(i) ? " out" : "");
  const show = () => {
    $("words").innerHTML = draft.is.map((i) => chip(i, true)).join("") + spareDarts(n - draft.is.length) + draft.all.filter((i) => !draft.is.includes(i)).map((i) => chip(i, false)).join("");
    $("words").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { const i = +b.dataset.i; draft.ready = false; if (draft.is.includes(i)) { draft.is.splice(draft.is.indexOf(i), 1); show(); } else put(i); }));
    lockBox(draft.ready, "Ready");
  };
  const put = (i) => {
    thrownAt[i] = stage;
    draft.is.splice(0, Infinity, ...left(), i);
    if (!draft.all.includes(i)) draft.all.push(i);
    if (draft.all.length > WORDS) draft.all.splice(draft.all.findIndex((x) => !draft.is.includes(x)), 1);
    show();
  };
  hand(gear() + shelf('<div id="words"></div>'), throwing ? undefined : "strip");
  box(label, button, (i) => (draft.is.includes(i) ? THERE : null), put, (i) => dmg(i, left()), left, () => (throwing && draft.is.length >= n ? () => { draft.ready = true; show(); } : null));
  show();
}
// What a word is worth to its thrower, and the kings who can't be hiding it.
const dmg = (i, into = []) => ({ tag: `+${pt((R.damage(m, me, list, i) + (questing(into, i) ? R.N.quest : 0)) * R.worth(m))}`, cant: m.kings.filter((k) => R.problem(m, k, list, i) || ruled(k, i)) });
const clueText = (c) => (c.kind === "start" ? `My answer starts with ${c.x.toUpperCase()}` : `My answer has ${c.x} letters`);
const clueShort = (c) => (c.kind === "start" ? `Starts with ${c.x.toUpperCase()}` : `Has ${c.x} letters`);
// What everyone knows of a hidden answer: a line for each letter, filled in as the hints come.
let judged = [];   // the person's calls on the clues in a tall tale
let stage = 0, thrownAt = {};   // hints out so far this round, and how many were out when each of the person's words was thrown
const boxes = (shape) => `<span class="shape" style="--n:${Math.max(...shape.split(" ").map((w) => w.length))}" role="img" aria-label="${esc([...shape].map((c) => (c === "_" ? "blank" : c === " " ? "space" : c)).join(", "))}">${shape.split(" ").map((w) => `<span>${[...w].map((c) => `<i class="${c === "_" ? "" : "got"}">${c === "_" ? "" : esc(c.toUpperCase())}</i>`).join("")}</span>`).join("")}</span>`;
const ruled = (k, i) => { const x = R.seen(k, list); return !!x && !R.matches(x, word(i)); }, rules = (i) => m.kings.every((k) => ruled(k, i));   // the hints rule this word out
// Each king with the hints about them, and what guessing them adds: it drops one step with every hint, so all the steps show.
// Only this part changes when a hint comes, so typing isn't lost.
function clueBoard() {
  if (!$("hints")) return;
  $("hints").innerHTML = m.kings.map((k, j) => { const x = R.seen(k, list), n = R.hints(m, k, x ? list : null); return `<div>${m.kings.length > 1 ? av(k.p, 36, true) : ""}${k.clue ? `<span class="told">${esc(clueShort(k.clue))}<b class="${judged[j] ? "good" : "bad"}">${judged[j] ? "True" : "Lie"}</b></span>` : x ? boxes(x) : wd("?")}<span class="ladder" role="img" aria-label="Guess it for ${pt(R.N.crit[k.hinted] * R.worth(m))} more">${rep(n + 1, (i) => num("+" + pt(R.N.crit[i] * R.worth(m)), i < k.hinted ? "past" : i === k.hinted ? "now" : ""))}</span></div>`; }).join("");
}
function askThrows(draft) {
  const two = m.kings.length > 1;
  judged = draft.calls;
  sign(question('<div id="hints"></div>'), flags({ maybe: true }));
  askDraft(draft, two ? "Their answer?" : `${name(m.kings[0].p)}'s answer?`, "Throw");
  clueBoard();
}
// Tall tale: first each clue is judged, true or a lie. Then `then` shows the throwing.
function askCall(draft, then) {
  sign(title(m.kings.length > 1 ? "Are they lying?" : `Is ${name(m.kings[0].p)} lying?`));
  hand(m.kings.map((k, j) => `<div class="call" data-k="${j}" role="group" aria-label="${esc(name(k.p))}'s clue">${av(k.p, 40, true)}<span>${esc(clueShort(k.clue))}</span><button type="button" data-c="1">True</button><button type="button" data-c="0">Lie</button></div>`).join(""));
  $("hand").querySelectorAll("[data-c]").forEach((b) => b.addEventListener("click", () => {
    draft.calls[b.parentNode.dataset.k] = b.dataset.c === "1"; b.parentNode.querySelectorAll("[data-c]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    if (m.kings.every((_, j) => typeof draft.calls[j] === "boolean")) then();
  }));
}
// While the king hides, the crowd already writes its words down.
function askIdeas(draft) {
  sign(question(), flags());
  askDraft(draft, "What could it be?", "Save");
}
// The king's turn: hide, and in a tall tale the clue. The trap comes while the crowd throws.
function askHide(k, move, then) {
  const tips = k.perk === "whisper" ? (move.tips ??= R.whisper(m, k, list)) : [], lock = (i) => { move.answer = i; then(); };
  sign(question(), flags({ k }));
  hand(shelf(tips.length ? ic("whisper") + tips.map((i) => `<button type="button" class="note" data-tip="${i}">${esc(word(i))}</button>`).join("") : ""));
  $("hand").querySelectorAll("[data-tip]").forEach((b) => b.addEventListener("click", () => lock(+b.dataset.tip)));
  box("Your secret answer", "Hide it", (i) => R.problem(m, k, list, i), lock, (i) => {
    const pay = m.bounties.reduce((n, b) => n + (R.fits(b, list, i) ? b.pay + (k.perk === "double" ? b.once : 0) : 0), 0) * R.worth(m);
    return { tag: pay ? `+${pt(pay)}` : "" };
  });
}
const hiding = (move) => `<div class="mine">${letters(word(move.answer))}</div>`;
// While the crowd throws: the king puts letters in line to give away, one a hint, and traps one of the two bounties with a tap.
function askTrap(k, move) {
  const icon = ["steel", "leech"].includes(k.perk) ? k.perk : "trap", need = Math.min(Math.max(0, R.hints(m, k) - 1), Math.max(0, R.hidden(k, list).length - 1));
  move.queue = []; move.need = need;
  sign(title("Trap a bounty") + (need ? "" : hiding(move)));
  hand(`${need ? `<p class="do">${ic("hint")}Give away ${need > 1 ? `${need} letters` : "a letter"}</p><div id="mine-word"></div>` : ""}${baits("trap", (i) => `data-t="${i}" aria-pressed="false"`, k, (b) => (R.fits(b, list, move.answer) ? av(me, 34, true) + aloud("Your answer fits") : ""))}${k.dared ? "" : `<button type="button" class="dare" id="dare" aria-pressed="false">${ic("dare")}<span class="what"><b>All in</b>${say("This round pays you double if nobody guesses you, and nothing if someone does")}</span></button>`}`);
  giveaway(k, move);
  $("dare")?.addEventListener("click", () => { move.dare = !move.dare; $("dare").setAttribute("aria-pressed", move.dare); });
  $("hand").querySelectorAll("[data-t]").forEach((b) => b.addEventListener("click", () => {
    move.trap = +b.dataset.t;
    $("hand").querySelectorAll("[data-t]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    sign(question(`<p class="do">${ic(icon)}Each word it catches ${num(`+${pt(R.N.trap[0] * R.worth(m))}`, "good")}</p>`));
    waiting?.();
  }));
}
// A trap closes on a bounty.
function shut(flag, icon = "trap") {
  flag.insertAdjacentHTML("beforeend", `<span class="jaws">${ic(icon, "Trapped")}</span>`);
  if (!STILL) flag.lastChild.animate([{ transform: "translate(-50%,-50%) scale(2.4) rotate(-30deg)", opacity: 0 }, { transform: "translate(-50%,-50%) scale(.85)", offset: 0.6 }, { transform: "translate(-50%,-50%)" }], { duration: 340 });
}
// The king's own answer, a box a letter. The ones without a card are out; numbered ones are next in line.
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
  sign(title("What do you tell them?") + hiding(move));
  hand(`<div class="clues">${move.clues.map((c, i) => `<button type="button" data-clue="${i}">${num(c.real ? "True" : "Lie", c.real ? "good" : "bad")}<span>${esc(clueShort(c))}</span></button>`).join("")}</div>`);
  $("hand").querySelectorAll("[data-clue]").forEach((b) => b.addEventListener("click", () => { move.clue = move.clues[+b.dataset.clue]; $("hand").querySelectorAll("[data-clue]").forEach((x) => x.setAttribute("aria-pressed", x === b)); waiting?.(); }));
}

// --- the reveal ---
let said = [];   // this round's words by player, for the board after it: [{ i, kind }]
const add = (p, why, pts) => { if (pts) tally[p][why] = (tally[p][why] || 0) + pts; };
const bubble = ({ x, y, size }, html, cls) => { const e = put("bubble " + cls, html, 0, y - size * 0.62), half = e.offsetWidth / 2 + 4; e.style.left = Math.max(half, Math.min(spots.W - half, x)) + "px"; return e; };
const nudge = (p) => { if (!STILL && p !== null) seat(p).animate([{ transform: "translate(-50%,-50%)" }, { transform: "translate(-50%,-50%) scale(1.35)", offset: 0.4 }, { transform: "translate(-50%,-50%) scale(1.15)" }], { duration: 420 }); };
function theatre(on, next = "") {   // next: a taller sign that comes up while words fly. The kings already sit clear of it, as far as a small phone has room
  if (on) { unready(); hand(); }
  if (next) { const now = $("paper").innerHTML; $("paper").innerHTML = next; lid = Math.min(hangs(), spots.H * 0.36); $("paper").innerHTML = now; }
  draw(); moving = on; lid = 0;
}
// A king's words as they throw them back, big, at the bottom.
function entry(p) {
  hand(`<div id="log" aria-live="polite"><div class="line now">${av(p, 52, true)}<div><span class="by">${esc(name(p))}</span><div class="words"></div></div></div></div>`, "bare");
  const line = $("log").querySelector(".words");
  return (text) => {   // the word first; what it did is told once it has landed
    line.insertAdjacentHTML("beforeend", `<span class="w">${esc(text)}</span>`);
    const w = line.lastChild;
    return (kind, tag) => { w.className = "w " + kind; w.insertAdjacentHTML("beforeend", tag); };
  };
}
// What became of a word, in marks big enough to read at a glance: its points, the trap, and how many threw it.
const mark = (text, cls = "") => `<b class="${cls}">${text}</b>`;
const kindOf = (w) => (w.kind === "crit" ? "crit" : w.hits.some((h) => h.caught) ? "trap" : w.kind);
// The rack: every word of the round at once, each with the faces of whoever wrote it, under the thrones. The text is as big as
// fits. When the words don't fit beside the crowd, they take its place, and fly from the rack instead of from their thrower.
const throwers = (v, masked) => (masked ? (v.by.length > 1 ? rep(Math.min(5, v.by.length), () => '<i class="nobody">?</i>') : "") : v.by.slice(0, 5).map((b) => who(b.p, 0)).join("")) + (v.by.length > 5 ? `<b>+${v.by.length - 5}</b>` : "");
function rack(all, masked) {
  const { W, H, wide } = spots, crowd = R.crowd(m).map((p) => spots[p]), top = Math.max(...spots.thrones.map((t) => t.bar.y)) + 22, [big, small, least] = T.text;
  const e = put("rack", all.map((v) => `<span class="w${v.by.some((b) => b.p === me) ? " mine" : ""}"><i class="from">${throwers(v, masked)}</i><span>${esc(word(v.i))}</span></span>`).join("") || '<span class="w none">Nothing</span>', W / 2, H - 10);
  e.setAttribute("role", "group"); e.setAttribute("aria-label", "Everyone's words"); e.setAttribute("aria-live", "polite");
  const fits = (width, height, to) => { e.style.width = width + "px"; for (let px = big; px >= to; px--) { e.style.fontSize = px + "px"; if (e.offsetHeight <= height && e.scrollWidth <= e.clientWidth) return true; } return false; };
  const beside = wide ? [2 * Math.min(...crowd.map((s) => Math.abs(s.x - W / 2) - s.size / 2)) - 24, H - 10 - top] : [W - 16, H - 10 - Math.max(...crowd.map((s) => s.y + s.size / 2)) - 28], walled = !fits(...beside, small);
  if (walled) {   // never over the health bars: with many long words on a small phone the rack packs tighter, then the text goes on shrinking
    const room = [Math.min(W - 16, 1180), H - 10 - top];
    $("stage").classList.add("walled");
    if (!fits(...room, least)) { e.classList.add("tight"); fits(...room, 1); }
  }
  if (!STILL) [...e.children].forEach((w, i) => anim(w, [{ transform: "translateY(60%) scale(.6)", opacity: 0 }, { transform: "translateY(-8%) scale(1.06)", opacity: 1, offset: 0.7 }, { transform: "none" }], 260, { delay: Math.min(30, 600 / all.length) * i }));
  return { all, tiles: [...e.children], walled, down: () => { e.remove(); $("stage").classList.remove("walled"); } };
}
const answers = () => `<div id="both">${m.kings.map((k) => `<div class="pics">${av(k.p, 60, true)}${letters(word(k.answer))}</div>`).join("")}</div>`;
const DOTS = '<span class="soon" aria-hidden="true"><i>.</i><i>.</i><i>.</i></span>';   // something is about to be told
async function drum() {   // the wait before the answer, then only the answer, a letter at a time, then the trap springs
  sign(title(m.kings.length > 1 ? "The answers are" : "The answer is", DOTS), flags());
  $("stage").classList.add("tense");
  for (const k of m.kings) if (k.dare) await shout(k.p === me ? "You're all in" : "The king is all in", say(`This round pays ${k.p === me ? "you" : "them"} double if nobody guesses it, and nothing if someone does`), "crown", 4600, { hero: [k.p] });
  await wait(1500);
  $("stage").classList.remove("tense");
  sign(answers(), flags());
  for (const row of $("both").children) { const all = [...row.querySelectorAll(".ttl i")]; all.forEach((x, i) => anim(x, [{ transform: "translateY(-60%) scale(.3)", opacity: 0 }, { transform: "translateY(6%) scale(1.15)", opacity: 1, offset: 0.65 }, { transform: "none" }], 240, { delay: F.tip + 240 + Math.min(80, 800 / all.length) * i })); }
  await wait(1500);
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
// Everything thrown, one word at a time. Players who wrote the same word throw it together, and its numbers are for all of them.
async function show(events, { all, tiles, walled, down }) {
  const masked = m.twist === "masks", q = pacing(all), one = R.N.trap[0] * R.worth(m), sprung = m.kings.map(() => 0);   // masked: who threw what waits for the guessing. sprung: what each king's trap has shown so far
  for (const [n, v] of all.entries()) {
    const tile = tiles[n], box = tile.getBoundingClientRect(), stage = $("stage").getBoundingClientRect(), racked = walled || masked, together = v.by.length > 1;
    const spot = racked || together ? { x: box.left - stage.left + box.width / 2, y: box.top - stage.top + box.height / 2, size: box.height } : spots[v.by[0].p];
    const targets = m.kings.flatMap((k, j) => {
      const hits = v.by.map((b) => b.w.hits[j]).filter((h) => h.kind !== "past");   // it doesn't fly at a new king it can't reach
      if (!hits.length) return [];
      const open = hits.filter((h) => h.kind !== "shield"), caught = hits[0].caught, kind = open.length ? open[0].kind : "shield";
      return { p: k.p, kind, land: (side) => {
        if (open.length < hits.length) pop(k.p, hits[0].guess ? "Got them, but shielded!" : "Shielded!", hits[0].guess ? "hit" : "");
        if (kind === "word" || kind === "crit") hurt(k, { kind, pts: open.reduce((s, h) => s + h.pts, 0), left: open.at(-1).left, last: open.some((h) => h.last) }, side, { b: 2, x: 3 }[size(v)] || 1);
        if (!caught) return;   // the king is paid for a trapped word, up to a limit, whether it hurts or not
        if (kind !== "trap") setTimeout(() => jaws(spots[k.p].x - side * spots[k.p].size * 0.62, spots[k.p].y, spots[k.p].size * 0.72), 60);
        const pay = Math.min(k.trapPts - sprung[j], one * hits.length);
        if (pay > 0) { sprung[j] += pay; pop(k.p, "+" + pt(pay), "", -side); }
      } };
    });
    await toss(spot, [...(racked || together ? [tile] : []), ...(racked ? [] : v.by.map((b) => face(b.p)))], targets, word(v.i), size(v), { q, together, faces: racked || together ? throwers(v, masked) : "", gone: () => tile.classList.add("gone") });
    tile.classList.replace("gone", v.by.map((b) => kindOf(b.w)).find((id) => id !== "shield") || "shield");
    tile.insertAdjacentHTML("beforeend", `<b class="tag">${v.pts ? "+" + pt(v.pts) : 0}</b>`);
    if (v.by[0].w.hits.some((h) => h.caught)) await wait(T.bite * q);
  }
  for (const [j, k] of m.kings.entries()) {   // a Bloodsucker king drinks once, after every word
    const up = k.health - (all.at(-1)?.by.at(-1).w.hits[j].left ?? k.health);
    if (up <= 0) continue;
    mend(k, up);
    await wait(900);
  }
  await wait(1200);
  down();
  if (masked) await whoThrew(events);
  for (const e of events) {   // the crowd is back: what each of them made
    if (e.pts + e.questPts) pop(e.p, "+" + pt(e.pts + e.questPts));
    add(e.p, "quest", e.questPts);
    add(e.p, e.words.some((w) => w.kind === "crit") ? "guessed the king" : "damage", e.pts);
  }
  await wait(1100);
  if (m.twist === "tale") for (const [j, k] of m.kings.entries()) {
    const right = events.filter((e) => e.calls[j]), one = R.N.call * R.worth(m);
    for (const e of right) { pop(e.p, "+" + pt(one)); add(e.p, "called it", one); }
    if (k.foolPts) pop(k.p, "+" + pt(k.foolPts));
    await shout("The clue was...", (k.clue.real ? "True!" : "A lie!") + pics("", mates(right.map((e) => e.p)), num(right.length ? "+" + pt(one) : "Nobody knew")), "crown", 3400, { hero: [k.p], then: k.clue.real ? "good" : "" });
  }
  for (const k of m.kings) {
    if (k.copyPts + k.betPts) pop(k.p, "+" + pt(k.copyPts + k.betPts));
    add(k.p, "trap", k.trapPts); add(k.p, "matched words", k.copyPts); add(k.p, "bet", k.betPts); add(k.p, "fooled them", k.foolPts); add(k.p, "still king", k.kept); add(k.p, "bounty", k.won); add(k.p, "all in", k.darePts);
    said[k.p].push({ i: k.answer, kind: "secret", said: k.found ? "Guessed!" : "Answer" });
  }
  const lost = m.kings.filter((k) => !k.health), stands = m.kings.filter((k) => k.health);
  for (const k of m.kings) if (k.dare) await shout("The gamble...", (k.found ? "Failed!" : "Paid off!") + pics("", num(k.found ? `-${pt(k.lostPts)}` : `+${pt(k.darePts)}`)), "crown", 3000, { hero: [k.p], then: k.found ? "" : "good" });
  const kings = (ks) => (ks.length > 1 ? "kings" : "king"), seats = (ks) => ks.map((k) => k.p);
  if (stands.length) await shout(`Long live the ${kings(stands)}!`, stands.some((k) => k.kept + k.won) ? paid(stands.map((k) => [k.p, k.kept + k.won])) : "", "crown", 3000, { hero: seats(stands) });
  if (lost.length) await shout(lost.length < 2 && lost[0].p === me ? "You've been overthrown!" : `The ${kings(lost)} ${lost.length > 1 ? "have" : "has"} fallen!`, lost.length < 2 && lost[0].guessers.length ? `Guessed by${pics("", ...lost[0].guessers.map((p) => who(p, 52)))}` : "", "", 3200, { hero: seats(lost), fell: true });
}
// Who got how much, on a banner.
const paid = (all) => all.map(([p, n]) => `<div class="paid">${esc(name(p))}${n ? num("+" + pt(n)) : ""}</div>`).join("");
// Who threw it: one word and a few suspects, everyone guesses at once, then the answer.
let tapped = null;   // set while a tap on a face means something other than "who is this?"
async function whoThrew(events) {
  const shown = R.mask(m, events), guess = {}, king = R.isKing(m, me);
  if (!shown) return;
  await moment({ art: "masks", title: `Who threw "${word(shown.i)}"?`, html: shown.p === me ? pics("You did", av(me, 84)) : num("+" + pt(R.N.accuse[king ? 1 : 0])), ms: 3200 });
  resting = true;
  const done = clock(R.N.accuseSecs, lockTimes(m.score.map((_, p) => p), R.N.accuseSecs));
  const pickable = shown.suspects.filter((p) => p !== me);
  for (const p of m.score.keys()) seat(p).classList.toggle("dim", !shown.suspects.includes(p));
  if (shown.p === me) { sign(`<h2 class="ask">They're guessing who threw ${esc(word(shown.i))}</h2>${pics("", num("+" + pt(R.N.suspect)), wd(m.kings.length > 1 ? "If no king taps you" : "If the king misses"))}`); waiting?.(); }
  else {
    const ups = (p) => m.upgrades[p].map((u) => ic(u.id, upTextOf(p, u))).join("");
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
  hand(); settle(); resting = false; sign(`<h2 class="ask">"${esc(word(shown.i))}" was thrown by${DOTS}</h2>`);
  await wait(1300);
  await shout(`${name(shown.p)}!`, safe ? `Got away${pics("", num("+" + pt(R.N.suspect)))}` : `Caught by${pics("", knew.map((k) => who(k.p, 52, true)).join(""))}`, "crown", 3000, { hero: [shown.p], then: safe ? "good" : "" });
  sign(`${title("Who knew?")}<div class="suspects">${out.filter((e) => e.right).map((e) => `<div class="tile">${av(e.p, 36, R.isKing(m, e.p))}<span>${esc(name(e.p))}</span>${num("+" + pt(e.pts))}</div>`).join("") || '<div class="tile"><span>Nobody</span></div>'}</div>`);
  nudge(shown.p);
  for (const e of out) if (e.pts) { pop(e.p, "+" + pt(e.pts)); add(e.p, "knew who", e.pts); }
  if (safe) { pop(shown.p, "+" + pt(R.N.suspect)); add(shown.p, "got away", R.N.suspect); }
  await wait(2200);
}
// King strikes back: each king's words fly out one at a time, and find whoever hid them.
async function showStrike(events, thrown) {
  sign(title(R.isKing(m, me) ? "Who did you find?" : "Did they find you?"));
  for (const e of events) said[e.p].push({ i: e.i, kind: e.by.length ? "trap" : "word", said: e.by.length ? "Caught" : "Safe" });
  await wait(900);
  for (const [j, k] of m.kings.entries()) {
    const put1 = entry(k.p);
    for (const i of thrown[j]) {
      const got = events.filter((e) => e.by.includes(j) && e.i === i);
      const tell = put1(word(i));
      await slam(k, got.map((e) => ({ p: e.p, land: () => {
        seat(e.p).classList.add("out"); pop(e.p, "Caught!", "hit");
        pop(k.p, "+" + pt(R.N.caught)); add(k.p, "caught " + name(e.p, true), R.N.caught);
      } })), word(i));
      const tag = got.length ? mark(`Caught ${mates(got.map((e) => e.p))}`, "got") : "";
      tell(got.length ? "crit" : "none", tag);
      said[k.p].push({ i, kind: got.length ? "crit" : "none" });
      await wait(m.kings.length > 1 ? 400 : 700);
    }
  }
  const safe = events.filter((e) => !e.by.length);
  for (const e of safe) { pop(e.p, "+" + pt(e.pts)); add(e.p, "stayed hidden", e.pts); }
  const caught = events.length - safe.length;
  hand(); settle();
  await shout(caught ? `${caught} of ${events.length} caught` : "Nobody got caught", safe.length && caught ? `Still hidden${pics("", ...safe.map((e) => who(e.p, 48)))}` : "", caught ? "" : "good", 3400, { hero: m.kings.map((k) => k.p) });
}

const ranked = () => m.score.map((_, p) => p).sort((a, b) => m.score[b] - m.score[a] || a - b);
// What paid besides the words, whose points are on them. The picture has to be enough by itself where the names don't fit.
const WHY = { quest: "quest", "called it": "tale", trap: "trap", "matched words": "word-twin", bet: "bet", "fooled them": "masks", "still king": "crown", bounty: "bounty", "all in": "dare", "knew who": "masks", "got away": "nohint", "stayed hidden": "nohint", "took the throne": "../throne", "kingslayer": "slayer", "last crown": "last" };
// After every round, all of it at once and never a scrollbar: every word that was thrown, once each, with whoever threw it and what
// it made, and the players racing from their old place to their new one. On a phone without room for both, the words come first,
// then the race, and a button goes round them. The text is as big as fits; words that would get tiny on a phone go on a second page.
const worth = (w) => (w.said ? mark(w.said) : (w.kind === "crit" ? mark("Got it!") : "") + (w.kind === "shield" ? mark("Shielded") : "") + mark(w.pts ? "+" + pt(w.pts) : "0") + (w.hits.some((h) => h.caught) ? mark(ic("trap"), "pic") : "") + (w.drawn ? mark("random") : ""));
function wall(kings) {   // kings: whoever wore a crown this round, also if it's gone by now
  const all = new Map();
  said.forEach((ws, p) => ws.forEach((w) => all.set(w.i, [...(all.get(w.i) || []), { p, w }])));
  const rank = (es) => (es.some((e) => e.w.kind === "secret") ? 1e6 : 0) + es.reduce((n, e) => n + (e.w.pts || 0), 0) - (es.every((e) => e.w.kind === "none") ? 1 : 0);
  return [...all].sort((a, b) => rank(b[1]) - rank(a[1])).map(([i, es]) => {
    const royal = es.filter((e) => kings.includes(e.p)), rest = es.filter((e) => !kings.includes(e.p)), alike = new Map();   // whoever got the same out of it stands together
    for (const e of rest) alike.set(worth(e.w), [...(alike.get(worth(e.w)) || []), e.p]);
    const kinds = es.map((e) => (e.w.hits ? kindOf(e.w) : e.w.kind)), secret = royal.find((e) => e.w.kind === "secret");
    const cls = secret ? "crit" : ["crit", "trap", "shield", "word"].find((k) => kinds.includes(k)) || "none";
    return `<span class="w ${cls}${es.some((e) => e.p === me) ? " mine" : ""}">${royal.length ? `<i class="from">${royal.map((e) => who(e.p, 0, true)).join("")}</i>` : ""}<span>${esc(word(i))}</span>${secret ? worth(secret.w) : ""}${[...alike].map(([what, ps]) => `<span class="got"><i class="from">${ps.map((p) => who(p, 0)).join("")}</i>${what}</span>`).join("")}</span>`;
  }).join("") || '<span class="w none">Nothing</span>';
}
function race(was, end = false) {   // `end`: the whole match, so no list of what paid this round
  const top = Math.max(1, ...m.score);
  return `<ol class="race${end ? " end" : ""}">${ranked().map((p) => {
    const why = Object.entries(tally[p]).filter(([w, n]) => n && w !== "damage" && w !== "guessed the king").map(([w, n]) => `<span>${ic(WHY[w] || "strike", w)}<u aria-hidden="true">${esc(w[0].toUpperCase() + w.slice(1))}</u><b>+${pt(n)}</b></span>`).join("");
    const got = m.score[p] - was[p];
    return `<li data-p="${p}"${p === me ? ' class="me"' : ""}><i class="no" data-rank="${rankOf(p)}">#${rankOf(p)}</i>${av(p, 0, R.isKing(m, p))}<div class="heat"><div class="lane"><i class="run" style="width:${100 * m.score[p] / top}%"></i><i class="run old" style="width:${100 * was[p] / top}%"></i></div><span class="by">${esc(name(p))}</span>${got && !end ? `<em>+${pt(got)}</em>` : ""}${why && !end ? `<span class="why">${why}</span>` : ""}</div><b class="sum">${pt(m.score[p])}</b></li>`;
  }).join("")}</ol>`;
}
// The race is run: everyone starts in their old place, the bars grow while the scores count up, then the players overtake.
function run(was) {
  const rows = [...document.querySelectorAll(".race li")], then = rows.map((li) => +li.dataset.p).sort((a, b) => was[b] - was[a] || a - b), top = Math.max(1, ...m.score);
  if (STILL) return;
  rows.forEach((li, i) => {
    const p = +li.dataset.p, from = rows[then.indexOf(p)].offsetTop - li.offsetTop, up = from > 0, at = `translateY(${from}px)`;
    li.style.zIndex = up ? 2 : 1;
    anim(li, [{ transform: `${at} scale(.9)`, opacity: 0 }, { transform: at, opacity: 1, offset: 0.12 }, { transform: at, offset: 0.66 }, { transform: `translateY(${-from * 0.06}px) scale(${up ? 1.03 : 1})`, offset: 0.9 }, { transform: "none" }], F.race, { easing: "ease-in-out" });
    anim(li.querySelector(".run"), [{ width: `${100 * was[p] / top}%` }, { width: `${100 * m.score[p] / top}%` }], F.race * 0.4, { delay: F.race * 0.2, easing: "ease-in-out" });
    li.querySelectorAll(".why span, em").forEach((e, n) => anim(e, [{ transform: "scale(0)" }, { transform: "scale(1.25)", offset: 0.7 }, { transform: "none" }], 260, { delay: F.race * 0.25 + n * 130 + i * 25 }));
    if (up) anim(li.querySelector(".av"), [{ rotate: "0deg" }, { rotate: "-14deg", offset: 0.25 }, { rotate: "14deg", offset: 0.75 }, { rotate: "0deg" }], 260, { delay: F.race * 0.66, iterations: 3 });   // whoever overtakes is happy about it
    const sum = li.querySelector(".sum");
    sum.textContent = pt(was[p]);
    wait(F.race * 0.2).then(() => roll(sum, was[p], m.score[p], F.race * 0.4));
  });
}
// The biggest text that fits, down to `least`, with every bar as wide as what stands on it.
function shrink(e, height, most, least) {
  for (let px = most; px >= least; px--) { e.style.fontSize = px + "px"; if (e.scrollHeight <= height && e.scrollWidth <= e.clientWidth && [...e.querySelectorAll(".heat > *")].every((x) => x.offsetLeft + x.offsetWidth <= x.parentNode.clientWidth)) return true; }
  return false;
}
// Words onto as many pages as they need at a size that reads.
function pages(words, room) {
  const all = [...words.children];
  for (const w of all) w.dataset.page = 0;
  if (!shrink(words, room, 27, 15)) {
    let page = 0;
    all.forEach((w) => { w.hidden = true; });
    all.forEach((w, i) => {
      w.hidden = false;
      if (i && words.offsetHeight > room) { page++; all.slice(0, i).forEach((done) => { done.hidden = true; }); }
      w.dataset.page = page;
    });
  }
  turnTo(+$("recap").dataset.page);
}
const lastPage = () => +($("recap").querySelector(".wall").lastElementChild.dataset.page || 0);
function turnTo(page) {
  const e = $("recap");
  e.dataset.page = Math.min(page, lastPage());
  for (const w of e.querySelectorAll(".w")) w.hidden = w.dataset.page !== e.dataset.page;
  $("flip").textContent = e.dataset.show === "race" ? "Words" : +e.dataset.page < lastPage() ? "More words" : "Scores";
}
function fitRecap() {
  const e = $("recap");
  if (!e) return;
  let from = 0;   // where it starts, wherever a turn of the sign has it right now
  for (let up = e; up && up !== $("game"); up = up.offsetParent) from += up.offsetTop;
  const words = e.querySelector(".wall"), list = e.querySelector(".race"), room = $("game").clientHeight - $("hand").offsetHeight - from - 46, big = innerWidth < 900 ? 22 : 27;
  const racing = (height, least) => { list.classList.remove("bare"); if (shrink(list, height, big, Math.max(least, 18))) return true; list.classList.add("bare"); return shrink(list, height, big, least); };   // the bonuses go down to their pictures before the text gets small
  e.className = "";
  for (const w of e.querySelectorAll(".w")) w.hidden = false;
  if (!words) { racing(room, 1); return; }
  if (innerWidth >= 900) { e.className = "beside"; racing(room, 1); shrink(words, room, 32, 1); return; }
  e.className = "under";
  if (!racing(room * 0.5, 17) || !shrink(words, room - list.offsetHeight - 12, 25, 17)) { e.className = "flips"; racing(room, 1); pages(words, room); }
  $("flip").hidden = e.className !== "flips";
}
async function board(button, was, kings) {
  sign(`<h2 class="ask">${letters(`Round ${m.round}`)}<span>${esc(C.ask[m.topic])}</span></h2><div id="recap" data-show="words" data-page="0"><div class="wall">${wall(kings)}</div>${race(was)}</div>`, "", "tall");
  hand(`<div class="duo"><button id="flip" class="quiet" hidden>Scores</button><button id="next" class="go">${esc(button)}</button></div>`);
  const done = clock(R.N.boardSecs, lockTimes(m.score.map((_, p) => p), R.N.boardSecs), true);
  fitRecap();   // with the clock up, which the question makes room for
  const e = $("recap"), count = e.querySelectorAll(".w").length;
  e.querySelectorAll(".w").forEach((w, i) => anim(w, [{ transform: "scale(0) rotate(-8deg)" }, { transform: "scale(1.12) rotate(2deg)", offset: 0.7 }, { transform: "none" }], 280, { delay: 250 + Math.min(60, 700 / count) * i, easing: "ease-out" }));
  let ran = false, byHand = false;
  const next = () => {
    const words = e.dataset.show === "words", more = words && +e.dataset.page < lastPage();
    e.dataset.show = words && !more ? "race" : "words";
    turnTo(more ? +e.dataset.page + 1 : 0);
    if (e.dataset.show === "race" && !ran) { ran = true; run(was); } else anim(e.querySelector(e.dataset.show === "race" ? ".race" : ".wall"), [{ transform: "translateX(12%)", opacity: 0 }, { transform: "translateX(-2%)", opacity: 1, offset: 0.7 }, { transform: "none" }], F.in);
  };
  $("flip").addEventListener("click", () => { byHand = true; next(); });
  $("next").addEventListener("click", () => { $("next").textContent = "Waiting for the others"; $("next").disabled = true; waiting?.(); });
  if (e.className !== "flips") run(was);
  else (async () => {   // turns itself, and leaves the last seconds to the race
    const n = lastPage() + 1;
    while (e.dataset.show === "words") { await wait(Math.min(6500, 2400 + 220 * count / n, (R.N.boardSecs * pace - 5) * 1000 / n)); if (byHand || !e.isConnected) return; next(); }
  })();
  await done;
  unready(); raise();
}
// The break's picks, on one clock: the crowd's curse or upgrades, and the king's secret perk. Then the curse is shown to everyone.
async function rest() {
  const mine = m.kings.find((k) => k.p === me), deck = R.curses(m), perks = m.kings.map((k) => R.perks(m, k, deck)), gifts = mine ? perks[mine.seat] : [];
  const hale = m.kings.map((k) => k.health), had = m.upgrades.map((u) => u.length);
  const ups = m.score.map((_, p) => (R.isKing(m, p) || deck.length ? [] : R.upgrades(m, p)));
  const picks = deck.length ? Object.fromEntries(R.crowd(m).map((p) => [p, B.vote(m, deck)])) : {}, cursed = m.kings.filter((k) => k.reign);
  const card = (id, art, title, text) => `<button type="button" id="${id}">${art}<span class="what">${title ? `<b>${esc(title)}</b>` : ""}${say(text)}</span><span class="votes mates"></span></button>`, pick = (cards) => (cards.length ? `<div class="pick">${cards.join("")}</div>` : "");
  const whose = whoseIs(cursed);
  const deal = !deck.length ? "" : mine ? `<div class="vote"><span>Crowd's<br>curse</span>${deck.map((c, i) => `<div id="card${i}">${sm(c.id, `${CALLED[c.id]}: ${CURSES[c.id](c, whose)}`)}<span class="votes mates"></span></div>`).join("")}</div>` : pick(deck.map((c, i) => card("card" + i, ic(c.id), CALLED[c.id], CURSES[c.id](c, whose))));
  const gift = gifts.length ? `<div class="opts" id="arg"></div>${pick(gifts.map((id) => card("perk-" + id, ic(id), CALLED[id], PERKS[id]())))}` : "";
  const gear = pick(ups[me].map((u, i) => card("up" + i, ic(u.id), "", upText(u, nextWorth()))));
  const busy = deal || gift || gear;
  if (!busy) await moment({ art: "upgrade", title: "The crowd is picking upgrades", ms: 2600 });
  else {   // a king sees the crowd's vote on the sign, over their own cards
    sign(gift ? title("Pick a power") + deal : mine ? title("Your curse is coming") + deal : title(deal ? `Curse the king${cursed.length > 1 ? "s" : ""}` : "Pick an upgrade") + (gear && m.upgrades[me].length ? say(BEST) : ""));
    hand(`${gift || gear || (mine ? "" : deal)}<button id="next" class="go">Ready</button>`);
    const cast = (p, i) => { document.querySelector(`.votes [data-v="${p}"]`)?.remove(); $("card" + i)?.querySelector(".votes").insertAdjacentHTML("beforeend", `<span data-v="${p}">${av(p, 24)}</span>`); const n = deck.map((_, j) => $("card" + j)?.querySelectorAll("[data-v]").length), most = Math.max(...n); deck.forEach((_, j) => $("card" + j)?.classList.toggle("lead", n[j] === most)); };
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
  const gained = m.score.flatMap((_, p) => (m.upgrades[p].length > had[p] ? [p] : [])), healed = m.kings.filter((k) => k.health > hale[k.seat]);
  for (const p of gained) gain(p, m.upgrades[p].at(-1).id);
  for (const k of healed) mend(k, k.health - hale[k.seat]);
  if (gained.length || healed.length) await wait(F.gain + 150);
  if (deck.length) {
    const won = R.vote(m, deck, Object.values(picks), C.strict), voters = Object.entries(picks).filter(([, i]) => deck[i] === won).map(([p]) => +p);
    draw(); raise();
    await splash(won.id, CALLED[won.id], () => $("cast").querySelector(`.badge img[src$="/${won.id}.svg"]`));
    await moment({ art: won.id, title: CALLED[won.id], text: CURSES[won.id](won, whoseIs(cursed)), html: pics(`On ${both(cursed.map((k) => k.p), true)}, picked by ${both(voters)}`, ...voters.map((p) => av(p, 38)), GO, ...cursed.map((k) => av(k.p, 64, true))), ms: 4800 });
    raise();
  }
}

const TWISTS = {
  strike: { name: "The king strikes back", crowd: () => `Now you hide an answer, and ${m.kings.length > 1 ? "each king" : "the king"} throws ${R.hunts(m)} words to find it. You get +${pt(R.N.safe)} if nobody hits it.`, king: () => `This round everyone else hides an answer, and you throw ${R.hunts(m)} words to find them. You get +${pt(R.N.caught)} for each player you find.`,
    art: () => pics("", ...m.kings.map((k) => av(k.p, 76, true)), ic("strike"), wd("?")) },
  tale: { name: "Tall tale", crowd: () => `${m.kings.length > 1 ? "Each king" : "The king"} gives you a clue about their answer, but it could be a lie. You get +${pt(R.N.call)} if you can tell which.`, king: () => `Give the crowd a clue about your answer. It can be a lie, and you get +${pt(R.N.call)} for each player you fool, up to +${pt(R.N.fooled)}.`,
    art: () => pics("", ...m.kings.map((k) => av(k.p, 76, true)), wd("Starts with S"), ic("tale")) },
  gold: { name: "Gold rush", crowd: () => `Bounties pay ${R.N.rush} times as much this round, and ${low(whoseIs(m.kings))} answer has to fit one of them.`, king: () => `Bounties pay ${R.N.rush} times as much this round, and your answer has to fit one of them.`,
    art: () => pics("", ic("bounty"), num("×" + R.N.rush, "good"), ic("bounty")) },
  masks: { name: "Who threw it?", crowd: () => `You won't see who throws which word this round. At the end we pick one word, and you get +${pt(R.N.accuse[0])} if you guess who threw it.`, king: () => `You won't see who throws which word this round. At the end we pick one word, and you get +${pt(R.N.accuse[1])} if you guess who threw it.`,
    art: () => pics("", ic("masks"), GO, wd("?")) },
  auction: { name: "Bounty auction", crowd: () => `Everyone votes for a bounty, and the one that wins pays double. Then the ${m.kings.length > 1 ? "kings hide their answers" : "king hides an answer"}.`, king: () => "Everyone votes for a bounty, and the one that wins pays double. Then you hide your answer.",
    art: () => pics("", ic("bounty"), GO, num("×2", "good")) },
  last: { name: "Last stand", crowd: () => `This is the last round, so every word does double damage and pays double. Whoever has ${m.kings.length > 1 ? "a" : "the"} crown at the end gets +${pt(R.N.finale)}.`, king: () => `This is the last round, so every word does double damage, and surviving pays double. Keep your crown to the end and you get +${pt(R.N.finale)}.`,
    art: () => pics("", num("×2", "good"), ...m.kings.map((k) => av(k.p, 76, true))) }
};
// Everything that is different this round, each thing on its own, on the sign before the question.
const mixed = () => m.throws > 1 && m.kings.some((k) => R.fresh(m, k));   // extra words don't reach a new king beside an older one
const deal = (n) => `<div class="deal">${rep(n, (i) => `<i style="--i:${i}">${i + 1}${mixed() ? `<span>${m.kings.filter((k) => !i || !R.fresh(m, k)).map((k) => who(k.p, 44, true)).join("")}</span>` : ""}</i>`)}</div>`;   // a card a word, with the kings it reaches when they differ
let bans = {};   // the letters each king was shown to be without
let before = { throws: 1 };   // last round: words thrown, and the longest king with their rounds
async function news(mineK) {
  const strike = m.twist === "strike", long = [...m.kings].sort((a, b) => b.reign - a.reign)[0];
  if (mineK && !strike && !seen.has("king")) await moment({ art: "crown", title: "You're the king", html: pics("", av(me, 84, true), GO, wd("?")), text: `Hide an answer that's hard to guess, and pick a bounty to trap. Up to ${R.N.trap[1]} words that fall in your trap pay you +${pt(R.N.trap[0] * R.worth(m))} each, and you get +${pt(R.stays(m, mineK.reign) * R.worth(m))} if you survive the round.`, gate: true });
  if (mineK && !strike) seen.add("king");
  if (m.twist) {
    await splash(m.twist, TWISTS[m.twist].name, () => { corner(m.twist); return $("corner").firstChild; });
    await moment({ art: m.twist, title: TWISTS[m.twist].name, html: TWISTS[m.twist].art(), text: TWISTS[m.twist][mineK ? "king" : "crowd"](), gate: true });
  }
  if (m.twist === "auction") await bidding();
  if (!strike && !m.strict) for (const k of m.kings) {   // a letter ban that is longer than it was last on screen
    if (k.banned.length > (bans[k.p] ?? Infinity)) await moment({ art: "letter", title: CALLED.letter, html: pics("", who(k.p, 84, true)), text: `${CURSES.letter({ letters: k.banned }, k.p === me ? "Your" : `${name(k.p)}'s`)} this round`, ms: 5000 });
    bans[k.p] = k.banned.length || undefined;
  }
  if (!mineK && m.kings.some((k) => k.perk === "clock") && !strike) await moment({ art: "clock", title: CALLED.clock, html: pics("", who(m.kings.find((k) => k.perk === "clock").p, 84, true)), text: "The king cut your time in half this round", ms: 3800 });
  if (!mineK && !strike && m.low.includes(me) && !seen.has("slayer")) { seen.add("slayer"); await moment({ art: "slayer", title: CALLED.slayer, html: pics("", av(me, 84), GO, av(me, 84, true)), text: slayerText(), ms: 4800 }); }
  if (m.strict) await moment({ art: "strict", title: `Only ${C.lists[m.topic].length} answers`, text: `This question only has ${C.lists[m.topic].length} right answers, so everyone throws just one word`, ms: 4400 });
  else if (!strike && m.throws !== before.throws) {
    const n = m.throws, ammo = m.kings.some((k) => R.has(k, "ammo"));   // why: a king with a crown for each round survived, and the curse
    await moment({ title: `${mineK ? "Everyone throws" : "You throw"} ${n} word${n > 1 ? "s" : ""} now`, html: pics(`${name(long.p)}: ${long.reign} survived${ammo ? `, ${CALLED.ammo}` : ""}`, av(long.p, 72, true), rep(long.reign, () => ic("crown")), ammo ? ic("ammo") : "") + deal(n), text: n < before.throws ? "There's a new king, so everyone starts over with fewer words" : ammo && !long.reign ? "The curse gives everyone one more word" : `${name(long.p)} ${long.p === me ? "have" : "has"} been king for ${long.reign} round${long.reign > 1 ? "s" : ""}, so everyone gets more words to throw${ammo ? ". The curse adds one too" : ""}`, ms: 5200 });
  }
  else if (!strike && mixed() && !seen.has("mixed")) await moment({ title: "Only word 1 hits a new king", html: deal(m.throws), text: mineK ? "After that, each player's words only hit the older king, unless they guess the new one's answer" : "After that, your words only hit the older king, unless you guess the new one's answer", ms: 5000 });
  if (mixed()) seen.add("mixed");
  if (!strike && !m.strict) before = { throws: m.throws, p: long.p, reign: long.reign };
  if (!mineK && m.quests[me] && !seen.has("quest")) { seen.add("quest"); await moment({ art: "quest", title: "Your secret quest", html: ic("quest"), text: goal(), gate: true }); }
}
// Bounty auction: everyone votes at once, the kings too, and the bounty with the most votes pays double.
async function bidding() {
  const votes = m.score.map((_, p) => (p === me ? null : B.bid(m))), times = lockTimes(votes.map((_, p) => p), R.N.bidSecs), done = clock(R.N.bidSecs, times);
  const cast = (p) => { document.querySelector(`.votes [data-v="${p}"]`)?.remove(); $("bid" + votes[p])?.querySelector(".votes").insertAdjacentHTML("beforeend", `<span data-v="${p}">${av(p, 28, R.isKing(m, p))}</span>`); };
  sign(question('<p class="do">Which one should pay double?</p>'));
  hand(baits("bid", (i) => `id="bid${i}"`, null, () => '<span class="votes mates"></span>'));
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
    spare = 190; theatre(true); spare = 0;
    const events = R.strike(m, list, hides, thrown);
    await showStrike(events, thrown); theatre(false);
  } else await hunt(words, everyone, crowd, mineK);
  const reigned = m.kings.map((k) => k.p);
  await crowning(start);
  await board(R.matchOver(m) ? "Final scores" : "Ready", start, reigned);
  seenList = list;
  if (!R.matchOver(m)) await rest();
}
// The end of a round: fallen kings are thrown off, and the points listed have to add up to the score.
async function crowning(start) {
  const old = m.kings, falls = R.endRound(m), now = m.kings;
  m.kings = old;   // the stage still shows the round's kings while they fall
  draw();
  for (const e of falls) {
    add(e.heir, "took the throne", e.pts); add(e.heir, "kingslayer", e.slayer);
    moving = true; await usurp(e); moving = false;
    m.kings = m.kings.map((k) => (k.seat === e.seat ? now[e.seat] : k)); draw(); hail(e.heir);
    if (e.slayer) await shout("Kingslayer!", paid([[e.heir, e.pts + e.slayer]]), "crown", 3200, { hero: [e.heir] });
    else await shout(e.heir === me ? "The throne is yours!" : "All hail the new king!", e.guessed ? `Guessed it${pics("", wd(word(old[e.seat].answer)), num("+" + pt(e.pts)))}` : e.heir === me ? "" : paid([[e.heir, 0]]), "crown", 3200, { hero: [e.heir] });
  }
  m.kings = now;
  if (R.matchOver(m)) {
    for (const k of m.kings) add(k.p, "last crown", R.N.finale);
    draw();
    await shout("Crowned at the end!", paid(m.kings.map((k) => [k.p, R.N.finale])), "crown", 3200, { hero: m.kings.map((k) => k.p) });
  }
  tally.forEach((t, p) => { const sum = Object.values(t).reduce((a, b) => a + b, 0); if (sum !== m.score[p] - start[p]) console.error("tally", p, t, m.score[p] - start[p]); });
  draw();
}
const unready = () => document.querySelectorAll(".ready").forEach((e) => e.classList.remove("ready"));
// Every round but a strike. The kings hide while the crowd writes ideas down. Then the crowd throws as the hints come, while
// the kings set their traps, and it all lands.
const retype = (text) => { if (text) { $("word").value = text; $("word").dispatchEvent(new Event("input")); } };
async function hunt(words, everyone, crowd, mineK) {
  const tale = m.twist === "tale", move = {}, draft = { all: [], is: [], ready: false, calls: [] };
  stage = 0; thrownAt = {}; typing = true; draw();
  for (const k of m.kings) if (k.p !== me) { R.hide(m, k, list, B.hide(m, k, list, words[k.p], kinds[k.p])); if (tale) k.clue = B.clue(m, R.clues(m, k, list)); }
  const secs = Math.max(...m.kings.map((k) => R.hideSecs(m, k))), ready = Object.fromEntries(m.kings.filter((k) => k.p !== me).map((k) => [k.p, (0.4 + 0.3 * Math.random()) * R.hideSecs(m, k) * 1000 * pace]));
  const first = clock(mineK ? R.hideSecs(m, mineK) : secs, ready, true, !mineK);
  if (mineK) askHide(mineK, move, () => { if (tale) askClue(mineK, move); else { sign(question(hiding(move)), flags({ k: mineK })); hand(); waiting?.(); } });
  else askIdeas(draft);
  await first;
  typing = false; unready(); draw();
  if (mineK) {
    $("hand").inert = true;   // the word is in, or was drawn for them: the box stays shut until the traps
    R.hide(m, mineK, list, move.answer ?? null);
    move.answer = mineK.answer;
    if (tale) mineK.clue = move.clue || B.clue(m, R.clues(m, mineK, list));
  }
  if (tale) for (const k of m.kings) await shout(k.p === me ? "You tell them..." : `${name(k.p)} says...`, `<div class="speech">${esc(clueText(k.clue))}</div>`, "crown", 4000, { hero: [k.p] });
  else await shout(mineK ? "They throw now" : "Throw now", R.stages(m) ? "Hints coming" : "No hints", "go", 2100, { hero: m.kings.map((k) => k.p), foes: crowd });
  const plans = Object.fromEntries(crowd.filter((p) => p !== me).map((p) => [p, B.plan(m, m.throws, kinds[p])]));
  const half = $("word")?.value;   // a word still being typed isn't lost
  $("hand").inert = false;
  if (mineK) askTrap(mineK, move); else if (tale) askCall(draft, () => { askThrows(draft); retype(half); }); else askThrows(draft);
  if (!mineK && !tale) retype(half);
  await volley(plans, draft, move, mineK);
  const throws = crowd.map((p) => { if (p === me) return { p, is: draft.is, calls: draft.calls, at: draft.is.map((i) => thrownAt[i]) }; const calls = tale ? m.kings.map(() => B.call(m)) : []; return { p, calls, ...B.guess(m, p, list, words[p], plans[p], m.kings.flatMap((k, j) => (calls[j] ? [k.clue] : [])), kinds[p]) }; });
  for (const k of m.kings) { R.trap(m, k, k.p !== me ? B.trap(m) : move.trap); if (k.p === me ? move.dare : B.dare(m, k)) R.dare(m, k); }
  theatre(true, answers());   // drawn before anything lands, so no bar or score gives the ending away
  const typed = Object.fromEntries(throws.map((s) => [s.p, s.is.length]));
  for (const s of throws) R.fill(m, list, s.is, m.throws);   // short of words when time is up: a common one is drawn
  const events = R.land(m, list, throws);
  const all = R.volleys(events);
  for (const e of events) e.words.forEach((w, n) => { w.drawn = n >= typed[e.p]; said[e.p].push(w); });
  const up = rack(all, m.twist === "masks");   // everyone's words are up before the answer is, so there is something to read and hope for
  await wait(Math.min(T.readMost, T.read + T.readWord * all.length));
  await drum(); await show(events, up); theatre(false);
}

// --- who is this? ---
// Tap any face, or My stuff: what that player has, in plain words. The clock keeps running behind it. While words fly
// it leaves out health and points, which are already the final ones.
const OFF = ". This is off this round", BEST = "If an answer fits more than one upgrade, only the best one counts";
// Whether a king's curse does nothing this round.
const idle = (k, id) => m.twist === "strike" || (id === "letter" && !k.banned.length) || (id === "must" && !k.must) || (id === "mouth" && (m.strict || m.twist === "tale")) || (id === "ammo" && m.strict);
function about(p) {
  const k = m.kings.find((x) => x.p === p), strike = m.twist === "strike", rows = [], row = (big, text, off = false) => rows.push(`<li${off ? ' class="off"' : ""}><b>${big}</b>${text}</li>`), plain = (text) => `<span>${esc(text)}</span>`, told = (id, text) => `<span class="what">${id ? `<b>${esc(CALLED[id])}</b>` : ""}${say(text)}</span>`;
  if (k) {
    if (k.reign) row(ic("crown"), plain(`${k.reign} round${k.reign > 1 ? "s" : ""} survived`));
    for (const c of k.curses) row(ic(c.id), told(c.id, CURSES[c.id]({ letters: k.banned.length ? k.banned : c.letters, must: k.must }, whoseIs([k])) + (idle(k, c.id) ? OFF : "")), idle(k, c.id));
    if (p === me && k.perk) row(ic(k.perk), told(k.perk, perkText(k)));
  }
  if (p === me && !k && m.quests?.[me]) row(ic("quest"), told("quest", goal()));
  if (m.low?.includes(p) && !k) row(ic("slayer"), told("slayer", slayerText(p === me ? "you" : "they")));
  if (m.under[p]) row(ic("underdog"), told("underdog", comeback(p) + (strike ? OFF : "")), strike);
  for (const u of m.upgrades[p]) row(ic(u.id), told("", upTextOf(p, u) + (k ? `. This is off while ${p === me ? "you're" : "they're"} king` : strike ? OFF : "")), !!k || strike);   // an upgrade rests while its player is king, and while the king strikes back
  if (m.upgrades[p].length > 1 && !k) row(ic("upgrade"), plain(BEST));
  if (!rows.length) row(ic("upgrade"), plain("No upgrades yet"));
  $("about")?.remove();
  $("game").insertAdjacentHTML("beforeend", `<div id="about"><div role="dialog" aria-label="About ${esc(name(p, true))}"><header>${av(p, 56, !!k)}<h2>${letters(name(p))}</h2>${moving ? "" : `<b class="num">${pt(m.score[p])}</b>`}</header>${k && !moving ? plate(k) : ""}<ul>${rows.join("")}</ul><button id="close">Close</button></div></div>`);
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
  $("cast").innerHTML = `<div id="wheel"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="80" fill="#93306a" ${L}/><circle cx="100" cy="100" r="50" fill="#fff1d6" ${L}/>${rep(n, (i) => `<path d="M100 ${i % 5 ? 26 : 23}v${i % 5 ? 4 : 10}" transform="rotate(${i / n * 360} 100 100)" stroke="#fff1d6" stroke-width="${i % 5 ? 1.2 : 2.4}"/>`)}</svg>${[n, n / 4, n / 2, n * 3 / 4].map((v) => `<b class="num" style="${at(v, 30)}">${v}</b>`).join("")}<b id="middle">?</b><i class="arrow" id="arrow"></i></div>`;
  sign(`<h2 class="ask">${two ? "Closest two get crowns" : "Closest number gets the crown"}</h2>`);
  hand(`<form class="type"><div class="typed"><input class="num" id="pickn" inputmode="numeric" autocomplete="off" maxlength="3" placeholder="1 to ${n}" aria-label="Your number, 1 to ${n}"></div><button id="lock" class="go">Lock in</button></form>`);
  let mine = 0, locked = false;   // 0: none yet
  const mark = (p, v, cls = "") => $("wheel").insertAdjacentHTML("beforeend", `<div class="mark ${cls}" id="mark${p}" style="${at(v, 45)}">${av(p, 34)}</div>`);
  const show = (v) => { if (locked) return; mine = v; $("pickn").value = v || ""; $("middle").textContent = v || "?"; $("lock").classList.toggle("no", !v); $("mark" + me)?.remove(); if (v) mark(me, v, "me"); };
  show(0); if (matchMedia("(hover:hover)").matches) $("pickn").focus({ preventScroll: true });
  $("pickn").addEventListener("input", (e) => show(Math.min(n, +e.target.value.replace(/\D/g, ""))));
  $("wheel").addEventListener("click", (e) => { const b = $("wheel").getBoundingClientRect(), a = Math.atan2(e.clientX - b.left - b.width / 2, b.top + b.height / 2 - e.clientY); show(Math.round(a / 2 / Math.PI * n + n - 1) % n + 1); });
  const done = clock(R.N.spinSecs, lockTimes(m.score.map((_, p) => p), R.N.spinSecs));
  $("hand").querySelector("form").addEventListener("submit", (e) => { e.preventDefault(); if (!mine || locked) return; locked = true; $("lock").disabled = $("pickn").disabled = true; $("lock").textContent = "Locked in"; waiting?.(); });
  await done;
  if (!mine) show(B.wheel(m));   // nothing typed in time: one is drawn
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
  await shout(best.length < 2 && best[0] === me ? "The crown is yours!" : `All hail the king${best.length > 1 ? "s" : ""}!`, best.map((p) => `<div class="paid">${esc(name(p))}${num(picks[p])}</div>`).join(""), "crown", 3400, { hero: best });
  moving = false;
}
async function match() {
  live++; moving = resting = false; shown = []; tapped = null; before = { throws: 1 }; bans = {}; seen.clear(); typing = false;
  $("splash")?.remove(); $("about")?.remove();
  $("lobby").hidden = true; $("game").hidden = false; $("stage").innerHTML = ""; $("hand").inert = false; timer(); raise();
  if (!m.kings.length) { save(); await opener(); }
  while (!R.matchOver(m)) await round();
  const top = Math.max(...m.score), winners = m.score.flatMap((s, p) => (s === top ? [p] : []));
  draw(); raise();
  sign(title(winners.length > 1 ? "The winners are" : "The winner is", DOTS));
  await wait(1900);
  await shout(winners.length > 2 ? "It's a tie!" : winners.map((p) => name(p)).join(" and ") + "!", (winners.length > 2 ? mates(winners) : "") + num(pt(top)), "crown", 3000, { hero: winners.length > 2 ? [] : winners, then: "good" });
  sign(`${title("Final scores", "", "ask grand")}<div id="recap">${race(m.score.map(() => 0), true)}</div>`, "", "tall");
  hand('<button id="again" class="go">Back to the lobby</button>'); fitRecap(); run(m.score.map(() => 0)); confetti();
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
  ["Nobody guessed? The lowest score takes over", () => rows([mug(12, 64), num("900")], [mug(7, 64), num("650")], [mug(0, 64, true), num("200"), GO, ic("crown")])],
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
document.querySelector("#lobby h2").innerHTML = letters("Pick your mascot");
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
document.querySelector(".poster").insertAdjacentHTML("afterbegin", `<img src="${ARENA}" alt="">`);
$("pick").innerHTML = NAMES.map((n, i) => `<button type="button"><i class="av" style="--c:${i % 5};--r:${Math.floor(i / 5)}"></i>${n}</button>`).join("");
document.querySelectorAll("#pick button").forEach((b, i) => b.addEventListener("click", () => choose(i)));
$("players").innerHTML = Array.from({ length: R.N.players[1] - R.N.players[0] + 1 }, (_, i) => { const n = i + R.N.players[0]; return `<option value="${n}"${n === 8 ? " selected" : ""}>${n}${R.thrones(n) > 1 ? ", 2 kings" : ""}`; }).join("");
// Each setting is a list with an arrow on both sides: the plain list stays underneath, for the page to read.
document.querySelectorAll(".set select").forEach((e) => {
  e.hidden = true;
  e.insertAdjacentHTML("afterend", `<span class="pickr" role="group" aria-label="${esc(e.dataset.name)}"><button type="button" aria-label="Previous"></button><b aria-live="polite"></b><button type="button" aria-label="Next"></button></span>`);
  const [back, on] = e.nextSibling.querySelectorAll("button"), show = () => { e.nextSibling.querySelector("b").textContent = e.selectedOptions[0].text; back.disabled = !e.selectedIndex; on.disabled = e.selectedIndex === e.length - 1; };
  back.addEventListener("click", () => { e.selectedIndex--; show(); }); on.addEventListener("click", () => { e.selectedIndex++; show(); }); e.addEventListener("change", show);
  show();
});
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
const sizes = new ResizeObserver(refit);
for (const id of ["stage", "hand", "board"]) sizes.observe($(id));
visualViewport?.addEventListener("resize", () => { $("game").style.height = visualViewport.height + "px"; scrollTo(0, 0); });   // an iPhone's keyboard covers the page instead of making it shorter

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
