'use strict';
(() => {
const KEY='points-jp:v2:owned-card-ids:v1';
let selected=new Set(), cards=[], tiers={}, persistent=true, ready=false;
try{const raw=JSON.parse(localStorage.getItem(KEY)||'[]');if(Array.isArray(raw))selected=new Set(raw.filter(v=>typeof v==='string'));}catch{persistent=false;}
const listeners=new Set();
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
function save(){try{localStorage.setItem(KEY,JSON.stringify([...selected]));persistent=true;}catch{persistent=false;}notify();}
function notify(){for(const f of listeners)f();const b=document.getElementById('my-cards');if(b)b.textContent='我的信用卡 ('+cards.filter(c=>selected.has(c.id)).length+')';}
function set(id,on){if(on)selected.add(id);else selected.delete(id);save();}
function clear(){selected.clear();save();}
function mount(){
const b=document.getElementById('my-cards'),d=document.getElementById('card-dialog');if(!b||!d)return;
const title=el('h2','我的信用卡');title.id='card-dialog-title';
const desc=el('p','僅儲存在此瀏覽器，不需要登入，不會傳送卡片選擇。','meta');
const tools=el('div',null,'tools'),q=el('input'),tier=el('select'),list=el('div',null,'pref-list'),foot=el('div',null,'tools'),count=el('p',null,'meta');
q.type='search';q.placeholder='搜尋信用卡';q.setAttribute('aria-label','搜尋信用卡');tier.setAttribute('aria-label','卡片等級');
for(const [v,t] of [['all','所有等級'],...Object.entries(tiers),['owned','已持有']]){const o=el('option',t);o.value=v;tier.append(o);}
const reset=el('button','清除選擇','pref-btn'),close=el('button','完成','pref-btn primary');reset.type=close.type='button';reset.onclick=clear;close.onclick=()=>d.close();
tools.append(q,tier);foot.append(reset,close);d.replaceChildren(title,desc,tools,count,list,foot);
function draw(){count.textContent='已選擇 '+cards.filter(c=>selected.has(c.id)).length+' 張'+(persistent?'':' · 無法使用本機儲存，本次頁面有效');list.replaceChildren();const found=cards.filter(c=>(tier.value==='all'||tier.value==='owned'&&selected.has(c.id)||tier.value===c.tier)&&c.name.toLowerCase().includes(q.value.trim().toLowerCase()));for(const c of found){const l=el('label',null,'pref-row'),i=el('input');i.type='checkbox';i.checked=selected.has(c.id);i.onchange=()=>set(c.id,i.checked);l.append(i,el('span',c.name),el('small',tiers[c.tier]||c.tier));list.append(l);}if(!found.length)list.append(el('p','沒有符合的卡片','empty'));}
q.oninput=tier.onchange=draw;listeners.add(draw);b.onclick=()=>{draw();d.showModal();q.focus();};b.hidden=false;notify();}
async function init(){try{const r=await fetch('cards.json',{cache:'no-cache'});if(!r.ok)throw Error('catalog');const d=await r.json();if(d.schemaVersion!==1||!Array.isArray(d.cards)||!d.tiers)throw Error('catalog');cards=d.cards;tiers=d.tiers;ready=true;mount();}catch{const b=document.getElementById('my-cards');if(b){b.hidden=false;b.disabled=true;b.textContent='信用卡清單暫時無法載入';}}}
window.PointsPreferences={has:id=>selected.has(id),get ready(){return ready;},subscribe:f=>{listeners.add(f);return()=>listeners.delete(f);},card:id=>cards.find(c=>c.id===id),tierLabel:id=>tiers[id]||id,init};
})();