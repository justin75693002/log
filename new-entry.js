const API='https://blog-search-api.juzinguh.workers.dev/search';
const $=s=>document.querySelector(s), input=$('#mediaSearch'), results=$('#searchResults');
let timer=0, requestNo=0, allResults=[], filter='all', selected=null;
const typeLabel=t=>({movie:'FILM',game:'GAME',book:'BOOK',album:'ALBUM'}[t]||'TITLE');

function inferType(item){
  const records=[item,item?.data,item?.raw,item?.metadata,item?.item,item?.result,item?.volumeInfo,item?.game,item?.album].filter(x=>x&&typeof x==='object');
  const source=records.map(x=>String(x.source||x.provider||x.api||x.origin||x.source_name||x.sourceName||x.providerName||'').toLowerCase()).join(' ');
  const values=records.flatMap(x=>[x.media_type,x.mediaType,x.category,x.kind,x.type,x.object_type,x.entity_type,x.media,x.collectionType,x.album_type].filter(Boolean).map(v=>String(v).toLowerCase()));
  const hasKey=re=>records.some(x=>Object.keys(x).some(k=>re.test(k))&&Object.entries(x).some(([k,v])=>re.test(k)&&v!==null&&v!==undefined&&v!==''&&v!==false));
  // Strong provider/metadata signals take precedence over generic aggregator labels.
  if(/openlibrary|google.?books|goodreads|hardcover|bookdata/.test(source) ||
     hasKey(/^(isbn|isbn10|isbn13|cover_i|authors|author_name|first_publish_year|edition_count|volumeInfo|book_id|bookId|olid|work_key|pageCount)$/i)) return 'book';
  if(/igdb|rawg|steam|gamesdb|giant.?bomb|mobygames/.test(source) ||
     hasKey(/^(platforms?|game_id|gameId|first_release_date|involved_companies|steam_appid|igdb_id|developer|game_modes)$/i)) return 'game';
  if(/itunes|spotify|musicbrainz|discogs|last\.?fm/.test(source) ||
     hasKey(/^(collectionName|collectionId|artworkUrl100|artworkUrl600|album_type|total_tracks|musicbrainz_release|release_group|trackCount)$/i)) {
    const explicitAlbum=records.some(x=>String(x.collectionType||x.album_type||x.type||'').toLowerCase()==='album');
    const hasTrackName=records.some(x=>x.trackName);
    const collectionOnly=records.some(x=>x.collectionName||x.collectionId)&&!hasTrackName;
    return explicitAlbum||collectionOnly?'album':'other';
  }
  if(/tmdb|themoviedb|letterboxd|imdb/.test(source) ||
     hasKey(/^(poster_path|backdrop_path|original_title|tmdb_id|imdb_id|runtime|release_date)$/i)) return 'movie';

  for(const raw of values){
    if(/^(movie|film|tv|tvshow|tv_show)$/.test(raw))return 'movie';
    if(/^(game|videogame|video_game)$/.test(raw))return 'game';
    if(/^(book|work|edition)$/.test(raw))return 'book';
    if(/^(album|record|release_group)$/.test(raw))return 'album';
    if(/^(music|track|artist|song|single)$/.test(raw))return 'other';
  }
  // Explicit but unrecognized book/game fields are better than guessing "film".
  if(hasKey(/^(publisher|publishedDate|published_date|subtitle|isbn)$/i))return 'book';
  if(hasKey(/^(developer|platform|platforms|gameplay)$/i))return 'game';
  return 'other';
}
function extractReleaseYear(value){
  if(value===null||value===undefined||value==='')return '';
  if(typeof value==='number' && value>1000000000)return String(new Date(value*1000).getUTCFullYear());
  const match=String(value).match(/\\b(18|19|20|21)\\d{2}\\b/);
  return match?match[0]:'';
}
function upgradeArtwork(url){
  if(!url)return '';
  return String(url)
    .replace(/\/(?:60|100|120|150|200)x(?:60|100|120|150|200)bb(?=\.)/i,'/600x600bb')
    .replace(/\/100x100bb(?=\.)/i,'/600x600bb')
    .replace(/100x100bb/gi,'600x600bb');
}
function normalize(item,forced){
  const detected=forced||inferType(item);
  const type=detected==='music'?'album':detected;
  if(!['movie','game','book','album'].includes(type))return null;
  if(type==='album' && forced!=='album'){
    const hasAlbum=!!(item.collectionName||item.collectionId||item.album||item.album_type==='album'||item.collectionType==='Album');
    const trackOnly=!!item.trackName&&!hasAlbum;
    if(!hasAlbum||trackOnly)return null;
  }
  let image=item.artworkUrl600||item.image||item.artworkUrl100||'';
  if(type==='album')image=upgradeArtwork(image);
  if(!image&&item.cover_i)image='https://covers.openlibrary.org/b/id/'+item.cover_i+'-L.jpg';
  if(!image&&item.poster_path)image='https://image.tmdb.org/t/p/w500'+item.poster_path;
  return {
    type,sourceId:item.sourceId||item.id||item.key||item.collectionId||item.trackId||'',
    title:String(item.title||item.name||item.trackName||item.collectionName||'').trim(),
    year:extractReleaseYear(item.year||item.release_year||item.release_date||item.first_release_date||item.first_publish_year||item.published_date||item.publishedDate||item.releaseDate||item.release_date),
    image
  };
}
async function get(url){const r=await fetch(url);if(!r.ok)throw Error('HTTP '+r.status);return r.json()}
function render(){
  results.innerHTML='';
  const shown=filter==='all'?allResults:allResults.filter(x=>x.type===filter);
  shown.forEach(item=>{
    const card=document.createElement('button');card.className='search-result result-card';card.type='button';
    card.setAttribute('aria-label',`${item.title}, ${typeLabel(item.type)}`);
    const img=document.createElement('img');img.alt='';img.loading='lazy';img.src=item.image||'';
    img.onerror=()=>{img.removeAttribute('src');card.classList.add('no-art')};
    const cover=document.createElement('span');cover.className='result-overlay';
    const badge=document.createElement('span');badge.className='type-badge type-'+item.type;badge.textContent=typeLabel(item.type);
    const title=document.createElement('span');title.className='result-title';title.textContent=item.title;
    const hint=document.createElement('span');hint.className='result-hint';hint.textContent=item.year||'';
    cover.append(badge,title,hint);card.append(img,cover);card.addEventListener('click',()=>openModal(item));results.append(card);
  });
  $('#resultCount').textContent=`${shown.length} ${shown.length===1?'result':'results'}`;
}
async function search(q){
  const id=++requestNo;results.innerHTML='<div class="search-loading">looking through the catalogue…</div>';
  const tasks=[
    get(API+'?q='+encodeURIComponent(q)).then(d=>(d.results||[]).map(x=>normalize(x)).filter(Boolean)),
    get('https://openlibrary.org/search.json?title='+encodeURIComponent(q)+'&limit=24').then(d=>(d.docs||[]).map(x=>normalize({key:x.key,title:x.title,cover_i:x.cover_i,authors:x.author_name,first_publish_year:x.first_publish_year},'book')).filter(Boolean)),
    get('https://itunes.apple.com/search?term='+encodeURIComponent(q)+'&entity=album&limit=24').then(d=>(d.results||[]).map(x=>normalize({...x,source:'itunes'},'album')).filter(Boolean))
  ];
  const settled=await Promise.allSettled(tasks);if(id!==requestNo)return;
  const seen=new Set();
  allResults=settled.flatMap(x=>x.status==='fulfilled'?x.value:[]).filter(x=>x&&x.title).filter(x=>{
    const k=x.type+'|'+x.title.toLowerCase();if(seen.has(k))return false;seen.add(k);return true;
  });
  render();
  if(!allResults.length)results.innerHTML='<div class="search-loading">No matches yet. Try another title or spelling.</div>';
}
function openModal(item){
  selected=item;$('#modalImage').src=item.image||'';$('#modalImage').style.visibility=item.image?'visible':'hidden';
  $('#modalType').textContent=typeLabel(item.type);$('#modalTitle').textContent=item.title;$('#modalFeedback').textContent='';
  $('#itemModal').hidden=false;document.body.classList.add('modal-open');
}
function closeModal(){$('#itemModal').hidden=true;document.body.classList.remove('modal-open');selected=null}
$('#modalClose').onclick=closeModal;
$('#itemModal').addEventListener('click',e=>{if(e.target.id==='itemModal')closeModal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
$('#wishButton').onclick=()=>{if(!selected)return;const added=BlogData.addWish(selected);$('#modalFeedback').textContent=added?'Added to your wishlist.':'Already on your wishlist.';updateWishCount();render()};
$('#logButton').onclick=()=>{if(!selected)return;const p=new URLSearchParams({title:selected.title,type:selected.type,sourceId:selected.sourceId,image:selected.image||'',year:selected.year||''});location.href='log.html?'+p.toString()};
input.addEventListener('input',()=>{
  const q=input.value.trim();
  filter='all';document.querySelectorAll('[data-filter]').forEach(x=>{x.classList.remove('active');x.setAttribute('aria-pressed','false')});
  document.body.classList.toggle('has-search-query',!!q);
  const tools=$('#searchTools');if(tools)tools.hidden=!q;
  clearTimeout(timer);requestNo++;
  if(q.length<2){results.innerHTML='';allResults=[];return}
  timer=setTimeout(()=>search(q),300);
});
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('[data-filter]').forEach(x=>x.classList.remove('active'));
  b.classList.add('active');b.setAttribute('aria-pressed','true');filter=b.dataset.filter;render();
}));
document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed','false'));
function updateWishCount(){const n=BlogData.wishes().length;const el=$('#navWishCount');if(el)el.textContent=n}
updateWishCount();
