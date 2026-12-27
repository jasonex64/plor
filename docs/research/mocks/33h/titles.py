"""The live games' titles, drawn as shapes and not set in a font (docs/milestones/M33-33h-live-rows.md).

python3 docs/research/mocks/33h/titles.py   writes biggest-fan.svg and overthrown.svg beside this file.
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


def sketch(pts, w, colour, seed):
    """A line drawn the way a hand presses a crayon: three loose passes that part and meet again."""
    return "".join(f'<path d="{curve(pts, stray, seed + n)}" stroke="{colour}" stroke-width="{w * part:.1f}"/>' for n, (stray, part) in enumerate([(0.6, 0.72), (2.6, 0.5), (3.4, 0.34)]))


def star(cx, cy, r, turn=0.0, inner=0.47):
    return Polygon([(cx + q * math.sin(t * math.pi / 5 + turn), cy - q * math.cos(t * math.pi / 5 + turn)) for t in range(10) for q in [r if t % 2 == 0 else r * inner]])


def filled(shape, colour, seed, w=6.0, gap=6.4, angle=-52, hole=None):
    """A shape coloured in and gone round, in one crayon and the ink."""
    body = shape.difference(hole.buffer(4)) if hole else shape
    out = f'<path d="{closed(shape, 6, 0.6, seed)}" fill="#fffaf0"/>' + coloured_in(body.buffer(-2), WAX[colour][0], seed, gap, angle)
    return out + f'<path d="{closed(shape, 7, 1.0, seed + 1)}" stroke="{INK}" stroke-width="{w}"/><path d="{closed(shape, 7, 2.6, seed + 2)}" stroke="{INK}" stroke-width="{w * .4:.1f}" opacity=".55"/>'


def biggest_fan():
    out = ['<g class="wax" fill="none" stroke-linecap="round" stroke-linejoin="round">']
    # B: a post, and a heart lying on its side for its two bowls.
    lying = affinity.rotate(heart(0, 0, 96), 90, origin=(0, 0))
    lying = affinity.translate(affinity.scale(lying, 0.94, 1.12, origin=(0, 0)), 54, 62)
    out.append(f'<g class="heart">{filled(lying, "red", 11)}</g>')
    out.append(sketch([(20, 116), (24, 88), (18, 50), (20, 12), (44, 9), (66, 11)], 13, INK, 21) + sketch([(20, 115), (44, 117), (66, 113)], 12, INK, 25))
    # The rest is written, no two letters the same size.
    out.append(sketch([(120, 62), (118, 84), (123, 108)], 12, INK, 31))
    out.append(f'<g class="star">{filled(star(120, 34, 18, .2).buffer(1.5), "yellow", 33, 4.5, 5)}</g>')
    out.append(sketch([(176, 60), (158, 52), (143, 68), (148, 90), (166, 92), (178, 74), (179, 58), (182, 92), (174, 124), (156, 130), (144, 118)], 11.5, INK, 41))
    out.append(sketch([(232, 44), (210, 36), (194, 54), (200, 82), (222, 84), (235, 62), (234, 42), (240, 84), (232, 116), (214, 122), (206, 110)], 12.5, INK, 51))
    out.append(sketch([(256, 78), (274, 74), (284, 60), (272, 48), (256, 60), (254, 84), (268, 101), (292, 92)], 11.5, INK, 61))
    out.append(sketch([(332, 46), (314, 38), (304, 52), (316, 66), (330, 78), (324, 97), (302, 94)], 12, INK, 71))
    out.append(sketch([(360, 6), (356, 44), (359, 82), (368, 98), (384, 90)], 13, INK, 81))
    out.append(sketch([(338, 38), (360, 33), (394, 24)], 11.5, INK, 85))
    # F: a crayon standing on its point, and the two arms it has drawn.
    blue, navy = WAX["blue"]
    out.append(sketch([(52, 166), (78, 158), (104, 163), (126, 152)], 25, navy, 91) + sketch([(52, 163), (78, 157), (104, 160), (124, 151)], 15, blue, 93))
    out.append(sketch([(54, 212), (78, 206), (106, 208)], 23, navy, 95) + sketch([(54, 210), (78, 205), (104, 206)], 14, blue, 97))
    body = Polygon([(21, 146), (57, 143), (60, 236), (24, 238)]).buffer(3)
    tip = Polygon([(27, 240), (57, 238), (47, 264), (41, 265)]).buffer(2)
    out.append('<g class="crayon">' + filled(tip, "blue", 101, 5.5) + filled(body, "blue", 104, 6.5))
    out.append(f'<path d="M23 164Q40 160 57 162M24 220Q42 216 59 218" stroke="{navy}" stroke-width="6"/><path d="M33 176q8 -5 13 1t-10 9t11 9t-10 9" stroke="{INK}" stroke-width="4"/></g>')
    # A: a star with the hole of an A in it.
    big = affinity.scale(star(190, 212, 74, 0, .52), 1, 1).buffer(4)
    hole = Polygon([(190, 188), (203, 212), (177, 212)]).buffer(3)
    out.append(filled(big, "yellow", 111, 7, 6.6, -40, hole))
    out.append(f'<path d="{closed(hole, 5, .6, 114)}" fill="#fffaf0" stroke="{INK}" stroke-width="6"/>')
    # N: one scribble, up and down and up, that never leaves the paper.
    pen, pts = random.Random(5), []
    for (x0, y0), (x1, y1) in [((290, 262), (286, 156)), ((286, 156), (372, 258)), ((372, 258), (376, 148))]:
        d = math.hypot(x1 - x0, y1 - y0)
        ax, ay = (x1 - x0) / d, (y1 - y0) / d
        n = int(d / 7)
        for t in range(n + 1):
            side = 12 if len(pts) % 2 else -12
            f = t / n
            # Each swing runs across the letter's leg and a little along it.
            pts.append((x0 + (x1 - x0) * f + abs(ay) * side + pen.uniform(-2.4, 2.4), y0 + (y1 - y0) * f - side * 0.42 + pen.uniform(-3, 3)))
    d = "M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in pts)
    purple = ("#a583e0", "#6b46b0")
    out.append(f'<path d="{d}" stroke="{purple[1]}" stroke-width="11"/><path class="scribble" d="{d}" stroke="{purple[0]}" stroke-width="7"/>')
    out.append("</g>")
    write("biggest-fan.svg", "Biggest Fan", "4 -4 402 290", out)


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


biggest_fan()
overthrown()
