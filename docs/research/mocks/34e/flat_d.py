from kit import *
import math
from styles_1 import g, fl, fflower, dia
from flat_a import ring, RG, star, MASK, px
from flat_b import st, ci, rot180
# Each frame's tier, in the set's order.
T=['Epic', 'Legendary', 'Uncommon', 'Uncommon', 'Rare', 'Uncommon', 'Rare', 'Epic', 'Rare', 'Epic', 'Rare', 'Uncommon', 'Legendary', 'Rare', 'Epic']; F=[]
def add(i,name,css,dec): F.append(dict(id='fd-'+i,no=str(46+len(F)),name=name,tier=T[len(F)],css=css,dec=dec))
def rc(x,y,w,h,c,r=0,extra=''): return f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" rx="{r}" fill="{c}"{extra}/>'
def donut(x,y,R,r,c): return f'<path fill-rule="evenodd" d="M{f(x-R)} {y}a{R} {R} 0 1 0 {2*R} 0a{R} {R} 0 1 0 {-2*R} 0ZM{f(x-r)} {y}a{r} {r} 0 1 0 {2*r} 0a{r} {r} 0 1 0 {-2*r} 0Z" fill="{c}"/>'
def dots(i,c,sz=3,gap=14,cls='dt',inset=-4.500):
    return f'.f-{i} .{cls}{{inset:{inset}px;border-radius:14px;border:{sz}px dotted {c}}}'
YL='#f6c445'
# 46 Chains (Epic)
S1,S2,S3='#9aa3b0','#5f6875','#c3cad3'
def uri(w,h,body): return "url('data:image/svg+xml,"+(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{body}</svg>').replace('#','%23').replace('"',"%22").replace('<','%3C').replace('>','%3E')+"')"
LINKH=f'<rect x="3.500" y="1.500" width="17" height="9" rx="4.500" fill="none" stroke="{S1}" stroke-width="3"/><rect x="18" y="4" width="8" height="4" fill="{S2}"/><rect x="0" y="4" width="6" height="4" rx="0" fill="{S2}"/>'
LINKV=f'<rect x="1.500" y="3.500" width="9" height="17" rx="4.500" fill="none" stroke="{S1}" stroke-width="3"/><rect x="4" y="18" width="4" height="8" fill="{S2}"/><rect x="4" y="0" width="4" height="6" fill="{S2}"/>'
plate=rc(0,0,20,20,S2,5)+rc(2,2,16,16,S1,4)+ci(10,10,3.500,S3)+ci(10,10,1.500,S2)
lock=rc(3,11,20,15,YL,3)+rc(3,21,20,5,'#e0a417',0)+f'<path d="M8 12V8A5 5 0 0 1 18 8V12" fill="none" stroke="{S3}" stroke-width="3.200"/>'+ci(13,17,2.400,'#7a5233')+rc(12,17,2,5,'#7a5233')
key=donut(7,7,6.500,3,YL)+rc(12,5.500,20,3,YL,1)+rc(25,8,3,5,YL)+rc(30,8,2.500,4,YL)
add('chain','Chains',f'.f-fd-chain{{border-radius:6px}}\n.f-fd-chain .ch{{background-repeat:round no-repeat;background-image:{uri(24,12,LINKH)};left:6px;right:6px;height:12px}}\n.f-fd-chain .cv{{background-repeat:repeat-y;background-image:{uri(12,24,LINKV)};top:6px;bottom:6px;width:12px}}',
 '<span class="dec ch" style="top:-12px"></span><span class="dec ch" style="bottom:-12px"></span><span class="dec cv" style="left:-12px"></span><span class="dec cv" style="right:-12px"></span>'
 +svg('top:-16px;left:-16px',20,20,plate)+svg('top:-16px;right:-16px',20,20,plate)+svg('bottom:-16px;left:-16px',20,20,plate)+svg('bottom:-16px;right:-16px',20,20,plate)
 +svg('bottom:-20px;right:30px',26,28,lock)+svg('top:-20px;left:30px;transform:rotate(-8deg)',34,14,key))
# 47 Brass works (Legendary)
B1,B2,B3,B4='#c9963a','#8f6a22','#e8c36a','#5b4418'
def gear(x,y,r,n=9): return star(x,y,r,B2,.78,n)+ci(x,y,r*.74,B1)+ci(x,y,r*.4,B4)+ci(x,y,r*.18,B3)
gauge=ci(12,12,10,B2)+ci(12,12,7.500,'#fbf1dc')+f'<path d="M12 12L16.500 7.500" stroke="#c8342f" stroke-width="1.800" stroke-linecap="round"/>'+ci(12,12,1.500,B4)+''.join(g(12,12,a,rc(-.6,-7.500,1.200,2.400,B4)) for a in (-90,-45,0,45,90))
pipe=(st('M4 40V16C4 8 10 4 18 4H26',B1,7)+rc(0,24,8,4,B2)+rc(14,0,4,8,B2)+donut(22,30,7,4.200,'#c8342f')+rc(21,24,2,12,'#c8342f')+rc(16,29,12,2,'#c8342f'))
steam=ci(6,12,5,'#dfe5ea')+ci(14,8,6,'#eef2f5')+ci(23,11,4.500,'#dfe5ea')
add('brass','Brass works',ring('fd-brass',B1,6)+'\n'+dots('fd-brass',B4,3,14,'dt',-3.500),RG+'<span class="dec dt"></span>'
 +svg('top:-20px;left:-14px',64,22,gear(13,13,12.500)+gear(34,10,9,8)+gear(51,14,6.500,7))+svg(rot180('bottom:-20px;right:-14px'),64,22,gear(13,13,12.500)+gear(34,10,9,8)+gear(51,14,6.500,7))
 +svg('top:-20px;right:26px',24,24,gauge)+svg('top:-19px;right:56px',30,18,steam)+svg('left:-30px;bottom:-4px;transform:scaleY(-1)',30,44,pipe)+svg('right:-30px;top:-4px;transform:scaleX(-1)',30,44,pipe)
 +svg('bottom:-18px;left:60px',60,14,ci(6,7,4,B1)+ci(6,7,1.600,B4)+ci(24,7,4,B1)+ci(24,7,1.600,B4)+rc(34,4,22,6,B2,3)))
# 48 Film reel (Uncommon)
FK,FL='#4a4a5c','#f2efe6'
HOLE=f'<rect x="3" y="0" width="6" height="4" rx="1" fill="{FL}"/>'
clap=rc(1,9,28,15,FK,2)+g(1,8,-12,rc(0,-6,28,6,FK,1)+''.join(f'<path d="M{3+k*7} -6H{7+k*7}L{4+k*7} 0H{k*7}Z" fill="{FL}"/>' for k in range(4)))+rc(4,13,22,1.500,FL)+rc(4,17,14,1.500,FL)
reel=ci(13,13,12.500,FK)+ci(13,13,10.500,'#8a8fa3')+''.join(ci(13+math.cos(a*1.2566)*6,13+math.sin(a*1.2566)*6,2.600,FL) for a in range(5))+ci(13,13,1.800,FK)
tick=rc(0,0,30,14,'#e2483d',2)+ci(0,7,2.500,FL)+ci(30,7,2.500,FL)+rc(8,3,1,8,'#ffffff90')+star(18,7,4,YL,.45,5)
add('film','Film reel',ring('fd-film',FK,9,'border-radius:8px')+f'\n.f-fd-film{{border-radius:2px}}\n.f-fd-film .hl{{left:2px;right:2px;height:4px;background:{uri(12,4,HOLE)} round no-repeat}}',
 RG+'<span class="dec hl" style="top:-6px"></span><span class="dec hl" style="bottom:-6px"></span>'
 +svg('top:-20px;left:-10px',30,26,clap)+svg('bottom:-20px;right:-12px',26,26,reel)+svg('top:-19px;right:14px;transform:rotate(6deg)',30,14,tick)
 +svg('bottom:-18px;left:16px',60,12,star(8,6,5,YL,.45,5)+star(26,6,3.500,YL,.45,5)+star(42,6,5,YL,.45,5)))
# 49 Candy cane (Uncommon)
R1,WH,GR='#e2483d','#ffffff','#3fae74'
def mint(x,y,r): return ci(x,y,r,WH)+''.join(f'<path d="M{x} {y}L{f(x+math.cos(math.radians(a))*r)} {f(y+math.sin(math.radians(a))*r)}A{r} {r} 0 0 1 {f(x+math.cos(math.radians(a+30))*r)} {f(y+math.sin(math.radians(a+30))*r)}Z" fill="{R1}"/>' for a in range(0,360,60))+ci(x,y,r*.22,WH)
cane=st('M4 16H40C50 16 50 4 42 4C37 4 36 9 39 10',R1,5)+f'<path d="M4 16H40C50 16 50 4 42 4C37 4 36 9 39 10" fill="none" stroke="{WH}" stroke-width="5" stroke-dasharray="4 6" stroke-dashoffset="2"/>'
wrap=lambda x,y,c: f'<path d="M{x-12} {y-5}L{x-6} {y}L{x-12} {y+5}Z" fill="{c}"/><path d="M{x+12} {y-5}L{x+6} {y}L{x+12} {y+5}Z" fill="{c}"/>'+ci(x,y,6.500,c)
add('candy','Candy cane',f'.f-fd-candy .rg{{inset:-5px;padding:6px;border-radius:17px;background:repeating-linear-gradient(45deg,{R1} 0 8px,#fbe9e7 8px 14px);{MASK}}}',
 RG+svg('top:-20px;left:-8px',52,20,cane)+svg(rot180('bottom:-20px;right:-8px'),52,20,cane)+svg('top:-19px;right:-8px',22,22,mint(11,11,10))+svg('bottom:-19px;left:-8px',22,22,mint(11,11,10))
 +svg('top:-16px;right:40px',60,14,wrap(14,7,GR)+wrap(44,7,R1))+svg('bottom:-16px;left:40px',60,14,wrap(14,7,R1)+wrap(44,7,GR)))
# 50 Donut (Rare)
D1,D2,D3='#d9a865','#f08fb5','#7a4b22'
SPR=['#3f8fd0','#f6c445','#49b369','#fff','#e2483d']
def dnt(x,y,R,frost): return donut(x,y,R,R*.34,D1)+donut(x,y,R*.82,R*.44,frost)+''.join(g(x+math.cos(a)*R*.62,y+math.sin(a)*R*.62,a*57+40,rc(-1.800,-.7,3.600,1.400,SPR[k%5],.7)) for k,a in enumerate((0.3,1.3,2.4,3.5,4.4,5.4)))
drip=f'<path d="M0 0H70V3C70 8 64 8 64 3C64 13 56 13 56 4C56 7 50 7 50 3C50 16 40 16 40 4C40 8 32 8 32 3C32 11 24 11 24 4C24 7 18 7 18 3C18 14 8 14 8 4C8 7 0 7 0 3Z" fill="{D2}"/>'
spr=''.join(g(x,y,a,rc(-3,-1.200,6,2.400,SPR[k%5],1.200)) for k,(x,y,a) in enumerate(((6,8,30),(20,4,-40),(34,9,70),(48,5,10),(62,8,-25),(76,4,50))))
add('donut','Donut',ring('fd-donut',D1,6)+f'\n.f-fd-donut .fr{{inset:-6px;border:3px solid {D2};border-radius:18px}}',RG+'<span class="dec fr"></span>'
 +svg('top:-20px;right:-16px',36,36,dnt(18,18,17,D2))+svg('bottom:-20px;left:-16px',36,36,dnt(18,18,17,D3))+svg('bottom:-18px;right:40px',70,16,drip)+svg('bottom:-16px;left:50px',70,14,drip)
 +svg('top:-16px;left:30px',84,13,spr))
# 51 Toy bricks (Uncommon)
BC=['#e2483d','#3f8fd0','#f6c445','#49b369']
def brick(x,y,w,c,h=9): return rc(x,y,w,h,c,1.500)+''.join(rc(x+3+k*10,y-4,6,5,c,1.500) for k in range(int(w//10)))
STUD=f'<rect x="4" y="0" width="12" height="8" rx="2" fill="{BC[0]}"/><rect x="4" y="0" width="12" height="2.500" rx="1.200" fill="#f0776d"/>'
add('bricks','Toy bricks',ring('fd-bricks',BC[0],7,'border-radius:5px')+f'\n.f-fd-bricks{{border-radius:2px;margin:0 10px}}\n.f-fd-bricks .sd{{left:-2px;right:-2px;top:-13px;height:8px;background:{uri(20,8,STUD)} round no-repeat}}\n.f-fd-bricks .hl{{left:-4px;right:-4px;top:-5.500px;height:2px;background:#f0776d;border-radius:1px}}',
 svg('bottom:-18px;left:-12px',70,13,brick(0,4,70,BC[1]))+svg('bottom:-18px;right:-12px',50,13,brick(0,4,50,BC[2]))+svg('bottom:-18px;right:42px',40,13,brick(0,4,40,BC[3]))
 +'<span class="dec sd"></span>'+RG+'<span class="dec hl"></span>'
 +svg('left:-24px;bottom:-7px',20,30,brick(0,21,20,BC[2])+brick(0,8,20,BC[3]))+svg('right:-24px;top:8px',20,30,brick(0,21,20,BC[1])+brick(0,8,20,BC[2])))
# 52 Paint studio (Rare)
PT=['#e2483d','#f6c445','#49b369','#3f8fd0','#8b5bd6']
pal=f'<path fill-rule="evenodd" d="M2 12C2 4 10 1 18 1C28 1 36 5 36 12C36 17 31 17 28 16C25 15 23 17 24 20C25 23 22 24 17 24C8 24 2 19 2 12ZM8 12a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0 -5 0Z" fill="#d9b382"/>'+ci(13,5.500,2.600,PT[0])+ci(20,4.500,2.600,PT[1])+ci(27,6,2.600,PT[2])+ci(31,10.500,2.600,PT[3])+ci(18,19,2.600,PT[4])
brush=lambda c: rc(0,3.500,36,4,'#a8744a',2)+rc(34,2.500,8,6,'#b9c4d0',1)+f'<path d="M42 2.500C48 2 52 4 56 5.500C52 7 48 9 42 8.500Z" fill="{c}"/>'
splat=lambda x,y,r,c: ci(x,y,r,c)+ci(x+r*1.100,y-r*.5,r*.42,c)+ci(x-r*.9,y+r*.7,r*.36,c)+ci(x+r*.5,y+r*1.100,r*.3,c)
tube=rc(4,3,20,9,'#eef2f5',2)+rc(0,5,5,5,'#b9c4d0',1)+rc(9,3,8,9,PT[3])+f'<path d="M24 3L29 1V14L24 12Z" fill="#b9c4d0"/>'
strokes=''.join(st(f'M2 {3+k*4}C14 {k*4} 26 {6+k*4} 40 {3+k*4}S62 {1+k*4} {70-k*8} {3+k*4}',PT[k],3) for k in range(3))
add('paint','Paint studio',ring('fd-paint','#d9b382',5)+f'\n.f-fd-paint .gl{{inset:-6.500px;border:1.500px solid #a8744a;border-radius:17.500px}}',
 RG+'<span class="dec gl"></span>'+svg('top:-20px;left:-10px',38,26,pal)+svg('bottom:-18px;right:-14px;transform:rotate(-8deg)',58,12,brush(PT[0]))+svg('bottom:-17px;right:46px;transform:rotate(6deg)',58,12,brush(PT[3]))
 +svg('top:-18px;right:-8px',22,18,splat(10,8,6,PT[2]))+svg('top:-17px;right:26px',44,14,splat(8,7,4,PT[1])+splat(28,6,5,PT[4]))+svg('bottom:-18px;left:10px',74,15,strokes)+svg('top:-18px;left:40px;transform:rotate(-6deg)',30,15,tube))
# 53 Sealed scroll (Epic)
C1,C2,C3,RDW='#e3cf9c','#b89a5e','#8a6d3b','#c8342f'
roll=rc(4,6,18,56,C1,9)+rc(13,6,5,56,C2)+rc(6,0,14,8,C3,3)+rc(6,60,14,8,C3,3)+rc(9,-3,8,4,C3,2)+rc(9,67,8,4,C3,2)
seal=(f'<path d="M12 18L6 34L13 30L16 36L20 22Z" fill="{RDW}"/><path d="M22 18L30 33L23 30L20 36L17 22Z" fill="#a3261f"/>'+star(17,14,13,RDW,.86,12)+ci(17,14,8.500,'#a3261f')+star(17,14,5,'#f08a80',.45,5))
quill=g(0,0,0,f'<path d="M6 14C20 2 44 0 66 6C50 8 30 12 6 14Z" fill="#fbf1dc"/><path d="M6 14C30 12 50 8 66 6C52 14 28 18 6 14Z" fill="#e3d2ad"/><path d="M0 16L66 6" stroke="{C3}" stroke-width="1.400" stroke-linecap="round"/>')
add('scroll','Sealed scroll',ring('fd-scroll',C2,4,'border-radius:5px')+'\n.f-fd-scroll{border-radius:2px;margin:0 20px}\n.f-fd-scroll .pp{inset:-6px -2px;border-top:3px solid #e3cf9c;border-bottom:3px solid #e3cf9c}',
 '<span class="dec pp"></span>'+RG+svg('left:-26px;top:-6px',26,68,roll)+svg('right:-26px;top:-6px;transform:scaleX(-1)',26,68,roll)+svg('bottom:-20px;right:14px',34,38,seal)+svg('top:-20px;left:10px',68,18,quill)
 +svg('bottom:-16px;left:40px',50,12,star(6,6,4,C2)+star(26,6,3,C3)+star(44,6,4,C2)))
# 54 Bookshelf (Rare)
W1,W2='#a8744a','#7a5233'
BK=['#e2483d','#3f8fd0','#49b369','#f6c445','#8b5bd6','#f08fb5']
def books(spec):
    out='';x=0
    for k,(w,h) in enumerate(spec):
        c=BK[k%6]; out+=rc(x,20-h,w,h,c,1)+rc(x+1,20-h+3,w-2,1.600,'#ffffff80')+rc(x+1,20-h+6,w-2,1.200,'#00000030'); x+=w+1
    return out,x
bkL,wL=books([(7,18),(6,15),(8,19),(5,13),(7,17),(6,16)]); bkR,wR=books([(6,14),(8,19),(6,16),(7,18)])
lean=g(wR+12,20,-24,rc(-7,-17,7,17,BK[4],1))
pot=f'<path d="M4 12H16L14 20H6Z" fill="#c8693a"/>'+fl(10,12,-120,10,'#49b369')+fl(10,12,-60,10,'#2b7a45')+fl(10,12,-90,12,'#3fae74')
add('books','Bookshelf',ring('fd-books',W1,6,'border-radius:5px')+'\n.f-fd-books{border-radius:2px}',svg('top:-20px;left:4px',wL,20,bkL)+svg('top:-20px;right:30px',wR+20,20,bkR+lean)+svg('top:-20px;right:6px',20,20,pot)+RG
 +svg('bottom:-18px;left:30px',12,18,f'<path d="M2 0H10V16L6 12L2 16Z" fill="#e2483d"/>')+svg('bottom:-9px;left:-4px',16,10,f'<path d="M0 0H14L4 10H0Z" fill="{W2}"/>')+svg('bottom:-9px;right:-4px;transform:scaleX(-1)',16,10,f'<path d="M0 0H14L4 10H0Z" fill="{W2}"/>'))
# 55 Card table (Epic)
G1,G2,CR,BL='#2f8a5b','#1f6b44','#d6453d','#2b2b3a'
heart=lambda x,y,s,c=CR: g(x,y,0,f'<path transform="scale({s})" d="M0 4C-6 -1 -4 -6 0 -3C4 -6 6 -1 0 4Z" fill="{c}"/>')
diam=lambda x,y,s,c=CR: g(x,y,0,f'<path transform="scale({s})" d="M0 -5L4 0L0 5L-4 0Z" fill="{c}"/>')
spade=lambda x,y,s,c=BL: g(x,y,0,f'<path transform="scale({s})" d="M0 -5C6 0 4 5 0 2.500C-4 5 -6 0 0 -5ZM-1.500 5L0 1L1.500 5Z" fill="{c}"/>')
club=lambda x,y,s,c=BL: g(x,y,0,f'<g transform="scale({s})"><circle cx="0" cy="-2.800" r="2.600" fill="{c}"/><circle cx="-2.800" cy="1" r="2.600" fill="{c}"/><circle cx="2.800" cy="1" r="2.600" fill="{c}"/><path d="M-1.500 5L0 0L1.500 5Z" fill="{c}"/></g>')
def card(x,y,a,sym): return g(x,y,a,rc(-6.500,-17,13,17,'#fff',2)+rc(-6.500,-17,13,17,'none',2,' stroke="#c9ced6" stroke-width=".8"')+sym)
fanc=card(14,22,-28,heart(0,-8.500,.9))+card(22,22,-6,spade(0,-8.500,.9,'#2b2b3a'))+card(30,22,16,diam(0,-8.500,.9))+card(38,24,38,club(0,-8.500,.8,'#2b2b3a'))
def chip(x,y,r,c): return ci(x,y,r,c)+''.join(g(x,y,a,rc(-1.500,-r,3,r*.3,'#fff')) for a in range(0,360,60))+ci(x,y,r*.62,'#fff')+ci(x,y,r*.46,c)
suits=spade(8,8,1.200,G2)+heart(28,8,1.200)+club(48,8,1.100,G2)+diam(68,8,1.200)
add('cards','Card table',ring('fd-cards',G1,6)+f'\n.f-fd-cards .gl{{inset:-2.500px;border:1.500px solid {YL};border-radius:13.500px}}',RG+'<span class="dec gl"></span>'
 +svg('top:-20px;left:-10px',50,22,fanc)+svg('bottom:-20px;right:-12px',44,24,chip(12,12,11,CR)+chip(30,13,10,'#3f8fd0'))+svg('bottom:-18px;left:40px',76,16,suits)+svg('top:-18px;right:40px',76,16,suits))
# 56 High roller (Rare)
K1='#2b2b3a'
def die(x,y,a,s,pips): return g(x,y,a,rc(-s/2,-s/2,s,s,'#fff',3)+rc(-s/2,-s/2,s,s,'none',3,' stroke="#c9ced6" stroke-width=".8"')+''.join(ci(px_*s*.27,py_*s*.27,s*.09,CR) for px_,py_ in pips))
P5=((-1,-1),(1,-1),(0,0),(-1,1),(1,1)); P6=((-1,-1),(1,-1),(-1,0),(1,0),(-1,1),(1,1)); P3=((-1,-1),(0,0),(1,1))
stackc=''.join(rc(2,40-k*7,26,6,c,3)+rc(8,40-k*7,4,6,'#fff')+rc(18,40-k*7,4,6,'#fff') for k,c in enumerate((CR,'#3f8fd0',K1,CR,'#49b369',K1)))
coin=lambda x,y,r=6: ci(x,y,r,'#c98f12')+ci(x,y,r*.76,YL)+rc(x-.9,y-r*.45,1.800,r*.9,'#c98f12')
add('roller','High roller',ring('fd-roller',K1,6)+f'\n.f-fd-roller{{margin:0 18px}}\n.f-fd-roller .gl{{inset:-2.500px;border:1.500px solid {YL};border-radius:13.500px}}',RG+'<span class="dec gl"></span>'
 +svg('top:-20px;right:6px',46,22,die(12,11,-12,17,P5)+die(33,12,14,15,P6))+svg('left:-32px;top:6px',30,48,stackc)+svg('right:-32px;top:6px',30,48,stackc)
 +svg('bottom:-16px;left:30px',70,14,coin(8,7)+coin(24,7,5)+coin(38,7)+star(56,7,5,YL))+svg('top:-17px;left:20px',50,14,star(8,7,6,YL)+star(28,6,3.600,'#fff4c2')+die(44,7,10,9,P3)))
# 57 Sheet music (Uncommon)
MK='var(--text)'
def note(x,y,flag=True): return g(x,y,0,f'<ellipse cx="0" cy="0" rx="3.400" ry="2.600" transform="rotate(-20)" fill="{MK}"/><rect x="2.600" y="-12" width="1.300" height="12" fill="{MK}"/>'+(f'<path d="M3.900 -12C7 -10 8 -7 6.500 -4C7 -7 5.500 -8.500 3.900 -9Z" fill="{MK}"/>' if flag else ''))
staff=''.join(rc(0,3+k*3.400,110,.9,'#8e8e99') for k in range(5))+note(14,13.200)+note(32,9.800,False)+note(50,16.600)+note(66,6.400,False)+note(84,13.200)+rc(98,3,1.200,14.500,MK)+rc(101,3,3,14.500,MK)
staff=g(0,5,0,f'<g transform="scale(.75)">{staff}</g>')
V1,V2,V3='#c0702c','#8a4a1c','#3a2616'
violin=(rc(40,8.200,40,3.600,V3,1)+f'<path d="M78 6.500C84 4 88 7 86 10C85 12 82 12 82 10C82 13 79 14 78 13.500Z" fill="{V2}"/>'+rc(70,5,2,3,V3)+rc(75,5,2,3,V3)+rc(70,12,2,3,V3)+rc(75,12,2,3,V3)
 +f'<path d="M4 10C4 3 10 1 16 2C20 2.700 21 5 24 5C27 5 28 3 32 3C39 3 43 6 43 10C43 14 39 17 32 17C28 17 27 15 24 15C21 15 20 17.300 16 18C10 19 4 17 4 10Z" fill="{V1}"/>'
 +rc(0,8.500,6,3,V3,1)+rc(26,6,1.600,8,V3)+rc(6,9.200,74,.5,'#f3e3c8')+rc(6,10.300,74,.5,'#f3e3c8')
 +f'<path d="M14 6C12 6.500 12 8 14 8.500M14 11.500C12 12 12 13.500 14 14" fill="none" stroke="{V3}" stroke-width=".9"/>')
keys=rc(0,0,84,18,'#2b2b3a',2)+''.join(rc(1.500+k*9.200,1.500,8,15,'#fff',1) for k in range(9))+''.join(rc(7.500+k*9.200,1.500,5,9,'#2b2b3a',.8) for k in (0,1,3,4,5,7))
add('music','Sheet music',ring('fd-music',MK,3),RG+svg('top:-20px;left:10px',110,20,staff)+svg('bottom:-20px;right:120px',34,18,note(8,14,False)+note(22,11,False)+f'<path d="M10.600 2L25.900 -1V2L10.600 5Z" fill="{MK}"/>')
 +svg('top:-20px;right:6px',90,20,violin)+svg('bottom:-20px;right:14px',84,18,keys)+svg('bottom:-20px;left:24px',30,16,note(8,13)+note(22,10))
 +svg('top:-18px;right:104px',30,16,note(8,13)+note(22,10)))
# 58 Marquee (Legendary)
Q1,Q2,Q3='#c8342f','#f6c445','#fff4c2'
bulbs=lambda n: ''.join(ci(6+k*12,6,4.200,Q2)+ci(6+k*12,6,2,Q3) for k in range(n))
bigstar=star(14,14,13,Q2,.45,5)+star(14,14,7,Q3,.45,5)
beam2=f'<path d="M0 30L34 0L40 12Z" fill="#f6c44566"/><path d="M0 30L38 18L36 30Z" fill="#f6c44540"/>'
add('marquee','Marquee',ring('fd-marquee',Q1,7)+f'\n.f-fd-marquee .gl{{inset:-9px;border:2px solid {Q2};border-radius:20px}}\n'+dots('fd-marquee',Q2,4,12,'dt',-5.500),RG+'<span class="dec gl"></span><span class="dec dt"></span>'
 +svg('top:-20px;left:-18px',28,28,bigstar)+svg('top:-20px;right:-18px',28,28,bigstar)+svg('bottom:-20px;left:-18px',28,28,bigstar)+svg('bottom:-20px;right:-18px',28,28,bigstar)
 +svg('left:-44px;top:14px',40,30,beam2)+svg('right:-44px;top:14px;transform:scaleX(-1)',40,30,beam2)
 +svg('top:-19px;left:30px',110,12,bulbs(9))+svg('bottom:-19px;right:30px',110,12,bulbs(9))+svg('top:-18px;right:34px',60,14,star(8,7,6,Q2)+star(30,7,4,Q3)+star(50,7,6,Q2))+svg('bottom:-18px;left:34px',60,14,star(8,7,6,Q2)+star(30,7,4,Q3)+star(50,7,6,Q2)))
# 59 Finish line (Rare)
CK='#2b2b3a'
def flag(flip=False):
    b=rc(2,0,2.400,22,'#7a5233')+''.join(rc(4.400+c*5,1+r*4,5,4,CK if (r+c)%2==0 else '#fff') for r in range(3) for c in range(4))
    return b
watch=ci(11,13,9,'#c9ced6')+ci(11,13,6.800,'#fff')+rc(9.500,1,3,3.500,CK,1)+f'<path d="M11 13V8.500M11 13L14.500 14.500" stroke="{CR}" stroke-width="1.600" stroke-linecap="round"/>'
conf=''.join(g(x,y,a,rc(-2.500,-1,5,2,c,1)) for x,y,a,c in ((6,6,30,CR),(20,9,-40,'#3f8fd0'),(34,5,70,YL),(48,9,10,'#49b369'),(62,6,-25,CR),(76,9,50,'#3f8fd0')))
add('finish','Finish line',f'.f-fd-finish{{border-radius:3px}}\n.f-fd-finish .rg{{inset:-6px;padding:6px;border-radius:5px;background:repeating-conic-gradient({CK} 0 25%,#fff 0 50%) 0 0/12px 12px;{MASK}}}\n.f-fd-finish .ol{{inset:-7px;border:1px solid {CK};border-radius:6px}}',
 RG+'<span class="dec ol"></span>'+svg('top:-20px;left:-20px;transform:rotate(-24deg)',26,22,flag())+svg('top:-20px;left:4px;transform:rotate(24deg) scaleX(-1)',26,22,flag())
 +svg('bottom:-20px;right:-10px',22,22,watch)+svg('top:-18px;right:30px',84,14,conf)+svg('bottom:-18px;left:30px',84,14,conf))
# 60 Knitted scarf (Epic)
N1,N2,N3='#c8342f','#fbf1dc','#2f7d5b'
knit=f'repeating-linear-gradient(90deg,{N1} 0 22px,{N2} 22px 30px,{N3} 30px 44px,{N2} 44px 52px)'
fringe=lambda n,c1=N1,c2=N3: ''.join(rc(1+k*5,0,3,14+ (3 if k%2 else 0),c1 if k%2==0 else c2,1.500) for k in range(n))
mitt=f'<path d="M5 20V9C5 4 9 1 13 1C17 1 20 4 20 9V20Z" fill="{N1}"/><path d="M5 12C2 11 0 13 1 16C2 18 4 18 5 17Z" fill="{N1}"/>'+rc(4,17,17,5,N2,2)+star(12.500,9,4,N2,.4,4)
yarn=ci(12,11,10,N3)+st('M4 8C9 12 15 12 20 7M3 13C9 16 16 16 21 12M8 3C10 9 10 14 8 20',N2,1.300)+st('M20 17C26 20 30 16 34 18',N3,1.600)
flake=lambda x,y,r,c='#bfe3fb': ''.join(g(x,y,a,rc(-.7,-r,1.400,2*r,c,.7)) for a in (0,60,120))
add('scarf','Knitted scarf',f'.f-fd-scarf .rg{{inset:-6px;padding:7px;border-radius:18px;background:{knit};{MASK}}}\n.f-fd-scarf .st{{inset:-3.500px;border:1.500px dashed #ffffffb0;border-radius:15px}}',
 RG+'<span class="dec st"></span>'+svg('bottom:-20px;left:14px',42,18,fringe(8))+svg('bottom:-20px;right:14px',42,18,fringe(8,N3,N1))
 +svg('top:-20px;right:-10px;transform:rotate(14deg)',22,24,mitt)+svg('top:-20px;left:-12px',36,22,yarn)
 +svg('top:-17px;left:60px',70,14,flake(8,7,5)+flake(30,7,3.600)+flake(52,7,5))+svg('top:-17px;right:50px',50,14,flake(8,7,3.600)+flake(30,7,5)))
FRAMES=[fit(x) for x in F]
if __name__=='__main__': build('F4',46,FRAMES,'Batch 5: set 4 in flat','Frames 46 to 60 redrawn by hand in the flat style, all within 20px above and below the row. Light on top, dark below.')
