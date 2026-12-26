{
const $=(s,r=document)=>r.querySelector(s), esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const I={c:'<svg class="i c" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',ok:'<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',plus:'<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',dots:'<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.4"/></svg>'};
const groups=[{id:"a",name:"testgroup1",since:"Oct 29",people:["Plum","Mango","Waffles","Otis","Pickle"],pts:[1210,1140,980,760,410]},{id:"b",name:"Book Club",since:"Nov 2",people:["Mango","Plum","Bea"],pts:[890,870,300]},{id:"c",name:"The cousins who never log off",since:"Dec 1",people:["Cleo","Ben","Plum","Bea","Otis","Mango","Kit","Waffles"],pts:[1300,1250,1010,900,720,640,300,120]}];
let at="a",star="a",look="a",making=false;
const G=()=>groups.find(g=>g.id===at), n=k=>`${k} ${k===1?"member":"members"}`;

// The one drop-down: a button and a listbox (or a menu of actions). Focus stays on the button; arrows, Home, End, a letter, Enter, Escape.
let uid=0,shut=null;
function dropdown(el,{label,face,items,value,pick,menu}){
  const id="dd"+uid++;el.classList.add("dd");
  const shown=()=>items.find(i=>i.value===value);
  el.innerHTML=`<button type="button" class="${menu?"ico":"ddb"}" id="${id}" ${menu?'aria-haspopup="menu"':'role="combobox" aria-haspopup="listbox"'} aria-expanded="false" aria-label="${esc(menu?label:label+": "+shown().name)}">${face??`<span>${esc(shown().name)}</span>${I.c}`}</button>`;
  const b=$("button",el);let l=null,i=0;
  const mark=k=>{i=(k+items.length)%items.length;[...l.children].forEach((x,j)=>x.classList.toggle("at",j===i));l.children[i].scrollIntoView({block:"nearest"});b.setAttribute("aria-activedescendant",`${id}-${i}`)};
  const close=()=>{if(!l)return;l.remove();l=null;shut=null;b.setAttribute("aria-expanded","false");b.removeAttribute("aria-activedescendant")};
  const choose=k=>{const v=items[k].value;close();pick(v);if(!D.open)$(`#${el.id} button`)?.focus()};
  const open=()=>{shut?.();shut=close;l=document.createElement("ul");l.className="ddl";l.id=id+"-l";l.setAttribute("role",menu?"menu":"listbox");l.setAttribute("aria-label",label);
    l.innerHTML=items.map((o,j)=>`<li id="${id}-${j}" role="${menu?"menuitem":"option"}" ${menu?"":`aria-selected="${o.value===value}"`} class="${o.sep?"sep ":""}${o.danger?"danger":""}">${o.lead??""}<span class="g">${esc(o.name)}${o.sub?`<small>${esc(o.sub)}</small>`:""}</span>${o.end??""}${!menu&&o.value===value?I.ok:""}</li>`).join("");
    el.append(l);b.setAttribute("aria-expanded","true");b.setAttribute("aria-controls",l.id);mark(Math.max(0,items.findIndex(o=>o.value===value)));
    l.onpointerdown=e=>e.preventDefault();l.onpointermove=e=>{const li=e.target.closest("li");if(li)mark([...l.children].indexOf(li))};l.onclick=e=>{const li=e.target.closest("li");if(li)choose([...l.children].indexOf(li))}};
  b.onclick=()=>l?close():open();b.onblur=close;
  b.onkeydown=e=>{const k=e.key;if(!l){if(["ArrowDown","ArrowUp","Enter"," "].includes(k)){e.preventDefault();open()}return}
    if(k==="ArrowDown")mark(i+1);else if(k==="ArrowUp")mark(i-1);else if(k==="Home")mark(0);else if(k==="End")mark(items.length-1);else if(k==="Enter"||k===" ")choose(i);else if(k==="Escape")close();else if(k==="Tab"){close();return}else if(k.length===1){const f=items.findIndex((o,j)=>j>i&&o.name.toLowerCase().startsWith(k.toLowerCase())),h=f<0?items.findIndex(o=>o.name.toLowerCase().startsWith(k.toLowerCase())):f;if(h>=0)mark(h)}else return;e.preventDefault()};
}
let tt;const toast=t=>{const e=$("#toast");e.textContent=t;e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,2200)};
const av=(p,i)=>`<span class="av" style="--m:${[34,22,46,28,16][i%5]}%" aria-hidden="true">${esc(p[0])}</span>`;
const rowsOf=g=>g.people.map((p,i)=>`<li class="row board${p==="Plum"?" you":""}"><span class="badge${i?"":" hot"}" data-place="${i+1}"></span>${av(p,i)}<span class="grow">${esc(p)}</span><b>${g.pts[i].toLocaleString("en-US")}</b></li>`).join("");
const fold=(t,c,body)=>`<section class="card"><details class="fold"><summary><h2>${t}</h2>${c===null?"":`<span class="chip">${c}</span>`}</summary><div class="folded">${body}</div></details></section>`;
const board=g=>`<section class="card"><div class="head"><h2>Group leaderboard</h2><span class="chip">This week</span></div><ol class="rows">${rowsOf(g)}</ol></section>`;
const members=g=>`<ul class="rows">${g.people.map((p,i)=>`<li class="row">${av(p,i)}<span class="grow">${esc(p)}${p==="Plum"?" (creator)":""}</span></li>`).join("")}</ul>`;
const items=()=>groups.map(g=>({value:g.id,name:g.name,sub:n(g.people.length),lead:`<span class="tile" aria-hidden="true">${esc(g.name[0].toUpperCase())}</span>`,end:g.id===star?'<span class="star1" title="Opens first">★</span>':""}));
const actions=()=>[{value:"star",name:star===at?"Don't open this first":"Open this group first"},{value:"rename",name:"Rename group"},{value:"reset",name:"Reset invite link"},{value:"leave",name:"Leave group",sep:true,danger:true},{value:"delete",name:"Delete group",danger:true}];
function act(v){if(v==="star"){star=star===at?null:at;draw();toast(star?`${G().name} opens first now`:"No group opens first")}else if(v==="rename")ask("Rename group","Group name",G().name,"Save",x=>{G().name=x});else toast({reset:"This would make a new link",leave:"This would ask first, then leave",delete:"This would ask first, then delete"}[v])}
function go(v){if(v==="new")return ask("New group","Name","","Create group",x=>{const id="g"+Date.now();groups.push({id,name:x,since:"today",people:["Plum"],pts:[0]});at=id});at=v;draw()}
const D=$("#dlg");
function ask(t,l,v,ok,done){D.innerHTML=`<form><div class="hd"><h2 id="dt">${t}</h2><button type="button" class="close" aria-label="Close"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><label for="dn">${l}<input id="dn" autofocus maxlength="30" autocomplete="off" value="${esc(v)}"></label><div class="r"><button class="primary">${ok}</button></div></form>`;$(".close",D).onclick=()=>D.close();$("form",D).onsubmit=e=>{e.preventDefault();const x=$("#dn").value.trim();if(!x)return;done(x);D.close();draw()};D.showModal()}
D.onclick=e=>{if(e.target===D)D.close()};
function invite(){D.innerHTML=`<div class="hd"><h2 id="dt">Invite players</h2><button type="button" class="close" aria-label="Close"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><ul class="rows">${["Noor","Sam"].map((p,i)=>`<li class="row">${av(p,i)}<span class="grow">${p}</span><button class="link" data-i>Invite</button></li>`).join("")}</ul><label for="du">Someone else's exact username<input id="du" autocomplete="off"></label><div class="r"><button class="link" id="sl">Share group link</button></div>`;$(".close",D).onclick=()=>D.close();D.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{b.textContent="Invited";b.disabled=true});$("#sl").onclick=()=>toast("This would share the link");D.showModal()}
const head=g=>`<div class="meta"><span class="stack">${g.people.slice(0,5).map(av).join("")}</span><span class="w">${n(g.people.length)}, started ${esc(g.since)}</span><button class="primary" id="inv">Invite</button></div>`;
const SAY={now:"How it is on plor.app today, menu included. Pick New group… to get your screenshot.",a:"A. The group's name is the page's title, and tapping it switches groups. Rename, leave, delete and the star sit behind the three dots.",b:"B. Every group is a pill along the top, so switching is one tap and there is no menu to open. With many groups the row scrolls sideways."};
function draw(){
  const g=G(),P=$("#page");P.classList.toggle("new2",look!=="now");$("#say").textContent=SAY[look];
  if(look==="now"){P.innerHTML=`<section class="card"><div class="chips"><label class="select grow"><span class="sr-only">Group</span><select id="os">${groups.map(x=>`<option value="${x.id}"${!making&&x.id===at?" selected":""}>${esc(x.name)}${x.id===star?" ★":""}</option>`).join("")}<option value="new"${making?" selected":""}>New group…</option></select></label><button aria-label="Open this group first">${star===at?"★":"☆"}</button></div>${making?`<form class="chips" onsubmit="return false"><label class="grow" for="ng">New group's name<input id="ng"></label><button class="primary">Create group</button></form>`:""}<details class="fold" ${making?"open":""}><summary><h3>Group details</h3></summary><div class="folded"><p>Started ${esc(g.since)}</p><form class="chips" onsubmit="return false"><label class="grow" for="rn">Group name<input id="rn" value="${esc(g.name)}"></label><button>Rename</button></form></div></details></section>${board(g)}${fold("Comments",3,"<p>The group's comments.</p>")}${fold("Invite players",null,"<p>Friends to invite, and the group's link.</p>")}${fold("Members",g.people.length,members(g))}`;
    $("#os").onchange=e=>{making=e.target.value==="new";if(!making)at=e.target.value;draw()}}
  else{
    P.innerHTML=`<section class="card">${look==="b"?`<div class="pills" role="group" aria-label="Your groups">${groups.map(x=>`<button data-g="${x.id}" aria-pressed="${x.id===at}"><span class="tile" aria-hidden="true">${esc(x.name[0].toUpperCase())}</span>${esc(x.name)}${x.id===star?" ★":""}</button>`).join("")}<button class="new" data-g="new">${I.plus}New</button></div>`:""}<div class="top">${look==="a"?'<div class="name" id="nm"></div>':`<h2 class="title">${esc(g.name)}</h2>`}<div class="opts" id="mo"></div></div>${head(g)}</section>${board(g)}${fold("Comments",3,"<p>The group's comments.</p>")}${fold("Members",g.people.length,members(g))}`;
    if(look==="a")dropdown($("#nm"),{label:"Group",items:[...items(),{value:"new",name:"New group",sep:true,lead:`<span class="tile" aria-hidden="true">${I.plus}</span>`}],value:at,pick:go});
    dropdown($("#mo"),{label:"Group options",face:I.dots,items:actions(),menu:true,pick:act});
    $("#inv").onclick=invite;P.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>go(b.dataset.g));
    $(".pills [aria-pressed=true]")?.scrollIntoView({block:"nearest",inline:"nearest"});
  }
}
let where="f";
function side(){dropdown($("#d-board"),{label:"Board",items:[{value:"f",name:"Friends"},...groups.map(g=>({value:g.id,name:g.name}))],value:where,pick:v=>{where=v;side()}});$("#mini").innerHTML=rowsOf(groups.find(g=>g.id===where)??groups[1])}
const simple=(id,label,names)=>{let v=names[0];const d=()=>dropdown($(id),{label,items:names.map(x=>({value:x,name:x})),value:v,pick:x=>{v=x;d()}});d()};
simple("#d-timer","Timer",["Normal","Slow","Fast"]);simple("#d-round","Round 2",["Last place picks","Random","Middle","Pairs"]);
const sw=(id,list,on,set)=>{const e=$(id);e.innerHTML=list.map(([v,t])=>`<label class="choice${v===on?" on":""}"><input type="radio" name="${id}" id="${id.slice(1)}-${v}" value="${v}"${v===on?" checked":""}>${t}</label>`).join("");e.onchange=x=>{[...e.children].forEach(c=>c.classList.toggle("on",c.contains(x.target)));set(x.target.value)}};
sw("#look",[["now","Now"],["a","A. Title"],["b","B. Pills"]],"a",v=>{look=v;draw()});
sw("#theme",[["paper","Paper"],["THEME","Cheesecake"],["night","Night"]],"paper",v=>document.documentElement.dataset.theme=v);
draw();side();
}
