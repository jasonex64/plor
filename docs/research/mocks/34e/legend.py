"""The legendaries drawn again, richer (docs/milestones/M34-dabloons.md, 34m; the human, 2026-12-26: "can i get a redraw on
these (not extravagant enough): molten, honeycomb, cherry blossom, gilded, nebula, actually most of the legendaries need to
feel extravagant (aurora feels pretty good )"). Each keeps its name, so its id and whoever owns it stay; export.py takes a
frame here in place of the one of the same name in its set. Every piece stays within 20px above and below the row and 12px
at its sides (kit.py, fit and tuck; measure.mjs). `python3 legend.py` writes preview_L1.html and preview_L2.html."""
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

# ======================= The next seven (the human, 2026-12-26: "run the next legendary ones too") =======================
_FIRST = len(L)
rays = lambda x, y, r0, r1, n, c, w=1: ''.join(g(x, y, k * 360 / n, st(f'M0 {f(-r0)}V{f(-r1)}', c, w)) for k in range(n))

# ---------- Brass works ----------
BR, BRL, BRD, BRK, BRC = '#c8962e', '#f0cf7a', '#8a5f1b', '#4a3312', '#c8693a'
def gear(x, y, R, n, c=BR, c2=BRD):
    return (''.join(g(x, y, k * 360 / n, rc(-R * .2, -R * 1.280, R * .4, R * .5, c, .5)) for k in range(n)) + ci(x, y, R, c) + ci(x, y, R * .66, c2) + ci(x, y, R * .46, c)
            + ci(x, y, R * .2, BRK) + ci(x - R * .3, y - R * .3, R * .12, BRL))
cogs = gear(7, 7, 4.500, 8) + gear(18.500, 8.500, 3, 6, BRC, '#8f4423') + gear(29, 6.500, 4.500, 8, BRL, BR) + gear(40, 8.500, 3, 6) + ''.join(ci(x, 13, .8, BRK) for x in (2, 13, 24, 35, 44))
pipe = (rc(0, 3, 44, 5, BRC, 2.500) + rc(0, 3.800, 44, 1.200, '#e89a6b', .6) + ''.join(rc(x, 1.500, 3, 8, BRD, 1) + ci(x + 1.500, 3, .6, BRL) + ci(x + 1.500, 8, .6, BRL) for x in (6, 20, 35)) + ci(13, 5.500, .8, BRK) + ci(28, 5.500, .8, BRK))
def cluster():
    return gear(11, 11, 8, 10) + gear(24.500, 7.500, 4.500, 8, BRC, '#8f4423') + gear(7, 24, 4, 7, BRL, BR) + ci(20, 19, 1.300, BRK) + ci(27, 15, 1, BRK)
gauge = (rc(4, 16, 4, 5, BRD) + rc(28, 16, 4, 5, BRD) + ci(18, 10.500, 10, BRD) + ci(18, 10.500, 8.500, BR) + ci(18, 10.500, 7, '#fff8e6') + rays(18, 10.500, 5, 6.500, 12, BRK, .7)
         + st('M18 10.500L22.500 6', '#d43a4a', 1.200) + ci(18, 10.500, 1.300, BRK) + p('M11 10.500A7 7 0 0 1 14 4.800L15 6A5.500 5.500 0 0 0 12.500 10.500Z', '#49b369') + p('M25 10.500A7 7 0 0 0 22 4.800L21 6A5.500 5.500 0 0 1 23.500 10.500Z', '#d43a4a'))
valve = (rc(0, 9, 60, 5, BRC, 2.500) + rc(0, 9.800, 60, 1.200, '#e89a6b', .6) + rc(26, 5, 8, 12, BRD, 1.500) + donut(30, 6, 6, 4, '#d43a4a') + st('M24 6H36M30 0V12', '#d43a4a', 1.200) + ci(30, 6, 1.500, BRK)
         + rc(8, 7, 3, 9, BRD, 1) + rc(49, 7, 3, 9, BRD, 1))
steam = ci(5, 9, 3, '#e3e9ee') + ci(9, 6, 3.500, '#eef2f5') + ci(13, 8.500, 2.500, '#e3e9ee') + ci(8, 2.500, 1.800, '#eef2f5')
addl('brass', 'Brass works',
     band('brass', (BRD, BRL, BR, BRK, BR, BRL, BRD, BRL, BR, BRK, BR, BRL, BRD)) + hair('brass', 'h1', 8, 1.500, BRK) + hair('brass', 'h2', 1.500, 1, BRL)
     + run('brass', 't1', 'top', 20, 14, uri(46, 14, cogs), 34) + run('brass', 't2', 'bottom', 18, 11, uri(44, 11, pipe), 34),
     sp('t1', 't2', 'h1') + RG + sp('h2')
     + svg('top:-20px;left:-8px', 30, 30, cluster()) + svg('top:-20px;right:-8px;transform:scaleX(-1)', 30, 30, cluster())
     + svg('bottom:-20px;left:-8px;transform:scaleY(-1)', 30, 30, cluster()) + svg('bottom:-20px;right:-8px;transform:scale(-1)', 30, 30, cluster())
     + svg('top:-20px;left:calc(50% - 18px)', 36, 21, gauge) + svg('bottom:-20px;left:calc(50% - 30px)', 60, 18, valve)
     + svg('top:-20px;left:26%', 16, 12, steam) + svg('top:-20px;right:26%;transform:scaleX(-1)', 16, 12, steam))

# ---------- Marquee ----------
MQ, MQD, MQY, MQW, MQG = '#d93a3a', '#a02323', '#ffd84d', '#fff6c9', '#e9b423'
bulbs = ''.join(ci(x, 4, 3.200, MQG) + ci(x, 4, 2.300, c) + ci(x - .7, 3.300, .7, '#fff') for x, c in ((4, MQY), (12, MQW), (20, MQY), (28, MQW)))
chev = rc(0, 0, 20, 6, MQD) + st('M0 5L5 1L10 5L15 1L20 5', MQG, 1.100) + ci(5, 4.500, .7, MQY) + ci(15, 4.500, .7, MQY)
def bigstar():
    return rays(13, 13, 8, 12.500, 16, MQY, .9) + star(13, 13, 10, MQG, .45, 5) + star(13, 13, 7.500, MQY, .45, 5) + star(13, 13, 3.500, MQW, .45, 5)
fan = (''.join(g(30, 21, a, p('M-4.500 0L0 -19.500L4.500 0Z', c)) for a, c in ((-66, MQ), (-44, MQG), (-22, MQ), (0, MQG), (22, MQ), (44, MQG), (66, MQ)))
       + p('M14 21A16 16 0 0 1 46 21Z', MQD) + p('M18 21A12 12 0 0 1 42 21Z', MQG) + star(30, 14.500, 5.500, MQW, .45, 5) + ''.join(ci(x, 20, 1, MQY) for x in (17, 22, 38, 43)))
ticket = lambda c: p('M0 0H22V3.500A2 2 0 0 0 22 7.500V11H0V7.500A2 2 0 0 0 0 3.500Z', c) + st('M15 1.500V9.500', '#ffffffaa', .8) + star(7.500, 5.500, 3, MQW, .45, 5)
tickets = g(4, 5, -10, ticket(MQG)) + g(30, 1, 8, ticket(MQ)) + g(17, 4, 0, ticket('#3f8fd0'))
addl('marquee', 'Marquee',
     band('marquee', (MQD, MQ, '#f06a5a', MQ, MQD, MQ, '#f06a5a', MQ, MQD)) + hair('marquee', 'h1', 8, 1.500, MQG) + hair('marquee', 'h2', 1.500, 1, MQY)
     + run('marquee', 't1', 'top', 19, 8, uri(32, 8, bulbs), 30) + run('marquee', 't2', 'bottom', 19, 8, uri(32, 8, bulbs), 30)
     + run('marquee', 't3', 'top', 12.500, 6, uri(20, 6, chev), 26) + run('marquee', 't4', 'bottom', 12.500, 6, uri(20, 6, chev), 26, flip=True),
     sp('t3', 't4', 't1', 't2', 'h1') + RG + sp('h2')
     + svg('top:-20px;left:-8px', 26, 26, bigstar()) + svg('top:-20px;right:-8px', 26, 26, bigstar())
     + svg('bottom:-20px;left:-8px', 26, 26, bigstar()) + svg('bottom:-20px;right:-8px', 26, 26, bigstar())
     + svg('top:-20px;left:calc(50% - 30px)', 60, 21, fan) + svg('bottom:-19px;left:calc(50% - 28px)', 56, 17, tickets))

# ---------- Fireworks ----------
FN, FP, FG = '#2b3a8c', '#6b3fa0', '#ffd84d'
FC = ('#ff5a5a', '#ffd84d', '#4fd1ff', '#7be07b', '#ff8ad0', '#ffa24d', '#b48cff')
def burst(x, y, r, c, n=12, c2=None):
    return (''.join(g(x, y, k * 360 / n, st(f'M0 {f(-r*.38)}V{f(-r)}', c, max(.8, r * .13)) + ci(0, -r, r * .1 + .5, c2 or c)) for k in range(n))
            + ''.join(g(x, y, k * 360 / n + 180 / n, st(f'M0 {f(-r*.25)}V{f(-r*.6)}', c2 or c, .7)) for k in range(n)) + ci(x, y, r * .16, '#fff'))
sky = (burst(8, 8, 7, FC[0], 10, FC[1]) + burst(24, 6, 5, FC[2], 10) + burst(38, 9, 6.500, FC[4], 10, '#fff') + burst(53, 6, 5, FC[3], 10) + burst(66, 8.500, 6.500, FC[5], 10, FC[1])
       + ''.join(star(x, y, 1.500, '#fff') for x, y in ((16, 13), (31, 14), (46, 3), (60, 14))))
# Along the bottom, other kinds of firework (the human, 2026-12-26: "i dont rlly like the city motif just have more firework types"):
# a fountain, a pinwheel, a willow shell and a sparkler.
def fountain(x, c, c2):
    return (p(f'M{x-2.500} 14L{x} 8L{x+2.500} 14Z', FP) + rc(x - 2.500, 12.500, 5, 1.500, FG) + ''.join(st(f'M{x} 8Q{f(x+dx*.5)} {f(1+abs(dx)*.2)} {x+dx} {f(4+abs(dx)*.5)}', c if k % 2 else c2, .9) for k, dx in enumerate((-6, -3.500, -1.200, 1.200, 3.500, 6)))
            + ''.join(ci(x + dx, y, .7, c2) for dx, y in ((-6.500, 8), (-4, 3), (0, 1), (4, 3), (6.500, 8))))
def pinwheel(x, y):
    return (st(f'M{x} {y}V14', '#8d98ab', 1) + ''.join(g(x, y, a, st('M0 -1.500C3 -2.500 4.500 -1 5 1.500', c, 1.200) + ci(5, 1.500, .8, '#fff')) for a, c in ((0, FC[0]), (90, FC[1]), (180, FC[2]), (270, FC[3])))
            + rays(x, y, 5.500, 7, 8, FG, .7) + ci(x, y, 1.300, '#fff'))
def willow(x, y, c):
    return ''.join(st(f'M{x} {y}Q{f(x+dx*.6)} {f(y-4)} {x+dx} {f(y+5-abs(dx)*.2)}', c, .9) + ci(x + dx, y + 5.500 - abs(dx) * .2, .7, FG) for dx in (-7, -4.500, -2, 2, 4.500, 7)) + ci(x, y, 1, '#fff')
def sparkler(x):
    return g(x, 14, 12, st('M0 0V-8', '#8d98ab', .9) + rays(0, -9, 1, 4.500, 10, FG, .7) + rays(0, -9, 1.500, 3, 5, '#fff', .7) + ci(0, -9, 1, '#fff'))
ground = fountain(8, FC[1], FC[5]) + pinwheel(23, 6.500) + willow(39, 5, FC[4]) + sparkler(52) + fountain(64, FC[2], FC[3]) + willow(79, 5, FC[6]) + sparkler(92)
def rocket(c):
    return (st('M3 20C5 15 6 12 10 8', '#ffd84d', 1.200) + ''.join(ci(x, y, .8, FG) for x, y in ((2, 17), (6, 16), (5, 12))) + g(13, 5, 40, rc(-2, -5, 4, 9, c, 1) + p('M-2 -5L0 -9L2 -5Z', '#fff') + p('M-2 4L-4 6V2ZM2 4L4 6V2Z', FG)))
def corner():
    return burst(13, 13, 11, FC[1], 14, '#fff') + burst(13, 13, 5.500, FC[0], 8)
addl('fire', 'Fireworks',
     band('fire', (FN, FP, '#ff5aa0', FP, FN, '#3f8fd0', FN, FP, '#ff5aa0', FP, FN)) + hair('fire', 'h1', 8, 1.500, FG) + hair('fire', 'h2', 1.500, 1, '#ffd84dcc')
     + run('fire', 't1', 'top', 19, 16, uri(74, 16, sky), 30) + run('fire', 't2', 'bottom', 19.500, 14, uri(98, 14, ground), 30),
     sp('t1', 't2', 'h1') + RG + sp('h2')
     + svg('top:-19px;left:-8px', 26, 26, corner()) + svg('top:-19px;right:-8px', 26, 26, corner())
     + svg('bottom:-20px;left:-6px', 20, 21, rocket(FC[0])) + svg('bottom:-20px;right:-6px;transform:scaleX(-1)', 20, 21, rocket(FC[2]))
     + svg('top:-19px;left:calc(50% - 13px)', 26, 26, burst(13, 12, 11, FC[4], 16, FG) + burst(13, 12, 5, '#fff', 8))
     + svg('bottom:-20px;left:calc(50% - 10px)', 20, 20, burst(10, 10, 8.500, FC[2], 12, '#fff')))

# ---------- Disco ----------
DSC = ('#ff4fa3', '#b455e0', '#4d7cf3', '#2fd1e0', '#49d17a', '#ffd84d', '#ff8a3d')
def ball(r):
    c = r + 4
    b = rays(c, c, r + 1, r + 4, 12, '#ffffffcc', .9) + ci(c, c, r, '#aab4c4') + ci(c, c, r - .6, '#d7deea')
    for k in range(-2, 3):
        b += st(f'M{f(c - r + abs(k) * r * .12)} {f(c + k * r * .36)}H{f(c + r - abs(k) * r * .12)}', '#8d98ab', .6)
        b += f'<ellipse cx="{f(c)}" cy="{f(c)}" rx="{f(abs(k) * r * .36 + .01)}" ry="{f(r - .5)}" fill="none" stroke="#8d98ab" stroke-width=".6"/>'
    return b + ''.join(rc(c + dx * r, c + dy * r, r * .26, r * .26, col) for dx, dy, col in ((-.5, -.5, '#fff'), (.15, -.2, DSC[3]), (-.3, .25, DSC[0]), (.35, .3, DSC[5]), (-.05, -.75, DSC[1])))
eq = ''.join(rc(x * 4 + .5, 12 - h, 3, h, DSC[x % 7], .8) + rc(x * 4 + .5, 10.500 - h, 3, 1, '#fff', .5) for x, h in enumerate((4, 7, 10, 6, 9, 5, 8, 11, 7, 4, 6, 9)))
floor = ''.join(rc(x * 8, 0, 7.400, 5, DSC[(x * 3) % 7], 1) + rc(x * 8 + 1, .8, 2, 1, '#ffffff88', .5) for x in range(7)) + ''.join(p(f'M{x*8-1} 6H{x*8+6.400}L{x*8+7.400} 11H{x*8-2.500}Z', DSC[(x * 3 + 4) % 7]) for x in range(7))
vinyl = ci(10, 10, 9.500, '#22222c') + donut(10, 10, 7.500, 7, '#44445a') + donut(10, 10, 5.500, 5, '#44445a') + ci(10, 10, 3.500, DSC[0]) + ci(10, 10, 1, '#fff') + p('M10 .5A9.500 9.500 0 0 1 17 3.500L10 10Z', '#ffffff22')
notes = (g(4, 2, 0, st('M3 9V1L9 0V7', DSC[0], 1.300) + ci(1.700, 9, 1.800, DSC[0]) + ci(7.700, 7.500, 1.800, DSC[0])) + g(22, 3, 10, st('M3 8V1', DSC[3], 1.300) + ci(1.700, 8, 1.800, DSC[3]) + p('M3 1C6 2 6 4 5 5.500', DSC[3]))
         + star(17, 4, 3, DSC[5]) + star(34, 8, 2.500, DSC[1]) + star(40, 3, 3.500, DSC[3]))
addl('disco', 'Disco',
     band('disco', DSC + DSC[:1] + DSC[1:] + DSC[:1]) + hair('disco', 'h1', 8, 1.500, DSC[5]) + hair('disco', 'h2', 1.500, 1, '#ffffffcc')
     + run('disco', 't1', 'top', 19, 12, uri(48, 12, eq), 34) + run('disco', 't2', 'bottom', 19, 11, uri(56, 11, floor), 34),
     sp('t1', 't2', 'h1') + RG + sp('h2')
     + svg('top:-19px;left:-8px', 26, 26, ball(9)) + svg('top:-19px;right:-8px', 26, 26, ball(9))
     + svg('bottom:-18px;left:-7px', 20, 20, vinyl) + svg('bottom:-18px;right:-7px', 20, 20, vinyl)
     + svg('top:-19px;left:calc(50% - 15px)', 30, 30, st('M15 0V4', '#8d98ab', 1) + g(0, 0, 0, sc(ball(9), 1.150)), )
     + svg('top:-20px;left:22%', 44, 13, notes) + svg('top:-20px;right:22%;transform:scaleX(-1)', 44, 13, notes))

# ---------- Lanterns ----------
LAR, LAO, LAY, LAK, LAG = '#d8382f', '#f08a24', '#ffd84d', '#7a1f1a', '#e9b423'
def lant(x, y, k, c, c2):
    return g(x, y, 0, sc(st('M0 -9V-6.500', LAK, 1) + rc(-3, -7, 6, 2, LAG, .8) + el(0, 0, 5.500, 6, c) + el(0, 0, 3, 6, c2) + st('M0 -5.500V5.500', c, .9) + el(-2.500, -1.500, 1, 2.500, '#ffffff66')
                             + rc(-3, 5, 6, 2, LAG, .8) + st('M0 7V11', LAR, 1.100) + ci(0, 7.800, 1, LAG) + st('M-1 11V13M1 11V13', LAR, .8), k))
string = st('M0 2C12 6 24 6 36 2C48 6 60 6 72 2', LAK, 1) + lant(9, 10, .62, LAR, '#f06a5a') + lant(27, 10, .62, LAO, LAY) + lant(45, 10, .62, LAY, '#fff1a8') + lant(63, 10, .62, LAR, '#f06a5a') + star(18, 2, 1.500, LAY) + star(54, 2, 1.500, LAY)
lotus = lambda x, y, k: g(x, y, 0, sc(p('M-8 0C-7 -5 -3 -6 0 -2C3 -6 7 -5 8 0Z', '#f48fb1') + p('M-4 0C-4 -6 0 -9 0 -9C0 -9 4 -6 4 0Z', '#f8bbd0') + p('M-2 0C-2 -4 0 -5.500 0 -5.500C0 -5.500 2 -4 2 0Z', LAY) + el(0, .5, 9, 1.500, '#49b369'), k))
water = (st('M0 9C4 7.500 8 7.500 12 9C16 10.500 20 10.500 24 9C28 7.500 32 7.500 36 9C40 10.500 44 10.500 48 9', '#5aa9e6', 1.100) + st('M4 12C8 11 12 11 16 12M28 12C32 11 36 11 40 12', '#8cc8f2', .9)
         + lotus(12, 7, .55) + g(34, 7.500, 0, rc(-3, -5, 6, 5, LAO, 1) + rc(-2, -4, 4, 3, LAY, .6) + el(0, .3, 5, 1.200, LAK)) + star(24, 3, 1.500, LAY) + star(44, 4, 1.200, LAY))
def knot():
    return (st('M13 0V3', LAK, 1.200) + p('M13 3L17 7L13 11L9 7Z', LAR) + p('M13 5L15 7L13 9L11 7Z', LAG) + g(13, 19, 0, sc(el(0, 0, 5.500, 6, LAR) + el(0, 0, 3, 6, '#f06a5a') + st('M0 -5.500V5.500', LAR, .9) + rc(-3, -7, 6, 2, LAG, .8) + rc(-3, 5, 6, 2, LAG, .8)
            + el(-2.500, -1.500, 1, 2.500, '#ffffff66'), 1.150)) + st('M13 27V30', LAR, 1.200))
moon = ci(15, 11, 9, '#fff1a8') + ci(15, 11, 7.500, '#ffe27a') + ci(12, 8, 1.500, '#ffd84d') + ci(18, 13, 2, '#ffd84d') + p('M0 20C6 13 11 16 15 14C20 12 24 16 30 20Z', '#3b2a5a') + p('M9 20L15 12L21 20Z', LAK) + p('M6 15H24L21 13H9Z', LAR)
addl('lantern', 'Lanterns',
     band('lantern', (LAK, LAR, LAO, LAY, LAO, LAR, LAK, LAR, LAO, LAY, LAO, LAR, LAK)) + hair('lantern', 'h1', 8, 1.500, LAG) + hair('lantern', 'h2', 1.500, 1, LAY)
     + run('lantern', 't1', 'top', 20, 19, uri(72, 19, string), 28) + run('lantern', 't2', 'bottom', 19.500, 14, uri(48, 14, water), 28),
     sp('t1', 't2', 'h1') + RG + sp('h2')
     + svg('top:-19px;left:-8px', 26, 30, knot()) + svg('top:-19px;right:-8px', 26, 30, knot())
     + svg('top:-20px;left:calc(50% - 15px)', 30, 20, moon)
     + svg('bottom:-19px;left:-6px', 24, 14, lotus(12, 11, 1.200)) + svg('bottom:-19px;right:-6px', 24, 14, lotus(12, 11, 1.200))
     + svg('bottom:-19px;left:calc(50% - 14px)', 28, 15, lotus(14, 12, 1.400)))

# ---------- Synthwave ----------
SWP, SWV, SWC, SWY, SWO, SWK = '#ff4fa3', '#8a4fe0', '#2fd1e0', '#ffd84d', '#ff8a3d', '#2a1a4a'
sunw = (p('M2 20A16 16 0 0 1 34 20Z', SWY) + p('M4.200 13A16 16 0 0 1 31.800 13L34 20H2Z', SWO) + p('M2.500 17H33.500L34 20H2Z', SWP)
        + st('M5 10.500H31M3.500 13.500H32.500M2.500 16.500H33.500', SWK, .9))
mtn = (p('M0 14L8 4L13 9L20 1L28 10L33 6L40 14Z', SWK) + st('M0 14L8 4L13 9L20 1L28 10L33 6L40 14', SWC, 1) + st('M8 4L9 14M20 1L18 14M20 1L24 14M33 6L32 14M13 9L13 14', SWP, .7)
       + star(3, 3, 1.500, '#fff') + star(27, 2.500, 1.200, SWY) + star(37, 2, 1.500, '#fff'))
grid = (rc(0, 0, 40, 13, SWK) + ''.join(st(f'M0 {y}H40', SWP, .8) for y in (1, 3.500, 7, 12)) + ''.join(st(f'M{20 + (x - 20) * .55} 0L{20 + (x - 20) * 1.600} 13', SWC, .8) for x in (0, 8, 16, 24, 32, 40)) + rc(0, 0, 40, 1, SWC))
def palm():
    return (st('M12 30C12 22 13 16 15 11', '#3b2a5a', 2.200) + ''.join(g(15, 11, a, p('M0 0C4 -4 9 -4 13 -1C9 -2 5 -1 0 0Z', c)) for a, c in ((-150, SWV), (-110, SWP), (-70, SWV), (-25, SWP), (15, SWV), (-190, SWP))) + ci(15, 11, 1.500, SWK))
car = (p('M2 12L5 7H13L17 3H31L37 8L44 9V13H2Z', SWP) + p('M18 4.500H24V8H14.500ZM25.500 4.500H30.500L34 8H25.500Z', SWC) + rc(2, 12, 42, 2, SWV, 1) + ci(11, 14, 3.500, SWK) + ci(11, 14, 1.500, SWC) + ci(35, 14, 3.500, SWK) + ci(35, 14, 1.500, SWC)
       + rc(41, 9.500, 3, 1.500, SWY, .5) + st('M-6 11H0M-4 13.500H1', SWC, .8))
tape = (rc(0, 0, 30, 18, SWK, 2.500) + rc(1.500, 1.500, 27, 15, SWV, 2) + rc(4, 4, 22, 8, '#fff1a8', 1.500) + ci(10, 8, 2.500, SWK) + ci(20, 8, 2.500, SWK) + ci(10, 8, 1, '#fff') + ci(20, 8, 1, '#fff') + rc(12.500, 7, 5, 2, SWK)
        + p('M7 16.500L9 13.500H21L23 16.500Z', SWK) + st('M5 5.500H9M21 5.500H25', SWP, 1))
tri = st('M10 1L19 17H1Z', SWC, 1.300) + st('M10 6L15 15H5Z', SWP, 1.100)
addl('synth', 'Synthwave',
     band('synth', (SWC, SWV, SWP, SWO, SWY, SWO, SWP, SWV, SWC, SWV, SWP, SWO, SWY, SWO, SWP, SWV, SWC)) + hair('synth', 'h1', 8, 1.500, SWC) + hair('synth', 'h2', 1.500, 1, SWP)
     + run('synth', 't1', 'top', 19.500, 14, uri(40, 14, mtn), 30) + run('synth', 't2', 'bottom', 19, 13, uri(40, 13, grid), 30),
     sp('t1', 't2', 'h1') + RG + sp('h2')
     + svg('top:-20px;left:calc(50% - 18px)', 36, 20, sunw)
     + svg('top:-17px;left:-8px', 30, 30, palm()) + svg('top:-17px;right:-8px;transform:scaleX(-1)', 30, 30, palm())
     + svg('bottom:-19px;left:24px', 46, 18, car) + svg('bottom:-19px;right:24px', 30, 18, tape)
     + svg('bottom:-19px;left:calc(50% - 10px)', 20, 18, tri))

# ---------- Treasure hoard ----------
THR, THB, THE, THV = '#d43a4a', '#3f8fd0', '#49b369', '#8a4fe0'
def cut(x, y, c, k=1): return g(x, y, 0, sc(p('M-4 -2L-2 -5H2L4 -2L0 5Z', c) + p('M-4 -2H4L0 5Z', '#00000022') + p('M-2 -5H2L1 -2H-1Z', '#ffffff88') + p('M-4 -2H-1L0 5Z', '#ffffff33'), k))
coin = lambda x, y, r=3.500: ci(x, y, r, GD) + ci(x, y, r - .8, GO) + ci(x - r * .25, y - r * .25, r * .3, GL)
gems = (st('M0 6H44', GD, 1.200) + ''.join(ci(x, 6, 1.500, GO) for x in (2, 13, 24, 35)) + cut(7.500, 6, THR) + cut(18.500, 6, THB) + cut(29.500, 6, THE) + cut(40.500, 6, THV) + star(13, 1.500, 1.300, '#fff6c9') + star(35, 1.500, 1.300, '#fff6c9'))
pile = (''.join(coin(x, y) for x, y in ((4, 9), (11, 10), (18, 9), (25, 10), (32, 9), (39, 10), (7.500, 5.500), (14.500, 6), (22, 5), (29, 6), (36, 5.500), (18, 2.500), (26, 2)))
        + cut(11, 3, THR, .6) + cut(33, 2.500, THB, .6) + ci(41, 4.500, 1.300, '#fdf6ec') + ci(2, 5, 1.300, '#fdf6ec'))
chest = (p('M2 13H28V25H2Z', '#8a4b1f') + p('M2 13C2 5 8 2 15 2C22 2 28 5 28 13Z', '#a65f2a') + st('M2 13H28M9 3.500V25M21 3.500V25', GO, 1.800) + rc(1, 12, 28, 2.500, GO, 1) + rc(12.500, 11, 5, 6, GD, 1) + ci(15, 14.500, 1.200, GK)
         + ''.join(coin(x, y, 2.300) for x, y in ((6, 11), (11, 9.500), (17, 10), (23, 11))) + cut(14, 7.500, THR, .7) + cut(21, 8, THE, .6) + rays(15, 10, 7, 9, 9, '#fff6c9', .8))
crown2 = (p('M2 20L0 7L8 12L13 3L20 10L27 3L32 12L40 7L38 20Z', GO) + p('M2 20L0 7L8 12L13 3L20 10V20Z', GL) + rc(2, 17.500, 36, 4.500, GD, 1.500) + ci(0, 6.500, 1.800, GD) + ci(40, 6.500, 1.800, GD) + ci(13, 3, 2, THR) + ci(27, 3, 2, THB)
          + cut(20, 14, THR, .9) + cut(9, 19.500, THE, .45) + cut(31, 19.500, THV, .45))
goblet = p('M3 2H19C19 9 15 12 11 12C7 12 3 9 3 2Z', GO) + p('M3 2H9V11.500C5.500 10 3 7 3 2Z', GL) + rc(9.500, 11.500, 3, 5, GD) + rc(5, 16, 12, 3, GK, 1.500) + rc(2, 0, 18, 3, GD, 1.500) + cut(11, 6.500, THR, .6)
sabres = (g(30, 10, 28, rc(-22, -1, 40, 2, '#dfe6ea', 1) + rc(18, -3, 2, 6, GD, 1) + rc(20, -1.200, 6, 2.400, GK, 1)) + g(30, 10, -28, rc(-18, -1, 40, 2, '#dfe6ea', 1) + rc(-20, -3, 2, 6, GD, 1) + rc(-26, -1.200, 6, 2.400, GK, 1))
          + g(30, 10, 0, sc(p('M0 -8L7 -3L0 9L-7 -3Z', GD) + p('M0 -6.500L5.500 -2.500L0 7L-5.500 -2.500Z', THR) + p('M0 -6.500L0 7L-5.500 -2.500Z', '#f7a3ab'), 1)))
pearls = ''.join(ci(x, 3 + 4 * math.sin(x / 40 * math.pi), 1.400, '#fdf6ec') + ci(x - .4, 2.600 + 4 * math.sin(x / 40 * math.pi), .5, '#fff') for x in range(2, 40, 4))
addl('hoard', 'Treasure hoard',
     band('hoard', (GD, GL, GO, GK, GO, GL, GD, GL, GO, GK, GO, GL, GD)) + hair('hoard', 'h1', 8, 1.500, GK) + hair('hoard', 'h2', 1.500, 1, GL)
     + run('hoard', 't1', 'top', 19.500, 12, uri(44, 12, gems), 34) + run('hoard', 't2', 'bottom', 19.500, 14, uri(44, 14, pile), 30, flip=True),
     sp('t1', 't2', 'h1') + RG + sp('h2')
     + svg('top:-19px;left:-8px', 30, 26, chest) + svg('top:-20px;right:-8px', 40, 22, crown2)
     + svg('bottom:-19px;left:-6px', 22, 19, goblet) + svg('bottom:-19px;right:-6px', 22, 19, goblet)
     + svg('top:-18px;left:calc(50% - 30px)', 60, 20, sabres)
     + svg('top:-19px;left:22%', 40, 9, pearls) + svg('top:-19px;right:22%', 40, 9, pearls))

FRAMES = [fit(x) for x in L]
REDRAWN = {x['name']: x for x in FRAMES}
if __name__ == '__main__':
    build('L1', 1, FRAMES[:_FIRST], 'Legendaries, drawn again', 'Gilded, Molten, Cherry blossom, Honeycomb, Nebula, Phoenix, Champion and Dragon with more to them. Light on top, dark below.')
    build('L2', 1, FRAMES[_FIRST:], 'Legendaries, the next seven', 'Brass works, Marquee, Fireworks, Disco, Lanterns, Synthwave and Treasure hoard with more to them.')
