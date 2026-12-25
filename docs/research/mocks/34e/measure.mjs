// node measure.js <Set...>: how far each frame's drawn pixels stick out above and below its row (px), from preview_<Set>.html.
// Counts painted pixels, so rotated shapes are measured exactly. Exits 1 if any frame is over 20px.
import {chromium} from 'playwright';
const __dirname=import.meta.dirname;(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900},deviceScaleFactor:1});
let bad=0;
for(const s of process.argv.slice(2)){await p.goto('file://'+__dirname+'/preview_'+s+'.html');await p.waitForTimeout(300);
const ids=await p.evaluate(()=>{const L=document.querySelector('.lt');for(const e of L.querySelectorAll('*'))if(!e.closest('.row')&&!e.querySelector('.row'))e.style.visibility='hidden';
 return [...L.querySelectorAll('.row')].map(r=>[...r.classList].find(c=>c.startsWith('f-')))});
for(let i=0;i<ids.length;i++){const row=p.locator('.lt .row').nth(i);await p.evaluate(i=>document.querySelectorAll('.lt .row').forEach((r,k)=>r.style.visibility=k===i?'':'hidden'),i);const R=await row.boundingBox();const M=60;
 const clip={x:Math.max(0,R.x-M),y:Math.max(0,R.y-M),width:R.width+2*M,height:R.height+2*M};
 const png=(await p.screenshot({clip,fullPage:true})).toString('base64');
 const r=await p.evaluate(async({png,top,h})=>{const im=new Image();im.src='data:image/png;base64,'+png;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);
  const d=x.getImageData(0,0,c.width,c.height).data,bg=[d[0],d[1],d[2]];let first=-1,last=-1;
  for(let y=0;y<c.height;y++){let hit=false;for(let xx=0;xx<c.width;xx++){const k=(y*c.width+xx)*4;if(Math.abs(d[k]-bg[0])+Math.abs(d[k+1]-bg[1])+Math.abs(d[k+2]-bg[2])>24){hit=true;break}}if(hit){if(first<0)first=y;last=y}}
  return [top-first,last-(top+h)+1]},{png,top:Math.round(R.y-clip.y),h:Math.round(R.height)});
 const over=r[0]>20||r[1]>20;if(over)bad++;console.log((over?'OVER ':'ok   ')+s+' '+ids[i]+' top '+r[0]+' bottom '+r[1])}}
console.log('over 20px:',bad);
await b.close();process.exit(bad?1:0)})()
