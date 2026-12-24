// M27 27a: what the three front-page mocks share: the logo and emblems as the app draws them, the two samples, the
// mock's own controls, and Today in the app's layout. A mock, not app code.
globalThis.Mock = (() => {
  // The peeking o, from src/app/logo-shape.ts.
  const FULL = { ring: 28, face: { cx: 32, cy: 36, r: 14.5 }, edge: 2, point: { h: 6.2, w: 0.14, lean: 0.2 }, eyes: { x: [34, 42], y: 37, rx: 2.9, ry: 4.1 } };
  const SMALL = { ring: 31, face: { cx: 32, cy: 37, r: 18 }, edge: 2, point: { h: 8, w: 0.14, lean: 0.2 }, eyes: { x: [31.5, 42], y: 39.5, rx: 3.8, ry: 5 } };
  function facePath({ face, point }) {
    const pts = [];
    for (let i = 0; i < 720; i++) {
      const a = ((i - 360) * Math.PI) / 360, u = (a - 0.1) / point.w, bump = Math.pow(1 / (1 + u * u), 1.2);
      if (i % 8 && bump < 0.002) continue;
      const r = face.r + point.h * bump;
      pts.push(`${(face.cx + r * Math.sin(a) + point.h * point.lean * bump).toFixed(2)} ${(face.cy - r * Math.cos(a)).toFixed(2)}`);
    }
    return `M${pts.join("L")}Z`;
  }
  const o = (d) =>
    `<circle cx="32" cy="32" r="${d.ring}" fill="var(--logo-ring)"/><path d="${facePath(d)}" fill="#fff" stroke="#fff" stroke-width="${d.edge}" stroke-linejoin="round"/>` +
    d.eyes.x.map((x) => `<ellipse cx="${x}" cy="${d.eyes.y}" rx="${d.eyes.rx}" ry="${d.eyes.ry}" fill="#1a1a18"/>`).join("");
  const oSvg = () => `<svg viewBox="0 0 64 64" aria-hidden="true">${o(FULL)}</svg>`;
  const s = 17 / SMALL.ring;
  // The l's top is 4 in the app (src/app/logo.tsx); a mock may draw it lower, and may lift the face in its ring.
  const lifted = (d, up) => ({ ...d, face: { ...d.face, cy: d.face.cy - up }, eyes: { ...d.eyes, y: d.eyes.y - up } });
  const wordSvg = (lTop = 4, lift = 0) =>
    `<svg viewBox="6 0 104 54" role="img" aria-label="Plor" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">` +
    `<path d="M10 14V50M10 14h9a9.5 9.5 0 0 1 0 19H10"/><path d="M44 ${lTop}V50"/>` +
    `<g stroke="none" transform="translate(${69 - 32 * s} ${38 - 32 * s}) scale(${s})">${o(lifted(SMALL, lift))}</g><path d="M94 26V50M94 37a11 11 0 0 1 11-11h1"/></svg>`;

  // The games' emblems, from src/app/emblem.tsx.
  const EMBLEM = {
    offbeat: `<rect x="3" y="4" width="13" height="16" rx="2.2"/><g transform="rotate(14 15 13)"><rect x="9" y="5.5" width="12" height="15" rx="2.2" fill="#ffd84d"/><path d="M12 10.5H18M12 14H16" stroke="#1a1a1a" stroke-width="1.5" stroke-linecap="round"/></g>`,
    fragments: `<path d="M5 3.5H12.5L10.5 8L13.5 11.5L10 15.5L12 20.5H5A2 2 0 0 1 3 18.5V5.5A2 2 0 0 1 5 3.5Z" fill="#ffd84d"/><path d="M15.5 4.5H19.5A2 2 0 0 1 21.5 6.5V19.5A2 2 0 0 1 19.5 21.5H15L13 16.5L16.5 12.5L13.5 9Z"/>`,
    third: `<path d="M12 14.5L16 21H8Z"/><g transform="rotate(-14 12 14)"><path d="M2.5 14H21.5" stroke-linecap="round"/><rect x="3.5" y="5.5" width="8" height="8" rx="1.8" fill="#ffd84d"/><rect x="16" y="9" width="4.5" height="4.5" rx="1.2"/></g>`,
  };
  const emblem = (id) => `<svg class="em" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round">${EMBLEM[id]}</svg>`;

  const GAMES = [
    { id: "offbeat", name: "Offbeat", pitch: "Three questions, one clock. Name as many as you can.", facts: "daily · solo · on a clock" },
    { id: "fragments", name: "Fragments", pitch: "A few letters, like “cks”. Type a word that holds them.", facts: "daily · solo · seven rounds" },
    // Tilt, game 3 (M28). Its id here stays "third", the name the mocks' styles were written with.
    { id: "third", name: "Tilt", pitch: "Every letter has a secret weight. Find a word that weighs the same as today's.", facts: "daily · solo · no guess limit" },
  ];

  // The samples. Offbeat's answers are a slice of content/lists/pasta.json, tiers as researched; Fragments' words all
  // hold "cks", the front page's own example. Tilt's is M28's made-up day, applesauce is 35, with made-up weights; it
  // takes any letters, where the game checks a dictionary. Placeholders: the real samples are 27b's to ask the human for.
  const PASTA = {"spaghetti":["spaghetti","common"],"spaghettis":["spaghetti","common"],"spagetti":["spaghetti","common"],"spaghetti noodles":["spaghetti","common"],"macaroni":["macaroni","common"],"maccheroni":["macaroni","common"],"mac":["macaroni","common"],"penne":["penne","common"],"penne pasta":["penne","common"],"lasagna":["lasagna","common"],"lasagne":["lasagna","common"],"lasagna noodles":["lasagna","common"],"lasagna sheets":["lasagna","common"],"lasagna pasta":["lasagna","common"],"fettuccine":["fettuccine","common"],"fettucine":["fettuccine","common"],"fettuccini":["fettuccine","common"],"fettucini":["fettuccine","common"],"fettuccine noodles":["fettuccine","common"],"linguine":["linguine","common"],"linguini":["linguine","common"],"ravioli":["ravioli","common"],"raviolo":["ravioli","common"],"ravioloni":["ravioli","common"],"tortellini":["tortellini","common"],"tortellino":["tortellini","common"],"agnoli":["tortellini","common"],"tortellini pasta":["tortellini","common"],"rigatoni":["rigatoni","common"],"rigatoncini":["rigatoni","common"],"rigati":["rigatoni","common"],"farfalle":["farfalle","common"],"bow tie pasta":["farfalle","common"],"bow ties":["farfalle","common"],"bowtie":["farfalle","common"],"butterfly pasta":["farfalle","common"],"orzo":["orzo","common"],"risoni":["orzo","common"],"risi":["orzo","common"],"riso pasta":["orzo","common"],"angel hair":["angel hair","common"],"angel hair pasta":["angel hair","common"],"capelli d'angelo":["angel hair","common"],"capelvenere":["angel hair","common"],"rotini":["rotini","common"],"corkscrew pasta":["rotini","common"],"spiral pasta":["rotini","common"],"rotini pasta":["rotini","common"],"fusilli":["fusilli","common"],"fusili":["fusilli","common"],"fusilli pasta":["fusilli","common"],"eliche":["fusilli","common"],"girandole":["fusilli","common"],"ziti":["ziti","common"],"baked ziti":["ziti","common"],"zite":["ziti","common"],"shells":["shells","common"],"pasta shells":["shells","common"],"conchiglie":["shells","common"],"shell pasta":["shells","common"],"gnocchi":["gnocchi","common"],"gnocchis":["gnocchi","common"],"gnochi":["gnocchi","common"],"cannelloni":["cannelloni","common"],"canneloni":["cannelloni","common"],"cannelone":["cannelloni","common"],"manicotti":["manicotti","common"],"manicotto":["manicotti","common"],"manicotte":["manicotti","common"],"tagliatelle":["tagliatelle","common"],"tagliatelli":["tagliatelle","common"],"tagliarelli":["tagliatelle","common"],"pappardelle":["pappardelle","common"],"pappardelli":["pappardelle","common"],"papardelle":["pappardelle","common"],"paparele":["pappardelle","common"],"vermicelli":["vermicelli","common"],"vermicelloni":["vermicelli","common"],"bucatini":["bucatini","common"],"bucatino":["bucatini","common"],"spaghetti bucati":["bucatini","common"],"orecchiette":["orecchiette","common"],"orecchietti":["orecchiette","common"],"little ears":["orecchiette","common"],"orecchiette pasta":["orecchiette","common"],"cavatappi":["cavatappi","common"],"amori":["cavatappi","common"],"spirali":["cavatappi","common"],"corkscrew":["cavatappi","common"],"cavatappi pasta":["cavatappi","common"],"campanelle":["campanelle","common"],"torchio":["campanelle","common"],"cornetti":["campanelle","common"],"trombette":["campanelle","common"],"radiatori":["radiatori","common"],"radiator pasta":["radiatori","common"],"marziani":["radiatori","common"],"rotelle":["rotelle","common"],"wagon wheels":["rotelle","common"],"wagon wheel pasta":["rotelle","common"],"ruote":["rotelle","common"],"wheels":["rotelle","common"],"wheel pasta":["rotelle","common"],"biciclette":["rotelle","common"],"ruotine":["rotelle","common"],"ditalini":["ditalini","common"],"ditali":["ditalini","common"],"ditalini rigati":["ditalini","common"],"tortelloni":["tortelloni","common"],"tortellone":["tortelloni","common"],"stuffed shells":["stuffed shells","common"],"stuffed pasta shells":["stuffed shells","common"],"egg noodle":["egg noodle","common"],"egg noodles":["egg noodle","common"],"noodle":["egg noodle","common"],"noodles":["egg noodle","common"],"pasta noodles":["egg noodle","common"],"wide egg noodles":["egg noodle","common"],"mostaccioli":["mostaccioli","common"],"mostaccioli rigati":["mostaccioli","common"],"penne mostaccioli":["mostaccioli","common"],"spaghettini":["spaghettini","common"],"thin spaghetti":["spaghettini","common"],"spaghettini pasta":["spaghettini","common"],"couscous":["couscous","common"],"cuscus":["couscous","common"],"moroccan couscous":["couscous","common"],"ramen":["ramen","common"],"ramen noodles":["ramen","common"],"instant noodles":["ramen","common"],"ramen pasta":["ramen","common"],"elbow macaroni":["elbow macaroni","common"],"elbows":["elbow macaroni","common"],"elbow pasta":["elbow macaroni","common"],"elbow noodles":["elbow macaroni","common"],"potato gnocchi":["potato gnocchi","common"],"cheese ravioli":["cheese ravioli","common"],"ricotta ravioli":["cheese ravioli","common"],"cheese tortellini":["cheese tortellini","common"],"three cheese tortellini":["cheese tortellini","common"],"tagliolini":["tagliolini","uncommon"],"tagliatini":["tagliolini","uncommon"],"taglierini":["tagliolini","uncommon"],"spaghettoni":["spaghettoni","uncommon"],"thick spaghetti":["spaghettoni","uncommon"],"spaghetti spessi":["spaghettoni","uncommon"],"paccheri":["paccheri","uncommon"],"maniche di frate":["paccheri","uncommon"],"trofie":["trofie","uncommon"],"trofiette":["trofie","uncommon"],"rechelline":["trofie","uncommon"],"cavatelli":["cavatelli","uncommon"],"cavatieddi":["cavatelli","uncommon"],"cecatelli":["cavatelli","uncommon"],"gnocchetti cavatelli":["cavatelli","uncommon"],"cavatelli pasta":["cavatelli","uncommon"],"strozzapreti":["strozzapreti","uncommon"],"strangolapreti":["strozzapreti","uncommon"],"strozzafrati":["strozzapreti","uncommon"],"priest stranglers":["strozzapreti","uncommon"],"priest chokers":["strozzapreti","uncommon"],"garganelli":["garganelli","uncommon"],"maccheroni al pettine":["garganelli","uncommon"],"garganelli pasta":["garganelli","uncommon"],"casarecce":["casarecce","uncommon"],"casarecci":["casarecce","uncommon"],"cesariccia":["casarecce","uncommon"],"fregola":["fregola","uncommon"],"fregula":["fregola","uncommon"],"fregola sarda":["fregola","uncommon"],"sardinian couscous":["fregola","uncommon"],"fregula sarda":["fregola","uncommon"],"malloreddus":["malloreddus","uncommon"],"gnocchetti sardi":["malloreddus","uncommon"],"gnochetti sardi":["malloreddus","uncommon"],"sardinian gnocchetti":["malloreddus","uncommon"],"malloreddus pasta":["malloreddus","uncommon"],"busiate":["busiate","uncommon"],"busiati":["busiate","uncommon"],"busiata":["busiate","uncommon"],"busa":["busiate","uncommon"],"pici":["pici","uncommon"],"pinci":["pici","uncommon"],"umbrici":["pici","uncommon"],"lunghetti":["pici","uncommon"],"pici pasta":["pici","uncommon"],"bigoli":["bigoli","uncommon"],"fusarioi":["bigoli","uncommon"],"bigoli pasta":["bigoli","uncommon"],"maltagliati":["maltagliati","uncommon"],"malmaritati":["maltagliati","uncommon"],"maltagliati pasta":["maltagliati","uncommon"],"mafalde":["mafalde","uncommon"],"mafalda corta":["mafalde","uncommon"],"mafalda pasta":["mafalde","uncommon"],"tripoline":["tripoline","uncommon"],"signorine":["tripoline","uncommon"],"tripolini pasta":["tripoline","uncommon"],"mezzelune":["mezzelune","uncommon"],"half-moons":["mezzelune","uncommon"],"mezzaluna pasta":["mezzelune","uncommon"],"agnolotti":["agnolotti","uncommon"],"agnellotti":["agnolotti","uncommon"],"agnolotto":["agnolotti","uncommon"],"agnolotti pasta":["agnolotti","uncommon"],"cappelletti":["cappelletti","uncommon"],"cappelletti pasta":["cappelletti","uncommon"],"cappelli":["cappelletti","uncommon"],"cappellacci":["cappellacci","uncommon"],"cappellacci di zucca":["cappellacci","uncommon"],"cappellacci pasta":["cappellacci","uncommon"],"pansotti":["pansotti","uncommon"],"pansoti":["pansotti","uncommon"],"caramelle":["caramelle","uncommon"],"candy pasta":["caramelle","uncommon"],"caramelle pasta":["caramelle","uncommon"],"candy-shaped pasta":["caramelle","uncommon"],"sacchettoni":["sacchettoni","uncommon"],"sacchetti":["sacchettoni","uncommon"],"little sacks":["sacchettoni","uncommon"],"sacchettini":["sacchettoni","uncommon"],"fagottini":["fagottini","uncommon"],"fagottino":["fagottini","uncommon"],"little bundles":["fagottini","uncommon"],"casoncelli":["casoncelli","uncommon"],"casonsei":["casoncelli","uncommon"],"casonziei":["casoncelli","uncommon"],"casoncelli bergamaschi":["casoncelli","uncommon"],"culurgiones":["culurgiones","uncommon"],"culurzones":["culurgiones","uncommon"],"culurgiones pasta":["culurgiones","uncommon"],"culurgioni":["culurgiones","uncommon"],"culurzones pasta":["culurgiones","uncommon"],"anolini":["anolini","uncommon"],"anolini di parma":["anolini","uncommon"],"anvein":["anolini","uncommon"],"agnolini":["anolini","uncommon"],"mezzani":["mezzani","uncommon"],"mezzani pasta":["mezzani","uncommon"],"mezzani rigati":["mezzani","uncommon"],"mezze zite":["mezzani","uncommon"],"mezze maniche":["mezze maniche","uncommon"],"mezze maniche rigate":["mezze maniche","uncommon"],"half sleeves":["mezze maniche","uncommon"],"calamarata":["calamarata","uncommon"],"calamari pasta":["calamarata","uncommon"],"calamaretti":["calamarata","uncommon"],"lorighittas":["lorighittas","rare"],"lorighitta":["lorighittas","rare"],"lorighittas pasta":["lorighittas","rare"],"su filindeu":["su filindeu","rare"],"filindeu":["su filindeu","rare"],"filindeu pasta":["su filindeu","rare"],"threads of god":["su filindeu","rare"],"corallini":["corallini","rare"],"coralli":["corallini","rare"],"corallini pasta":["corallini","rare"],"funghini":["funghini","rare"],"funghetti":["funghini","rare"],"mushroom pasta":["funghini","rare"],"funghini pasta":["funghini","rare"],"spirelli":["spirelli","rare"],"spirelli pasta":["spirelli","rare"],"cencioni":["cencioni","rare"],"cencioni pasta":["cencioni","rare"],"mischiglio":["cencioni","rare"],"fiori":["fiori","rare"],"fiori pasta":["fiori","rare"],"flower pasta":["fiori","rare"],"fiorelli":["fiori","rare"],"riccioli":["riccioli","rare"],"riccioli pasta":["riccioli","rare"],"ricciolini":["riccioli","rare"],"riccioli rigati":["riccioli","rare"],"ricciutelle":["ricciutelle","rare"],"ricciutelle pasta":["ricciutelle","rare"],"rombi":["rombi","rare"],"rombi pasta":["rombi","rare"],"trottole":["trottole","rare"],"trottole pasta":["trottole","rare"],"spinning tops pasta":["trottole","rare"],"vesuvio":["vesuvio","rare"],"vesuvio pasta":["vesuvio","rare"],"vesuvio napoletano":["vesuvio","rare"],"nuvole":["nuvole","rare"],"nuvole pasta":["nuvole","rare"],"clouds pasta":["nuvole","rare"],"mandala":["mandala","rare"],"mandala pasta":["mandala","rare"],"strapponi":["strapponi","rare"],"strapponi pasta":["strapponi","rare"]};
  const CKS = "backs packs racks sacks tacks jacks lacks hacks decks necks pecks kicks licks picks ticks sticks bricks tricks clicks chicks flicks docks locks rocks socks blocks clocks knocks shocks stocks flocks bucks ducks tucks trucks cracks tracks snacks stacks checks wrecks specks quacks shacks smacks backspace backstage backside backstop backstroke locksmith rucksack huckster trickster jockstrap cocksure".split(" ");
  const WEIGHT = { a: 2, b: 7, c: 4, d: 3, e: 3, f: 8, g: 5, h: 4, i: 2, j: 9, k: 6, l: 4, m: 5, n: 3, o: 1, p: 5, q: 9, r: 2, s: 6, t: 4, u: 1, v: 7, w: 6, x: 8, y: 5, z: 9 };
  const weigh = (w) => [...w].reduce((sum, c) => sum + WEIGHT[c], 0);
  const sampleHTML = (id) =>
    id === "offbeat"
      ? `<div class="sample" data-sample="offbeat"><p class="sq"><span class="try">Try it</span>Name a kind of pasta</p><form class="sf"><input id="s-offbeat" aria-label="A kind of pasta" placeholder="spaghetti" autocomplete="off" autocapitalize="none" spellcheck="false"><button>Enter</button></form><ul class="got"></ul><p class="say" role="status">No clock here. The real game has one.</p></div>`
      : id === "fragments"
        ? `<div class="sample" data-sample="fragments"><p class="sq"><span class="try">Try it</span>A word that holds <b class="chunk">cks</b></p><form class="sf"><input id="s-fragments" aria-label="A word that holds cks" placeholder="rocks" autocomplete="off" autocapitalize="none" spellcheck="false"><button>Enter</button></form><ul class="got"></ul><p class="say" role="status">Longer words score more.</p></div>`
        : `<div class="sample" data-sample="tilt"><p class="sq"><span class="try">Try it</span><b class="chunk">applesauce</b> weighs 35. A is 2, S is 6, E is 3.</p><form class="sf"><input id="s-tilt" aria-label="A word that weighs 35" placeholder="a word that weighs 35" autocomplete="off" autocapitalize="none" spellcheck="false"><button>Enter</button></form><ul class="got"></ul><p class="say" role="status">Each guess shows what it weighs.</p></div>`;
  function judge(id, raw, have) {
    const t = raw.trim().toLowerCase().replace(/\s+/g, " ");
    if (!t) return null;
    if (id === "offbeat") {
      const hit = PASTA[t];
      if (!hit) return { ok: false, say: `“${t}” isn't on this sample's list.` };
      if (have.has(hit[0])) return { ok: false, say: `You already have ${hit[0]}.` };
      return { ok: true, key: hit[0], tag: hit[1], say: hit[1] === "rare" ? "Rare. Almost nobody says that one." : hit[1] === "uncommon" ? "Uncommon. Nice." : "Common. Most people say it." };
    }
    if (id === "tilt") {
      if (!/^[a-z]{2,15}$/.test(t)) return { ok: false, say: "Letters only, one word." };
      if (t === "applesauce") return { ok: false, say: "That's today's word. Find another." };
      const w = weigh(t);
      if (have.has(t)) return { ok: false, say: `You already tried ${t}.` };
      return { ok: w === 35, key: t, keep: true, tag: w === 35 ? "35" : `${w} ${w < 35 ? "▲" : "▼"}`, say: w === 35 ? "Level. That's a win." : w < 35 ? `${w}. Too light.` : `${w}. Too heavy.` };
    }
    if (!t.includes("cks")) return { ok: false, say: `“${t}” doesn't hold cks.` };
    if (!CKS.includes(t)) return { ok: false, say: `“${t}” isn't in this sample's word list.` };
    if (have.has(t)) return { ok: false, say: `You already have ${t}.` };
    return { ok: true, key: t, tag: `${t.length} letters`, say: "Accepted. Longer words score more." };
  }
  function bindSamples(root) {
    for (const el of root.querySelectorAll(".sample")) {
      const have = new Set(), input = el.querySelector("input"), got = el.querySelector(".got"), say = el.querySelector(".say");
      el.querySelector("form").addEventListener("submit", (e) => {
        e.preventDefault();
        const r = judge(el.dataset.sample, input.value, have);
        if (!r) return;
        say.textContent = r.say;
        say.dataset.result = r.ok ? "ok" : "no";
        if (!r.ok && !r.keep) return;
        have.add(r.key);
        const li = document.createElement("li");
        li.dataset.tier = r.tag;
        li.innerHTML = `${r.key}<small>${r.tag}</small>`;
        got.append(li);
        input.value = "";
      });
    }
  }

  // The play line of a game on the front page: the main button on the first game, flat on the others; on a day with no
  // puzzle, what the app says today (NoPuzzleBanner).
  const playHTML = (g, main, label = "Play without an account") =>
    `<div class="play"><span class="when-day"><a href="#" class="btn${main ? " primary" : ""}">${label}</a></span><span class="when-none play"><span class="chip">There's no puzzle today.</span><span class="chip">A new day starts in 5:44:12</span></span></div>`;
  const footHTML = () => `<footer class="foot"><button>Sign in to see how your friends did</button><div><button>Privacy policy</button><button>About Plor</button></div></footer>`;

  const ICON = {
    Today: `<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>`,
    Friends: `<circle cx="9" cy="9" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 6a3.5 3.5 0 0 1 0 7M18 20a6.5 6.5 0 0 0-2-4.6"/>`,
    Groups: `<path d="M12 4l8 14H4z"/>`,
    Me: `<circle cx="12" cy="8.5" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>`,
  };
  const tabs = () => Object.keys(ICON).map((n) => `<a href="#" class="tab btn${n === "Today" ? " cur" : ""}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>${n}</a>`).join("");
  const gcard = (g, body) => `<article class="gcard g-${g.id}${g.id === "third" ? " g3" : ""}"><div class="band">${emblem(g.id)}<h2>${g.name}</h2><span class="day">Wed, Dec 23</span></div><div class="gbody">${body}</div></article>`;
  const row = (who, said, pts) => `<li class="row"><span class="av"></span><span class="who">${who}</span>${said ? `<span class="said">${said}</span>` : ""}${pts ? `<span class="pts">${pts}</span>` : ""}</li>`;
  const todayHTML = () =>
    `<header class="topbar"><span data-word></span><button aria-label="Settings">Settings</button></header>` +
    `<nav class="side" aria-label="Plor"><span data-word></span>${tabs()}<span class="side-o" data-o></span></nav>` +
    `<main class="today"><h1 class="pagename">Today</h1><div class="today-art" aria-hidden="true"></div><div class="tgames">` +
    gcard(GAMES[0], `<div class="chips"><span class="chip">Three questions</span><span class="chip">One clock</span></div><span class="when-day"><button class="primary">Play</button></span><span class="when-none chip">There's no puzzle today.</span><button>How to play</button>`) +
    gcard(GAMES[1], `<div class="chips"><span class="chip">Finished</span><span class="chip">212 points</span></div><button>Result</button><button>How to play</button>`) +
    gcard(GAMES[2], `<div class="chips"><span class="chip">No guess limit</span></div><span class="when-day"><button>Play</button></span><span class="when-none chip">There's no puzzle today.</span><button>How to play</button>`) +
    `</div><p class="strip"><span>Among friends today</span><button>Fragments: 1st of 4</button></p>` +
    `<section class="card feed"><div class="head"><h2>Feed</h2><button>Post</button></div><ul class="rows">${row("quietfox", "backstroke!! how", "")}${row("mossy", "finished Fragments", "188")}${row("pat", "that pasta question was mean", "")}</ul></section>` +
    `<section class="card desk-only"><div class="head"><h2>Leaderboard</h2><span class="chip">Today</span></div><ul class="rows">${row("you", "", "212")}${row("mossy", "", "188")}${row("quietfox", "", "171")}${row("pat", "", "140")}</ul></section>` +
    `</main><nav class="tabbar" aria-label="Tabs">${tabs()}</nav>`;

  // The mock's own controls. The state is on <html> and in the hash (#today-night-3-none), so a state has a link.
  const SETS = { view: ["front", "today"], theme: ["paper", "night"], games: ["3", "2"], day: ["day", "none"] };
  const LABEL = { view: "Page", theme: "Theme", games: "Games", day: "Puzzle", front: "Front page", today: "Today", paper: "Light", night: "Dark", day_: "Today has one", none: "No puzzle" };
  function apply() {
    const want = location.hash.slice(1).split("-"), root = document.documentElement;
    for (const [k, vals] of Object.entries(SETS)) root.dataset[k] = vals.find((v) => want.includes(v)) ?? vals[0];
    for (const b of document.querySelectorAll(".mockbar button")) b.setAttribute("aria-pressed", String(root.dataset[b.dataset.k] === b.dataset.v));
  }
  function set(k, v) {
    const root = document.documentElement, next = { ...root.dataset, [k]: v };
    location.hash = Object.entries(SETS).map(([key]) => next[key]).filter((val, i) => val !== Object.values(SETS)[i][0]).join("-") || "front";
  }
  function start({ front, lTop, lift }) {
    const bar = document.createElement("details");
    bar.className = "mockbar";
    bar.innerHTML = `<summary>Mock ${document.body.dataset.mock}: tap to switch page, theme, games, puzzle</summary><div class="sets">${Object.entries(SETS).map(([k, vals]) => `<span class="set">${LABEL[k]}${vals.map((v) => `<button data-k="${k}" data-v="${v}">${LABEL[v === "day" ? "day_" : v] ?? v}</button>`).join("")}</span>`).join("")}</div>`;
    bar.addEventListener("click", (e) => e.target.dataset?.k && set(e.target.dataset.k, e.target.dataset.v));
    document.body.prepend(bar);
    document.querySelector(".view-front").innerHTML = front(GAMES);
    document.querySelector(".view-today").innerHTML = todayHTML();
    for (const el of document.querySelectorAll("[data-word]")) el.innerHTML = wordSvg(lTop, lift);
    for (const el of document.querySelectorAll("[data-o]")) el.innerHTML = oSvg();
    bindSamples(document);
    for (const a of document.querySelectorAll('a[href="#"]')) a.addEventListener("click", (e) => e.preventDefault());
    addEventListener("hashchange", apply);
    apply();
  }
  return { start, emblem, sampleHTML, playHTML, footHTML, wordSvg };
})();
