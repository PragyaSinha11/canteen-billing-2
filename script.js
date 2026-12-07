const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const inr=n=>'₹'+Number(n).toLocaleString('en-IN');
const DEF=[
{id:1,n:'Veg thali',p:70,c:'Meals',e:'🍛'},{id:2,n:'Masala dosa',p:50,c:'Snacks',e:'🥞'},
{id:3,n:'Samosa',p:15,c:'Snacks',e:'🥟'},{id:4,n:'Veg sandwich',p:35,c:'Snacks',e:'🥪'},
{id:5,n:'Chole bhature',p:60,c:'Meals',e:'🫓'},{id:6,n:'Fried rice',p:55,c:'Meals',e:'🍚'},
{id:7,n:'Tea',p:10,c:'Drinks',e:'🍵'},{id:8,n:'Coffee',p:15,c:'Drinks',e:'☕'},
{id:9,n:'Cold drink',p:25,c:'Drinks',e:'🥤'},{id:10,n:'Gulab jamun',p:20,c:'Sweets',e:'🍮'}];
let items=DEF,orders=[],cart={},cat='All',seq=1;
const KEY='canteen-v1';
try{const d=JSON.parse(localStorage.getItem(KEY)||'null');if(d){items=d.items||DEF;orders=d.orders||[];seq=d.seq||1}}catch(e){}
items=items.map(i=>({...i,s:i.s==null?50:i.s}));
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({items,orders,seq}))}catch(e){}};
$('#date').textContent=new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'});

function toast(t){const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',2200)}
const total=()=>Object.entries(cart).reduce((s,[id,q])=>s+q*items.find(i=>i.id==id).p,0);

const left=i=>i.s-(cart[i.id]||0);
function renderMenu(){
  const cats=['All',...new Set(items.map(i=>i.c))];
  if(!cats.includes(cat))cat='All';
  $('#chips').innerHTML=cats.map(c=>`<button class="btn sm" aria-pressed="${c==cat}" data-cat="${esc(c)}">${esc(c)}</button>`).join('');
  $('#items').innerHTML=items.filter(i=>cat=='All'||i.c==cat).map(i=>`<button class="item" data-add="${i.id}" ${left(i)<=0?'disabled':''}><span class="e">${esc(i.e)}</span><b>${esc(i.n)}</b><span class="p">${inr(i.p)}</span><small class="st ${left(i)<=5?'low':''}">${left(i)<=0?'Out of stock':left(i)+' left'}</small></button>`).join('')||'<div class="empty">No items yet. Add some in the Menu tab.</div>';
}
function renderCart(){
  const ids=Object.keys(cart);
  $('#cart').innerHTML=ids.length?ids.map(id=>{const i=items.find(x=>x.id==id);return `<div class="pit cart-row"><span style="font-size:1.5rem">${esc(i.e)}</span><div class="n"><b>${esc(i.n)}</b><small>${inr(i.p)} each</small></div><div class="q"><button data-dec="${id}" aria-label="Remove one ${esc(i.n)}">−</button><b>${cart[id]}</b><button data-inc="${id}" ${left(i)<=0?'disabled':''} aria-label="Add one ${esc(i.n)}">+</button></div></div>`}).join(''):'<div class="empty pit">Tap an item to start a bill.</div>';
  const t=total();$('#sub').textContent=$('#total').textContent=inr(t);
  $('#payCash').disabled=$('#payUpi').disabled=!t;renderMenu();
}
function renderOrders(){
  const sum=m=>orders.filter(o=>!m||o.mode==m).reduce((s,o)=>s+o.total,0);
  $('#sAll').textContent=inr(sum());$('#sCash').textContent=inr(sum('Cash'));$('#sUpi').textContent=inr(sum('UPI'));$('#sN').textContent=orders.length;
  $('#hist').innerHTML=orders.length?`<table><thead><tr><th>Bill</th><th>Time</th><th>Items</th><th>Mode</th><th>Total</th><th></th></tr></thead><tbody>${[...orders].reverse().map(o=>`<tr><td>#${o.no}</td><td>${esc(o.time)}</td><td>${o.lines.map(l=>esc(l.n)+' ×'+l.q).join(', ')}</td><td><span class="tag ${o.mode=='UPI'?'u':''}">${o.mode}</span></td><td><b>${inr(o.total)}</b></td><td><button class="btn sm" data-view="${o.no}">View</button></td></tr>`).join('')}</tbody></table>`:'<div class="empty pit">No bills yet.</div>';
}
function renderMgr(){
  $('#mgr').innerHTML=`<table><thead><tr><th></th><th>Item</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr></thead><tbody>${items.map(i=>`<tr><td style="font-size:1.4rem">${esc(i.e)}</td><td>${esc(i.n)}</td><td>${esc(i.c)}</td><td>${inr(i.p)}</td><td><div class="stkc"><input class="stk ${i.s<=5?'low':''}" type="number" min="0" value="${i.s}" data-stock="${i.id}" aria-label="Stock of ${esc(i.n)}"><button class="btn sm" style="--c:var(--mn)" data-restock="${i.id}" aria-label="Add 10 ${esc(i.n)}">+10</button></div></td><td><button class="btn sm" style="--c:var(--pk)" data-del="${i.id}" aria-label="Delete ${esc(i.n)}">Delete</button></td></tr>`).join('')}</tbody></table>`;
}
let rng='today';
function renderReports(){
  const day=864e5,start=new Date().setHours(0,0,0,0);
  const from=rng=='today'?start:rng=='week'?start-6*day:0;
  const os=orders.filter(o=>!o.ts||o.ts>=from);
  const catOf=n=>(items.find(i=>i.n==n)||{}).c||'Other';
  const qty={},cats={},pay={Cash:0,UPI:0};let units=0,rev=0;
  os.forEach(o=>{rev+=o.total;pay[o.mode]=(pay[o.mode]||0)+o.total;o.lines.forEach(l=>{units+=l.q;qty[l.n]=(qty[l.n]||0)+l.q;const c=l.c||catOf(l.n);cats[c]=(cats[c]||0)+l.q*l.p})});
  const bars=(obj,fmt,n=8)=>{const e=Object.entries(obj).sort((a,b)=>b[1]-a[1]).slice(0,n),m=e.length?e[0][1]||1:1;return e.length?e.map(([k,v])=>`<div class="bar"><span>${esc(k)}</span><div class="tr"><i style="width:${Math.max(4,v/m*100)}%"></i></div><b>${fmt(v)}</b></div>`).join(''):'<div class="empty">No sales in this period.</div>'};
  const days=[...Array(7)].map((_,k)=>{const d=start-(6-k)*day;return{l:new Date(d).toLocaleDateString('en-IN',{weekday:'short'}),v:orders.filter(o=>o.ts>=d&&o.ts<d+day).reduce((s,o)=>s+o.total,0)}});
  const mx=Math.max(1,...days.map(d=>d.v));
  const low=items.filter(i=>i.s<=5).sort((a,b)=>a.s-b.s);
  $('#rpt').innerHTML=`<div class="stats"><div class="clay stat"><small>Revenue</small><div>${inr(rev)}</div></div><div class="clay stat"><small>Bills</small><div>${os.length}</div></div><div class="clay stat"><small>Items sold</small><div>${units}</div></div><div class="clay stat"><small>Average bill</small><div>${inr(os.length?Math.round(rev/os.length):0)}</div></div></div>
  <div class="rgrid">
  <div class="clay pane"><h2>Top selling items</h2>${bars(qty,v=>v+' sold')}</div>
  <div class="clay pane"><h2>Sales by category</h2>${bars(cats,inr)}</div>
  <div class="clay pane"><h2>Cash vs UPI</h2>${bars(pay,inr)}</div>
  <div class="clay pane"><h2>Last 7 days</h2><div class="cols">${days.map(d=>`<div class="col" title="${inr(d.v)}"><i style="height:${d.v/mx*100}%"></i><small>${d.l}</small></div>`).join('')}</div></div>
  <div class="clay pane"><h2>Low stock</h2>${low.length?low.map(i=>`<div class="bar" style="grid-template-columns:1fr auto"><span>${esc(i.e)} ${esc(i.n)}</span><b class="st low">${i.s?i.s+' left':'Out of stock'}</b></div>`).join(''):'<div class="empty">All items are well stocked.</div>'}</div>
  </div>`;
}
const all=()=>{renderMenu();renderCart();renderOrders();renderMgr();renderReports()};

function openM(id){$(id).classList.add('on')}
function closeAll(){$$('.modal').forEach(m=>m.classList.remove('on'))}
function finish(mode,extra={}){
  const lines=Object.entries(cart).map(([id,q])=>{const i=items.find(x=>x.id==id);i.s-=q;return{n:i.n,q,p:i.p,c:i.c}});
  const o={no:seq++,time:new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}),lines,total:total(),mode,ts:Date.now(),...extra};
  orders.push(o);save();cart={};all();closeAll();showRec(o);
}
function showRec(o){
  const hr='<hr style="border:0;border-top:2px dashed var(--in2);margin:14px 0">';
  $('#receipt').innerHTML=`<div class="center"><h2>🍛 Canteen receipt</h2><div class="mu">Bill #${o.no} · ${esc(o.time)}</div></div>${hr}<div class="rec">${o.lines.map(l=>`<div><span>${esc(l.n)} ×${l.q}</span><span>${inr(l.q*l.p)}</span></div>`).join('')}</div>${hr}<div class="rec"><div><b>Total</b><b>${inr(o.total)}</b></div><div><span>Paid by</span><span>${o.mode}</span></div>${o.mode=='Cash'?`<div><span>Received</span><span>${inr(o.paid)}</span></div><div><span>Change</span><span>${inr(o.paid-o.total)}</span></div>`:''}</div><p class="center mu">Thank you!</p>`;
  openM('#mRec');
}

document.addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t)return;
  const d=t.dataset;
  if(d.tab){$$('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b===t));['bill','orders','reports','menu'].forEach(s=>$('#'+s).hidden=s!=d.tab)}
  if(d.cat){cat=d.cat;renderMenu()}
  if(d.rng){rng=d.rng;$$('[data-rng]').forEach(b=>b.setAttribute('aria-pressed',b===t));renderReports()}
  if(d.restock){items.find(i=>i.id==d.restock).s+=10;save();all()}
  if(d.add||d.inc){const id=d.add||d.inc;if(left(items.find(i=>i.id==id))<=0)return toast('No more stock');cart[id]=(cart[id]||0)+1;renderCart()}
  if(d.dec){if(--cart[d.dec]<=0)delete cart[d.dec];renderCart()}
  if(d.del){items=items.filter(i=>i.id!=d.del);delete cart[d.del];save();all()}
  if(d.view)showRec(orders.find(o=>o.no==d.view));
  if('close' in d)closeAll();
  if(d.q){$('#cIn').value=d.q;cashCalc()}
});
$('#clear').onclick=()=>{cart={};renderCart()};
$('#wipe').onclick=()=>{if(orders.length&&confirm('Clear all order history?')){orders=[];seq=1;save();all()}};
$('#theme').onclick=()=>{const r=document.documentElement,dark=r.dataset.theme?r.dataset.theme=='dark':matchMedia('(prefers-color-scheme:dark)').matches;r.dataset.theme=dark?'light':'dark';$('#theme').textContent=dark?'🌙':'☀️'};

$('#payUpi').onclick=()=>{$('#uAmt').textContent=inr(total());openM('#mUpi')};
$('#uOk').onclick=()=>finish('UPI');
$('#payCash').onclick=()=>{const t=total();$('#cAmt').textContent=inr(t);$('#cIn').value='';
  const opts=[...new Set([t,Math.ceil(t/50)*50,Math.ceil(t/100)*100,500].filter(x=>x>=t))].slice(0,4);
  $('#quick').innerHTML=opts.map(v=>`<button class="btn sm" data-q="${v}">${inr(v)}</button>`).join('');
  cashCalc();openM('#mCash');setTimeout(()=>$('#cIn').focus(),50)};
function cashCalc(){const p=+$('#cIn').value||0,t=total();$('#cChg').textContent=inr(Math.max(0,p-t));$('#cOk').disabled=p<t}
$('#cIn').oninput=cashCalc;
$('#cOk').onclick=()=>finish('Cash',{paid:+$('#cIn').value});
$('#add').onclick=()=>{
  const n=$('#nName').value.trim(),p=+$('#nPrice').value,c=$('#nCat').value.trim()||'Other',s=Math.max(0,Math.floor(+$('#nStock').value)||0),e=$('#nEmo').value.trim()||'🍽️';
  if(!n||!(p>0))return toast('Enter a name and a price above 0');
  items.push({id:Date.now(),n,p,c,e,s});save();all();['#nName','#nPrice','#nCat','#nEmo','#nStock'].forEach(s=>$(s).value='');toast('Item added');
};
document.addEventListener('change',e=>{const id=e.target.dataset.stock;if(!id)return;const i=items.find(x=>x.id==id);i.s=Math.max(0,Math.floor(+e.target.value)||0);if(cart[id]>i.s){i.s?cart[id]=i.s:delete cart[id]}save();all()});
document.addEventListener('keydown',e=>{if(e.key=='Escape')closeAll()});
all();
