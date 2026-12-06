'use strict';
window.PointsPreferences=(function createPreferences(env){
const KEY='points-jp:v2:owned-card-ids:v1',doc=env.document;
let selected=new Set(),cards=[],tiers={},persistent=true,ready=false,initPromise=null;
const listeners=new Set(),el=(tag,text,cls)=>{const n=doc.createElement(tag);if(text!=null)n.textContent=String(text);if(cls)n.className=cls;return n;};
try{const raw=JSON.parse(env.localStorage.getItem(KEY)||'[]');if(Array.isArray(raw))selected=new Set(raw.filter(v=>typeof v==='string'));}catch{persistent=false;}
const has=id=>selected.has(id),card=id=>cards.find(c=>c.id===id),owned=()=>cards.filter(c=>has(c.id));
function notify(){for(const f of listeners){try{f();}catch(e){env.console?.warn('Card preferences listener:',e);}}}
function save(){try{env.localStorage.setItem(KEY,JSON.stringify([...selected]));persistent=true;}catch{persistent=false;}notify();}
function set(id,on){if(!card(id))return;if(on)selected.add(id);else selected.delete(id);save();}
function clear(){selected.clear();save();}
function search(query,tier){const terms=String(query||'').normalize('NFKC').toLowerCase().trim().split(/\s+/).filter(Boolean);return cards.filter(c=>(tier==='all'||tier==='owned'&&has(c.id)||tier===c.tier)&&terms.every(t=>[c.id,c.name,c.network,tiers[c.tier],...(c.aliases||[])].filter(Boolean).join(' ').normalize('NFKC').toLowerCase().includes(t)));}
function mount(){
 const panel=doc.getElementById('my-card-settings'),host=doc.getElementById('card-settings-content'),status=doc.getElementById('card-settings-status'),count=doc.getElementById('card-settings-count');
 if(!panel||!host||!status||!count)throw Error('settings markup missing');
 const tools=el('div',null,'tools'),q=el('input'),tier=el('select'),list=el('div',null,'pref-list'),chips=el('div',null,'selected-cards'),foot=el('div',null,'tools');
 q.type='search';q.placeholder='搜尋卡片（日文、英文或卡片名稱）';q.setAttribute('aria-label','搜尋信用卡');tier.setAttribute('aria-label','信用卡等級');
 for(const [v,t] of [['all','全部卡片'],['owned','已持有'],...Object.entries(tiers)]){const o=el('option',t);o.value=v;tier.append(o);}
 const reset=el('button','清除選擇','pref-btn'),close=el('button','完成，收合設定','pref-btn primary');reset.type=close.type='button';reset.onclick=clear;close.onclick=()=>{panel.open=false;panel.querySelector('summary')?.focus();};
 tools.append(q,tier);foot.append(reset,close);host.replaceChildren(chips,tools,list,foot);
 function draw(){
  const picked=owned();count.textContent='已選擇 '+picked.length+' 張';status.textContent=persistent?'選擇自動保存在此瀏覽器，不需登入。':'本機儲存不可用；本次頁面選擇仍有效，重新載入可能遺失。';
  const badge=doc.getElementById('my-cards');if(badge)badge.textContent='我的信用卡（'+picked.length+'）';
  chips.replaceChildren();if(!picked.length)chips.append(el('p','尚未選擇信用卡，請勾選下方清單。','empty'));else for(const c of picked){const b=el('button',c.name+' ×','selected-chip');b.type='button';b.setAttribute('aria-label','移除 '+c.name);b.onclick=()=>set(c.id,false);chips.append(b);}
  list.replaceChildren();const found=search(q.value,tier.value||'all');for(const c of found){const l=el('label',null,'pref-row'),i=el('input');i.type='checkbox';i.checked=has(c.id);i.onchange=()=>set(c.id,i.checked);l.append(i,el('span',c.name),el('small',tiers[c.tier]||c.tier));list.append(l);}if(!found.length)list.append(el('p','沒有符合條件的卡片','empty'));
 }
 q.oninput=tier.onchange=draw;listeners.add(draw);draw();
}
function open(){const p=doc.getElementById('my-card-settings');if(p){p.open=true;p.scrollIntoView?.({block:'start',behavior:'smooth'});p.querySelector('summary')?.focus();}}
function bind(){for(const a of doc.querySelectorAll('[data-open-card-settings]'))a.addEventListener('click',e=>{e.preventDefault();open();});if(env.location?.hash==='#my-card-settings')open();}
function init(){
 if(initPromise)return initPromise;
 bind();
 initPromise=(async()=>{try{const r=await env.fetch('cards.json',{cache:'no-cache'});if(!r.ok)throw Error('catalog');const d=await r.json();if(d.schemaVersion!==1||!Array.isArray(d.cards)||!d.tiers||new Set(d.cards.map(c=>c.id)).size!==d.cards.length)throw Error('catalog');cards=d.cards;tiers=d.tiers;mount();ready=true;notify();}catch(e){const s=doc.getElementById('card-settings-status');if(s)s.textContent='信用卡清單暫時無法載入，請重新整理頁面。';env.console?.warn('Card settings:',e);}})();
 return initPromise;
}
return {has,card,owned,search,set,clear,open,init,get ready(){return ready;},subscribe:f=>{listeners.add(f);return()=>listeners.delete(f);},tierLabel:id=>tiers[id]||id};
})(window);
