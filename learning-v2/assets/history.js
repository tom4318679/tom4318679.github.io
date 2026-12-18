(() => {
  'use strict';
  const esc = (v='') => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  async function loadJSON(path){
    const r=await fetch(path,{cache:'no-store'});
    if(!r.ok) throw new Error(path+': HTTP '+r.status);
    return r.json();
  }
  function fromIntro(intro){
    if(typeof intro!=='string')return null;
    const s=intro.trim();
    let m=s.match(/英文涵蓋(.+?)[；;](?:日文|日本語)(?:涵蓋|聚焦|[:：])(.+?)(?:。|$)/);
    if(!m)m=s.match(/英語は(.+?)、日本語は(.+?)(?:を扱う正式版[。.]?|。|$)/);
    if(!m)m=s.match(/^(.+?)(?:，|、)?以及(.+?)[。.]?$/);
    if(!m || /(?:金融企業・AIデータ技術・社会教養|金融企業、AIデータ技術、社会教養)/.test(m[2]))return null;
    return {english:m[1].trim().replace(/[，、。]$/,''),japanese:m[2].trim().replace(/[。.]$/,'')};
  }
  function valid(t){return !!(t && typeof t.english==='string' && t.english.trim() && typeof t.japanese==='string' && t.japanese.trim());}
  function topicHTML(t){
    return ['english','japanese'].filter(k=>t[k]).map(k=>'<p><strong>'+(k==='english'?'English':'日本語')+'｜</strong>'+esc(t[k])+'</p>').join('');
  }
  async function getTopics(id){
    const d=await loadJSON('../data/'+encodeURIComponent(id)+'.json');
    const summary=fromIntro(d.intro);
    if(valid(summary))return summary;
    const parts=Array.isArray(d.parts)?d.parts:[];
    const results=await Promise.allSettled(parts.filter(p=>typeof p==='string' && /^[\w.-]+\.json$/.test(p)).map(p=>loadJSON('../data/'+p)));
    const groups={english:[],japanese:[]};
    for(const r of results){
      if(r.status!=='fulfilled')continue;
      const a=r.value.article;
      if(a && typeof a.title==='string' && Object.hasOwn(groups,r.value.section))groups[r.value.section].push(a.title);
    }
    if(!groups.english.length && !groups.japanese.length)throw new Error('No topic data');
    return {english:groups.english.join('、'),japanese:groups.japanese.join('、'),partial:results.some(r=>r.status==='rejected')};
  }
  async function init(){
    const list=document.querySelector('#historyList');
    try{
      const manifest=await loadJSON('../manifest.json');
      const index=await loadJSON('./topics.json').catch(()=>({}));
      list.innerHTML=manifest.issues.map(x=>{
        const href=x.href || '../?date='+encodeURIComponent(x.id);
        const latest=x.id===manifest.latest ? '<span class="badge">Latest</span>' : '';
        const kind=x.kind==='legacy' ? '<span class="badge type">Legacy</span>' : x.kind==='preview' ? '<span class="badge type">Preview</span>' : '';
        const eyebrow=x.id===manifest.latest?'LATEST ISSUE':x.kind==='preview'?'PREVIEW':'ARCHIVE';
        const t=Object.hasOwn(index,x.id)?index[x.id]:null;
        const topics=valid(t)?'<div class="history-topics">'+topicHTML(t)+'</div>':'<div class="history-topics" data-topic-id="'+esc(x.id)+'">主題載入中…</div>';
        return '<article class="article-card active history-item"><div class="history-content"><p class="eyebrow">'+eyebrow+'</p><h2><a href="'+esc(href)+'">'+esc(x.label)+'</a></h2><div class="meta">'+latest+kind+'</div>'+topics+'</div><a class="history-open" href="'+esc(href)+'">開啟 →</a></article>';
      }).join('');
      // Future releases are not in the fixed historical index; resolve directly from their descriptor.
      const pending=[...list.querySelectorAll('[data-topic-id]')];
      async function worker(){
        for(let node; (node=pending.shift());){
          try{const t=await getTopics(node.dataset.topicId);node.innerHTML=topicHTML(t)+(t.partial?'<p>部分主題未能載入。</p>':'');}
          catch{node.textContent='本期主題暫時無法載入，仍可開啟晨報。';}
        }
      }
      await Promise.all(Array.from({length:Math.min(4,pending.length)},worker));
    }catch(err){list.innerHTML='<article class="article-card active"><h2>歷史列表載入失敗</h2><p>'+esc(err.message)+'</p></article>';}
  }
  document.addEventListener('DOMContentLoaded',init);
})();
