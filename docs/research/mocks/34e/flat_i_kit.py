"""Frame kit. A frame is a border ring plus drawings hung on a leaderboard row (a rounded box, 56px tall, any width from 300 to 700px).
from flat_i_kit import *   gives you:

SHAPES (all return an SVG string; join them with +; later ones are painted on top)
  p(d,c) filled path      st(d,c,w) stroked path, round caps      rc(x,y,w,h,c,r=0) rect      ci(x,y,r,c) circle
  el(x,y,rx,ry,c,a=0) ellipse, rotated a degrees      star(x,y,r,c,k=.42,n=4) star with n points, inner radius k*r
  g(x,y,a,body) moves body to x,y and turns it a degrees      sc(body,k) scales body
  grid(rows,colours,s=2) pixel art: rows is a list of equal-length strings, colours maps a letter to a hex, '.' is empty, s is px per cell
FRAME: frame(n, rings=[...], pieces=[...])   n is the frame's number in NAMES
RINGS, listed outside in
  ring(c,w=5)               a solid border w px wide that hugs the row's edge
  band([c1,c2,...],w=6)     the same, its colour running left to right through the list
  hair(d,w,c,dash=False)    a thin line w px wide, its outer edge d px outside the row (d up to 8), dashed if asked; d of 1 or 2 is an inner keyline
PIECES, painted in order over the rings
  corner(where,w,h,body,over=6,side=6)   where is 'tl','tr','bl','br'. body is drawn in a w by h box. The box reaches `over` px in over the row's edge
        and h-over px outside it (h-over must be 20 or less). `side` is how far the box sticks out past the row's left or right end (8 or less; negative moves it inward).
  mid(edge,w,h,body,over=5,dx=0)         edge is 'top' or 'bottom'. The box is centred on that edge, moved dx px.
  at(edge,pct,w,h,body,over=4)           the box is centred pct percent along that edge (use 25 to 75).
  run(edge,w,h,tile,gap=0,l=60,r=60)     tile (a w by h drawing) repeats along the edge between l px from the left end and r px from the right end.
        gap is the space between tile and row edge; h+gap must be 20 or less. The browser fits a whole number of tiles, so the tile's left and right edges must join
        up when repeated, and no shape may cross them unless it continues in the next tile.
  side(where,w,h,body,out=8)             where is 'left' or 'right': a small box centred on that end of the row, sticking out `out` px (8 or less), w 14 or less.
In every box y grows downward: for a top box the row is at the bottom of the box, for a bottom box the row is at the TOP of the box. Nothing is flipped for you."""
import math
from kit import svg as _svg, f
from styles_1 import g
from flat_a import star, MASK
from flat_b import st, ci
from flat_d import uri, rc
from flat_e import el, p
NAMES = {
    1: ('Wash Day', 'Uncommon'),
    2: ('Sunny Side', 'Uncommon'),
    3: ('Hardware Drawer', 'Uncommon'),
    4: ('Pickles', 'Uncommon'),
    5: ('Pencil Case', 'Uncommon'),
    6: ('Bath Time', 'Uncommon'),
    7: ('Dog Walk', 'Uncommon'),
    8: ('Moving Day', 'Uncommon'),
    9: ('Crossword', 'Uncommon'),
    10: ('Lemonade', 'Uncommon'),
    11: ('Bike Ride', 'Uncommon'),
    12: ('Jigsaw', 'Uncommon'),
    13: ('Bin Night', 'Uncommon'),
    14: ('Paper Clips', 'Uncommon'),
    15: ('Air Mail', 'Rare'),
    16: ('Bowling Alley', 'Rare'),
    17: ('Fruit Stand', 'Rare'),
    18: ('Window Seat', 'Rare'),
    19: ('City Pigeons', 'Rare'),
    20: ('Grocery Run', 'Rare'),
    21: ('Alpine Lift', 'Rare'),
    22: ('Car Wash', 'Rare'),
    23: ('Badminton', 'Rare'),
    24: ('On Air', 'Rare'),
    25: ('Squirrel Cache', 'Rare'),
    26: ('Under Construction', 'Rare'),
    27: ('Beachcomber Crab', 'Rare'),
    28: ('Hair Salon', 'Rare'),
    29: ('Takeout', 'Rare'),
    30: ('Duck Crossing', 'Rare'),
    31: ('Fire Station', 'Rare'),
    32: ('Cuckoo Clock', 'Epic'),
    33: ('Ant Farm', 'Epic'),
    34: ('Shadow Theatre', 'Epic'),
    35: ('Blue Willow', 'Epic'),
    36: ('Moth Collector', 'Epic'),
    37: ('Cheese Heist', 'Epic'),
    38: ('Bat Cave', 'Epic'),
    39: ('Silk Road', 'Epic'),
    40: ('Mole Patrol', 'Epic'),
    41: ('Deep Dive', 'Epic'),
    42: ('Tudor Maze', 'Epic'),
    43: ('Pool Hall', 'Epic'),
    44: ('Peacock Court', 'Legendary'),
    45: ('Grand Organ', 'Legendary'),
    46: ('Midnight Expressway', 'Legendary'),
    47: ('Orca Passage', 'Legendary'),
    48: ('Ember Forge', 'Legendary'),
    49: ('Masquerade', 'Legendary'),
    50: ('Balloon Regatta', 'Legendary'),
}
FRAMES = {}
# Frames whose drawings run a pixel or two past their own box, moved in by that much: number: (top px, bottom px), as measure.mjs read them.
NUDGE = {5: (0, 1), 8: (0, 1), 9: (0, 1), 10: (2, 0), 12: (0, 1), 15: (0, 1), 25: (0, 1), 27: (1, 0), 28: (1, 0), 29: (1, 0), 31: (1, 0), 33: (4, 0), 35: (1, 0), 36: (1, 1), 39: (1, 0), 41: (2, 0), 44: (2, 0), 45: (1, 0), 47: (1, 0), 48: (2, 0), 49: (1, 0)}
def _nudge(n, v):
    import re
    t, b = NUDGE.get(n, (0, 0))
    v = re.sub(r'style="top:(-[\d.]+)px', lambda m: f'style="top:{f(float(m.group(1))+t)}px', v)
    return re.sub(r'style="bottom:(-[\d.]+)px', lambda m: f'style="bottom:{f(float(m.group(1))+b)}px', v)
def sc(body, k): return f'<g transform="scale({k})">{body}</g>'
def grid(rows, colours, s=2):
    out = ''
    for y, r in enumerate(rows):
        assert len(r) == len(rows[0]), ('uneven pixel row', y, r)
        x = 0
        while x < len(r):
            x2 = x
            while x2 < len(r) and r[x2] == r[x]: x2 += 1
            if r[x] != '.': out += f'<rect x="{f(x*s)}" y="{f(y*s)}" width="{f((x2-x)*s)}" height="{f(s)}" fill="{colours[r[x]]}" shape-rendering="crispEdges"/>'
            x = x2
    return out
def ring(c, w=5): return ('css', f'inset:-{w-1}px;border:{w}px solid {c};border-radius:{11+w}px')
def band(cs, w=6): return ('css', f'inset:-{w-1}px;padding:{w}px;border-radius:{11+w}px;background:linear-gradient(90deg,{",".join(cs)});{MASK}')
def hair(d, w, c, dash=False):
    assert d <= 8, 'hair d is 8 or less'
    return ('css', f'inset:-{d}px;border:{w}px {"dashed" if dash else "solid"} {c};border-radius:{11+d}px')
def _v(edge, h, over):
    over = max(over, h - 20)
    assert over <= 10, 'over is 10 or less'
    return f'{edge}:{f(over-h)}px'
def corner(where, w, h, body, over=6, side=6):
    assert side <= 8, 'side is 8 or less'
    return ('dec', _svg(f'{_v("top" if where[0]=="t" else "bottom",h,over)};{"left" if where[1]=="l" else "right"}:{f(-side)}px', w, h, body))
def mid(edge, w, h, body, over=5, dx=0): return ('dec', _svg(f'{_v(edge,h,over)};left:calc(50% - {f(w/2-dx)}px)', w, h, body))
def at(edge, pct, w, h, body, over=4): return ('dec', _svg(f'{_v(edge,h,over)};left:calc({pct}% - {f(w/2)}px)', w, h, body))
def run(edge, w, h, tile, gap=0, l=60, r=60):
    assert h + gap <= 20, 'h+gap is 20 or less'
    return ('css', f'left:{l}px;right:{r}px;{edge}:-{f(h+gap)}px;height:{f(h)}px;background:{uri(w,h,tile).replace("viewBox", "preserveAspectRatio=%22none%22 viewBox")} 0 0/{f(w)}px 100% round no-repeat;clip-path:inset(.6px 0)')
def side(where, w, h, body, out=8):
    assert out <= 8 and w <= 14
    return ('dec', _svg(f'top:calc(50% - {f(h/2)}px);{where}:-{out}px', w, h, body))
def frame(n, rings, pieces):
    css, dec = '', ''
    for k, (kind, v) in enumerate(list(rings) + list(pieces)):
        if kind == 'css': css += f'.f-g{n} .x{k}{{{v}}}\n'; dec += f'<span class="dec x{k}"></span>'
        else: dec += v
    dec = _nudge(n, dec)
    FRAMES[n] = dict(id=f'g{n}', no=str(n), name=NAMES[n][0], tier=NAMES[n][1], css=css, dec=dec)
