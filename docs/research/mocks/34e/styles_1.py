from kit import *
import math
def g(x,y,a,body,extra=''): return f'<g transform="translate({x} {y}) rotate({a})"{extra}>{body}</g>'
# ---------- B: Flat (no outlines, solid shapes, max 4 colours) ----------
def fl(x,y,a,L,c):
    w=L*.42
    return g(x,y,a,f'<path d="M0 0Q{f(L/2)} {f(-w)} {L} 0Q{f(L/2)} {f(w)} 0 0Z" fill="{c}"/>')
def fflower(x,y,c,cc,r=4):
    return ''.join(f'<circle cx="{f(x+math.cos(i*1.2566-1.57)*r*1.2)}" cy="{f(y+math.sin(i*1.2566-1.57)*r*1.2)}" r="{r}" fill="{c}"/>' for i in range(5))+f'<circle cx="{x}" cy="{y}" r="{f(r*.75)}" fill="{cc}"/>'
G1,G2,PK,YL='#49b369','#2b7a45','#f08fb5','#f6c445'
bvine=(f'<path d="M20 60C12 44 14 28 30 24C52 19 74 28 104 20" fill="none" stroke="{G2}" stroke-width="4" stroke-linecap="round"/>'
 +fl(17,50,-150,17,G1)+fl(22,34,-112,16,G2)+fl(38,23,-62,20,G1)+fl(57,22,-20,14,G2)+fl(74,25,-48,19,G1)+fl(95,21,-12,13,G2)
 +fflower(51,9,PK,YL)+''.join(f'<circle cx="{x}" cy="{y}" r="3.2" fill="{PK}"/>' for x,y in ((87,9),(94,13),(83,3.5))))
def tri(spec,cols):
    out='';x=0
    for w,h,c in spec:
        out+=f'<path d="M{x} 0H{x+w}L{f(x+w/2)} {h}Z" fill="{cols[c]}"/>'; x+=w
    return out,x
IC={'B':'#7cc4f5','P':'#bfe3fb','D':'#3f8fd0'}
biceL,wL=tri([(12,16,'B'),(9,9,'P'),(14,22,'D'),(10,12,'B'),(8,7,'P'),(12,18,'B')],IC)
biceR,wR=tri([(8,8,'P'),(12,17,'B'),(14,22,'D'),(9,10,'P'),(11,14,'B')],IC)
bsnow='<path d="M0 16A8 8 0 0 1 12 8A11 11 0 0 1 32 6A9 9 0 0 1 48 10A7 7 0 0 1 56 16Z" fill="#bfe3fb"/><path d="M2 13A7 7 0 0 1 13 6A10 10 0 0 1 31 3A8 8 0 0 1 46 8A6 6 0 0 1 54 13Z" fill="#fff"/>'
def dia(x,y,a,h,w,c1,c2): return g(x,y,a,f'<path d="M0 {-h}L{w} 0L0 {f(h*.8)}L{-w} 0Z" fill="{c1}"/><path d="M0 {-h}L0 {f(h*.8)}L{-w} 0Z" fill="{c2}"/>')
bcrystal=dia(13,27,-28,15,6,'#3f8fd0','#7cc4f5')+dia(33,27,28,14,6,'#7cc4f5','#bfe3fb')+dia(23,22,0,20,8,'#7cc4f5','#bfe3fb')
RD,DR,CR,GD='#d6453d','#9e2b2b','#f6e7c8','#f2b233'
bclaw=f'<path d="M4 2H26A4 4 0 0 1 30 6V12H0V6A4 4 0 0 1 4 2Z" fill="{DR}"/>'+''.join(f'<path d="M{x} 11H{x+7}L{x+3.5} 25Z" fill="{CR}"/>' for x in (2,11.5,21))
btail=f'<path d="M12 14C28 12 40 18 38 28C36 36 26 38 20 32" fill="none" stroke="{RD}" stroke-width="6" stroke-linecap="round"/><path d="M26 25L11 27L20 40Z" fill="{GD}"/>'
bspikes=''.join(f'<path d="M{x} 8L{x+4} 0L{x+8} 8Z" fill="{GD}"/>' for x in (0,11,22))
RING='inset:-4px;border-radius:15px'
# ---------- C: Line art (one 1.6px ink line, tiny accents in one colour) ----------
def ink(body): return f'<g fill="none" stroke="var(--text)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">{body}</g>'
def ll(x,y,a,L):
    w=L*.42
    return g(x,y,a,f'<path d="M0 0Q{f(L/2)} {f(-w)} {L} 0Q{f(L/2)} {f(w)} 0 0M0 0H{f(L*.8)}"/>')
def lflower(x,y,r=3.3): return ''.join(f'<circle cx="{f(x+math.cos(i*1.2566-1.57)*r*1.35)}" cy="{f(y+math.sin(i*1.2566-1.57)*r*1.35)}" r="{r}"/>' for i in range(5))
VA='#e0669a'
cvine=(ink('<path d="M19 58C10 44 12 26 30 21C52 15 76 26 104 17"/><path d="M50 18C49 7 61 4 62 11C62.5 15.5 57 15.5 57.5 11.5"/><path d="M84 20L87 10M88 20L93.5 14"/>'
 +ll(15,47,-155,16)+ll(19,32,-118,15)+ll(37,19.5,-68,18)+ll(66,19,-32,14)+ll(77,21.5,-78,13)+ll(97,18,-18,12)+lflower(28,8))
 +f'<circle cx="28" cy="8" r="1.9" fill="{VA}"/><circle cx="87" cy="8" r="2.6" fill="{VA}"/><circle cx="94.5" cy="12.5" r="2.6" fill="{VA}"/>')
FA='#4aa3e6'
ciceL=ink('<path d="M0 0L5 15L10 0L14 9L18 0L24 22L30 0L34 11L38 0L43 16L48 0"/>')+f'<circle cx="24" cy="27" r="1.7" fill="{FA}"/><circle cx="43" cy="21" r="1.4" fill="{FA}"/>'
ciceR=ink('<path d="M0 0L4 10L8 0L13 19L18 0L22 8L26 0L31 14L36 0"/>')+f'<circle cx="13" cy="24" r="1.7" fill="{FA}"/>'
csnow=ink('<path d="M0 14A8 8 0 0 1 12 6A11 11 0 0 1 32 4A9 9 0 0 1 48 8A7 7 0 0 1 56 14"/>')
def ldia(x,y,a,h,w): return g(x,y,a,f'<path d="M0 {-h}L{w} 0L0 {f(h*.8)}L{-w} 0ZM0 {-h}V{f(h*.8)}"/>')
ccrystal=ink(ldia(12,28,-28,14,5.5)+ldia(34,28,28,13,5.5)+ldia(23,22,0,20,7.5))+f'<path d="M40 2Q40 7 45 7Q40 7 40 12Q40 7 35 7Q40 7 40 2Z" fill="{FA}"/>'
cflake=ink('<path d="M10 2V18M3 6L17 14M3 14L17 6M10 5L8 3M10 5L12 3M10 15L8 17M10 15L12 17"/>')+f'<circle cx="10" cy="10" r="1.6" fill="{FA}"/>'
DA='#d6453d'
cclaw=ink('<path d="M2 12C2 5 9 2 16 2C23 2 30 5 30 12"/>'+''.join(f'<path d="M{x} 11Q{x+.5} 20 {x+3.5} 26Q{x+6} 19 {x+6} 11"/>' for x in (3.5,13,22.5)))+''.join(f'<circle cx="{x}" cy="{y}" r="1.5" fill="{DA}"/>' for x,y in ((8,7),(16,5.5),(24,7)))
ctail=ink('<path d="M12 13C29 11 42 18 40 28C38 37 27 39 21 33"/><path d="M22 20.5L24 17M29 22L31.5 19M34.5 26L38 24.5"/>')+f'<path d="M26 26L12 28L21 40Z" fill="{DA}"/>'
LR='inset:-1.6px;border:1.6px solid var(--text);border-radius:13.6px'
SCAL='left:16px;right:16px;height:7px'
FRAMES=[
 dict(id='sb-vines',no='B1',name='Flat: Vines',css=f'.f-sb-vines .sb-ring{{{RING};border:5px solid {G1}}}'.replace('{{','{').replace('}}','}'),
  dec='<span class="dec sb-ring"></span>'+svg('top:-26px;left:-22px',110,60,bvine)+svg('bottom:-26px;right:-22px;transform:rotate(180deg)',110,60,bvine)),
 dict(id='sb-frost',no='B2',name='Flat: Frost',css=f'.f-sb-frost .sb-ring{{{RING};border:5px solid #7cc4f5}}'.replace('{{','{').replace('}}','}'),
  dec='<span class="dec sb-ring"></span>'+svg('left:18px;bottom:-25px',wL,22,biceL)+svg('right:38px;bottom:-25px',wR,22,biceR)+svg('top:-15px;left:44px',56,16,bsnow)+svg('top:-13px;right:96px;transform:scale(.8)',56,16,bsnow)+svg('top:-30px;right:-18px',46,42,bcrystal)),
 dict(id='sb-dragon',no='B3',name='Flat: Dragon',css=(f'.f-sb-dragon .sb-ring{{{RING};border:5px solid {RD}}}'.replace('{{','{').replace('}}','}')
   +f'\n.f-sb-dragon .sb-sc{{{SCAL};background:radial-gradient(circle at 50% 100%,{DR} 0 5.6px,transparent 6px) 0 0/12px 7px round no-repeat}}'.replace('{{','{').replace('}}','}')),
  dec='<span class="dec sb-sc" style="top:-11px"></span><span class="dec sb-sc" style="bottom:-11px;transform:scaleY(-1)"></span><span class="dec sb-ring"></span>'
   +svg('top:-12px;left:-10px',30,26,bclaw)+svg('top:-12px;right:-10px;transform:scaleX(-1)',30,26,bclaw)+svg('bottom:-26px;right:-26px',44,42,btail)+svg('top:-19px;left:calc(50% - 15px)',30,8,bspikes)),
 dict(id='sc-vines',no='C1',name='Line art: Vines',css=f'.f-sc-vines .sc-ring{{{LR}}}'.replace('{{','{').replace('}}','}'),
  dec='<span class="dec sc-ring"></span>'+svg('top:-23.5px;left:-19.5px',110,60,cvine)+svg('bottom:-23.5px;right:-19.5px;transform:rotate(180deg)',110,60,cvine)),
 dict(id='sc-frost',no='C2',name='Line art: Frost',css=f'.f-sc-frost .sc-ring{{{LR}}}'.replace('{{','{').replace('}}','}'),
  dec='<span class="dec sc-ring"></span>'+svg('left:18px;bottom:-30.8px',48,30,ciceL)+svg('right:40px;bottom:-30.8px',36,30,ciceR)+svg('top:-14.8px;left:44px',56,14,csnow)+svg('top:-28px;right:-16px',48,42,ccrystal)+svg('top:-22px;left:-14px',20,20,cflake)),
 dict(id='sc-dragon',no='C3',name='Line art: Dragon',css=(f'.f-sc-dragon .sc-ring{{{LR}}}'.replace('{{','{').replace('}}','}')
   +f'\n.f-sc-dragon .sc-sc{{{SCAL};background:radial-gradient(circle at 50% 100%,transparent 4.3px,var(--text) 4.5px 6px,transparent 6.2px) 0 0/12px 7px round no-repeat}}'.replace('{{','{').replace('}}','}')),
  dec='<span class="dec sc-sc" style="top:-8.4px"></span><span class="dec sc-sc" style="bottom:-8.4px;transform:scaleY(-1)"></span><span class="dec sc-ring"></span>'
   +svg('top:-10.6px;left:-8.6px',32,28,cclaw)+svg('top:-10.6px;right:-8.6px;transform:scaleX(-1)',32,28,cclaw)+svg('bottom:-24.6px;right:-25.6px',46,42,ctail)),
]
if __name__=='__main__': build('S1',1,FRAMES,'Styles test')
