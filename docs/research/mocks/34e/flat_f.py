from kit import *
import math
from styles_1 import g, fl, fflower, ink, ll, lflower, LR
from styles_2 import ddefs, dcss, DRING, dshape, dsvg, pix_css
from styles_3 import pfilter, pcss, PRING, layers
from flat_a import ring, RG, star, MASK
from flat_b import st, ci, rot180
from flat_d import rc, donut, uri, YL
from flat_e import el, p, GD, GD2
F=[]
def add(i,name,tier,css,dec,defs=None):
    d=dict(id='ff-'+i,no=str(76+len(F)),name=name,tier=tier,css=css,dec=dec)
    if defs: d['defs']=defs
    F.append(d)
def pxm(rows,pal,s=2): return '<g shape-rendering="crispEdges">'+''.join(f'<rect x="{x*s}" y="{y*s}" width="{s}" height="{s}" fill="{pal[ch]}"/>' for y,r in enumerate(rows) for x,ch in enumerate(r) if ch in pal)+'</g>'
# 76 Loch Ness (flat)
N1,N2,N3,W1,W2='#3f9a6b','#2f7d5b','#8fd6a8','#3f8fd0','#bfe3fb'
neck=st('M30 70C30 46 15 40 15 22',N1,11)+''.join(ci(x,y,1.800,N3) for x,y in ((24,52),(19,42),(22,60)))+el(11,14,11,7,N1,-12)+rc(12,5,2.500,5,N2,1.200)+rc(17,6,2.500,5,N2,1.200)+ci(7,12,1.700,'#2b2b3a')+st('M2 17C4 19 7 19 9 18',N2,1.300)
humps=p('M0 16C4 4 18 0 30 0C42 0 56 4 60 16Z',N1)+p('M72 16C75 7 86 4 94 4C102 4 113 7 116 16Z',N1)+p('M128 16C130 11 136 8 141 8C146 8 152 11 154 16Z',N1)+''.join(ci(x,y,r,N3) for x,y,r in ((20,8,2),(32,6,1.500),(42,10,2),(88,10,1.800),(100,9,1.400),(140,12,1.400)))
ntail=st('M0 24C12 26 20 20 22 10',N1,8)+p('M17 12C18 4 24 0 32 2C28 4 27 8 28 13Z',N1)
wv=lambda c,w=70: st(f'M2 5C8 0 14 0 20 5S32 10 38 5S50 0 56 5S{w-6} 10 {w-2} 5',c,2.400)
fish=p('M2 6C6 1 14 1 18 6C14 11 6 11 2 6ZM18 6L24 2V10Z','#f08a24')+ci(6,5,1,'#2b2b3a')
add('ness','Loch Ness','Epic',ring('ff-ness',W1,5)+f'\n.f-ff-ness{{margin:0 34px}}\n.f-ff-ness .gl{{inset:-6.500px;border:1.500px solid {W2};border-radius:17.500px}}',
 svg('left:-36px;top:-14px',40,70,neck)+svg('top:-20px;left:26px',154,16,humps)+RG+'<span class="dec gl"></span>'+svg('right:-34px;top:16px',34,30,ntail)
 +svg('bottom:-18px;left:10px',70,10,wv(W1))+svg('bottom:-13px;left:30px',70,10,wv(W2))+svg('bottom:-18px;right:10px',70,10,wv(W1))+svg('bottom:-13px;right:34px',70,10,wv(W2))+svg('bottom:-20px;right:90px;transform:rotate(-20deg)',24,12,fish))
# 77 Bedtime (paper cut-out)
fid='ff-bed'; MN,CLD,IND='#f6dc8a','#e6ebfa','#4b5a9a'
pcl=lambda s=1: f'<g transform="scale({s})">'+ci(7,10,6,CLD)+ci(15,7,7,CLD)+ci(24,10,6,CLD)+rc(5,9,21,7,CLD,3.500)+'</g>'
zz=lambda x,y,s,c: g(x,y,0,st(f'M0 0H{6*s}L0 {7*s}H{6*s}',c,1.800))
sheep=ci(9,9,6,'#f3f0fa')+ci(16,8,6.500,'#f3f0fa')+ci(23,10,5.500,'#f3f0fa')+el(28,9,4,5,'#55556a')+rc(10,14,2.200,5,'#55556a',1)+rc(20,14,2.200,5,'#55556a',1)
add('bed','Bedtime','Rare',pcss(fid,IND,'#aab6e6',IND),
 PRING+svg('top:-18px;left:-8px',26,24,layers(fid,'',p('M15 1A10.500 10.500 0 1 0 24 18A8.500 8.500 0 1 1 15 1Z',MN)))
 +svg('top:-17px;left:26px',70,14,layers(fid,'',star(8,7,5.500,MN,.45,5)+star(30,6,3.500,MN,.45,5)+star(52,8,5,MN,.45,5)))
 +svg('top:-18px;right:-4px',64,20,layers(fid,'',p('M3 6C10 3 28 3 35 6C37 9 37 13 35 17C28 19 10 19 3 17C1 13 1 9 3 6Z','#f3f0fa'),zz(42,8,1,'#aab6e6')+zz(52,2,.8,'#aab6e6')))
 +svg('bottom:-18px;left:10px',36,20,layers(fid,'',sheep))+svg('bottom:-17px;left:54px',30,16,layers(fid,'',pcl(.8)))
 +svg('bottom:-18px;right:6px',34,18,layers(fid,'',pcl()))+svg('bottom:-15px;right:50px',40,12,layers(fid,'',star(8,6,4.500,MN,.45,5)+star(28,6,3,MN,.45,5))),pfilter(fid))
# 78 Wild West (flat)
WB,WB2,CG='#a8744a','#7a5233','#4f9a3f'
hat=el(21,17,20,4.500,WB2)+p('M10 16C9 7 13 3 16 3C18 3 19 6 21 6C23 6 24 3 26 3C29 3 33 7 32 16Z',WB)+rc(10,11.500,22,3.500,'#c8342f',1)
badge=star(12,12,11,GD2,.55,6)+star(12,12,9.500,YL,.55,6)+''.join(ci(12+math.sin(k*1.0472)*10.500,12-math.cos(k*1.0472)*10.500,1.800,YL) for k in range(6))+ci(12,12,4.500,GD2)+star(12,12,3.400,YL,.45,5)
cactus=st('M14 60V12',CG,10)+st('M14 34H5V22',CG,6)+st('M14 42H24V28',CG,6)+''.join(rc(13.500,14+k*9,1,4,'#2f6f2a') for k in range(5))+ci(14,6,3,'#f08fb5')
shoe=st('M4 2V10A7 7 0 0 0 18 10V2','#8a93a0',4.500)+''.join(ci(x,y,.9,'#2b2b3a') for x,y in ((4,5),(4,10),(18,5),(18,10),(11,16.500)))
lasso=f'<ellipse cx="14" cy="8" rx="12" ry="6" fill="none" stroke="#d9b382" stroke-width="2.400"/>'+st('M26 9C40 14 60 4 80 9','#d9b382',2.400)
add('west','Wild West','Rare',ring('ff-west',WB,7,'border-radius:8px')+f'\n.f-ff-west{{border-radius:3px;margin-right:26px}}\n.f-ff-west .gl{{inset:-3.500px;border:1.500px dashed {WB2};border-radius:5px}}',
 RG+'<span class="dec gl"></span>'+svg('top:-20px;left:-8px',42,22,hat)+svg('top:-20px;right:14px',24,24,badge)+svg('right:-30px;top:-4px',30,64,cactus)
 +svg('bottom:-20px;left:-6px',22,20,shoe)+svg('bottom:-18px;left:30px',84,16,lasso)+svg('bottom:-17px;right:20px',50,14,star(8,7,5,WB2,.45,5)+star(26,7,3.500,WB,.45,5)+star(42,7,5,WB2,.45,5)))
# 79 Fireworks (flat)
NV='#4a5aa8'
def burst(x,y,r,c,n=10,c2=None): return ''.join(g(x,y,k*360/n,rc(-.8,-r,1.600,r*.55,c,.8)+ci(0,-r,1.400,c2 or c)) for k in range(n))+''.join(g(x,y,k*360/n+180/n,rc(-.6,-r*.55,1.200,r*.3,c2 or c,.6)) for k in range(n))
sparkler=g(0,0,0,st('M2 18L26 8','#8a93a0',1.600)+star(30,6,7,YL,.3,8)+star(30,6,3.500,'#fff4c2',.4,8)+ci(38,2,1,YL)+ci(24,1,1,YL)+ci(37,12,1,YL))
rocket=g(4,10,-20,rc(0,-3,18,6,'#e2483d',2)+p('M18 -3L25 0L18 3Z',YL)+p('M0 -3L-4 -6V6L0 3Z','#3f8fd0')+rc(-14,-.8,8,1.600,YL,.8)+rc(-22,-.8,5,1.600,'#f08a24',.8))
add('fire','Fireworks','Legendary',ring('ff-fire',NV,6)+f'\n.f-ff-fire .gl{{inset:-2.500px;border:1.500px solid {YL};border-radius:13.500px}}\n.f-ff-fire .dt{{inset:-8.500px;border:2px dotted {YL};border-radius:19.500px}}',
 RG+'<span class="dec gl"></span><span class="dec dt"></span>'+svg('top:-20px;left:-12px',26,26,burst(13,13,11,'#e2483d',10,YL))+svg('top:-20px;right:-12px',26,26,burst(13,13,11,'#3f8fd0',10,'#bfe3fb'))
 +svg('top:-20px;left:24px',60,20,burst(10,10,8,YL,8)+burst(32,9,6,'#f08fb5',8)+burst(50,11,7,'#49b369',8))+svg('top:-20px;right:24px',60,20,burst(10,11,7,'#8b5bd6',8)+burst(30,9,6,YL,8)+burst(50,10,8,'#f08a24',8))
 +svg('bottom:-20px;right:-8px',42,20,sparkler)+svg('bottom:-20px;left:14px',34,20,rocket)+svg('bottom:-19px;left:50px',40,18,burst(9,9,7,'#3f8fd0',8)+burst(29,9,6,'#e2483d',8))+svg('bottom:-19px;right:50px',40,18,burst(9,9,6,'#49b369',8)+burst(29,9,7,YL,8)))
# 80 Pickleball (flat)
PG,PB='#2f8f6b','#3f8fd0'
def paddle(c,c2): return g(0,0,0,rc(0,5,12,5,'#55556a',2)+''.join(rc(2+k*3,5,1,5,'#8a93a0') for k in range(3))+rc(10,0,26,15,c2,6)+rc(11.500,1.500,23,12,c,5))
ball=ci(8,8,7.500,'#e9dd3a')+''.join(ci(8+dx,8+dy,1.100,'#a89c1c') for dx,dy in ((0,0),(-4,-2),(4,-2),(-4,3),(4,3),(0,-5),(0,5)))
NET='<rect x="0" y="0" width="8" height="2.500" fill="#f2efe6"/><path d="M0 2.500V12M4 2.500V12M0 6H8M0 10H8" stroke="#8a93a0" stroke-width="1" fill="none"/>'
add('pickle','Pickleball','Uncommon',ring('ff-pickle',PG,6)+f'\n.f-ff-pickle .gl{{inset:-3px;border:1.500px solid #f2efe6;border-radius:14px}}\n.f-ff-pickle .nt{{left:50%;width:96px;margin-left:-48px;bottom:-17px;height:12px;background:{uri(8,12,NET)} round no-repeat}}',
 RG+'<span class="dec gl"></span><span class="dec nt"></span>'+svg('top:-19px;left:-4px',38,16,paddle('#e2483d','#a32a22'))+svg('bottom:-19px;right:-4px;transform:scaleX(-1)',38,16,paddle(PB,'#2a4fa3'))
 +svg('top:-18px;left:40px',16,16,ball)+svg('bottom:-18px;right:42px',16,16,ball)+svg('top:-17px;right:10px',60,14,ball.replace('r="7.500"','r="5.500"').join(['<g transform="translate(0 1) scale(.8)">','</g>'])+st('M18 9C28 0 40 0 56 8','#8a93a0',1.400)+ci(58,9,1.500,'#e9dd3a')))
# 81 Cat (doodle)
fid='ff-cat'; CO='#f0a04a'
cat=(dshape(fid,'M12 19C10 11 16 7 24 7H40C50 7 54 11 54 19Z',(10,7,56,19),CO)+dshape(fid,'M2 13L3 3L8 8H13L18 3L19 13C19 19 2 19 2 13Z',(2,3,19,19),CO)
 +'<path d="M7 12v2M14 12v2M9.500 15.500l1 1l1 -1M54 17C61 17 63 10 58 7" /><path d="M28 9v6M36 8v7M44 9v6" stroke-width="1.300"/>')
paw=lambda x,y: f'<path d="M{x} {y+3}a3 2.600 0 1 0 6 0a3 2.600 0 1 0 -6 0ZM{x-1.500} {y-1.500}v.1M{x+3} {y-3.500}v.1M{x+7.500} {y-1.500}v.1" stroke-width="2"/>'
yarn=dshape(fid,'M3 11a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z',(3,3,19,19),'#e2617a')+'<path d="M6 8C10 11 14 11 17 7M5 13C9 16 14 15 18 12M19 15C24 18 27 14 31 16" stroke-width="1.400"/>'
dfish=dshape(fid,'M2 8C8 1 18 1 24 8C18 15 8 15 2 8Z',(2,1,24,15),'#6fbdf2')+'<path d="M24 8L31 3V13ZM7 7v.1"/>'
add('cat','Cat','Rare',dcss(fid,CO),DRING+dsvg('top:-17px;left:6px',64,22,cat)+dsvg('bottom:-18px;right:6px',34,22,yarn)+dsvg('top:-16px;right:20px',34,16,dfish)
 +dsvg('bottom:-15px;left:20px',70,12,paw(6,4)+paw(26,5)+paw(46,4)),ddefs(fid))
# 82 Wizardry (flat)
WZ,WZ2,WL='#6b4fc0','#4a3490','#bfa8f5'
what=p('M7 19L17 0C19 5 23 4 22 8L29 19Z',WZ)+el(18,19,17,3.500,WZ2)+p('M9.500 15H26.500L27.500 18H8.500Z',GD)+star(18,10,3.500,YL,.45,5)
wand=g(0,0,0,st('M2 16L22 6','#7a5233',2.600)+st('M18 8L22 6','#f2efe6',2.600)+star(28,4,5,YL)+star(36,10,3,WL)+star(20,1,2.500,WL))
potion=p('M7 3H13V8L18 17C19 20 17 21 15 21H5C3 21 1 20 2 17L7 8Z','#cfe6fb')+p('M4.500 13H15.500L18 17C19 20 17 21 15 21H5C3 21 1 20 2 17Z','#49b369')+rc(6,0,8,4,'#a8744a',1)+ci(8,16,1.200,'#bff0cf')+ci(12,18,1,'#bff0cf')
book=rc(0,3,26,17,WZ2,2)+rc(2,1,22,17,WZ,2)+rc(2,16,22,3,'#f2efe6')+star(13,9,4.500,YL,.45,5)+rc(4,1,2,15,GD)
orb=rc(4,17,14,4,GD2,1.500)+ci(11,10,9,WL)+st('M5 8C6 5 9 3 12 3','#ffffff',1.500)+star(13,12,3,'#fff')
add('wiz','Wizardry','Epic',ring('ff-wiz',WZ,6)+f'\n.f-ff-wiz .gl{{inset:-2.500px;border:1.500px solid {YL};border-radius:13.500px}}\n.f-ff-wiz .dt{{inset:-8.500px;border:2px dotted {WL};border-radius:19.500px}}',
 RG+'<span class="dec gl"></span><span class="dec dt"></span>'+svg('top:-20px;left:-6px',36,24,what)+svg('top:-20px;right:-6px',40,20,wand)+svg('bottom:-20px;left:-4px',20,24,potion)+svg('bottom:-20px;right:-6px',28,22,book)
 +svg('bottom:-20px;right:30px',22,22,orb)+svg('top:-18px;left:40px',60,14,star(8,7,6,YL)+p('M30 2A5.500 5.500 0 1 0 36 11A4.500 4.500 0 1 1 30 2Z',WL)+star(52,7,4,YL))+svg('bottom:-17px;left:26px',50,14,star(8,7,4,WL)+star(26,7,6,YL)+star(44,7,4,WL)))
# 83 Sewing (flat)
SP,TH='#e58fb0','#c8342f'
needle=g(0,0,0,st('M4 14L40 4','#b9c4d0',2.200)+p('M40 4L46 2.300L41 6Z','#b9c4d0')+el(7,13.200,2.400,1,'#f2efe6',-15)+st('M7 13C0 8 6 0 16 4S30 14 40 10S56 2 70 8',TH,1.400))
spool=rc(1,0,18,4,'#d9a875',1.500)+rc(1,18,18,4,'#d9a875',1.500)+rc(3,4,14,14,TH)+''.join(rc(3,6+k*3,14,.8,'#f08a80') for k in range(4))
button=lambda x,y,r,c: ci(x,y,r,c)+donut(x,y,r*.74,r*.6,'#ffffff55')+''.join(ci(x+dx*r*.25,y+dy*r*.25,r*.13,'#2b2b3a') for dx,dy in ((-1,-1),(1,-1),(-1,1),(1,1)))
sciss=p('M12 8L34 1L36 4L16 11Z','#b9c4d0')+p('M12 10L34 17L36 14L16 7Z','#8a93a0')+donut(7,4,5,2.600,TH)+donut(7,14,5,2.600,TH)+ci(18,9,1.200,'#55556a')
tape=rc(0,0,90,10,YL,2)+''.join(rc(5+k*8,0,1.200,5 if k%2==0 else 3,'#7a5233') for k in range(11))
add('sew','Sewing kit','Uncommon',ring('ff-sew',SP,6)+f'\n.f-ff-sew .gl{{inset:-2.500px;border:1.500px dashed #fff;border-radius:13.500px}}\n.f-ff-sew .go{{inset:-8.500px;border:1.500px dashed {TH};border-radius:19.500px}}',
 RG+'<span class="dec gl"></span><span class="dec go"></span>'+svg('top:-20px;left:6px',74,18,needle)+svg('bottom:-20px;left:-6px',20,22,spool)+svg('bottom:-20px;right:-8px',38,18,sciss)
 +svg('top:-19px;right:-6px',52,18,button(9,9,8,'#3f8fd0')+button(27,10,6,YL)+button(43,9,7,'#49b369'))+svg('bottom:-18px;left:26px',90,10,tape))
# 84 Arcade (pixel)
HRT=['.##.##.','#######','#######','.#####.','..###..','...#...']
INV=['..g.....g..','...g...g...','..ggggggg..','.gg.ggg.gg.','ggggggggggg','g.ggggggg.g','g.g.....g.g','...gg.gg...']
GHO=['..cccc..','.cccccc.','cwwccwwc','cwkccwkc','cccccccc','cccccccc','cccccccc','c.cc.cc.']
JOY=['..rrr..','..rrr..','...k...','...k...','...k...','.kkkkk.','kkkkkkk']
CON=['.yyy.','yyoyy','yyoyy','yyoyy','.yyy.']
PAL={'#':'#e2483d','g':'#49b369','c':'#3fd6e6','w':'#ffffff','k':'#55556a','r':'#e2483d','y':'#f6c445','o':'#c98f12'}
add('arcade','Arcade','Rare',pix_css('ff-arcade','#7a4fd6','#b79cff','#4a2a9a','#2a1560'),
 '<span class="dec pxr"></span>'+svg('top:-20px;left:0',50,12,pxm(HRT,PAL)+g(17,0,0,pxm(HRT,PAL))+g(34,0,0,pxm(HRT,PAL)))
 +svg('top:-20px;right:0',52,16,pxm(INV,PAL)+g(28,0,0,pxm(INV,dict(PAL,g='#f08fb5'))))+svg('bottom:-20px;right:4px',16,16,pxm(GHO,PAL))+svg('bottom:-20px;right:26px',16,16,pxm(GHO,dict(PAL,c='#f08a24')))
 +svg('bottom:-20px;left:4px',14,14,pxm(JOY,PAL))+svg('bottom:-18px;left:26px',46,10,pxm(CON,PAL)+g(14,0,0,pxm(CON,PAL))+g(28,0,0,pxm(CON,PAL))))
# 85 Botanical (line art)
def sprig(L=60): return ink(f'<path d="M2 14C{L*.3} 6 {L*.6} 6 {L-2} 10"/>'+''.join(ll(6+k*(L-14)/5,12.500-k*.9,(-55 if k%2==0 else 50),9) for k in range(6))+lflower(L-4,9,3))
fern=ink('<path d="M2 16C20 12 40 8 62 4"/>'+''.join(f'<path d="M{8+k*7} {14.800-k*1.300}l3 -6M{8+k*7} {14.800-k*1.300}l4 4"/>' for k in range(8)))
bfly=ink('<path d="M12 9C8 0 0 2 2 8C3 11 8 11 12 9C8 12 5 16 9 17C12 17 12 12 12 9ZM12 9C16 0 24 2 22 8C21 11 16 11 12 9C16 12 19 16 15 17C12 17 12 12 12 9ZM12 9L10 3M12 9L14 3"/>')
add('botan','Botanical','Uncommon',f'.f-ff-botan .lr{{{LR}}}\n.f-ff-botan .lr2{{inset:-5.500px;border:1px solid var(--text);border-radius:17.500px}}',
 '<span class="dec lr"></span><span class="dec lr2"></span>'+svg('top:-20px;left:4px',60,18,sprig())+svg(rot180('bottom:-20px;right:4px'),60,18,sprig())
 +svg('bottom:-20px;left:10px',64,18,fern)+svg('top:-20px;right:10px',24,18,bfly)+svg('top:-17px;right:44px',40,14,ink(lflower(8,7,3.200)+lflower(28,8,2.400)))+svg('bottom:-17px;left:84px',20,14,ink(lflower(8,7,2.800))))
# 86 Paper cranes (paper cut-out)
fid='ff-crane'; CR1,CR2,CR3='#f6f1e6','#e7d9c4','#c8483f'
def crane(a,b): return p('M0 13L13 8L21 15Z',a)+p('M11 9L19 0L23 13Z',b)+p('M19 13L29 4L25 15Z',a)+p('M29 4L34 6.500L28 7Z',CR3)
fan=''.join(g(18,18,-180+k*30,p('M0 0L16 -4.500L16 4.500Z',CR3 if k%2==0 else '#f0c7a8')) for k in range(1,6))+ci(18,18,3,'#7a5233')
add('crane','Paper cranes','Epic',pcss(fid,CR3,'#f3d9c8',CR3),
 PRING+svg('top:-19px;left:0',36,18,layers(fid,'',crane(CR1,CR2)))+svg('bottom:-19px;right:0;transform:scaleX(-1)',36,18,layers(fid,'',crane('#f0c7a8','#e39a86')))
 +svg('top:-18px;left:46px',34,16,layers(fid,'scale(.8)',crane('#f0c7a8','#e39a86')))
 +svg('top:-18px;right:6px',70,16,layers(fid,'',st('M2 12C20 6 44 6 68 10','#7a5233',2),fflower(14,8,'#f6b8c8','#c8483f',4)+fflower(36,6,'#fbd5de','#c8483f',3.400)+fflower(56,9,'#f6b8c8','#c8483f',4)))
 +svg('bottom:-20px;left:-2px',36,20,layers(fid,'',fan))+svg('bottom:-17px;left:44px',50,14,layers(fid,'',fflower(8,7,'#fbd5de','#c8483f',3.400)+fflower(30,7,'#f6b8c8','#c8483f',4))),pfilter(fid))
# 87 Chess (flat, black and white)
CD,CL='#55556a','#eeeadf'
def piece(kind,c):
    b={'pawn':ci(7,6,3.500,c)+p('M4 10H10L11.500 16H2.500Z',c),'rook':p('M2 3H5V5H6V3H8V5H9V3H12V8H10.500L11.500 16H2.500L3.500 8H2Z',c),
       'bishop':el(7,7,3.500,5,c)+ci(7,1.200,1.300,c)+p('M4 11.500H10L12 16H2Z',c),'king':rc(6,0,2,7,c)+rc(4,2,6,2,c)+p('M3 8H11L10 16H4Z',c),
       'knight':p('M3 16C3 10 5 7 3 5L8 1C12 2 13.500 7 12 11L9 9.500L11 16Z',c)}[kind]+rc(1,16,12,3.500,c,1)
    return b if c==CD else f'<g stroke="{CD}" stroke-width=".9" stroke-linejoin="round">{b}</g>'
def row_(kinds,c): return ''.join(g(1+k*16,.5,0,piece(x,c)) for k,x in enumerate(kinds))
CHK=f'<rect width="8" height="8" fill="{CL}"/><rect x="8" y="8" width="8" height="8" fill="{CL}"/><rect x="8" width="8" height="8" fill="{CD}"/><rect y="8" width="8" height="8" fill="{CD}"/>'
add('chess','Chess','Rare',f'.f-ff-chess{{border-radius:3px}}\n.f-ff-chess .rg{{inset:-6px;padding:6px;border-radius:8px;background:linear-gradient(90deg,{CD} 0 50%,{CL} 50% 100%);{MASK}}}\n.f-ff-chess .gl{{inset:-7px;border:1.500px solid {CD};border-radius:9px}}\n.f-ff-chess .gi{{inset:-1px;border:1px solid {CD};border-radius:3px}}',
 RG+'<span class="dec gl"></span><span class="dec gi"></span>'+svg('top:-20px;left:4px',66,21,row_(['king','bishop','knight','rook'],CD))+svg('top:-20px;right:4px',66,21,row_(['rook','knight','bishop','king'],CL))
 +svg('bottom:-20px;left:4px;transform:scaleY(-1)',66,21,row_(['pawn','pawn','pawn','pawn'],CD))+svg('bottom:-20px;right:4px;transform:scaleY(-1)',66,21,row_(['pawn','pawn','pawn','pawn'],CL)))
# 88 Gatsby (art deco, flat)
DB='#3d3d4a'
dfan=''.join(g(0,22,-a,rc(0,-1,22-(a%30==15)*5,2,GD,1)) for a in range(0,91,15))+f'<path d="M0 8A14 14 0 0 1 14 22" fill="none" stroke="{GD2}" stroke-width="1.500"/>'+ci(0,22,4,GD2)
chev=''.join(st(f'M{k*10} 9L{5+k*10} 3L{10+k*10} 9',GD,1.800) for k in range(6))
dgem=p('M12 1L22 8L12 15L2 8Z',DB)+p('M12 3.500L18.500 8L12 12.500L5.500 8Z',GD)+rc(0,7.250,4,1.500,GD)+rc(20,7.250,4,1.500,GD)
steps=''.join(rc(k*5,k*4,3,28-k*8,GD,1) for k in range(3))
add('deco','Gatsby','Epic',ring('ff-deco',DB,7,'border-radius:6px')+f'\n.f-ff-deco{{border-radius:2px;margin:0 18px}}\n.f-ff-deco .gl{{inset:-3.500px;border:1.500px solid {GD};border-radius:3px}}\n.f-ff-deco .go{{inset:-8.500px;border:1.500px solid {GD};border-radius:8px}}',
 RG+'<span class="dec gl"></span><span class="dec go"></span>'+svg('top:-20px;right:-20px',22,22,dfan)+svg('top:-20px;left:-20px;transform:scaleX(-1)',22,22,dfan)
 +svg('bottom:-20px;right:-20px;transform:scaleY(-1)',22,22,dfan)+svg('bottom:-20px;left:-20px;transform:scale(-1,-1)',22,22,dfan)
 +svg('left:-20px;top:14px;transform:scaleX(-1)',14,28,steps)+svg('right:-20px;top:14px',14,28,steps)
 +svg('top:-19px;left:24px',60,10,chev)+svg('bottom:-19px;right:24px;transform:scaleY(-1)',60,10,chev)+svg('top:-20px;right:30px',24,16,dgem)+svg('bottom:-20px;left:30px',24,16,dgem))
if __name__=='__main__': build('F6',76,[fit(x) for x in F],'test','test')
