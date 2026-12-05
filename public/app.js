const K='concert-savings-v1',$=s=>document.querySelector(s);
const today=()=>new Date().toISOString().slice(0,10);
const COL=["#ff6a3d","#ffb938","#4fe0b0","#5cc8ff","#a78bfa","#ff7eb6","#8c95b8","#c3e86b"];
const def=()=>({s:{weekly:80,monthly:200,extra:50,allow:70,months:5},
e:[["EL AL return flight",1190],["Concert ticket",850],["Accommodation share",250],["Food",250],["Local transport",150],["Baggage and fees",150],["Emergency reserve",400]],
d:[{id:"start",date:today(),amt:280,type:"reliable",note:"Starting balance"}],c:{a:false,p:false,d:[0,0,0,0,0],t:[0,0,0,0,0,0]},o:[]});
let S,tab="home";try{S=JSON.parse(localStorage[K])}catch(e){}S=S||def();const snap={};fix();
const persist=()=>{try{localStorage[K]=JSON.stringify(S)}catch(e){}};
const snapNow=()=>{for(const k of["s","e","c"])snap[k]=JSON.stringify(S[k])};
function bump(){S.t=S.t||{};for(const k of["s","e","c"]){const j=JSON.stringify(S[k]);if(snap[k]!==j){if(snap[k]!==undefined)S.t[k]=Date.now();snap[k]=j}}}
bump();
const save=()=>{bump();persist();render();if(cfg){clearTimeout(tm);tm=setTimeout(syncNow,600)}};
const f=n=>"₪"+n.toLocaleString("en",{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2});
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const num=v=>Math.max(0,parseFloat(v)||0);
function calc(){const s=S.s,total=S.e.reduce((a,x)=>a+x[1],0),saved=S.d.reduce((a,x)=>a+x.amt,0),
bonus=S.d.filter(x=>x.type=="bonus").reduce((a,x)=>a+x.amt,0),
inc=s.weekly*52/12+s.monthly+s.extra,avail=inc-s.allow,rem=Math.max(0,total-saved),
req=rem/s.months,gap=req-avail,proj=saved+avail*s.months,short=Math.max(0,total-proj),
need=avail>0?Math.ceil(rem/avail):null;
return{total,saved,bonus,inc,avail,rem,req,gap,proj,short,need,pct:total?Math.min(100,saved/total*100):0}}
const PLAY='<svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" style="display:block"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg>';
const tabs=[["home","+","Overview"],["dep","−","Deposits"],["bud","=","Budget"],["opt","÷","Options"],["chk","×","Checklist"],["plan",PLAY,"Plan"]];
const STEPS=[["Concert ticket","Buy only after the date, location and sale details are official."],["Flights","Compare the real dates and the baggage-inclusive price."],["Accommodation","Confirm the room price and number of nights with your parent."],["Food, transport and fees","Set these allowances aside."],["Emergency reserve","Keep it separate for the unexpected."]];
const isOpen=i=>i==0?S.c.a&&S.c.p:!!S.c.d[i-1];
function fix(){S.c=S.c||{a:false,p:false,d:[0,0,0,0,0]};S.c.t=S.c.t||[0,0,0,0,0,0];S.x=S.x||[];S.o=S.o||[];S.t=S.t||{s:0,e:0,c:0};
S.d.forEach(x=>{if(!x.id)x.id=x.note=="Starting balance"?"start":["l",x.date,x.amt,x.type,x.note||""].join("|")})}
const PREP=["Passport valid for the trip dates","Travel insurance","Parent consent letter for a minor travelling","Phone plan or eSIM sorted","Charger and plug adapter","Tickets and bookings saved offline"];
function add(a,type,note){const b=calc().pct;S.d.push({id:rid(),date:today(),amt:a,type,note});const p=calc().pct;save();if([25,50,75,100].some(m=>b<m&&p>=m))boom()}
function boom(){if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;const w=document.createElement("div");w.className="cf";for(let i=0;i<48;i++){const e=document.createElement("i");e.style.cssText=`left:${Math.random()*100}%;background:${COL[i%8]};animation-delay:${Math.random()*.4}s;--dx:${(Math.random()-.5)*160}px`;w.appendChild(e)}document.body.appendChild(w);setTimeout(()=>w.remove(),2800)}
function donut(c){const r=42,C=2*Math.PI*r;let o=0;return`<svg viewBox="0 0 120 120" width="190" role="img" aria-label="Budget split"><g transform="rotate(-90 60 60)" fill="none" stroke-width="16">${S.e.map((x,i)=>{const l=c.total?x[1]/c.total*C:0,e=`<circle cx="60" cy="60" r="${r}" stroke="${COL[i%8]}" stroke-dasharray="${Math.max(0,l-1.5)} ${C}" stroke-dashoffset="${-o}"/>`;o+=l;return e}).join("")}</g><text x="60" y="58" text-anchor="middle" style="font:800 15px system-ui;fill:#f3f1ff">${f(c.total)}</text><text x="60" y="73" text-anchor="middle" style="font:10px system-ui;fill:#9ba5d6">total</text></svg>`}
let wi=0;
function wif(){const c=calc(),a=c.avail+wi;return`+${f(wi)} a month → ${c.rem<=0?"done":a>0?Math.ceil(c.rem/a)+" months":"–"} <span class="mut">(now ${c.rem<=0?"done":c.need??"–"})</span>`}
function quick(a){add(a,"reliable","Quick add")}
const SK="concert-sync";let cfg=null,ss="",tm=0,busy=false,again=false,stale=false;try{cfg=JSON.parse(localStorage[SK])}catch(e){}
if(cfg)ss="Not synced yet";
const isPhp=u=>/(\.php|\/api\/sync)(\?|$)/.test(u),ep=c=>isPhp(c.url)?`${c.url}?code=${c.code}`:`${c.url}/sync/${c.code}.json`;
const rid=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,"0")).join("");
const cj=o=>JSON.stringify(o,(k,v)=>v&&typeof v=="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort()):v);
function merge(a,b){const o=JSON.parse(JSON.stringify(a));o.t=o.t||{};const bt=b.t||{};
for(const k of["s","e","c"])if((bt[k]||0)>(o.t[k]||0)){o[k]=b[k];o.t[k]=bt[k]}
o.x=[...new Set([...(a.x||[]),...(b.x||[])])].sort();const m=new Map();
[...a.d,...b.d].forEach(x=>{if(x.id&&!o.x.includes(x.id)&&!m.has(x.id))m.set(x.id,x)});
o.d=[...m.values()].sort((p,q)=>(p.date+p.id<q.date+q.id?-1:1));
const om=new Map();[...(a.o||[]),...(b.o||[])].forEach(x=>{if(!x.id||o.x.includes(x.id))return;const y=om.get(x.id);if(!y||(x.u||0)>(y.u||0))om.set(x.id,x)});
o.o=[...om.values()].sort((p,q)=>((p.c||0)-(q.c||0))||(p.id<q.id?-1:1));return o}
function del(i){S.x.push(S.d[i].id);S.d.splice(i,1);save()}
function rst(){if(!confirm("Reset everything?"))return;const old=[...S.x,...S.d.map(x=>x.id),...S.o.map(x=>x.id)].filter(i=>i!="start");S=def();fix();S.x=[...new Set(old)].sort();const n=Date.now();S.t={s:n,e:n,c:n};snapNow();save()}
function setSS(t){ss=t;const e=$("#sst");if(e)e.textContent=t}
async function syncNow(){if(!cfg)return;if(busy){again=true;return}busy=true;setSS("Syncing…");
try{const u=ep(cfg),r=await fetch(u);if(!r.ok)throw 0;const j=await r.json();
const rem=j&&j.v?JSON.parse(j.v):null,before=cj(S);
if(rem&&rem.s&&rem.e&&Array.isArray(rem.d)){S=merge(S,rem);fix();snapNow();persist()}
if(!rem||cj(S)!==cj(rem)){const p=await fetch(u,{method:isPhp(cfg.url)?"POST":"PUT",body:JSON.stringify({v:JSON.stringify(S),u:Date.now()})});if(!p.ok)throw 0}
setSS("Synced "+new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}));
if(cj(S)!==before)stale=true;if(stale&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)){stale=false;render()}}
catch(e){setSS("Offline. Will retry.")}finally{busy=false;if(again){again=false;syncNow()}}}
async function link(url,code,join){url=url.trim().replace(/\/+$/,"");if(!/^https:\/\//.test(url)){alert("The URL should start with https://");return}
try{const r=await fetch(ep({url,code}));if(!r.ok)throw 0;const j=await r.json();
if(join){if(!j||!j.v){alert("Nothing found for that key. Check it and try again.");return}
if(!confirm("This replaces the data on this device with the synced data. Continue?"))return;S=JSON.parse(j.v);fix();snapNow();persist()}
cfg={url,code};localStorage[SK]=JSON.stringify(cfg);ss="";render();await syncNow()}
catch(e){alert("Couldn't reach the sync server. Check the URL (and your Firebase rules, if you use Firebase).")}}
const syncOn=()=>link($("#surl").value,rid()+rid(),false);
function syncJoin(){const p=$("#skey").value.trim().split("|");if(!p[0]||!p[1]){alert("That doesn't look like a sync key");return}link(p[0],p[1],true)}
function copyKey(){const k=cfg.url+"|"+cfg.code;navigator.clipboard.writeText(k).then(()=>setSS("Key copied"),()=>prompt("Copy this key",k))}
function syncOff(){if(confirm("Stop syncing on this device? Your data stays here.")){cfg=null;delete localStorage[SK];render()}}
function syncCard(){return cfg?`<div class="card"><div id="sst" style="font-weight:700">${esc(ss)}</div><p class="mut">Changes sync automatically while the app is open and online.</p><div class="row"><button class="g" style="flex:1" onclick="syncNow()">Sync now</button><button class="g" style="flex:1" onclick="copyKey()">Copy key</button><button class="g" style="flex:1" onclick="syncOff()">Turn off</button></div></div>`
:`<div class="card"><label for="surl">Sync server URL</label><input id="surl" inputmode="url" value="https://concert-savings.netlify.app/api/sync" placeholder="https://yoursite.com/sync.php"><div class="row"><button style="flex:1" onclick="syncOn()">Turn on sync</button></div><div class="mut" style="text-align:center;margin:14px 0 8px">or join from another device</div><label for="skey">Sync key</label><input id="skey" placeholder="Paste the key"><div class="row"><button class="g" style="flex:1" onclick="syncJoin()">Connect</button></div></div>`}
function go(t){const o=tabs.findIndex(x=>x[0]==tab),n=tabs.findIndex(x=>x[0]==t);tab=t;render();scrollTo(0,0);
const d=Math.sign(n-o);if(d){const a=$("#app");a.classList.remove("sl","sr");void a.offsetWidth;a.classList.add(d>0?"sl":"sr")}}
function swipe(d){const i=tabs.findIndex(x=>x[0]==tab)+d;if(i>=0&&i<tabs.length)go(tabs[i][0])}
function home(c){const s=S.s,on=Math.round(c.pct/100*24),done=c.rem<=0;
const bars=Array.from({length:24},(_,i)=>`<i class="${i<on?'on':''}" style="--i:${i}"></i>`).join("");
const st=done?"Goal reached. Every item in the budget is covered.":c.gap>0
?`You're <b>${f(c.gap)} a month short</b> of a ${s.months}-month goal. Extra money from Grandpa or another agreed contribution can cover it.`
:`On track. Saving ${f(c.avail)} a month gets you there in ${s.months} months or less.`;
const ni=S.c.d.findIndex(x=>!x),days=S.s.date?Math.ceil((new Date(S.s.date)-Date.now())/864e5):null,
cd=days===null?"":days<0?"The concert date has passed":`${days} day${days==1?"":"s"} to the concert`,
cs=days===null||days<0||done?"":c.need===null||c.need*30.44>days?"At your reliable rate the goal lands after the concert.":"At your reliable rate the goal lands before the concert.";
return`<h1>Concert trip fund</h1>
<div class="ticket"><div class="tm"><small>Saved so far</small><div class="amt n">${f(c.saved)}</div><small>of ${f(c.total)}</small><div class="bars" aria-hidden="true">${bars}</div></div>
<div class="ts"><div class="n">${done?"✓":c.need??"–"}</div><small>${done?"done":"months<br>to go"}</small></div></div>
<div class="ms">${[25,50,75,100].map(p=>`<span class="${c.pct>=p?"on":""}">${p}%</span>`).join("")}</div>
<p class="status ${done||c.gap<=0?'ok':''}">${st}</p>
${ni<0?"":`<div class="k" onclick="go('chk')" style="margin-top:12px;cursor:pointer"><small>Next up · ${isOpen(ni)?"ready":"locked"}</small><b>${STEPS[ni][0]}</b></div>`}
${cd?`<div class="k" style="margin-top:12px"><small>Countdown</small><b>${cd}</b><small>${cs}</small></div>`:""}
<div class="grid"><div class="k"><small>Still to save</small><b class="n">${f(c.rem)}</b></div>
<div class="k"><small>Needed per month</small><b class="n">${f(c.req)}</b></div>
<div class="k"><small>Reliable per month</small><b class="n">${f(c.avail)}</b></div>
<div class="k"><small>Projected in ${s.months} months</small><b class="n">${f(c.proj)}</b></div></div>
<h2>Savings path</h2><div class="card">${chart(c,s)}<div class="leg"><span><u class="dot" style="background:#ff6a3d"></u>At your reliable rate</span><span><u class="dot" style="background:#9ba5d6"></u>Pace you need</span></div></div>
<h2>Month by month</h2><div class="card">${Array.from({length:Math.min(s.months,12)},(_,i)=>{const t=Math.min(c.total,c.saved+c.req*(i+1)),p=c.saved+c.avail*(i+1);return`<div class="li"><div><b>Month ${i+1}</b><div class="mut">Target ${f(t)}</div></div><b class="n" style="color:${p>=t-.5?"var(--ok)":"var(--warn)"}">${f(Math.max(0,p))}</b></div>`}).join("")}</div>
<h2>Where the money goes</h2><div class="card"><div class="split">${S.e.map((x,i)=>`<i style="flex:${x[1]};background:${COL[i%8]}"></i>`).join("")}</div>
<div class="leg">${S.e.map((x,i)=>`<span><u class="dot" style="background:${COL[i%8]}"></u>${esc(x[0])}<em>${f(x[1])}</em></span>`).join("")}</div></div>
<p class="mut" style="margin-top:18px">Budapest is a proposed destination, not a confirmed concert. All prices are estimates. A parent must approve the ticket purchase.</p>
<p class="mut">Tip: swipe left or right to switch tabs.</p>`}
function dep(c){return`<h1>Deposits</h1>
<div class="card"><label for="da">Amount (₪)</label><input id="da" type="number" inputmode="decimal" placeholder="0">
<div class="row"><select id="dt" aria-label="Type"><option value="reliable">Reliable</option><option value="bonus">Bonus</option></select><input id="dn" placeholder="Note (optional)"></div>
<div class="row"><button style="flex:1" onclick="addD()">Add deposit</button></div>
<div class="row">${[20,50,100,200].map(a=>`<button class="g" style="flex:1" onclick="quick(${a})">+${a}</button>`).join("")}</div></div>
<p class="mut" style="margin-top:12px">Bonus money counts toward your balance (${f(c.bonus)} so far) but never toward the monthly baseline.</p>
<div class="card" style="margin-top:12px">${S.d.slice().reverse().map(x=>{const i=S.d.indexOf(x);return`<div class="li"><div>${esc(x.note||"Deposit")}${x.type=='bonus'?'<span class="tag">Bonus</span>':''}<div class="mut">${x.date}</div></div><b class="n">${f(x.amt)}</b><button class="x" aria-label="Delete deposit" onclick="del(${i})">×</button></div>`}).join("")||'<p class="mut">No deposits yet. Add the first one above.</p>'}</div>`}
function chart(c,s){const W=320,H=150,p=16,m=s.months,ym=Math.max(c.total,c.proj)*1.05||1,X=i=>p+i/m*(W-2*p),Y=v=>H-p-v/ym*(H-2*p);
return`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Projected savings over ${m} months" style="width:100%;display:block;font:11px system-ui;fill:#9ba5d6">
<line x1="${p}" x2="${W-p}" y1="${Y(c.total)}" y2="${Y(c.total)}" stroke="#2c3a7a"/><text x="${p}" y="${Y(c.total)-4}">Goal ${f(c.total)}</text>
<line x1="${X(0)}" y1="${Y(c.saved)}" x2="${X(m)}" y2="${Y(c.total)}" stroke="#9ba5d6" stroke-width="2" stroke-dasharray="5 4"/>
<line x1="${X(0)}" y1="${Y(c.saved)}" x2="${X(m)}" y2="${Y(c.proj)}" stroke="#ff6a3d" stroke-width="3.5" stroke-linecap="round"/>
<circle cx="${X(0)}" cy="${Y(c.saved)}" r="5" fill="#ff6a3d"/><circle cx="${X(m)}" cy="${Y(c.proj)}" r="5" fill="#ff6a3d"/>
<text x="${p}" y="${H-1}">Today</text><text x="${W-p}" y="${H-1}" text-anchor="end">Month ${m}</text></svg>`}
function bud(c){return`<h1>Trip budget</h1><div class="card" style="display:flex;justify-content:center;margin-bottom:12px">${donut(c)}</div><div class="card">
${S.e.map((x,i)=>`<div class="li"><u class="dot" style="background:${COL[i%8]}"></u><input aria-label="Item" value="${esc(x[0])}" onchange="S.e[${i}][0]=this.value;save()"><div class="amtcol"><input class="num" aria-label="Amount" type="number" inputmode="decimal" value="${x[1]}" onchange="S.e[${i}][1]=num(this.value);save()"><div class="mut pc">${c.total?(x[1]/c.total*100).toFixed(1):0}%</div></div><button class="x" aria-label="Remove item" onclick="S.e.splice(${i},1);save()">×</button></div>`).join("")}
<div class="li"><div><b>Total</b></div><b class="n">${f(c.total)}</b></div></div>
<div class="row"><button class="g" style="flex:1" onclick="S.e.push(['New item',0]);save()">Add item</button></div>
<p class="mut">The total is always added up from the items. Prices are estimates, so refresh them before you buy anything.</p>`}
function chk(){const sw=(k,l)=>`<div class="li"><div>${l}</div><button class="${S.c[k]?'':'g'}" onclick="S.c.${k}=!S.c.${k};save()">${S.c[k]?'Yes ✓':'Not yet'}</button></div>`;
return`<h1>Before you buy</h1><div class="card">${sw('a','Concert officially announced')}${sw('p','Parent approved the purchase')}</div>
<h2>Purchase order</h2><div class="card">${STEPS.map((t,i)=>{const d=S.c.d[i],o=isOpen(i);return`<div class="li" style="${o||d?'':'opacity:.45'}"><div><b>${i+1}. ${t[0]}</b><div class="mut">${t[1]}</div></div>${d?`<button class="g" onclick="S.c.d[${i}]=0;save()">Undo</button>`:o?`<button onclick="S.c.d[${i}]=1;save()">Done</button>`:'<span class="tag">Locked</span>'}</div>`}).join("")}</div>
<p class="mut">Each step unlocks when the one before it is done. The ticket unlocks once the concert is official and a parent has approved it.</p>
<h2>Trip prep</h2><div class="card">${PREP.map((t,i)=>`<div class="li"><button class="cb ${S.c.t[i]?"on":""}" aria-pressed="${!!S.c.t[i]}" aria-label="${t}" onclick="S.c.t[${i}]=S.c.t[${i}]?0:1;save()">${S.c.t[i]?"✓":""}</button><div style="${S.c.t[i]?"opacity:.55":""}">${t}</div></div>`).join("")}</div>
<p class="mut">Check the official entry requirements for your passport before you book.</p>`}
const OCATS=["Flight","Hotel","Concert ticket","Transport","Other"],OPL={Flight:"Flights",Hotel:"Hotels","Concert ticket":"Concert tickets",Transport:"Transport",Other:"Other"};
let lastCat="Flight";
function addOpt(cat,name,url,price,note){name=(name||"").trim();if(!name)return false;url=(url||"").trim();
if(url&&!/^https?:\/\//i.test(url))url="https://"+url;lastCat=cat;const n=Date.now();
S.o.push({id:rid(),cat,name,url,price:num(price),note:(note||"").trim(),pick:false,c:n,u:n});save();return true}
function addO(){addOpt($("#oc").value,$("#on").value,$("#ol").value,$("#op").value,$("#oe").value)}
function pickO(id){const x=S.o.find(y=>y.id==id);if(!x)return;const n=Date.now(),was=x.pick;
S.o.forEach(y=>{if(y.cat==x.cat&&y.pick){y.pick=false;y.u=n}});if(!was){x.pick=true;x.u=n}save()}
function delO(id){S.x.push(id);S.o=S.o.filter(x=>x.id!=id);save()}
function opt(c){const ok=x=>/^\w+$/.test(x.id);
return`<h1>Trip options</h1><div class="card"><label for="oc">Category</label><select id="oc">${OCATS.map(k=>`<option${k==lastCat?" selected":""}>${k}</option>`).join("")}</select>
<label for="on" style="margin-top:10px">Name</label><input id="on" placeholder="e.g. Wizz Air TLV to BUD">
<label for="ol" style="margin-top:10px">Link</label><input id="ol" inputmode="url" placeholder="https://…">
<label for="op" style="margin-top:10px">Price (₪)</label><input id="op" type="number" inputmode="decimal" placeholder="Optional">
<label for="oe" style="margin-top:10px">Note</label><input id="oe" placeholder="Optional, e.g. baggage included">
<div class="row"><button style="flex:1" onclick="addO()">Add option</button></div></div>
${S.o.some(ok)?"":'<p class="mut" style="margin-top:14px">Save flights, hotels and other choices here, with a link to each one, then choose your favourite.</p>'}
${OCATS.map(k=>{const l=S.o.filter(x=>x.cat==k&&ok(x));if(!l.length)return"";const pr=l.filter(x=>x.price>0).map(x=>x.price),mn=pr.length>1?Math.min(...pr):null;
return`<h2>${OPL[k]}</h2>`+l.map(x=>`<div class="card opt${x.pick?" pick":""}"><div class="oh"><b>${/^https?:\/\//i.test(x.url)?`<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.name)} ↗</a>`:esc(x.name)}</b>${x.price>0?`<span class="n">${f(x.price)}</span>`:""}</div>
${x.price>0&&x.price==mn?'<span class="tag ok" style="margin:6px 0 0">Cheapest</span>':""}${x.note?`<div class="mut" style="margin-top:4px">${esc(x.note)}</div>`:""}
<div class="row"><button class="${x.pick?"":"g"}" style="flex:1" onclick="pickO('${x.id}')">${x.pick?"Chosen ✓":"Choose"}</button><button class="x" aria-label="Delete option" onclick="delO('${x.id}')">×</button></div></div>`).join("")}).join("")}`}
function plan(c){const s=S.s,fld=(k,l)=>`<div><label>${l}<input type="number" inputmode="decimal" value="${s[k]}" onchange="S.s.${k}=num(this.value);save()"></label></div>`;
return`<h1>Plan</h1><div class="card"><label>Months to goal</label><div class="step"><button class="g" aria-label="Fewer months" onclick="S.s.months=Math.max(1,S.s.months-1);save()">−</button><div class="n">${s.months}</div><button class="g" aria-label="More months" onclick="S.s.months=Math.min(36,S.s.months+1);save()">+</button></div></div>
<h2>Concert date</h2><div class="card"><label for="cdate">Add it once the concert is announced</label><input id="cdate" type="date" value="${s.date||""}" onchange="S.s.date=this.value;save()"></div>
<h2>What if…</h2><div class="card"><label for="wi">Save an extra amount each month</label><input id="wi" type="range" min="0" max="300" step="10" value="${wi}" oninput="wi=+this.value;$('#wo').innerHTML=wif()" style="padding:0;accent-color:#ff6a3d"><div id="wo" style="margin-top:8px;font-weight:700">${wif()}</div></div>
<h2>Reliable income</h2><div class="grid" style="margin-top:0">${fld('weekly','Weekly (₪)')}${fld('monthly','Monthly (₪)')}${fld('extra','Other monthly (₪)')}${fld('allow','Spending allowance (₪)')}</div>
<p class="mut">Weekly income is averaged over 52 weeks. Reliable income is ${f(c.inc)} a month, leaving ${f(c.avail)} for savings after your allowance.</p>
<h2>Sync between devices</h2>${syncCard()}
<h2>Backup</h2><div class="row"><button class="g" style="flex:1" onclick="exp()">Export</button><button class="g" style="flex:1" onclick="$('#im').click()">Import</button><button class="g" style="flex:1" onclick="rst()">Reset</button></div>
<input id="im" type="file" accept=".json" hidden onchange="imp(this.files[0])"><p class="mut">Data lives on this device only. Export now and then.</p>`}
function render(){const c=calc();$("#app").innerHTML={home,dep,bud,opt,chk,plan}[tab](c);
$("#nav").innerHTML=tabs.map(t=>`<button class="${t[0]==tab?'on':''}" onclick="go('${t[0]}')" ${t[0]==tab?'aria-current="page"':''}><b>${t[1]}</b>${t[2]}</button>`).join("")}
function addD(){const a=num($("#da").value);if(!a)return;add(a,$("#dt").value,$("#dn").value.trim())}
function exp(){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(S,null,1)],{type:"application/json"}));a.download="concert-savings-"+today()+".json";a.click()}
function imp(file){if(!file)return;file.text().then(t=>{try{const o=JSON.parse(t);if(o.s&&o.e&&o.d){S=o;fix();save()}else alert("Not a valid backup file")}catch(e){alert("Not a valid backup file")}})}
render();
let tx=0,ty=0,tt=0,swp=false;
document.addEventListener("touchstart",e=>{const t=e.touches[0];tx=t.clientX;ty=t.clientY;tt=Date.now();swp=e.touches.length==1&&!e.target.closest("input[type=range]")&&e.target!==document.activeElement},{passive:true});
document.addEventListener("touchend",e=>{if(!swp)return;swp=false;const t=e.changedTouches[0],dx=t.clientX-tx,dy=t.clientY-ty;if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.6&&Date.now()-tt<800)swipe(dx<0?1:-1)},{passive:true});
syncNow();addEventListener("online",syncNow);document.addEventListener("visibilitychange",syncNow);addEventListener("focus",syncNow);setInterval(()=>{if(!document.hidden)syncNow()},10000);
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
