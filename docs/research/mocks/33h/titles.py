"""The live games' hand-cut titles, drawn as shapes and not set in a font (docs/milestones/M33-33h-live-rows.md).

python3 docs/research/mocks/33h/titles.py   writes biggest-fan.svg and overthrown.svg beside this file.
Needs shapely 2 (pip install shapely). The same input always gives the same files: every wobble is seeded.
Each letter is its own outline in a box 100 high, cut roughly: corners rounded, then the edge strayed twice, once slowly
(an unsteady hand) and once finely (paper that tore). A repeated letter is cut again with another seed, so no two match.
"""
import math, random
from pathlib import Path
from shapely import affinity
from shapely.geometry import Polygon, Point
from shapely.ops import unary_union

HERE = Path(__file__).parent
INK, NIGHT = "#2a211c", "#17122b"

# letter: (outline, holes, width)
L = {
    "B": ([(0, 3), (46, -2), (67, 10), (68, 32), (55, 47), (75, 62), (74, 85), (54, 101), (2, 102)], [[(28, 23), (41, 21), (45, 30), (40, 38), (28, 38)], [(29, 60), (45, 58), (50, 69), (44, 79), (29, 80)]], 75),
    "G": ([(38, -2), (62, 4), (72, 17), (57, 35), (44, 25), (33, 29), (27, 50), (33, 74), (47, 77), (49, 66), (38, 65), (38, 45), (75, 44), (75, 91), (42, 102), (14, 95), (0, 70), (0, 32), (14, 8)], [], 75),
    "E": ([(0, 1), (58, -2), (60, 23), (28, 25), (28, 38), (52, 36), (53, 60), (28, 62), (29, 77), (62, 75), (61, 100), (1, 102)], [], 62),
    "S": ([(64, 8), (57, 31), (38, 23), (29, 28), (35, 37), (58, 46), (70, 65), (63, 90), (39, 102), (10, 98), (-1, 88), (8, 66), (30, 78), (42, 73), (35, 63), (12, 54), (0, 36), (6, 12), (31, -2)], [], 70),
    "T": ([(0, 1), (72, -3), (73, 23), (51, 25), (52, 101), (22, 100), (23, 25), (1, 27)], [], 73),
    "F": ([(0, 0), (66, -3), (65, 23), (29, 25), (29, 42), (57, 40), (56, 64), (29, 66), (30, 101), (1, 100)], [], 64),
    # No bar: what stands between the legs is the title's own picture.
    "A": ([(41, 0), (69, -2), (111, 100), (80, 102), (55, 40), (31, 101), (-2, 99)], [], 109),
    "N": ([(0, 0), (29, -2), (57, 48), (56, 0), (84, -1), (85, 100), (59, 102), (28, 52), (29, 101), (1, 100)], [], 85),
    "O": ([(42, -2), (68, 5), (84, 26), (86, 60), (74, 90), (46, 102), (18, 95), (2, 72), (0, 34), (14, 8)], [[(43, 27), (57, 36), (60, 56), (52, 73), (40, 75), (28, 64), (26, 42), (33, 30)]], 86),
    "V": ([(0, 0), (31, -2), (46, 55), (60, 0), (90, 1), (62, 101), (30, 100)], [], 90),
    "R": ([(0, 2), (48, -2), (70, 12), (71, 38), (56, 57), (79, 98), (47, 102), (30, 66), (30, 101), (1, 100)], [[(28, 23), (42, 21), (45, 33), (39, 42), (28, 43)]], 78),
    "H": ([(0, 0), (29, 0), (29, 36), (54, 35), (53, -1), (82, 0), (83, 101), (55, 100), (54, 62), (29, 63), (30, 102), (1, 100)], [], 83),
}


def cut(shape, seed, slow=1.5, fine=0.75, step=3.2, r=3.2):
    """Round the corners, then stray each ring: a slow wave and a fine tear."""
    shape = shape.buffer(-r).buffer(2 * r).buffer(-r)
    rand = random.Random(seed)

    def ring(line):
        n = max(10, int(line.length / step))
        waves = [(rand.randint(2, 7), rand.uniform(0, math.tau), rand.uniform(0.3, 1)) for _ in range(4)]
        out = []
        for i in range(n):
            t = i / n
            a, b = line.interpolate(t, normalized=True), line.interpolate((t + 0.002) % 1, normalized=True)
            dx, dy = b.x - a.x, b.y - a.y
            d = math.hypot(dx, dy) or 1
            off = slow * sum(w * math.sin(k * math.tau * t + p) for k, p, w in waves) / 2 + rand.gauss(0, fine)
            out.append((a.x - dy / d * off, a.y + dx / d * off))
        return out

    polys = [shape] if shape.geom_type == "Polygon" else list(shape.geoms)
    return [[ring(p.exterior)] + [ring(h) for h in p.interiors] for p in polys]


def d(cuts):
    """Rings to a path, through the points' midpoints, so the tear is soft."""
    s = ""
    for rings in cuts:
        for pts in rings:
            mid = lambda a, b: f"{(a[0] + b[0]) / 2:.1f} {(a[1] + b[1]) / 2:.1f}"
            s += "M" + mid(pts[-1], pts[0])
            for i, p in enumerate(pts):
                s += f"Q{p[0]:.1f} {p[1]:.1f} {mid(p, pts[(i + 1) % len(pts)])}"
            s += "Z"
    return s


def letter(ch, x, y, h, seed, lean=0.0, sx=1.0):
    outline, holes, w = L[ch]
    g = Polygon(outline, holes)
    k = h / 100
    g = affinity.scale(g, k * sx, k, origin=(0, 0))
    g = affinity.rotate(g, lean, origin=(w * k * sx / 2, h / 2))
    return affinity.translate(g, x, y), w * k * sx


def heart(cx, cy, w):
    t = [i / 60 * math.tau for i in range(60)]
    pts = [(16 * math.sin(a) ** 3, -(13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a))) for a in t]
    return Polygon([(cx + x * w / 32, cy + y * w / 32) for x, y in pts])


def path(shape, fill, seed, cls="", **kw):
    c = f' class="{cls}"' if cls else ""
    return f'<path{c} d="{d(cut(shape, seed, **kw))}" fill="{fill}"/>'


def svg(name, label, box, body):
    text = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}" role="img" aria-label="{label}">\n' + "\n".join(body) + "\n</svg>\n"
    (HERE / name).write_text(text)
    print(name, len(text), "bytes")


def scribble(pts, w, colour, cls):
    s = f"M{pts[0][0]} {pts[0][1]}"
    for i in range(1, len(pts) - 1):
        s += f"Q{pts[i][0]} {pts[i][1]} {(pts[i][0] + pts[i + 1][0]) / 2:.1f} {(pts[i][1] + pts[i + 1][1]) / 2:.1f}"
    s += f"L{pts[-1][0]} {pts[-1][1]}"
    return f'<path class="{cls}" d="{s}" fill="none" stroke="{colour}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'


def biggest_fan():
    out, red, dark = [], "#f0685c", "#b8322a"  # src/app/live/crayon-lines.ts, CRAYONS: red
    x, h = 6, 70
    leans = [-3, 0, 2, -2, 1, -3, 3]
    ups = [4, 0, 5, 1, 4, 0, 3]
    for i, ch in enumerate("BIGGEST"):
        if ch == "I":  # a crayon standing on its end
            cx = x + 13
            body = Polygon([(cx - 12, 26), (cx + 12, 25), (cx + 13, 77), (cx - 12, 78)])
            tip = Polygon([(cx - 10, 24), (cx - 4, 1), (cx + 4, 0), (cx + 10, 24)])
            out += ['<g class="crayon">', path(tip, dark, 21, slow=0.5, fine=0.4, r=1.5), path(body, red, 22, slow=0.6, fine=0.4, r=1.5)]
            for yy in (33, 69):
                out.append(scribble([(cx - 11, yy), (cx, yy + 1), (cx + 11, yy - 0.5)], 3.4, dark, "band"))
            out.append("</g>")
            x += 26 + 6
            continue
        g, w = letter(ch, x, ups[i], h, i, leans[i])
        out.append(path(g, "currentColor", 100 + i, slow=1.3, fine=0.42, step=4, r=2.6))
        x += w + 6
    right = x - 6
    h2, y2 = 118, 86
    f = L["F"][2] * h2 / 100
    total = (L["F"][2] + L["A"][2] + L["N"][2]) * h2 / 100
    sx = (right - 6 - 14) / total
    x = 6
    for i, ch in enumerate("FAN"):
        g, w = letter(ch, x, y2 + [2, -1, 1][i], h2, i, [-1.5, 0, 2][i], sx)
        out.append(path(g, "currentColor", 200 + i, slow=2, fine=0.6, step=5, r=3.8))
        if ch == "A":
            ax = x + w * 0.5
        x += w + 7
    whole = heart(ax, y2 + 95, 64)
    out += ['<g class="heart">', path(whole.buffer(5), "var(--ground, #f6efe0)", 30, slow=0.6, fine=0.2, r=0.6), path(whole, red, 31, slow=0.7, fine=0.3, step=4, r=0.6)]
    out.append(scribble([(ax - 17, y2 + 86), (ax - 15, y2 + 79), (ax - 8, y2 + 77)], 4.5, "#fffaf0", "shine") + "</g>")
    y = y2 + h2 + 16
    out.append(scribble([(10, y + 4), (90, y - 3), (190, y), (right - 6, y - 6), (right - 20, y + 3), (200, y + 9), (120, y + 11), (170, y + 14), (300, y + 13)], 6.5, red, "line"))
    svg("biggest-fan.svg", "Biggest Fan", f"0 -4 {right + 6:.0f} {y + 26:.0f}", out)


def overthrown():
    cream, gold, shade = "#fff1d6", "#ffc22e", "#d98a12"  # docs/research/mocks/47a/index.html, :root
    faces, extras = [], []
    def word(text, x, y, h, leans, ups, sx, seed):
        for i, ch in enumerate(text):
            if ch == "W":
                k = h / 100
                pts = [(0, 14), (30, 52), (54, 2), (78, 52), (108, 12), (98, 102), (10, 102)]
                crown = affinity.rotate(affinity.translate(affinity.scale(Polygon(pts), k, k, origin=(0, 0)), x, y - 9), 9, origin=(x + 54 * k, y + h))
                balls = [affinity.rotate(Point(x + px * k, y - 9 + py * k).buffer(9.5 * k), 9, origin=(x + 54 * k, y + h)) for px, py in ((0, 8), (54, -4), (108, 6))]
                band = affinity.rotate(affinity.translate(affinity.scale(Polygon([(7, 80), (101, 80), (99, 103), (9, 103)]), k, k, origin=(0, 0)), x, y - 9), 9, origin=(x + 54 * k, y + h))
                gems = [affinity.rotate(affinity.translate(affinity.scale(Point(gx, 91).buffer(gr), k, k, origin=(0, 0)), x, y - 9), 9, origin=(x + 54 * k, y + h)) for gx, gr in ((28, 5), (54, 7), (80, 5))]
                extras.append(("crown", unary_union([crown] + balls), band, gems))
                x += 108 * k + 5
                continue
            g, w = letter(ch, x, y + ups[i], h, i, leans[i], sx)
            faces.append((g, seed + i))
            if ch == "O":
                extras.append(("eyes" if text == "OVER" else "shut", x + w / 2, y + ups[i] + h / 2, w))
            x += w + 5
        return x - 5
    r1 = word("OVER", 14, 16, 112, [-4, 2, -1, 3], [2, -2, 2, 0], 1.12, 300)
    r2 = word("THROWN", 10, 140, 84, [2, -2, 1, -3, 0, 3], [0, 3, 0, 2, 0, 1], 0.93, 400)
    right = max(r1, r2)
    out = []
    # The edge is one dark shape under all the letters, so they hold together on any ground.
    crown = next(e for e in extras if e[0] == "crown")
    filled = [Polygon(f.exterior) for f, _ in faces]
    out.append(path(unary_union([f.buffer(6.5) for f in filled]), NIGHT, 1, "edge", slow=0.8, fine=0.4, step=5, r=1))
    for kind, *e in extras:
        if kind == "eyes":  # somebody is hiding in the O
            cx, cy, w = e
            out.append('<g class="eyes">')
            for s in (-1, 1):
                out.append(path(affinity.scale(Point(cx + s * w * 0.095, cy + 3).buffer(w * 0.092), 1, 1.25), "#fff", 50 + s, slow=0.3, fine=0.2, step=2, r=0.5))
            out.append("".join(f'<circle class="pupil" cx="{cx + s * w * 0.095 + 3.2:.1f}" cy="{cy + 5:.1f}" r="{w * 0.045:.1f}" fill="{NIGHT}"/>' for s in (-1, 1)) + "</g>")
    for g, seed in faces:
        out.append(path(g, cream, seed, slow=1.5, fine=0.45, step=4.4, r=2.8))
    _, body, band, gems = crown
    out += ['<g class="crown">', path(body.buffer(6.5), NIGHT, 60, slow=0.6, fine=0.4, r=1), path(body, gold, 61, slow=0.9, fine=0.5, r=1.6), path(band, shade, 62, slow=0.6, fine=0.4, r=1.2)]
    out += [path(g, c, 63 + i, slow=0.2, fine=0.2, step=2, r=0.4) for i, (g, c) in enumerate(zip(gems, ("#ef4444", "#1f9a94", "#ef4444")))]
    out.append("</g>")
    svg("overthrown.svg", "Overthrown", f"0 0 {right + 14:.0f} 240", out)


biggest_fan()
overthrown()
