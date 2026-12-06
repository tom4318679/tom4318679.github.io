'use strict';
window.PointsCore=(function makeCore(){
  const safeId=x=>typeof x==="string"&&/^[a-z][a-z0-9-]*$/.test(x);
  const dateId=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(Date.parse(x)).toISOString().slice(0,10)===x;
  const partPath=x=>typeof x==="string"&&/^data\/\d{4}-\d{2}-\d{2}(?:-[a-z][a-z0-9-]*)?(?:\.r[1-9]\d*)?\.json$/.test(x)&&dateId(x.slice(5,15));
  const days=(end,today)=>dateId(end)&&dateId(today)?(Date.parse(end)-Date.parse(today))/86400000:null;
  const matchesOwned=(item,pref)=>Array.isArray(item.cardIds)&&item.cardIds.some(id=>pref.has(id));
  function availablePages(reg,descriptor){
    const entries=reg.pages.filter(p=>p.enabled&&safeId(p.id));
    for(const p of reg.legacyPages||[])if(p.enabled&&safeId(p.id)&&descriptor.sections[p.id]&&!entries.some(x=>x.id===p.id))entries.push(p);
    return entries.filter(p=>p.kind==="derived"||descriptor.sections[p.id]);
  }
  function resolvePage(id,reg,descriptor){if((reg.legacyPages||[]).some(p=>p.id===id)&&!descriptor.sections[id]){const a=reg.legacyPages.find(p=>p.id===id);if(descriptor.sections[a.redirectTo])return a.redirectTo;}return id;}
  function indexParts(parts){
    const byKey=new Map(),byId=new Map(),conflicts=[],offers=[],notes=[];
    for(const {section,data,ref} of parts)for(const b of data.blocks||[])if(b.type==="offers"||b.type==="notes")for(const item of b.items||[]){
      const entry={section,item,type:b.type,status:ref.status,checkedAt:ref.checkedAt};
      if(item.id){const key=section+":"+item.id;if(byKey.has(key)||byId.has(item.id)){conflicts.push(key);continue;}byKey.set(key,entry);byId.set(item.id,entry);}
      if(b.type==="offers"&&item.id)offers.push(entry);
      if(b.type==="notes"&&item.id)notes.push(entry);
    }
    return {byKey,offers,notes,conflicts};
  }
  function references(block,index){
    if(block.select){return {entries:index.notes.filter(e=>e.section===block.select.section&&(!block.select.topic||e.item.topic===block.select.topic)),missing:[]};}
    const entries=[],missing=[],seen=new Set();
    for(const r of block.refs||[]){const key=r.section+":"+r.id;if(seen.has(key))continue;seen.add(key);const e=index.byKey.get(key);if(e)entries.push(e);else missing.push(key);}
    return {entries,missing};
  }
  function expiring(index,today){return index.offers.filter(e=>{const n=days(e.item.end,today);return n!==null&&n>=0&&n<=14;}).sort((a,b)=>a.item.end.localeCompare(b.item.end));}
  return {safeId,dateId,partPath,days,matchesOwned,availablePages,resolvePage,indexParts,references,expiring};
})();
