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
IW=[]
def addi(i,name,css,dec,defs=''): IW.append(dict(id='fo-'+i,no='F'+'EFG'[len(IW)],name=name,tier='Legendary',css=css,dec=dec,defs=defs))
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
def imanta(k,ink,eye):
    return (f'<g filter="url(#fo-{k}-bleed)" opacity=".45"><path d="{MANTA}" fill="{ink}"/></g><g filter="url(#fo-{k}-ink)"><path d="{TAIL}" fill="none" stroke="{ink}" stroke-width="1.300" stroke-linecap="round"/>'
            f'<path d="{MANTA}" fill="url(#fo-{k}-wing)"/></g><circle cx="36" cy="10" r="1" fill="{eye}" opacity=".8"/><circle cx="27" cy="9" r=".700" fill="{eye}" opacity=".7"/><circle cx="45" cy="9" r=".700" fill="{eye}" opacity=".7"/><circle cx="17" cy="10" r=".600" fill="{eye}" opacity=".6"/><circle cx="55" cy="10" r=".600" fill="{eye}" opacity=".6"/>')
def seal(k,red): return f'<g filter="url(#fo-{k}-ink)"><rect x="0" y="0" width="20" height="18" rx="2.500" fill="{red}"/></g><g transform="translate(.500 1)">{piece("#fff7ee")}</g>'
def inkframe(k,name,ink,wash,pk,pk2,red,eye,seed,strokes=False):
    if strokes:
        css=(f'.f-fo-{k} .rg{{inset:-2px;border:1.500px solid {ink};border-radius:13px;opacity:.7}}'
             f'\n.f-fo-{k} .gl{{inset:-5px;border:7px solid {ink};border-radius:16px;filter:url(#fo-{k}-ring);clip-path:polygon(0 0,62% 0,56% 50%,0 50%,0 100%,38% 100%,44% 50%,100% 50%,100% 100%,38% 100%,0 100%)}}'
             f'\n.f-fo-{k} .g2{{inset:-8px;border:11px solid {wash};border-radius:19px;opacity:.4;filter:url(#fo-{k}-wash)}}')
    else:
        css=(f'.f-fo-{k} .rg{{inset:-4px;border:5px solid {ink};border-radius:16px;filter:url(#fo-{k}-ring)}}'
             f'\n.f-fo-{k} .gl{{inset:-8px;border:10px solid {wash};border-radius:20px;opacity:.38;filter:url(#fo-{k}-wash)}}\n.f-fo-{k} .g2{{inset:1px;border:1px solid {ink};border-radius:11px;opacity:.35}}')
    dec=('<span class="dec g2"></span><span class="dec gl"></span>'+RG if strokes else '<span class="dec gl"></span>'+RG+'<span class="dec g2"></span>')
    dec+=(svg('top:-20px;right:10px',76,20,at(2,0,1,imanta(k,ink,eye)))
          +svg('top:-18px;left:8px',96,16,branch(k,ink,pk,pk2))
          +svg('bottom:-18px;right:8px',96,16,f'<g transform="translate(96 16) rotate(180)">{branch(k,ink,pk,pk2)}</g>')
          +svg('bottom:-19px;left:10px',22,18,at(1,0,1,seal(k,red)))
          +svg('bottom:-18px;left:38px',44,17,at(0,0,.8,piece(ink,.55),-12)+at(22,3,.62,piece(wash,.8),14))
          +svg('top:-17px;right:92px',40,16,at(4,1,.72,piece(wash,.85),8)+f'<g filter="url(#fo-{k}-bleed)">{dot(30,6,2.200,wash,.6)}{dot(36,11,1.300,ink,.4)}</g>'))
    addi(k,name,css,dec,inkdefs(k,seed)+wingfade(k,ink))
inkframe('sumi','E  Sumi (ink wash, grey ink)','#5d6378','#9aa0b4','#f2a7b8','#f7c9d2','#d2463c','#f4f1ea',3)
inkframe('dusk','F  Dusk (ink wash, indigo)','#5b5fc7','#8fb6e8','#c9b8ff','#ece4ff','#e0607a','#f1efff',11)
inkframe('stroke','G  Brushstroke (two sweeps of ink)','#4f6f8f','#8fc4c0','#f6b48f','#fbd9c2','#d2463c','#f4f1ea',19,True)
IFRAMES=[fit(x) for x in IW]

FRAMES=[fit(x) for x in FO]
if __name__=='__main__':
    build('F8',1,FRAMES,'Founder frame: four ways','One frame, drawn four ways. Light on top, dark below.')
    build('F9',1,IFRAMES,'Founder frame: ink wash','Manta, blossom branches and puzzle pieces in ink wash, three takes on the border.')
