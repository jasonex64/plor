from flat_f import *
from flat_a import flame
from flat_b import pine, pad
from styles_1 import dia
# Frames 101 to 125: 25 more, all flat, drawn to stay within 20px above and below the row.
H=[]
def addh(i,name,tier,css,dec): H.append(dict(id='fh-'+i,no=str(101+len(H)),name=name,tier=tier,css=css,dec=dec))
def gl(i,c,d=2.500,w=1.500): return f'\n.f-fh-{i} .gl{{inset:-{d}px;border:{w}px solid {c};border-radius:{11+d}px}}'
GLS='<span class="dec gl"></span>'
INK='#2b2b3a'; WH='#fff'
cloud=lambda x,y,s,c: g(x,y,0,f'<g transform="scale({s})">'+ci(6,8,5,c)+ci(13,6,6,c)+ci(20,8,5,c)+rc(4,7,18,6,c,3)+'</g>')
bub=lambda x,y,r,c: f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="{c}" stroke-width="1.300"/>'
grass=lambda n,c,c2: ''.join(p(f'M{k*7} 10L{k*7+2} {2+(k%3)*2}L{k*7+4} 10Z',c if k%2 else c2) for k in range(n))

# 101 Rocket launch
RN,RR,RB='#2f3f7a','#e2483d','#dfe6f0'
rocket=g(0,0,0,p('M10 0C15 4 16 10 15 15H5C4 10 5 4 10 0Z',RB)+p('M10 0C12.500 2 13.800 4 14.500 6H5.500C6.200 4 7.500 2 10 0Z',RR)+ci(10,9.500,2.300,'#3f8fd0')+p('M5 12L1 18H5ZM15 12L19 18H15Z',RR)+p('M7 15H13L10 21Z',YL)+p('M8.500 15H11.500L10 18.500Z','#f08a24'))
planet=ci(11,10,7,'#f0a04a')+p('M5 8C8 6.500 13 6.500 17 8.500C13 8 8 8 5 9.500Z','#d97a2a')+f'<ellipse cx="11" cy="10" rx="11" ry="3" fill="none" stroke="#f6dc8a" stroke-width="1.500" transform="rotate(-18 11 10)"/>'
moon=ci(9,9,8,'#c5cfdd')+ci(6,7,2,'#9aa6b8')+ci(11,11,1.600,'#9aa6b8')+ci(11,5,1.100,'#9aa6b8')
addh('rocket','Rocket launch','Rare',ring('fh-rocket',RN,5)+gl('rocket','#7c8fd6'),
 RG+GLS+svg('top:-20px;right:10px',20,21,rocket)+svg('top:-19px;left:4px',24,20,planet)+svg('bottom:-19px;right:6px',18,18,moon)
 +svg('bottom:-18px;left:4px',64,16,cloud(0,2,1,'#c5cfdd')+cloud(22,5,.8,'#aab6c8')+cloud(40,3,.9,'#c5cfdd'))
 +svg('top:-18px;left:36px',70,14,star(6,7,5,YL)+star(24,4,3,'#f6dc8a')+star(40,9,4,'#7c8fd6')+star(58,5,3,YL))+svg('top:-18px;right:38px',60,14,star(6,5,3,YL)+star(22,9,4.500,'#f6dc8a')+star(42,5,3,'#7c8fd6'))
 +svg('bottom:-17px;right:34px',50,12,star(6,6,4,YL)+star(24,5,3,'#7c8fd6')+star(40,7,4,'#f6dc8a')))

# 102 Bubble tea
BT,BM,BP='#c79a6b','#f3e2c8','#4a2e22'
cup=lambda c: p('M2 5H18L16 20H4Z',c)+rc(1,3,18,3,'#f6f1e6',1.500)+rc(11,-1,2,9,'#f08fb5',1)+''.join(ci(x,y,1.600,BP) for x,y in ((6,17),(10,18),(14,17),(8,14.500),(12,14.500)))
pearls=''.join(f'<circle cx="{5+k*10}" cy="5" r="3.600" fill="{BP}"/><circle cx="{4+k*10}" cy="4" r="1" fill="#8a6a5a"/>' for k in range(5))
addh('boba','Bubble tea','Uncommon',ring('fh-boba',BT,5)+gl('boba',BM)+f'\n.f-fh-boba .pl{{left:40px;right:40px;bottom:-15px;height:10px;background:{uri(50,10,pearls)} round no-repeat}}',
 RG+GLS+'<span class="dec pl"></span>'+svg('top:-20px;left:4px',20,21,cup(BM))+svg('top:-20px;left:28px',20,21,cup('#f6c9d8'))+svg('top:-20px;right:6px',20,21,cup('#cfe6c0'))
 +svg('bottom:-19px;left:6px',26,16,p('M2 14C2 6 8 2 13 2C18 2 24 6 24 14Z','#6fae4a')+st('M13 2V14M13 8L7 5M13 10L19 6','#3f7a3a',1.200))+svg('bottom:-19px;right:6px',26,16,ci(8,9,6,'#f6c445')+ci(8,9,3.500,'#fbe7a8')+ci(19,10,5,'#f08a5a')+ci(19,10,2.800,'#fbd0b8')))

# 103 Pizza
PZ,PC,PR_,PG='#e2a04a','#f6d06a','#c8362f','#49b369'
slice_=lambda a=0: g(12,10,a,p('M-11 -8C-4 -11 4 -11 11 -8L0 10Z',PC)+st('M-11 -8C-4 -11 4 -11 11 -8',PZ,3.200)+ci(-3,-3,2.200,PR_)+ci(4,-2,2.200,PR_)+ci(0,3,1.800,PR_)+rc(-6,0,2.400,1.200,PG,.6))
pep=''.join(f'<circle cx="{8+k*16}" cy="5" r="4" fill="{PR_}"/><circle cx="{7+k*16}" cy="4" r="1" fill="#e2675f"/>' for k in range(3))+''.join(f'<rect x="{15+k*16}" y="4" width="3.500" height="1.600" rx=".8" fill="{PG}"/>' for k in range(3))
basil=p('M1 7C5 0 13 0 17 7C13 13 5 13 1 7Z',PG)+st('M2 7H16','#2f7d3f',1)
addh('pizza','Pizza','Uncommon',ring('fh-pizza',PZ,6)+gl('pizza',PC,1.500)+f'\n.f-fh-pizza .pp{{left:46px;right:46px;bottom:-15px;height:10px;background:{uri(48,10,pep)} round no-repeat}}',
 RG+GLS+'<span class="dec pp"></span>'+svg('top:-19px;left:2px',24,20,slice_())+svg('top:-19px;right:2px',24,20,slice_())
 +svg('bottom:-19px;left:6px',36,16,basil+g(18,2,0,basil))+svg('bottom:-19px;right:6px',36,16,ci(8,8,6.500,'#f6f1e6')+ci(8,8,3,'#e9dfc8')+el(24,9,7,5,'#6b3a2a')+el(24,8,4.500,2.500,'#8a5a3a'))
 +svg('top:-16px;left:34px',60,12,''.join(ci(6+k*18,6,3,PR_) for k in range(3))+''.join(rc(13+k*18,5,4,1.600,PG,.8) for k in range(3))))

# 104 Lighthouse
LB,LR_,LW='#3f6f9a','#e2483d','#f6f1e6'
tower=p('M7 6H13L15 21H5Z',LW)+p('M6.300 10H13.700L14.200 13.500H5.800Z',LR_)+p('M5.500 17H14.500L15 21H5Z',LR_)+rc(6,2.500,8,4,INK,1)+rc(8,3.300,4,2.400,YL)+p('M5 2.500L10 -1L15 2.500Z',LR_)
beam=p('M0 4L40 0V12L0 8Z','#f6dc8a')
gull=lambda x,y,s=1: st(f'M{x} {y}C{x+2*s} {y-3*s} {x+4*s} {y-3*s} {x+5*s} {y}C{x+6*s} {y-3*s} {x+8*s} {y-3*s} {x+10*s} {y}','#55556a',1.400)
boat=p('M2 9H24L20 15H6Z','#8a5a3a')+rc(12,1,1.400,9,INK)+p('M14 2L22 8H14Z',LW)+p('M11.500 3L5 8H11.500Z','#e2483d')
addh('light','Lighthouse','Rare',ring('fh-light',LB,5)+gl('light','#bfe3fb'),
 svg('top:-20px;left:26px;opacity:.55',44,12,beam)+RG+GLS+svg('top:-20px;left:6px',20,22,tower)+svg('bottom:-19px;left:2px',40,12,p('M0 12C4 4 12 2 18 6C24 2 34 4 40 12Z','#7a7a86'))
 +svg('top:-16px;right:30px',60,12,gull(4,8)+gull(24,5,.8)+gull(42,9,.9))+svg('top:-19px;right:2px',24,18,cloud(0,2,.9,'#c5d6e6'))
 +svg('bottom:-18px;right:8px',26,16,boat)+svg('bottom:-17px;left:50px',70,10,wv(LB))+svg('bottom:-12px;left:66px',70,10,wv('#bfe3fb'))+svg('bottom:-17px;right:44px',70,10,wv(LB)))

# 105 Railway
RW,RT,RS='#55556a','#8a5a3a','#b9c4d0'
TRACK=f'<rect x="0" y="2" width="20" height="1.600" fill="{RS}"/><rect x="0" y="8" width="20" height="1.600" fill="{RS}"/><rect x="3" y="0" width="3.500" height="12" rx="1" fill="{RT}"/><rect x="13" y="0" width="3.500" height="12" rx="1" fill="{RT}"/>'
loco=rc(2,8,20,8,'#e2483d',2)+rc(14,2,9,14,'#c8362f',2)+rc(16,4,5,5,'#bfe3fb',1)+rc(5,3,4,6,INK,1)+rc(4,2,6,2,INK,1)+p('M0 16H4L2 19Z',INK)+ci(7,17,3,INK)+ci(7,17,1.200,RS)+ci(18,17,3,INK)+ci(18,17,1.200,RS)+rc(1,12,3,2,YL,1)
wagon=lambda c: rc(1,6,20,10,c,2)+rc(4,8,5,4,'#fff8dc',1)+rc(12,8,5,4,'#fff8dc',1)+ci(6,17,2.600,INK)+ci(16,17,2.600,INK)+rc(-2,13,4,1.500,INK)
signal=rc(4,4,2,16,RW)+rc(1,0,8,9,INK,2)+ci(5,2.800,1.800,'#e2483d')+ci(5,6.400,1.800,'#49b369')
addh('rail','Railway','Uncommon',ring('fh-rail',RW,5)+f'\n.f-fh-rail .tk{{left:10px;right:10px;bottom:-17px;height:12px;background:{uri(20,12,TRACK)} round no-repeat}}',
 RG+'<span class="dec tk"></span>'+svg('top:-20px;left:6px',26,20,loco)+svg('top:-20px;left:34px',22,20,wagon('#3f8fd0'))+svg('top:-20px;left:58px',22,20,wagon('#f6c445'))
 +svg('top:-20px;right:8px',10,20,signal)+svg('top:-19px;right:26px',44,14,cloud(0,3,.7,RS)+cloud(20,0,.9,'#dfe6f0')))

# 106 Polaroid
PD,PK='#d9d4c7','#3d3d4a'
photo=lambda x,y,a,c,body: g(x,y,a,rc(-8,-9,16,18,'#fbf8ef',1.500)+rc(-8,-9,16,18,'none',1.500,' stroke="#c9c2ae" stroke-width=".7"')+rc(-6,-7,12,10,c,.8)+body)
ph1=photo(10,10,-8,'#bfe3fb',ci(3,-4,2,YL)+p('M-6 3L-2 -2L1 1L3 -1L6 3Z','#49b369'))
ph2=photo(10,10,7,'#f6c9d8',p('M0 1C-4 -3 -4 -6 -1.500 -6C-.5 -6 0 -5 0 -5C0 -5 .5 -6 1.500 -6C4 -6 4 -3 0 1Z','#e2483d'))
ph3=photo(10,10,-5,'#cfe6c0',ci(0,-2,3,'#f08a24')+star(0,-2,5,'#f6c445',.6,8))
camera=rc(1,5,24,14,PK,3)+rc(7,2,8,4,PK,1.500)+ci(13,12,5.500,'#b9c4d0')+ci(13,12,3.500,'#3f8fd0')+ci(12,11,1,WH)+rc(19,7,3.500,2.200,YL,1)
addh('polaroid','Polaroid','Uncommon',ring('fh-polaroid',PD,6)+gl('polaroid','#b0a890',1.500,1),
 RG+GLS+svg('top:-20px;left:2px',20,21,ph1)+svg('top:-20px;left:24px',20,21,ph2)+svg('top:-20px;right:6px',26,20,camera)
 +svg('bottom:-20px;right:4px',20,21,ph3)+svg('bottom:-20px;right:28px',20,21,ph1.replace('#bfe3fb','#fbe7a8'))
 +svg('bottom:-17px;left:6px',60,14,g(0,2,0,rc(0,2,22,8,'#f6c445',2)+rc(2,0,5,4,INK,1)+rc(15,0,5,4,INK,1))+star(34,7,5,YL,.3,4)+star(50,6,3.500,'#f08fb5',.3,4)))

# 107 Vinyl
VK,VR='#3d3d4a','#e2483d'
rec=lambda c: ci(10,10,9.500,VK)+donut(10,10,7.500,6.900,'#6b6b7a')+donut(10,10,5.600,5,'#6b6b7a')+ci(10,10,3.400,c)+ci(10,10,.9,WH)
EQ=''.join(f'<rect x="{k*6}" y="{12-h}" width="4" height="{h}" rx="1" fill="{c}"/>' for k,(h,c) in enumerate(((5,'#49b369'),(9,'#f6c445'),(12,VR),(7,'#f6c445'),(10,VR),(4,'#49b369'),(8,'#f6c445'),(6,'#49b369'))))
note2=lambda x,y,c: g(x,y,0,f'<ellipse cx="0" cy="0" rx="3" ry="2.300" transform="rotate(-20)" fill="{c}"/><rect x="2.200" y="-10" width="1.300" height="10" fill="{c}"/><path d="M3.500 -10C6.500 -8.500 7.500 -6 6 -3.500C6.500 -6 5 -7 3.500 -7.500Z" fill="{c}"/>')
arm=st('M2 2L14 12','#b9c4d0',2)+ci(2,2,2.500,'#8a93a0')+rc(12,10,6,4,VR,1)
addh('vinyl','Vinyl','Rare',ring('fh-vinyl',VK,5)+gl('vinyl',VR,2.500,1.500)+f'\n.f-fh-vinyl .eq{{left:60px;right:60px;bottom:-17px;height:12px;background:{uri(48,12,EQ)} round no-repeat}}',
 RG+GLS+'<span class="dec eq"></span>'+svg('top:-20px;left:4px',20,20,rec(VR))+svg('top:-20px;right:4px',20,20,rec('#f6c445'))+svg('top:-18px;right:26px',20,16,arm)
 +svg('bottom:-20px;left:4px',20,20,rec('#3f8fd0'))+svg('bottom:-20px;right:4px',20,20,rec('#49b369'))
 +svg('top:-19px;left:30px',70,16,note2(8,13,VR)+note2(26,12,'#f6c445')+note2(44,14,'#3f8fd0')+note2(60,12,VR)))

# 108 Volcano
VB,VL,VL2,VA='#5a3a32','#f0541e','#f6a01e','#8a8a94'
cone=p('M0 20L10 4H20L30 20Z',VB)+p('M10 4H20L18 8L15 6L13 9L11 7Z',VL)+p('M14 6L15 14L17 8Z',VL2)+p('M13 4C12 0 16 -1 15 3Z',VL2)
drip=p('M0 0H60V3C56 3 56 9 52 9S48 3 44 3S40 6 36 6S32 3 28 3S24 11 20 11S16 3 12 3S8 7 4 7S2 3 0 3Z',VL)
rock=lambda x,y,s: g(x,y,0,p(f'M0 {6*s}L{2*s} {1*s}L{6*s} 0L{9*s} {3*s}L{10*s} {6*s}Z','#6b4a42'))
addh('volcano','Volcano','Epic',ring('fh-volcano',VB,6)+gl('volcano',VL,1.500,1.500)+f'\n.f-fh-volcano .dr{{left:30px;right:30px;bottom:-14px;height:11px;background:{uri(60,11,drip)} round no-repeat}}',
 RG+GLS+'<span class="dec dr"></span>'+svg('top:-20px;left:4px',30,20,cone)+svg('top:-20px;right:4px',30,20,cone)
 +svg('top:-20px;left:38px',60,16,cloud(0,2,.8,VA)+cloud(22,5,.6,'#b0b0ba')+ci(48,10,1.600,VL2)+ci(54,5,1.200,VL)+ci(42,13,1.200,VL))
 +svg('top:-20px;right:38px',60,16,ci(6,10,1.600,VL2)+ci(12,4,1.200,VL)+ci(18,12,1.200,VL2)+cloud(26,4,.6,'#b0b0ba')+cloud(40,2,.8,VA))
 +svg('bottom:-19px;left:2px',26,14,rock(0,6,1.200)+rock(12,8,.9)+g(8,0,0,f'<g transform="scale(.36)">{flame()}</g>'))+svg('bottom:-19px;right:2px',26,14,rock(2,8,.9)+rock(12,6,1.200)+g(4,0,0,f'<g transform="scale(.36)">{flame()}</g>')))

# 109 Jellyfish
JP,JV,JC='#f08fd6','#8b6bf0','#7fe0f0'
jelly=lambda c,c2: p('M2 10C2 4 6 0 11 0C16 0 20 4 20 10Z',c)+p('M5 8C5 5 7 3 10 2.500',c2).replace('fill="','fill="none" stroke-width="1.300" stroke-linecap="round" stroke="')+''.join(st(f'M{5+k*4} 10C{3+k*4} 13 {7+k*4} 15 {5+k*4} 19',c,1.500) for k in range(4))
addh('jelly','Jellyfish','Epic',f'.f-fh-jelly .rg{{inset:-5px;padding:6px;border-radius:17px;background:linear-gradient(90deg,{JV},{JP},{JC},{JP},{JV});{MASK}}}'+gl('jelly',JC,7.500,1.500),
 RG+GLS+svg('top:-20px;left:4px',22,20,jelly(JP,'#fbd0ee'))+svg('top:-20px;left:30px;opacity:.8',22,20,g(3,3,0,f'<g transform="scale(.75)">{jelly(JC,WH)}</g>'))+svg('top:-20px;right:4px',22,20,jelly(JV,'#cfc2fb'))
 +svg('bottom:-20px;right:30px',22,20,jelly(JP,'#fbd0ee'))+svg('bottom:-20px;left:8px;opacity:.8',22,20,g(3,2,0,f'<g transform="scale(.8)">{jelly(JC,WH)}</g>'))
 +svg('top:-18px;right:34px',60,14,bub(6,8,3.500,JC)+bub(20,4,2,JV)+bub(34,9,3,JP)+bub(50,5,2.200,JC))+svg('bottom:-18px;left:38px',70,14,bub(6,6,2.500,JP)+bub(22,9,3.500,JC)+bub(40,5,2,JV)+bub(58,8,3,JC))
 +svg('bottom:-19px;right:4px',20,18,st('M6 18C2 12 10 8 6 2',JV,2.200)+st('M14 18C18 13 10 9 14 4','#49b3a0',2.200)))

# 110 Butterfly garden
BG,BG2='#6fae4a','#3f7a3a'
bfly=lambda c,c2: g(10,9,0,p('M0 0C-8 -9 -11 -2 -8 2C-11 5 -6 9 0 2Z',c)+p('M0 0C8 -9 11 -2 8 2C11 5 6 9 0 2Z',c)+ci(-5,-2,1.600,c2)+ci(5,-2,1.600,c2)+rc(-.8,-4,1.600,9,INK,.8)+st('M0 -4L-2 -7M0 -4L2 -7',INK,.8))
tulipf=lambda x,c: g(x,0,0,rc(3.300,8,1.400,10,BG2)+p('M0 8C0 2 2 3 4 0C6 3 8 2 8 8C8 11 0 11 0 8Z',c)+p('M4 14C7 11 9 12 10 10C10 14 7 16 4 15.500Z',BG))
addh('bfly','Butterfly garden','Rare',ring('fh-bfly',BG,5)+gl('bfly','#cfe6c0')+f'\n.f-fh-bfly .gr{{left:76px;right:76px;bottom:-14px;height:10px;background:{uri(28,10,grass(4,BG,BG2))} round no-repeat}}',
 RG+GLS+'<span class="dec gr"></span>'+svg('top:-19px;left:6px',20,18,bfly('#f08a24','#fbe7a8'))+svg('top:-17px;left:34px',20,18,g(2,2,0,f'<g transform="scale(.75)">{bfly("#8b5bd6","#cfc2fb")}</g>'))
 +svg('top:-19px;right:8px',20,18,bfly('#3f8fd0','#bfe3fb'))+svg('top:-16px;right:36px',20,18,g(2,2,0,f'<g transform="scale(.7)">{bfly("#f08fb5","#fff")}</g>'))
 +svg('bottom:-19px;left:4px',64,18,tulipf(0,'#e2483d')+tulipf(14,'#f6c445')+tulipf(28,'#f08fb5')+tulipf(42,'#8b5bd6'))+svg('bottom:-19px;right:4px',64,18,tulipf(4,'#f6c445')+tulipf(18,'#e2483d')+tulipf(32,'#f08a24')+tulipf(46,'#f08fb5')))

# 111 Mermaid lagoon
MT,MT2,MPK='#2aa7a0','#7fe0d0','#f08fb5'
SCALE=f'<path d="M0 0A6 6 0 0 0 12 0Z" fill="{MT}"/><path d="M1.500 0A4.500 4.500 0 0 0 10.500 0Z" fill="{MT2}"/>'
# The tail rises from behind the top edge, as if she just dived into the row (the human, 2026-12-25: "the tail sticking out ... looks a bit odd").
mtail=p('M9 17C10 12 13 9.500 15.500 7L21.500 8C21.500 11 22.500 14 25 17Z',MT)+st('M11.500 15C13.500 13.500 17 13.500 20.500 15M13.500 11.500C15.500 10.300 18 10.300 20.500 11.500',MT2,1.200)+p('M18.500 8.800C13 8.500 6 8 1 1C8 .5 14 2.500 17.500 6C20 2 26 0 33 1C30 7 24 9.500 18.500 8.800Z',MPK)+st('M17.800 7.800C14 5.500 10 4 6 3M18.800 7.800C21.500 5 25 3.500 29 2.800','#fbd0e0',1)
shell=p('M10 16C2 14 0 6 4 2C6 0 14 0 16 2C20 6 18 14 10 16Z','#fbd0b8')+st('M10 15L5 3M10 15L10 1.500M10 15L15 3','#e89a8a',1)
sfish=star(9,9,9,'#f08a5a',.45,5)+ci(9,9,1.500,'#fbd0b8')
weed=lambda c: st('M5 20C0 15 10 11 5 6C2 3 6 1 5 0',c,2.600)
addh('mermaid','Mermaid lagoon','Epic',ring('fh-mermaid',MT,5)+gl('mermaid',MPK,2.500,1.500)+f'\n.f-fh-mermaid .sc{{left:30px;right:96px;top:-11px;height:6px;background:{uri(12,6,SCALE)} round;transform:rotate(180deg)}}\n.f-fh-mermaid .sb{{left:60px;right:66px;bottom:-11px;height:6px;background:{uri(12,6,SCALE)} round}}',
 '<span class="dec sc"></span><span class="dec sb"></span>'+RG+GLS+svg('top:-17px;right:52px',34,17,mtail)
 +svg('top:-19px;left:2px',20,18,shell)+svg('bottom:-19px;left:4px',18,18,sfish)+svg('bottom:-20px;left:28px',22,20,weed('#3f9a6b')+g(10,0,0,weed('#6fc48a')))
 +svg('top:-18px;right:4px',40,12,''.join(ci(5+k*10,6,3.200,'#f6c9d8') for k in range(4))+''.join(ci(4+k*10,5,1,WH) for k in range(4)))
 +svg('bottom:-18px;right:8px',50,14,bub(6,8,3,MT2)+bub(20,5,2,MPK)+bub(34,9,3.500,MT2)))

# 112 Knight
KS,KS2,KR='#8a93a0','#b9c4d0','#c8362f'
helm=p('M3 18V9C3 3 7 0 11 0C15 0 19 3 19 9V18Z',KS2)+rc(4,8,14,2.500,INK,1)+rc(10,8,2,8,INK,.8)+p('M11 0C13 -3 17 -2 18 2C15 0 13 1 11 3Z',KR)+rc(3,16,16,2,KS)
shield=p('M1 1H17V9C17 15 13 19 9 20C5 19 1 15 1 9Z',KR)+p('M9 1V20M1 8H17',YL).replace('fill="','fill="none" stroke-width="2.200" stroke="')+p('M1 1H17V9C17 15 13 19 9 20C5 19 1 15 1 9Z','none').replace('fill="none"','fill="none" stroke="#8a2a24" stroke-width="1.200"')
sword=rc(18,3,56,3,KS2,1.500)+p('M74 3L80 4.500L74 6Z',KS2)+rc(14,0,3,9,'#8a5a3a',1)+rc(2,2.500,12,4,'#6b4a2b',2)+ci(2,4.500,2.500,YL)+rc(20,4,50,.8,KS)
banner=rc(0,0,1.600,18,'#6b4a2b')+p('M1.600 1H16L12 5.500L16 10H1.600Z',KR)+ci(7,5.500,1.800,YL)
addh('knight','Knight','Rare',ring('fh-knight',KS,6)+gl('knight',KS2,1.500,1.500),
 RG+GLS+svg('top:-20px;left:4px',22,20,helm)+svg('top:-20px;right:6px',18,21,shield)+svg('bottom:-15px;left:8px',82,10,sword)
 +svg('top:-19px;left:34px',18,18,banner)+svg('top:-19px;right:32px',18,18,banner.replace(KR,'#3f6fb0'))
 +svg('bottom:-18px;right:6px',54,14,''.join(g(k*18,0,0,p('M0 14V4H4V7H7V4H11V7H14V4H18V14Z','#7a7a86')) for k in range(3))))

# 113 Slime
SG_,SG2='#6fd04a','#3f9a2a'
SDRIP=p('M0 0H50V2C47 2 47 9 44 9S41 2 38 2S35 5 32 5S29 2 26 2S23 12 20 12S17 2 14 2S11 6 8 6S5 2 0 2Z',SG_)
blob=lambda s=1: f'<g transform="scale({s})">'+p('M1 18C-1 10 4 2 13 2C22 2 27 10 25 18Z',SG_)+ci(9,10,3,WH)+ci(17,10,3,WH)+ci(9.500,10.500,1.400,INK)+ci(17.500,10.500,1.400,INK)+st('M10 15C12 17 14 17 16 15',SG2,1.200)+ci(6,5,1.500,'#c8f0a8')+'</g>'
addh('slime','Slime','Uncommon',ring('fh-slime',SG_,6)+f'\n.f-fh-slime .dp{{left:20px;right:20px;top:57px;height:12px;background:{uri(50,12,SDRIP)} round no-repeat}}',
 RG+'<span class="dec dp" style="top:auto;bottom:-15px"></span>'+svg('top:-19px;left:4px',26,18,blob())+svg('top:-16px;left:34px',20,14,blob(.7))+svg('top:-19px;right:6px',26,18,blob())
 +svg('top:-17px;right:38px',50,14,bub(6,8,3.500,SG2)+bub(20,5,2,SG_)+bub(34,9,3,SG2)+ci(44,5,2,SG_)))

# 114 Fishing dock
FD,FD2,FW='#8a5a3a','#6b4a2b','#3f8fd0'
rod=st('M2 18L30 2','#6b4a2b',2)+st('M30 2C34 6 36 10 36 16','#8a93a0',.9)+ci(36,17,2.500,'#e2483d')+p('M33.500 17A2.500 2.500 0 0 0 38.500 17Z',WH)
fishy=lambda c,c2: p('M2 6C6 1 14 1 18 6C14 11 6 11 2 6ZM18 6L24 2V10Z',c)+p('M7 3.500C9 5 9 7 7 8.500',c2).replace('fill="','fill="none" stroke-width="1" stroke="')+ci(5.500,5,1,INK)
PLANK=f'<rect x="0" y="0" width="18" height="6" rx="1" fill="{FD}"/><rect x="0" y="0" width="18" height="1.500" fill="#a8744a"/><circle cx="3" cy="3.500" r=".8" fill="{FD2}"/><circle cx="15" cy="3.500" r=".8" fill="{FD2}"/>'
bucket=p('M3 6H17L15 17H5Z','#8a93a0')+st('M3 6C4 0 16 0 17 6','#55556a',1.300)+rc(2,5,16,2.500,'#b9c4d0',1)
addh('fish','Fishing dock','Uncommon',ring('fh-fish',FD,5)+f'\n.f-fh-fish .pk{{left:0;right:50%;top:-12px;height:6px;background:{uri(20,6,PLANK)} round no-repeat}}',
 '<span class="dec pk"></span>'+RG+svg('top:-20px;right:30px',40,20,rod)+svg('top:-19px;right:4px',20,18,bucket)
 +svg('bottom:-17px;left:8px',26,12,fishy('#f08a24','#fbd0a8'))+svg('bottom:-18px;left:40px',26,12,g(2,2,0,f'<g transform="scale(.8)">{fishy("#49b3a0","#bfeee0")}</g>'))
 +svg('bottom:-17px;right:10px',26,12,g(26,0,0,f'<g transform="scale(-1 1)">{fishy("#e2675f","#fbd0b8")}</g>'))
 +svg('bottom:-17px;left:74px',70,10,wv(FW))+svg('bottom:-12px;left:90px',70,10,wv('#bfe3fb'))+svg('bottom:-17px;right:44px',70,10,wv(FW)))

# 115 Ice cream
IP,IC1,IC2,IC3,IW='#f6a6c9','#f6a6c9','#fbe7a8','#a8d8f0','#d9a45a'
conei=lambda a,b: p('M5 11H17L11 21Z',IW)+st('M7 13L13 18M15 13L9 18','#b8843a',.8)+ci(11,7,6.500,a)+ci(8,5,1.500,WH)+p('M5 9C7 12 15 12 17 9C17 11.500 5 11.500 5 9Z',b)
pops=rc(4,0,12,14,'#e2675f',6)+rc(4,7,12,7,'#f6a6c9',0)+rc(4,10,12,4,'#fbe7a8',2)+rc(8.800,14,2.400,6,'#d9b48a',1)
SPK=''.join(f'<rect x="{3+k*8}" y="{2+(k%3)*2.500}" width="5" height="1.800" rx=".9" fill="{c}" transform="rotate({(-30,20,60,-50,10,40)[k]} {5+k*8} {3+(k%3)*2.500})"/>' for k,c in enumerate(('#e2483d','#3f8fd0','#f6c445','#49b369','#8b5bd6','#f08a24')))
cherry=ci(6,12,4.500,'#e2483d')+ci(14,13,4.500,'#c8362f')+st('M6 8C7 3 10 2 12 1M14 9C13 4 12 3 12 1','#3f7a3a',1.200)+ci(4.500,10.500,1.200,'#f6a6a0')
addh('icecream','Ice cream','Uncommon',ring('fh-icecream',IP,5)+gl('icecream','#fbe7a8')+f'\n.f-fh-icecream .sp{{left:50px;right:50px;bottom:-15px;height:10px;background:{uri(50,10,SPK)} round no-repeat}}',
 RG+GLS+'<span class="dec sp"></span>'+svg('top:-20px;left:2px',22,21,conei(IC1,'#e88ab4'))+svg('top:-20px;left:26px',22,21,conei(IC3,'#7cc0e0'))+svg('top:-20px;right:4px',22,21,conei(IC2,'#f0cf70'))
 +svg('top:-20px;right:30px',20,20,pops)+svg('bottom:-19px;left:6px',20,18,cherry)+svg('bottom:-20px;right:6px',20,20,pops.replace('#e2675f','#8b5bd6').replace('#f6a6c9','#a8d8f0')))

# 116 Safari
SF,SF2,SB_='#d9a441','#b8843a','#6b4a2b'
gneck=st('M26 60C26 40 16 34 16 20',SF,10)+''.join(ci(x,y,2.200,SB_) for x,y in ((22,46),(19,36),(24,54),(15,27)))+el(12,13,10,6.500,SF,-14)+rc(12,3,2,6,SB_,1)+rc(17,4,2,6,SB_,1)+ci(12.500,3,1.800,SB_)+ci(17.500,4,1.800,SB_)+ci(8,11,1.500,INK)+el(4,16,3,2,SF2,-14)+p('M20 8L25 5L23 11Z',SF)
acacia=rc(13,8,2.600,12,SB_)+st('M14 12L7 7M14.500 11L22 7',SB_,1.600)+el(14,5,14,5,'#6fae4a')+el(8,6,6,3,'#5a9a3a')
paw=lambda x,y,s=1: g(x,y,0,f'<g transform="scale({s})">'+el(5,8,3.500,3,SB_)+ci(1.500,4,1.400,SB_)+ci(4,2,1.400,SB_)+ci(7,2.200,1.400,SB_)+ci(9.200,4.500,1.400,SB_)+'</g>')
addh('safari','Safari','Rare',ring('fh-safari',SF,5)+gl('safari','#fbe7a8')+f'\n.f-fh-safari{{margin-left:30px}}\n.f-fh-safari .gr{{left:10px;right:10px;bottom:-14px;height:10px;background:{uri(28,10,grass(4,"#b8a03a","#d9c05a"))} round no-repeat}}',
 svg('left:-34px;top:-12px',34,62,gneck)+RG+GLS+'<span class="dec gr"></span>'+svg('top:-20px;right:6px',28,20,acacia)+svg('top:-19px;right:44px',20,20,star(10,10,9.500,'#f08a24',.7,12)+ci(10,10,5.500,YL))
 +svg('top:-16px;left:20px',60,12,paw(0,0)+paw(18,1,.9)+paw(36,0)))

# 117 Penguin
PI,PI2='#7cc4f5','#c2e2f8'
peng=lambda s=1: f'<g transform="scale({s})">'+el(9,11,7,9,INK)+el(9,13,4.500,6.500,WH)+ci(6.500,6.500,1.100,WH)+ci(11.500,6.500,1.100,WH)+p('M7.500 8.500H10.500L9 11Z','#f08a24')+el(5.500,20,2.500,1.200,'#f08a24')+el(12.500,20,2.500,1.200,'#f08a24')+el(1.500,12,1.800,5,INK,14)+el(16.500,12,1.800,5,INK,-14)+'</g>'
igloo=p('M0 16C0 6 7 0 14 0C21 0 28 6 28 16Z',PI2)+st('M2 9H26M5 4H23M9 9V16M19 9V16M14 4V9M8 0V4',PI,.9)+p('M10 16C10 11 12 9 14 9C16 9 18 11 18 16Z','#3f6f9a')
floe=p('M0 8L4 2H40L46 8L40 12H6Z',PI2)+p('M4 2H40L46 8H0Z','#e3f2fd')
flake=lambda x,y,r,c='#bfe3fb': ''.join(g(x,y,a,rc(-.6,-r,1.200,2*r,c,.6)) for a in (0,60,120))
addh('penguin','Penguin','Rare',ring('fh-penguin',PI,5)+gl('penguin',PI2),
 RG+GLS+svg('top:-20px;left:6px',18,21,g(0,-1,0,peng()))+svg('top:-17px;left:26px',14,17,peng(.75))+svg('top:-18px;right:6px',28,17,igloo)
 +svg('bottom:-17px;left:4px',46,12,floe)+svg('bottom:-17px;right:8px',46,12,floe)+svg('bottom:-19px;right:20px',26,12,g(2,0,0,f'<g transform="scale(.9)">{fishy("#f08a24","#fbd0a8")}</g>'))
 +svg('top:-17px;left:48px',60,14,flake(6,7,5)+flake(24,5,3.500,PI)+flake(42,8,4.500))+svg('top:-17px;right:42px',50,14,flake(6,6,3.500,PI)+flake(22,8,5)+flake(40,5,3.500)))

# 118 Frog pond
FG,FG2,FP='#3f9a6b','#6fc48a','#3f8fd0'
frog=el(11,14,9,6,'#5ab04a')+ci(6,8,3.500,'#5ab04a')+ci(16,8,3.500,'#5ab04a')+ci(6,7.500,2,WH)+ci(16,7.500,2,WH)+ci(6.300,7.800,1,INK)+ci(16.300,7.800,1,INK)+st('M7 15C9 17 13 17 15 15','#2f7a2a',1.200)+el(3,18,3.500,1.500,'#4a9a3a')+el(19,18,3.500,1.500,'#4a9a3a')
cattail=lambda x,h: rc(x,20-h,1.400,h,'#3f7a3a')+rc(x-1.300,20-h,4,7,'#6b4a2b',2)
lily=lambda c: g(0,0,0,pad(8,FG2)+ci(8,8,3,c)+ci(8,8,1.300,YL))
fly=el(5,5,2.500,1.800,INK)+el(3,3,2.500,1.500,'#bfe3fb',-30)+el(7,3,2.500,1.500,'#bfe3fb',30)
addh('frog','Frog pond','Uncommon',ring('fh-frog',FG,5)+gl('frog',FG2),
 RG+GLS+svg('top:-19px;left:6px',22,20,frog)+svg('top:-20px;right:6px',30,20,cattail(4,16)+cattail(12,20)+cattail(20,13)+st('M26 20C27 12 30 8 30 4','#3f7a3a',1.300))
 +svg('top:-14px;left:44px',40,10,g(0,0,0,fly)+st('M12 6C18 2 24 8 30 4','#8a93a0',.8).replace('stroke-linecap','stroke-dasharray="2 2" stroke-linecap'))
 +svg('bottom:-18px;left:4px',16,16,lily('#f08fb5'))+svg('bottom:-18px;left:26px',16,16,pad(8,FG))+svg('bottom:-18px;right:6px',16,16,lily(WH))+svg('bottom:-18px;right:28px',16,16,pad(8,FG))
 +svg('bottom:-16px;left:50px',70,10,wv(FP))+svg('bottom:-16px;right:50px',70,10,wv(FP)))

# 119 Detective
DB_,DT='#6b4a2b','#c9a46a'
mag=donut(9,9,8.500,6,DB_)+ci(9,9,6,'#bfe3fb')+st('M6 7C7 5.500 9 5 10.500 5.500',WH,1.200)+st('M15 15L22 22',DB_,3.600)
hat=p('M3 14C3 6 7 2 12 2C17 2 21 6 21 14Z',DT)+rc(0,13,24,3,DB_,1.500)+rc(3,10.500,18,2.500,'#3d3d4a')+p('M12 2V14','none').replace('fill="none"','fill="none" stroke="#b08a50" stroke-width="1"')
foot=lambda x,y,a: g(x,y,a,el(0,0,2.600,4.200,'#55556a')+el(0,6.500,2,2,'#55556a'))
qm=lambda x,y,c: g(x,y,0,st('M0 3C0 -1 6 -1 6 3C6 6 3 6 3 9',c,2)+ci(3,13,1.300,c))
fprint=''.join(f'<path d="M{9-r} 14V{10}A{r} {r} 0 0 1 {9+r} {10}V14" fill="none" stroke="#55556a" stroke-width="1"/>' for r in (2,4.500,7))
addh('detect','Detective','Rare',ring('fh-detect',DB_,5)+gl('detect',DT)+f'\n.f-fh-detect .rg{{border-style:dashed}}',
 RG+GLS+svg('top:-20px;left:4px',24,24,g(0,0,0,f'<g transform="scale(.82)">{mag}</g>'))+svg('top:-19px;right:6px',24,17,hat)
 +svg('bottom:-17px;left:6px',90,14,foot(6,5,80)+foot(24,9,100)+foot(42,5,80)+foot(60,9,100)+foot(78,5,80))
 +svg('top:-19px;left:36px',40,16,qm(2,2,'#c8362f')+qm(16,3,DT)+qm(30,2,'#c8362f'))+svg('bottom:-19px;right:6px',18,16,fprint)
 +svg('top:-17px;right:38px',30,14,rc(1,2,22,11,'#fbf8ef',1.500)+st('M4 6H19M4 9H15',  '#8a93a0',1)+ci(24,3,3,'#c8362f')))

# 120 Carnival
CR,CW,CY_='#e2483d','#fff8ec','#f6c445'
wheel=donut(11,10,9.500,8.300,'#8a93a0')+''.join(g(11,10,a,rc(-.5,-9,1,18,'#b9c4d0')) for a in (0,45,90,135))+''.join(ci(11+math.cos(math.radians(a))*9,10+math.sin(math.radians(a))*9,2,c) for a,c in zip(range(0,360,45),(CR,CY_,'#3f8fd0','#49b369',CR,CY_,'#3f8fd0','#49b369')))+ci(11,10,2,CR)+p('M11 10L6 21H16Z','none').replace('fill="none"','fill="none" stroke="#8a93a0" stroke-width="1.300"')
tent=p('M2 9L14 1L26 9Z',CR)+p('M8 5L14 1L20 5L18 9H10Z',CW)+rc(3,9,22,10,CW)+rc(3,9,4.500,10,CR)+rc(11.800,9,4.500,10,CR)+rc(20.500,9,4.500,10,CR)+p('M11 19V13C11 11 17 11 17 13V19Z',INK)+p('M14 1V-3L18 -1.500L14 0Z',CY_)
BUNT=''.join(f'<path d="M{k*10} 0H{k*10+9}L{k*10+4.500} 8Z" fill="{c}"/>' for k,c in enumerate((CR,CY_,'#3f8fd0','#49b369','#8b5bd6')))
popc=p('M3 8H15L13.500 19H4.500Z',CW)+rc(5.500,8,2.400,11,CR)+rc(10,8,2.400,11,CR)+ci(5,6,3,'#fbe7a8')+ci(9,4.500,3.200,'#fff3c8')+ci(13,6,3,'#fbe7a8')
balloon=lambda x,c: ci(x,6,5,c)+p(f'M{x-1} 11H{x+1}L{x} 12.500Z',c)+st(f'M{x} 12.500C{x-2} 15 {x+2} 17 {x} 20','#8a93a0',.7)
addh('carnival','Carnival','Epic',f'.f-fh-carnival .rg{{inset:-5px;padding:6px;border-radius:17px;background:repeating-linear-gradient(45deg,{CR} 0 8px,{CW} 8px 16px);{MASK}}}'+gl('carnival',CY_,7.500,1.500)+f'\n.f-fh-carnival .bn{{left:60px;right:60px;bottom:-15px;height:8px;background:{uri(50,8,BUNT)} round no-repeat}}',
 RG+GLS+'<span class="dec bn"></span>'+svg('top:-20px;left:4px',22,21,wheel)+svg('top:-20px;right:4px',28,20,g(0,1,0,tent))
 +svg('top:-20px;left:32px',36,20,balloon(6,CR)+balloon(17,CY_)+balloon(28,'#3f8fd0'))+svg('top:-17px;right:38px',50,14,star(6,7,5,CY_)+star(22,5,3.500,CR)+star(38,8,4.500,CY_))
 +svg('bottom:-20px;left:6px',18,20,popc)+svg('bottom:-20px;right:6px',18,20,popc)+svg('bottom:-17px;left:30px',26,12,rc(0,2,24,9,CY_,2)+st('M6 2V11',  '#b8862a',1).replace('stroke-linecap','stroke-dasharray="1.500 1.500" stroke-linecap')+star(15,6.500,3,CR,.45,5)))

# 121 Lanterns
LN,LN2,LG_='#c8483f','#e8734a','#f6c445'
lant=lambda c,s=1: f'<g transform="scale({s})">'+rc(6.200,0,1.600,3,'#6b4a2b')+rc(4,3,6,1.800,LG_,.9)+p('M2 5C-1 8 -1 13 2 16H12C15 13 15 8 12 5Z',c)+st('M5 5C3.500 8 3.500 13 5 16M9 5C10.500 8 10.500 13 9 16',LG_,.7)+rc(4,16,6,1.800,LG_,.9)+st('M7 18V21.500',LG_,1.200)+'</g>'
skyl=lambda c: p('M2 12C0 6 3 1 7 1C11 1 14 6 12 12L10 15H4Z',c)+p('M4 15H10L9.500 17H4.500Z','#f6dc8a')+ci(7,9,2.500,'#fbe7a8')
STRING=f'<path d="M0 1C10 6 20 6 30 1" fill="none" stroke="#6b4a2b" stroke-width="1"/>'
lotus=p('M10 12C6 10 5 5 6 2C8 4 10 6 10 12ZM10 12C14 10 15 5 14 2C12 4 10 6 10 12Z','#f6a6c9')+p('M10 12C8 8 9 3 10 0C11 3 12 8 10 12Z','#f08fb5')+p('M10 12C5 12 2 9 1 6C4 6 8 8 10 12ZM10 12C15 12 18 9 19 6C16 6 12 8 10 12Z','#f6c9d8')+el(10,13,9,2,'#6fae4a')
addh('lantern','Lanterns','Legendary',ring('fh-lantern',LN,6)+gl('lantern',LG_,1.500,1.500)+gl('lantern',LG_,8.500,1).replace('.gl{','.g2{')+f'\n.f-fh-lantern .sr{{left:10px;right:10px;top:-19px;height:7px;background:{uri(30,7,STRING)} round no-repeat}}',
 '<span class="dec sr"></span>'+RG+GLS+'<span class="dec g2"></span>'
 +svg('top:-20px;left:6px',14,22,g(0,1,0,lant(LN,.95)))+svg('top:-18px;left:36px',12,18,g(0,1,0,lant(LN2,.75)))+svg('top:-20px;left:66px',14,22,g(0,2,0,lant(LG_.replace(LG_,'#f0a04a'),.9)))
 +svg('top:-20px;right:6px',14,22,g(0,1,0,lant(LN,.95)))+svg('top:-18px;right:36px',12,18,g(0,1,0,lant('#f0a04a',.75)))+svg('top:-20px;right:66px',14,22,g(0,2,0,lant(LN2,.9)))
 +svg('bottom:-19px;left:6px',20,15,lotus)+svg('bottom:-19px;right:6px',20,15,lotus)
 +svg('bottom:-20px;left:34px',70,18,g(0,0,0,skyl(LN2))+g(20,3,0,f'<g transform="scale(.7)">{skyl("#f0a04a")}</g>')+star(42,8,4,LG_)+star(58,5,3,'#fbe7a8'))
 +svg('bottom:-20px;right:34px',70,18,star(8,6,3,'#fbe7a8')+star(24,9,4,LG_)+g(38,3,0,f'<g transform="scale(.7)">{skyl(LN)}</g>')+g(54,0,0,skyl('#f0a04a'))))

# 122 Synthwave
SM,SC_,SP_,SO='#f25fc3','#3fd6e6','#8b5bd6','#f6a01e'
SPL='#6a4fb0'
sun=f'<g>{ci(11,11,10,SO)}{p("M1 11A10 10 0 0 1 21 11Z","#f6c445")}'+''.join(rc(0,12.500+k*2.800,22,1.100,'var(--surface)') for k in range(3))+'</g>'
palms=lambda: rc(8,6,1.600,14,SPL)+''.join(st(d,SPL,1.800) for d in ('M9 6C5 3 2 4 0 7','M9 6C13 3 16 4 18 7','M9 6C6 1 3 0 1 1','M9 6C12 1 15 0 17 1','M9 6V1'))
GRID=f'<path d="M0 1H40M0 5H40M0 10H40M20 0V12M8 0L2 12M32 0L38 12M14 0L11 12M26 0L29 12" fill="none" stroke="{SC_}" stroke-width=".9"/>'
mount=p('M0 14L10 2L18 10L24 4L34 14Z','none').replace('fill="none"','fill="none" stroke="'+SM+'" stroke-width="1.300" stroke-linejoin="round"')
addh('synth','Synthwave','Legendary',f'.f-fh-synth .rg{{inset:-5px;padding:6px;border-radius:17px;background:linear-gradient(90deg,{SM},{SP_},{SC_},{SP_},{SM});{MASK}}}'+gl('synth',SC_,7.500,1.500)+gl('synth',SM,1.500,1).replace('.gl{','.g2{')+f'\n.f-fh-synth .gd{{left:46px;right:46px;bottom:-19px;height:12px;background:{uri(40,12,GRID)} round no-repeat}}',
 RG+GLS+'<span class="dec g2"></span><span class="dec gd"></span>'+svg('top:-20px;left:6px',22,21,sun)+svg('top:-20px;right:4px',18,20,palms())+svg('top:-17px;right:24px',18,20,g(3,3,0,f'<g transform="scale(.8)">{palms()}</g>'))
 +svg('top:-16px;left:34px',70,14,mount+g(34,0,0,mount.replace(SM,SC_)))+svg('top:-18px;right:48px',50,12,star(6,6,4,SC_)+star(22,4,3,SM)+star(38,7,4,'#f6dc8a'))
 +svg('bottom:-20px;left:4px',36,18,rc(2,8,30,6,SM,3)+p('M8 8L11 3H22L26 8Z',SP_)+rc(12,4,4.500,3.500,SC_,.8)+rc(18,4,4,3.500,SC_,.8)+ci(9,14,3,INK)+ci(25,14,3,INK)+ci(9,14,1.200,SC_)+ci(25,14,1.200,SC_)+rc(30,10,2.500,1.800,'#f6c445',.8))
 +svg('bottom:-20px;right:4px',36,18,rc(2,3,30,13,INK,2)+rc(5,5.500,10,8,SP_,1)+ci(10,9.500,2.500,SC_)+rc(18,5.500,11,2,SM,1)+rc(18,9,11,2,SC_,1)+rc(18,12,6,1.500,'#f6c445',.7)))

# 123 Retro TV
TW,TW2='#8a5a3a','#6b4a2b'
tv=rc(1,6,24,15,TW,3)+rc(3,8,15,11,'#3d3d4a',2)+''.join(rc(4+k*2.600,9,2.600,9,c) for k,c in enumerate(('#fff','#f6c445','#3fd6e6','#49b369','#f25fc3')))+ci(21.500,10.500,1.600,'#d9d4c7')+ci(21.500,15.500,1.600,'#d9d4c7')+st('M13 6L8 0M13 6L19 1',TW2,1.300)+ci(8,0,1.200,TW2)+ci(19,1,1.200,TW2)
vhs=rc(0,2,28,14,INK,2)+rc(3,5,22,8,'#55556a',1.500)+ci(9,9,3,'#d9d4c7')+ci(19,9,3,'#d9d4c7')+ci(9,9,1,INK)+ci(19,9,1,INK)+rc(11,7.500,6,3,'#8a93a0')
remote=rc(2,0,9,20,'#3d3d4a',3)+ci(6.500,4,2,'#e2483d')+''.join(ci(4.500+(k%2)*4,9+(k//2)*3.500,1.300,'#b9c4d0') for k in range(6))
STATIC=''.join(f'<rect x="{k*4}" y="{(k*5)%7}" width="2.500" height="1.500" fill="{("#8a93a0","#b9c4d0","#55556a")[k%3]}"/>' for k in range(10))
pad_=rc(0,4,26,12,'#d9d4c7',5)+rc(4,8.500,7,2.400,INK,.8)+rc(6.300,6.200,2.400,7,INK,.8)+ci(18,12,2,'#e2483d')+ci(22,8.500,2,'#3f8fd0')
addh('tv','Retro TV','Rare',ring('fh-tv',TW,6)+gl('tv','#c9a46a',1.500,1.500)+f'\n.f-fh-tv .sx{{left:44px;right:44px;bottom:-15px;height:9px;background:{uri(40,9,STATIC)} round no-repeat}}',
 RG+GLS+'<span class="dec sx"></span>'+svg('top:-20px;left:4px',26,22,g(0,-1,0,tv))+svg('top:-20px;right:6px',14,20,remote)+svg('top:-18px;right:28px',28,17,pad_)
 +svg('bottom:-19px;left:6px',28,17,vhs)+svg('bottom:-19px;right:6px',28,17,vhs.replace('#55556a','#8a5a3a')))

# 124 Greenhouse
GH,GH2,TC='#7fb8a0','#dff1ea','#c8724a'
pot=lambda body: p('M4 12H16L14.500 20H5.500Z',TC)+rc(3,10.500,14,2.600,'#d98a62',1.300)+body
plant1=st('M10 10V3',  '#3f7a3a',1.400)+p('M10 6C6 5 4 2 4 0C7 0 10 2 10 6ZM10 4C14 3 16 1 16 -1C13 -1 10 0 10 4Z','#6fae4a')
plant2=''.join(p(f'M10 10C{10+dx} 6 {10+dx*1.500} 3 {10+dx*2} 1C{10+dx*.5} 3 {10-dx*.2} 6 10 10Z','#49b369' if k%2 else '#6fc48a') for k,dx in enumerate((-3.500,-1.500,1.500,3.500)))
plant3=ci(10,6,4.500,'#6fae4a')+ci(6.500,8,3,'#5a9a3a')+ci(13.500,8,3,'#5a9a3a')+ci(10,4,1.300,'#f08fb5')+ci(7,7.500,1.100,'#f6c445')+ci(13,7,1.100,'#f08fb5')
can=rc(6,7,13,11,'#8a93a0',2)+p('M6 10L0 5L1.500 3.500L7 8Z','#8a93a0')+ci(1,4,2,'#b9c4d0')+st('M19 9C24 9 24 16 19 16','#8a93a0',1.600)+rc(8,5.500,9,2,'#b9c4d0',1)
sprout=lambda x: g(x,0,0,st('M5 12V5','#3f7a3a',1.300)+p('M5 6C2 6 0 4 0 1C3 1 5 3 5 6ZM5 6C8 6 10 4 10 1C7 1 5 3 5 6Z','#6fc48a'))
PANE=f'<rect x="0" y="0" width="22" height="6" fill="none" stroke="{GH}" stroke-width="1.200"/><path d="M0 6L11 0L22 6" fill="none" stroke="{GH}" stroke-width="1"/>'
addh('green','Greenhouse','Uncommon',ring('fh-green',GH,5)+gl('green',GH2)+f'\n.f-fh-green .pn{{left:96px;right:60px;top:-12px;height:6px;background:{uri(22,6,PANE)} round no-repeat}}',
 '<span class="dec pn"></span>'+RG+GLS+svg('top:-20px;left:4px',20,20,pot(plant1))+svg('top:-20px;left:28px',20,20,pot(plant2))+svg('top:-20px;left:52px',20,20,pot(plant3))
 +svg('top:-19px;right:6px',25,18,can)+svg('bottom:-17px;left:6px',74,13,sprout(0)+sprout(16)+sprout(32)+sprout(48)+sprout(64))
 +svg('bottom:-18px;right:6px',40,14,rc(0,5,14,3,'#8a5a3a',1.500)+p('M13 2H24C28 2 30 6.500 30 6.500C30 6.500 28 11 24 11H13Z','#b9c4d0')+ci(36,7,3.500,'#e2483d')+st('M36 3.500C36 2 37 1 38 .5','#3f7a3a',1.100)))

# 125 Treasure hoard
TG,TG2,TG3='#e0a81e','#f6d04a','#b8860b'
chest=rc(2,9,24,11,'#8a5a3a',2)+rc(2,9,24,2.500,TG3)+rc(12.500,10,3,5,TG,1)+p('M3 9C3 3 8 0 14 0C20 0 25 3 25 9Z','#6b4a2b')+p('M5 9C5 5 9 3 14 3C19 3 23 5 23 9Z',TG2)+''.join(ci(x,y,1.800,TG) for x,y in ((9,7),(14,5.500),(19,7),(12,8),(16.500,8)))+rc(2,14,24,1.300,'#6b4a2b')
COINS=''.join(f'<ellipse cx="{6+k*9}" cy="{9-(k%3)*2.200}" rx="4.500" ry="2.200" fill="{TG}"/><ellipse cx="{6+k*9}" cy="{8-(k%3)*2.200}" rx="4.500" ry="2.200" fill="{TG2}"/>' for k in range(5))
crown=p('M2 14L0 4L6 9L10 1L14 9L20 4L18 14Z',TG)+rc(2,13,16,3,TG3,1)+ci(10,1.500,1.500,'#e2483d')+ci(0.800,4,1.300,'#3f8fd0')+ci(19.200,4,1.300,'#3f8fd0')+ci(10,11,1.500,'#49b369')
goblet=p('M3 1H15C15 8 12 10 9 10C6 10 3 8 3 1Z',TG)+rc(8,10,2,6,TG3)+rc(4,16,10,2.400,TG,1.200)+rc(4,2.500,10,1.600,TG2,.8)+ci(9,6,1.600,'#e2483d')
gem=lambda x,y,c1,c2,s=1: dia(x,y,0,7*s,5*s,c1,c2)
addh('hoard','Treasure hoard','Legendary',f'.f-fh-hoard .rg{{inset:-5px;padding:6px;border-radius:17px;background:linear-gradient(90deg,{TG3},{TG2},{TG},{TG2},{TG3});{MASK}}}'+gl('hoard',TG2,7.500,1.500)+gl('hoard',TG3,1.500,1).replace('.gl{','.g2{')+f'\n.f-fh-hoard .cn{{left:40px;right:40px;bottom:-17px;height:12px;background:{uri(45,12,COINS)} round no-repeat}}',
 RG+GLS+'<span class="dec g2"></span><span class="dec cn"></span>'+svg('top:-20px;left:4px',28,21,chest)+svg('top:-18px;right:6px',20,17,crown)
 +svg('top:-19px;left:38px',60,17,gem(8,9,'#e2483d','#a8261e')+gem(24,9,'#3f8fd0','#2a5f9a',.8)+gem(38,9,'#49b369','#2f7d4a')+star(52,7,4.500,'#fbe7a8'))
 +svg('top:-19px;right:32px',50,17,star(6,8,4,'#fbe7a8')+gem(20,9,'#8b5bd6','#5a3a9a')+gem(36,9,'#3fd6e6','#2a9aa8',.8))
 +svg('bottom:-20px;left:6px',18,19,goblet)+svg('bottom:-20px;right:6px',18,19,goblet))

# The few whose pieces reach a pixel or three past 20px are drawn that much smaller.
CAPS.update({'fh-boba':18,'fh-pizza':18,'fh-light':18,'fh-polaroid':18,'fh-jelly':18,'fh-mermaid':17,'fh-knight':17,'fh-carnival':17,'fh-synth':18,'fh-tv':16,'fh-green':18})
FRAMES=[fit(x) for x in H]
if __name__=='__main__': build('F7',101,FRAMES,'Batch 8: 25 more (101 to 125)','Drawn overnight, all flat, all within 20px above and below the row. Light on top, dark below.')
