'use strict';
const $ = id => document.getElementById(id);
const archive = document.body.hasAttribute('data-archive');
const root = archive ? '../' : './';
const today = new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo'}).format(new Date());
const date = s => s.replaceAll('-','/');
const remaining = end => (Date.parse(end)-Date.parse(today))/86400000;
const soon = e => remaining(e.end)>=0 && remaining(e.end)<=14;
const el = (tag,cls,txt) => {
  const n=document.createElement(tag);
  if(cls) n.className=cls;
  if(txt!=null) n.textContent=txt;
  return n;
};
const link = (url,txt,cls) => {
  const a=el('a',cls,txt);
  a.href=url;
  return a;
};
async function get(path){
  const res=await fetch(root+path,{cache:'no-cache'});
  if(!res.ok) throw Error(path);
  return res.json();
}
const paths={
  hotel:'M4 21V4a1 1 0 011-1h14a1 1 0 011 1v17M2 21h20M8 7h2m4 0h2m-8 4h2m4 0h2m-6 10v-5h4v5',
  train:'M5 15V6q0-3 7-3t7 3v9q0 3-3 3H8q-3 0-3-3ZM5 11h14m-7-8v8m-4 3h1m6 0h1M8 18l-3 3m11-3 3 3',
  card:'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM2 10h20M6 15h4'
};
function icon(key){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');
  svg.setAttribute('aria-hidden','true');
  const p=document.createElementNS(svg.namespaceURI,'path');
  p.setAttribute('d',paths[key]||paths.card);
  svg.append(p);
  return svg;
}
function card(e){
  const node=el('article',e.icon==='hotel'?'hotel':'credit');
  node.id=e.id;
  const top=el('div','top'), logo=el('div','logo'), name=el('div','name');
  logo.append(icon(e.icon));
  name.append(el('div','provider',e.provider),el('h3','',e.title));
  const days=remaining(e.end);
  const stamp=days<0?'已截止':days===0?'今天截止':soon(e)?'剩 '+days+' 天':e.requirement||'';
  top.append(logo,name);
  if(stamp) top.append(el('span',days<0?'badge expired':soon(e)?'badge urgent':'badge',stamp));
  const dates=el('dl');
  dates.append(el('dt','',e.deadline+(e.start?'期間':'期限')),el('dd','',(e.start?date(e.start)+' – ':'至 ')+date(e.end)));
  if(e.checkout) dates.append(el('dt','','最晚退房'),el('dd','',date(e.checkout)));
  const details=el('details'), rules=el('ul');
  for(const rule of e.rules) rules.append(el('li','',rule));
  details.append(el('summary','','適用資格與注意事項'),el('p','',e.eligibility),rules);
  const tip=el('p','tip',e.tip);
  const bottom=el('div','bottom');
  const a=link(e.url,'官方活動頁 ↗','external');
  if(new URL(a.href).protocol!=='https:') throw Error('url');
  a.target='_blank';
  a.rel='noopener noreferrer';
  a.setAttribute('aria-label',e.title+' 官方活動頁（另開分頁）');
  bottom.append(details,a);
  node.append(top,el('strong','reward',e.reward),el('p','summary',e.summary),dates,tip,bottom);
  return node;
}
function feed(issue,latest){
  const rows=issue.items.slice().sort((a,b)=>a.end.localeCompare(b.end));
  const past=issue.date!==latest;
  $('issue').textContent=date(issue.date)+'　/　'+(past?'歷史快報':'本期快報');
  document.title='信用卡與點數快報｜'+date(issue.date);
  $('intro').textContent=issue.intro;
  $('note').textContent=issue.note||'';
  if(past) $('msg').append(link('./','← 回到最新一期'));
  let selected='全部';
  const groups=['全部',...new Set(rows.map(e=>e.category)),'14 天內截止'];
  const matches=(e,key)=>key==='全部'||(key==='14 天內截止'?soon(e):e.category===key);
  function draw(){
    const q=$('query').value.trim().toLowerCase();
    const found=rows.filter(e=>matches(e,selected)&&Object.values(e).join(' ').toLowerCase().includes(q));
    for(const b of $('filters').children) b.setAttribute('aria-pressed',b.dataset.key===selected);
    $('count').textContent='共 '+found.length+' 項優惠';
    $('cards').replaceChildren(...found.map(card));
    if(!found.length){
      const empty=el('div','empty','沒有符合條件的優惠。');
      const reset=el('button','','清除篩選');
      reset.onclick=()=>{selected='全部';$('query').value='';draw();$('query').focus()};
      empty.append(reset);
      $('cards').append(empty);
    }
  }
  for(const key of groups){
    const b=el('button','',key+' '+rows.filter(e=>matches(e,key)).length);
    b.dataset.key=key;
    b.onclick=()=>{selected=key;draw()};
    $('filters').append(b);
  }
  $('query').oninput=draw;
  draw();
  $('feed').hidden=false;
}
async function init(){
  const m=await get('manifest.json');
  const dates=[...new Set(m.dates)].filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)).sort().reverse();
  if(!dates.includes(m.latest)) throw Error('manifest');
  $('msg').replaceChildren();
  if(archive){
    for(const d of dates){
      const a=link('../?date='+d,'','issue');
      a.append(el('time','',date(d)),el('span','',m.issues?.[d]?.headline||'信用卡與點數快報'),el('b','',d===m.latest?'最新一期 →':'閱讀 →'));
      $('archive').append(a);
    }
    return;
  }
  const d=new URLSearchParams(location.search).get('date')||m.latest;
  if(!dates.includes(d)){
    $('msg').append('找不到指定期別。',link('./archive/','查看歷史存檔'));
    return;
  }
  const issue=await get('data/'+d+'.json');
  if(issue.date!==d) throw Error('issue date');
  feed(issue,m.latest);
}
init().catch(()=>{$('msg').replaceChildren('暫時無法載入快報。',link(location.href,'重新載入'))});
