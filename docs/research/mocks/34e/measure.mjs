// node measure.mjs <Set...>: how far each frame's drawn pixels stick out past its row (px), from preview_<Set>.html.
// Counts painted pixels against the same picture without the row, so rotated shapes and drawings that run past their own
// box are measured exactly. Exits 1 if any frame is over 20px above or below, or over 12px at a side.
import {chromium} from 'playwright';
// 20: the room a framed row gets above and below (frame.module.css, margin-block: 22px, less the 2px between rows).
// 12: the shop list's side padding, so art stays inside the shop card (shop.module.css, .goods, padding: 0 12px).
const TALL=20,SIDE=12,M=120;
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900},deviceScaleFactor:1});
let bad=0;
for(const s of process.argv.slice(2)){await p.goto('file://'+import.meta.dirname+'/preview_'+s+'.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
const ids=await p.evaluate(()=>{const L=document.querySelector('.lt');for(const e of L.querySelectorAll('*'))if(!e.closest('.row')&&!e.querySelector('.row'))e.style.visibility='hidden';
 return [...L.querySelectorAll('.row')].map(r=>[...r.classList].find(c=>c.startsWith('f-')))});
const show=i=>p.evaluate(i=>document.querySelectorAll('.lt .row').forEach((r,k)=>r.style.visibility=k===i?'':'hidden'),i);
for(let i=0;i<ids.length;i++){await show(i);const R=await p.locator('.lt .row').nth(i).boundingBox();
 const clip={x:Math.max(0,R.x-M),y:Math.max(0,R.y-M),width:R.width+2*M,height:R.height+2*M};
 const png=(await p.screenshot({clip,fullPage:true})).toString('base64');await show(-1);
 const png0=(await p.screenshot({clip,fullPage:true})).toString('base64');
 const [top,bottom,left,right]=await p.evaluate(async({png,png0,x0,y0,w,h})=>{
  const read=async q=>{const im=new Image();im.src='data:image/png;base64,'+q;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);return [x.getImageData(0,0,c.width,c.height).data,c]};
  const [d,c]=await read(png),[e]=await read(png0);let x1=c.width,x2=-1,y1=c.height,y2=-1;
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const k=(y*c.width+x)*4;
   if(Math.abs(d[k]-e[k])+Math.abs(d[k+1]-e[k+1])+Math.abs(d[k+2]-e[k+2])>24){x1=Math.min(x1,x);x2=Math.max(x2,x);y1=Math.min(y1,y);y2=Math.max(y2,y)}}
  return [y0-y1,y2-(y0+h)+1,x0-x1,x2-(x0+w)+1]},{png,png0,x0:Math.round(R.x-clip.x),y0:Math.round(R.y-clip.y),w:Math.round(R.width),h:Math.round(R.height)});
 const over=top>TALL||bottom>TALL||left>SIDE||right>SIDE;if(over)bad++;
 console.log((over?'OVER ':'ok   ')+s+' '+ids[i]+' top '+top+' bottom '+bottom+' left '+left+' right '+right)}}
console.log('over '+TALL+'px above or below, or '+SIDE+'px at a side:',bad);
await b.close();process.exit(bad?1:0);
