from flat_f import *
from flat_a import flame
from flat_b import pine, pad
# 89 Sushi
NR,RI,SA='#3f6a52','#f6f1e6','#f08a5a'
nigiri=rc(1,6,26,9,RI,4.500)+p('M0 7C4 1 24 1 28 7C28 10 0 10 0 7Z',SA)+''.join(st(f'M{6+k*6} 3.500L{4+k*6} 8.500','#fbd0b8',1.200) for k in range(4))
maki=lambda x,y,c: ci(x,y,8,NR)+ci(x,y,6.200,RI)+rc(x-3,y-3,6,6,c,1.500)
sticks=g(0,0,0,g(0,4,-3,rc(0,0,80,2.400,'#a8744a',1.200))+g(0,9,3,rc(0,0,80,2.400,'#8a5a3a',1.200)))
soy=el(11,8,11,6,'#55556a')+el(11,7,8,4,'#5b2a18')
add('sushi','Sushi','Uncommon',ring('ff-sushi',NR,6)+f'\n.f-ff-sushi .gl{{inset:-2.500px;border:1.500px solid {RI};border-radius:13.500px}}',
 RG+'<span class="dec gl"></span>'+svg('top:-18px;left:0',30,16,nigiri)+svg('top:-18px;left:36px',30,16,nigiri.replace(SA,'#f6c445').replace('#fbd0b8','#fbe7a8'))
 +svg('top:-19px;right:0',52,18,maki(9,9,SA)+maki(27,9,'#6fae4a')+maki(45,9,'#f6c445'))+svg('bottom:-19px;left:6px',82,16,sticks)+svg('bottom:-18px;right:4px',22,14,soy)
 +svg('bottom:-17px;right:34px',40,14,p('M2 12C2 4 8 2 12 6C16 2 22 4 22 12Z','#6fae4a')+p('M26 12C28 4 36 4 38 12Z','#f6b8c8')))
# 90 Campfire
FG='#2f7d5b'
tent=p('M0 20L15 0L30 20Z','#e2483d')+p('M15 0L24 20H6Z','#c8342f')+p('M15 7L19.500 20H10.500Z','#3a2616')
fire=g(4,15,18,rc(0,0,22,4,'#7a5233',2))+g(4,19,-18,rc(0,0,22,4,'#8a5a3a',2))+g(7,0,0,f'<g transform="scale(.5)">{flame()}</g>')
pines=''.join(g(x,y,0,pine(s)) for x,y,s in ((0,2,.42),(13,0,.47),(28,4,.38)))
mallow=st('M2 12L34 6','#7a5233',1.800)+rc(30,2,10,7,'#fbf7ee',2.500)+rc(31,6.500,8,2,'#e8c79a',1)
add('camp','Campfire','Rare',ring('ff-camp',FG,6)+f'\n.f-ff-camp .gl{{inset:-2.500px;border:1.500px dashed #f3e3c8;border-radius:13.500px}}',
 RG+'<span class="dec gl"></span>'+svg('top:-20px;left:0',32,22,tent)+svg('bottom:-20px;right:0',30,22,f'<g transform="translate(2 0) scale(.78)">{fire}</g>')+svg('top:-20px;right:0',42,20,pines)+svg('bottom:-18px;left:4px',42,14,mallow)
 +svg('top:-18px;left:44px',70,14,p('M8 1A6 6 0 1 0 14 11A5 5 0 1 1 8 1Z',YL)+star(30,6,3.500,YL)+star(48,8,2.500,YL)+star(62,5,3.500,YL))+svg('bottom:-16px;right:40px',44,12,ci(6,6,2,'#f08a24')+ci(20,4,1.500,YL)+ci(34,7,2,'#f08a24')))
# 91 Robot
RS,RD_='#9aa3b0','#5f6875'
rhead=rc(15,0,2,5,RD_)+ci(16,1.500,2.500,'#e2483d')+rc(3,5,26,18,RS,4)+rc(0,10,3,8,RD_,1)+rc(29,10,3,8,RD_,1)+rc(6,8,20,7,'#2b2b3a',2)+ci(11,11.500,2.200,'#3fd6e6')+ci(21,11.500,2.200,'#3fd6e6')+''.join(rc(9+k*4,18,2.500,3,RD_) for k in range(4))
cog=lambda x,y,r: star(x,y,r,RD_,.76,8)+ci(x,y,r*.7,RS)+ci(x,y,r*.3,RD_)
arm=rc(0,10,12,6,RS,2)+ci(13,13,4,RD_)+g(13,13,-40,rc(0,-2.500,16,5,RS,2))+g(25,3,0,p('M0 0C4 -5 10 -4 10 0L7 0C6 -2 4 -2 3 0ZM0 0C4 5 10 4 10 0L7 0C6 2 4 2 3 0Z',RD_))
leds=rc(0,0,64,12,RD_,3)+''.join(ci(8+k*9,6,2.600,c) for k,c in enumerate(('#e2483d','#f6c445','#49b369','#3fd6e6')))+rc(44,3,14,6,'#2b2b3a',1)+rc(45.500,4.500,3,3,'#49b369')+rc(49.500,4.500,3,3,'#49b369')+rc(53.500,4.500,3,3,'#49b369')
add('robot','Robot','Rare',ring('ff-robot',RS,6,'border-radius:8px')+f'\n.f-ff-robot{{border-radius:3px;margin-right:30px}}\n.f-ff-robot .dt{{inset:-4.500px;border:3px dotted {RD_};border-radius:7px}}',
 RG+'<span class="dec dt"></span>'+svg('top:-20px;left:0',32,24,rhead)+svg('right:-36px;top:14px',38,22,arm)+svg('bottom:-19px;left:10px',64,12,leds)
 +svg('top:-20px;right:6px',44,20,cog(10,10,9.500)+cog(27,12,7)+cog(39,7,4.500))+svg('bottom:-19px;right:10px',40,16,cog(8,8,7.500)+st('M20 12L34 4',RS,3)+donut(35,4,4,1.800,RS)))
# 92 UFO
UV,AG='#6b5fc7','#7be07b'
ufo=(p('M10 16L34 16L42 68H2Z','#f6e45a80')+el(22,8,9,7,'#bfe3fb')+el(22,13,21,6,'#9aa3b0')+el(22,15,14,3,'#5f6875')+''.join(ci(6+k*8,13,1.600,YL) for k in range(5))
 +g(10,48,-12,rc(-.8,-.8,23.600,12.600,'#55556a',4.500)+rc(18.200,-3.800,9.600,9.600,'#55556a',3.500)+rc(0,0,22,11,'#f6f1e6',4)+ci(6,4,2.500,'#2b2b3a')+ci(14,7,2,'#2b2b3a')+rc(19,-3,8,8,'#f6f1e6',3)+rc(24,1,4,3,'#f6b8c8',1.500)+rc(3,10,2.500,6,'#f6f1e6',1)+rc(15,10,2.500,6,'#f6f1e6',1)+ci(22,-1,.9,'#2b2b3a')))
planet=ci(13,10,7,'#f08a5a')+p('M7 8C10 9 16 9 19.500 7.500L20 10C16 11.500 10 11.500 6 10Z','#f6c9a8')+f'<ellipse cx="13" cy="10" rx="12.500" ry="3.200" fill="none" stroke="#f6c445" stroke-width="1.600" transform="rotate(-18 13 10)"/>'
alien=p('M10 0C17 0 20 6 19 11C18 16 13 21 10 21C7 21 2 16 1 11C0 6 3 0 10 0Z',AG)+el(6,10,3,4.500,'#2b2b3a',20)+el(14,10,3,4.500,'#2b2b3a',-20)+rc(8.500,17,3,1,'#2b2b3a',.5)
add('ufo','UFO','Epic',ring('ff-ufo',UV,6)+f'\n.f-ff-ufo{{margin-right:42px}}\n.f-ff-ufo .gl{{inset:-2.500px;border:1.500px solid {AG};border-radius:13.500px}}',
 RG+'<span class="dec gl"></span>'+svg('right:-48px;top:-14px',44,70,ufo)+svg('top:-20px;left:-4px',26,20,planet)+svg('bottom:-20px;left:0',20,22,alien)
 +svg('top:-18px;left:30px',80,14,star(8,7,5,YL)+ci(24,5,1.200,'#fff4c2')+star(40,8,3,AG)+ci(54,4,1.200,'#fff4c2')+star(70,7,5,YL))+svg('bottom:-18px;left:30px',70,14,ci(6,7,1.200,AG)+star(22,7,4,YL)+ci(38,5,1.200,'#fff4c2')+star(56,7,3,AG))
 +svg('bottom:-17px;right:10px',50,12,star(8,6,4,YL)+ci(24,6,1.200,AG)+star(40,6,3,YL)))
# 93 Dinosaur
DG,DG2,DG3='#6fae4a','#4a8a34','#f08a24'
plates=''.join(p(f'M{x} 16L{x+w*.15} {16-h*.7}L{x+w/2} {16-h}L{x+w*.85} {16-h*.7}L{x+w} 16Z',DG3 if k%2 else '#e2603a') for k,(x,w,h) in enumerate(((0,12,7),(14,14,10),(30,16,13),(48,18,16),(68,16,13),(86,14,10),(102,12,7))))
dhead=st('M36 44C30 34 26 28 22 22',DG,12)+p('M2 16C2 8 10 4 20 5C28 6 32 12 30 20C28 26 20 27 12 25C6 24 2 21 2 16Z',DG)+ci(18,12,2,'#2b2b3a')+ci(5,14,.9,DG2)+st('M4 20C8 22 12 22 15 21',DG2,1.300)+p('M8 21.500L9.500 24L11 22Z','#fff')
dtail=p('M0 8C12 6 24 12 34 24C22 22 10 22 0 22Z',DG)+p('M24 13L30 6L30 18Z',DG3)+p('M14 9L18 2L20 11Z',DG3)
foot=lambda x,y: g(x,y,0,el(4,8,3.500,4,DG2)+el(0,2.500,1.500,2.500,DG2,-20)+el(4,1.500,1.500,2.500,DG2)+el(8,2.500,1.500,2.500,DG2,20))
egg=el(8,10,7.800,9.800,'#a89a78')+el(8,10,7,9,'#f3e6c4')+ci(6,8,1.300,DG)+ci(10,13,1.500,DG)+ci(9,5,1,DG)
bone=rc(4,4,22,3.500,'#cdbf9c',1.700)+''.join(ci(x,y,2.600,'#cdbf9c') for x,y in ((3,3.500),(3,8),(27,3.500),(27,8)))
add('dino','Dinosaur','Uncommon',ring('ff-dino',DG,6)+f'\n.f-ff-dino{{margin:0 32px}}',
 svg('left:-36px;top:-6px',40,48,dhead)+svg('top:-20px;left:30px',114,16,plates)+RG+svg('right:-34px;top:20px',34,26,dtail)
 +svg('bottom:-19px;left:20px',60,13,foot(2,0)+foot(22,1)+foot(42,0))+svg('bottom:-20px;right:6px',16,20,egg)+svg('bottom:-17px;right:30px;transform:rotate(-8deg)',30,12,bone))
# 94 Coffee
CB,CM='#7a5233','#c8693a'
mug=st('M22 8H27C31 8 31 15 27 15H22',CM,3)+p('M2 4H22V16C22 19 20 20 17 20H7C4 20 2 19 2 16Z',CM)+el(12,4.500,10,2.500,'#5b3a2e')+st('M8 1C6 -2 10 -4 8 -7M14 1C12 -2 16 -4 14 -7','#b9b3a8',1.400)
mug=g(0,8,0,mug)
bean=lambda x,y,a: g(x,y,a,el(0,0,5,3.400,CB)+st('M-4 0C-2 -1.500 2 1.500 4 0','#c79a6b',1))
cup=p('M3 5H17L15 22H5Z','#eeeadf')+p('M3.700 10H16.300L15.600 16H4.400Z',CB)+rc(1,2,18,3.500,'#55556a',1.500)+rc(5,0,10,2.500,'#55556a',1)
add('coffee','Coffee','Uncommon',ring('ff-coffee',CB,6)+f'\n.f-ff-coffee{{margin-left:40px}}\n.f-ff-coffee .gl{{inset:-2.500px;border:1.500px solid #e8c79a;border-radius:13.500px}}',
 RG+'<span class="dec gl"></span>'+svg('left:-44px;top:2px',46,50,f'<g transform="translate(0 4) scale(1.55)">{mug}</g>')+svg('bottom:-20px;right:0',20,22,cup)
 +svg('top:-18px;right:6px',64,14,bean(7,7,-25)+bean(22,8,20)+bean(37,6,-40)+bean(54,8,10))+svg('bottom:-18px;left:10px',64,14,bean(7,7,25)+bean(23,6,-15)+bean(39,8,40)+bean(55,7,-20))
 +svg('top:-18px;left:6px',30,12,p('M8 3C6 0 2 1 2 4C2 7 8 10 8 10C8 10 14 7 14 4C14 1 10 0 8 3Z','#e8c79a')))
# 95 Skate park
board=st('M4 3C7 8 10 8 14 8H46C50 8 53 8 56 3','#e2483d',4)+rc(12,10,6,2,'#8a93a0')+rc(42,10,6,2,'#8a93a0')+ci(15,13,3.200,YL)+ci(45,13,3.200,YL)+ci(15,13,1.200,'#c98f12')+ci(45,13,1.200,'#c98f12')
can=rc(2,6,10,15,'#3fd6e6',2)+rc(2,10,10,4,'#f2efe6')+rc(4,3,6,3.500,'#8a93a0',1)+rc(6,0,3,3,'#55556a',1)+ci(15,2,1,'#f08fb5')+ci(18,4,1.200,'#f08fb5')+ci(17,0,.9,'#f08fb5')
cone=p('M6 2H10L14 17H2Z','#f08a24')+p('M4.700 8H11.300L12.400 12H3.600Z','#fff')+rc(0,16,16,3,'#f08a24',1)
arrow=p('M0 5H16V0L26 8L16 16V11H0Z','#f08fb5')+p('M2 7H18V4.500L23 8L18 11.500V9H2Z','#fbd5de')
add('skate','Skate park','Uncommon',ring('ff-skate','#55556a',5)+f'\n.f-ff-skate .gl{{inset:-6.500px;border:1.500px dashed #3fd6e6;border-radius:17.500px}}',
 RG+'<span class="dec gl"></span>'+svg('bottom:-20px;left:6px',60,17,board)+svg('top:-20px;right:0',20,22,can)+svg('bottom:-20px;right:4px',16,19,cone)+svg('top:-20px;left:0',26,16,arrow)
 +svg('top:-18px;left:36px',60,14,star(8,7,6,YL,.45,5)+p('M30 0L24 8H29L26 14L36 5H31L34 0Z','#3fd6e6')+star(52,7,5,'#f08fb5',.45,5))+svg('bottom:-17px;right:30px',40,14,star(8,7,5,'#3fd6e6',.45,5)+star(28,7,4,YL,.45,5)))
# 96 Tiki beach
SN,TL='#e3c27a','#2bb3a3'
palm=st('M20 70C16 50 18 30 22 16','#a8744a',6)+''.join(rc(15.500+k*.4,24+k*9,7,1.500,'#7a5233') for k in range(5))+''.join(g(22,16,a,p(f'M0 0C{L*.3} -7 {L*.8} -6 {L} 0C{L*.7} 0 {L*.3} 2 0 0Z',c)) for a,L,c in ((-160,20,'#2f7d5b'),(-120,18,'#49b369'),(-60,19,'#2f7d5b'),(-20,20,'#49b369'),(20,17,'#2f7d5b'),(160,17,'#49b369')))+ci(20,18,2.500,'#7a5233')+ci(24,19,2.500,'#8a5a3a')
sun=star(11,11,11,'#f08a24',.62,12)+ci(11,11,7,YL)
surf=g(0,0,0,p('M0 6C10 0 40 0 54 6C40 12 10 12 0 6Z','#3f8fd0')+p('M4 5.200C16 3 38 3 50 5.200V6.800C38 9 16 9 4 6.800Z','#fff')+rc(8,5.300,38,1.400,'#e2483d')+p('M14 10L18 15L22 10Z','#2a4fa3'))
tiki=rc(2,0,14,22,'#a8744a',3)+rc(4,3,10,2,'#7a5233')+rc(4,7,4,3,'#2b2b3a',1)+rc(10,7,4,3,'#2b2b3a',1)+rc(8,10,2,4,'#7a5233')+rc(4,15,10,4,'#2b2b3a',1)+''.join(rc(5+k*3,15,2,2,'#fff') for k in range(3))
bball=ci(9,9,8.500,'#fff')+p('M9 9L9 .5A8.500 8.500 0 0 1 16.400 4.800Z','#e2483d')+p('M9 9L16.400 13.200A8.500 8.500 0 0 1 9 17.500Z',YL)+p('M9 9L1.600 13.200A8.500 8.500 0 0 1 1.600 4.800Z','#3f8fd0')+ci(9,9,1.500,'#fff')
add('tiki','Tiki beach','Rare',ring('ff-tiki',SN,6)+f'\n.f-ff-tiki{{margin-left:32px}}\n.f-ff-tiki .gl{{inset:-2.500px;border:1.500px solid {TL};border-radius:13.500px}}',
 svg('left:-40px;top:-10px',44,70,palm)+RG+'<span class="dec gl"></span>'+svg('top:-20px;right:-6px',22,22,sun)+svg('bottom:-18px;right:6px',54,15,surf)+svg('bottom:-20px;left:10px',18,22,tiki)
 +svg('top:-19px;left:30px',18,18,bball)+svg('bottom:-16px;left:40px',70,10,wv(TL))+svg('top:-16px;right:30px',70,10,wv('#3f8fd0')))
# 97 Birthday
BNT='<path d="M0 1.500H48" stroke="#8a93a0" stroke-width="1"/><path d="M1 2L6 11L11 2Z" fill="#e2483d"/><path d="M13 2L18 11L23 2Z" fill="#f6c445"/><path d="M25 2L30 11L35 2Z" fill="#3f8fd0"/><path d="M37 2L42 11L47 2Z" fill="#49b369"/>'
cake=rc(0,20,28,2.500,'#b9c4d0',1)+rc(3,10,22,10,'#f6b8c8',2)+p('M3 10H25V13C23 16 21 16 19.500 13C18 16 16 16 14 13C12 16 10 16 8.500 13C7 16 5 16 3 13Z','#fff')+''.join(rc(7+k*6,4,2,6,c,.8)+p(f'M{8+k*6} 0C{9.500+k*6} 2 {9+k*6} 3.500 {8+k*6} 4C{7+k*6} 3.500 {6.500+k*6} 2 {8+k*6} 0Z','#f08a24') for k,c in enumerate(('#3f8fd0','#f6c445','#49b369')))
balloon=lambda x,y,c: el(x,y,7,9,c)+p(f'M{x-2} {y+10.500}L{x} {y+8}L{x+2} {y+10.500}Z',c)+el(x-2.500,y-3.500,1.500,2.500,'#ffffff80',-20)
balloons=st('M9 22C8 40 14 50 12 66M22 16C22 36 16 50 14 66M30 26C28 42 18 52 16 66','#8a93a0',1)+balloon(9,11,'#e2483d')+balloon(22,9,'#3f8fd0')+balloon(30,18,YL)
gift=rc(1,6,18,13,'#8b5bd6',1.500)+rc(0,4,20,4,'#6b3fa0',1)+rc(8.500,4,3,15,YL)+p('M10 4C6 -1 2 1 4 4ZM10 4C14 -1 18 1 16 4Z',YL)
phat=p('M9 0L17 18H1Z','#3f8fd0')+p('M6.300 6H11.700L13.500 10H4.500Z',YL)+p('M3.200 13H14.800L16 16H2Z','#e2483d')+ci(9,1.500,2.500,'#f08fb5')
conf=''.join(g(x,y,a,rc(-2.500,-1,5,2,c,1)) for x,y,a,c in ((6,6,30,'#e2483d'),(20,9,-40,'#3f8fd0'),(34,5,70,YL),(48,9,10,'#49b369'),(62,6,-25,'#8b5bd6')))
add('bday','Birthday','Rare',ring('ff-bday','#f08fb5',5)+f'\n.f-ff-bday{{margin-right:34px}}\n.f-ff-bday .bn{{left:40px;right:16px;top:-17px;height:12px;background:{uri(48,12,BNT)} round no-repeat}}',
 RG+'<span class="dec bn"></span>'+svg('top:-20px;left:0',28,23,cake)+svg('right:-40px;top:-8px',40,68,balloons)+svg('bottom:-20px;left:4px',20,20,gift)+svg('bottom:-20px;right:6px;transform:rotate(12deg)',18,18,phat)
 +svg('bottom:-17px;left:34px',70,14,conf)+svg('bottom:-17px;right:34px',70,14,conf))
# 98 Koi pond
KW,KO='#f6f1e6','#f0703a'
koi=(p('M40 9L50 3C48 7 48 11 50 15Z',KO)+f'<path d="M2 9C6 2 20 1 30 5C36 7 40 9 40 9C40 9 36 11 30 13C20 17 6 16 2 9Z" fill="{KW}" stroke="#c9bfa8" stroke-width=".9"/>'+p('M6 5C10 3 14 3 16 6C14 9 9 9 6 5ZM22 4.500C27 5 30 8 28 12C24 12 21 8 22 4.500Z',KO)
 +p('M14 3L20 0L20 4Z',KO)+p('M14 15L20 18L20 14Z',KW)+ci(6,8,1.100,'#2b2b3a'))
lotus=''.join(g(10,14,a,p('M0 0C-4 -5 -3 -10 0 -13C3 -10 4 -5 0 0Z',c)) for a,c in ((-60,'#f08fb5'),(60,'#f08fb5'),(-30,'#f6b8c8'),(30,'#f6b8c8'),(0,'#fbd5de')))
rip=lambda x,y,r: f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r*.4}" fill="none" stroke="#8ec5ee" stroke-width="1.300"/>'
add('koi','Koi pond','Epic',ring('ff-koi','#3f8fd0',6)+f'\n.f-ff-koi .gl{{inset:-2.500px;border:1.500px solid #bfe3fb;border-radius:13.500px}}\n.f-ff-koi .go{{inset:-8.500px;border:1.500px solid #bfe3fb;border-radius:19.500px}}',
 RG+'<span class="dec gl"></span><span class="dec go"></span>'+svg('top:-20px;left:0',52,18,koi)+svg('bottom:-20px;right:0;transform:scaleX(-1)',52,18,koi.replace(KO,'#f6c445'))
 +svg('top:-20px;right:0',44,20,g(0,4,0,pad(8,'#49b369'))+g(18,0,0,pad(6,'#2f7d5b'))+g(26,3,0,lotus))+svg('bottom:-20px;left:0',44,20,g(26,4,0,pad(8,'#2f7d5b'))+g(12,8,0,pad(6,'#49b369'))+g(-2,3,0,lotus))
 +svg('top:-16px;left:60px',60,12,rip(14,6,12)+rip(14,6,6)+rip(44,7,8))+svg('bottom:-16px;right:60px',60,12,rip(14,6,8)+rip(42,6,12)+rip(42,6,6)))
# 99 Hoops
HW,HO='#d9a05a','#f0703a'
hoop=rc(4,0,26,15,'#f6f1e6',1.500)+rc(4,0,26,15,'none',1.500,' stroke="#8a93a0" stroke-width="1.200"')+rc(12,5,10,7,'none',0,' stroke="#e2483d" stroke-width="1.400"')+rc(9,13,16,2.200,HO,1)+st('M10 15L12 23M14 15L15 23M17 15V23M20 15L19 23M24 15L22 23M11 19H23','#b9c4d0',1)
bball_=lambda x,y,r: ci(x,y,r,HO)+st(f'M{x-r} {y}H{x+r}M{x} {y-r}V{y+r}M{x-r*.7} {y-r*.7}C{x-r*.2} {y-r*.3} {x-r*.2} {y+r*.3} {x-r*.7} {y+r*.7}M{x+r*.7} {y-r*.7}C{x+r*.2} {y-r*.3} {x+r*.2} {y+r*.3} {x+r*.7} {y+r*.7}','#5b2a18',1)
jersey=p('M4 0H8C8 3 12 3 12 0H16L19 6L16 8V20H4V8L1 6Z','#e2483d')+rc(8,9,1.800,7,'#fff')+rc(11,9,1.800,7,'#fff')
whistle=rc(0,3,12,5,'#8a93a0',1)+ci(15,8,6,'#b9c4d0')+ci(15,8,2.200,'#55556a')+rc(4,0,3,3,'#8a93a0')
add('hoops','Hoops','Uncommon',ring('ff-hoops',HW,6,'border-radius:8px')+f'\n.f-ff-hoops{{border-radius:3px}}\n.f-ff-hoops .gl{{inset:-3px;border:1.500px solid #fff;border-radius:5px}}',
 RG+'<span class="dec gl"></span>'+svg('top:-19px;right:6px',34,24,hoop)+svg('top:-19px;left:0',20,20,bball_(10,10,9))+svg('bottom:-20px;left:4px',20,20,jersey)+svg('bottom:-18px;right:6px',22,15,whistle)
 +svg('top:-16px;left:30px',50,12,st('M2 10C14 0 30 0 46 8','#8a93a0',1.300)+ci(47,9,1.500,HO))+svg('bottom:-17px;right:40px',52,14,bball_(8,7,6)+star(26,7,5,YL,.45,5)+star(42,7,4,HO,.45,5)))
# 100 Disco
DM,DV,DC='#f25fc3','#8b5bd6','#3fd6e6'
dball=rc(10.500,0,1.200,5,'#8a93a0')+ci(11,14,9.500,'#b9c4d0')+st('M2 11H20M1.500 15H20.500M3.500 19H18.500M7 5.500C4 10 4 18 7 22.500M15 5.500C18 10 18 18 15 22.500M11 4.500V23.500','#8a93a0',.9)+rc(5,8,2.800,2.800,'#fff')+rc(12,12,2.800,2.800,'#fff')+rc(8,16,2.600,2.600,'#eef2f5')+rc(15,8,2.400,2.400,'#eef2f5')
TILE=''.join(f'<rect x="{k*10}" y="0" width="9" height="8" rx="1.500" fill="{c}"/>' for k,c in enumerate((DM,YL,DC,DV,'#49b369')))
vinyl=ci(10,10,9.500,'#3d3d4a')+donut(10,10,7,6.300,'#6b6b7a')+donut(10,10,5,4.400,'#6b6b7a')+ci(10,10,3,DM)+ci(10,10,.9,'#fff')
note=lambda x,y,c: g(x,y,0,f'<ellipse cx="0" cy="0" rx="3" ry="2.300" transform="rotate(-20)" fill="{c}"/><rect x="2.200" y="-10" width="1.300" height="10" fill="{c}"/><path d="M3.500 -10C6.500 -8.500 7.500 -6 6 -3.500C6.500 -6 5 -7 3.500 -7.500Z" fill="{c}"/>')
add('disco','Disco','Legendary',f'.f-ff-disco .rg{{inset:-5px;padding:6px;border-radius:17px;background:linear-gradient(90deg,{DM},{DV},{DC},{DV},{DM});{MASK}}}\n.f-ff-disco .gl{{inset:-7.500px;border:1.500px solid {YL};border-radius:19.500px}}\n.f-ff-disco .tl{{left:50px;right:50px;bottom:-18px;height:8px;background:{uri(50,8,TILE)} round no-repeat}}',
 RG+'<span class="dec gl"></span><span class="dec tl"></span>'+svg('top:-20px;left:2px',22,26,dball)+svg('top:-20px;right:2px',22,26,dball)+svg('bottom:-20px;left:4px',20,20,vinyl)+svg('bottom:-20px;right:4px',20,20,vinyl.replace(DM,DC))
 +svg('top:-19px;left:32px',80,16,star(8,8,7,YL)+star(26,6,4,DM)+note(42,13,DC)+star(58,8,5,DV)+star(74,6,3.500,YL))+svg('top:-19px;right:32px',80,16,star(6,6,3.500,YL)+star(22,8,5,DC)+note(38,13,DM)+star(54,6,4,DV)+star(72,8,7,YL)))
FRAMES=[fit(x) for x in F]
if __name__=='__main__': build('F6',76,FRAMES,'Batch 7: 25 new (76 to 100)','Your eight themes plus 17 more. Mostly flat, with paper cut-out (77, 86), doodle (81), pixel (84), line art (85) and art deco (88). All within 20px above and below the row. Light on top, dark below.')
