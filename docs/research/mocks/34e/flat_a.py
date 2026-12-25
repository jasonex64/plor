from kit import *
import math, styles_1
from styles_1 import g, fl, fflower, ink, ll, LR
S1={x['id']:x for x in styles_1.FRAMES}
def ring(i,c,w=5,extra=''): return f'.f-{i} .rg{{inset:-{w-1}px;border:{w}px solid {c};border-radius:{11+w}px;{extra}}}'
RG='<span class="dec rg"></span>'
MASK='-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)'
def star(x,y,r,c,k=.42,n=4,rot=0):
    pts=[]
    for j in range(n*2):
        a=math.pi*j/n-math.pi/2+rot; rr=r if j%2==0 else r*k
        pts.append(f'{f(x+math.cos(a)*rr)} {f(y+math.sin(a)*rr)}')
    return f'<path d="M{"L".join(pts)}Z" fill="{c}"/>'
F=[]
F.append(dict(S1['sb-vines'],no='1',name='Vines',tier='Rare'))
F.append(dict(S1['sb-frost'],no='2',name='Frost',tier='Epic'))
# 3 Gilded
GO,GD,GL='#e9b423','#b98512','#fbe08a'
def lau(flip=False):
    b=f'<path d="M24 50C8 40 6 16 20 3" fill="none" stroke="{GD}" stroke-width="3" stroke-linecap="round"/>'
    for k,(x,y,a) in enumerate(((19,44,-150),(12,35,-165),(9,25,175),(10,15,155),(15,6,130))):
        b+=fl(x,y,a,13,GO if k%2==0 else GL)
    for k,(x,y,a) in enumerate(((23,42,-60),(17,32,-50),(15,22,-40),(17,12,-30))):
        b+=fl(x,y,a,11,GL if k%2==0 else GO)
    return f'<g transform="translate(30 0) scale(-1 1)">{b}</g>' if flip else b
F.append(dict(id='fa-gilded',no='3',name='Gilded',tier='Legendary',
 css=ring('fa-gilded',GO)+f'\n.f-fa-gilded .rg2{{inset:-9px;border:2px solid {GD};border-radius:20px}}',
 dec='<span class="dec rg2"></span>'+RG+svg('left:-27px;top:2px',30,52,lau())+svg('right:-27px;top:2px',30,52,lau(True))
  +svg('top:-17px;left:calc(50% - 13px)',26,22,f'<path d="M13 1L25 11L13 21L1 11Z" fill="{GD}"/><path d="M13 5L20 11L13 17L6 11Z" fill="{GL}"/>')))
# 4 Neon
PK,CY='#ff4fd8','#4fe3ff'
F.append(dict(id='fa-neon',no='4',name='Neon',tier='Epic',
 css='.f-fa-neon{--surface:#150f26;--text:#fff}\n'+ring('fa-neon',PK,4)+f'\n.f-fa-neon .rg2{{inset:2px;border:2px solid {CY};border-radius:9px}}',
 dec=RG+'<span class="dec rg2"></span>'+svg('top:-16px;right:-14px',30,30,star(15,15,13,CY)+star(15,15,6,'#fff'))+svg('bottom:-13px;left:-11px',24,24,star(12,12,10,PK)+star(12,12,4.5,'#fff'))
  +svg('top:-12px;left:34px',40,8,f'<rect x="0" y="2" width="22" height="4" rx="2" fill="{CY}"/><rect x="27" y="2" width="9" height="4" rx="2" fill="{PK}"/>')
  +svg('bottom:-12px;right:40px',40,8,f'<rect x="0" y="2" width="9" height="4" rx="2" fill="{CY}"/><rect x="14" y="2" width="22" height="4" rx="2" fill="{PK}"/>')))
# 5 Ticket
TM='radial-gradient(circle 9px at 0 50%,#0000 96%,#000),radial-gradient(circle 9px at 100% 50%,#0000 96%,#000)'
bars=''.join(f'<rect x="{x}" y="0" width="{w}" height="30" fill="#2a2206"/>' for x,w in ((0,2),(4,1),(7,3),(12,1),(15,2),(19,1)))
F.append(dict(id='fa-ticket',no='5',name='Ticket',tier='Uncommon',
 css=(f'.f-fa-ticket{{--surface:#f6c445;--text:#2a2206;border-radius:8px;-webkit-mask:{TM};-webkit-mask-composite:source-in;mask:{TM};mask-composite:intersect;padding:10px 46px 10px 22px}}\n'
  '.f-fa-ticket .pts{align-self:stretch;display:flex;align-items:center;padding-left:12px;margin:-10px 0;border-left:3px dotted #2a2206}\n'
  '.f-fa-ticket .tb{inset:0;border-top:5px solid #e2483d;border-bottom:5px solid #e2483d}'),
 dec='<span class="dec tb"></span>'+svg('right:16px;top:13px',20,30,bars)+svg('left:calc(50% - 8px);top:8px',16,16,star(8,8,7,'#e2483d',.45,5))))
# 6 Taped note
F.append(dict(id='fa-tape',no='6',name='Taped note',tier='Uncommon',
 css='.f-fa-tape{--surface:#fdf0b3;--text:#2a2206;border-radius:3px}\n.f-fa-tape .ml{left:0;top:0;bottom:0;width:6px;background:#f08f8f;border-radius:3px 0 0 3px}',
 dec='<span class="dec ml"></span>'+svg('top:-9px;left:26px;transform:rotate(-7deg)',52,18,'<rect width="52" height="18" fill="#7cc4f5"/><path d="M0 0L5 4.5L0 9L5 13.5L0 18Z" fill="#bfe3fb"/><path d="M52 0L47 4.5L52 9L47 13.5L52 18Z" fill="#bfe3fb"/>')
  +svg('top:-9px;right:30px;transform:rotate(5deg)',46,18,'<rect width="46" height="18" fill="#f08fb5"/><path d="M0 0L5 4.5L0 9L5 13.5L0 18Z" fill="#f8c3d8"/><path d="M46 0L41 4.5L46 9L41 13.5L46 18Z" fill="#f8c3d8"/>')
  +svg('bottom:0;right:0',18,18,'<path d="M18 0L0 18L3 3Z" fill="#e3c95f"/>')))
# 7 Molten
M1,M2,M3='#e2483d','#f59a23','#fbd34d'
def flame(s=1): return g(0,0,0,f'<path d="M12 34C2 34 -2 24 4 16C6 20 8 20 8 16C8 8 12 4 16 0C15 8 24 12 24 22C24 30 19 34 12 34Z" fill="{M1}"/><path d="M12 34C6 34 4 28 7 22C9 25 11 24 11 21C12 16 15 14 16 11C17 17 21 20 21 26C21 31 17 34 12 34Z" fill="{M2}"/><path d="M13 34C9 34 8 30 10 27C11 29 13 28 13 26C14 24 15 23 16 21C16 25 18 27 18 30C18 32 16 34 13 34Z" fill="{M3}"/>')
F.append(dict(id='fa-molten',no='7',name='Molten',tier='Legendary',css=ring('fa-molten',M1),
 dec=RG+svg('top:-33px;right:16px',26,34,flame())+svg('top:-25px;right:40px;transform:scale(.7);transform-origin:bottom',26,34,flame())+svg('top:-23px;left:22px;transform:scale(.62) scaleX(-1);transform-origin:bottom',26,34,flame())
  +svg('bottom:-15px;left:40px',70,12,f'<circle cx="6" cy="6" r="4" fill="{M2}"/><circle cx="22" cy="4" r="2.5" fill="{M3}"/><circle cx="40" cy="7" r="3.2" fill="{M1}"/><circle cx="58" cy="4" r="2" fill="{M2}"/>')
  +svg('bottom:-14px;right:28px',40,12,f'<circle cx="6" cy="5" r="3" fill="{M3}"/><circle cx="24" cy="6" r="4" fill="{M2}"/>')))
# 8 Circuit
T1,T2,T3='#12a594','#0b6b62','#7fe3d4'
def trace(d,nodes): return f'<path d="{d}" fill="none" stroke="{T1}" stroke-width="3" stroke-linejoin="round"/>'+''.join(f'<circle cx="{x}" cy="{y}" r="4" fill="{c}"/>' for x,y,c in nodes)
F.append(dict(id='fa-circuit',no='8',name='Circuit',tier='Rare',css=ring('fa-circuit',T1,4),
 dec=RG+svg('left:-30px;top:6px',30,44,trace('M30 8H16L10 14H5M30 22H5M30 36H18L12 30H5',[(5,14,T3),(5,22,T2),(5,30,T3)]))
  +svg('right:-30px;top:6px;transform:scaleX(-1)',30,44,trace('M30 8H16L10 14H5M30 22H5M30 36H18L12 30H5',[(5,14,T2),(5,22,T3),(5,30,T2)]))
  +svg('top:-19px;left:36px',34,18,f'<rect x="6" y="2" width="22" height="14" rx="2" fill="{T2}"/><rect x="11" y="6" width="12" height="6" fill="{T3}"/>'+''.join(f'<rect x="{x}" y="14" width="3" height="4" fill="{T1}"/>' for x in (9,15.5,22)))
  +svg('bottom:-14px;right:44px',50,12,trace('M0 2H14L20 8H50',[(48,8,T3)]))))
# 9 Bamboo
B1,B2,B3='#8bc34a','#558b2f','#c5e1a5'
NODE=f'repeating-linear-gradient(90deg,transparent 0 38px,{B2} 38px 42px,{B3} 42px 44px)'
F.append(dict(id='fa-bamboo',no='9',name='Bamboo',tier='Uncommon',
 css=ring('fa-bamboo',B1,6)+f'\n.f-fa-bamboo .nd{{left:14px;right:14px;height:6px;background:{NODE}}}',
 dec=RG+'<span class="dec nd" style="top:-5px"></span><span class="dec nd" style="bottom:-5px"></span>'
  +svg('top:-24px;left:-18px',60,40,fl(22,26,-150,20,B2)+fl(22,26,-110,22,B1)+fl(22,26,-70,20,B2)+fl(22,26,-30,24,B1)+fl(22,26,10,18,B3))
  +svg('bottom:-24px;right:-18px;transform:rotate(180deg)',60,40,fl(22,26,-150,20,B1)+fl(22,26,-110,22,B2)+fl(22,26,-70,20,B1)+fl(22,26,-30,24,B2)+fl(22,26,10,18,B3))))
# 10 Rope
R1,R2,R3='#d9a865','#a8783c','#f0cf9a'
def loop(cx,cy,rx,ry,a): return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" transform="rotate({a} {cx} {cy})" fill="none" stroke="{R1}" stroke-width="5"/>'
bow=(loop(13,13,10,6.5,-18)+loop(43,13,10,6.5,18)
 +f'<path d="M24 16L17 34" stroke="{R1}" stroke-width="5" stroke-linecap="round"/><path d="M32 16L39 34" stroke="{R1}" stroke-width="5" stroke-linecap="round"/>'
 +f'<path d="M14.5 31L20 36" stroke="{R2}" stroke-width="3" stroke-linecap="round"/><path d="M41.5 31L36 36" stroke="{R2}" stroke-width="3" stroke-linecap="round"/>'
 +f'<rect x="21.5" y="8" width="13" height="12" rx="4" fill="{R2}"/><rect x="24" y="8" width="3" height="12" fill="{R1}"/><rect x="29.5" y="8" width="3" height="12" fill="{R1}"/>')
F.append(dict(id='fa-rope',no='10',name='Rope and knots',tier='Uncommon',
 css=f'.f-fa-rope .rg{{inset:-5px;padding:6px;border-radius:17px;background:repeating-linear-gradient(55deg,{R1} 0 9px,{R2} 9px 11px);{MASK}}}',
 dec=RG+svg('top:-19px;left:calc(50% - 28px)',56,38,bow)))
# 11 Stained glass
SG=['#d94a4a','#eeb238','#3f8fd0','#3fae74','#8b5bd6']; LD='#2b2b3a'
def pane(pts,c): return f'<path d="M{"L".join(pts)}Z" fill="{c}" stroke="{LD}" stroke-width="2" stroke-linejoin="round"/>'
def cornerg(cs): return (pane(['2 2','30 2','2 30'],cs[0])+pane(['30 2','44 2','2 44','2 30'],cs[1])+pane(['44 2','56 2','2 56','2 44'],cs[2]))
gem=pane(['14 2','26 12','14 22','2 12'],SG[1])+pane(['14 7','20 12','14 17','8 12'],SG[0])
F.append(dict(id='fa-glass',no='11',name='Stained glass',tier='Epic',
 css=f'.f-fa-glass{{border-radius:6px}}\n.f-fa-glass .rg{{inset:-4px;border:4px solid {LD};border-radius:9px}}\n.f-fa-glass .cv{{inset:0;border-radius:6px;background:var(--surface)}}',
 dec=svg('top:-14px;left:-14px',58,58,cornerg([SG[0],SG[1],SG[2]]))+svg('top:-14px;right:-14px;transform:scaleX(-1)',58,58,cornerg([SG[4],SG[3],SG[1]]))
  +svg('bottom:-14px;left:-14px;transform:scaleY(-1)',58,58,cornerg([SG[3],SG[2],SG[4]]))+svg('bottom:-14px;right:-14px;transform:scale(-1)',58,58,cornerg([SG[1],SG[0],SG[3]]))
  +'<span class="dec cv"></span>'+RG+svg('top:-14px;left:calc(50% - 14px)',28,24,gem)+svg('bottom:-14px;left:calc(50% - 14px)',28,24,gem)))
# 12 Castle wall
C1,C2,C3='#aab2bb','#7b8590','#d3d9df'
def tower(flag):
    b=f'<rect x="3" y="14" width="22" height="64" fill="{C1}"/><rect x="0" y="6" width="28" height="10" fill="{C2}"/>'
    b+=''.join(f'<rect x="{x}" y="0" width="6" height="7" fill="{C2}"/>' for x in (0,11,22))
    b+=f'<rect x="11" y="24" width="6" height="11" rx="3" fill="{C2}"/><rect x="6" y="50" width="7" height="3" fill="{C3}"/><rect x="15" y="60" width="7" height="3" fill="{C3}"/><rect x="0" y="74" width="28" height="6" fill="{C2}"/>'
    if flag: b=f'<g transform="translate(0 18)">{b}</g><rect x="13" y="0" width="2.5" height="19" fill="{C2}"/><path d="M15.5 1L29 6L15.5 11Z" fill="#e2483d"/>'
    return b
F.append(dict(id='fa-castle',no='12',name='Castle wall',tier='Rare',
 css=(f'.f-fa-castle{{border-radius:2px;margin:0 16px}}\n.f-fa-castle .rg{{inset:-5px;border:5px solid {C1};border-radius:3px}}\n'
  f'.f-fa-castle .cr{{left:8px;right:8px;top:-12px;height:8px;background:repeating-linear-gradient(90deg,{C1} 0 12px,transparent 12px 20px)}}\n'
  f'.f-fa-castle .bk{{left:10px;right:10px;height:5px;background:repeating-linear-gradient(90deg,transparent 0 34px,{C2} 34px 36px)}}'),
 dec='<span class="dec cr"></span>'+RG+'<span class="dec bk" style="bottom:-5px"></span>'
  +svg('left:-27px;top:-30px',30,98,tower(True))+svg('right:-27px;top:-12px',28,80,tower(False))))
# 13 Pixel
P1,P2,P3='#5b6ee1','#f6c445','#e2483d'
def px(rows,c,s=4): return ''.join(f'<rect x="{x*s}" y="{y*s}" width="{s}" height="{s}" fill="{c}"/>' for y,r in enumerate(rows) for x,ch in enumerate(r) if ch=='#')
heart=px([' ## ## ','#######','#######',' ##### ','  ###  ','   #   '],P3)+px(['       ',' #     '],'#f8a5a0')
coin=px([' ### ','#####','#####','#####',' ### '],P2)+px(['     ','  #  ','  #  ','  #  '],'#c98f12')
F.append(dict(id='fa-pixel',no='13',name='Pixel',tier='Rare',
 css=f'.f-fa-pixel{{border-radius:0}}\n.f-fa-pixel .rg{{inset:-4px;border:4px solid {P1}}}\n.f-fa-pixel .cn{{width:8px;height:8px;background:{P2}}}',
 dec=RG+'<span class="dec cn" style="top:-8px;left:-8px"></span><span class="dec cn" style="top:-8px;right:-8px"></span><span class="dec cn" style="bottom:-8px;left:-8px"></span><span class="dec cn" style="bottom:-8px;right:-8px"></span>'
  +svg('top:-22px;right:22px',28,24,heart)+svg('top:-22px;right:56px',28,24,heart)+svg('bottom:-16px;left:26px',20,20,coin)))
# 14 Comic
K1,K2,K3='#ffd23f','#e2483d','#3f8fd0'
burst=star(26,22,22,K2,.62,10)+star(26,22,13,K1,.62,10,.3)
dots=''.join(f'<circle cx="{4+x*9}" cy="{4+y*9}" r="{f(3.4-x*.55-y*.3)}" fill="{K3}"/>' for y in range(3) for x in range(5-y))
F.append(dict(id='fa-comic',no='14',name='Comic',tier='Epic',
 css=f'.f-fa-comic{{border-radius:4px}}\n.f-fa-comic .rg{{inset:-4px;border:5px solid {K1};border-radius:7px;box-shadow:6px 6px 0 {K2}}}',
 dec=RG+svg('top:-26px;right:-22px',52,44,burst)+svg('bottom:-22px;left:-14px',48,28,dots)))
# 15 Film strip
FK="#3d3d44"
F.append(dict(id='fa-film',no='15',name='Film strip',tier='Rare',
 css=f'.f-fa-film{{border-radius:2px}}\n.f-fa-film .rg{{inset:-12px -5px;border:solid {FK};border-width:12px 5px;border-radius:5px}}\n.f-fa-film .hl{{left:4px;right:4px;height:5px;background:repeating-linear-gradient(90deg,#f6c445 0 7px,transparent 7px 15px);border-radius:1px}}',
 dec=RG+'<span class="dec hl" style="top:-8.5px"></span><span class="dec hl" style="bottom:-8.5px"></span>'))
# 1b Vines, line art with other flowers
def tulip(x,y,a): return g(x,y,a,'<path d="M-4 0C-5 -5 -4 -9 -4 -10L-1.6 -6L0 -11L1.6 -6L4 -10C4 -9 5 -5 4 0C2 2.5 -2 2.5 -4 0Z"/>')
def daisy(x,y,r=3.6): return ''.join(g(x,y,k*45,f'<path d="M0 -1.6C-1.7 -{r+1} 1.7 -{r+1} 0 -1.6"/>') for k in range(8))
OR,YE='#f28a2e','#f2b233'
lv=(ink('<path d="M19 58C10 44 12 26 30 21C52 15 76 26 104 17"/><path d="M33 20C32 14 30 12 28 10M70 20C71 15 73 13 75 12M92 18C92 13 93 11 95 9"/>'
 +ll(15,47,-155,16)+ll(19,32,-118,15)+ll(46,18,-40,15)+ll(58,19.5,35,12)+ll(83,20,-25,12)+tulip(27,9,-18)+tulip(96,8,14)+daisy(75,7))
 +f'<circle cx="75" cy="7" r="1.8" fill="{YE}"/><circle cx="27" cy="3.5" r="1.6" fill="{OR}"/><circle cx="96.5" cy="2.5" r="1.6" fill="{OR}"/>')
F.append(dict(id='fa-vines-line',no='1b',name='Vines, line art, tulips and daisies',tier='Rare',css=f'.f-fa-vines-line .lr{{{LR}}}',
 dec='<span class="dec lr"></span>'+svg('top:-26px;left:-22px',110,60,lv)+svg('bottom:-26px;right:-22px;transform:rotate(180deg)',110,60,lv)))
FRAMES=[fit(x) for x in F]
if __name__=='__main__': build('F1',1,FRAMES,'Batch 2: set 1 in flat','Frames 1 to 15 redrawn by hand in the flat style, plus 1b, a line art Vines with other flowers. Light on top, dark below.')
