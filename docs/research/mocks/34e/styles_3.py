from kit import *
import math

# ============ F: paper cut-out ============
def pfilter(fid):
    return (f'<filter id="{fid}-p" x="-20%" y="-30%" width="140%" height="170%" color-interpolation-filters="sRGB">'
            '<feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="3" result="w"/>'
            '<feDisplacementMap in="SourceGraphic" in2="w" scale="1.7" xChannelSelector="R" yChannelSelector="G" result="d"/>'
            '<feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="2" seed="8" result="g"/>'
            '<feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 -.17" result="ga"/>'
            '<feComposite in="ga" in2="d" operator="in" result="gg"/>'
            '<feMerge result="m"><feMergeNode in="d"/><feMergeNode in="gg"/></feMerge>'
            '<feDropShadow in="m" dx="0" dy="1.5" stdDeviation="1.1" flood-color="#000" flood-opacity=".36"/></filter>')
def pcss(fid, base, light, tint):
    return (f'.f-{fid}{{background:color-mix(in srgb,{tint} 6%,var(--surface))}}\n'
            f'.f-{fid} .pr{{inset:-6px;border:8px solid {base};border-radius:16px;filter:url(#{fid}-p)}}\n'
            f'.f-{fid} .pr2{{inset:-3px;border:2.5px solid {light};border-radius:13px;filter:url(#{fid}-p)}}\n')
PRING = '<span class="dec pr"></span><span class="dec pr2"></span>'
def layers(fid, tr, *bodies):
    return ''.join(f'<g filter="url(#{fid}-p)"><g transform="{tr}">{b}</g></g>' for b in bodies)

def pleaf(x, y, a, L, c1, c2):
    w = L * .42
    return (f'<g transform="translate({x} {y}) rotate({a})"><path d="M0 0Q{f(L*.5)} {f(-w)} {L} 0Q{f(L*.5)} {f(w)} 0 0Z" fill="{c1}"/>'
            f'<path d="M0 0Q{f(L*.5)} {f(-w)} {L} 0Z" fill="{c2}"/></g>')
def petals(x, y, r, c):
    return ''.join(f'<circle cx="{f(x+math.cos(i*1.2566)*r*1.2)}" cy="{f(y+math.sin(i*1.2566)*r*1.2)}" r="{r}" fill="{c}"/>' for i in range(5))
def pvine(fid, flip):
    tr = 'rotate(180 65 39)' if flip else ''
    dk = ('#4a7350', '#5d8a5c'); lt = ('#7fa46b', '#98ba82')
    back = pleaf(16, 56, -160, 21, *dk) + pleaf(40, 25, -55, 23, *dk) + pleaf(88, 27, -42, 21, *dk) + pleaf(122, 26, -15, 15, *dk)
    stem = '<path d="M24 76C12 58 12 40 24 30C42 18 72 34 96 25C108 20 118 22 128 28" fill="none" stroke="#5a6b3a" stroke-width="4.5" stroke-linecap="round"/>'
    front = pleaf(24, 32, -120, 19, *lt) + pleaf(56, 29, 45, 18, *lt) + pleaf(104, 22, 35, 16, *lt) + pleaf(20, 72, -25, 14, *lt)
    pet = petals(50, 12, 3.8, '#d78a9c') + petals(112, 10, 2.9, '#efe0c0')
    top = ('<circle cx="50" cy="12" r="2.8" fill="#e2b54a"/><circle cx="112" cy="10" r="2.1" fill="#d99a3c"/>'
           '<circle cx="95" cy="12" r="3.2" fill="#b04a4c"/><circle cx="101" cy="6" r="3.2" fill="#c25a55"/><circle cx="89" cy="6" r="2.8" fill="#b04a4c"/>')
    pos = 'bottom:-30px;right:-22px' if flip else 'top:-30px;left:-22px'
    return svg(pos, 130, 78, layers(fid, tr, back, stem, front, pet, top))

def tri(spec, c):
    return ''.join(f'<path d="M{x} 0L{x+w} 0L{f(x+w/2)} {h}Z" fill="{c}"/>' for x, w, h in spec)
def kite(x, y, a, L, w, c, c2=None):
    s = f'<g transform="translate({x} {y}) rotate({a})"><path d="M0 0L{f(L*.3)} {-w}L{L} 0L{f(L*.3)} {w}Z" fill="{c}"/>'
    if c2: s += f'<path d="M0 0L{f(L*.3)} {-w}L{L} 0Z" fill="{c2}"/>'
    return s + '</g>'
def pfrost(fid):
    icL = svg('left:14px;bottom:-33px', 92, 34, layers(fid, '', tri([(2, 12, 26), (22, 14, 31), (46, 12, 22), (66, 13, 28)], '#739fc3'),
              tri([(10, 12, 16), (33, 13, 19), (56, 12, 14), (77, 12, 17)], '#c6dcec')))
    icR = svg('right:40px;bottom:-31px', 64, 32, layers(fid, '', tri([(2, 12, 22), (24, 14, 29), (47, 12, 20)], '#739fc3'),
              tri([(12, 12, 14), (37, 12, 16)], '#c6dcec')))
    sb = '<path d="M0 20C2 9 12 5 20 10C26 1 40 1 45 9C53 5 61 10 62 20Z" fill="#b9cddb"/>'
    sf = '<path d="M6 20C8 12 16 9 22 13C28 6 38 7 42 13C48 10 54 13 56 20Z" fill="#f5f8fb"/>'
    sn1 = svg('top:-22px;left:36px', 62, 22, layers(fid, '', sb, sf))
    sn2 = svg('top:-20px;right:78px', 50, 20, layers(fid, 'translate(50 2) scale(-.8 .8)', sb, sf))
    cr = svg('top:-29px;right:-19px', 54, 44, layers(fid, '',
             kite(22, 38, -120, 30, 6.5, '#6b97bd') + kite(27, 38, -36, 28, 6.5, '#6b97bd'),
             kite(24, 38, -78, 36, 7.5, '#9fc3dc', '#bcd7e9'),
             kite(22, 39, -152, 17, 4.5, '#e4eff6') + kite(28, 39, -8, 16, 4.5, '#e4eff6')))
    return icL + icR + sn1 + sn2 + PRING + cr

def pdragon(fid):
    claw = lambda tr: layers(fid, tr,
        '<path d="M4 15C4 6 12 2 21 2C30 2 38 6 38 15L38 18L4 18Z" fill="#7c3227"/>',
        '<circle cx="10" cy="12" r="5" fill="#b65a45"/><circle cx="21" cy="10.5" r="5.4" fill="#b65a45"/><circle cx="32" cy="12" r="5" fill="#b65a45"/>',
        '<path d="M6 15L14 15L10 25Z M17 15L25 15L21 26Z M28 15L36 15L32 25Z" fill="#ecdfc4"/>')
    tail = svg('right:-27px;bottom:-25px', 48, 44, layers(fid, '',
        '<path d="M21 17C34 14 41 20 39 29C37 38 25 39 24 31" fill="none" stroke="#a64838" stroke-width="7.5" stroke-linecap="round"/>',
        '<path d="M23 17C33 15 39 21 38 28C37 34 30 36 27 32" fill="none" stroke="#cf7a5e" stroke-width="2.4" stroke-linecap="round"/>',
        '<path d="M24 23L33 36L15 36Z" fill="#7c3227"/>'))
    return ('<span class="dec sc1"></span><span class="dec sc2"></span>' + tail + PRING
            + svg('top:-15px;left:-9px', 42, 30, claw('')) + svg('top:-15px;right:-9px', 42, 30, claw('translate(42 0) scale(-1 1)')))

P = []
fid = 'sf-vines'
P.append(dict(id=fid, no='F1', name='Paper cut-out: Vines', css=pcss(fid, '#a57f58', '#c7a57a', '#7fa46b'),
              defs=pfilter(fid), dec=PRING + pvine(fid, False) + pvine(fid, True)))
fid = 'sf-frost'
P.append(dict(id=fid, no='F2', name='Paper cut-out: Frost', css=pcss(fid, '#8cb3d2', '#dde9f2', '#8cb3d2'),
              defs=pfilter(fid), dec=pfrost(fid)))
fid = 'sf-dragon'
P.append(dict(id=fid, no='F3', name='Paper cut-out: Dragon', defs=pfilter(fid), dec=pdragon(fid),
              css=pcss(fid, '#a64838', '#cf7a5e', '#a64838')
              + f'.f-{fid} .sc1{{left:12px;right:12px;top:-14px;height:10px;background:radial-gradient(circle 6.5px at 7px 10px,#863a2d 96%,#0000) 0 0/14px 10px repeat-x;filter:url(#{fid}-p)}}\n'
              + f'.f-{fid} .sc2{{left:19px;right:19px;top:-10px;height:7px;background:radial-gradient(circle 5px at 7px 7px,#c96a52 96%,#0000) 0 0/14px 7px repeat-x;filter:url(#{fid}-p)}}\n'))

# ============ G: clay ============
def cg(gid, light, base, dark):
    return f'<radialGradient id="{gid}" cx=".4" cy=".34" r=".78"><stop offset="0" stop-color="{light}"/><stop offset=".5" stop-color="{base}"/><stop offset="1" stop-color="{dark}"/></radialGradient>'
def ccss(fid, base, tint):
    return (f'.f-{fid}{{background:color-mix(in srgb,{tint} 7%,var(--surface))}}\n'
            f'.f-{fid} .cr{{inset:-6px;border:8px solid {base};border-radius:18px;filter:drop-shadow(0 3px 2.5px #00000055)}}\n'
            f'.f-{fid} .cr::before{{content:"";position:absolute;inset:-6.5px;border:2.5px solid;border-color:#ffffffa6 #fff0 #fff0 #ffffffa6;border-radius:16px}}\n'
            f'.f-{fid} .cr::after{{content:"";position:absolute;inset:-8px;border:3px solid;border-color:#0000 #0000003d #0000003d #0000;border-radius:18px}}\n'
            f'.f-{fid} svg{{filter:drop-shadow(0 2.5px 2px #00000052)}}\n')
CRING = '<span class="dec cr"></span>'
def hl(x, y, rx, ry, o=.6): return f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(rx)}" ry="{f(ry)}" fill="#fff" opacity="{o}"/>'
def ball(x, y, r, g): return f'<circle cx="{f(x)}" cy="{f(y)}" r="{r}" fill="url(#{g})"/>' + hl(x - r*.34, y - r*.38, r*.3, r*.2)
def cleaf(x, y, a, L, g):
    return (f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(L/2)}" ry="{f(L*.31)}" transform="rotate({a} {f(x)} {f(y)})" fill="url(#{g})"/>'
            f'<ellipse cx="{f(x-1.6)}" cy="{f(y-2.2)}" rx="{f(L*.2)}" ry="{f(L*.07)}" transform="rotate({a} {f(x-1.6)} {f(y-2.2)})" fill="#fff" opacity=".5"/>')
def tube(d, c, w, tr=''):
    t2 = f'translate(-.9 -1.1) {tr}'.strip()
    return (f'<path d="{d}" transform="{tr}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>'
            f'<path d="{d}" transform="{t2}" fill="none" stroke="#fff" stroke-width="{f(w*.24)}" stroke-linecap="round" opacity=".5"/>')
def cvine(fid, flip):
    W, H = 104, 64
    p = (lambda x, y: (W - x, H - y)) if flip else (lambda x, y: (x, y))
    da = 180 if flip else 0
    g = lambda n: f'{fid}-{n}'
    s = tube('M22 60C10 44 12 30 26 24C44 16 66 30 92 20', '#3fb863', 6, f'rotate(180 {W/2} {H/2})' if flip else '')
    for i, (x, y, a, L) in enumerate([(11, 44, -72, 19), (31, 15, -32, 21), (55, 24, 28, 18), (77, 15, -24, 19), (97, 23, 24, 14)]):
        s += cleaf(*p(x, y), a + da, L, g('l2' if i % 2 else 'l1'))
    fx, fy = p(44, 9)
    s += ''.join(ball(fx + math.cos(i*1.2566)*4.8, fy + math.sin(i*1.2566)*4.8, 3.7, g('pk')) for i in range(5)) + ball(fx, fy, 3.1, g('yl'))
    for x, y in [(85, 8), (92, 4)]: s += ball(*p(x, y), 3.5, g('rd'))
    return svg('bottom:-26px;right:-20px' if flip else 'top:-26px;left:-20px', W, H, s)

def drip(x, w, h, g):
    c = x + w/2
    return (f'<path d="M{x} 0L{x+w} 0Q{f(x+w*.88)} {f(h*.66)} {f(c+1.9)} {f(h-1.8)}A2 2 0 0 1 {f(c-1.9)} {f(h-1.8)}Q{f(x+w*.12)} {f(h*.66)} {x} 0Z" fill="url(#{g})"/>'
            f'<path d="M{f(x+w*.3)} 3L{f(x+w*.4)} {f(h*.55)}" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".75"/>')
def cgem(d, g, hx, hy, tr=''):
    return (f'<g transform="{tr}"><path d="{d}" fill="url(#{g})" stroke="url(#{g})" stroke-width="4.5" stroke-linejoin="round"/></g>' + hl(hx, hy, 2.4, 1.4, .7))
def cfrost(fid):
    g = lambda n: f'{fid}-{n}'
    dl = svg('left:14px;bottom:-32px', 96, 32, ''.join(drip(x, w, h, g('ic')) for x, w, h in [(1, 12, 14), (15, 15, 27), (32, 11, 12), (45, 16, 31), (63, 12, 18), (77, 14, 24)]))
    dr = svg('right:42px;bottom:-30px', 62, 30, ''.join(drip(x, w, h, g('ic')) for x, w, h in [(1, 11, 11), (14, 15, 26), (31, 12, 15), (45, 14, 21)]))
    puff = lambda sc: ''.join(ball(x*sc, y*sc, r*sc, g('sn')) for x, y, r in [(10, 15, 8), (24, 11, 10.5), (41, 12, 9.5), (53, 16, 7)])
    s1 = svg('top:-25px;left:34px', 62, 24, puff(1))
    s2 = svg('top:-20px;right:76px', 50, 20, puff(.78))
    cr = svg('top:-27px;right:-18px', 50, 42,
             cgem('M13 14L18 26L13 34L8 26Z', g('g2'), 11, 20, 'rotate(-28 13 34)')
             + cgem('M37 16L42 27L37 34L32 27Z', g('g2'), 37, 20, 'rotate(30 37 34)')
             + cgem('M25 5L32 21L25 33L18 21Z', g('g1'), 22, 14))
    return dl + dr + s1 + s2 + CRING + cr

def cdragon(fid):
    g = lambda n: f'{fid}-{n}'
    def claw():
        s = f'<ellipse cx="21" cy="11" rx="16" ry="9.5" fill="url(#{g("dk")})"/>' + hl(15, 6.5, 6, 2.2, .45)
        for x in (10, 21, 32):
            s += (f'<path d="M{x-4.6} 13Q{x-4.6} 22 {x-1.4} 24.6A1.8 1.8 0 0 0 {x+1.4} 24.6Q{x+4.6} 22 {x+4.6} 13Z" fill="url(#{g("cr")})"/>'
                  + hl(x - 1.6, 16, 1.2, 2.2, .7))
        return s
    tail = svg('right:-27px;bottom:-26px', 48, 46,
               tube('M21 18C34 15 41 21 39 30C37 39 25 40 24 32', '#ff5a4f', 8.5)
               + f'<path d="M24 25L32 37L16 37Z" fill="url(#{g("dk")})" stroke="url(#{g("dk")})" stroke-width="4.5" stroke-linejoin="round"/>' + hl(21, 30, 2.4, 1.4, .55))
    return ('<span class="dec bm"></span>' + tail + CRING + svg('top:-16px;left:-10px', 42, 28, claw()) + svg('top:-16px;right:-10px', 42, 28, claw()))

G = []
fid = 'sg-vines'
G.append(dict(id=fid, no='G1', name='Clay: Vines', css=ccss(fid, '#3fb863', '#3fb863'), dec=CRING + cvine(fid, False) + cvine(fid, True),
              defs=cg(fid+'-l1', '#a4f08a', '#52cc5e', '#249444') + cg(fid+'-l2', '#7fe6a0', '#2fb872', '#178a58')
              + cg(fid+'-pk', '#ffc2dc', '#ff7fb2', '#e04a8a') + cg(fid+'-yl', '#fff3a0', '#ffd23f', '#e89c14') + cg(fid+'-rd', '#ff9a9a', '#f0444f', '#b81f33')))
fid = 'sg-frost'
G.append(dict(id=fid, no='G2', name='Clay: Frost', css=ccss(fid, '#6cc8ff', '#6cc8ff'), dec=cfrost(fid),
              defs=f'<linearGradient id="{fid}-ic" x1=".2" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#f4fbff"/><stop offset=".5" stop-color="#a6dcff"/><stop offset="1" stop-color="#4aa6ee"/></linearGradient>'
              + cg(fid+'-sn', '#ffffff', '#f1f8ff', '#bcd9f2') + cg(fid+'-g1', '#e2f6ff', '#7fd0ff', '#2f8fe0') + cg(fid+'-g2', '#c9e6ff', '#5fb2f5', '#2a74cc')))
fid = 'sg-dragon'
G.append(dict(id=fid, no='G3', name='Clay: Dragon', dec=cdragon(fid),
              defs=cg(fid+'-dk', '#ff8a7a', '#e23a36', '#a81f26') + cg(fid+'-cr', '#fffdf0', '#ffe9b8', '#e0b878'),
              css=ccss(fid, '#ff5a4f', '#ff5a4f')
              + f'.f-{fid} .bm{{left:14px;right:14px;top:-17px;height:13px;background:radial-gradient(circle 1.9px at 4.6px 4.2px,#ffffffb0,#fff0) 0 0/14px 13px repeat-x,radial-gradient(circle 6.2px at 7px 7px,#ff7468 0,#ff5a4f 3px,#cc332e 5.6px,#0000 6.2px) 0 0/14px 13px repeat-x;filter:drop-shadow(0 2px 1.5px #00000045)}}\n'))

FRAMES = P + G
if __name__ == '__main__':
    build('S3', 1, FRAMES, 'Styles test')
