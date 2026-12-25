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

FRAMES=[fit(x) for x in FO]
if __name__=='__main__': build('F8',1,FRAMES,'Founder frame: four ways','One frame, drawn four ways. Light on top, dark below.')
