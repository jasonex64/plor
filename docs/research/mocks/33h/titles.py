"""The live games' titles, drawn as shapes and not set in a font (docs/milestones/M33-33h-live-rows.md).

python3 docs/research/mocks/33h/titles.py   writes biggest-fan.svg, biggest-fan-coloured.svg and overthrown.svg beside this file.
Needs shapely 2 (pip install shapely). The same input always gives the same files: every wobble is seeded.
Each title is drawn the way its own game is: Biggest Fan in crayon, Overthrown as its arena is built.
"""
import math, random
from pathlib import Path
from shapely import affinity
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


# ---- Biggest Fan: letters cut by hand and rubbed in with crayon.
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


# Letters cut by hand, each its own outline in a box 100 high: (outline, holes, width).
CUT = {
    "B": ([(0, 3), (46, -2), (67, 10), (68, 32), (55, 47), (75, 62), (74, 85), (54, 101), (2, 102)], [[(28, 23), (41, 21), (45, 30), (40, 38), (28, 38)], [(29, 60), (45, 58), (50, 69), (44, 79), (29, 80)]], 75),
    "G": ([(38, -2), (62, 4), (72, 17), (57, 35), (44, 25), (33, 29), (27, 50), (33, 74), (47, 77), (49, 66), (38, 65), (38, 45), (75, 44), (75, 91), (42, 102), (14, 95), (0, 70), (0, 32), (14, 8)], [], 75),
    "E": ([(0, 1), (58, -2), (60, 23), (28, 25), (28, 38), (52, 36), (53, 60), (28, 62), (29, 77), (62, 75), (61, 100), (1, 102)], [], 62),
    "S": ([(64, 8), (57, 31), (38, 23), (29, 28), (35, 37), (58, 46), (70, 65), (63, 90), (39, 102), (10, 98), (-1, 88), (8, 66), (30, 78), (42, 73), (35, 63), (12, 54), (0, 36), (6, 12), (31, -2)], [], 70),
    "T": ([(0, 1), (72, -3), (73, 23), (51, 25), (52, 101), (22, 100), (23, 25), (1, 27)], [], 73),
    "F": ([(0, 0), (66, -3), (65, 23), (29, 25), (29, 42), (57, 40), (56, 64), (29, 66), (30, 101), (1, 100)], [], 64),
    "A": ([(41, 0), (69, -2), (111, 100), (80, 102), (55, 40), (31, 101), (-2, 99)], [], 109),
    "N": ([(0, 0), (29, -2), (57, 48), (56, 0), (84, -1), (85, 100), (59, 102), (28, 52), (29, 101), (1, 100)], [], 85),
}


def letter(ch, x, y, h, lean, soft, wide=1.0):
    outline, holes, w = CUT[ch]
    k = h / 100
    g = affinity.scale(Polygon(outline, holes), k * wide, k, origin=(0, 0))
    g = affinity.translate(affinity.rotate(g, lean, origin=(w * k * wide / 2, h / 2)), x, y)
    return g.buffer(-soft).buffer(2 * soft).buffer(-soft), w * k * wide


def biggest_fan(name, coloured):
    """Two motifs only: a crayon for the i and a heart in the A. coloured: FAN filled in with three crayons instead of ink."""
    out, (red, dark) = ['<g class="wax" fill="none" stroke-linecap="round" stroke-linejoin="round">'], WAX["red"]
    solid = lambda g, seed: f'<path d="{closed(g, 5, 0.7, seed)}" fill="{INK}"/>'
    x = 8
    for i, (ch, lean, up) in enumerate(zip("BIGGEST", [-3, 0, 2, -2, 1, -3, 3], [4, 0, 5, 1, 4, 0, 3])):
        if ch == "I":  # a crayon standing on its end
            cx = x + 13
            tip, body = Polygon([(cx - 9, 25), (cx - 4, 1), (cx + 4, 0), (cx + 9, 25)]).buffer(1), Polygon([(cx - 11, 27), (cx + 11, 26), (cx + 12, 76), (cx - 11, 77)]).buffer(1.5)
            out.append(f'<g class="crayon"><path d="{closed(tip, 4, .3, 21)}" fill="{dark}"/><path d="{closed(body, 5, .4, 22)}" fill="{red}"/><path d="M{cx - 11} 35L{cx + 11} 34M{cx - 11} 69L{cx + 11} 68" stroke="{dark}" stroke-width="3.4"/></g>')
            x += 32
            continue
        g, w = letter(ch, x, up, 70, lean, 4.6)
        out.append(solid(g, 100 + i))
        x += w + 6
    right = x - 6
    top, h = 88, 118
    if coloured:
        half = 17
        fat = lambda *lines: unary_union([LineString(l).buffer(half) for l in lines])
        F = fat([(20, 20), (24, 60), (20, 102)], [(20, 20), (50, 21), (80, 16)], [(22, 62), (66, 59)])
        A = Polygon([(56, 10), (12, 104), (104, 102)]).buffer(16).difference(Polygon([(42, 124), (58, 100), (76, 124)]).buffer(4))
        N = fat([(20, 104), (22, 60), (18, 18)], [(18, 18), (52, 64), (84, 104)], [(84, 104), (86, 60), (82, 16)])
        k = (right - 8) / 344
        x = 8
        for i, (shape, colour, w) in enumerate([(F, "blue", 96), (A, "red", 118), (N, "yellow", 104)]):
            place = lambda g: affinity.translate(affinity.scale(g, k, k, origin=(0, 0)), x, top + [2, 0, 3][i])
            g = place(affinity.rotate(shape, [-4, 0, 4][i], origin=(50, 60)))
            hole = place(heart(58, 66, 40)) if i == 1 else None
            out.append(f'<path d="{closed(g, 7, 0.6, i)}" fill="#fffaf0"/>' + coloured_in((g.difference(hole.buffer(4)) if hole else g).buffer(-2), WAX[colour][0], 70 + i))
            out.append(f'<path d="{closed(g, 8, 1.1, 10 + i)}" stroke="{INK}" stroke-width="7"/>')
            if hole:
                out.append(f'<g class="heart"><path d="{closed(hole, 5, 0.6, 5)}" fill="#fffaf0" stroke="{INK}" stroke-width="5.5"/></g>')
            x += (w + 8) * k
    else:
        gap = 9
        wide = (right - 8 - 2 * gap) / (sum(CUT[c][2] for c in "FAN") * h / 100)
        x = 8
        for i, ch in enumerate("FAN"):
            g, w = letter(ch, x, top + [2, 0, 3][i], h, [-1.5, 0, 1.5][i], 6.5, wide)
            if ch == "A":
                cut = heart(x + w / 2, top + 86, 74)
                g = g.difference(cut.buffer(6))
                out.append(f'<g class="heart"><path d="{closed(cut, 5, 0.5, 5)}" fill="{red}"/></g>')
            out.append(solid(g, 200 + i))
            x += w + gap
    y = top + h + (20 if coloured else 14)
    out.append(f'<path class="line" d="{curve([(12, y + 4), (110, y - 2), (220, y), (right - 12, y - 3), (right - 20, y + 5), (230, y + 8), (134, y + 13), (210, y + 16), (300, y + 13)], 0.4, 90)}" stroke="{red}" stroke-width="6.5"/></g>')
    write(name, "Biggest Fan", f"0 -4 {right + 8:.0f} {y + 26:.0f}", out)


# ---- Overthrown: fat, soft-cornered blocks with one ink line, a lit face and a wooden side, as its arena and mascots are drawn.
INKY, CREAM, SAND, WOOD, GOLD, AMBER, RED = "#17122b", "#fff1d6", "#f3d9a6", "#b8743a", "#ffc22e", "#e3a528", "#ef4444"  # docs/research/mocks/47a/index.html, :root, and art/throne.svg
CAT, CAT_DARK = "#9b63dd", "#7a45bd"


def limb(x1, y1, x2, y2, w1, w2):
    d = math.hypot(x2 - x1, y2 - y1)
    nx, ny = -(y2 - y1) / d / 2, (x2 - x1) / d / 2
    return Polygon([(x1 + nx * w1, y1 + ny * w1), (x2 + nx * w2, y2 + ny * w2), (x2 - nx * w2, y2 - ny * w2), (x1 - nx * w1, y1 - ny * w1)])


def oval(cx, cy, rx, ry):
    return affinity.scale(Point(cx, cy).buffer(1, 48), rx, ry)


def blocks():
    bowl = oval(42, 32, 40, 34).union(box(14, -2, 42, 66)).difference(oval(47, 32, 11, 9))
    return {
        "V": (unary_union([limb(17, 0, 46, 100, 40, 30), limb(79, 0, 50, 100, 38, 30)]), 96),
        "E": (unary_union([limb(19, 0, 17, 100, 36, 38), limb(10, 14, 70, 12, 28, 30), limb(10, 50, 62, 50, 24, 24), limb(10, 87, 74, 86, 27, 30)]), 74),
        "R": (unary_union([limb(18, 0, 17, 100, 36, 38), bowl, limb(44, 54, 68, 100, 34, 40)]), 86),
        "T": (unary_union([limb(0, 15, 86, 13, 32, 32), limb(43, 10, 43, 100, 34, 40)]), 86),
        "H": (unary_union([limb(18, 0, 17, 100, 36, 38), limb(70, 0, 72, 100, 36, 38), box(18, 36, 72, 64)]), 90),
        "N": (unary_union([limb(15, 0, 14, 100, 28, 31), limb(83, 0, 84, 100, 28, 31), limb(17, 10, 81, 90, 31, 31)]), 99),
    }


def overthrown():
    letters, out = blocks(), []
    path = lambda g, fill, more="": f'<path d="{closed(g, 4.5)}" fill="{fill}"{more}/>'
    soft = lambda g: g.buffer(-6).buffer(11).buffer(-5)

    def block(face, side=13):
        solid = Polygon(rings(face)[0])
        deep = unary_union([affinity.translate(solid, 0, dy) for dy in range(0, side + 1, 2)])
        ink = deep.buffer(6)
        lit = face.intersection(affinity.translate(face, -6, -7)).buffer(-0.2)
        return path(ink, INKY) + path(deep, WOOD) + path(face.buffer(3), INKY) + path(face, SAND) + path(lit, CREAM)

    def put(g, x, y, k, turn, squeeze=1.0):
        return affinity.rotate(affinity.translate(affinity.scale(g, k * squeeze, k, origin=(0, 0)), x, y), turn, origin=(x + 45 * k, y + 50 * k))

    # OVER, with a cat hiding in the O.
    ox, oy = 66, 74
    ring = oval(ox, oy, 60, 60).difference(oval(ox, oy + 2, 32, 33))
    hole = oval(ox, oy + 2, 32, 33)
    x = 134
    row = []
    for ch, turn, dy in (("V", -4, 6), ("E", 3, 0), ("R", -3, 8)):
        g, w = letters[ch]
        row.append(soft(put(g, x, 18 + dy, 1.08, turn)))
        x += w * 1.08 + 7
    out.append(block(ring))
    out.append(f'<clipPath id="hide"><path d="{closed(hole, 4)}"/></clipPath><g clip-path="url(#hide)">' + path(hole.buffer(2), "#372c63"))
    out.append('<g class="cat">')
    cat = unary_union([oval(ox, oy + 30, 27, 30), Polygon([(ox - 26, oy + 22), (ox - 23, oy - 10), (ox - 4, oy + 5)]).buffer(2), Polygon([(ox + 26, oy + 22), (ox + 23, oy - 10), (ox + 4, oy + 5)]).buffer(2)])
    out.append(path(cat.buffer(4), INKY) + path(cat, CAT_DARK) + path(cat.intersection(affinity.translate(cat, -5, -3)), CAT))
    out.append(f'<g class="blink" fill="{INKY}"><circle cx="{ox - 10}" cy="{oy + 19}" r="3.8"/><circle cx="{ox + 10}" cy="{oy + 19}" r="3.8"/></g><path d="M{ox - 5} {oy + 28}H{ox + 5}" stroke="{INKY}" stroke-width="3.6" stroke-linecap="round"/></g></g>')
    out.append(path(hole.buffer(3).difference(hole.buffer(-1)), INKY, ' fill-rule="evenodd"'))
    out += [block(g) for g in row]
    top = x
    # THROWN, with the crown knocked loose for its W.
    k, sq = 0.98, 0.9
    x, y = -34, 150
    second, spot = [], None
    for ch, turn, dy in (("T", -4, 6), ("H", 2, 0), ("R", -2, 5), ("O", 0, 0), ("W", 0, 0), ("N", 4, 2)):
        if ch == "O":
            second.append(oval(x + 43, y + 51, 46, 52).difference(oval(x + 43, y + 51, 13, 17)))
            x += 95
        elif ch == "W":
            spot = x
            x += 124
        else:
            g, w = letters[ch]
            second.append(soft(put(g, x, y + dy, k, turn, sq)))
            x += w * k * sq + 8
    out += [block(g) for g in second]
    # The arena's own crown (art/icons/crown.svg), taller.
    cx, cy = spot + 57, y + 52
    at = lambda pts: affinity.rotate(Polygon([(cx + px * 1.92, cy + (py + 3) * 2.75) for px, py in pts]), 9, origin=(cx, cy))
    crown = at([(-24, 14), (-29, -13), (-13, -1), (0, -20), (13, -1), (29, -13), (24, 14)]).buffer(3)
    half = at([(7, 16), (7, -9), (13, -1), (31, -15), (26, 16)])
    band = at([(-27, 9), (27, 9), (26, 18), (-26, 18)])
    out.append('<g class="crown">' + path(unary_union([affinity.translate(crown, 0, d) for d in (0, 4, 8)]).buffer(6), INKY) + path(crown, GOLD) + path(crown.intersection(half), AMBER) + path(crown.intersection(band), "#c98a12"))
    gem = affinity.rotate(oval(cx, cy + 14, 9, 9), 9, origin=(cx, cy))
    out.append(path(gem.buffer(3.5), INKY) + path(gem, RED) + "</g>")
    write("overthrown.svg", "Overthrown", f"{-50} {0} {max(top, x) + 62:.0f} 282", out)


biggest_fan("biggest-fan.svg", False)
biggest_fan("biggest-fan-coloured.svg", True)
overthrown()
