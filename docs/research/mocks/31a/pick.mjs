import {themes,derive,dist} from "./derive.mjs";
// An accent may move this far (OKLab distance), hardly visible side by side; two schemes closer than DUP in all four main colours count as one.
const NUDGE=.05, DUP=.045;
const c=Object.entries(themes).map(([n,t])=>({n,t,d:derive(t)}));
const why={};
// Plor's own five, so a borrowed one that looks like one of them is left out
const own={night:{bg:"#121212",surface:"#1c1c1c",text:"#ededea",accent:"#7ea6ff",dark:true},paper:{bg:"#fafaf8",surface:"#ffffff",text:"#1a1a18",accent:"#2457d6"},sky:{bg:"#eef3fa",surface:"#ffffff",text:"#14213d",accent:"#1f5fbf"},moonlit:{bg:"#2a273f",surface:"#211f32",text:"#e0def4",accent:"#9ccfd8",dark:true},ink:{bg:"#000000",surface:"#111111",text:"#ffffff",accent:"#ffd84d",dark:true}};
const keep=Object.entries(own).map(([n,d])=>({n:"plor's "+n,own:true,d:{dark:false,...d}}));
const usable=c.filter(({n,d})=>{
  if(!d) return why[n]="no readable version on its own background",false;
  if(d.moved.text>0) return why[n]="text would change",false;
  if(d.moved.accent>NUDGE) return why[n]="accent would change by "+d.moved.accent.toFixed(2),false;
  if(d.moved.danger>.1) return why[n]="no readable red",false;
  if(d.hier<1.1) return why[n]="quiet text louder than main text",false;
  return true});
// closest to its original first, so of two lookalikes the truer stays
usable.sort((a,b)=>(a.d.moved.accent-b.d.moved.accent)||(a.d.moved.muted-b.d.moved.muted)||(a.n<b.n?-1:1));
for(const x of usable){const twin=keep.find(k=>k.d.dark===x.d.dark&&["bg","surface","text","accent"].every(s=>dist(k.d[s],x.d[s])<DUP));
 if(twin)why[x.n]="looks like "+twin.n;else keep.push(x)}

export const kept=keep.filter(k=>!k.own), out=why, all=c;
