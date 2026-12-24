// Reads Monkeytype's themes.ts (not kept here: GPL-3.0; only colour values are used, M14 L21) and fits each scheme to Plor's slots,
// changing only lightness, and only as far as WCAG 2.2 AA (4.5:1) needs. Run: node build.mjs <themes.ts> <out.html>
import { readFileSync } from "node:fs";
const src = readFileSync(process.argv[2], "utf8").split("export const themes")[1];
const themes = {};
for (const m of src.matchAll(/^  "?([a-z0-9_]+)"?: \{([\s\S]*?)^  \},/gm)) {
  const t = Object.fromEntries([...m[2].matchAll(/(\w+): "(#[0-9a-fA-F]+)"/g)].map((x) => [x[1], full(x[2])]));
  t.hasCss = /hasCss: true/.test(m[2]); themes[m[1]] = t;
}
function full(h){h=h.toLowerCase();return h.length<6?"#"+[...h.slice(1)].map(c=>c+c).join(""):h}
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const hex=c=>"#"+c.map(v=>Math.round(v).toString(16).padStart(2,"0")).join("");
const lin=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4;
const gam=v=>255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055);
const lum=c=>{const[r,g,b]=c.map(lin);return .2126*r+.7152*g+.0722*b};
export const ratio=(a,b)=>{const[x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return(x+.05)/(y+.05)};
const over=(t,u,a)=>t.map((c,i)=>Math.round(c*a+u[i]*(1-a)));
function lab(c){const[r,g,b]=c.map(lin);const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459449*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);return[.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]}
function unlab([L,a,b]){const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;return[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s]}
function at(h,L){const[,a,b]=lab(rgb(h));for(let k=1;k>=0;k-=.02){const c=unlab([L,a*k,b*k]);if(c.every(v=>v>=-1e-4&&v<=1.0001))return hex(c.map(v=>gam(Math.min(1,Math.max(0,v)))))}}
export const dist=(a,b)=>{const x=lab(rgb(a)),y=lab(rgb(b));return Math.hypot(...x.map((v,i)=>v-y[i]))};
// nearest lightness (same hue) that passes ok()
function nudge(h,ok){if(ok(h))return h;const L=lab(rgb(h))[0];for(let d=.005;d<1;d+=.005)for(const s of[1,-1]){const l=L+s*d;if(l<0||l>1)continue;const c=at(h,l);if(c&&ok(c))return c}return null}
const R=(a,b)=>ratio(rgb(a),rgb(b));
// some themes set the words you type louder than the text around them: the louder one is the main text
export function derive(t0){
  const loud=R(t0.sub,t0.bg)>R(t0.text,t0.bg)&&R(t0.sub,t0.subAlt)>R(t0.text,t0.subAlt)&&dist(t0.sub,t0.main)>.05;
  const t=loud?{...t0,text:t0.sub,sub:t0.text}:t0;
  const dark=lum(rgb(t.bg))<.18, bg=t.bg;
  // Cards have no outline (M30, "Filled"), so a card stands off its page at least as far as Night's does, 1.10:1: a closer
  // one moves on the way it already leans, or the other way when it runs out of room.
  const L=lab(rgb(t.subAlt))[0],lean=lum(rgb(t.subAlt))<lum(rgb(bg))?-1:1;
  let surface=R(t.subAlt,bg)>=1.1?t.subAlt:null;
  for(const way of[lean,-lean])for(let d=.002;d<.2&&!surface;d+=.002){const l=L+way*d;if(l<0||l>1)break;const c=at(t.subAlt,l);if(c&&R(c,bg)>=1.1&&(lum(rgb(c))-lum(rgb(bg)))*way>0)surface=c}
  if(!surface)return null;
  const on=h=>R(h,bg)>=4.5&&R(h,surface)>=4.5;
  const full=dark?38:26, tintsOk=(h,sa)=>[surface,bg].every(u=>ratio(rgb(h),over(rgb(h),rgb(u),sa/255))>=4.5);
  // the tints give way before a colour does, down to half their strength
  let softA=full, accent=null;
  for(let a=full;a>=full/2;a--)if(on(t.main)&&tintsOk(t.main,a)){softA=a;accent=t.main;break}
  if(!accent){softA=Math.ceil(full/2);accent=nudge(t.main,h=>on(h)&&tintsOk(h,softA))}
  if(!accent)return null;
  const onAccent=[bg,surface,t.text,dark?"#000000":"#ffffff",dark?"#ffffff":"#000000"].find(h=>R(h,accent)>=4.5);
  const tint=(h,a,b)=>[surface,bg].every(u=>{const s=over(rgb(accent),rgb(u),a/255);return ratio(rgb(h),s)>=4.5&&ratio(rgb(h),over(rgb(accent),s,b/255))>=4.5});
  let text=null,strongA=0;
  if(on(t.text))for(let a=softA;a>=full/2&&!text;a--)for(let b=2*a;b>=1.5*a;b--)if(tint(t.text,a,b)){softA=a;strongA=b;text=t.text;break}
  if(!text){softA=Math.ceil(full/2);strongA=full;text=nudge(t.text,h=>on(h)&&tint(h,softA,strongA))}
  if(!text)return null;
  // "Filled" buttons are 8% of the text colour over the card, a danger button 4% (M30).
  const fill=p=>over(rgb(text),rgb(surface),p);
  const muted=nudge(t.sub,h=>on(h)&&ratio(rgb(h),fill(.08))>=4.5); if(!muted)return null;
  const dangerOk=h=>on(h)&&ratio(rgb(h),fill(.04))>=4.5&&R(onAccent,h)>=4.5;
  const base=dark?"#ff5c5c":"#b4232f";
  const danger=nudge(base,dangerOk);
  return{swapped:loud,dark,bg,surface,text,muted,accent,onAccent,softA,strongA,danger,moved:{card:dist(surface,t.subAlt),textOnFill:ratio(rgb(text),fill(.08))>=4.5,text:dist(text,t.text),muted:dist(muted,t.sub),accent:dist(accent,t.main),danger:danger&&dist(danger,base)},hier:R(text,surface)/R(muted,surface),cardStep:dist(bg,surface)};
}
export {themes};
