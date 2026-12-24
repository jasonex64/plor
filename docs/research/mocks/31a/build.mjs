import {readFileSync,writeFileSync} from "node:fs";
import {kept,out,all} from "./pick.mjs"; import names from "./names.mjs";
const a=n=>n.toString(16).padStart(2,"0");
const row=k=>{const d=k.d;return{id:k.n,name:names[k.n],dark:d.dark,bg:d.bg,surface:d.surface,text:d.text,muted:d.muted,accent:d.accent,on:d.onAccent,soft:d.accent+a(d.softA),strong:d.accent+a(d.strongA),danger:d.danger,was:{text:k.t.text,muted:k.t.sub,accent:k.t.main}}};
const rows=kept.map(row); for(const r of rows)if(!r.name)throw r.id;
const used=rows.map(r=>r.name); if(new Set(used).size!==used.length)throw "dup name";
const hue=h=>{const[r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),M=Math.max(r,g,b),m=Math.min(r,g,b),c=M-m;return c<.08?999:((M===r?(g-b)/c+6:M===g?(b-r)/c+2:(r-g)/c+4)%6)*60};
rows.sort((x,y)=>hue(x.accent)-hue(y.accent)||(x.id<y.id?-1:1));
const near=row(all.find(k=>k.n==="8008"));
const g={};for(const[k,v]of Object.entries(out)){if(k==="8008")continue;const s=v.startsWith("accent")?"accent":v.startsWith("text")||v.startsWith("quiet")?"text":v.startsWith("looks")?"twin":"none";(g[s]??=[]).push(k)}
console.log(rows.length,rows.filter(r=>!r.dark).length,Object.entries(g).map(([k,v])=>k+v.length).join(" "));
writeFileSync(process.argv[3],readFileSync(new URL("page.html",import.meta.url),"utf8").replace("/*DATA*/",()=>"const T="+JSON.stringify(rows)+",NEAR="+JSON.stringify(near)+",OUT="+JSON.stringify(g)+";"));
