"""The legendaries drawn again, richer (docs/milestones/M34-dabloons.md, 34m; the human, 2026-12-26: "can i get a redraw on
these (not extravagant enough): molten, honeycomb, cherry blossom, gilded, nebula, actually most of the legendaries need to
feel extravagant (aurora feels pretty good )"). Each keeps its name, so its id and whoever owns it stay; export.py takes a
frame here in place of the one of the same name in its set. Every piece stays within 20px above and below the row and 12px
at its sides (kit.py, fit and tuck; measure.mjs). `python3 legend.py` writes preview_L1.html."""
import math
from kit import svg, fit, build, f
from styles_1 import g, fl
from flat_a import ring, RG, MASK, star
from flat_b import st, ci, bee
from flat_d import uri, rc, donut
from flat_e import el, p
from styles_2 import ddefs, dcss, dshape, dsvg, DRING, circ_d, scal, dclaw

L = []
def addl(i, name, css, dec): L.append(dict(id='fl-' + i, no='L' + str(len(L) + 1), name=name, tier='Legendary', css=css, dec=dec))
# A ring whose colour runs along it, 5px out from the row and 1px in.
def band(i, cs): return f'.f-fl-{i} .rg{{inset:-5px;padding:6px;border-radius:17px;background:linear-gradient(90deg,{",".join(cs)});{MASK}}}'
# A thin line round the ring, d px out from the row.
def hair(i, cls, d, w, c): return f'\n.f-fl-{i} .{cls}{{inset:-{d}px;border:{w}px solid {c};border-radius:{11+d}px}}'
# A drawing repeated along the top or bottom edge, off px out, between l and r px from the row's ends.
def run(i, cls, side, off, h, tile, l=24, r=None, flip=False):
    return f'\n.f-fl-{i} .{cls}{{left:{l}px;right:{l if r is None else r}px;{side}:-{off}px;height:{h}px;background:{tile} round no-repeat' + (';transform:scaleY(-1)' if flip else '') + '}'
sp = lambda *c: ''.join(f'<span class="dec {x}"></span>' for x in c)
def sc(body, k): return f'<g transform="scale({k})">{body}</g>'

# ---------- Gilded ----------
GO, GD, GL, GK, RU, RUL = '#e9b423', '#b98512', '#fbe08a', '#8a5f0a', '#d43a4a', '#f7a3ab'
scroll = (st('M0 8C5 8 7 3 12 3C16 3 17 7 14 7.500C12 8 12 5.500 13.500 5.500', GD, 1.500) + st('M36 8C31 8 29 3 24 3C20 3 19 7 22 7.500C24 8 24 5.500 22.500 5.500', GD, 1.500)
          + fl(18, 8.500, -90, 7, GO) + fl(18, 8.500, -130, 5, GL) + fl(18, 8.500, -50, 5, GL) + ci(18, 9, 1.300, GK) + ci(3, 3.500, 1, GO) + ci(33, 3.500, 1, GO))
def flourish():
    b = st('M4 20C4 9 10 4 22 4', GD, 2) + st('M22 4C27 4 28 9 24 9.500C21 10 21 6.500 23 6.500', GD, 1.600) + st('M4 20C4 25 9 26 9.500 22C10 19 6.500 19 6.500 21', GD, 1.600)
    for k, (x, y, a, n, c) in enumerate(((7, 14, -150, 9, GO), (10, 9, -120, 10, GL), (15, 6, -95, 9, GO), (9, 16, -30, 7, GL), (14, 10, -45, 8, GO), (19, 7, -15, 7, GL))):
        b += fl(x, y, a, n, c)
    return b + ci(5, 5, 2.600, GK) + ci(5, 5, 1.500, RU) + ci(4.500, 4.500, .5, RUL)
crown = (p('M3 18L1 6L9 11L14 2L22 9L30 2L35 11L43 6L41 18Z', GO) + p('M3 18L1 6L9 11L14 2L22 9V18Z', GL) + rc(3, 16, 38, 4, GD, 1.500) + ci(1, 5.500, 1.800, GD) + ci(43, 5.500, 1.800, GD)
         + ci(14, 2, 2, GD) + ci(30, 2, 2, GD) + p('M22 4.500L26 9.500L22 14.500L18 9.500Z', RU) + p('M22 4.500L22 14.500L18 9.500Z', RUL) + ci(11, 18, 1.300, RU) + ci(33, 18, 1.300, RU) + ci(22, 18, 1.300, GL))
jewel = (st('M0 6H12M32 6H44', GD, 1.500) + p('M22 0L32 6L22 14L12 6Z', GD) + p('M22 2L29.500 6L22 12L14.500 6Z', RU) + p('M22 2L22 12L14.500 6Z', RUL) + ci(4, 6, 1.600, GO) + ci(40, 6, 1.600, GO))
addl('gilded', 'Gilded',
     band('gilded', (GD, GL, GO, GK, GO, GL, GD, GL, GO, GK, GO, GL, GD)) + hair('gilded', 'h1', 8, 1.500, GD) + hair('gilded', 'h2', 1.500, 1, GL)
     + run('gilded', 't1', 'top', 19.500, 10, uri(36, 10, scroll), 34) + run('gilded', 't2', 'bottom', 19.500, 10, uri(36, 10, scroll), 34, flip=True),
     sp('t1', 't2', 'h1') + RG + sp('h2')
     + svg('top:-17px;left:-7px', 30, 28, flourish()) + svg('top:-17px;right:-7px;transform:scaleX(-1)', 30, 28, flourish())
     + svg('bottom:-17px;left:-7px;transform:scaleY(-1)', 30, 28, flourish()) + svg('bottom:-17px;right:-7px;transform:scale(-1)', 30, 28, flourish())
     + svg('top:-20px;left:calc(50% - 22px)', 44, 20, crown) + svg('bottom:-17px;left:calc(50% - 22px)', 44, 14, jewel)
     + svg('top:-18px;left:27%', 12, 12, star(6, 6, 5.500, '#fff6c9')) + svg('bottom:-18px;right:27%', 12, 12, star(6, 6, 5.500, '#fff6c9')))

# ---------- Molten ----------
M1, M2, M3, MC, MD = '#e2483d', '#f59a23', '#fbd34d', '#3b2420', '#5d342a'
def flame(k=1):
    return sc(p('M12 34C2 34 -2 24 4 16C6 20 8 20 8 16C8 8 12 4 16 0C15 8 24 12 24 22C24 30 19 34 12 34Z', M1)
              + p('M12 34C6 34 4 28 7 22C9 25 11 24 11 21C12 16 15 14 16 11C17 17 21 20 21 26C21 31 17 34 12 34Z', M2)
              + p('M13 34C9 34 8 30 10 27C11 29 13 28 13 26C14 24 15 23 16 21C16 25 18 27 18 30C18 32 16 34 13 34Z', M3), k)
fire = ''.join(g(x, 13 - 34 * k, 0, flame(k)) for x, k in ((0, .26), (7, .38), (17, .22), (24, .32), (33, .2), (39, .36))) + ci(15, 2, .9, M3) + ci(31, 3, .7, M2) + ci(46, 5, .8, M3)
drips = (p('M0 0H48V2.500C48 6 44 6 44 3C44 12 37 12 37 4C37 7 32 7 32 3.500C32 15 23 15 23 4C23 8 17 8 17 3.500C17 10 11 10 11 3.500C11 6.500 5 6.500 5 3C5 5 0 5 0 2.500Z', M2)
         + p('M0 0H48V1.500C40 3 8 3 0 1.500Z', M3) + ci(27.500, 8, 1.200, M3) + ci(40.500, 6, .9, M3) + ci(14, 13, 1.300, M2) + ci(41, 12.500, 1, M1))
def crag():
    return (p('M0 22V10L5 12L7 4L13 9L17 1L22 8L28 6L27 13L29 22Z', MC) + p('M1 22V15L6 16L8 11L13 14L17 9L21 13L26 12L27 22Z', MD)
            + st('M5 21L7 17L5 14M12 21L14 17L18 15L17 12M22 21L21 18L24 16', M2, 1.300) + st('M7 17L10 16M14 17L11 14', M3, .9))
pool = (p('M0 12C3 5 9 7 12 4C16 0 23 1 26 4C30 2 36 4 38 8C42 7 46 9 46 12Z', M1) + p('M3 12C6 8 11 9 14 7C18 4 23 5 25 7C29 6 34 7 36 10C39 10 42 11 43 12Z', M2)
        + p('M12 12C14 9.500 18 9 21 10C24 9 28 10 30 12Z', M3) + ci(9, 3, 1.600, M2) + ci(31, 1.500, 1.200, M3) + ci(41, 4, 1, M1))
addl('molten', 'Molten',
     band('molten', (M1, M2, M3, M2, M1, M2, M3, M2, M1, M2, M3, M2, M1)) + hair('molten', 'h1', 8, 3, MC) + hair('molten', 'h2', 1.500, 1, M3)
     + run('molten', 't1', 'top', 20, 13, uri(48, 13, fire), 22) + run('molten', 't2', 'bottom', 18, 15, uri(48, 15, drips), 30),
     sp('t1', 'h1') + RG + sp('h2', 't2')
     + svg('top:-20px;left:-8px', 30, 22, crag()) + svg('top:-20px;right:-8px;transform:scaleX(-1)', 30, 22, crag())
     + svg('top:-20px;left:14px', 14, 20, flame(.58)) + svg('top:-20px;right:14px;transform:scaleX(-1)', 14, 20, flame(.58))
     + svg('bottom:-20px;left:-6px', 46, 12, pool) + svg('bottom:-20px;right:-6px;transform:scaleX(-1)', 46, 12, pool))

# ---------- Cherry blossom ----------
BR, BR2, P1, P2, P3, PD, LF = '#8a5a44', '#6b4433', '#f7b6cf', '#ee7fa8', '#fde3ec', '#d9578a', '#8fc57a'
def blossom(x, y, r, c=P1, rot=0):
    pet = f'M0 0C{f(-r*.75)} {f(-r*.45)} {f(-r*.7)} {f(-r*1.3)} {f(-r*.18)} {f(-r*1.28)}L0 {f(-r*1.02)}L{f(r*.18)} {f(-r*1.28)}C{f(r*.7)} {f(-r*1.3)} {f(r*.75)} {f(-r*.45)} 0 0Z'
    return (''.join(g(f(x), f(y), rot + k * 72, p(pet, c)) for k in range(5)) + ci(x, y, r * .34, PD)
            + ''.join(ci(x + math.cos(k * 1.257 + .6) * r * .5, y + math.sin(k * 1.257 + .6) * r * .5, r * .11, '#f6c445') for k in range(5)))
bud = lambda x, y, a: g(x, y, a, p('M0 0C-2.200 -2 -1.800 -5 0 -6.500C1.800 -5 2.200 -2 0 0Z', P2) + p('M-1.300 -.5C-1.300 1 1.300 1 1.300 -.5Z', BR2))
petal = lambda x, y, a, c: g(x, y, a, p('M0 0C2 -3 6 -3 8 0C6 2.500 2 2.500 0 0Z', c))
bough = (st('M0 17C18 19 34 10 54 13C74 16 90 8 118 11', BR, 3) + st('M24 15C26 9 31 6 36 5M62 14C64 8 70 6 76 4M92 10C95 6 99 5 104 4', BR, 1.800) + st('M40 12.500C43 16 48 17 52 17.500', BR2, 1.500)
         + fl(46, 12, -40, 7, LF) + fl(84, 10.500, -150, 6, LF) + blossom(12, 12, 4.600, P1, 10) + blossom(36, 6, 4.200, P3, 30) + blossom(58, 11, 4.800, P1) + blossom(76, 5.500, 4, P3, 20)
         + blossom(98, 9, 4.400, P1, 40) + blossom(113, 7, 3.200, P3) + bud(24, 14, -20) + bud(52, 17.500, 110) + bud(104, 4, 30) + bud(68, 13, 160))
twig = (st('M0 4C14 2 26 9 44 6C56 4 66 8 78 6', BR, 2.600) + st('M30 7C33 11 37 13 42 13.500', BR, 1.600) + blossom(10, 6, 4.200, P1, 15) + blossom(42, 12, 3.800, P3) + blossom(62, 7, 4.400, P1, 30)
        + bud(26, 5, 200) + bud(78, 6, 80) + fl(52, 6, 30, 6, LF))
drift = petal(4, 5, 20, P1) + petal(24, 8, -30, P2) + petal(44, 3, 50, P3) + petal(58, 7.500, -10, P1) + ci(15, 2.500, 1, P2) + ci(36, 6.500, .8, P1)
mejiro = (el(9, 8, 7, 5, '#9db53c') + p('M2 8L-2 11L3 10.500Z', '#7f9630') + el(9.500, 10, 4.500, 2.800, '#f3f0d8') + ci(14, 5.500, 3.400, '#9db53c') + ci(14.800, 5.200, 1.700, '#fff') + ci(15, 5.200, .9, '#2a2a22')
          + p('M17 5.500L20 6.300L17 7Z', '#55554a') + st('M8 12.500V14.500M11 12.500V14.500', '#6b4433', .8))
addl('cherry', 'Cherry blossom',
     band('cherry', (P2, P1, P3, P1, P2, PD, P2, P1, P3, P1, P2)) + hair('cherry', 'h1', 7.500, 1.500, P1) + hair('cherry', 'h2', 1.500, 1, P3)
     + run('cherry', 't1', 'top', 18, 10, uri(64, 10, drift), 128, 128) + run('cherry', 't2', 'bottom', 18, 10, uri(64, 10, drift), 88, 88, flip=True),
     sp('t1', 't2', 'h1') + RG + sp('h2')
     + svg('top:-18px;left:-6px', 118, 20, bough) + svg('top:-18px;right:-6px;transform:scaleX(-1)', 118, 20, bough)
     + svg('bottom:-19px;right:-6px;transform:scaleX(-1)', 82, 17, twig) + svg('bottom:-19px;left:-6px', 82, 17, twig)
     + svg('top:-19px;right:66px', 21, 15, mejiro))

# ---------- Honeycomb ----------
H1, H2, H3, HD, H4, H5 = '#f2b233', '#f8d362', '#d98e15', '#3a2a12', '#fff0b8', '#b87308'
def hexa(x, y, r, c, line=None):
    pts = 'L'.join(f'{f(x+math.cos(math.radians(a))*r)} {f(y+math.sin(math.radians(a))*r)}' for a in range(30, 390, 60))
    return f'<path d="M{pts}Z" fill="{c}"' + (f' stroke="{line}" stroke-width=".9"' if line else '') + '/>'
R, W = 4.600, 4.600 * math.sqrt(3)
def comb(cols, rows):
    out = ''
    for j, row in enumerate(rows):
        for k, c in enumerate(row):
            if c == ' ': continue
            x, y = W / 2 + k * W + (W / 2 if j % 2 else 0), R + j * R * 1.500
            out += hexa(x, y, R - .35, {'a': H1, 'b': H2, 'c': H3, 'o': 'none', 'h': H4}[c], H3 if c == 'o' else None)
            if c == 'h': out += ci(x - 1, y - 1, .9, '#fff')
    return out
# Six cells wide, so the run repeats without a seam: the odd row's last cell is the next tile's first.
cells = comb(6, ('abcaob', 'bhcab ', 'c a b '))
cluster = comb(5, ('abcab', 'chab ', 'ab c ', 'c    '))
honey = (p('M0 0H44V3C44 7 39 7 39 3.500C39 12 31 12 31 4C31 7 26 7 26 3.500C26 16 16 16 16 4C16 8 9 8 9 3.500C9 6 4 6 4 3C4 5 0 5 0 2.500Z', H1) + p('M0 0H44V1.500C36 3 8 3 0 1.500Z', H2)
         + ci(21, 10, 1.300, H4) + ci(35, 7, 1, H4) + p('M20 16.500C18 13.500 21 12 21 10.500C21 12 24 13.500 22 16.500C21.500 17.300 20.500 17.300 20 16.500Z', H1))
small = sc(bee, .72)
trail = lambda d: f'<path d="{d}" fill="none" stroke="{H5}" stroke-width="1" stroke-dasharray="1.500 2.500" stroke-linecap="round"/>'
dipper = (g(13, 2, 28, rc(-1.100, -4, 2.200, 12, '#a8744a', 1.100) + ''.join(el(0, 9 + k * 2.300, 4.200 - abs(k - 1.500) * .7, 1.300, '#c08a55') for k in range(4)) + p('M-3 17C-3 22 3 22 3 17C2 19 -2 19 -3 17Z', H1))
          + p('M11 21C10 18.500 12.500 17 12.500 15.500C12.500 17 15 18.500 14 21C13.500 22 11.500 22 11 21Z', H1))
addl('honey', 'Honeycomb',
     band('honey', (H3, H1, H2, H4, H2, H1, H3, H1, H2, H4, H2, H1, H3)) + hair('honey', 'h1', 7.500, 1.500, H5) + hair('honey', 'h2', 1.500, 1, H4)
     + run('honey', 't1', 'top', 20, 15, uri(f(W * 6), 15, cells), 26) + run('honey', 't2', 'bottom', 19, 17, uri(44, 17, honey), 30),
     sp('h1', 't1') + RG + sp('h2', 't2')
     + svg('top:-20px;left:-8px', f(W * 5.500), 20, cluster) + svg('top:-20px;right:-8px;transform:scaleX(-1)', f(W * 5.500), 20, cluster)
     + svg('top:-20px;left:30%', 44, 15, trail('M2 12C10 4 16 14 24 7') + g(26, 0, 0, small)) + svg('top:-20px;right:24%;transform:scaleX(-1)', 18, 14, small)
     + svg('bottom:-20px;right:-6px', 26, 23, dipper) + svg('bottom:-20px;left:14px', 44, 15, trail('M42 4C34 12 28 2 20 9') + g(0, 1, 0, small)))

# ---------- Nebula ----------
E1, E2, E3, E4, ED, EL, EP = '#8b5bd6', '#e06bb5', '#5b7be8', '#3fc4d6', '#2f2470', '#b99aee', '#f7a8c4'
def lg(i, cs): return f'<linearGradient id="{i}" x1="0" x2="1" y1="0" y2="0">' + ''.join(f'<stop offset="{f(k/(len(cs)-1))}" stop-color="{c}"/>' for k, c in enumerate(cs)) + '</linearGradient>'
# Gas in three layers, each a cloud's outline that ends as it starts, so the run repeats without a seam.
cloud = ('<defs>' + lg('a', (E3, E1, E2, E1, E3)) + lg('b', (E1, E2, EP, E4, E1)) + lg('c', (EL, EP, '#8fe3ee', EL)) + '</defs>'
         + '<path d="M0 14V7C5 1 12 1 16 5C20 -1 30 -1 34 4C38 0 46 1 50 6C54 1 62 0 66 4C70 -1 80 -1 84 5C88 1 95 1 100 7V14Z" fill="url(#a)"/>'
         + '<path d="M0 14V10C6 6 12 6 18 9C24 4 32 5 38 9C44 5 52 6 58 10C64 5 72 5 78 9C84 6 92 6 100 10V14Z" fill="url(#b)"/>'
         + '<path d="M0 14V12.500C8 10 14 11 22 12.500C30 10 38 10.500 46 12.500C54 10 62 10.500 70 12.500C78 10.500 88 10.500 100 12.500V14Z" fill="url(#c)"/>'
         + star(25, 6, 2.800, '#fff') + star(59, 5.500, 3.200, '#fff4c2') + star(84, 8.500, 2, '#fff') + star(42, 8.500, 1.600, '#fff') + ci(10, 6, .8, '#fff') + ci(72, 4.500, .7, '#fff')
         + ci(48, 3.500, .7, '#fff4c2') + ci(94, 6, .7, '#fff') + ci(33, 3, .6, '#fff'))
planet = (ci(15, 10, 7.500, '#f2a65a') + p('M8.500 6.500C12 5 18 5 21.500 6.500C22 7.500 22.300 8.500 22.400 9.500C17 8 13 8 7.600 9.500C7.800 8.500 8 7.500 8.500 6.500Z', '#f7c98a')
          + p('M8 12.500C12 14 18 14 22 12.500C21.500 14 20.500 15.300 19.500 16C16.500 17 13.500 17 10.500 16C9.500 15.300 8.500 14 8 12.500Z', '#d9824a')
          + f'<ellipse cx="15" cy="10" rx="14" ry="3.600" transform="rotate(-18 15 10)" fill="none" stroke="#fff4c2" stroke-width="1.500"/>' + p('M8 8.500A7.500 7.500 0 0 1 22 7.500A14 3.600 -18 0 0 8 8.500Z', '#f2a65a'))
spiral = (el(13, 9, 12, 6.500, E1, -20) + el(13, 9, 8.500, 4.300, E2, -20) + el(13, 9, 5, 2.600, EP, -20) + ci(13, 9, 1.800, '#fff')
          + st('M2 12C4 4 14 1 22 4', EL, 1) + st('M24 6C22 14 12 17 4 14', '#8fe3ee', 1) + ci(3, 4, .8, '#fff') + ci(23, 15, .8, '#fff'))
comet = (p('M38 2L2 10L38 6Z', EL) + p('M38 3L12 9L38 5.500Z', '#fff') + star(38, 4, 4, '#fff4c2') + ci(8, 4, .8, '#fff') + ci(20, 13, .8, '#8fe3ee'))
moon = p('M11 1A8 8 0 1 0 17 14A6.500 6.500 0 1 1 11 1Z', '#fff4c2') + ci(3, 4, .8, '#fff') + star(16, 4, 2.400, '#fff')
addl('nebula', 'Nebula',
     band('nebula', (E3, E1, E2, E1, E4, E3, E1, E2, E1, E4, E3)) + hair('nebula', 'h1', 8, 2, ED) + hair('nebula', 'h2', 1.500, 1, EL)
     + run('nebula', 't1', 'top', 20, 14, uri(100, 14, cloud), 2) + run('nebula', 't2', 'bottom', 20, 14, uri(100, 14, cloud), 2, flip=True),
     sp('t1', 't2', 'h1') + RG + sp('h2')
     + svg('top:-20px;right:6px', 30, 20, planet) + svg('top:-20px;left:8px', 18, 16, moon)
     + svg('bottom:-20px;left:4px', 26, 18, spiral) + svg('bottom:-19px;right:10px', 44, 14, comet)
     + svg('top:-19px;left:36%', 14, 14, star(7, 7, 6.500, '#fff')) + svg('bottom:-18px;right:38%', 12, 12, star(6, 6, 5.500, '#fff4c2')))

# ---------- Phoenix ----------
P1, P2, P3, PK = '#e2483d', '#f08a24', '#f6c445', '#a82a22'
def wing():
    return (p('M0 20C4 8 18 1 40 0C52 0 64 3 72 8C66 8 62 10 60 13C56 11 51 12 49 15C45 13 40 14 38 17C34 15 29 16 27 19C22 17 12 18 0 20Z', P1)
            + p('M2 20C6 11 18 5 38 4C48 4 56 6 62 9C57 9 54 10.500 52 13C48 11.500 44 12.500 42 15C38 13.500 34 14.500 32 17C28 15.500 22 16.500 20 19C14 18 8 18.500 2 20Z', P2)
            + p('M4 20C8 13 18 9 34 8C40 8 46 9 50 11C46 11 44 12 42 14C38 13 35 14 33 16C29 15 26 16 24 18C18 17.500 10 18.500 4 20Z', P3)
            + st('M8 18C16 10 28 6 44 5M12 19C20 13 30 10 42 9.500', PK, .7))
phead = (p('M5 20C2 11 8 4 17 4C24 4 28 8 28 12L35 14.500L28 16.500C26 19 22 20 16 20Z', P2) + p('M28 12L35 14.500L28 16.500Z', GK) + p('M5 20C4 14 7 10 10 8C9 13 12 18 16 20Z', P1)
         + p('M13 5C10 1 8 0 4 0C7 2 8 4 9 7ZM10 7C6 4 3 3.500 0 4.500C3 5.500 5 8 6 11ZM17 4C16 1 15 0 12 -.5C14 1.500 14 3 14 5Z', P1) + ci(22, 11, 1.800, '#2b2b3a') + ci(22.500, 10.500, .6, '#fff') + ci(4, .5, 1.200, P3) + ci(.800, 4.500, 1.100, P3))
plume = lambda a, n, c: g(0, 10, a, p(f'M0 0C{f(n*.3)} -5 {f(n*.7)} -5 {f(n)} 0C{f(n*.7)} 4.500 {f(n*.3)} 3.500 0 0Z', c) + st(f'M2 0H{f(n*.7)}', P3, .8) + ci(n * .82, -.3, 2.800, P3) + ci(n * .82, -.3, 1.500, '#3f8fd0') + ci(n * .82, -.3, .7, PK))
ptail = plume(-9, 58, P1) + plume(8, 54, P1) + plume(0, 68, P2)
pfeather = ''.join(p(f'M{x} 9C{x+.5} {9-h*.6} {x+2.500} {9-h} {x+4} {9-h}C{x+5.500} {9-h*.7} {x+6.500} {9-h*.3} {x+6} 9Z', c) + st(f'M{x+3} 9L{x+3.800} {f(10.500-h)}', P3, .7)
                   for x, h, c in ((0, 7, P1), (6, 9, P2), (12, 6, P1), (18, 8, P2)))
ember = ''.join(ci(x, y, r, c) for x, y, r, c in ((3, 9, 1.300, P3), (9, 4, .9, P2), (15, 10, 1.100, P1), (22, 5, 1.400, P3), (29, 9, .8, P2), (35, 3, 1.100, P3), (41, 8, 1.300, P1)))
pfire = lambda: ''.join(g(x, 20 - 34 * k, 0, flame(k)) for x, k in ((0, .5), (9, .36), (-4, .28)))
sun = ci(10, 10, 6, P3) + ci(10, 10, 3.800, '#fff4c2') + ''.join(g(10, 10, a, p('M7.500 -1.300L10 0L7.500 1.300Z', P2)) for a in range(0, 360, 30))
addl('phoenix', 'Phoenix',
     band('phoenix', (PK, P1, P2, P3, '#fff4c2', P3, P2, P1, P2, P3, '#fff4c2', P3, P2, P1, PK)) + hair('phoenix', 'h1', 8, 1.500, P2) + hair('phoenix', 'h2', 1.500, 1, P3)
     + run('phoenix', 't1', 'top', 18.500, 9, uri(24, 9, pfeather), 30) + run('phoenix', 't2', 'bottom', 18.500, 9, uri(24, 9, pfeather), 30, flip=True),
     sp('t1', 't2', 'h1') + RG + sp('h2')
     + svg('top:-20px;left:calc(50% + 12px)', 70, 21, wing()) + svg('top:-20px;right:calc(50% + 12px);transform:scaleX(-1)', 70, 21, wing())
     + svg('top:-19px;left:calc(50% - 16px)', 36, 21, phead)
     + svg('bottom:-20px;left:calc(50% + 2px)', 70, 20, ptail) + svg('bottom:-20px;right:calc(50% + 2px);transform:scaleX(-1)', 70, 20, ptail)
     + svg('bottom:-17px;left:calc(50% - 10px)', 20, 20, sun)
     + svg('top:-20px;left:-6px', 22, 20, pfire()) + svg('top:-20px;right:-6px;transform:scaleX(-1)', 22, 20, pfire())
     + svg('bottom:-20px;left:-6px;transform:scaleY(-1)', 22, 20, pfire()) + svg('bottom:-20px;right:-6px;transform:scale(-1)', 22, 20, pfire())
     + svg('top:-19px;left:22px', 44, 13, ember) + svg('top:-19px;right:22px;transform:scaleX(-1)', 44, 13, ember)
     + svg('bottom:-19px;left:22px;transform:scaleY(-1)', 44, 13, ember) + svg('bottom:-19px;right:22px;transform:scale(-1)', 44, 13, ember))

# ---------- Champion ----------
LG, LD, CR, CB = '#49b369', '#2f7d5b', '#e2483d', '#3f8fd0'
laurel = st('M0 8H28', LD, 1.300) + ''.join(fl(x, 8, -35, 7.500, c) + fl(x + 2, 8, 35, 4, LD) for x, c in ((1, LG), (8, LD), (15, LG), (22, LD))) + ci(13, 7, 1.200, GO)
def spray():
    b = st('M4 22C4 10 10 4 24 4', LD, 1.800)
    for x, y, a, n, c in ((5, 19, -150, 8, LG), (5, 14, -160, 9, LD), (7, 10, -135, 8, LG), (11, 7.500, -115, 7, LD), (16, 6, -95, 6, LG), (21, 5.500, -70, 6, LD),
                          (7, 17, -30, 7, LD), (9, 12, -40, 7, LG), (13, 8, -50, 7, LD), (18, 6, 20, 6, LG)):
        b += fl(x, y, a, n, c)
    return b + ci(4, 4, 2.600, GK) + ci(4, 4, 1.600, GO) + ci(3.500, 3.500, .5, GL)
trophy = sc(p('M7 2H23V10C23 16 19 19 15 19C11 19 7 16 7 10Z', GO) + p('M7 2H13V18C9.500 16.500 7 14 7 10Z', GL) + st('M7 5H3C3 10 5 12 8 12M23 5H27C27 10 25 12 22 12', GD, 2.200)
            + rc(13.500, 18, 3, 4, GD) + rc(9, 21.500, 12, 4, GK, 1) + rc(7, 0, 16, 3, GD, 1) + star(15, 9, 4, '#fff6c9', .45, 5), .62)
podium = (star(8, 12, 5, GO, .45, 5) + star(19, 8, 3.500, GL, .45, 5) + g(29.500, 0, 0, trophy) + star(59, 8, 3.500, GL, .45, 5) + star(70, 12, 5, GO, .45, 5)
          + st('M2 5L6 3M72 3L76 5M12 4V1.500M66 4V1.500', GO, 1.200))
def medal(c):
    return p('M3 0H9L11 9H7Z', c) + p('M17 0H11L9 9H13Z', '#fff') + p('M14 0H11L9 9H11Z', c) + ci(10, 13, 6, GD) + ci(10, 13, 4.600, GO) + star(10, 13, 3, '#fff6c9', .45, 5)
banner = (p('M0 3L8 3L8 13L0 13L3.500 8Z', CR) + p('M92 3L84 3L84 13L92 13L88.500 8Z', CR) + rc(6, 1, 80, 11, '#c8342f', 2) + rc(8, 0, 76, 11, CR, 2) + st('M12 2.500H80M12 8.500H80', '#fff6c9', .8)
          + ''.join(star(x, 5.500, 2.200, GO, .45, 5) for x in (20, 33, 59, 72)) + ci(46, 5.500, 4.500, GD) + ci(46, 5.500, 3.400, GO) + star(46, 5.500, 2.300, '#fff6c9', .45, 5))
conf = ''.join(g(x, y, a, rc(-2.500, -1, 5, 2, c, 1)) for x, y, a, c in ((4, 5, 30, CR), (13, 9, -40, CB), (22, 4, 70, GO), (31, 9, 10, LG), (40, 5, -25, CR), (49, 9, 55, CB), (57, 4, -60, GO))) + ci(9, 3, 1, GO) + ci(27, 8, 1, CB) + ci(45, 3, 1, LG)
addl('champ', 'Champion',
     band('champ', (GD, GL, GO, GK, GO, GL, GD, GL, GO, GK, GO, GL, GD)) + hair('champ', 'h1', 8, 1.500, LD) + hair('champ', 'h2', 1.500, 1, GL)
     + run('champ', 't1', 'top', 19.500, 12, uri(28, 12, laurel), 30) + run('champ', 't2', 'bottom', 19.500, 12, uri(28, 12, laurel), 30, flip=True),
     sp('t1', 't2', 'h1') + RG + sp('h2')
     + svg('top:-17px;left:-7px', 30, 28, spray()) + svg('top:-17px;right:-7px;transform:scaleX(-1)', 30, 28, spray())
     + svg('bottom:-17px;left:-7px;transform:scaleY(-1)', 30, 28, spray()) + svg('bottom:-17px;right:-7px;transform:scale(-1)', 30, 28, spray())
     + svg('top:-20px;left:calc(50% - 39px)', 78, 21, podium) + svg('bottom:-19px;left:calc(50% - 46px)', 92, 14, banner)
     + svg('bottom:-20px;left:30px', 20, 20, medal(CB)) + svg('bottom:-20px;right:30px', 20, 20, medal(CR))
     + svg('top:-19px;left:26px', 60, 13, conf) + svg('top:-19px;right:26px;transform:scaleX(-1)', 60, 13, conf))

# ---------- Dragon (doodle, his pick of style) ----------
DR, DY, DO = '#e0434f', '#f2c94c', '#f08a24'
D = 'fl-dragon'
def dhead():
    fire = lambda x, y, k: (dshape(D, 'M0 8C6 2 12 0 20 2.500C17 4.500 18 6 24 6C19 8.500 18 10 22 12.500C14 14 6 13.500 0 8Z', (0, 0, 24, 14), DO, 2.400, f'translate({x} {y}) scale({k})')
                            + dshape(D, 'M3 8C7 5 10 4.500 14 5.500C12 7 13 8 16 8C12 10 8 10.500 3 8Z', (2, 4, 17, 11), DY, 2, f'translate({x} {y}) scale({k})'))
    return (fire(41, 3, 1) + fire(64, 5, .8) + fire(83, 7, .6)
            + dshape(D, 'M3 18C1 11 7 5 15 5L19 1L21 6C28 6 35 9 41 12.500L39 17C33 18 28 16 24 18Z', (1, 1, 42, 19), DR, 2.600)
            + dshape(D, 'M10 7L6 0L15 4.500Z', (5, 0, 16, 8), DY, 2) + f'<path d="{circ_d(22, 10.500, 1.400)}" fill="var(--text)"/><path d="M36 13l.1 .1M28 17l1.500 2.500l1.500-2.500M33 17l1.500 2.500l1.500-2.500"/>')
def dwing():
    return (dshape(D, 'M2 18C6 7 16 2 30 1C38 1 44 3.500 46 7C42 7 40 9 40 12.500C36 10 32 11 31 14.500C27 12 23 13 22 17C17 14.500 10 15.500 2 18Z', (0, 0, 48, 19), DR, 2.600)
            + '<path d="M30 1L40 12.500M30 1L31 14.500M30 1L22 17" stroke-width="1.500"/>')
def dtail2():
    return (dshape(D, 'M2 5C12 0 18 11 28 6C33 3.500 37 6.500 40 10L36 13C33 9 31 8 28 10C18 15 11 5 4 8.500Z', (0, 0, 42, 15), DR, 2.600)
            + dshape(D, 'M35 9L53 10.500L43 18Z', (34, 8, 54, 19), DR, 2.400)
            + ''.join(dshape(D, f'M{x} {y}l3 -5l3 5Z', (x, y - 5, x + 6, y), DY, 2) for x, y in ((6, 5), (15, 7), (25, 6.500))))
def dhoard():
    c = lambda x, y: f'M{x} {y}a6.500 2.800 0 1 0 13 0a6.500 2.800 0 1 0 -13 0Z'
    b = ''.join(dshape(D, c(x, y), (x, y - 3, x + 13, y + 3), DY, 2) for x, y in ((2, 14), (13, 14.500), (24, 14), (8, 9.500), (19, 9.500), (13, 5)))
    return (b + dshape(D, 'M46 3L52 9L46 16L40 9Z', (40, 3, 52, 16), '#3f8fd0', 2) + dshape(D, 'M60 6L65 11L60 16L55 11Z', (55, 6, 65, 16), '#49b369', 2)
            + '<path d="M40 9H52M55 11H65M34 2v5M31.500 4.500h5M69 3v4M67 5h4" stroke-width="1.300"/>')
_m = 'radial-gradient(circle at 7px 0,#000 4.600px,#0000 5px) 0 0/14px 9px round no-repeat'
dscal = (scal.replace('se-dragon', D).replace('left:34px;right:34px', 'left:112px;right:56px').replace('left:26px;right:40px', 'left:116px;right:98px')
         + f'.f-{D} .sf{{height:9px;background:{DR};opacity:.75;filter:url(#{D}-c);-webkit-mask:{_m};mask:{_m}}}\n'
         + f'.f-{D} .sf1{{left:112px;right:56px;top:-15px;transform:scaleY(-1)}}\n.f-{D} .sf2{{left:116px;right:98px;bottom:-15px}}\n'
         + f'.f-{D} .cg{{inset:-7px;border:4px solid {DY};border-radius:12px;opacity:.8;filter:url(#{D}-c)}}\n')
_c2 = dclaw(D)
addl('dragon', 'Dragon', dcss(D, '#e0535c', dscal),
     sp('cg') + DRING + '<span class="dec sf sf1"></span><span class="dec sf sf2"></span>' + sp('scl', 'scb')
     + dsvg('top:-19px;left:-6px', 100, 21, dhead()) + dsvg('top:-19px;right:-6px', 48, 20, dwing())
     + dsvg('bottom:-14px;left:-8px;transform:scaleY(-1)', 38, 28, _c2) + dsvg('bottom:-14px;right:-8px;transform:scale(-1)', 38, 28, _c2)
     + dsvg('bottom:-19px;left:36px', 72, 19, dhoard()) + dsvg('bottom:-19px;right:36px', 56, 20, dtail2()))
L[-1]['defs'] = ddefs(D)

FRAMES = [fit(x) for x in L]
REDRAWN = {x['name']: x for x in FRAMES}
if __name__ == '__main__':
    build('L1', 1, FRAMES, 'Legendaries, drawn again', 'Gilded, Molten, Cherry blossom, Honeycomb, Nebula, Phoenix, Champion and Dragon with more to them. Light on top, dark below.')
