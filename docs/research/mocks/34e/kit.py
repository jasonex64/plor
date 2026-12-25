import json, math, os
HERE=os.path.dirname(os.path.abspath(__file__))
S='aria-hidden="true"'
def svg(style,w,h,body,cls=''): return f'<svg class="dec {cls}" style="{style}" width="{w}" height="{h}" viewBox="0 0 {w} {h}" {S}>{body}</svg>'
f=lambda v:('%.1f'%v).rstrip('0').rstrip('.')
# ---------- shared defs: textures and lighting ----------
DEFS='''<svg width="0" height="0" style="position: absolute" aria-hidden="true"><defs>
<filter id="fx-ice" x="-10%" y="-60%" width="120%" height="220%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".35" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.5" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="1.1" result="b"/><feSpecularLighting in="b" surfaceScale="5" specularConstant="1.25" specularExponent="18" lighting-color="#ffffff" result="s"><feDistantLight azimuth="235" elevation="48"/></feSpecularLighting><feComposite in="s" in2="d" operator="in" result="s2"/><feComposite in="d" in2="s2" operator="arithmetic" k1="0" k2="1" k3=".9" k4="0"/></filter>
<filter id="fx-bark" x="-10%" y="-60%" width="120%" height="220%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="2" seed="9" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="3" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".03 .55" numOctaves="3" seed="2" result="n"/><feDiffuseLighting in="n" surfaceScale="3.2" diffuseConstant="1.15" lighting-color="#ffffff" result="l"><feDistantLight azimuth="240" elevation="58"/></feDiffuseLighting><feComposite in="l" in2="d" operator="arithmetic" k1="1.15" k2="0" k3="0" k4="0" result="t"/><feGaussianBlur in="d" stdDeviation="1.3" result="b"/><feSpecularLighting in="b" surfaceScale="4" specularConstant=".7" specularExponent="14" lighting-color="#ffe9c4" result="s"><feDistantLight azimuth="235" elevation="45"/></feSpecularLighting><feComposite in="s" in2="d" operator="in" result="s2"/><feComposite in="t" in2="s2" operator="arithmetic" k1="0" k2="1" k3=".6" k4="0"/></filter>
<filter id="fx-rock" x="-10%" y="-60%" width="120%" height="220%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".28" numOctaves="2" seed="7" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="4" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".4" numOctaves="3" seed="5" result="n"/><feDiffuseLighting in="n" surfaceScale="3.5" diffuseConstant="1.3" lighting-color="#ffffff" result="l"><feDistantLight azimuth="235" elevation="55"/></feDiffuseLighting><feComposite in="l" in2="d" operator="arithmetic" k1="1.2" k2="0" k3="0" k4="0" result="t"/><feGaussianBlur in="d" stdDeviation="1.2" result="b"/><feSpecularLighting in="b" surfaceScale="4" specularConstant=".8" specularExponent="12" lighting-color="#ffb070" result="s"><feDistantLight azimuth="60" elevation="40"/></feSpecularLighting><feComposite in="s" in2="d" operator="in" result="s2"/><feComposite in="t" in2="s2" operator="arithmetic" k1="0" k2="1" k3=".8" k4="0"/></filter>
<filter id="fx-lava" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".022 .06" numOctaves="3" seed="11" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 .42  0 0 0 0 .05  2.2 0 0 0 -.6" result="a"/><feComponentTransfer in="a" result="c"><feFuncA type="table" tableValues="0 0 0 0 0 .5 1 .5 0 0 0 0 0"/></feComponentTransfer><feComponentTransfer in="a" result="h0"><feFuncA type="table" tableValues="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 0"/></feComponentTransfer><feColorMatrix in="h0" type="matrix" values="0 0 0 0 1  0 0 0 0 .9  0 0 0 0 .45  0 0 0 1 0" result="hot"/><feGaussianBlur in="c" stdDeviation="2.5" result="g"/><feMerge result="m"><feMergeNode in="g"/><feMergeNode in="c"/><feMergeNode in="hot"/></feMerge><feComposite in="m" in2="SourceAlpha" operator="in"/></filter>
<filter id="fx-metal" x="-10%" y="-60%" width="120%" height="220%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="1" result="b"/><feSpecularLighting in="b" surfaceScale="5" specularConstant="1.1" specularExponent="26" lighting-color="#fff6d0" result="s"><feDistantLight azimuth="235" elevation="45"/></feSpecularLighting><feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/><feDiffuseLighting in="b" surfaceScale="4" diffuseConstant="1.05" lighting-color="#ffffff" result="dl"><feDistantLight azimuth="235" elevation="60"/></feDiffuseLighting><feComposite in="dl" in2="SourceGraphic" operator="arithmetic" k1="1.1" k2="0" k3="0" k4="0" result="t"/><feComposite in="t" in2="s2" operator="arithmetic" k1="0" k2="1" k3="1" k4="0"/></filter>
<filter id="fx-rime" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="1" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 3.2 -1.2" result="a"/><feComposite in="SourceGraphic" in2="a" operator="in"/></filter>
<linearGradient id="g-ice" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#cfeaff"/><stop offset="1" stop-color="#6db6ec"/></linearGradient>
<linearGradient id="g-leaf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2f8a43"/><stop offset="1" stop-color="#7fd06a"/></linearGradient>
<linearGradient id="g-leafd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1c5e2e"/><stop offset="1" stop-color="#3f9c48"/></linearGradient>
<radialGradient id="g-ember"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="#ff9a2e"/><stop offset="1" stop-color="#ff5a0000"/></radialGradient>
</defs></svg>'''
# ---------- vines ----------
def leaf(x,y,a,L):
    w=L*.36
    top=f'M0 0C{f(L*.28)} {f(-w)} {f(L*.72)} {f(-w*.85)} {f(L)} 0'
    bot=f'C{f(L*.72)} {f(w*.85)} {f(L*.28)} {f(w)} 0 0Z'
    veins=''.join(f'M{f(L*t)} 0L{f(L*t+L*.16)} {f(s*w*.55*(1-abs(t-.45)))}' for t in (.25,.45,.65) for s in (-1,1))
    return (f'<g transform="translate({x} {y}) rotate({a})"><path d="{top}{bot}" fill="url(#g-leafd)" stroke="#14431f" stroke-width=".9" stroke-linejoin="round"/>'
            f'<path d="{top}L0 0Z" fill="url(#g-leaf)"/><path d="M0 0L{f(L)} 0{veins}" fill="none" stroke="#14431f" stroke-width=".6" stroke-linecap="round" opacity=".75"/>'
            f'<path d="M{f(L*.2)} {f(-w*.45)}C{f(L*.4)} {f(-w*.7)} {f(L*.6)} {f(-w*.62)} {f(L*.75)} {f(-w*.35)}" fill="none" stroke="#d9ffc4" stroke-width=".8" stroke-linecap="round" opacity=".7"/></g>')
def flower(x,y,r=3.4,c='#f6a6c9',e='#c2568c'):
    p=''.join(f'<circle cx="{f(x+math.cos(i*1.2566)*r*1.15)}" cy="{f(y+math.sin(i*1.2566)*r*1.15)}" r="{r}" fill="{c}" stroke="{e}" stroke-width=".7"/>' for i in range(5))
    return p+f'<circle cx="{x}" cy="{y}" r="{f(r*.72)}" fill="#ffd84d" stroke="#b9860b" stroke-width=".6"/>'
def berry(x,y): return f'<circle cx="{x}" cy="{y}" r="3" fill="#d43a4a" stroke="#7d1420" stroke-width=".7"/><circle cx="{x-1}" cy="{y-1}" r=".9" fill="#ffd0d0"/>'
def stem(d,w=4.4): return f'<path d="{d}" fill="none" stroke="#14431f" stroke-width="{w+1.6}" stroke-linecap="round"/><path d="{d}" fill="none" stroke="#3c9148" stroke-width="{w}" stroke-linecap="round"/><path d="{d}" fill="none" stroke="#9fe08a" stroke-width="{f(w*.3)}" stroke-linecap="round" opacity=".8" transform="translate(-.7 -.9)"/>'
vineA=(stem('M24 78C12 60 10 40 22 30C40 16 72 34 96 24C110 18 122 22 132 30')
 +'<path d="M62 27C62 10 80 6 84 15C87 22 79 26 76 20" fill="none" stroke="#2c7a3a" stroke-width="1.8" stroke-linecap="round"/>'
 +leaf(15,56,-158,21)+leaf(20,72,-25,15)+leaf(24,30,-118,20)+leaf(40,24,-52,23)+leaf(56,29,48,19)+leaf(86,27,-42,21)+leaf(104,22,38,17)+leaf(124,25,-20,16)
 +flower(48,12)+flower(112,10,2.8,'#fff3f8','#d48ab0')+berry(96,12)+berry(101,7)+berry(91,6))
vineB=(stem('M4 26C22 14 40 26 58 20C70 16 78 20 84 26',3.6)+leaf(18,20,-60,17)+leaf(36,23,52,16)+leaf(56,20,-48,18)+leaf(74,22,30,14)+flower(46,10,2.8)+berry(68,9))
# ---------- frost ----------
def icicles(spec):
    out='';x=0
    for w,h in spec:
        out+=f'<path d="M{x} 0L{x+w} 0Q{f(x+w*.6)} {f(h*.45)} {f(x+w/2)} {h}Q{f(x+w*.4)} {f(h*.45)} {x} 0Z" fill="url(#g-ice)" stroke="#3f97d3" stroke-width=".8" stroke-linejoin="round"/><path d="M{f(x+w*.3)} 1.5L{f(x+w*.44)} {f(h*.6)}" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".9"/>'
        x+=w-1
    return out
iceL=icicles([(10,12),(14,24),(9,10),(15,30),(11,17),(9,9),(13,21),(10,12)])
iceR=icicles([(9,9),(12,18),(15,27),(10,12),(13,21),(9,10)])
def shard(x,y,a,L,w):
    return (f'<g transform="translate({x} {y}) rotate({a})"><path d="M0 0L{f(L*.3)} {-w}L{L} 0L{f(L*.3)} {w}Z" fill="#a9dbfa" stroke="#2f86c4" stroke-width=".9" stroke-linejoin="round"/>'
            f'<path d="M0 0L{f(L*.3)} {-w}L{L} 0Z" fill="#eef9ff"/><path d="M{f(L*.3)} {-w}L{f(L*.36)} 0L{L} 0Z" fill="#cdeaff"/><path d="M{f(L*.3)} {w}L{f(L*.36)} 0L{L} 0Z" fill="#6fb7e8"/></g>')
crystal=shard(20,34,-118,30,6)+shard(22,34,-78,36,7)+shard(24,34,-40,28,6)+shard(21,35,-155,18,4.5)+shard(25,35,-8,17,4.5)
snow='<path d="M2 15C0 8 8 3 15 7C19 0 33 -1 38 6C45 2 56 5 57 15Z" fill="#ffffff" stroke="#8cc7ee" stroke-width="1"/><path d="M6 13C16 10 30 12 52 12" fill="none" stroke="#b9defa" stroke-width="2" stroke-linecap="round"/>'
spark=lambda x,y,s,c='': f'<path class="tw {c}" d="M{x} {y-s}Q{x} {y} {x+s} {y}Q{x} {y} {x} {y+s}Q{x} {y} {x-s} {y}Q{x} {y} {x} {y-s}Z" fill="#fff" stroke="#6fb7e8" stroke-width=".6"/>'
# ---------- gilded ----------
laurel='<path d="M27 52C9 42 6 16 21 2" fill="none" stroke="var(--gold)" stroke-width="2" stroke-linecap="round"/><g fill="var(--gold)"><ellipse cx="20" cy="45" rx="7" ry="3.2" transform="rotate(-8 20 45)"/><ellipse cx="11" cy="37" rx="7" ry="3.2" transform="rotate(28 11 37)"/><ellipse cx="6" cy="27" rx="7" ry="3.2" transform="rotate(62 6 27)"/><ellipse cx="7" cy="16" rx="7" ry="3.2" transform="rotate(98 7 16)"/><ellipse cx="13" cy="7" rx="6.5" ry="3" transform="rotate(128 13 7)"/></g>'
gem='<path d="M11 1L21 9L11 19L1 9Z" fill="var(--gold)" stroke="var(--surface)" stroke-width="2" stroke-linejoin="round"/><path d="M11 5L16 9L11 14L6 9Z" fill="#fff6c9"/>'
circ='<path d="M0 10H9L14 5H19M0 22H17M0 34H8L13 39H18" fill="none" stroke="var(--circ)" stroke-width="2"/><g fill="var(--circ)"><circle class="blink" cx="20" cy="5" r="2.4"/><circle cx="19" cy="22" r="2.4"/><circle class="blink b2" cx="19" cy="39" r="2.4"/></g>'
embers=''.join(f'<circle class="em e{i%3}" cx="{x}" cy="{y}" r="{r}" fill="url(#g-ember)"/>' for i,(x,y,r) in enumerate([(8,26,3),(30,14,2.2),(52,24,3.4),(80,10,2),(104,22,2.8),(130,16,2.2),(150,27,3)]))
BASE_CSS='body{margin:0}\n.lt{--surface:#fff;--text:#1a1a18;--accent:#2457d6;--vine:#2f7d3f;--circ:#0f766e;--ice:#d6efff;--iceline:#5fb4ea;--gold:#b8860b}\n.dk{--surface:#1c1c1c;--text:#ededea;--accent:#7ea6ff;--vine:#7fcf8a;--circ:#5eead4;--ice:#bfe6ff;--iceline:#8fd3ff;--gold:#e8c25a}\n.row{position:relative;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;background:var(--surface);color:var(--text);font-size:16px;line-height:1.2}\n.bd{width:24px;height:24px;border-radius:50%;background:var(--text);color:var(--surface);display:grid;place-items:center;font-size:12px;font-weight:800;flex:none}\n.av{width:36px;height:36px;border-radius:50%;background:color-mix(in srgb,var(--text) 10%,transparent);display:grid;place-items:center;font-weight:700;font-size:14px;flex:none}\n.nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.pts{white-space:nowrap}\n.row>.bd,.row>.av,.row>.nm,.row>.pts{position:relative;z-index:1}\n.dec{position:absolute;pointer-events:none;overflow:visible}\n.shine{inset:0;border-radius:10px;overflow:hidden}\n.shine i{position:absolute;top:-20%;bottom:-20%;left:62%;width:26px;background:#ffffff8c;transform:skewX(-20deg)}\n.dk .shine i{background:#ffffff2e}\n.ring{inset:-5px;border:7px solid;border-radius:17px}\n.lift{filter:drop-shadow(0 1.5px 1px #00000059)}\n.bark{border-color:#8a5a33;filter:url(#fx-bark) drop-shadow(0 2px 1.5px #00000066)}\n.ice{border-color:#86c9f7;filter:url(#fx-ice) drop-shadow(0 2px 2px #1d6fb066)}\n.rock{border-color:#4a3a36;filter:url(#fx-rock) drop-shadow(0 2px 2px #00000080)}\n.metal{filter:url(#fx-metal) drop-shadow(0 1.5px 1px #00000059)}\n.shine i{animation:sweep 3.6s ease-in-out infinite}\n.metal{--gold:#d9a520}\n.gold{border-color:#d9a520;filter:url(#fx-metal) drop-shadow(0 2px 1.5px #00000059)}\n@media (prefers-reduced-motion:no-preference){\n.tw{animation:blink 2.4s ease-in-out infinite}.t2{animation-delay:.8s}.t3{animation-delay:1.6s}\n.blink{animation:blink 1.8s ease-in-out infinite}.b2{animation-delay:.9s}\n.shine i{animation:sweep 3.6s ease-in-out infinite}\n}\n@keyframes sweep{0%,55%{left:-20%}100%{left:120%}}\n@keyframes blink{0%,100%{opacity:1}50%{opacity:.25}}\n'
TIERS={'Common':'#8a8a84','Uncommon':'#2e9e5b','Rare':'#2f7de1','Epic':'#a24bd8','Legendary':'#e0a100'}
NAMES=['Ana','Ben','Cleo','Dee','Eli','Fay','Gus','Hana','Ivo','Juno','Kai','Lux','Mona','Nico','Opal']
def row(fr,place,name,pts):
    return f'<div class="row f-{fr["id"]}"><span class="bd">{place}</span><span class="av">{name[0]}</span><span class="nm">{name}</span><b class="pts">{pts}</b>{fr.get("dec","")}</div>'
def cell(fr,n,i,mode):
    muted='#5f5f5a' if mode=='L' else '#a3a39d'
    n=fr.get('no',n)
    tier=f'<span style="display: inline-flex; align-items: center; gap: 6px; font-size: 14px; color: {muted}"><span style="width: 10px; height: 10px; border-radius: 50%; background: {TIERS[fr["tier"]]}; display: inline-block"></span>{fr["tier"]}</span>' if fr.get('tier') else ''
    return (f'<div id="c-{mode}-{n}" style="display: flex; flex-direction: column; gap: 36px"><div style="display: flex; align-items: baseline; gap: 10px"><span style="font-weight: 800; font-size: 18px; color: {muted}">{n}</span><span style="font-weight: 700; font-size: 18px">{fr["name"]}</span>'
            f'{tier}</div>{row(fr,i%9+1,NAMES[i%15],str(240-(i%15)*10)+" points")}</div>\n')
def build(setname,start,frames,title,sub=None):
    """Writes project/Set<setname>.dc.html and preview_<setname>.html. frames: list of dict(id,name,tier,css,dec,defs)."""
    os.makedirs(f'{HERE}/project', exist_ok=True)
    ids=[f['id'] for f in frames]; assert len(set(ids))==len(ids)
    for fr in frames: assert fr.get('tier') is None or fr['tier'] in TIERS, fr
    rows=-(-len(frames)//3); H=150+2*(rows*186+60)+40
    css=BASE_CSS+'\n'+'\n'.join(fr.get('css','').strip() for fr in frames)
    while '}}' in css: css=css.replace('}}','} }')
    assert '{{' not in css
    defs=DEFS.replace('</defs></svg>',''.join(fr.get('defs','') for fr in frames)+'</defs></svg>')
    G='display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 72px 84px'
    light=''.join(cell(fr,start+i,i,'L') for i,fr in enumerate(frames))
    dark=''.join(cell(fr,start+i,i,'D') for i,fr in enumerate(frames))
    body=f"""<div style="width: 1400px; height: {H}px; box-sizing: border-box; background: #f0f0ec; color: #1a1a18; font-family: 'Baloo 2', system-ui, sans-serif; display: flex; flex-direction: column">
{defs}
<div class="lt" style="padding: 48px 76px 60px; display: flex; flex-direction: column; gap: 44px">
<div style="display: flex; flex-direction: column; gap: 2px"><h1 style="margin: 0; font-size: 36px; line-height: 1.1; font-weight: 800">{title}</h1><p style="margin: 0; font-size: 16px; color: #5f5f5a">{sub or f'Frames {start} to {start+len(frames)-1}. Light theme on top, the same frames on dark below.'}</p></div>
<div style="{G}">
{light}</div>
</div>
<div class="dk" style="flex: 1; padding: 60px 76px; background: #1c1c1c; color: #ededea">
<div style="{G}">
{dark}</div>
</div>
</div>"""
    head='<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@400;500;700;800&display=swap">'
    html=f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
{head}
<style>
{css}
</style>
</helmet>
{body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1400,"height":{H}}}}}'>
class Component extends DCLogic {{
renderVals() {{
return {{}};
}}
}}
</script>
</body>
</html>
"""
    assert '{{' not in body and '}}' not in body, 'double braces are template holes in the canvas: avoid them in css/svg'
    open(f'{HERE}/project/Set{setname}.dc.html','w').write(html)
    open(f'{HERE}/preview_{setname}.html','w').write(f'<!doctype html><meta charset="utf-8">{head}<style>{css}</style>{body}')
    json.dump({'w':1400,'h':H,'title':title},open(f'{HERE}/size_{setname}.json','w'))
    print(setname,len(frames),'frames',len(html),'bytes','height',H)

# Spill rule (jason, 2026-12-25): framed rows get about 20px above and below, art is capped to that.
import re as _re
# ids whose shapes poke past their own svg box or are rotated need a tighter cap to measure <= 20px (node measure.js)
CAPS={"ff-robot":18,"ff-skate":18,"ff-bday":17,"ff-wiz":18,"ff-sew":18,"ff-botan":17,"ff-crane":15,"fd-film":16,"fe-royal":18,"fe-pharaoh":18,"fd-finish":18,"fb-jungle":17,"fa-vines-line":17,"fb-cherry":18.500,"fb-rose":17,"fb-lavender":18,"fc-wind":18}
# No frame's art goes more than 12px past its row's sides (the human, 2026-12-25: "I don't want it ever extending the border
# of the like shop screen and bleeding into the other one"; 12px is the room the shop's list keeps at its sides,
# src/app/shop.module.css, .goods). tuck() moves a piece that hangs off a side back to 8px, the ring's own 4 to 6px
# included in the 12, and seats a tall one on the nearest corner at no more than 30px high.
# SIDE 8: the 12 less the 4px a ring's own glow or double line can add. TALL 30: a seated piece stands 20px outside the row
# (the room a framed row gets, frame.module.css) and 10px over its edge, where the ring and the row's padding are, short of
# the text. ROW 52: the row height the seating was judged against in the before and after the human answered "looks good"
# to (2026-12-25); the preview row is 56, at which Birthday and Coffee would seat on the other corner. The .3 below: a piece
# with under a third of its height outside the row is a side piece, not a corner's.
SIDE=8
TALL=30
ROW=52
# A drawing can run past its own piece's box, so a few frames are held further in, seated shorter or seated nearer the
# row than the rest, by what measure.mjs read of them: (hold, tall, seat).
TUCKS={'fb-jungle':(-4,TALL,13),'ff-fire':(3,TALL,20),'fb-feather':(4,TALL,20),'fb-lavender':(-2,TALL,20),'ff-dino':(SIDE,20,20),
 'fb-coral':(SIDE,TALL,19),'fd-scroll':(SIDE,TALL,18),'ff-west':(SIDE,TALL,19),'ff-tiki':(SIDE,TALL,19),'ff-bday':(0,18,-3)}
def tuck(fr):
    hold,tall,seat=TUCKS.get(fr['id'],(SIDE,TALL,20))
    def one(m):
        cls,style,w,h=m.group(1),m.group(2),float(m.group(3)),float(m.group(4))
        side=_re.search(r'(left|right):-([\d.]+)px',style)
        if not side or float(side.group(2))<=hold: return m.group(0)
        style=style.replace(side.group(0),f'{side.group(1)}:{f(-hold)}px')
        v=_re.search(r'(top|bottom):(-?[\d.]+)(?:px)?(?![\d.%])',style)
        k=1
        # A piece that stands mostly beside the row, not above or below it, is seated on the nearest corner; a corner's own only moves in.
        if v and -float(v.group(2))<h*.3:
            edge,off=v.group(1),float(v.group(2))
            k=min(1,tall/h)
            near=off+h/2<ROW/2
            style=style.replace(v.group(0),f'{edge if near else ("bottom" if edge=="top" else "top")}:{f(-seat)}px')
        return f'<svg class="dec {cls}" style="{style}" width="{f(w*k)}" height="{f(h*k)}" viewBox="0 0 {m.group(3)} {m.group(4)}"'
    dec=_re.sub(r'<svg class="dec ([^"]*)" style="([^"]*)" width="([\d.]+)" height="([\d.]+)" viewBox="[^"]*"',one,fr.get('dec',''))
    return dict(fr,dec=dec)
def fit(fr,cap=None):
    """Shrink each svg ornament whose top or bottom offset is past -cap px, about the row edge."""
    cap=cap or CAPS.get(fr["id"],20)
    fr=tuck(fr)
    def one(m):
        style,w,h=m.group(1),float(m.group(2)),float(m.group(3))
        offs=[float(x) for x in _re.findall(r'(?:top|bottom):-([\d.]+)px',style)]
        n=max(offs) if offs else 0
        if n<=cap: return m.group(0)
        k=cap/n
        style=_re.sub(r'(top|bottom|left|right):-([\d.]+)px',lambda q:f'{q.group(1)}:-{f(float(q.group(2))*k)}px',style)
        return f'<svg class="dec {m.group(4)}" style="{style}" width="{f(w*k)}" height="{f(h*k)}" viewBox="0 0 {m.group(2)} {m.group(3)}"'
    dec=_re.sub(r'<svg class="dec ([^"]*)" style="([^"]*)" width="([\d.]+)" height="([\d.]+)" viewBox="[^"]*"',
                lambda m:one(type('M',(),{'group':lambda s,i:[m.group(0),m.group(2),m.group(3),m.group(4),m.group(1)][i]})()),fr.get('dec',''))
    return dict(fr,dec=dec)
