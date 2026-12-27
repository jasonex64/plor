"""The live games' titles, drawn as shapes and not set in a font (docs/milestones/M33-33h-live-rows.md).

python3 docs/research/mocks/33h/titles.py   writes biggest-fan.svg and overthrown.svg beside this file.
Needs shapely 2 (pip install shapely). The same input always gives the same files: every wobble is seeded.
Each title is drawn the way its own game is: Biggest Fan in crayon, Overthrown as a storybook kingdom's sign.
"""
import math, random
from pathlib import Path
from shapely import affinity, segmentize, transform
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

HERE = Path(__file__).parent


def rings(shape):
    polys = [shape] if shape.geom_type == "Polygon" else [g for g in shape.geoms if g.geom_type == "Polygon"]
    return [r for p in polys for r in (p.exterior, *p.interiors)]


def closed(shape, step=5.0, stray=0.0, seed=0):
    """A shape's outline as curves through its points' midpoints, each point strayed a little."""
    rand, s = random.Random(seed), ""
    for ring in rings(shape):
        n = max(8, int(ring.length / step))
        pts = [ring.interpolate(i / n, normalized=True) for i in range(n)]
        pts = [(p.x + rand.uniform(-stray, stray), p.y + rand.uniform(-stray, stray)) for p in pts]
        mid = lambda a, b: f"{(a[0] + b[0]) / 2:.1f} {(a[1] + b[1]) / 2:.1f}"
        s += "M" + mid(pts[-1], pts[0]) + "".join(f"Q{p[0]:.1f} {p[1]:.1f} {mid(p, pts[(i + 1) % n])}" for i, p in enumerate(pts)) + "Z"
    return s


def heart(cx, cy, w):
    pts = [(16 * math.sin(a) ** 3, -(13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a))) for a in (i / 60 * math.tau for i in range(60))]
    return Polygon([(cx + x * w / 32, cy + y * w / 32) for x, y in pts])


def write(name, label, view, body):
    text = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view}" role="img" aria-label="{label}">\n' + "\n".join(body) + "\n</svg>\n"
    (HERE / name).write_text(text)
    print(name, len(text), "bytes")


# ---- Biggest Fan: "Biggest" written in crayon, FAN as big letters coloured in with it.
INK = "#2a211c"  # src/app/live/crayon-lines.ts, INK
WAX = {"red": ("#f0685c", "#b8322a"), "yellow": ("#f7d04a", "#b88d0c"), "blue": ("#6eb4ee", "#2c6fb5")}  # the same file, CRAYONS


def curve(pts, stray=0.0, seed=0):
    """One stroke of the hand, through its points (Catmull-Rom as cubic curves)."""
    rand = random.Random(seed)
    p = [(x + rand.uniform(-stray, stray), y + rand.uniform(-stray, stray)) for x, y in pts]
    p = [p[0], *p, p[-1]]
    s = f"M{p[1][0]:.1f} {p[1][1]:.1f}"
    for a, b, c, d in zip(p, p[1:], p[2:], p[3:]):
        s += f"C{b[0] + (c[0] - a[0]) / 6:.1f} {b[1] + (c[1] - a[1]) / 6:.1f} {c[0] - (d[0] - b[0]) / 6:.1f} {c[1] - (d[1] - b[1]) / 6:.1f} {c[0]:.1f} {c[1]:.1f}"
    return s


def stroke(pts, w, colour, seed=0, cls="", again=True):
    """A crayon line: gone over twice, the second time thinner and a little off."""
    c = f' class="{cls}"' if cls else ""
    out = f'<path{c} d="{curve(pts, 0.5, seed)}" stroke="{colour}" stroke-width="{w}"/>'
    return out + (f'<path d="{curve(pts, 2.2, seed + 50)}" stroke="{colour}" stroke-width="{w * 0.45:.1f}" opacity=".55"/>' if again else "")


# Each letter's strokes; a small letter's body stands from y 34 to 74, a tall one starts near 4.
HAND = {
    "B": ([[(6, 8), (8, 40), (7, 75)], [(4, 10), (28, 4), (42, 14), (36, 30), (12, 38)], [(12, 38), (42, 40), (50, 56), (36, 73), (6, 75)]], 56),
    "i": ([[(7, 38), (8, 56), (9, 74)]], 20),
    "g": ([[(38, 40), (22, 33), (7, 44), (8, 62), (22, 69), (37, 58), (39, 40)], [(39, 38), (41, 66), (37, 92), (20, 99), (6, 90)]], 48),
    "e": ([[(8, 54), (36, 50), (35, 37), (21, 32), (7, 45), (8, 64), (22, 75), (39, 67)]], 45),
    "s": ([[(35, 39), (22, 32), (9, 40), (16, 51), (31, 57), (33, 69), (18, 76), (5, 69)]], 41),
    "t": ([[(17, 10), (17, 45), (19, 68), (31, 74)], [(2, 35), (18, 33), (34, 31)]], 34),
}


def coloured_in(shape, colour, seed, gap=6.4, angle=-52):
    """The scribble that fills a letter: one zigzag from edge to edge, straying over the line now and then."""
    rand = random.Random(seed)
    turned = affinity.rotate(shape, -angle, origin=(0, 0))
    x0, y0, x1, y1 = turned.bounds
    runs, rows, y = [], [], y0 + 3
    while y < y1:
        cut = turned.intersection(LineString([(x0 - 9, y), (x1 + 9, y)]))
        rows.append([g.bounds[::2] for g in getattr(cut, "geoms", [cut]) if g.length > 3])
        y += gap
    y = y0 + 3
    for row in rows:
        for a, b in row:
            run = next((r for r in runs if r["y"] == y - gap and r["a"] < b and r["b"] > a and not r["used"] == y), None)
            if run is None:
                run = {"pts": [], "flip": False}
                runs.append(run)
            ends = [(a + rand.uniform(-3, 3), y), (b + rand.uniform(-3, 3), y + gap * 0.4)]
            run["pts"] += ends[::-1] if run["flip"] else ends
            run.update(y=y, a=a, b=b, used=y, flip=not run["flip"])
        y += gap
    out = ""
    for r in runs:
        pts = [affinity.rotate(Point(p), angle, origin=(0, 0)) for p in r["pts"]]
        out += "M" + "L".join(f"{p.x:.1f} {p.y:.1f}" for p in pts)
    return f'<path d="{out}" stroke="{colour}" stroke-width="{gap * 1.12:.1f}"/>'


def biggest_fan():
    out, x = ['<g class="wax" fill="none" stroke-linecap="round" stroke-linejoin="round">'], 16
    turns, ups = [-4, 3, -3, 4, 2, -3, 5], [0, 3, -2, 3, 0, 2, -2]
    k = 1.06
    for i, ch in enumerate("Biggest"):
        strokes, w = HAND[ch]
        a = math.radians(turns[i])
        put = lambda p: (x + k * (p[0] * math.cos(a) - (p[1] - 40) * math.sin(a)), 6 + ups[i] + k * (40 + p[0] * math.sin(a) + (p[1] - 40) * math.cos(a)))
        for j, s in enumerate(strokes):
            out.append(stroke([put(p) for p in s], 10.5, INK, i * 9 + j))
        if ch == "i":  # its dot is a star
            cx, cy = put((8, 16))
            star = Polygon([(cx + r * math.sin(t * math.pi / 5 + 0.15), cy - r * math.cos(t * math.pi / 5 + 0.15)) for t in range(10) for r in [13 if t % 2 == 0 else 6]])
            out.append(f'<path class="star" d="{closed(star.buffer(1.5), 2.5)}" fill="{WAX["yellow"][0]}" stroke="{WAX["yellow"][1]}" stroke-width="3.5"/>')
        x += (w + 5) * k
    right = x
    top, h = 110, 118
    half = 17
    fat = lambda *lines: unary_union([LineString(l).buffer(half) for l in lines])
    F = fat([(20, 20), (24, 60), (20, 102)], [(20, 20), (50, 21), (80, 16)], [(22, 62), (66, 59)])
    A = Polygon([(56, 10), (12, 104), (104, 102)]).buffer(16).difference(Polygon([(42, 124), (58, 100), (76, 124)]).buffer(4))
    hole = heart(58, 66, 40)
    N = fat([(20, 104), (22, 60), (18, 18)], [(18, 18), (52, 64), (84, 104)], [(84, 104), (86, 60), (82, 16)])
    x = 12
    for i, (shape, colour, w) in enumerate([(F, "blue", 96), (A, "red", 118), (N, "yellow", 104)]):
        g = affinity.translate(affinity.rotate(shape, [-4, 0, 4][i], origin=(50, 60)), x, top + [2, 0, 3][i])
        wax, edge = WAX[colour]
        body = g
        if i == 1:
            hl = affinity.translate(hole, x, top)
            body = g.difference(hl.buffer(5))
        out.append(f'<path d="{closed(g, 7, 0.6, i)}" fill="#fffaf0"/>')
        out.append(coloured_in(body.buffer(-2), wax, 70 + i))
        out.append(f'<path d="{closed(g, 8, 1.1, 10 + i)}" stroke="{INK}" stroke-width="7"/><path d="{closed(g, 8, 2.4, 20 + i)}" stroke="{INK}" stroke-width="2.6" opacity=".5"/>')
        if i == 1:
            out.append(f'<g class="heart"><path d="{closed(hl, 5, 0.6, 5)}" fill="#fffaf0" stroke="{INK}" stroke-width="5.5"/></g>')
        x += w + 6
    end = x + 6
    y = top + h + 32
    # The line under it, still being drawn by the crayon at its end.
    out.append(stroke([(14, y + 2), (90, y - 5), (180, y - 1), (268, y - 8), (300, y - 4), (220, y + 5), (130, y + 9), (200, y + 13), (296, y + 9)], 7, WAX["blue"][1], 90, "line", False))
    cx, cy = 298, y + 7
    turn = f'<g class="crayon" transform="rotate(74 {cx} {cy})">'
    wax, edge = WAX["blue"]
    out.append(turn + f'<path d="M{cx - 4} {cy}L{cx - 11} {cy - 20}H{cx + 11}L{cx + 4} {cy}Z" fill="{edge}" stroke="{INK}" stroke-width="4"/><path d="M{cx - 13} {cy - 21}H{cx + 13}V{cy - 82}H{cx - 13}Z" fill="{wax}" stroke="{INK}" stroke-width="4.5"/><path d="M{cx - 12} {cy - 32}H{cx + 12}M{cx - 12} {cy - 71}H{cx + 12}" stroke="{edge}" stroke-width="4.5"/></g>')
    out.append("</g>")
    wide = max(right, end, 380)
    write("biggest-fan.svg", "Biggest Fan", f"0 0 {wide + 4:.0f} {y + 24:.0f}", out)


# ---- Overthrown: swelling, sharp-footed storybook letters on an arch, cel-shaded as the arena and the mascots are.
NIGHT, CREAM, SAND, GOLD, AMBER, RED, TEAL = "#17122b", "#fff1d6", "#f0c98c", "#ffc22e", "#e08a12", "#ef4444", "#1f9a94"  # docs/research/mocks/47a/index.html, :root


def flare(x1, y1, x2, y2, w, e1, e2=None):
    """A stroke that is w wide in its waist and spreads to e1 and e2 at its ends."""
    e2 = e1 if e2 is None else e2
    d = math.hypot(x2 - x1, y2 - y1)
    nx, ny = -(y2 - y1) / d, (x2 - x1) / d
    left, right = [], []
    for i in range(25):
        t = i / 24
        half = (w + (e1 - w) * max(0, 1 - 2 * t) ** 2.6 + (e2 - w) * max(0, 2 * t - 1) ** 2.6) / 2
        x, y = x1 + (x2 - x1) * t, y1 + (y2 - y1) * t
        left.append((x + nx * half, y + ny * half))
        right.append((x - nx * half, y - ny * half))
    return Polygon(left + right[::-1])


def oval(cx, cy, rx, ry, turn=0):
    return affinity.rotate(affinity.scale(Point(cx, cy).buffer(1, 48), rx, ry), turn)


def royal():
    stem = lambda x: flare(x, 0, x, 100, 21, 36)
    ring = lambda: oval(42, 50, 42, 53).difference(oval(42, 50, 19, 32, 12))
    bowl = oval(32, 29, 34, 30).difference(oval(33, 29, 14, 14)).intersection(box(16, -10, 90, 70))
    return {
        "O": (ring(), 84),
        "V": (unary_union([flare(10, 0, 44, 98, 23, 38, 20), flare(80, 0, 46, 98, 14, 28, 16), Polygon([(33, 84), (57, 84), (45, 110)])]), 90),
        "E": (unary_union([stem(18), flare(16, 10, 62, 9, 15, 15, 34), flare(16, 49, 52, 49, 13, 13, 30), flare(16, 90, 66, 91, 16, 16, 38)]), 68),
        "R": (unary_union([stem(18), bowl, flare(34, 50, 76, 100, 21, 18, 36)]), 84),
        "T": (unary_union([stem(39), flare(0, 10, 78, 10, 16, 40)]), 78),
        "H": (unary_union([stem(18), stem(66), box(18, 41, 66, 56)]), 84),
        "N": (unary_union([flare(14, 0, 14, 100, 15, 32), flare(70, 0, 70, 100, 15, 32), flare(10, 2, 74, 98, 23, 24)]), 84),
    }


def overthrown():
    letters = royal()
    middle, reach, rise = 250, 250, 34
    bend = lambda g: transform(segmentize(g, 4), lambda x, y: (x, y - rise * (1 - ((x - middle) / reach) ** 2)), interleaved=False)
    path = lambda g, fill, cls="": f'<path{f" class={chr(34)}{cls}{chr(34)}" if cls else ""} d="{closed(g, 5.4)}" fill="{fill}"/>'
    soft = lambda g: g.buffer(-1.6).buffer(3.2).buffer(-1.6)
    faces, places = [], {}
    def line(word, y, h, gap, squeeze=1.0):
        k = h / 100
        widths = [letters[c][1] if c != "W" else 140 for c in word]
        x = middle - (sum(widths) * k * squeeze + gap * (len(word) - 1)) / 2
        for c, w in zip(word, widths):
            if c == "W":
                places["crown"] = (x, y, k)
            else:
                g = affinity.translate(affinity.scale(letters[c][0], k * squeeze, k, origin=(0, 0)), x, y)
                faces.append(soft(bend(g)))
                if c == "O":
                    places.setdefault("hide", (x + 42 * k * squeeze, y + 50 * k, k))
            x += w * k * squeeze + gap
    line("OVER", 46, 100, 9, 1.05)
    line("THROWN", 164, 116, 4, 0.72)
    # The crown: three high points, tipping over, where the W would be.
    x, y, k = places["crown"]
    s = k * 0.86
    at = lambda g: affinity.rotate(affinity.translate(affinity.scale(g, s, s, origin=(0, 0)), x - 4, y - 14), 13, origin=(x + 50, y + 100))
    lift = lambda g: affinity.translate(at(g), 0, -rise * (1 - ((x + 45 - middle) / reach) ** 2))
    crown = lift(Polygon([(0, 20), (12, 27), (33, 62), (45, 40), (57, 4), (69, 40), (81, 62), (102, 27), (114, 20), (102, 106), (57, 113), (12, 106)]).buffer(2))
    shade = lift(Polygon([(72, 50), (81, 62), (102, 27), (114, 20), (102, 106), (76, 111)]))
    balls = [lift(Point(px, py).buffer(r)) for px, py, r in ((0, 14, 10), (57, -6, 12), (114, 14, 10))]
    band = lift(Polygon([(9, 84), (57, 92), (105, 84), (102, 106), (57, 113), (12, 106)]))
    gems = [(lift(Polygon([(57, 92), (66, 102), (57, 112), (48, 102)])), RED), (lift(Point(30, 98).buffer(5.5)), TEAL), (lift(Point(84, 98).buffer(5.5)), TEAL)]
    solid = unary_union([Polygon(r) for f in faces for r in [rings(f)[0]]])
    depth = unary_union([affinity.translate(solid.buffer(8), 0, dy) for dy in range(0, 15, 2)])
    out = [path(depth.buffer(7).buffer(-7), NIGHT, "edge")]
    hx, hy, hk = places["hide"]
    hy -= rise * (1 - ((hx - middle) / reach) ** 2)
    out.append('<g class="eyes">')
    for side in (-1, 1):
        out.append(f'<ellipse cx="{hx + side * 8:.1f}" cy="{hy + 4:.1f}" rx="7.4" ry="10.5" fill="#fff"/><circle class="pupil" cx="{hx + side * 8 + 2.6:.1f}" cy="{hy + 6:.1f}" r="4.1" fill="{NIGHT}"/>')
    out.append("</g>")
    for f in faces:
        x0, y0, x1, y1 = f.bounds
        out.append(path(f, CREAM))
        out.append(path(f.intersection(f.buffer(0).difference(affinity.translate(f, -4.5, -5.5))).buffer(-0.4), SAND))
    whole = unary_union([crown, *balls])
    out += ['<g class="crown">', path(unary_union([affinity.translate(whole.buffer(8), 0, dy) for dy in range(0, 11, 2)]), NIGHT), path(crown, GOLD), path(shade.intersection(crown), AMBER), path(band, "#b3541e")]
    out += [path(b, GOLD) for b in balls] + [path(g, c) for g, c in gems] + ["</g>"]
    x0, y0, x1, y1 = unary_union([depth, whole.buffer(9)]).bounds
    write("overthrown.svg", "Overthrown", f"{x0 - 2:.0f} {y0 - 2:.0f} {x1 - x0 + 4:.0f} {y1 - y0 + 4:.0f}", out)


biggest_fan()
overthrown()
