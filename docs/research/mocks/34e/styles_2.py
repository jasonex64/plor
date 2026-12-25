from kit import *
A = 'aria-hidden="true"'

# ===================== D: Pixel (strict 2px grid) =====================
class G:
    def __init__(s, w, h):
        s.w, s.h = w, h
        s.c = [['.'] * w for _ in range(h)]
    def put(s, x, y, ch):
        if 0 <= x < s.w and 0 <= y < s.h and ch != '.': s.c[y][x] = ch
    def stamp(s, m, x, y, fx=False, fy=False):
        rows = [r for r in m.split('\n') if r]
        if fy: rows = rows[::-1]
        for j, r in enumerate(rows):
            if fx: r = r[::-1]
            for i, ch in enumerate(r): s.put(x + i, y + j, ch)
    def line(s, pts, ch, t=2):
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            n = max(abs(x1 - x0), abs(y1 - y0), 1)
            for k in range(n + 1):
                x = round(x0 + (x1 - x0) * k / n); y = round(y0 + (y1 - y0) * k / n)
                for a in range(t):
                    for b in range(t): s.put(x + a, y + b, ch)
    def outline(s, ch='o'):
        add = []
        for y in range(s.h):
            for x in range(s.w):
                if s.c[y][x] == '.' and any(0 <= x + dx < s.w and 0 <= y + dy < s.h and s.c[y + dy][x + dx] not in '.' + ch
                                           for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    add.append((x, y))
        for x, y in add: s.c[y][x] = ch
    def svg(s, style, pal):
        paths = {}
        for y, r in enumerate(s.c):
            x = 0
            while x < s.w:
                ch = r[x]
                if ch == '.': x += 1; continue
                x1 = x
                while x1 < s.w and r[x1] == ch: x1 += 1
                paths.setdefault(ch, []).append(f'M{x*2} {y*2}h{(x1-x)*2}v2h-{(x1-x)*2}z')
                x = x1
        body = ''.join(f'<path fill="{pal[ch]}" d="{"".join(d)}"/>' for ch, d in paths.items())
        return f'<svg class="dec" style="{style}" width="{s.w*2}" height="{s.h*2}" viewBox="0 0 {s.w*2} {s.h*2}" shape-rendering="crispEdges" {A}>{body}</svg>'

def pix_css(fid, main, light, shade, dark, extra=''):
    return (f'.f-{fid}{{border-radius:0}}\n'
            f'.f-{fid} .pxr{{inset:-8px;border:2px solid {dark};box-shadow:inset 2px 2px 0 0 {light},inset -2px -2px 0 0 {shade},inset 0 0 0 4px {main},inset 0 0 0 6px {dark}}}\n' + extra)

# ---- Pixel Vines
LEAF = '''
..ll.
.gllg
gglg.
gdg..
d....
'''
LEAF2 = '''
.ggl..
gglll.
gdgllg
.gdgg.
..dg..
'''
FLOWER = '''
.pp.pp.
pppqppp
.pyyyp.
ppyyypp
pppqppp
.pp.pp.
'''
BERRY = '''
rw
rr
'''
def pvine():
    g = G(50, 24)
    g.line([(9, 23), (9, 14), (12, 10), (22, 10), (27, 8), (38, 9), (47, 7)], 'g')
    g.line([(9, 22), (9, 15)], 'd', 1); g.line([(13, 11), (22, 11), (27, 9), (38, 10), (46, 8)], 'd', 1)
    g.line([(18, 9), (19, 5), (21, 4), (23, 5), (22, 7)], 'd', 1)
    g.stamp(LEAF2, 13, 5); g.stamp(LEAF, 27, 3); g.stamp(LEAF2, 31, 11, fy=True); g.stamp(LEAF, 20, 12, fy=True)
    g.stamp(LEAF2, 2, 14, fx=True); g.stamp(LEAF, 11, 17); g.stamp(LEAF2, 36, 3); g.stamp(LEAF, 43, 9, fy=True); g.stamp(LEAF, 4, 20, fx=True)
    g.stamp(FLOWER, 4, 4); g.stamp(FLOWER, 42, 0); g.stamp(BERRY, 31, 1); g.stamp(BERRY, 33, 3); g.stamp(BERRY, 29, 2)
    g.outline()
    return g
PV = dict(o='#16331b', g='#3f9a4a', l='#9be36f', d='#2a6e36', p='#f58fc0', q='#d95a98', y='#ffd84d', r='#e0434f', w='#ffd0d0')
_pv = pvine()
sd_vines = dict(id='sd-vines', no='D1', name='Pixel: Vines',
    css=pix_css('sd-vines', '#b0733c', '#dba76c', '#7a4a25', '#2b1a0d'),
    dec='<span class="dec pxr"></span>' + _pv.svg('top:-30px;left:-24px', PV) + _pv.svg('bottom:-30px;right:-24px;transform:rotate(180deg)', PV))

# ---- Pixel Frost
def picicles(spec):
    g = G(sum(w for w, h in spec) + len(spec) + 1, max(h for w, h in spec) + 2)
    x = 1
    for w, h in spec:
        for r in range(h):
            wr = max(1, round(w * (1 - r / h)))
            x0 = x + (w - wr) // 2
            for i in range(wr):
                g.put(x0 + i, r + 1, 'w' if i == 0 and wr > 1 else ('b' if i == wr - 1 and wr > 2 else 'i'))
        x += w + 1
    g.outline()
    return g
def psnow(bumps, w):
    g = G(w, 8)
    for x in range(w):
        hh = 0
        for cx, r in bumps:
            if abs(x - cx) <= r: hh = max(hh, round((r * r - (x - cx) ** 2) ** .5))
        for k in range(hh): g.put(x, 7 - k, 's' if k == 0 else 'w')
    g.outline()
    return g
SHARD = '''
...w...
..wwi..
..wii..
.wwiib.
.wiiib.
.wiiib.
.wiibb.
.wiibb.
..wibb.
..iib..
...b...
'''
SHARD2 = '''
..w..
.wib.
.wib.
wiibb
wiibb
.wib.
.ib..
'''
SPARK = '''
.w.
wiw
.w.
'''
def pcrystal():
    g = G(22, 18)
    g.stamp(SHARD2, 2, 8); g.stamp(SHARD, 7, 2); g.stamp(SHARD2, 14, 9, fx=True)
    g.outline()
    g.stamp(SPARK, 0, 1); g.stamp(SPARK, 18, 3)
    return g
PF = dict(o='#1d4f8a', w='#ffffff', i='#bfe6ff', b='#62b0ee', s='#a9d8fa')
_ia = picicles([(4, 7), (5, 12), (3, 5), (6, 13), (4, 9), (3, 4), (5, 10), (4, 6)])
_ib = picicles([(3, 5), (5, 11), (4, 7), (6, 13), (3, 6), (4, 9)])
sd_frost = dict(id='sd-frost', no='D2', name='Pixel: Frost',
    css=pix_css('sd-frost', '#8fd0ff', '#e6f6ff', '#4f9fe0', '#1d4f8a'),
    dec='<span class="dec pxr"></span>' + _ia.svg('left:12px;bottom:-36px', PF) + _ib.svg('right:38px;bottom:-36px', PF)
        + psnow([(6, 5), (13, 6), (21, 4)], 28).svg('left:34px;top:-22px', PF) + psnow([(5, 4), (12, 5)], 19).svg('right:64px;top:-22px', PF)
        + pcrystal().svg('top:-30px;right:-20px', PF))

# ---- Pixel Dragon
PAW = '''
...rrrrrrrrrrrr...
..rlllrrrrrrrrrr..
.rrlrrrrrrrrrrrdr.
rrlrrrrrrrrrrrrddr
rrrrrrrrrrrrrrrrdr
rrdr..rrrdr..rrrdr
rcc...rccc...rccc.
.cc....ccc....ccc.
.cw....ccw....ccw.
.cw.....cw.....cw.
..c.....c......c..
'''
TIP = '''
...r...
..rlr..
.rrlrr.
rrrlrrr
rrrrrrr
.rrdrr.
..rdr..
'''
def ptail():
    g = G(24, 18)
    g.line([(0, 2), (6, 2), (11, 5), (12, 9), (15, 11)], 'r', 3)
    g.line([(1, 2), (6, 2), (11, 5)], 'l', 1); g.line([(2, 4), (7, 4), (11, 8), (14, 12)], 'd', 1)
    g.stamp(TIP, 15, 10)
    g.outline()
    return g
def ppaw():
    g = G(20, 13); g.stamp(PAW, 1, 1); g.outline(); return g
PD = dict(o='#3a070d', r='#c8323a', l='#ff7a6e', d='#7d1420', c='#f5ead0', w='#ffffff')
D_, L_, R_ = '#3a070d', '#ff7a6e', '#c8323a'
ridge = (f'.f-sd-dragon .rdg{{left:30px;right:30px;top:-14px;height:6px;background:'
         f'linear-gradient(90deg,#0000 0 4px,{D_} 4px 6px,#0000 6px) 0 0/10px 2px round no-repeat,'
         f'linear-gradient(90deg,#0000 0 2px,{D_} 2px 4px,{L_} 4px 6px,{D_} 6px 8px,#0000 8px) 0 2px/10px 2px round no-repeat,'
         f'linear-gradient(90deg,{D_} 0 2px,{R_} 2px 8px,{D_} 8px) 0 4px/10px 2px round no-repeat}}\n'
         f'.f-sd-dragon .rdb{{left:18px;right:34px;bottom:-14px;height:6px;transform:scaleY(-1);background:'
         f'linear-gradient(90deg,#0000 0 4px,{D_} 4px 6px,#0000 6px) 0 0/10px 2px round no-repeat,'
         f'linear-gradient(90deg,#0000 0 2px,{D_} 2px 4px,#7d1420 4px 6px,{D_} 6px 8px,#0000 8px) 0 2px/10px 2px round no-repeat,'
         f'linear-gradient(90deg,{D_} 0 2px,{R_} 2px 8px,{D_} 8px) 0 4px/10px 2px round no-repeat}}\n')
_pw = ppaw()
sd_dragon = dict(id='sd-dragon', no='D3', name='Pixel: Dragon',
    css=pix_css('sd-dragon', '#c8323a', '#ff7a6e', '#7d1420', '#3a070d', ridge),
    dec='<span class="dec pxr"></span><span class="dec rdg"></span><span class="dec rdb"></span>'
        + _pw.svg('top:-18px;left:-12px', PD) + _pw.svg('top:-18px;right:-12px;transform:scaleX(-1)', PD)
        + ptail().svg('right:-26px;bottom:-26px', PD))

# ===================== E: Doodle (marker + crayon) =====================
def ddefs(fid):
    return (f'<filter id="{fid}-w" x="-30%" y="-60%" width="160%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="3" result="n"/>'
            f'<feDisplacementMap in="SourceGraphic" in2="n" scale="3.4" xChannelSelector="R" yChannelSelector="G"/></filter>'
            f'<filter id="{fid}-c" x="-5%" y="-40%" width="110%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".7 .22" numOctaves="2" seed="5" result="n"/>'
            f'<feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 2.8 -.8" result="a"/><feComposite in="SourceGraphic" in2="a" operator="in" result="g"/>'
            f'<feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="8" result="m"/><feDisplacementMap in="g" in2="m" scale="3" xChannelSelector="R" yChannelSelector="G"/></filter>')
def dcss(fid, crayon, extra=''):
    p = f'.f-{fid}'
    return (f'{p}{{border-radius:5px}}\n'
            f'{p} .ln{{border:0 solid var(--text);filter:url(#{fid}-w)}}\n'
            f'{p} .lt_{{left:-10px;right:-6px;top:-4px;height:10px;border-top-width:2.6px;transform:rotate(-.5deg)}}\n'
            f'{p} .lb_{{left:-6px;right:-11px;bottom:-13px;height:10px;border-top-width:2.6px;transform:rotate(.35deg)}}\n'
            f'{p} .ll_{{top:-9px;bottom:-7px;left:-4px;width:10px;border-left-width:2.6px;transform:rotate(.4deg)}}\n'
            f'{p} .lr_{{top:-6px;bottom:-10px;right:-13px;width:10px;border-left-width:2.6px;transform:rotate(-.5deg)}}\n'
            f'{p} .cr{{inset:0;border:5px solid {crayon};border-radius:7px;opacity:.75;filter:url(#{fid}-c)}}\n'
            f'{p} .dd{{filter:url(#{fid}-w);fill:none;stroke:var(--text);stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}}\n'
            f'{p} .dd .sc{{stroke-width:2.6;opacity:.8}}\n' + extra)
DRING = '<span class="dec cr"></span><span class="dec ln lt_"></span><span class="dec ln lb_"></span><span class="dec ln ll_"></span><span class="dec ln lr_"></span>'
_k = [0]
def dshape(fid, d, bbox, col, step=3.2, tr=''):
    """marker outline + crayon zigzag clipped to the shape, drawn a little off-register"""
    _k[0] += 1; cid = f'{fid}-k{_k[0]}'
    x0, y0, x1, y1 = bbox
    pts = []; x = x0 - 2; up = True
    while x < x1 + 4:
        pts.append(f'{f(x)} {f(y0 - 1 if up else y1 + 1)}'); x += step; up = not up
    z = 'M' + 'L'.join(pts)
    g = (f'<clipPath id="{cid}"><path d="{d}"/></clipPath><g clip-path="url(#{cid})"><path class="sc" d="{z}" stroke="{col}" transform="translate(1.6 1.2)"/></g><path d="{d}"/>')
    return f'<g transform="{tr}">{g}</g>' if tr else g
def dsvg(style, w, h, body, extra=''):
    return f'<svg class="dec dd" style="{style}" width="{w}" height="{h}" viewBox="0 0 {w} {h}" {extra} {A}>{body}</svg>'
circ_d = lambda cx, cy, r: f'M{f(cx-r)} {f(cy)}a{r} {r} 0 1 0 {2*r} 0a{r} {r} 0 1 0 {-2*r} 0Z'

# ---- Doodle Vines
def dleaf(fid, x, y, a, s=1):
    return dshape(fid, 'M0 0C6 -9 16 -8 20 0C14 6 5 7 0 0Z', (0, -9, 20, 7), '#5fb85a', tr=f'translate({x} {y}) rotate({a}) scale({s})') \
        + f'<path d="M2 0L15 -1" transform="translate({x} {y}) rotate({a}) scale({s})" stroke-width="1.4"/>'
def dflower(fid, x, y, col='#f58fc0'):
    d = ''.join(circ_d(x + math.cos(i * 1.2566 - .3) * 5, y + math.sin(i * 1.2566 - .3) * 5, 3.6) for i in range(5))
    return dshape(fid, d, (x - 9, y - 9, x + 9, y + 9), col, 2.6) + dshape(fid, circ_d(x, y, 2.6), (x - 3, y - 3, x + 3, y + 3), '#f2b632', 1.6)
def dberry(fid, x, y):
    return dshape(fid, circ_d(x, y, 3.4), (x - 4, y - 4, x + 4, y + 4), '#e0434f', 2)
def dvine(fid):
    return ('<path d="M20 56C13 42 12 30 22 26C40 19 62 33 92 23"/><path d="M54 27C53 13 66 10 68 17C69 22 63 23 62 19" stroke-width="1.6"/>'
            + dleaf(fid, 16, 44, -165) + dleaf(fid, 24, 26, -112, .9) + dleaf(fid, 38, 24, -48) + dleaf(fid, 56, 30, 52, .85) + dleaf(fid, 76, 26, -40, .9)
            + dflower(fid, 44, 9) + dberry(fid, 82, 12) + dberry(fid, 89, 8) + dberry(fid, 78, 6))
_dv = dvine('se-vines')
se_vines = dict(id='se-vines', no='E1', name='Doodle: Vines', defs=ddefs('se-vines'), css=dcss('se-vines', '#a8733f'),
    dec=DRING + dsvg('top:-30px;left:-22px', 96, 58, _dv) + dsvg('bottom:-30px;right:-22px;transform:rotate(180deg)', 96, 58, _dv))

# ---- Doodle Frost
def dice(fid, pts):
    d = 'M' + 'L'.join(f'{x} {y}' for x, y in pts) + 'Z'
    w = max(x for x, y in pts)
    return dshape(fid, d, (0, 0, w, 28), '#6fbdf2', 2.8)
ICE1 = [(2, 3), (8, 20), (14, 4), (22, 27), (30, 3), (36, 14), (42, 4), (50, 24), (58, 3), (64, 12), (70, 4), (78, 19), (86, 3)]
ICE2 = [(2, 3), (9, 16), (15, 4), (24, 26), (33, 3), (39, 12), (45, 4), (53, 21), (62, 3)]
def dsnow(fid, w):
    d = f'M2 15C-1 8 7 3 13 7C17 -1 {w*.55:.0f} -1 {w*.62:.0f} 7C{w*.72:.0f} 3 {w-2} 7 {w-2} 15'
    return dshape(fid, d + 'Z', (0, 0, w, 16), '#a9d8fa', 4) + f'<path d="M5 11h3M{w*.4:.0f} 6h3M{w*.7:.0f} 11h3" stroke-width="1.5"/>'
def dcrystal(fid):
    out = ''
    for d, bb in (('M10 38L5 20L13 8L19 22Z', (4, 8, 20, 38)), ('M20 38L18 16L27 2L34 18L28 38Z', (17, 2, 35, 38)), ('M30 38L36 22L44 14L45 28Z', (29, 14, 46, 38))):
        out += dshape(fid, d, bb, '#6fbdf2', 2.6)
    out += '<path d="M13 8L12 30M27 2L24 36M44 14L36 34" stroke-width="1.3"/>'
    out += '<path d="M50 6v10M45 11h10M46.5 7.5l7 7M53.5 7.5l-7 7" stroke-width="1.5"/><path d="M3 4v6M0 7h6" stroke-width="1.4"/>'
    return out
se_frost = dict(id='se-frost', no='E2', name='Doodle: Frost', defs=ddefs('se-frost'), css=dcss('se-frost', '#7cc4f5'),
    dec=DRING + dsvg('left:12px;bottom:-31px', 90, 30, dice('se-frost', ICE1)) + dsvg('right:36px;bottom:-31px', 66, 30, dice('se-frost', ICE2))
        + dsvg('left:34px;top:-18px', 58, 17, dsnow('se-frost', 58)) + dsvg('right:70px;top:-17px', 44, 17, dsnow('se-frost', 44))
        + dsvg('top:-34px;right:-22px', 58, 40, dcrystal('se-frost')))

# ---- Doodle Dragon
def dclaw(fid):
    out = dshape(fid, 'M2 12C2 2 34 2 34 12Z', (0, 2, 36, 12), '#e0434f', 2.8)
    for x in (4, 14, 24):
        out += dshape(fid, f'M{x} 12C{x+1} 19 {x+3} 24 {x+8} 26C{x+6} 21 {x+6} 16 {x+7} 12Z', (x, 12, x + 9, 26), '#f2c94c', 2)
    return out
def dtail(fid):
    return (dshape(fid, 'M2 6C12 -2 18 16 28 8C33 4 37 9 40 15L36 19C33 13 31 11 28 14C18 22 11 6 4 12Z', (0, 0, 42, 22), '#e0434f', 2.6)
            + dshape(fid, 'M35 13L52 15L42 30Z', (34, 12, 53, 31), '#e0434f', 2.4))
scal = ('.f-se-dragon .scl{left:34px;right:34px;top:-15px;height:9px;background:var(--text);filter:url(#se-dragon-w);'
        '-webkit-mask:radial-gradient(circle at 7px 0,#0000 4.6px,#000 5px 7px,#0000 7.4px) 0 0/14px 9px round no-repeat;'
        'mask:radial-gradient(circle at 7px 0,#0000 4.6px,#000 5px 7px,#0000 7.4px) 0 0/14px 9px round no-repeat;transform:scaleY(-1)}\n'
        '.f-se-dragon .scb{left:26px;right:40px;bottom:-15px;height:9px;background:var(--text);filter:url(#se-dragon-w);'
        '-webkit-mask:radial-gradient(circle at 7px 0,#0000 4.6px,#000 5px 7px,#0000 7.4px) 0 0/14px 9px round no-repeat;'
        'mask:radial-gradient(circle at 7px 0,#0000 4.6px,#000 5px 7px,#0000 7.4px) 0 0/14px 9px round no-repeat}\n')
_dc = dclaw('se-dragon')
se_dragon = dict(id='se-dragon', no='E3', name='Doodle: Dragon', defs=ddefs('se-dragon'), css=dcss('se-dragon', '#e0535c', scal),
    dec=DRING + '<span class="dec scl"></span><span class="dec scb"></span>'
        + dsvg('top:-14px;left:-10px', 38, 28, _dc) + dsvg('top:-14px;right:-10px;transform:scaleX(-1)', 38, 28, _dc)
        + dsvg('right:-28px;bottom:-28px', 54, 32, dtail('se-dragon')))

FRAMES = [sd_vines, sd_frost, sd_dragon, se_vines, se_frost, se_dragon]
if __name__ == '__main__':
    build('S2', 1, FRAMES, 'Styles test')
