(() => {
  'use strict';
  const esc = (v='') => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  async function loadJSON(path){ const r=await fetch(path,{cache:'no-store'}); if(!r.ok) throw new Error(`${path}: HTTP ${r.status}`); return r.json(); }
  async function fillTopics(node,id){
    try{
      const d=await loadJSON('../data/'+encodeURIComponent(id)+'.json');
      const intro=typeof d.intro==='string'?d.intro.trim():'';
      if(intro && /英文涵蓋|日文涵蓋|英文主題|日文主題|英文：|日文：/.test(intro)){node.textContent=intro;return;}
      const parts=Array.isArray(d.parts)?d.parts:[];
      const results=await Promise.allSettled(parts.filter(p=>typeof p==='string' && /^[\w.-]+\.json$/.test(p)).map(p=>loadJSON('../data/'+p)));
      const groups={english:[],japanese:[]};
      for(const r of results){
        if(r.status!=='fulfilled')continue;
        const a=r.value.article;
        if(a && a.title && groups[r.value.section])groups[r.value.section].push(a.title);
      }
      const lines=[['English',groups.english],['日本語',groups.japanese]].filter(x=>x[1].length);
      if(lines.length){
        node.replaceChildren();
        for(const [label,titles] of lines){
          const p=document.createElement('p');p.style.margin='.35rem 0';
          const b=document.createElement('strong');b.textContent=label+'｜';
          p.append(b,document.createTextNode(titles.join('、')));node.append(p);
        }
        if(results.some(r=>r.status==='rejected'))node.append(document.createTextNode('（部分主題未能載入）'));
      }else node.textContent=intro||'本期尚無主題摘要，請開啟晨報查看。';
    }catch{node.textContent='本期主題暫時無法載入，仍可開啟晨報。';}
  }
  async function init(){
    const list=document.querySelector('#historyList');
    try{
      const manifest=await loadJSON('../manifest.json');
      list.innerHTML=manifest.issues.map((x,i)=>{
        const href=x.href || `../?date=${encodeURIComponent(x.id)}`;
        const latest=x.id===manifest.latest ? '<span class="badge">Latest</span>' : '';
        const kind=x.kind==='legacy' ? '<span class="badge type">Legacy</span>' : x.kind==='preview' ? '<span class="badge type">Preview</span>' : '';
        const eyebrow=x.id===manifest.latest?'LATEST ISSUE':x.kind==='preview'?'PREVIEW':'ARCHIVE';
        return `<article class="article-card active history-item"><div><p class="eyebrow">${eyebrow}</p><h2><a href="${esc(href)}">${esc(x.label)}</a></h2><div class="meta">${latest}${kind}</div>${/^\d{4}-\d{2}-\d{2}$/.test(x.id) && x.kind!=='legacy' ? `<div class="history-note" data-topic-id="${esc(x.id)}">主題載入中…</div>` : ''}</div><a class="history-open" href="${esc(href)}">開啟 →</a></article>`;
      }).join('');
      const nodes=[...list.querySelectorAll('[data-topic-id]')];
      if('IntersectionObserver' in window){
        const observer=new IntersectionObserver(entries=>{
          for(const e of entries)if(e.isIntersecting){observer.unobserve(e.target);fillTopics(e.target,e.target.dataset.topicId);}
        },{rootMargin:'200px'});
        nodes.forEach(n=>observer.observe(n));
      }else for(const n of nodes)await fillTopics(n,n.dataset.topicId);
    }catch(err){ list.innerHTML=`<article class="article-card active"><h2>歷史列表載入失敗</h2><p>${esc(err.message)}</p></article>`; }
  }
  document.addEventListener('DOMContentLoaded',init);
})();
