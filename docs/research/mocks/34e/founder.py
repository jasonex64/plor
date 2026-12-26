from flat_h import *
# The founder's frame, four ways for the human to pick from (2026-12-25: "a founder only frame [...] a few motifs like a manta ray
# i want it to look ethereal and try a few diff styles besides the basic line art one"). All within 20px above and below the row.
FO=[]
def addo(i,name,css,dec,defs=''): FO.append(dict(id='fo-'+i,no='F'+'ABCD'[len(FO)],name=name,tier='Legendary',css=css,dec=dec,defs=defs))
# A manta seen from above, gliding up the page with its whip tail trailing to one side: 72 wide, 20 tall.
MANTA='M33 4.500C32.500 3 32.800 1.500 34 .500C31.500 .300 30 1.800 30 4C22 4.500 8 7 0 15C8 11.500 20 11.500 31 15.500C33.500 16.600 38.500 16.600 41 15.500C52 11.500 64 11.500 72 15C64 7 50 4.500 42 4C42 1.800 40.500 .300 38 .500C39.200 1.500 39.500 3 39 4.500Z'
TAIL='M36 15.500C37 19 44 19.500 52 18S64 16.500 70 19'
def manta(fill,belly=None,tail=None,extra=''):
    return (f'<path d="{TAIL}" fill="none" stroke="{tail or fill}" stroke-width="1.300" stroke-linecap="round"/><path d="{MANTA}" fill="{fill}"/>'
            +(f'<ellipse cx="36" cy="10" rx="7" ry="4.500" fill="{belly}"/>' if belly else '')+extra)
def at(x,y,s,body,rot=0,flip=False): return f'<g transform="translate({x} {y}) rotate({rot}) scale({-s if flip else s} {s})">{body}</g>'
dot=lambda x,y,r,c,o=1: f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" opacity="{o}"/>'
spk=lambda x,y,s,c,o=1: f'<path d="M{x} {y-s}Q{x} {y} {x+s} {y}Q{x} {y} {x} {y+s}Q{x} {y} {x-s} {y}Q{x} {y} {x} {y-s}Z" fill="{c}" opacity="{o}"/>'

# A  Abyss: flat shapes that glow, as deep-sea light does.
AI,AV,AC,AW='#3a3fa8','#7a6cf0','#3fd0e8','#eafcff'
adefs=(f'<radialGradient id="fo-a-glow"><stop offset="0" stop-color="{AC}" stop-opacity=".75"/><stop offset=".55" stop-color="{AV}" stop-opacity=".28"/><stop offset="1" stop-color="{AV}" stop-opacity="0"/></radialGradient>'
       f'<linearGradient id="fo-a-ray" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{AC}"/><stop offset="1" stop-color="{AV}"/></linearGradient>')
glow=lambda x,y,r: f'<circle cx="{x}" cy="{y}" r="{r}" fill="url(#fo-a-glow)"/>'
amanta=manta('url(#fo-a-ray)',None,AC,dot(31.500,6.500,.8,AW)+dot(40.500,6.500,.8,AW)+dot(36,10,1.200,AW)+dot(27,9,.9,AW,.9)+dot(45,9,.9,AW,.9)+dot(18,9.500,.8,AW,.85)+dot(54,9.500,.8,AW,.85)+dot(9,11.500,.7,AW,.8)+dot(63,11.500,.7,AW,.8)+dot(36,13.500,.8,AW,.9))
plank=lambda n,seed: ''.join(glow(6+k*13+(k*seed)%5,7+((k*seed)%3)*2,4.500)+dot(6+k*13+(k*seed)%5,7+((k*seed)%3)*2,1.100,AW) for k in range(n))
addo('abyss','A  Abyss (flat, glowing)',ring('fo-abyss',AI,5)+f'\n.f-fo-abyss .gl{{inset:-3px;border:1.500px solid {AC};border-radius:14px;opacity:.85}}\n.f-fo-abyss .g2{{inset:1px;border:1px solid {AV};border-radius:11px;opacity:.6}}',
 RG+GLS+'<span class="dec g2"></span>'
 +svg('top:-20px;right:10px',76,20,glow(38,10,10)+at(2,0,1,amanta))
 +svg('bottom:-18px;left:10px',52,15,glow(26,7,7)+at(50,0,.68,amanta,0,True))
 +svg('top:-17px;left:6px',84,14,plank(6,7))+svg('bottom:-17px;right:8px',96,14,plank(7,5))
 +svg('top:-18px;right:92px',40,14,spk(8,7,5,AC)+spk(24,5,3,AV)+spk(34,9,2.500,AC,.8)),adefs)

# B  Moonlit: paper cut-out, layers of thin paper one over another.
BL,BL2,BW,BN='#b9a7f0','#8f7ad6','#f4f0ff','#5d4fa8'
layer=lambda body,dx=1.200,dy=1.400: f'<g transform="translate({dx} {dy})" opacity=".28" fill="{BN}">{body.replace("fill=","data-f=")}</g>'+body
bmanta=lambda c,c2: layer(manta(c,c2,c))
moon=layer(f'<circle cx="10" cy="10" r="8.500" fill="{BW}"/>')+f'<circle cx="13.500" cy="8" r="6.500" fill="{BL}" opacity=".55"/>'
wave=lambda c,o,y: f'<path d="M2 {y+6}C8 {y} 14 {y} 22 {y+4}S38 {y+8} 46 {y+3}S62 {y} 68 {y+5}C71 {y+8} 60 16 36 16S-2 {y+10} 2 {y+6}Z" fill="{c}" opacity="{o}"/>'
addo('moon','B  Moonlit (paper cut-out)',ring('fo-moon',BL,5)+f'\n.f-fo-moon .gl{{inset:-6px;border:2px solid {BL2};border-radius:17px;opacity:.45}}\n.f-fo-moon .g2{{inset:0;border:1.500px solid {BW};border-radius:11px}}',
 '<span class="dec gl"></span>'+RG+'<span class="dec g2"></span>'
 +svg('top:-20px;left:8px',22,21,moon)
 +svg('top:-20px;right:8px',76,22,at(1,0,1,bmanta(BL2,BL)))+svg('top:-15px;right:90px',48,15,at(1,0,.62,bmanta(BL,BW)))
 +svg('bottom:-19px;left:6px',72,18,wave(BN,.35,2)+wave(BL2,.6,5)+wave(BL,.9,8))+svg('bottom:-19px;right:6px',72,18,g(72,0,0,f'<g transform="scale(-1 1)">{wave(BN,.35,2)+wave(BL2,.6,5)+wave(BL,.9,8)}</g>'))
 +svg('top:-17px;left:38px',50,14,layer(spk(7,7,5,BW)+spk(24,5,3,BL)+spk(40,8,4,BW),.8,.9))
 +svg('bottom:-17px;left:calc(50% - 24px)',52,16,at(50,0,.68,bmanta(BL2,BL),0,True)))

# C  Aurora: soft gradients, like light through water.
C1,C2,C3,C4='#6ee7d8','#7aa8ff','#c08cff','#ff9ecf'
cdefs=(f'<linearGradient id="fo-c-ray" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="{C1}"/><stop offset=".5" stop-color="{C2}"/><stop offset="1" stop-color="{C3}"/></linearGradient>'
       f'<linearGradient id="fo-c-rib" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="{C3}" stop-opacity="0"/><stop offset=".35" stop-color="{C2}" stop-opacity=".9"/><stop offset=".7" stop-color="{C1}" stop-opacity=".9"/><stop offset="1" stop-color="{C4}" stop-opacity="0"/></linearGradient>'
       f'<radialGradient id="fo-c-halo"><stop offset="0" stop-color="{C2}" stop-opacity=".5"/><stop offset="1" stop-color="{C3}" stop-opacity="0"/></radialGradient>')
cmanta=manta('url(#fo-c-ray)',None,C2,f'<path d="{MANTA}" fill="#fff" opacity=".3" transform="translate(36 9) scale(.6) translate(-36 -9)"/>')
rib=lambda d,w=2.400,o=1: f'<path d="{d}" fill="none" stroke="url(#fo-c-rib)" stroke-width="{w}" stroke-linecap="round" opacity="{o}"/>'
addo('aurora','C  Aurora (soft gradients)',
 f'.f-fo-aurora .rg{{inset:-4px;padding:5px;border-radius:16px;background:linear-gradient(100deg,{C1},{C2} 35%,{C3} 70%,{C4});-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}}'
 f'\n.f-fo-aurora .gl{{inset:-8px;padding:2px;border-radius:20px;opacity:.5;background:linear-gradient(280deg,{C1},{C2} 35%,{C3} 70%,{C4});-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}}',
 '<span class="dec gl"></span>'+RG
 +svg('top:-20px;right:10px',76,20,f'<circle cx="38" cy="10" r="10" fill="url(#fo-c-halo)"/>'+at(2,0,1,cmanta))
 +svg('bottom:-18px;left:10px',52,15,f'<circle cx="26" cy="7" r="7" fill="url(#fo-c-halo)"/>'+at(50,0,.68,cmanta,0,True))
 +svg('top:-18px;left:6px',150,14,rib('M2 10C30 0 60 14 96 5S140 8 148 4')+rib('M10 5C40 12 70 2 110 9',1.400,.7))
 +svg('bottom:-18px;right:6px',150,14,rib('M2 5C30 14 60 1 96 9S140 4 148 9')+rib('M30 10C60 3 90 12 130 5',1.400,.7))
 +svg('top:-17px;right:94px',44,14,spk(8,7,5,C2)+spk(24,4,3,C3)+spk(36,9,3,C1))+svg('bottom:-17px;left:62px',40,14,spk(8,6,4,C3)+spk(24,9,3,C1)),cdefs)

# D  Spirit: pixel art, a little sea ghost.
D1,D2,D3,DW='#3b4fd0','#5fb7ff','#a8ecff','#ffffff'
PX=['...............a....a...............', '..............aa....aa..............', '............aaabbbbbbaaa............', '........aaaabbbcbbbbcbbbaaaa........', '....aaaabbbbbbbbbbbbbbbbbbbbaaaa....', '.aaabbbbbbbbbbbbbbbbbbbbbbbbbbbbaaa.', 'aabbbaaaaaabbbbbbbbbbbbbbaaaaaabbbaa', 'aaa........aaabbbbbbbbaaa........aaa', '..............aaabbaaa..............', '.................aa..aaaaaaaa.......']
def pixels(rows,u,pal): return ''.join(f'<rect x="{x*u}" y="{y*u}" width="{u}" height="{u}" fill="{pal[ch]}"/>' for y,r in enumerate(rows) for x,ch in enumerate(r) if ch!='.')
pm=lambda u: pixels(PX,u,dict(a=D1,b=D2,c=DW))
pstar=lambda x,y,c,u=2: ''.join(f'<rect x="{x+dx*u}" y="{y+dy*u}" width="{u}" height="{u}" fill="{c}"/>' for dx,dy in ((1,0),(0,1),(1,1),(2,1),(1,2)))
pbub=lambda x,y,c,u=2: ''.join(f'<rect x="{x+dx*u}" y="{y+dy*u}" width="{u}" height="{u}" fill="{c}"/>' for dx,dy in ((1,0),(2,0),(0,1),(3,1),(0,2),(3,2),(1,3),(2,3)))
DSTRIP=''.join(f'<rect x="{k*4}" y="{(0,2,4,2)[k%4]}" width="4" height="2" fill="{(D2,D3)[k%2]}"/>' for k in range(4))
addo('spirit','D  Spirit (pixel art)',f'.f-fo-spirit .rg{{inset:-4px;border:4px solid {D1};border-radius:6px}}\n.f-fo-spirit .gl{{inset:-6px;border:2px solid {D2};border-radius:8px}}'
 +f'\n.f-fo-spirit .wv{{left:70px;right:92px;top:-14px;height:6px;background:{uri(16,6,DSTRIP)} round no-repeat}}\n.f-fo-spirit .wb{{left:92px;right:70px;bottom:-14px;height:6px;background:{uri(16,6,DSTRIP)} round no-repeat}}',
 '<span class="dec gl"></span>'+RG+'<span class="dec wv"></span><span class="dec wb"></span>'
 +svg('top:-20px;right:10px',72,20,pm(2))+svg('bottom:-20px;left:10px',72,20,f'<g transform="translate(72 0) scale(-1 1)">{pm(2)}</g>')
 +svg('top:-18px;left:8px',52,14,pstar(0,2,D3)+pstar(16,6,D2)+pbub(32,2,D3)+pstar(44,6,D2))
 +svg('bottom:-18px;right:8px',52,14,pbub(0,4,D3)+pstar(14,2,D2)+pstar(30,6,D3)+pbub(42,2,D2)))

# Ink wash (2026-12-25: "some floral elements to it as well, and a puzzle motif. maybe in a inkwash style if u can have the border like that").
# Three takes on the border: a full brushed ring, the same in indigo, and two sweeping strokes. Mid-tone inks, so they show on light and dark.
IW=[]; IW2=[]
def addi(i,name,css,dec,defs='',to=None):
    L=IW if to is None else to; L.append(dict(id='fo-'+i,no='F'+('EFG' if to is None else 'HIJ')[len(L)],name=name,tier='Legendary',css=css,dec=dec,defs=defs))
def inkdefs(k,seed):
    return (f'<filter id="fo-{k}-ring" x="-5%" y="-40%" width="110%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".03 .09" numOctaves="2" seed="{seed}" result="n"/>'
            f'<feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".09 .16" numOctaves="2" seed="{seed+5}" result="s"/>'
            f'<feColorMatrix in="s" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1.500 1.600" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>'
            f'<filter id="fo-{k}-wash" x="-5%" y="-60%" width="110%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".02 .06" numOctaves="2" seed="{seed+2}" result="n"/>'
            f'<feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="1.600"/></filter>'
            f'<filter id="fo-{k}-ink" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".25" numOctaves="2" seed="{seed+1}" result="n"/>'
            f'<feDisplacementMap in="SourceGraphic" in2="n" scale="1.800" xChannelSelector="R" yChannelSelector="G"/></filter>'
            f'<filter id="fo-{k}-bleed" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.300"/></filter>')
def wingfade(k,c): return f'<linearGradient id="fo-{k}-wing" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{c}"/><stop offset=".55" stop-color="{c}" stop-opacity=".85"/><stop offset="1" stop-color="{c}" stop-opacity=".25"/></linearGradient>'
PIECE='M3 5H6.500C6.500 5 5.500 3.600 5.800 2.600C6.100 1.500 7.100 1 8 1S9.900 1.500 10.200 2.600C10.500 3.600 9.500 5 9.500 5H13V8.500C13 8.500 14.400 7.500 15.400 7.800C16.500 8.100 17 9.100 17 10S16.500 11.900 15.400 12.200C14.400 12.500 13 11.500 13 11.500V15H9.500C9.500 15 10.500 13.600 10.200 12.600C9.900 11.500 8.900 11 8 11S6.100 11.500 5.800 12.600C5.500 13.600 6.500 15 6.500 15H3Z'
piece=lambda c,o=1: f'<path d="{PIECE}" fill="{c}" opacity="{o}"/>'
PETAL='M0 -.800C-2.600 -1.800 -3 -4.600 -.600 -5.600L0 -4.900L.600 -5.600C3 -4.600 2.600 -1.800 0 -.800Z'
def blossom(x,y,s,c,c2,ink,rot=0):
    return (f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">'+''.join(f'<path d="{PETAL}" fill="{c if k%2 else c2}" transform="rotate({k*72})"/>' for k in range(5))
            +f'<circle r="1" fill="{ink}"/>'+''.join(f'<circle cx="0" cy="-2.200" r=".450" fill="{ink}" transform="rotate({36+k*72})"/>' for k in range(5))+'</g>')
bud=lambda x,y,c,ink: f'<circle cx="{x}" cy="{y}" r="1.700" fill="{c}"/><path d="M{x-1.700} {y+.600}Q{x} {y+2.600} {x+1.700} {y+.600}Z" fill="{ink}"/>'
def branch(k,ink,c,c2,w=96):
    # a blossom branch reaching along the edge from a corner
    twig=(f'<g filter="url(#fo-{k}-ink)" fill="none" stroke="{ink}" stroke-linecap="round"><path d="M1 14C14 12 24 8.500 38 9.500S62 7 {w-14} 5" stroke-width="2.200"/><path d="M24 10C30 6 34 5 40 3" stroke-width="1.400"/>'
          f'<path d="M56 8.500C62 11 66 12.500 72 13" stroke-width="1.300"/><path d="M{w-14} 5L{w-4} 3.500" stroke-width="1"/></g>')
    return twig+blossom(16,9.500,1.050,c,c2,ink,10)+blossom(42,5.500,.850,c2,c,ink,40)+blossom(64,10,.950,c,c2,ink,-15)+bud(74,12.500,c,ink)+bud(w-12,4,c2,ink)+bud(32,4.500,c,ink)
import math
def maple(x,y,s,c,ink,rot=0):
    # a Japanese maple leaf: seven narrow pointed lobes and a stem
    lobes=((-90,6.400),(-48,5.600),(48,5.600),(-10,4.400),(190,4.400),(32,2.600),(148,2.600))
    pts=[]
    for a,L in sorted(lobes):
        r=math.radians(a); pts.append((a-17,1.500)); pts.append((a,L)); 
    pts.append((sorted(lobes)[-1][0]+17,1.500))
    xy=lambda a,L: (round(L*math.cos(math.radians(a)),2),round(L*math.sin(math.radians(a)),2))
    d='M'+'L'.join(f'{xy(a,L)[0]} {xy(a,L)[1]}' for a,L in pts)+'Z'
    veins=''.join(f'M0 0L{xy(a,L*.7)[0]} {xy(a,L*.7)[1]}' for a,L in lobes)
    return (f'<g transform="translate({x} {y}) rotate({rot}) scale({s})"><path d="M0 0L0 4.200" stroke="{ink}" stroke-width=".700" fill="none" stroke-linecap="round"/>'
            f'<path d="{d}" fill="{c}" stroke="{c}" stroke-width=".600" stroke-linejoin="round"/><path d="{veins}" stroke="{ink}" stroke-width=".350" fill="none" opacity=".55"/></g>')
def lotus(x,y,s,c,c2,ink):
    pet=lambda a,L,col: f'<path d="M0 0C-2.600 -{L*.45} -1.800 -{L*.85} 0 -{L}C1.800 -{L*.85} 2.600 -{L*.45} 0 0Z" fill="{col}" transform="rotate({a})"/>'
    return (f'<g transform="translate({x} {y}) scale({s})">'+pet(-68,6.500,c)+pet(68,6.500,c)+pet(-36,8,c2)+pet(36,8,c2)+pet(0,9,c)
            +f'<path d="M-3 -.300Q0 1.600 3 -.300" stroke="{ink}" stroke-width=".700" fill="none"/></g>')
def pad(x,y,s,c): return f'<g transform="translate({x} {y}) scale({s})"><path d="M0 0L6.500 -1.600A7 2.800 0 1 1 5.600 -2.600Z" fill="{c}"/></g>'
def twig(k,ink,w=96):
    return (f'<g filter="url(#fo-{k}-ink)" fill="none" stroke="{ink}" stroke-linecap="round"><path d="M1 14C14 12 24 8.500 38 9.500S62 7 {w-14} 5" stroke-width="2.200"/><path d="M24 10C30 6 34 5 40 3" stroke-width="1.400"/>'
            f'<path d="M56 8.500C62 11 66 12.500 72 13" stroke-width="1.300"/><path d="M{w-14} 5L{w-4} 3.500" stroke-width="1"/></g>')
def flora(kind,k,ink,c,c2,c3,c4):
    if kind=='blossom': return branch(k,ink,c,c2)
    if kind=='maple': return twig(k,ink)+maple(14,8.500,1.200,c3,ink,-20)+maple(41,7,1,c4,ink,25)+maple(65,8.500,1.100,c3,ink,160)+maple(86,6.500,.800,c4,ink,-50)+maple(28,12.500,.600,c4,ink,100)
    if kind=='both': return twig(k,ink)+blossom(16,9.500,1.050,c,c2,ink,10)+maple(41,7,1.050,c3,ink,25)+blossom(64,10,.950,c2,c,ink,-15)+maple(85,6.500,.850,c4,ink,-50)+bud(32,4.500,c,ink)+bud(74,12.500,c2,ink)
    if kind=='lotus':  # water flowers: no branch, a line of water with lotus and pads
        water=f'<g filter="url(#fo-{k}-ink)" fill="none" stroke="{ink}" stroke-linecap="round" opacity=".7"><path d="M2 14.500C16 13 28 15.500 44 14.500S76 13 94 14.500" stroke-width="1.200"/></g>'
        return water+pad(26,14.500,1,c3)+pad(56,14.800,.800,c4)+pad(80,14.500,.650,c3)+lotus(14,14,1.050,c,c2,ink)+lotus(46,14.200,.800,c2,c,ink)+lotus(72,14.200,.620,c,c2,ink)
LOGO='M32 34C27 22 31 8 41 5C51 2 56 12 52 21C48 29 40 33 32 34Z'  # src/app/logo-shape.ts, PETAL, turned 0, 120 and 240 about 32 34
def petals(c,s): return f'<g transform="scale({s}) translate(-32 -33)">'+''.join(f'<path d="{LOGO}" fill="{c}" transform="rotate({t} 32 34)"/>' for t in (0,120,240))+'</g>'
def makerseal(k,red): return f'<g filter="url(#fo-{k}-ink)"><rect x="0" y="0" width="17" height="17" rx="2.500" fill="{red}"/></g><g transform="translate(8.700 8.600)">{petals("#fff7ee",.210)}</g>'
def brush(k,ink,wood,band):
    # a calligraphy brush lying down, its wet tip to the right: 46 by 10
    return (f'<rect x="1" y="3.600" width="27" height="2.800" rx="1.400" fill="{wood}"/><rect x="26" y="3" width="5" height="4" rx="1" fill="{band}"/>'
            f'<path d="M1 5L-1.500 5" stroke="{band}" stroke-width="1" stroke-linecap="round"/><g filter="url(#fo-{k}-ink)"><path d="M31 3C36 2.200 41 3.400 45.500 5.600C41 6.800 36 7.600 31 7Z" fill="{ink}"/></g>')
def key(k,ink,c):
    # a key whose bow is the three petals: 34 by 14
    return f'<g filter="url(#fo-{k}-ink)"><path d="M13 7H31M27 7V11M23 7V10" stroke="{ink}" stroke-width="1.800" fill="none" stroke-linecap="round"/><circle cx="7" cy="7" r="6.500" fill="{ink}"/></g><g transform="translate(7.100 7.200)">{petals(c,.170)}</g>'
def joined(c,c2,o=1):
    # two pieces of a puzzle, locked together: 31 by 16
    return f'<g opacity="{o}"><path d="M13 5H16.500C16.500 5 15.500 3.600 15.800 2.600C16.100 1.500 17.100 1 18 1S19.900 1.500 20.200 2.600C20.500 3.600 19.500 5 19.500 5H23V15H13Z" fill="{c2}"/>{piece(c)}</g>'
def imanta(k,ink,eye):
    return (f'<g filter="url(#fo-{k}-bleed)" opacity=".45"><path d="{MANTA}" fill="{ink}"/></g><g filter="url(#fo-{k}-ink)"><path d="{TAIL}" fill="none" stroke="{ink}" stroke-width="1.300" stroke-linecap="round"/>'
            f'<path d="{MANTA}" fill="url(#fo-{k}-wing)"/></g><circle cx="36" cy="10" r="1" fill="{eye}" opacity=".8"/><circle cx="27" cy="9" r=".700" fill="{eye}" opacity=".7"/><circle cx="45" cy="9" r=".700" fill="{eye}" opacity=".7"/><circle cx="17" cy="10" r=".600" fill="{eye}" opacity=".6"/><circle cx="55" cy="10" r=".600" fill="{eye}" opacity=".6"/>')
def seal(k,red): return f'<g filter="url(#fo-{k}-ink)"><rect x="0" y="0" width="20" height="18" rx="2.500" fill="{red}"/></g><g transform="translate(.500 1)">{piece("#fff7ee")}</g>'
def inkframe(k,name,ink,wash,pk,pk2,red,eye,seed,strokes=False,kind='blossom',mark='seal',c3='#d9573f',c4='#f0a04a',to=None):
    if strokes:
        css=(f'.f-fo-{k} .rg{{inset:-2px;border:1.500px solid {ink};border-radius:13px;opacity:.7}}'
             f'\n.f-fo-{k} .gl{{inset:-5px;border:7px solid {ink};border-radius:16px;filter:url(#fo-{k}-ring);clip-path:polygon(0 0,62% 0,56% 50%,0 50%,0 100%,38% 100%,44% 50%,100% 50%,100% 100%,38% 100%,0 100%)}}'
             f'\n.f-fo-{k} .g2{{inset:-8px;border:11px solid {wash};border-radius:19px;opacity:.4;filter:url(#fo-{k}-wash)}}')
    else:
        css=(f'.f-fo-{k} .rg{{inset:-4px;border:5px solid {ink};border-radius:16px;filter:url(#fo-{k}-ring)}}'
             f'\n.f-fo-{k} .gl{{inset:-8px;border:10px solid {wash};border-radius:20px;opacity:.38;filter:url(#fo-{k}-wash)}}\n.f-fo-{k} .g2{{inset:1px;border:1px solid {ink};border-radius:11px;opacity:.35}}')
    dec=('<span class="dec g2"></span><span class="dec gl"></span>'+RG if strokes else '<span class="dec gl"></span>'+RG+'<span class="dec g2"></span>')
    dec+=(svg('top:-20px;right:10px',76,20,at(2,0,1,imanta(k,ink,eye)))
          +svg('top:-18px;left:8px',96,16,flora(kind,k,ink,pk,pk2,c3,c4))
          +(svg('bottom:-18px;right:8px',96,16,f'<g transform="translate(96 0) scale(-1 1)">{flora(kind,k,ink,pk,pk2,c3,c4)}</g>') if kind=='lotus' else svg('bottom:-18px;right:8px',96,16,f'<g transform="translate(96 16) rotate(180)">{flora(kind,k,ink,pk,pk2,c3,c4)}</g>'))
          +(svg('bottom:-19px;left:10px',22,18,at(1,0,1,seal(k,red)))+svg('bottom:-18px;left:38px',44,17,at(0,0,.8,piece(ink,.55),-12)+at(22,3,.62,piece(wash,.8),14)) if mark=='seal' else
            svg('bottom:-16px;left:12px',48,11,brush(k,ink,'#b9895a',red))+svg('bottom:-19px;left:64px',18,18,makerseal(k,red))+svg('bottom:-18px;left:90px',32,16,at(0,0,.95,joined(ink,wash,.8))) if mark=='brush' else
            svg('bottom:-18px;left:12px',34,14,key(k,ink,'#fff7ee'))+svg('bottom:-18px;left:54px',32,16,at(0,0,.95,joined(wash,ink,.85))))
          +svg('top:-17px;right:92px',40,16,at(4,1,.72,piece(wash,.85),8)+f'<g filter="url(#fo-{k}-bleed)">{dot(30,6,2.200,wash,.6)}{dot(36,11,1.300,ink,.4)}</g>'))
    addi(k,name,css,dec,inkdefs(k,seed)+wingfade(k,ink),to)
inkframe('sumi','E  Sumi (ink wash, grey ink)','#5d6378','#9aa0b4','#f2a7b8','#f7c9d2','#d2463c','#f4f1ea',3)
inkframe('dusk','F  Dusk (ink wash, indigo)','#5b5fc7','#8fb6e8','#c9b8ff','#ece4ff','#e0607a','#f1efff',11)
inkframe('stroke','G  Brushstroke (two sweeps of ink)','#4f6f8f','#8fc4c0','#f6b48f','#fbd9c2','#d2463c','#f4f1ea',19,True)
IFRAMES=[fit(x) for x in IW]
# Round two (2026-12-25: "the bottom left piece kind of looks odd [...] a motif to say im the creator [...] japanese maple leaves instead of flowers (or both) or diff flowers").
inkframe('maple','H  Sumi, maple leaves, brush and maker\'s seal','#5d6378','#9aa0b4','#f2a7b8','#f7c9d2','#d2463c','#f4f1ea',5,kind='maple',mark='brush',to=IW2)
inkframe('both','I  Dusk, blossoms and maple, a key','#5b5fc7','#8fb6e8','#c9b8ff','#ece4ff','#e0607a','#f1efff',13,kind='both',mark='key',c3='#e0607a',c4='#f29a6b',to=IW2)
inkframe('lotus','J  Brushstroke, lotus on water, brush and seal','#4f6f8f','#8fc4c0','#f6a8bd','#fbd3de','#d2463c','#f4f1ea',21,True,kind='lotus',mark='brush',c3='#7fb89a',c4='#a9d1b4',to=IW2)
I2FRAMES=[fit(x) for x in IW2]

# Round three (2026-12-25: "go brushstroke style, with the plor logo being on the corner bottom left and a bit bigger. experiement with a few
# other motifs to complete the look kind of like a nice water temple/shrine the paintbrush is cool it can be kinda diagonal along the vertical edge").
IW3=[]
def torii(k,red,ink):
    # a shrine gate standing in water: 22 by 18
    return (f'<g filter="url(#fo-{k}-ink)"><path d="M0 3.200C7 4.800 15 4.800 22 3.200L21.200 .800C14.500 2.600 7.500 2.600 .800 .800Z" fill="{ink}"/><path d="M1.500 4.200C8 5.400 14 5.400 20.500 4.200V5.600C14 6.700 8 6.700 1.500 5.600Z" fill="{red}"/>'
            f'<rect x="3" y="8" width="16" height="1.700" fill="{red}"/><rect x="10.200" y="5.800" width="1.600" height="2.400" fill="{red}"/>'
            f'<path d="M5.200 5.600H7.200L6.800 17H4.600Z" fill="{red}"/><path d="M14.800 5.600H16.800L17.400 17H15.200Z" fill="{red}"/></g>')
def ripples(k,c,w=40): return f'<g fill="none" stroke="{c}" stroke-linecap="round" stroke-width="1"><path d="M1 2.500C{w*.25} 1 {w*.45} 4 {w*.7} 2.500S{w-4} 2 {w-1} 3" opacity=".9"/><path d="M{w*.2} 5.500C{w*.4} 4.500 {w*.55} 6.500 {w*.8} 5.500" opacity=".6"/></g>'
def lantern(k,ink,glowc):
    # a stone lantern: 16 by 18
    return (f'<g filter="url(#fo-{k}-ink)" fill="{ink}"><circle cx="8" cy="1.600" r="1.300"/><path d="M0 6.500C3 6 6 4.500 8 2.500C10 4.500 13 6 16 6.500L15 7.600H1Z"/><rect x="4.200" y="7.600" width="7.600" height="4.600"/>'
            f'<path d="M3 12.200H13L12 13.600H4Z"/><rect x="6.600" y="13.600" width="2.800" height="2.800"/><path d="M3.500 18L4.500 16.200H11.500L12.500 18Z"/></g><rect x="6" y="8.500" width="4" height="2.900" rx=".600" fill="{glowc}"/>')
def koi(x,y,s,c,c2,rot=0,flip=False):
    return (f'<g transform="translate({x} {y}) rotate({rot}) scale({-s if flip else s} {s})"><path d="M0 4C3 .500 9 .500 12.500 3L16 .800C15.600 2.800 15.600 5.200 16 7.200L12.500 5C9 7.500 3 7.500 0 4Z" fill="{c}"/>'
            f'<path d="M3 2.600C5 1.800 7 2 8 3.200C6.500 4.400 4.500 4.400 3 2.600Z" fill="{c2}"/><path d="M9.500 4.200C10.500 3.600 11.500 3.800 12.200 4.600C11.200 5.400 10.200 5.200 9.500 4.200Z" fill="{c2}"/><circle cx="1.800" cy="3.600" r=".500" fill="#2b2b3a"/></g>')
def shime(k,rope,paper,ink,w=110):
    # a sacred rope with folded paper streamers, hung under the row: w by 17
    sh=lambda x: f'<path d="M{x} 3.500h3v4h2v4h2v4.500h-3.200v-4h-2v-4h-1.800z" fill="{paper}" stroke="{ink}" stroke-width=".500" stroke-linejoin="round"/>'
    return (f'<g filter="url(#fo-{k}-ink)"><path d="M1 2C{w*.3} 5.500 {w*.7} 5.500 {w-1} 2" fill="none" stroke="{rope}" stroke-width="3" stroke-linecap="round"/>'
            f'<path d="M1 2C{w*.3} 5.500 {w*.7} 5.500 {w-1} 2" fill="none" stroke="{ink}" stroke-width="3" stroke-dasharray=".700 3.300" opacity=".45"/></g>'+sh(w*.2)+sh(w*.5-3.500)+sh(w*.8-7))
def bigseal(k,red): return f'<g filter="url(#fo-{k}-ink)"><rect x="1" y="1" width="24" height="24" rx="3.500" fill="{red}"/><rect x="3.200" y="3.200" width="19.600" height="19.600" rx="2" fill="none" stroke="#fff7ee" stroke-width=".700" opacity=".7"/></g><g transform="translate(13.300 13.200)">{petals("#fff7ee",.300)}</g>'
def vbrush(k,ink,wood,band,right=False):
    # the brush leaning along a vertical edge, wet tip down and outward: 18 by 60
    b=f'<g transform="translate(12 1) rotate(96) scale(1.220)">{brush(k,ink,wood,band)}</g>'
    return f'<g transform="translate(18 0) scale(-1 1)">{b}</g>' if right else b
def heron(k,ink,wash,beak):
    # a heron standing in the shallows, facing left: 16 by 19
    return (f'<g filter="url(#fo-{k}-ink)"><path d="M9 12.800L8.500 18.500M11.500 12.800L12 15.500L11 18.500" fill="none" stroke="{ink}" stroke-width=".700" stroke-linecap="round"/>'
            f'<path d="M6 9C8 7.500 12 8 14.500 10.500C15.500 11.500 16 12.500 15.800 13L11 12.800C9 12.800 7 12 6 10.500Z" fill="{ink}"/><path d="M7 10C5.500 8 8 6 6.500 4C6 3 5.500 2.600 5 2.400" fill="none" stroke="{ink}" stroke-width="1.600" stroke-linecap="round"/>'
            f'<circle cx="4.800" cy="2.300" r="1.300" fill="{ink}"/><path d="M5.500 2L8.200 3.200" fill="none" stroke="{ink}" stroke-width=".600" stroke-linecap="round"/></g>'
            f'<path d="M8.500 9.800C10.500 9.300 13 10.200 14.800 12.200C12.500 12 10 11.500 8.500 9.800Z" fill="{wash}"/><path d="M3.800 1.900L0 2.800L3.800 3Z" fill="{beak}"/>')
def iris(x,y,s,c,c2,gr):
    return (f'<g transform="translate({x} {y}) scale({s})"><path d="M-1 0C-2.500 -4 -2.500 -7 -3 -9C-1.500 -7 -.500 -4 0 0ZM.300 0C.300 -4 1.500 -7 3 -8.500C2.500 -6 2 -3 1.300 0Z" fill="{gr}"/><path d="M0 0V-9" stroke="{gr}" stroke-width=".700"/>'
            f'<path d="M0 -9C-1.300 -10.500 -1.300 -12.500 0 -13.500C1.300 -12.500 1.300 -10.500 0 -9Z" fill="{c}"/><path d="M0 -9.500C-2 -9.800 -3.300 -8.800 -3.600 -7.400C-2 -7.200 -.700 -7.900 0 -9.500ZM0 -9.500C2 -9.800 3.300 -8.800 3.600 -7.400C2 -7.200 .700 -7.900 0 -9.500Z" fill="{c2}"/></g>')
def school(k,ink,eye):
    # three slimmer mantas gliding together: 78 by 20
    m=lambda x,y,sx,sy,r: f'<g transform="translate({x} {y}) rotate({r}) scale({sx} {sy})">{imanta(k,ink,eye)}</g>'
    return m(36,4,.580,.780,-3)+m(9,10,.400,.520,4)+m(3,3,.300,.400,-5)
def petalsdrift(c,c2): return ''.join(f'<path d="{PETAL}" fill="{(c,c2)[i%2]}" transform="translate({x} {y}) rotate({r}) scale({sc})"/>' for i,(x,y,r,sc) in enumerate(((5,8,30,1.300),(17,12,140,1),(28,8,80,1.150),(39,12,200,.9))))
# Round six (2026-12-26: "my frame is a bit empty in detail can we embellish it a little"): on a wide row everything stood at the two ends.
# The shrine's grounds fill the middle: a line of drawings that shows as many as fit whole, so a phone keeps the ends alone, over a band of waves.
WAVES='\n.f-fo-KEY .wv{left:24px;right:8px;bottom:-15px;height:9px;opacity:.45;background:'+uri(20,9,''.join(f'<path d="M{x-10} 9A10 9 0 0 1 {x+10} 9M{x-6} 9A6 5.500 0 0 1 {x+6} 9M{x-2.500} 9A2.500 2.300 0 0 1 {x+2.500} 9" fill="none" stroke="#9fb4ea" stroke-width="1"/>' for x in (0,10,20)))+' 0 0/20px 9px round no-repeat}'
def scene(edge,l,r,items):
    # items (width, drawing) side by side, 20px tall; one that doesn't fit wraps to a second line, which is cut
    return (f'<span class="dec" style="{edge}:-20px;left:{l};right:{r};height:20px;display:flex;flex-wrap:wrap;align-content:flex-start;justify-content:space-evenly;overflow:hidden"><i style="width:0;height:20px"></i>'
            +''.join(f'<svg width="{w}" height="20" viewBox="0 0 {w} 20" style="flex:none">{b}</svg>' for w,b in items)+'</span>')
def pagoda(k,ink,red,x):
    roof=lambda y,w: f'<path d="M{-w} {y+3}C{-w*.6} {y+2.600} -2.500 {y+1.200} -2 {y}H2C2.500 {y+1.200} {w*.6} {y+2.600} {w} {y+3}L{w-1.200} {y+4}H{1.200-w}Z" fill="{ink}"/>'
    wall=lambda y,w,h: f'<rect x="{-w}" y="{y}" width="{2*w}" height="{h}" fill="{red}"/>'
    win=lambda x,y,h=1.500: f'<rect x="{x-.8}" y="{y}" width="1.600" height="{h}" fill="#ffe9a0"/>'
    return (f'<g transform="translate({x} 0)"><path d="M0 .500V4" stroke="#f0c04a" stroke-width="1.100" stroke-linecap="round"/>'+wall(6,3.500,3)+wall(11,4.800,3)+wall(16,6.200,4)
            +win(0,7.200)+win(-2.200,12.200)+win(2.200,12.200)+win(-3.800,17)+win(3.800,17)+f'<rect x="-1.300" y="16.800" width="2.600" height="3.200" fill="{ink}"/>'+roof(2.600,6.500)+roof(7.600,8.500)+roof(12.600,10.500)+'</g>')
def pine(x,s,gr,ink,flip=False):
    fol=lambda x,y,w: f'<path d="M{x-w} {y}C{x-w} {y-2.600} {x-w*.5} {y-3.400} {x-w*.3} {y-2.600}C{x-w*.1} {y-4.400} {x+w*.4} {y-4} {x+w*.4} {y-2.600}C{x+w*.8} {y-3.200} {x+w} {y-1.500} {x+w} {y}Z" fill="{gr}"/>'
    return f'<g transform="translate({x} 20) scale({-s if flip else s} {s})"><path d="M0 0C1 -4 -2.500 -6 -1 -10C-.500 -12 1 -13 1 -15M-1.500 -8L-6 -10.500M0 -11L5 -12.500" fill="none" stroke="{ink}" stroke-width="1.500" stroke-linecap="round"/>{fol(-6,-9.500,4.600)}{fol(5.500,-11,4.600)}{fol(.500,-14.500,4.600)}</g>'
def crane(x,y,s,ink,wash,red,rot=0):
    # a crane on the wing, flying right: 30 by 16
    return (f'<g transform="translate({x} {y}) rotate({rot}) scale({s})"><path d="M7 10.500L0 12.500" stroke="{ink}" stroke-width=".800" stroke-linecap="round"/><path d="M14 9C13 4 9 .500 3 0C5 3.500 7 8 11 11Z" fill="{wash}"/><path d="M3 0C5 .200 7 .800 8.500 1.700L7.500 5.800C6 3.500 4.500 1.800 3 0Z" fill="{ink}"/>'
            f'<path d="M6 10.500C10 7.500 16 7.500 20 9C23 8.500 25 7 28 6L28.300 7C25.500 8.500 23.500 11 20 11.500C15 13 9 12.500 6 10.500Z" fill="{wash}"/><path d="M16 9C18 5 22 2.500 26 2.500C23.500 5 22 8 18.500 11Z" fill="{ink}"/>'
            f'<path d="M20 9.600C23 9 25 7.500 27.500 6.500" stroke="{ink}" stroke-width="1" fill="none"/><circle cx="28" cy="6.200" r="1.200" fill="{red}"/><path d="M29 6L32 5.600L29.200 7Z" fill="#f0c04a"/></g>')
def bridge(k,red,ink,wash):
    posts=((9,10.500),(20,6.500),(32,5),(44,6.500),(55,10.500))
    return (f'<path d="M3 19C18 17.500 46 20 61 18.500M12 16.800C24 15.800 40 17.400 52 16.600" fill="none" stroke="{wash}" stroke-width="1" stroke-linecap="round"/><g filter="url(#fo-{k}-ink)"><path d="M2 17.500C16 6.500 48 6.500 62 17.500" fill="none" stroke="{red}" stroke-width="2.800"/>'
            f'<path d="M4 12.500C18 1 46 1 60 12.500" fill="none" stroke="{red}" stroke-width="1.300"/>'+''.join(f'<path d="M{x} {y-3.300}V{y+3}" stroke="{red}" stroke-width="1.500"/>' for x,y in posts)+'</g>'+''.join(f'<circle cx="{x}" cy="{y-3.800}" r="1.100" fill="#f0c04a"/>' for x,y in posts))
def mountain(k,ink,wash,pk):
    return (f'<path d="M4 20C18 16.500 27 7 34 2.500C37 1 42 1 45 2.500C52 7 61 16.500 76 20Z" fill="{ink}" opacity=".8"/><path d="M27.500 8C30 5.500 32 3.800 34 2.500C37 1 42 1 45 2.500C47 3.800 49 5.500 51.500 8L48.500 7.500L46 10L43 7.500L39.500 10.500L36 7.500L33 10L31 7.500Z" fill="#f1efff"/>'
            f'<g stroke="{wash}" stroke-width="2.600" stroke-linecap="round"><path d="M2 16H24M10 12.500H20M54 17H78M62 13.500H70"/></g><path d="M16 18.700H34" stroke="{pk}" stroke-width="1.800" stroke-linecap="round"/>')
def paperlanterns(k,red,ink):
    # three round paper lanterns on a cord, hung under the row
    one=lambda x,y,s,c: f'<g transform="translate({x} {y}) scale({s})"><path d="M0 -3V0" stroke="{ink}" stroke-width="1"/><circle cx="0" cy="5.500" r="8" fill="#f6d27a" opacity=".28"/><ellipse cx="0" cy="5.500" rx="5.600" ry="4.900" fill="{c}"/><path d="M-5 3.500H5M-5.600 5.500H5.600M-5 7.500H5" stroke="#ffe9a0" stroke-width=".600" opacity=".8"/><rect x="-2.500" y="0" width="5" height="1.500" rx=".500" fill="{ink}"/><rect x="-2.500" y="9.600" width="5" height="1.500" rx=".500" fill="{ink}"/><path d="M0 11V14" stroke="#f0c04a" stroke-width="1.100" stroke-linecap="round"/></g>'
    return f'<path d="M1 1C20 7 66 7 85 1" fill="none" stroke="{ink}" stroke-width="1.100" stroke-linecap="round"/>'+one(17,5.500,.900,red)+one(43,6.500,.950,'#f0a04a')+one(69,5.500,.900,red)
def grounds(k,ink,wash,red,pk,pk2,gr,gr2):
    dk='#5f9a80'
    top=[(64,bridge(k,red,ink,wash)),(56,pine(10,.950,dk,ink)+pagoda(k,ink,red,29)+pine(47,.800,dk,ink,True)),(62,crane(1,3,.900,ink,wash,red,-6)+crane(35,0,.620,ink,wash,red,4)+crane(40,11,.480,ink,wash,red,-4)),(80,mountain(k,ink,wash,pk)),(44,pine(12,.800,dk,ink)+iris(27,20,1,'#8f7ad6','#b9a7f0',dk)+iris(36,20,.800,'#b9a7f0','#8f7ad6',gr))]
    left=[(86,paperlanterns(k,red,ink)),(54,koi(4,4,1,'#f08a4a','#fff7ee',10)+koi(28,9,.950,'#e2483d','#fff7ee',-8)),(58,pad(12,17,1.100,gr)+lotus(24,16.500,1,pk,pk2,ink)+pad(40,17.500,.900,gr2)+lotus(50,17,.700,pk2,pk,ink))]
    right=[(34,pad(6,16.500,.900,gr)+lotus(20,16,.850,pk2,pk,ink)),(86,paperlanterns(k,red,ink)),(46,koi(20,3,1,'#e2483d','#fff7ee',-6,True)+koi(24,10,.800,'#f08a4a','#fff7ee',8)),(50,iris(8,19,1,'#8f7ad6','#b9a7f0',dk)+at(16,2,.900,heron(k,ink,wash,'#f0c04a'))+iris(40,19,.900,'#b9a7f0','#8f7ad6',gr))]
    return scene('top','172px','142px',top)+scene('bottom','82px','calc(50% + 74px)',left)+scene('bottom','calc(50% - 36px)','146px',right)
def shrine(k,name,ink,wash,red,pk,pk2,gr,gr2,eye,seed,v,to=None,no=None):
    css=(f'.f-fo-{k} .rg{{inset:-2px;border:1.500px solid {ink};border-radius:13px;opacity:.7}}'
         f'\n.f-fo-{k} .gl{{inset:-5px;border:7px solid {ink};border-radius:16px;filter:url(#fo-{k}-ring);clip-path:polygon(0 0,62% 0,56% 50%,0 50%,0 100%,38% 100%,44% 50%,100% 50%,100% 100%,38% 100%,0 100%)}}'
         f'\n.f-fo-{k} .g2{{inset:-8px;border:11px solid {wash};border-radius:19px;opacity:.4;filter:url(#fo-{k}-wash)}}')
    lot=lambda: flora('lotus',k,ink,pk,pk2,gr,gr2)
    dec='<span class="dec g2"></span><span class="dec gl"></span>'+RG
    if v==6: css+=WAVES.replace('KEY',k); dec=dec.replace(RG,RG+'<span class="dec wv"></span>')+grounds(k,ink,wash,red,pk,pk2,gr,gr2)
    dec+=svg('top:-20px;right:8px',80,20,school(k,ink,eye)) if v in (3,6) else svg('top:-20px;right:10px',76,20,at(2,0,1,imanta(k,ink,eye)))
    dec+=svg('top:-17px;right:92px',40,16,at(4,1,.72,piece(wash,.85),8)+f'<g filter="url(#fo-{k}-bleed)">{dot(30,6,2.200,wash,.6)}{dot(36,11,1.300,ink,.4)}</g>')
    if v==0:   # gate top left in the water with lotus; lantern and lotus bottom right; brush on the left edge
        dec+=svg('top:-20px;left:14px',70,20,at(0,14,1,ripples(k,wash,70))+at(4,0,1,torii(k,red,ink))+lotus(40,17,.800,pk,pk2,ink)+pad(50,17.500,.900,gr)+lotus(62,17.500,.600,pk2,pk,ink))
        dec+=svg('bottom:-19px;right:10px',110,18,at(14,0,1,f'<g transform="translate(96 0) scale(-1 1)">{lot()}</g>')+at(0,0,1,lantern(k,ink,'#f6d27a')))
        dec+=svg('bottom:-18px;left:calc(50% - 60px)',32,16,at(0,0,.9,joined(ink,wash,.8)))
        dec+=svg('top:calc(50% - 30px);left:-8px',18,60,vbrush(k,ink,'#b9895a',red))
    elif v==1: # koi top left; rope and streamers under the row; gate bottom right; brush on the right edge
        dec+=svg('top:-19px;left:14px',80,18,at(0,11,1,ripples(k,wash,80))+koi(6,2,1,'#f08a4a','#fff7ee',8)+koi(52,9,.850,'#fff7ee','#e2483d',-10,True)+pad(60,15,.800,gr)+lotus(74,15.500,.650,pk,pk2,ink))
        dec+=svg('bottom:-17px;left:calc(50% - 55px)',110,17,shime(k,'#c9a36a','#fff7ee',ink))
        dec+=svg('bottom:-18px;right:14px',60,20,at(0,14,1,ripples(k,wash,60))+at(34,0,1,torii(k,red,ink))+lotus(16,17,.750,pk,pk2,ink)+pad(26,17.500,.800,gr))
        dec+=svg('top:-16px;left:104px',32,16,at(0,0,.85,joined(wash,ink,.8)))
        dec+=svg('top:calc(50% - 30px);right:-8px',18,60,vbrush(k,ink,'#b9895a',red,True))
    elif v in (3,6): # the moonlit shrine, with a heron, a blossom and maple branch, irises, drifting petals and a school of mantas
        dec+=svg('top:-20px;left:14px',46,20,f'<g filter="url(#fo-{k}-bleed)">{dot(36,7,6.500,"#f6e7b0",.55)}</g>'+dot(36,7,4.200,'#fbf3d0')+at(0,14,1,ripples(k,wash,46))+at(4,0,1,torii(k,red,ink)))
        dec+=svg('top:-18px;left:62px',96,16,flora('both',k,ink,pk,pk2,red,'#f0a04a'))
        dec+=svg('bottom:-19px;right:8px',132,19,f'<g filter="url(#fo-{k}-bleed)">{dot(8,10,7,"#f6d27a",.5)}</g>'+lantern(k,ink,'#ffe9a0')+iris(22,18,1.050,'#8f7ad6','#b9a7f0',gr)+iris(30,18,.800,'#b9a7f0','#8f7ad6',gr2)
                 +at(34,13,1,ripples(k,wash,96))+at(39,3.500,.820,heron(k,ink,wash,'#f0c04a'))+koi(62,5,.850,'#f08a4a','#fff7ee',6)+pad(88,17,.850,gr)+lotus(100,16.500,.800,pk,pk2,ink)+lotus(116,17,.600,pk2,pk,ink)+pad(124,17.500,.600,gr2))
        dec+=svg('bottom:-18px;left:calc(50% - 70px)',32,16,at(0,0,.9,joined(ink,wash,.8)))
        dec+=svg('bottom:-17px;left:34px',44,15,petalsdrift(pk,pk2))
        dec+=svg('top:calc(50% - 30px);left:-8px',18,60,vbrush(k,ink,'#b9895a',red))
    else:      # gate under a moon top left, mist; glowing lantern and koi bottom right; brush on the left edge
        dec+=svg('top:-20px;left:14px',84,20,f'<g filter="url(#fo-{k}-bleed)">{dot(40,7,6.500,"#f6e7b0",.55)}</g>'+dot(40,7,4.200,'#fbf3d0')+at(0,14,1,ripples(k,wash,84))+at(4,0,1,torii(k,red,ink))+maple(60,8,.900,red,ink,30)+maple(74,12,.650,'#f0a04a',ink,-40))
        dec+=svg('bottom:-19px;right:10px',96,18,f'<g filter="url(#fo-{k}-bleed)">{dot(8,10,7,"#f6d27a",.5)}</g>'+lantern(k,ink,'#ffe9a0')+at(22,11,1,ripples(k,wash,70))+koi(30,3,.900,'#f08a4a','#fff7ee',6)+lotus(70,16,.750,pk,pk2,ink)+pad(82,16.500,.850,gr))
        dec+=svg('bottom:-18px;left:calc(50% - 60px)',32,16,at(0,0,.9,joined(ink,wash,.8)))
        dec+=svg('top:calc(50% - 30px);left:-8px',18,60,vbrush(k,ink,'#b9895a',red))
    dec+=svg('bottom:-15px;left:-5px',26,26,bigseal(k,red))
    (IW3 if to is None else to).append(dict(id='fo-'+k,no=no or 'F'+'KLM'[len(IW3)],name=name,tier='Legendary',css=css,dec=dec,defs=inkdefs(k,seed)+wingfade(k,ink)))
shrine('gate','K  Shrine gate and lantern','#4f6f8f','#8fc4c0','#d2463c','#f6a8bd','#fbd3de','#7fb89a','#a9d1b4','#f4f1ea',23,0)
shrine('koi','L  Koi, sacred rope, gate','#4f6f8f','#8fc4c0','#d2463c','#f6a8bd','#fbd3de','#7fb89a','#a9d1b4','#f4f1ea',27,1)
shrine('moon','M  Moonlit shrine (indigo)','#565fb0','#9fb4ea','#d2463c','#f6a8bd','#fbd3de','#7fb89a','#a9d1b4','#f1efff',31,2)
I3FRAMES=[fit(x) for x in IW3]
# Round four (2026-12-25: "lets do moonlit shrine, and then add a bird/heron somewhere and then do more florals. the manta ray is a bit wide as well
# maybe have a few like a school and make it less fat").
IW4=[]
shrine('founder','Founder: moonlit shrine','#565fb0','#9fb4ea','#d2463c','#f6a8bd','#fbd3de','#7fb89a','#a9d1b4','#f1efff',31,3,to=IW4,no='FN')
I4FRAMES=[fit(x) for x in IW4]
IW6=[]
shrine('shrine','Founder: the shrine and its grounds','#565fb0','#9fb4ea','#d2463c','#f6a8bd','#fbd3de','#7fb89a','#a9d1b4','#f1efff',31,6,to=IW6,no='F6')
I6FRAMES=[fit(x) for x in IW6]

FRAMES=[fit(x) for x in FO]
if __name__=='__main__':
    build('F8',1,FRAMES,'Founder frame: four ways','One frame, drawn four ways. Light on top, dark below.')
    build('F9',1,IFRAMES,'Founder frame: ink wash','Manta, blossom branches and puzzle pieces in ink wash, three takes on the border.')
    build('F10',1,I2FRAMES,'Founder frame: ink wash, round two','Maple leaves, both, and lotus. Bottom left: a brush with a maker\'s seal of the Plor petals, or a key.')
    build('F11',1,I3FRAMES,'Founder frame: water shrine','Brushstroke border, the Plor seal on the bottom left corner, a brush along one side, and shrine motifs.')
    build('F12',1,I4FRAMES,'Founder frame: moonlit shrine','With a heron, more florals and a school of slimmer mantas.')
    build('F13',1,I6FRAMES,'Founder frame: the shrine and its grounds','A wide row\'s middle filled, over a band of waves.')
