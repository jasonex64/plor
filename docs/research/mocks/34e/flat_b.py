from kit import *
import math
from styles_1 import g, fl, fflower
from flat_a import ring, RG, star
# Each frame's tier, in the set's order.
T=['Legendary', 'Uncommon', 'Epic', 'Rare', 'Uncommon', 'Rare', 'Legendary', 'Uncommon', 'Epic', 'Epic', 'Rare', 'Rare', 'Epic', 'Uncommon', 'Rare']; F=[]
def add(i,name,css,dec): F.append(dict(id='fb-'+i,no=str(16+len(F)),name=name,tier=T[len(F)],css=css,dec=dec))
def st(d,c,w=4): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
def ci(x,y,r,c): return f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="{c}"/>'
def rot180(style): return style+';transform:rotate(180deg)'
# 16 Cherry blossom
BR,P1,P2,P3='#8a5a44','#f7b6cf','#ee7fa8','#fde3ec'
cb=(st('M18 58C12 42 16 28 32 23C54 17 78 27 106 18',BR)+st('M46 21C48 12 54 8 60 6',BR,3)+st('M80 22C84 14 90 12 96 10',BR,3)
 +fflower(28,24,P1,P2,4.4)+fflower(60,7,P1,P2,4)+fflower(96,10,P3,P2,3.4)+fflower(16,44,P3,P2,3.4)+ci(74,10,2.6,P2)+ci(44,12,2.2,P1))
pet=''.join(g(x,y,a,f'<path d="M0 0Q4 -4 8 0Q4 4 0 0Z" fill="{c}"/>') for x,y,a,c in ((4,6,20,P1),(22,14,-30,P2),(40,5,50,P1)))
add('cherry','Cherry blossom',ring('fb-cherry',P2),RG+svg('top:-27px;left:-22px',110,60,cb)+svg(rot180('bottom:-27px;right:-22px'),110,60,cb)+svg('bottom:-20px;left:60px',50,20,pet)+svg('top:-20px;right:70px',50,20,pet))
# 17 Autumn leaves
A1,A2,A3,A4='#e07a2f','#c8452f','#f2b233','#8a4b25'
def maple(x,y,a,s,c): return g(x,y,a,f'<g transform="scale({s})"><path d="M0 -12L3 -6L8 -8L6 -2L12 0L6 3L8 9L2 6L0 13L-2 6L-8 9L-6 3L-12 0L-6 -2L-8 -8L-3 -6Z" fill="{c}"/><rect x="-.8" y="10" width="1.6" height="7" fill="{A4}"/></g>')
al=maple(18,22,-20,1.1,A1)+maple(40,12,25,.8,A3)+maple(6,42,-50,.75,A2)+fl(52,24,-20,14,A2)+fl(26,40,-110,12,A3)
add('autumn','Autumn leaves',ring('fb-autumn',A1),RG+svg('top:-22px;left:-18px',70,56,al)+svg(rot180('bottom:-22px;right:-18px'),70,56,al)+svg('top:-18px;right:60px',30,24,maple(14,11,30,.7,A2))+svg('bottom:-20px;left:80px',30,24,maple(14,11,-40,.65,A3)))
# 18 Coral reef
S1,S2,S3,S4='#2aa7b8','#ff7a6b','#f7a8c4','#f6c445'
cor=(st('M20 46V26M20 34C12 32 10 24 10 16M20 30C28 28 30 20 30 10M10 24C6 22 4 18 4 14M30 20C34 18 36 16 36 12',S2,5)
 +st('M46 46V30M46 36C52 34 54 28 54 22M46 34C42 32 40 28 40 24',S3,4))
fish=f'<ellipse cx="14" cy="8" rx="10" ry="6" fill="{S4}"/><path d="M22 8L30 2V14Z" fill="{S2}"/><circle cx="9" cy="6.5" r="1.6" fill="#1a1a18"/>'
bub=ci(5,14,4,'#bfe9f0')+ci(16,6,2.6,'#bfe9f0')+ci(24,13,1.8,'#bfe9f0')
add('coral','Coral reef',ring('fb-coral',S1)+'\n.f-fb-coral{margin:0 26px}',svg('bottom:-14px;left:-52px',60,48,cor)+svg('bottom:-14px;right:-52px;transform:scaleX(-1)',60,48,cor)+RG+svg('top:-19px;right:44px',32,16,fish)+svg('top:-22px;left:50px',30,20,bub))
# 19 Mushroom log
L1,L2,M1,M2,M3='#a8744a','#7a5233','#e2483d','#fbf1dc','#49b369'
def mush(s=1): return f'<g transform="scale({s})"><rect x="9" y="14" width="8" height="14" rx="3" fill="{M2}"/><path d="M0 16C0 6 6 0 13 0C20 0 26 6 26 16Z" fill="{M1}"/>{ci(8,8,2.4,M2)}{ci(17,6,2,M2)}{ci(19,12,1.6,M2)}</g>'
moss=ci(8,7,7,M3)+ci(20,8,6,'#2b7a45')+ci(31,7,5,M3)
lady=(f'<path d="M3 13C3 6 8 2 14 2C20 2 25 6 25 13Z" fill="{M1}"/><path d="M21 13C21 9 23 7 26 7C29 8 30 11 29 13Z" fill="#5b3a2e"/><rect x="13.2" y="2" width="1.6" height="11" fill="#5b3a2e"/>'
 +ci(9,8,1.8,'#5b3a2e')+ci(18.5,7,1.8,'#5b3a2e')+ci(8,11.5,1.2,'#5b3a2e')+ci(19,11.5,1.2,'#5b3a2e')+f'<path d="M27 7L30 3M28.5 8L32 6" stroke="#5b3a2e" stroke-width="1.1" stroke-linecap="round"/>')
WM,WM2='#f08fb5','#d96a96'
worm=(st('M4 4C4 14 12 14 12 8C12 2 20 2 20 10C20 16 26 17 30 13',WM,5)+''.join(f'<path d="M{x} {y}l{dx} {dy}" stroke="{WM2}" stroke-width="1.3" stroke-linecap="round"/>' for x,y,dx,dy in ((2,8,4,0),(10,11,4,1),(18,6,4,0),(22,14,3,-2)))
 +ci(30,12.5,3.2,WM)+ci(31,11.5,.9,'#1a1a18'))
add('mush','Mushroom log',ring('fb-mush',L1,6)+f'\n.f-fb-mush .gr{{left:16px;right:16px;height:2px;background:repeating-linear-gradient(90deg,{L2} 0 18px,transparent 18px 30px)}}',
 svg('top:-29px;left:20px',26,28,mush())+svg('top:-22px;left:44px',20,22,mush(.72))+svg('top:-25px;right:30px',24,26,mush(.86))+RG+'<span class="dec gr" style="top:-3px"></span><span class="dec gr" style="bottom:-3px"></span>'
 +svg('bottom:-11px;left:34px',40,14,moss)+svg('bottom:-11px;right:60px;transform:scaleX(-1)',40,14,moss)
 +svg('top:-17px;left:calc(50% - 6px)',34,14,lady)+svg('bottom:-18px;left:calc(50% - 40px)',36,20,worm))
# 20 Cactus
K1,K2,K3,K4='#4caf6a','#2f8a4d','#f08fb5','#e0b973'
cac=(f'<rect x="14" y="8" width="14" height="48" rx="7" fill="{K1}"/>'+st('M14 36H6V24',K1,7)+st('M28 30H37V20',K1,7)+f'<rect x="19.5" y="12" width="3" height="40" rx="1.5" fill="{K2}"/>'+fflower(21,7,K3,'#f6c445',3))
add('cactus','Cactus',ring('fb-cactus',K4)+'\n.f-fb-cactus{margin:0 22px}',RG+svg('left:-42px;bottom:-6px',44,58,cac)+svg('right:-42px;bottom:-6px;transform:scaleX(-1)',44,58,cac)
 +svg('top:-18px;left:calc(50% - 16px)',32,16,ci(16,16,11,'#f6c445')+''.join(g(16,16,a,'<rect x="-1.5" y="-18" width="3" height="5" rx="1.5" fill="#f2b233"/>') for a in (-60,-30,0,30,60))))
# 21 Sunflowers
Y1,Y2,BN,GR='#f6c445','#f2a81f','#7a4b22','#5a9e3c'
def sunf(s=1): return f'<g transform="scale({s})">'+star(20,20,19,Y2,.6,12)+star(20,20,17,Y1,.6,12,.26)+ci(20,20,8.5,BN)+ci(20,20,5,'#9c6530')+'</g>'
add('sunflower','Sunflowers',ring('fb-sunflower',GR),RG+svg('top:-24px;right:-18px',40,40,sunf())+svg('top:-17px;right:26px',30,30,sunf(.68))+svg('bottom:-22px;left:-16px',40,40,sunf(.9))
 +svg('bottom:-15px;left:22px',40,20,fl(2,10,-15,20,GR)+fl(20,12,10,16,'#3f7d2b'))+svg('top:-15px;right:56px',40,20,fl(38,10,165,18,GR)))
# 22 Honeycomb
H1,H2,H3,HD='#f2b233','#f8d362','#d98e15','#3a2a12'
def hexa(x,y,r,c): return '<path d="M'+'L'.join(f'{f(x+math.cos(math.radians(a))*r)} {f(y+math.sin(math.radians(a))*r)}' for a in range(30,390,60))+f'Z" fill="{c}"/>'
hc=hexa(12,12,8.5,H1)+hexa(27.6,12,8.5,H2)+hexa(19.8,25.5,8.5,H3)+hexa(35.4,25.5,8.5,H1)+hexa(43.2,12,8.5,H3)
bee=f'<ellipse cx="9" cy="5" rx="5" ry="3.4" fill="#bfe3fb"/><ellipse cx="15" cy="5" rx="5" ry="3.4" fill="#dff1fd"/><ellipse cx="12" cy="11" rx="9" ry="6" fill="{H2}"/><rect x="8" y="5.4" width="3" height="11.2" fill="{HD}"/><rect x="14" y="5.6" width="3" height="10.8" fill="{HD}"/><circle cx="19" cy="10" r="1.2" fill="{HD}"/>'
drip=f'<path d="M0 0H44V4C44 9 38 9 38 4C38 14 30 14 30 5C30 8 24 8 24 4C24 18 14 18 14 5C14 9 6 9 6 4C6 7 0 7 0 3Z" fill="{H1}"/>'
add('honey','Honeycomb',ring('fb-honey',H1),RG+svg('top:-24px;right:-16px',52,36,hc)+svg(rot180('bottom:-24px;left:-16px'),52,36,hc)+svg('top:-22px;left:60px',24,18,bee)+svg('bottom:-15px;right:50px',44,16,drip))
# 23 Seashells
W1,E1,E2,E3,E4='#5bb8d6','#f7a8c4','#ee7fa8','#f6c445','#ff8f5a'
scal=''.join(f'<path d="M22 30L{f(22+math.cos(math.radians(a))*22)} {f(30+math.sin(math.radians(a))*22)}A22 22 0 0 1 {f(22+math.cos(math.radians(a+30))*22)} {f(30+math.sin(math.radians(a+30))*22)}Z" fill="{E1 if k%2==0 else E2}"/>' for k,a in enumerate(range(195,345,30)))+f'<path d="M14 28H30L28 34H16Z" fill="{E2}"/>'
wave=f'<path d="M0 8C6 0 12 0 18 8C24 0 30 0 36 8C42 0 48 0 54 8V12H0Z" fill="{W1}"/>'
add('shell','Seashells',ring('fb-shell',W1),RG+svg('bottom:-16px;left:-14px',44,36,scal)+svg('top:-20px;right:-14px',36,36,star(18,18,17,E4,.45,5,.2)+ci(18,18,3,E3))
 +svg('top:-11px;left:44px',54,12,wave)+svg('bottom:-13px;right:36px',40,14,ci(6,7,5,'#fbf1dc')+ci(19,8,3.4,E1)+ci(30,6,4.2,'#fbf1dc')))
# 24 Thorny roses
G1,G2,R1,R2,R3='#2b7a45','#49b369','#d6453d','#9e2b2b','#f08a80'
R4='#b5362f'
def rose(s=1):
    b=''.join(f'<ellipse cx="{f(18+math.cos(k*1.2566-1.57)*9.5)}" cy="{f(18+math.sin(k*1.2566-1.57)*9.5)}" rx="8.6" ry="7.4" transform="rotate({k*72} {f(18+math.cos(k*1.2566-1.57)*9.5)} {f(18+math.sin(k*1.2566-1.57)*9.5)})" fill="{R2 if k%2 else R4}"/>' for k in range(5))
    b+=''.join(f'<ellipse cx="{f(18+math.cos(k*1.2566-.9)*5)}" cy="{f(18+math.sin(k*1.2566-.9)*5)}" rx="6" ry="5" transform="rotate({k*72+36} {f(18+math.cos(k*1.2566-.9)*5)} {f(18+math.sin(k*1.2566-.9)*5)})" fill="{R1}"/>' for k in range(5))
    b+=f'<path d="M18 12.5C23 12.5 24.5 17 22 20.5C19.5 24 14 23 13.5 19C13.2 16 15.5 14.5 18 15.2C20 15.8 20.4 18 19 19" fill="none" stroke="{R3}" stroke-width="2" stroke-linecap="round"/>'
    return f'<g transform="scale({s})">{b}</g>'
def rleaf(x,y,a,L,c): return g(x,y,a,f'<path d="M0 0L{f(L*.2)} {f(-L*.3)}L{f(L*.34)} {f(-L*.24)}L{f(L*.48)} {f(-L*.36)}L{f(L*.62)} {f(-L*.24)}L{f(L*.76)} {f(-L*.26)}L{L} 0L{f(L*.76)} {f(L*.26)}L{f(L*.62)} {f(L*.24)}L{f(L*.48)} {f(L*.36)}L{f(L*.34)} {f(L*.24)}L{f(L*.2)} {f(L*.3)}Z" fill="{c}"/>')
rcl=rleaf(30,22,-8,24,G2)+rleaf(24,30,62,18,G1)+rleaf(22,10,-58,15,G1)+rose()
thorn=''.join(f'<path d="M{x} 7L{x+4} 0L{x+8} 7Z" fill="{G1}"/>' for x in (0,26,52,78,104))
add('rose','Thorny roses',ring('fb-rose',G1),svg('top:-10px;left:76px',112,7,thorn)+svg('bottom:-10px;right:76px;transform:scaleY(-1)',112,7,thorn)+RG
 +svg('top:-24px;left:-22px',60,48,rcl)+svg(rot180('bottom:-24px;right:-22px'),60,48,rcl)+svg('top:-21px;right:34px',26,26,rose(.7)))
# 25 Lily pond
B1,B2,LG,LG2,LP,LP2='#6bb8e0','#bfe3fb','#49b369','#2b7a45','#f7a8c4','#ee7fa8'
def pad(r,c): return f'<path d="M{r} {r}L{f(r+r*math.cos(-.5))} {f(r+r*math.sin(-.5))}A{r} {r} 0 1 0 {f(r+r*math.cos(.25))} {f(r+r*math.sin(.25))}Z" fill="{c}"/>'
lotus=''.join(fl(20,22,a,17,LP if k%2 else LP2) for k,a in enumerate((-160,-125,-90,-55,-20)))+fl(20,22,-90,12,'#fde3ec')+ci(20,21,3,'#f6c445')
rip=st('M2 8C10 2 26 2 34 8',B1,2.5)+st('M10 12C16 9 22 9 26 12',B2,2.5)
add('lily','Lily pond',ring('fb-lily',B1),RG+svg('bottom:-17px;left:-12px',34,30,pad(14,LG))+svg('bottom:-12px;left:22px',22,22,pad(9,LG2))+svg('bottom:-15px;right:-10px;transform:scaleX(-1)',34,30,pad(13,LG))
 +svg('top:-21px;right:26px',40,26,lotus)+svg('top:-14px;left:40px',36,14,rip)+svg('bottom:-15px;right:70px',36,14,rip))
# 26 Feathers
F1,F2,F3,F4='#3fb5a8','#3f8fd0','#8b5bd6','#f6c445'
def fea(x,y,a,L,w,c,c2):
    top=f'M0 0C{f(L*.1)} {f(-w)} {f(L*.3)} {f(-w)} {f(L*.42)} {f(-w*.95)}L{f(L*.4)} {f(-w*.35)}L{f(L*.52)} {f(-w*.9)}C{f(L*.7)} {f(-w*.8)} {f(L*.9)} {f(-w*.4)} {L} 0Z'
    bot=f'M0 0C{f(L*.1)} {f(w)} {f(L*.34)} {f(w)} {f(L*.58)} {f(w*.9)}L{f(L*.56)} {f(w*.3)}L{f(L*.68)} {f(w*.8)}C{f(L*.82)} {f(w*.6)} {f(L*.94)} {f(w*.3)} {L} 0Z'
    barbs=''.join(f'<path d="M{f(L*t)} 0L{f(L*t+w*.7)} {f(-w*.62)}M{f(L*t)} 0L{f(L*t+w*.7)} {f(w*.62)}" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".7"/>' for t in (.12,.24,.72))
    return g(x,y,a,f'<path d="{top}" fill="{c}"/><path d="{bot}" fill="{c2}"/>{barbs}<path d="M-9 0H{f(L*.96)}" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>')
fan=fea(22,15,-4,50,6.500,F2,'#2f6fa8')+fea(22,15,-17,40,6,F3,'#6b42b0')+fea(22,15,188,30,6,F1,'#2c8f85')
add('feather','Feathers',ring('fb-feather',F2),RG+svg('top:-20px;left:-20px',120,20,fan)+svg(rot180('bottom:-20px;right:-20px'),120,20,fan)+svg('top:-17px;right:50px',54,16,fea(8,8,3,40,6,F1,'#2c8f85'))+svg('bottom:-17px;left:50px;transform:scaleX(-1)',54,16,fea(8,8,3,40,6,F3,'#6b42b0')))
# 27 Pine and snow
N1,N2,N3,SN,SB='#2f7d5b','#1f5c41','#7a5233','#ffffff','#bfe3fb'
def pine(s=1): return f'<g transform="scale({s})"><rect x="10" y="34" width="5" height="8" fill="{N3}"/><path d="M12.5 0L22 14H3Z" fill="{N1}"/><path d="M12.5 9L24 25H1Z" fill="{N2}"/><path d="M12.5 19L25 36H0Z" fill="{N1}"/><path d="M12.5 0L16.5 6H8.5Z" fill="{SN}"/><path d="M6 16L9 12H16L19 16Z" fill="{SB}"/></g>'
cap=f'<path d="M0 12A8 8 0 0 1 12 6A11 11 0 0 1 32 4A9 9 0 0 1 48 8A7 7 0 0 1 56 14H0Z" fill="{SB}"/><path d="M3 11A7 7 0 0 1 13 5A10 10 0 0 1 31 2.5A8 8 0 0 1 46 7A6 6 0 0 1 53 11Z" fill="{SN}"/>'
def wood(spec): return ''.join(f'<g transform="translate({x} {f(20-42*k)})">{pine(k)}</g>' for x,k in spec)
add('pine','Pine and snow',ring('fb-pine',N1),svg('top:-20px;left:0',96,20,wood(((0,.47),(13,.36),(24,.44),(38,.33),(50,.4),(64,.3))))+svg('top:-20px;right:0;transform:scaleX(-1)',80,20,wood(((0,.45),(14,.34),(26,.42),(42,.3))))+RG
 +svg('top:-13px;left:calc(50% - 30px)',56,14,cap)+svg('bottom:-9px;left:30px;transform:scaleY(-1) scale(.8)',56,14,cap)+svg('bottom:-9px;right:40px;transform:scaleY(-1) scale(.65)',56,14,cap)
 +svg('bottom:-18px;left:calc(50% - 40px)',80,10,ci(5,5,3,SB)+ci(22,4,2,SB)+ci(40,6,2.6,SB)+ci(58,4,2,SB)+ci(74,5,3,SB)))
# 28 Jungle leaves
J1,J2,J3,JR='#1f8a55','#3fb573','#145c3a','#e2483d'
def palm(x,y,a,L,c): return g(x,y,a,f'<path d="M0 0C{f(L*.3)} {f(-L*.34)} {f(L*.8)} {f(-L*.28)} {L} 0C{f(L*.8)} {f(L*.28)} {f(L*.3)} {f(L*.34)} 0 0Z" fill="{c}"/><path d="M0 0H{f(L*.92)}" stroke="{J3}" stroke-width="1.6"/>'+''.join(f'<path d="M{f(L*t)} 0L{f(L*t+5)} {f(-L*.2)}M{f(L*t)} 0L{f(L*t+5)} {f(L*.2)}" stroke="{J3}" stroke-width="1.3"/>' for t in (.3,.5,.7)))
def monstera(x,y,a,R,c,c2):
    pts=[]
    for d in range(0,361,3):
        t=math.radians(d); r=R*(1-.22*abs(math.cos(t/2))**4)
        m=(d+20)%60
        if 40<d<320 and m<8: r*=.62+.38*abs(m-4)/4
        pts.append(f'{f(math.sin(t)*r*.92)} {f(-math.cos(t)*r+R*.15)}')
    return g(x,y,a,f'<path d="M{"L".join(pts)}Z" fill="{c}"/><path d="M0 {f(R*1.2)}V{f(-R*.5)}" stroke="{c2}" stroke-width="2" stroke-linecap="round"/>')
def frond(x,y,a,L,c,c2,lf=.34):
    b=f'<path d="M0 0Q{f(L*.5)} {f(-L*.22)} {L} 0" fill="none" stroke="{c2}" stroke-width="2.2" stroke-linecap="round"/>'
    for k in range(1,9):
        t=k/9; px=L*t; py=-L*.22*4*t*(1-t)*.5*2*.5
        ln=L*lf*(1-abs(t-.45))
        b+=fl(px,py,-62+t*30,ln,c)+fl(px,py,62+t*30,ln,c2 if k%2 else c)
    return g(x,y,a,b)
J4='#57c98a'
jl=frond(26,13,0,62,J2,J1,.19)+frond(22,13,184,32,J2,J1,.24)+monstera(16,9,-40,8.500,J1,J3)+monstera(34,8,20,7.500,J3,J1)+fflower(25,13,JR,'#f6c445',3.2)
toucan=(f'<ellipse cx="15" cy="22" rx="9" ry="12" fill="#2c4a7c"/><path d="M10 14C8 20 10 28 15 30C12 24 13 18 16 13Z" fill="#fff"/><circle cx="17" cy="11" r="7.5" fill="#2c4a7c"/>'
 f'<path d="M21 6C32 3 41 8 42 15C36 12 28 13 22 15Z" fill="#f59a23"/><path d="M22 15C28 13 36 12 42 15C38 19 28 19 22 17Z" fill="#f6c445"/><path d="M38 9C41 10 42 13 42 15L37 13Z" fill="#e2483d"/>'
 f'<circle cx="18.5" cy="10" r="2.6" fill="#fff"/><circle cx="19" cy="10" r="1.3" fill="#1a1a18"/><path d="M11 32L7 42L14 34Z" fill="#2c4a7c"/><path d="M12 33H20" stroke="#f59a23" stroke-width="2.4" stroke-linecap="round"/>')
def hang(L,c): return st(f'M4 0C7 {f(L*.3)} 1 {f(L*.6)} 4 {L}',c,2.2)+''.join(fl(4,L*t,(-30 if k%2 else -150),8,J4 if k%2 else J2) for k,t in enumerate((.25,.5,.75,1)))
vines=g(0,0,0,hang(26,J1))+g(16,0,0,hang(16,J3))+g(30,0,0,hang(22,J1))
thead=(f'<circle cx="11" cy="12" r="9" fill="#2c4a7c"/><path d="M4 14C6 20 12 21 15 19C10 19 8 16 9 12Z" fill="#fff"/><path d="M17 6C30 2 42 7 44 14C37 11 27 12 19 15Z" fill="#f59a23"/><path d="M19 15C27 12 37 11 44 14C40 19 28 20 19 18Z" fill="#f6c445"/><path d="M40 8C43 9 44 12 44 14L39 12Z" fill="#e2483d"/>'
 f'<circle cx="13" cy="10" r="3" fill="#fff"/><circle cx="13.500" cy="10" r="1.500" fill="#1a1a18"/>')
vines=g(0,0,0,hang(18,J1))+g(16,0,0,hang(11,J3))+g(30,0,0,hang(15,J1))+g(46,0,0,hang(9,J3))
add('jungle','Jungle leaves',ring('fb-jungle',J1,6)+'\n.f-fb-jungle{margin-right:34px}',svg('top:-20px;left:-26px',120,20,jl)+svg(rot180('bottom:-20px;right:-26px'),120,20,jl)+RG
 +svg('right:-50px;top:8px',52,46,st('M0 40C14 38 30 40 50 34','#7a5233',4)+fl(40,35,-30,12,J2)+fl(30,38,-150,10,J1)+f'<g transform="translate(4 -4)">{toucan}</g>')+svg('bottom:-20px;left:60px',56,20,vines)+svg('top:-15px;left:120px',60,14,fl(4,10,-20,16,J2)+fl(22,11,-160,12,J1)+fl(30,9,-25,18,J4)))
# 29 Wheat
WH,WD,WL='#e3b341','#b98512','#f6dc8a'
def ear(flip=False):
    b=st('M22 52C10 40 8 20 20 4',WD,2.6)
    for k,(x,y,a) in enumerate(((19,44,-155),(13,35,-170),(10,25,170),(12,15,150),(17,7,125))): b+=fl(x,y,a,12,WH if k%2==0 else WL)
    for k,(x,y,a) in enumerate(((22,42,-55),(17,33,-45),(15,23,-35),(17,13,-25))): b+=fl(x,y,a,11,WL if k%2==0 else WH)
    b+=fl(20,4,-70,12,WH)
    return f'<g transform="translate(30 0) scale(-1 1)">{b}</g>' if flip else b
CRU,CRD,CRL='#c98a45','#9c6530','#f0cf9a'
loaf=(f'<path d="M3 22C1 10 12 3 26 3C40 3 51 10 49 22C48.6 25 46 26 43 26H9C6 26 3.4 25 3 22Z" fill="{CRU}"/><path d="M3 22C3.4 25 6 26 9 26H43C46 26 48.6 25 49 22C40 24 12 24 3 22Z" fill="{CRD}"/>'
 +''.join(f'<path d="M{x} 9L{x+7} 17" stroke="{CRL}" stroke-width="3.2" stroke-linecap="round"/>' for x in (13,22,31)))
slice_=f'<path d="M3 9C1 4 6 1 9 3C10 0 18 0 19 3C22 1 27 4 25 9V20C25 22 24 23 22 23H6C4 23 3 22 3 20Z" fill="{CRU}"/><path d="M6.5 10C6 7 9 6 10 7.5C11 5.5 17 5.5 18 7.5C19 6 22 7 21.5 10V18.5C21.5 19.5 21 20 20 20H8C7 20 6.5 19.5 6.5 18.5Z" fill="{CRL}"/>'
add('wheat','Wheat',ring('fb-wheat',WH),RG+svg('left:-27px;top:0',30,54,ear())+svg('right:-27px;top:0',30,54,ear(True))+svg('top:-22px;left:calc(50% - 26px)',52,28,loaf)+svg('bottom:-17px;right:44px;transform:rotate(-8deg)',28,24,slice_))
# 30 Lavender
V1,V2,V3,VG='#9a7bd1','#7a57b8','#c9b6ec','#5a9e3c'
def sprig(x,y,a,L=44):
    b=st(f'M0 0V{-L}',VG,2.2)+fl(0,-3,-28,13,VG)+fl(0,-7,-152,12,'#3f7d2b')
    n=7
    for k in range(n):
        yy=-L*.38-k*(L*.62/n); s=6.6-k*.55; c=(V2,V1,V3)[k%3]
        b+=fl(0,yy+2,-52,s,c)+fl(0,yy+2,-128,s,c)
    b+=fl(0,-L+1,-90,6,V2)
    return g(x,y,a,b)
lav=sprig(16,20,58,36)+sprig(16,20,71,52)+sprig(16,20,83,62)+sprig(16,20,-64,24)
add('lavender','Lavender',ring('fb-lavender',V1),svg('top:-20px;left:-16px',110,20,lav)+svg(rot180('bottom:-20px;right:-16px'),110,20,lav)+RG
 +svg('top:-14px;right:50px',70,12,fl(6,8,-30,7,V2)+fl(22,6,-150,6,V1)+fl(40,9,-60,7,V3)+fl(58,6,-20,6,V2))+svg('bottom:-14px;left:50px',70,12,fl(6,5,30,7,V1)+fl(24,7,150,6,V2)+fl(42,4,60,7,V3)+fl(60,7,20,6,V1)))
FRAMES=[fit(x) for x in F]
if __name__=='__main__': build('F2',16,FRAMES,'Batch 3: set 2 in flat','Frames 16 to 30 redrawn by hand in the flat style. Light on top, dark below.')
