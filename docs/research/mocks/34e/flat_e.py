from kit import *
import math
from styles_1 import g, fl
from styles_2 import se_dragon
from flat_a import ring, RG, star, MASK, flame
from flat_b import st, ci, rot180
from flat_d import rc, donut, uri, YL
# Each frame's tier, in the set's order.
T=['Legendary', 'Epic', 'Epic', 'Uncommon', 'Rare', 'Rare', 'Rare', 'Epic', 'Rare', 'Rare', 'Epic', 'Uncommon', 'Legendary', 'Epic', 'Legendary']; F=[]
def add(i,name,css,dec): F.append(dict(id='fe-'+i,no=str(61+len(F)),name=name,tier=T[len(F)],css=css,dec=dec))
def el(x,y,rx,ry,c,a=0): return f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(rx)}" ry="{f(ry)}" fill="{c}"'+(f' transform="rotate({a} {f(x)} {f(y)})"' if a else '')+'/>'
def p(d,c): return f'<path d="{d}" fill="{c}"/>'
GD,GD2='#f6c445','#c98f12'
# 61 Dragon (doodle, his pick)
F.append(dict(se_dragon,no='61',name='Dragon',tier=T[0],dec=se_dragon['dec'].replace('right:-28px;bottom:-28px','right:-40px;bottom:-12px'),css=se_dragon['css']+'\n.f-se-dragon{margin-right:30px}'))
# 62 Royal
PU,PU2='#6b3fa0','#4a2a78'
crown=p('M3 22L0 7L9 13L17 2L25 13L34 7L31 22Z',GD)+rc(3,18,28,5,GD2,1)+ci(0,6,2.500,'#e2483d')+ci(17,2,2.500,'#3f8fd0')+ci(34,6,2.500,'#e2483d')+ci(10,20.500,1.600,'#e2483d')+ci(17,20.500,1.600,'#49b369')+ci(24,20.500,1.600,'#3f8fd0')
ermine=rc(0,0,90,10,GD2,5)+rc(1,1,88,8,'#fbf7ee',4)+''.join(p(f'M{8+k*13} 2L{10+k*13} 7H{6+k*13}Z','#2b2b3a') for k in range(7))
sceptre=g(0,0,0,rc(0,7,44,3,GD2,1.500)+ci(48,8.500,6.500,GD)+ci(48,8.500,3,'#e2483d')+rc(40,5,4,7,GD,1)+p('M53 4L58 8.500L53 13Z',GD))
gem=lambda x,y,c: p(f'M{x} {y-6}L{x+5} {y}L{x} {y+6}L{x-5} {y}Z',c)+p(f'M{x} {y-6}L{x+5} {y}H{x-5}Z','#ffffff55')
add('royal','Royal',ring('fe-royal',PU,7)+f'\n.f-fe-royal .gl{{inset:-3.500px;border:1.500px solid {GD};border-radius:14.500px}}\n.f-fe-royal .go{{inset:-8.500px;border:1.500px solid {GD};border-radius:19.500px}}',
 RG+'<span class="dec gl"></span><span class="dec go"></span>'+svg('top:-20px;left:-10px;transform:rotate(-10deg)',36,24,crown)+svg('bottom:-18px;left:16px',90,10,ermine)
 +svg('bottom:-20px;right:-8px;transform:rotate(-6deg)',60,16,sceptre)+svg('top:-18px;right:-8px',16,14,gem(8,7,'#e2483d'))+svg('top:-17px;right:20px',50,12,gem(6,6,'#3f8fd0')+star(24,6,4,GD)+gem(42,6,'#49b369')))
# 63 Angel
AW,AB='#e9f4fd','#a9d3f5'
wing=p('M36 4C16 -2 2 8 0 28C6 23 10 24 12 28C7 34 5 42 7 52C13 44 19 42 23 44C21 50 23 57 28 62C30 50 36 40 36 30Z',AB)+p('M36 8C20 4 9 11 6 22C11 20 15 22 16 27C12 32 11 38 12 44C17 39 22 38 26 40C25 45 26 50 29 54C31 46 36 38 36 30Z',AW)
halo=f'<ellipse cx="16" cy="6" rx="13" ry="4" fill="none" stroke="{GD}" stroke-width="3"/>'
cl=lambda x,y,s=1: g(x,y,0,f'<g transform="scale({s})">'+ci(6,9,5,AW)+ci(13,6,6,AW)+ci(21,9,5,AW)+rc(4,8,19,6,AW,3)+'</g>')
add('angel','Angel',ring('fe-angel',AB,5)+f'\n.f-fe-angel{{margin:0 32px}}\n.f-fe-angel .gl{{inset:-6px;border:1.500px solid {GD};border-radius:17px}}',
 svg('left:-36px;top:-4px',36,64,wing)+svg('right:-36px;top:-4px;transform:scaleX(-1)',36,64,wing)+RG+'<span class="dec gl"></span>'
 +svg('top:-19px;left:14px',32,12,halo)+svg('bottom:-18px;right:20px',60,16,cl(0,0)+cl(30,2,.8))+svg('bottom:-18px;left:20px',34,16,cl(0,0))
 +svg('top:-18px;right:24px',60,14,star(8,7,6,GD)+star(28,6,3.500,GD)+star(48,7,5,GD)))
# 64 Imp
IR,IR2,IP='#d8443a','#a32a22','#7a3a8a'
horn=p('M2 22C-2 13 2 4 12 0C8 7 10 14 17 18Z',IR2)+p('M5 20C3 14 5 8 10 4C8 9 10 14 14 17Z',IR)
tail=st('M0 6C12 14 24 0 34 8C40 13 46 12 50 8',IR,3.500)+p('M48 2L60 6L50 14L53 8Z',IR)
fork=rc(14,7,50,3,'#7a5233',1.500)+p('M0 1H14V4H6V7H14V10H6V13H14V16H0V13H3V4H0Z',IR2)
batw=p('M30 0C18 0 6 6 0 18C6 15 10 16 12 20C15 16 19 16 22 20C24 16 27 15 30 16Z',IP)
add('imp','Imp',ring('fe-imp',IP,6)+f'\n.f-fe-imp{{margin:0 26px}}\n.f-fe-imp .gl{{inset:-2.500px;border:1.500px solid {IR};border-radius:13.500px}}',
 svg('left:-30px;top:10px',30,22,batw)+svg('right:-30px;top:10px;transform:scaleX(-1)',30,22,batw)+RG+'<span class="dec gl"></span>'
 +svg('top:-20px;left:4px',18,24,horn)+svg('top:-20px;right:4px;transform:scaleX(-1)',18,24,horn)+svg('bottom:-18px;right:-34px',62,16,tail)+svg('bottom:-19px;left:14px',66,17,fork)
 +svg('top:-18px;left:40px',44,16,g(4,0,0,f'<g transform="scale(.42)">{flame()}</g>')+g(24,2,0,f'<g transform="scale(.36)">{flame()}</g>')))
# 65 Pirate
WD,WD2,BN='#6b4a2e','#4a321e','#f2efe6'
sword=lambda a: g(16,12,a,rc(-1.500,-15,3,22,'#c3cad3',1)+rc(-5,6,10,2.500,GD2,1)+rc(-1.500,8,3,6,'#7a5233',1))
skull=sword(45)+sword(-45)+ci(16,10,8,BN)+rc(11,14,10,7,BN,2)+ci(13,10,2.400,'#2b2b3a')+ci(19,10,2.400,'#2b2b3a')+p('M16 12.500L17.500 15.500H14.500Z','#2b2b3a')+rc(13.500,17.500,1,3.500,'#2b2b3a')+rc(15.500,17.500,1,3.500,'#2b2b3a')+rc(17.500,17.500,1,3.500,'#2b2b3a')
chest=ci(8,7,4,GD)+ci(15,5,4,GD2)+ci(21,7,4,GD)+p('M2 9C2 5 6 4 14 4C22 4 26 5 26 9V12H2Z','#8a5a3a')+rc(2,11,24,11,WD,1)+rc(2,10.500,24,2,GD2)+rc(5,4.500,3,17,GD2)+rc(20,4.500,3,17,GD2)+rc(12,10,4,5,GD,1)
anchor=donut(10,4,3.500,1.600,'#8a93a0')+rc(8.800,6,2.400,15,'#8a93a0')+rc(5,9,10,2.200,'#8a93a0')+st('M2 14C3 20 7 22 10 22C13 22 17 20 18 14','#8a93a0',2.600)
coin=lambda x,y,r=5: ci(x,y,r,GD2)+ci(x,y,r*.74,GD)
add('pirate','Pirate',ring('fe-pirate',WD,7)+f'\n.f-fe-pirate .gl{{inset:-3.500px;border:1.500px dashed {GD};border-radius:14.500px}}',
 RG+'<span class="dec gl"></span>'+svg('top:-20px;left:-10px',32,26,skull)+svg('bottom:-20px;right:-8px',28,24,chest)+svg('bottom:-20px;left:-6px',20,24,anchor)
 +svg('bottom:-16px;right:30px',50,12,coin(6,6)+coin(20,7,4)+coin(34,6)+coin(45,7,3.500))+svg('top:-17px;right:16px',44,14,p('M2 2H26L22 7L26 12H2Z','#55556a')+ci(11,7,3,BN)+rc(0,0,2,14,WD2)+coin(38,7,4)))
# 66 Runes
ST,ST2,CY='#8a8f98','#5c616b','#58d6e6'
GL=['M2 0V14M2 2L8 6L2 10','M1 0V14M9 0V14M1 4L9 10','M5 0V14M1 4L5 0L9 4','M1 0L9 14M9 0L1 14','M2 14V0L8 4L2 8L8 14','M5 0V14M1 10L5 14L9 10','M5 0L9 7L5 14L1 7Z','M1 14V0L5 5L9 0V14']
def slab(n,off=0): return rc(0,0,n*14+6,20,ST2,4)+rc(1.500,1.500,n*14+3,17,ST,3)+''.join(g(6+k*14,3,0,st(GL[(k+off)%8],CY,1.800)) for k in range(n))
menhir=p('M3 26L5 6C6 1 12 0 14 5L17 26Z',ST)+p('M11 2C13 2 14 4 14 5L17 26H12Z',ST2)+g(6,9,0,f'<g transform="scale(.7)">{st(GL[2],CY,2)}</g>')
add('runes','Runes',ring('fe-runes',ST,6)+f'\n.f-fe-runes{{border-radius:4px}}\n.f-fe-runes .rg{{border-radius:8px}}\n.f-fe-runes .gl{{inset:-2.500px;border:1.500px solid {CY};border-radius:5px}}',
 RG+'<span class="dec gl"></span>'+svg('top:-20px;left:10px',76,24,slab(5))+svg('bottom:-20px;right:10px',76,24,slab(5,4))
 +svg('top:-20px;right:-6px',20,26,menhir)+svg('bottom:-20px;left:-6px;transform:scaleY(-1)',20,26,menhir)
 +svg('top:-16px;right:30px',50,12,ci(6,6,2.500,CY)+ci(22,5,1.600,CY)+ci(38,7,2.500,CY))+svg('bottom:-16px;left:30px',50,12,ci(6,6,2.500,CY)+ci(22,7,1.600,CY)+ci(38,5,2.500,CY)))
# 67 Dojo
SLV='#b9c4d0'
DK,DR,BM,BM2='#55556a','#c8342f','#6fae4a','#4a8a34'
torii=p('M0 4C12 7 28 7 40 4L39 0C28 3 12 3 1 0Z',DR)+rc(4,9,32,3,DR)+rc(8,5,4,19,DR)+rc(28,5,4,19,DR)+rc(18.500,5,3,5,DR)
shur=lambda x,y,r,a=0: star(x,y,r,'#8a93a0',.34,4,a)+ci(x,y,r*.2,DK)
bamboo=''.join(rc(3,k*14,7,13,BM,2)+rc(2,k*14+12,9,2,BM2,1) for k in range(4))+fl(9,16,-20,14,BM2)+fl(9,30,10,13,BM)+rc(15,10,5,46,BM2,2)+''.join(rc(14,10+k*15,7,2,BM,1) for k in range(1,3))
knot=rc(0,6,34,8,DK,2)+p('M12 4H22V16H12Z',DK)+p('M13 14L6 30L12 30L17 16Z',DK)+p('M21 14L28 30L22 30L17 16Z',DK)+rc(13.500,5.500,7,1.500,'#8a93a0')
add('dojo','Dojo',ring('fe-dojo',DK,6)+f'\n.f-fe-dojo{{border-radius:4px;margin:0 30px 0 22px}}\n.f-fe-dojo .rg{{border-radius:8px}}\n.f-fe-dojo .gl{{inset:-7.500px;border:1.500px solid {DR};border-radius:10px}}',
 RG+'<span class="dec gl"></span>'+svg('top:-20px;right:14px',40,24,torii)+svg('left:-26px;top:0',22,56,bamboo)+svg('bottom:-18px;left:16px',96,14,st('M30 9C50 4 74 3 94 6',SLV,3.200)+st('M30 10.500C50 6 74 5 92 7.500','#ffffff90',.8)+rc(26,3,3.500,11,GD2,1.500)+rc(2,6.500,25,5,DR,2)+''.join(p(f'M{5+k*5} 6.500L{8+k*5} 11.500H{6.500+k*5}L{3.500+k*5} 6.500Z','#2b2b3a') for k in range(4)))+svg('right:-34px;top:-4px',34,64,rc(10,0,12,58,'#b98552',3)+rc(10,0,4,58,'#d9a875',2)+rc(6,56,20,6,'#7a5233',2)+g(16,14,-18,rc(0,-2,18,4,'#8a5a3a',2))+g(16,14,198,rc(0,-2,16,4,'#8a5a3a',2))+g(16,28,0,rc(0,-2,17,4,'#8a5a3a',2))+g(16,42,25,rc(0,-2,15,4,'#8a5a3a',2))+rc(9,8,14,2,'#7a5233')+rc(9,34,14,2,'#7a5233'))
 +svg('top:-18px;left:14px',44,16,shur(8,8,7,.3)+shur(30,8,5))+svg('bottom:-18px;right:14px',44,16,shur(8,8,5)+shur(30,8,7,.3)))
# 68 Pharaoh
LP,TQ,SD,SD2='#2a4fa3','#2bb3a3','#e3c27a','#c49a4a'
pyr=p('M0 20L16 0L32 20Z',SD)+p('M16 0L32 20H22Z',SD2)+p('M26 20L38 6L50 20Z',SD)+p('M38 6L50 20H43Z',SD2)+ci(46,5,4,GD)
eye=p('M2 9C8 2 20 2 26 9C20 15 8 15 2 9Z','#fff')+st('M2 9C8 2 20 2 26 9C20 15 8 15 2 9',LP,2)+ci(14,9,4,LP)+st('M0 3C8 -1 20 -1 30 4',LP,2.400)+st('M14 14V20M14 14C18 18 22 18 24 14',LP,2)
ankh=donut(8,6,5.500,2.800,GD)+rc(6.500,10,3,13,GD,1)+rc(1,12,14,3,GD,1)
scarab=p('M22 10C14 0 4 2 0 8C6 8 10 10 14 14Z',TQ)+p('M22 10C30 0 40 2 44 8C38 8 34 10 30 14Z',TQ)+el(22,12,6,7,LP)+ci(22,4,3,GD)+rc(21.500,6,1,12,TQ)
add('pharaoh','Pharaoh',f'.f-fe-pharaoh{{border-radius:6px}}\n.f-fe-pharaoh .rg{{inset:-6px;padding:6px;border-radius:10px;background:repeating-linear-gradient(90deg,{GD} 0 10px,{LP} 10px 16px);{MASK}}}\n.f-fe-pharaoh .gl{{inset:-7.500px;border:1.500px solid {GD2};border-radius:11px}}',
 RG+'<span class="dec gl"></span>'+svg('bottom:-20px;right:-4px',52,20,pyr)+svg('top:-20px;left:-2px',32,22,eye)+svg('top:-20px;right:30px',44,20,scarab)
 +svg('bottom:-20px;left:14px',16,24,ankh)+svg('top:-19px;right:-4px',16,24,ankh)+svg('bottom:-16px;left:40px',50,12,''.join(p(f'M{4+k*12} 10L{9+k*12} 2L{14+k*12} 10Z',TQ if k%2 else LP) for k in range(4))))
# 69 Viking
SL,SL2,CRM='#9aa3b0','#5f6875','#f2e6c8'
helm=p('M6 12C0 10 -1 4 2 0C3 5 6 8 10 9Z',CRM)+p('M30 12C36 10 37 4 34 0C33 5 30 8 26 9Z',CRM)+p('M6 22V13A12 12 0 0 1 30 13V22Z',SL)+rc(5,17,26,4,SL2,1)+rc(16.500,3,3,22,SL2,1)+ci(10,19,1.200,CRM)+ci(26,19,1.200,CRM)
shield=ci(20,20,19,'#7a5233')+ci(20,20,16,'#c8342f')+p('M20 4A16 16 0 0 1 36 20H20Z','#f2e6c8')+p('M20 36A16 16 0 0 1 4 20H20Z','#f2e6c8')+ci(20,20,5,SL)+ci(20,20,2.500,SL2)
axe=lambda a: g(14,12,a,rc(-1.500,-12,3,26,'#7a5233',1)+p('M1 -11C8 -12 11 -8 11 -4C11 0 8 3 1 2Z',SL)+p('M8 -10C11 -8 11 0 8 1',SL2))
ship=p('M6 12C14 19 48 19 56 12L62 2C58 7 55 10 52 11H10C7 10 4 7 0 2Z','#7a5233')+rc(30,0,2,12,'#4a321e')+''.join(rc(18+k*6,2,6,8,'#c8342f' if k%2==0 else '#f2e6c8') for k in range(5))+''.join(ci(16+k*8,13.500,2.400,GD if k%2 else '#3f8fd0') for k in range(5))
add('viking','Viking',ring('fe-viking',SL2,6)+f'\n.f-fe-viking{{margin-right:24px}}\n.f-fe-viking .dt{{inset:-4.500px;border:3px dotted {SL};border-radius:14px}}',
 RG+'<span class="dec dt"></span>'+svg('top:-20px;left:-8px',36,26,helm)+svg('right:-28px;top:8px',40,40,shield)+svg('bottom:-20px;left:10px',62,20,ship)
 +svg('bottom:-20px;right:30px',28,26,axe(35)+g(0,0,0,f'<g transform="translate(28 0) scale(-1 1)">{axe(35)}</g>'))+svg('top:-17px;right:30px',50,14,st(GL[0],SL,2)+g(16,0,0,st(GL[4],SL,2))+g(32,0,0,st(GL[2],SL,2))))
# 70 Haunted
HP,HP2,GH='#6b5a9b','#2e2447','#eef2f5'
ghost=p('M2 22V10A8 8 0 0 1 18 10V22L15 19L12 22L10 19L8 22L5 19Z',GH)+el(7.500,10,1.600,2.200,'#2b2b3a')+el(12.500,10,1.600,2.200,'#2b2b3a')+el(10,15,1.600,1.200,'#2b2b3a')
bat=lambda x,y,s=1: g(x,y,0,f'<g transform="scale({s})">'+p('M0 3C3 1 5 2 6.500 5C7 3 7.500 2 7 0L8.500 2H9.500L11 0C10.500 2 11 3 11.500 5C13 2 15 1 18 3C15 4 14 7 13.500 9L11 7L9 10L7 7L4.500 9C4 7 3 4 0 3Z','#7d6bb5')+'</g>')
web=st('M0 0L26 20M0 0L12 26M0 0L30 6M0 0L4 30M24 5C22 10 17 15 22 17M14 3C14 8 9 11 9 20M9 20C6 20 5 22 3 22M22 17C20 20 14 22 11 23','#b9b3cf',1.100)
tomb=p('M3 22V8A7 7 0 0 1 17 8V22Z','#8a8f98')+rc(0,20,20,4,'#5c616b',1)+rc(9,6,2,9,'#5c616b')+rc(6.500,8.500,7,2,'#5c616b')
candle=rc(3,8,6,12,'#f2e6c8',1)+p('M6 0C9 4 8 7 6 8C4 7 3 4 6 0Z',GD)+rc(1,19,10,3,GD2,1)
add('haunted','Haunted',ring('fe-haunted',HP,6)+f'\n.f-fe-haunted .gl{{inset:-7.500px;border:1.500px dashed #9b8fc7;border-radius:18.500px}}',
 RG+'<span class="dec gl"></span>'+svg('top:-6px;left:-6px',30,30,web)+svg('top:-20px;right:10px;transform:rotate(8deg)',20,22,ghost)+svg('bottom:-20px;left:10px',20,24,tomb)
 +svg('top:-18px;left:40px',60,14,bat(0,2)+bat(26,0,.7)+bat(44,4,.8))+svg('bottom:-20px;right:14px',12,22,candle)+svg('bottom:-20px;right:32px',12,22,candle)+svg('bottom:-16px;left:40px',40,12,bat(0,1,.8)+bat(22,3,.6)))
# 71 Pumpkin patch
OR,OR2,GN,GN2='#f08a24','#d96c12','#4f9a3f','#2f6f2a'
def pump(jack=False): return el(7,12,6,8,OR2)+el(21,12,6,8,OR2)+el(14,12,8,8.500,OR)+rc(12.500,0,3,5,GN2,1)+(p('M9 9L12 13H7ZM19 9L21 13H16ZM8 15L11 17L14 15L17 17L20 15C19 19 9 19 8 15Z','#3a2616') if jack else rc(13.500,5,1,14,OR2))
curl=st('M0 10C10 2 20 14 30 6C34 3 36 6 34 8C32 10 30 8 31 6',GN,2.200)+fl(10,6,-60,9,GN2)+fl(22,10,60,9,GN)
add('pumpkin','Pumpkin patch',ring('fe-pumpkin',GN,5)+f'\n.f-fe-pumpkin .gl{{inset:-6.500px;border:1.500px solid {OR};border-radius:17.500px}}',
 RG+'<span class="dec gl"></span>'+svg('bottom:-20px;left:-8px',28,22,pump(True))+svg('bottom:-18px;left:22px',22,17,f'<g transform="scale(.78)">{pump()}</g>')+svg('bottom:-20px;right:-8px',28,22,pump())+svg('bottom:-18px;right:22px',22,17,f'<g transform="scale(.78)">{pump(True)}</g>')
 +svg('top:-18px;left:0',38,16,curl)+svg('top:-18px;right:0;transform:scaleX(-1)',38,16,curl)+svg('top:-18px;left:50px',40,14,fl(4,10,-30,12,OR)+fl(20,10,-70,10,'#c8342f')+fl(30,11,-20,10,GD))+svg('bottom:-15px;left:60px',50,10,st('M0 5C10 0 20 10 30 5S44 2 50 5',GN,2)))
# 72 Holiday lights
WR='#1f5a3a'
def bulbs(up=False):
    cs=['#e2483d',GD,'#3f8fd0','#49b369']; b=st('M0 3Q12 8 24 3T48 3T72 3T96 3',WR,1.600)
    for k,c in enumerate(cs): x=12+k*24; b+=rc(x-2,5,4,3.500,'#8a93a0',1)+p(f'M{x-4} 9.500C{x-5} 14 {x-2} 18 {x} 18C{x+2} 18 {x+5} 14 {x+4} 9.500C{x+3} 8 {x-3} 8 {x-4} 9.500Z',c)+el(x-1.500,11.500,1,1.800,'#ffffff80')
    return b
holly=fl(14,12,-150,13,WR)+fl(14,12,-30,13,'#2f7d5b')+fl(14,12,-90,12,'#3fae74')+ci(12,13,3,'#e2483d')+ci(17,13,3,'#c8342f')+ci(14.500,9.500,3,'#e2483d')
add('lights','Holiday lights',ring('fe-lights',WR,3)+f'\n.f-fe-lights .bl{{left:20px;right:20px;height:19px;background:{uri(96,19,bulbs())} round no-repeat}}',
 RG+'<span class="dec bl" style="bottom:-20px"></span><span class="dec bl" style="top:-5px;display:none"></span>'
 +svg('top:-20px;left:-10px',28,22,holly)+svg('top:-20px;right:-10px;transform:scaleX(-1)',28,22,holly)+svg('top:-18px;left:30px',70,14,star(8,7,6,GD,.45,5)+ci(26,7,2,'#fff')+ci(40,5,1.500,'#bfe3fb')+ci(54,8,2,'#fff'))+svg('top:-18px;right:30px',70,14,ci(10,7,2,'#fff')+ci(26,5,1.500,'#bfe3fb')+ci(40,8,2,'#fff')+star(60,7,6,GD,.45,5)))
# 73 Phoenix
P1,P2,P3='#e2483d','#f08a24','#f6c445'
pw=p('M36 4C16 -2 2 8 0 28C6 23 10 24 12 28C7 34 5 42 7 52C13 44 19 42 23 44C21 50 23 57 28 62C30 50 36 40 36 30Z',P1)+p('M36 8C20 4 9 11 6 22C11 20 15 22 16 27C12 32 11 38 12 44C17 39 22 38 26 40C25 45 26 50 29 54C31 46 36 38 36 30Z',P2)+p('M36 14C26 12 18 16 15 22C19 22 22 24 22 28C20 32 20 35 21 38C25 35 28 35 31 37C31 42 32 45 33 47C34 42 36 36 36 30Z',P3)
phead=p('M4 22C2 12 8 4 18 4C26 4 30 9 30 13L38 16L30 18C28 22 22 24 16 24Z',P2)+p('M30 13L38 16L30 18Z',GD2)+ci(24,12,2,'#2b2b3a')+p('M14 6C10 2 8 0 4 0C7 2 8 5 9 8ZM10 8C6 5 3 4 0 5C3 6 5 9 6 12Z',P1)+p('M4 22C3 16 6 11 10 9C9 14 12 20 16 24Z',P1)
ptail=''.join(g(0,10,a,p(f'M0 0C{L*.3} -6 {L*.7} -6 {L} 0C{L*.7} 5 {L*.3} 4 0 0Z',c)+ci(L*.82,-.5,2.600,P3)+ci(L*.82,-.5,1.200,P1)) for a,L,c in ((-14,54,P1),(0,64,P2),(13,52,P1)))
add('phoenix','Phoenix',f'.f-fe-phoenix{{margin:0 32px}}\n.f-fe-phoenix .rg{{inset:-5px;padding:6px;border-radius:17px;background:linear-gradient(90deg,{P1},{P2},{P3},{P2},{P1});{MASK}}}\n.f-fe-phoenix .gl{{inset:-7.500px;border:1.500px solid {P3};border-radius:19.500px}}',
 svg('left:-36px;top:-4px',36,64,pw)+svg('right:-36px;top:-4px;transform:scaleX(-1)',36,64,pw)+RG+'<span class="dec gl"></span>'
 +svg('top:-20px;left:6px',40,26,phead)+svg('bottom:-20px;right:0',70,24,ptail)
 +svg('top:-19px;right:14px',70,18,''.join(g(x,y,0,f'<g transform="scale({s})">{flame()}</g>') for x,y,s in ((0,2,.46),(18,5,.36),(34,1,.5),(54,6,.34))))
 +svg('bottom:-16px;left:20px',70,12,ci(6,6,2.500,P3)+ci(22,4,1.600,P2)+ci(38,7,2.500,P3)+ci(54,5,1.600,P2)+star(64,6,4,P3)))
# 74 Hologram
HC,HM,HV,HY='#3fd6e6','#f25fc3','#8b5bd6','#f6e45a'
gl=lambda c,o: rc(0+o,0,22,3,c)+rc(0+o,0,3,16,c)
prism=p('M12 1L23 19H1Z','#ffffffcc')+st('M12 1L23 19H1Z',HV,1.600)+rc(22,9,14,1.500,HC)+rc(22,11.500,14,1.500,HM)+rc(22,14,14,1.500,HY)
scan=''.join(rc(0 if k%2 else 6,k*3,60-(k%3)*12,1.500,(HC,HM,HV)[k%3]) for k in range(5))
add('holo','Hologram',f'.f-fe-holo{{border-radius:6px}}\n.f-fe-holo .rg{{inset:-5px;padding:5px;border-radius:10px;background:linear-gradient(100deg,{HC},{HV},{HM},{HY},{HC},{HV},{HM});{MASK}}}\n.f-fe-holo .g1{{inset:-8px -3px -2px -9px;border:1.500px solid {HC};border-radius:11px;opacity:.8}}\n.f-fe-holo .g2{{inset:-2px -9px -8px -3px;border:1.500px solid {HM};border-radius:11px;opacity:.8}}',
 '<span class="dec g1"></span><span class="dec g2"></span>'+RG+svg('top:-16px;left:-16px',26,18,gl(HC,0)+g(3,3,0,gl(HM,0)))+svg('bottom:-16px;right:-16px;transform:rotate(180deg)',26,18,gl(HC,0)+g(3,3,0,gl(HM,0)))
 +svg('top:-20px;right:10px',38,20,prism)+svg('bottom:-19px;left:14px',60,15,scan)+svg('top:-18px;left:30px',70,14,star(8,7,6,HC)+star(28,6,3.500,HM)+star(46,7,5,HV)+star(64,6,3,HC))
 +svg('bottom:-18px;right:30px',60,14,star(8,7,5,HM)+star(28,7,3.500,HC)+star(48,7,6,HV)))
# 75 Champion
LG='#49b369'
trophy=p('M7 2H23V10C23 16 19 19 15 19C11 19 7 16 7 10Z',GD)+st('M7 5H3C3 10 5 12 8 12M23 5H27C27 10 25 12 22 12',GD2,2.200)+rc(13.500,18,3,4,GD2)+rc(9,21.500,12,3.500,GD2,1)+rc(7,0,16,3,GD2,1)+star(15,9,4,'#fff4c2',.45,5)
laurel=st('M30 62C12 52 6 30 14 4','#2f7d5b',2)+''.join(fl(x,y,a,11,LG if k%2 else '#2f7d5b') for k,(x,y,a) in enumerate(((26,58,200),(20,50,150),(14,42,215),(12,32,160),(10,24,235),(11,15,175),(13,8,250))))
medal=p('M4 0H11L14 12H8Z','#3f8fd0')+p('M20 0H13L10 12H16Z','#e2483d')+ci(12,17,7,GD2)+ci(12,17,5.200,GD)+star(12,17,3.400,'#fff4c2',.45,5)
conf=''.join(g(x,y,a,rc(-2.500,-1,5,2,c,1)) for x,y,a,c in ((6,6,30,'#e2483d'),(20,9,-40,'#3f8fd0'),(34,5,70,GD),(48,9,10,LG),(62,6,-25,'#e2483d')))
add('champ','Champion',ring('fe-champ',GD,7)+f'\n.f-fe-champ{{margin:0 26px}}\n.f-fe-champ .gl{{inset:-3.500px;border:1.500px solid {GD2};border-radius:14.500px}}\n.f-fe-champ .go{{inset:-8.500px;border:1.500px solid {GD2};border-radius:19.500px}}',
 svg('left:-34px;top:-4px',34,64,laurel)+svg('right:-34px;top:-4px;transform:scaleX(-1)',34,64,laurel)+RG+'<span class="dec gl"></span><span class="dec go"></span>'
 +svg('top:-20px;left:8px',30,26,trophy)+svg('bottom:-20px;right:10px',24,26,medal)+svg('top:-18px;right:10px',76,14,star(8,7,6,GD,.45,5)+star(30,7,7,GD,.45,5)+star(52,7,6,GD,.45,5)+star(68,7,3.500,GD2,.45,5))
 +svg('bottom:-17px;left:20px',70,14,conf))
FRAMES=[fit(x) for x in F]
if __name__=='__main__': build('F5',61,FRAMES,'Batch 6: set 5 in flat','Frames 61 to 75 redrawn by hand in flat (Dragon in doodle), all within 20px above and below the row. Light on top, dark below.')
