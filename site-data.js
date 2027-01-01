/* Shared local-first data layer for the (b)log prototype. */
window.BlogData = (() => {
  const LOG_KEY='blog-editor-v2', WISH_KEY='blog-wishlist-v1';
  const read=(key,fallback=[])=>{try{const v=JSON.parse(localStorage.getItem(key)||'null');return Array.isArray(v)?v:fallback}catch{return fallback}};
  const write=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
  const logs=()=>read(LOG_KEY);
  const deletedIds=()=>{try{const v=JSON.parse(localStorage.getItem('blog-deleted-entry-ids-v1')||'[]');return Array.isArray(v)?v:[]}catch{return []}};
  function removeLog(id){saveLogs(logs().filter(x=>x.id!==id));const ids=deletedIds();if(!ids.includes(id)){ids.push(id);localStorage.setItem('blog-deleted-entry-ids-v1',JSON.stringify(ids));}}
  const wishes=()=>read(WISH_KEY).map(w=>({...w,mediaType:typeName(w.mediaType||w.type),key:`${typeName(w.mediaType||w.type)}:${w.sourceId||w.title}`.toLowerCase()}));
  const saveLogs=v=>write(LOG_KEY,v); const saveWishes=v=>write(WISH_KEY,v);
  const typeName=t=>({movie:'movie',film:'movie',game:'game',book:'book',music:'album',album:'album'}[String(t||'').toLowerCase()]||'other');
  const uid=()=>`blog-${Date.now()}-${Math.random().toString(36).slice(2,7)}`;
  const dateKey=e=>Date.parse(e.finishDate||e.date||e.startDate||e.addedAt)||0;
  const isWished=item=>wishes().some(w=>w.key===keyOf(item));
  const keyOf=item=>`${typeName(item.mediaType||item.type)}:${item.sourceId||item.id||item.title}`.toLowerCase();
  function addWish(item){const list=wishes();const key=keyOf(item);if(list.some(w=>w.key===key))return false;list.unshift({key,id:uid(),title:item.title,image:item.image||'',mediaType:typeName(item.mediaType||item.type),sourceId:item.sourceId||item.id||'',addedAt:new Date().toISOString()});saveWishes(list);return true}
  function removeWish(id){saveWishes(wishes().filter(w=>w.id!==id&&w.key!==id))}
  function addLog(item,details={}){const list=logs();const id=uid();list.unshift({id,title:item.title,year:item.year||'',image:item.image||'',startDate:details.startDate||'',finishDate:details.finishDate||'',date:details.finishDate||'',notes:details.notes||'',heartStatus:details.heartStatus||'neutral',tags:Array.isArray(details.tags)?details.tags:[],repeat:!!details.repeat,blocks:[],mediaType:typeName(item.mediaType||item.type),sourceId:item.sourceId||item.id||''});saveLogs(list);const wish=wishes();saveWishes(wish.filter(w=>keyOf(w)!==keyOf(item)));return id}
  async function loadLogs(){const hidden=new Set(deletedIds());const local=logs();if(local.length)return local.filter(x=>!hidden.has(x.id));try{const r=await fetch('./entries.json');if(r.ok){const data=await r.json();return Array.isArray(data)?data.filter(x=>!hidden.has(x.id)):[]}}catch{}return []}
  function countByType(items){return ['movie','game','book','album'].map(type=>({type,count:items.filter(x=>typeName(x.mediaType||x.type)===type).length}))}
  return {logs,wishes,saveLogs,saveWishes,addWish,removeWish,addLog,removeLog,loadLogs,typeName,uid,dateKey,keyOf,isWished,countByType};
})();
