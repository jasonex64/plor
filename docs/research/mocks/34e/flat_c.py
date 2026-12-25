from kit import *
import math
from styles_1 import g, fl, fflower, dia
from flat_a import ring, RG, star
from flat_b import st, ci, rot180
# Each frame's tier, in the set's order.
T=['Epic', 'Rare', 'Rare', 'Legendary', 'Rare', 'Uncommon', 'Rare', 'Epic', 'Epic', 'Uncommon', 'Epic', 'Uncommon', 'Uncommon', 'Rare', 'Legendary']; F=[]
def add(i,name,css,dec): F.append(dict(id='fc-'+i,no=str(31+len(F)),name=name,tier=T[len(F)],css=css,dec=dec))
def cloud(c,c2=None,s=1):
    b=f'<path d="M0 18A8 8 0 0 1 10 9A12 12 0 0 1 32 6A9 9 0 0 1 48 11A7 7 0 0 1 56 18Z" fill="{c}"/>'
    if c2: b+=f'<path d="M0 18A8 8 0 0 1 4 12C16 16 40 16 54 13A7 7 0 0 1 56 18Z" fill="{c2}"/>'
    return f'<g transform="scale({s})">{b}</g>'
def drop(x,y,r,c): return f'<path d="M{x} {y-r*1.7}C{x+r*1.3} {y-r*.2} {x+r} {y+r} {x} {y+r}C{x-r} {y+r} {x-r*1.3} {y-r*.2} {x} {y-r*1.7}Z" fill="{c}"/>'
def wav(w,amp,n,c,h=10):
    step=w/n; d=f'M0 {amp}'
    for k in range(n): d+=f'Q{f(step*k+step/4)} {-amp+amp} {f(step*k+step/2)} {amp}T{f(step*(k+1))} {amp}'
    return f'<path d="{d}V{h}H0Z" fill="{c}"/>'
YL='#f6c445'
# 31 Thunderstorm (Epic)
T1,T2,T3='#5b6b8c','#7d8aa6','#3e4a66'
bolt=lambda c=YL: f'<path d="M12 0L2 16H9L5 30L18 11H11L16 0Z" fill="{c}"/>'
rain=''.join(f'<path d="M{x} {y}l-3 8" stroke="#8fb4e8" stroke-width="2.2" stroke-linecap="round"/>' for x,y in ((6,2),(16,6),(27,1),(38,5),(48,2)))
add('storm','Thunderstorm',ring('fc-storm',T1,6),svg('top:-24px;left:-14px',64,22,cloud(T3,T1,1.1))+svg('top:-21px;left:36px',56,20,cloud(T2))+svg('top:-24px;right:-14px;transform:scaleX(-1)',64,22,cloud(T3,T1,1.1))+svg('top:-20px;right:44px',46,16,cloud(T2,None,.8))+RG
 +svg('bottom:-27px;left:10px',20,30,bolt())+svg('bottom:-24px;right:22px;transform:scale(.8) scaleX(-1)',20,30,bolt('#fbe08a'))+svg('top:-6px;left:-22px;transform:scale(.7) rotate(18deg)',20,30,bolt('#fbe08a'))
 +svg('bottom:-15px;left:44px',54,14,rain)+svg('bottom:-15px;right:56px',54,14,rain))
# 32 Ocean wave (Rare)
O1,O2,O3,OF='#2f8fd0','#1f6fa8','#7cc4f5','#ffffff'
curl=(f'<path d="M0 44C6 22 20 6 40 6C54 6 62 16 60 26C58 34 48 36 44 30C42 26 46 22 50 24C46 16 34 18 30 28C28 36 30 42 34 44Z" fill="{O1}"/><path d="M0 44C6 30 16 22 26 22C22 30 24 40 34 44Z" fill="{O2}"/>'
 +ci(40,6,3.4,OF)+ci(48,7,2.6,OF)+ci(55,11,2.2,OF)+ci(59,17,2,OF)+ci(33,7,2.6,OF)+ci(64,8,1.6,O3)+ci(68,15,1.3,O3))
boat=f'<path d="M2 16H26L22 22H6Z" fill="#c8452f"/><rect x="13" y="2" width="2" height="14" fill="#7a5233"/><path d="M15 3L24 14H15Z" fill="#fff"/><path d="M13 5L6 14H13Z" fill="#bfe3fb"/>'
boat2=f'<path d="M1 12H21L18 17H4Z" fill="#f2b233"/><rect x="10" y="1" width="1.8" height="11" fill="#7a5233"/><path d="M11.8 2L19 10.500H11.8Z" fill="#e2483d"/>'
add('wave','Ocean wave',ring('fc-wave',O1)+'\n.f-fc-wave{margin-right:40px}',svg('bottom:-7px;right:-56px',70,46,curl)+RG+svg('bottom:-13px;left:10px',150,10,wav(150,5,6,O3))+svg('bottom:-10px;left:22px',120,8,wav(120,4,5,O1,8))
 +svg('top:-24px;left:40px',28,22,boat)+svg('top:-19px;right:70px',22,17,boat2)+svg('top:-10px;left:76px',60,6,st('M0 3Q5 0 10 3T20 3T30 3',O3,1.8)))
# 33 Constellation (Rare)
N1,N2,N3='#3b4a8c','#8fa0e0','#fff4c2'
def cons(pts,big=0):
    b=f'<path d="M{"L".join(f"{x} {y}" for x,y in pts)}" fill="none" stroke="{N2}" stroke-width="1.4"/>'
    for k,(x,y) in enumerate(pts): b+=star(x,y,6 if k==big else 4,YL if k==big else N3)
    return b
dip=cons([(6,10),(26,6),(46,12),(62,24),(84,22),(92,8),(70,6),(62,24)],5)
cas=cons([(6,6),(20,22),(34,10),(50,24),(64,8)],2)
add('stars','Constellation',ring('fc-stars',N1,4),RG+svg('top:-28px;left:-6px',100,30,dip)+svg('bottom:-28px;right:10px',70,30,cas)+svg('top:-16px;right:40px',50,12,ci(4,6,1.6,N2)+ci(22,3,1.2,N3)+ci(40,8,1.8,N2))+svg('bottom:-16px;left:50px',50,12,ci(4,6,1.6,N3)+ci(22,9,1.2,N2)+ci(40,4,1.8,N3)))
# 34 Aurora (Legendary)
U1,U2,U3,U4='#2bb59a','#5fe0a8','#6b8fe8','#a06bd8'
def band(y,amp,c,h,w=130): return f'<path d="M0 {y}C{w*.2} {y-amp} {w*.35} {y+amp} {w*.5} {y}S{w*.8} {y-amp} {w} {y}V{y+h}C{w*.8} {y+h-amp} {w*.65} {y+h+amp} {w*.5} {y+h}S{w*.2} {y+h-amp} 0 {y+h}Z" fill="{c}"/>'
aur=band(13,3,U4,5)+band(8,3.5,U3,5)+band(3,3,U2,5)
def tree(x,h,c): return f'<path d="M{x} {20-h}L{x+h*.36} 20H{x-h*.36}Z" fill="{c}"/>'
trees=''.join(tree(x,h,c) for x,h,c in ((8,16,'#1f6b5a'),(20,20,'#17503f'),(32,13,'#1f6b5a'),(44,17,'#17503f')))
add('aurora','Aurora',ring('fc-aurora',U1,6),svg('top:-20px;left:-8px',130,20,aur)+svg('top:-20px;right:-8px;transform:scaleX(-1)',130,20,aur)+RG+svg('bottom:-6px;left:-16px',52,20,trees)+svg('bottom:-6px;right:-16px;transform:scaleX(-1)',52,20,trees)
 +svg('top:-17px;left:calc(50% - 30px)',60,12,star(6,6,4,N3)+star(30,6,5.5,N3)+star(54,6,4,N3))+svg('bottom:-18px;left:calc(50% - 30px)',60,12,star(6,6,4,U2)+star(30,6,5.5,N3)+star(54,6,4,U3)))
# 35 Sunrise (Rare)
R1,R2,R3,R4='#f59a23','#f6c445','#f7a8c4','#e2633d'
sun=''.join(g(30,30,a,f'<path d="M-3.5 -20L0 -30L3.5 -20Z" fill="{R1}"/>') for a in range(-75,76,25))+f'<path d="M12 30A18 18 0 0 1 48 30Z" fill="{R2}"/><path d="M19 30A11 11 0 0 1 41 30Z" fill="{R1}"/>'
hill=f'<path d="M0 22C14 4 30 4 44 14C54 6 66 8 76 22Z" fill="{R4}"/><path d="M30 22C40 12 54 10 76 22Z" fill="#c8452f"/>'
bird=lambda: st('M0 5Q4 0 8 5Q12 0 16 5','#5b3a2e',1.8)
add('sunrise','Sunrise',ring('fc-sunrise',R1),svg('top:-31px;left:calc(50% - 30px)',60,30,sun)+RG+svg('bottom:-8px;left:-16px',76,22,hill)+svg('bottom:-8px;right:-16px;transform:scaleX(-1)',76,22,hill)
 +svg('top:-20px;left:40px',50,18,cloud(R3,None,.85))+svg('top:-18px;right:46px',40,14,cloud('#fbd3e2',None,.68))+svg('top:-22px;right:110px',16,6,bird())+svg('top:-14px;right:96px;transform:scale(.7)',16,6,bird()))
# 36 Moon phases (Uncommon)
M1,M2,M3='#4a4f8f','#f4e9c1','#2b2f5c'
def moon(x,ph):
    b=ci(x,10,8,M3)
    if ph==4: return ci(x,10,8,M2)
    if ph==0: return b
    w=8*abs(2-ph)/2
    lit=f'<path d="M{x} 2A8 8 0 0 1 {x} 18A{f(w)} 8 0 0 {1 if ph<2 else 0} {x} 2Z" fill="{M2}"/>' if ph<=2 else f'<path d="M{x} 2A8 8 0 0 1 {x} 18A{f(w)} 8 0 0 1 {x} 2Z" fill="{M2}"/>'
    return b+lit
phs=''.join(moon(10+k*24,p) for k,p in enumerate((0,1,2,3,4)))
phs2=''.join(g(0,0,0,f'<g transform="translate({2*(10+k*24)} 0) scale(-1 1)">{moon(10+k*24,p)}</g>') for k,p in enumerate((3,2,1,0)))
cres=f'<path d="M20 2A13 13 0 1 0 30 24A10.500 10.500 0 1 1 20 2Z" fill="{M2}"/>'+star(6,8,4,M2)+star(33,6,3,M2)
add('moon','Moon phases',ring('fc-moon',M1),RG+svg('top:-15px;left:calc(50% - 106px)',116,20,phs)+svg('top:-15px;left:calc(50% + 14px)',96,20,phs2)
 +svg('top:-20px;right:-16px',38,30,cres)+svg('bottom:-12px;left:-14px',44,16,cloud('#8f94c9','#6d72ad',.78))+svg('bottom:-12px;right:-14px;transform:scaleX(-1)',44,16,cloud('#8f94c9','#6d72ad',.78))
 +svg('top:-18px;left:10px',50,14,star(6,8,5,M2)+star(24,4,3,'#bfc4f0')+star(42,9,4,M2))+svg('bottom:-15px;left:calc(50% - 40px)',80,12,star(6,6,4,M2)+star(28,5,3,'#bfc4f0')+star(52,7,5,M2)+star(74,5,3,'#bfc4f0')))
# 37 Rainbow (Rare)
RB=['#e2483d','#f59a23','#f6c445','#49b369','#3f8fd0']
arc=''.join(f'<path d="M{6+k*3.2} 40A{34-k*3.2} {34-k*3.2} 0 0 1 40 {6+k*3.2}" fill="none" stroke="{c}" stroke-width="3.3"/>' for k,c in enumerate(RB))
rcl=cloud('#fff','#dff1fd',.6)
add('rainbow','Rainbow',ring('fc-rainbow','#6bb8e0'),svg('top:-20px;left:-20px',40,40,arc)+svg('bottom:-20px;right:-20px;transform:rotate(180deg)',40,40,arc)+RG
 +svg('top:-17px;left:14px',34,12,rcl)+svg('top:26px;left:-34px',34,12,rcl)+svg('bottom:-17px;right:14px',34,12,rcl)+svg('bottom:26px;right:-34px',34,12,rcl)
 +svg('bottom:-14px;left:36px',50,12,star(6,6,5,RB[2])+star(26,6,3.4,RB[0])+star(44,6,4,RB[4]))+svg('top:-14px;right:60px',50,12,star(6,6,4,RB[3])+star(24,6,3.4,RB[1])+star(44,6,5,RB[2])))
# 38 Comet (Epic)
C1,C2,C3='#3b4a8c','#7cc4f5','#bfe3fb'
def comet(s=1): return f'<g transform="scale({s})"><path d="M118 14L2 4L118 26Z" fill="{C1}"/><path d="M118 15L24 9L118 24Z" fill="{C2}"/><path d="M118 16L60 13L118 22Z" fill="{C3}"/>{ci(120,18,11,C2)}{ci(120,18,7.5,"#fff")}{ci(40,3,1.6,C3)}{ci(70,2,1.2,C3)}{ci(20,12,1.4,C2)}</g>'
add('comet','Comet',ring('fc-comet',C1),RG+svg('top:-30px;right:-18px',132,32,comet())+svg('bottom:-22px;left:-10px;transform:rotate(180deg) scale(.62);transform-origin:center',132,32,comet())
 +svg('top:-18px;left:30px',60,14,star(8,7,6,YL)+star(30,5,3.4,C3)+star(50,9,4.4,'#fff4c2'))+svg('bottom:-17px;right:40px',60,14,star(8,7,4,C3)+star(30,6,5.5,YL)+star(52,8,3.4,C2)))
# 39 Amethyst geode (Epic)
A1,A2,A3,A4,RK='#8b5bd6','#b99aee','#6b42b0','#e3d4fb','#8a8494'
def crow(spec,cols):
    out=''
    for k,(x,h,w,a) in enumerate(spec):
        c1,c2=cols[k%len(cols)]; out+=dia(x,19-.8*h,a,h,w,c1,c2)
    return out
AC=[(A3,A1),(A1,A2),(A2,A4)]
arow=crow([(8,7,3.6,-18),(18,10,4.6,-6),(30,8,4,8),(41,10.500,5,-4),(53,7,3.6,12),(64,9,4.4,-10),(76,6,3.2,6),(86,8,3.8,-4)],AC)
aside=dia(18,10,-90,16,6,A3,A1)+dia(16,22,-78,13,5,A1,A2)+dia(18,34,-100,15,5.500,A2,A4)
add('geode','Amethyst geode',ring('fc-geode',RK,6),svg('top:-20px;left:-4px',96,20,arow)+svg('bottom:-20px;right:-4px;transform:rotate(180deg)',96,20,arow)+svg('top:-20px;right:26px',60,20,crow([(8,8,4,-10),(20,10.500,5,4),(33,7,3.6,14),(44,9,4.2,-6)],AC))
 +svg('left:-30px;top:6px',30,44,aside)+svg('right:-30px;top:6px;transform:rotate(180deg)',30,44,aside)+RG
 +svg('bottom:-17px;left:50px',50,14,star(7,7,6,A4)+star(28,6,3.6,A2)+star(44,8,4.4,A4)))
# 40 Sand dunes (Uncommon)
D1,D2,D3='#e0b973','#c9974d','#f0d59e'
dune=f'<path d="M0 22C20 4 44 2 70 14C90 4 116 6 140 22Z" fill="{D1}"/><path d="M0 22C20 4 44 2 70 14C58 16 40 18 30 22Z" fill="{D3}"/><path d="M70 14C90 4 116 6 140 22H96C92 18 82 16 70 14Z" fill="{D2}"/>'
palm=st('M12 34C12 24 13 18 15 12','#7a5233',3)+''.join(fl(15,12,a,13,c) for a,c in ((-160,'#2f8a4d'),(-110,'#4caf6a'),(-60,'#2f8a4d'),(-10,'#4caf6a'),(200,'#4caf6a')))
add('dunes','Sand dunes',ring('fc-dunes',D1),svg('bottom:-9px;left:-14px',140,22,dune)+svg('bottom:-9px;right:-14px;transform:scaleX(-1)',140,22,dune)+RG+svg('top:-32px;left:20px',30,36,palm)+svg('top:-20px;right:30px',26,26,ci(13,13,10,YL)+ci(13,13,6.5,'#f59a23')))
# 41 Obsidian (Epic)
B1,B2,B3,B4='#2e2a3a','#4a4460','#7b6fa8','#b8adde'
OC=[(B1,B2),(B2,B3),(B3,B4)]
orow=crow([(8,8,4.4,-22),(19,10.500,5.500,-8),(32,7,4,10),(43,10,5.200,-2),(56,8,4.4,16),(67,9.500,5,-12),(79,6,3.4,6)],OC)
oside=dia(18,10,-90,17,6.500,B1,B2)+dia(15,22,-76,14,5.500,B2,B3)+dia(18,34,-102,16,6,B3,B4)
edge=''.join(f'<path d="M{x} 9L{x+w/2} {9-h}L{x+w} 9Z" fill="{c}"/>' for x,w,h,c in ((0,10,6,B2),(10,12,9,B1),(22,9,5,B3),(31,13,8,B2),(44,10,6,B1)))
add('obsidian','Obsidian',ring('fc-obsidian',B2,6),svg('top:-20px;left:-4px',90,20,orow)+svg('bottom:-20px;right:-4px;transform:rotate(180deg)',90,20,orow)+svg('top:-13px;right:60px',54,9,edge)+svg('bottom:-13px;left:60px;transform:scaleY(-1)',54,9,edge)
 +svg('left:-30px;top:6px',30,44,oside)+svg('right:-30px;top:6px;transform:rotate(180deg)',30,44,oside)+RG
 +svg('top:-18px;right:130px',40,14,star(8,7,5.500,B4)+star(28,6,3.4,B3))+svg('bottom:-18px;left:130px',40,14,star(10,7,3.4,B3)+star(30,7,5.500,B4)))
# 42 Rain (Uncommon)
W1,W2='#5b9bd6','#9cc6ee'
drops=''.join(drop(x,y,r,c) for x,y,r,c in ((6,10,3.4,W1),(20,16,2.6,W2),(34,9,3,W1),(48,15,2.4,W2),(60,10,3.2,W1)))
umb=f'<path d="M2 16A16 16 0 0 1 34 16Q30 12 26 16Q22 12 18 16Q14 12 10 16Q6 12 2 16Z" fill="#e2483d"/><path d="M18 2V28C18 32 13 32 13 28" fill="none" stroke="#7a5233" stroke-width="2.2" stroke-linecap="round"/>'
add('rain','Rain',ring('fc-rain',W1)+'\n.f-fc-rain{margin:0 12px}',svg('top:-20px;left:-12px',56,18,cloud('#b9c4d6','#8e9bb3'))+svg('top:-17px;left:40px',46,15,cloud('#d3dae6',None,.8))+RG+svg('bottom:-23px;left:20px',66,22,drops)+svg('bottom:-23px;right:60px',66,22,drops)
 +svg('top:-20px;right:-24px;transform:rotate(24deg)',36,32,umb))
# 43 Wind (Uncommon)
V1,V2='#8fb8c9','#5f93a8'
gust=st('M0 5H40C50 5 51 -1 46 -1C43 -1 42 2 44 3',V1,2.4)+st('M8 11H58C68 11 69 17 64 17C61 17 60 14 62 13',V2,2.4)+st('M18 17H38',V1,2.4)
add('wind','Wind',ring('fc-wind',V1),RG+svg('top:-27px;left:-10px',72,20,gust)+svg('bottom:-27px;right:-10px;transform:rotate(180deg)',72,20,gust)
 +svg('top:-22px;right:30px',60,18,fl(4,10,-20,14,'#e07a2f')+fl(28,6,25,12,'#f2b233')+fl(48,12,-35,11,'#49b369'))+svg('bottom:-22px;left:30px',60,18,fl(4,8,15,12,'#49b369')+fl(26,12,-25,14,'#e07a2f')+fl(48,6,30,11,'#f2b233')))
# 44 Orbit (Rare)
P1,P2,P3='#4a4f8f','#f59a23','#f6c445'
planet=ci(22,18,12,P2)+f'<path d="M11 14C16 16 28 16 33 13" fill="none" stroke="#e2633d" stroke-width="3"/><path d="M12 22C18 24 27 24 32 22" fill="none" stroke="{P3}" stroke-width="2.4"/><ellipse cx="22" cy="18" rx="21" ry="5" fill="none" stroke="#bfe3fb" stroke-width="2.4" transform="rotate(-18 22 18)"/>'
rocket=f'<path d="M12 0C18 6 18 16 16 22H8C6 16 6 6 12 0Z" fill="#fff"/><path d="M12 0C15 3 16.5 6 17 9H7C7.500 6 9 3 12 0Z" fill="#e2483d"/><circle cx="12" cy="13" r="2.6" fill="#3f8fd0"/><path d="M8 18L3 25L8 23ZM16 18L21 25L16 23Z" fill="#e2483d"/><path d="M9.5 22H14.500L12 30Z" fill="{P3}"/>'
orb=f'<ellipse cx="60" cy="14" rx="58" ry="11" fill="none" stroke="#8fa0e0" stroke-width="1.4" stroke-dasharray="2 4"/>'+ci(14,7,3.4,'#bfe3fb')+ci(98,22,2.6,P3)
add('orbit','Orbit',ring('fc-orbit',P1,4),RG+svg('top:-26px;right:-16px',46,36,planet)+svg('bottom:-24px;left:-6px;transform:rotate(-50deg)',24,30,rocket)+svg('top:-24px;left:40px',120,28,orb)+svg('bottom:-15px;right:50px',50,12,star(6,6,4,P3)+star(26,6,3,'#bfe3fb')+star(44,6,5,'#fff4c2')))
# 45 Nebula (Legendary)
E1,E2,E3,E4='#8b5bd6','#e06bb5','#5b7be8','#3fc4d6'
neb=(ci(18,26,16,E3)+ci(40,20,18,E1)+ci(62,28,13,E2)+ci(30,34,12,E2)+ci(50,34,11,E4)+ci(42,22,9,'#b99aee')+ci(22,24,7,'#8fa0e0')+ci(60,27,5,'#f7a8c4')
 +star(42,20,7,'#fff')+star(20,22,4,'#fff4c2')+star(62,30,3.4,'#fff')+star(30,36,3,'#fff4c2')+star(54,12,3,'#fff'))
add('nebula','Nebula',ring('fc-nebula',E1,6),svg('top:-34px;left:-24px',80,48,neb)+svg(rot180('bottom:-34px;right:-24px'),80,48,neb)+RG
 +svg('top:-24px;right:30px',70,22,star(10,11,9,'#fff4c2')+star(10,11,4,'#fff')+star(34,8,4,E2)+star(54,14,5.5,E4))+svg('bottom:-22px;left:44px',70,20,star(8,10,5.5,E3)+star(30,8,4,E2)+star(54,11,7,'#fff4c2')+star(54,11,3,'#fff'))
 +svg('top:-12px;left:calc(50% - 30px)',60,10,ci(5,5,2,E2)+ci(22,4,1.5,E4)+ci(40,6,2.4,E3)+ci(56,4,1.5,E2)))
FRAMES=[fit(x) for x in F]
if __name__=='__main__': build('F3',31,FRAMES,'Batch 4: set 3 in flat','Frames 31 to 45 redrawn by hand in the flat style. Light on top, dark below.')
