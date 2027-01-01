async function loadEntries(){
  // Local preview: use the editor's saved browser data when available.
  // Published GitHub Pages falls back to the committed entries.json.
  let hidden=[];try{const ids=JSON.parse(localStorage.getItem('blog-deleted-entry-ids-v1')||'[]');if(Array.isArray(ids))hidden=ids;}catch{}
  const omit=new Set(hidden);
  try {
    const saved=localStorage.getItem('blog-editor-v2');
    if(saved){const parsed=JSON.parse(saved);if(Array.isArray(parsed))return parsed.filter(x=>!omit.has(x.id));}
  } catch(error) { console.warn('Could not read local editor changes; loading entries.json instead.',error); }
  const r=await fetch('./entries.json',{cache:'no-store'});
  if(!r.ok)throw new Error('Could not load entries.json');
  const parsed=await r.json();return Array.isArray(parsed)?parsed.filter(x=>!omit.has(x.id)):[];
}
function sorted(items){return [...items].sort((a,b)=>(Date.parse(b.finishDate||b.date)||0)-(Date.parse(a.finishDate||a.date)||0))}
function posterDate(entry){const d=entry.finishDate||entry.date;if(!d)return '';const date=new Date(d+'T12:00:00');const months=['january','february','march','april','may','june','july','august','september','october','november','december'];const n=date.getDate(),s=n%100>=11&&n%100<=13?'th':n%10===1?'st':n%10===2?'nd':n%10===3?'rd':'th';return `${months[date.getMonth()]} ${n}${s}`}
function makePoster(entry){const a=document.createElement('a');a.className='poster';a.href=`./entry.html?id=${encodeURIComponent(entry.id)}`;a.setAttribute('aria-label',entry.title||'Entry');const img=document.createElement('img');img.src=entry.image||'';img.alt='';img.loading='lazy';a.append(img);const d=document.createElement('span');d.className='date';d.textContent=posterDate(entry);a.append(d);return a}
function formatDateRange(item){const fmt=s=>{if(!s)return '';const d=new Date(s+'T12:00:00');const months=['january','february','march','april','may','june','july','august','september','october','november','december'];const n=d.getDate(),suffix=n%100>=11&&n%100<=13?'th':n%10===1?'st':n%10===2?'nd':n%10===3?'rd':'th';return `${months[d.getMonth()]} ${n}${suffix}, ${d.getFullYear()}`};const start=fmt(item.startDate),finish=fmt(item.finishDate);return start&&finish?`${start} - ${finish}`:start||finish||''}
function renderBlock(block,index){
  const el=document.createElement('div');
  el.className='public-tile';
  if(block&&block.type==='image'){
    const img=document.createElement('img');img.src=block.src||'';img.alt='';el.append(img);
  }else if(block&&block.type==='color'){
    el.style.background=block.color||'#263746';
  }else{
    el.classList.add('public-tile-empty');
  }
  return el;
}
(async()=>{try{
 const items=sorted(await loadEntries());
 const recent=document.querySelector('#recent'),all=document.querySelector('#entries'),detail=document.querySelector('#entry');
 if(recent)items.slice(0,4).forEach(x=>recent.append(makePoster(x)));
 if(all)items.forEach(x=>all.append(makePoster(x)));
 if(!detail)return;
 const id=new URLSearchParams(location.search).get('id');
 const item=items.find(x=>x.id===id);
 if(!item){const msg=document.createElement('p');msg.className='entry-missing';msg.textContent='Entry not found.';detail.append(msg);return;}
 detail.classList.add('entry-content','public-entry');
 const nav=document.createElement('header');nav.className='site-nav entry-nav';
 const brand=document.createElement('a');brand.className='nav-word';brand.href='./index.html';brand.textContent='(b)log';
 const links=document.createElement('nav');
 const wish=document.createElement('a');wish.href='./wishlist.html';wish.innerHTML='wishlist <span id="entryWishCount">0</span>';
 const profile=document.createElement('a');profile.href='./profile.html';profile.textContent='(justin)';
 links.append(wish,profile);nav.append(brand,links);detail.append(nav);
 const heading=document.createElement('header');heading.className='entry-heading';
 const releaseYear=(()=>{const raw=item.year||item.releaseYear||item.release_year||item.releaseDate||item.release_date||item.first_release_date||item.publishedDate||item.published_date||'';if(!raw)return '';const match=String(raw).match(/\\b(18|19|20|21)\\d{2}\\b/);return match?match[0]:''})();
 const title=document.createElement('h1');title.textContent=(item.title||'')+(releaseYear?` (${releaseYear})`:'');heading.append(title);
 const dateLabel=document.createElement('button');dateLabel.type='button';dateLabel.className='entry-date entry-date-trigger';
 const dateInput=document.createElement('input');dateInput.type='date';dateInput.className='entry-date-native';dateInput.value=item.finishDate||item.date||'';
 const formatShortDate=value=>{if(!value)return '';const d=new Date(value+'T12:00:00');return `${String(d.getMonth()+1).padStart(2,'0')}/${String(d.getDate()).padStart(2,'0')}/${d.getFullYear()}`};
 dateLabel.textContent=formatShortDate(dateInput.value);dateLabel.setAttribute('aria-label','Change log date');dateLabel.title='Change log date';
 const watchedControl=document.createElement('label');watchedControl.className='entry-watched-control';
 const watchedCheck=document.createElement('input');watchedCheck.type='checkbox';watchedCheck.checked=true;
 const fakeCheck=document.createElement('span');fakeCheck.className='entry-fake-check';fakeCheck.textContent='✓';
 const watchedLabel=document.createElement('span');watchedLabel.className='entry-watched-label';
 watchedLabel.textContent=item.type==='game'?'Played on':item.type==='book'?'Read on':item.type==='album'?'Listened on':'Watched on';
 watchedControl.append(watchedCheck,fakeCheck,watchedLabel);
 watchedCheck.addEventListener('change',()=>{dateLabel.disabled=!watchedCheck.checked;dateLabel.style.opacity=watchedCheck.checked?'1':'.45';});
 dateLabel.disabled=!watchedCheck.checked;dateLabel.style.opacity=watchedCheck.checked?'1':'.45';
 const calendar=document.createElement('div');calendar.className='calendar-popover entry-date-calendar';calendar.hidden=true;
 let viewMonth=dateInput.value?new Date(dateInput.value+'T12:00:00'):new Date();viewMonth=new Date(viewMonth.getFullYear(),viewMonth.getMonth(),1);
 const monthNames=['January','February','March','April','May','June','July','August','September','October','November','December'];
 const isoDate=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
 function renderEntryCalendar(){
   const first=new Date(viewMonth.getFullYear(),viewMonth.getMonth(),1),start=(first.getDay()+6)%7,days=new Date(viewMonth.getFullYear(),viewMonth.getMonth()+1,0).getDate(),prevDays=new Date(viewMonth.getFullYear(),viewMonth.getMonth(),0).getDate();
   const selected=dateInput.value||'';
   const cells=[];for(let i=0;i<42;i++){let day,offset=0;if(i<start){day=prevDays-start+i+1;offset=-1}else if(i>=start+days){day=i-start-days+1;offset=1}else day=i-start+1;const date=new Date(viewMonth.getFullYear(),viewMonth.getMonth()+offset,day);cells.push({date,other:offset!==0})}
   calendar.innerHTML=`<div class="calendar-head"><button type="button" data-step="-1" aria-label="Previous month">←</button><strong>${monthNames[viewMonth.getMonth()]} ${viewMonth.getFullYear()}</strong><button type="button" data-step="1" aria-label="Next month">→</button></div><div class="calendar-weekdays">${['Mo','Tu','We','Th','Fr','Sa','Su'].map(x=>`<span>${x}</span>`).join('')}</div><div class="calendar-days">${cells.map(({date,other})=>`<button type="button" class="${other?'other-month ':''}${isoDate(date)===selected?'chosen':''}" data-date="${isoDate(date)}">${date.getDate()}</button>`).join('')}</div>`;
   calendar.querySelectorAll('[data-step]').forEach(b=>b.addEventListener('click',()=>{viewMonth=new Date(viewMonth.getFullYear(),viewMonth.getMonth()+Number(b.dataset.step),1);renderEntryCalendar()}));
   calendar.querySelectorAll('[data-date]').forEach(b=>b.addEventListener('click',()=>{dateInput.value=b.dataset.date;watchedCheck.checked=true;dateLabel.disabled=false;dateLabel.style.opacity='1';dateLabel.textContent=formatShortDate(dateInput.value);calendar.hidden=true;dateLabel.setAttribute('aria-expanded','false')}));
 }
 dateLabel.setAttribute('aria-haspopup','dialog');dateLabel.setAttribute('aria-expanded','false');
 dateLabel.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();if(dateLabel.disabled)return;const opening=calendar.hidden;calendar.hidden=!opening;dateLabel.setAttribute('aria-expanded',String(opening));heartMenu.hidden=true;if(opening)renderEntryCalendar()});
 const dateRow=document.createElement('div');dateRow.className='entry-date-row';dateRow.append(watchedControl,dateLabel,dateInput,calendar);
 heading.append(dateRow);detail.append(heading);
 document.addEventListener('click',event=>{if(!event.target.closest('.entry-date-row')){calendar.hidden=true;dateLabel.setAttribute('aria-expanded','false')}if(!event.target.closest('.entry-single-poster'))heartMenu.hidden=true;});
 const canvas=document.createElement('section');canvas.className='free-canvas entry-single-canvas';
 const poster=document.createElement('div');poster.className='public-tile entry-single-poster profile-poster-match';
 const img=document.createElement('img');img.src=item.image||'';img.alt=(item.title||'')+' poster';if(!item.image)img.hidden=true;poster.append(img);
 const hearts=[['liked','❤️','Loved it'],['neutral','🤍','Neutral'],['disliked','💔',"Didn't like it"]];
 let heartStatus=item.heartStatus||'neutral';
 const heartButton=document.createElement('button');heartButton.type='button';heartButton.className='entry-poster-heart';heartButton.textContent=(hearts.find(x=>x[0]===heartStatus)||hearts[1])[1];heartButton.setAttribute('aria-label','Change heart status');heartButton.title='Change heart status';
 const heartMenu=document.createElement('div');heartMenu.className='entry-poster-heart-menu';heartMenu.hidden=true;
 hearts.forEach(([key,glyph,label])=>{const b=document.createElement('button');b.type='button';b.textContent=glyph;b.title=label;b.setAttribute('aria-label',label);b.setAttribute('aria-pressed',String(key===heartStatus));b.addEventListener('click',()=>{heartStatus=key;heartButton.textContent=glyph;heartMenu.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));heartMenu.hidden=true;});heartMenu.append(b)});
 heartButton.addEventListener('click',event=>{event.stopPropagation();const opening=heartMenu.hidden;heartMenu.hidden=!opening;calendar.hidden=true;dateLabel.setAttribute('aria-expanded','false')});
 poster.append(heartButton,heartMenu);canvas.append(poster);
 const review=document.createElement('textarea');review.className='entry-single-review';review.placeholder='Add a review...';review.setAttribute('aria-label','Written review');review.value=item.notes||'';canvas.append(review);
 detail.append(canvas);
 const actions=document.createElement('div');actions.className='entry-actions';
 const update=document.createElement('button');update.type='button';update.className='update-log-button';update.textContent='update log';
 const remove=document.createElement('button');remove.type='button';remove.className='delete-log-button';remove.textContent='delete log';
 update.addEventListener('click',()=>{const stored=window.BlogData?window.BlogData.logs():[];const all=stored.length?[...stored]:[...items];const idx=all.findIndex(x=>x.id===item.id);const changed={...item,notes:review.value,heartStatus,finishDate:dateInput.value,date:dateInput.value};if(idx>=0)all[idx]=changed;else all.unshift(changed);window.BlogData.saveLogs(all);const hidden=JSON.parse(localStorage.getItem('blog-deleted-entry-ids-v1')||'[]').filter(x=>x!==item.id);localStorage.setItem('blog-deleted-entry-ids-v1',JSON.stringify(hidden));dateLabel.textContent=formatShortDate(dateInput.value);update.textContent='updated';setTimeout(()=>update.textContent='update log',1400);});
 remove.addEventListener('click',()=>{if(!window.confirm('Delete this log? This cannot be undone.'))return;if(window.BlogData&&typeof window.BlogData.removeLog==='function')window.BlogData.removeLog(item.id);else{const deleted=JSON.parse(localStorage.getItem('blog-deleted-entry-ids-v1')||'[]');if(!deleted.includes(item.id))deleted.push(item.id);localStorage.setItem('blog-deleted-entry-ids-v1',JSON.stringify(deleted));}location.href='./profile.html';});
 actions.append(update,remove);detail.append(actions);
 const count=document.getElementById('entryWishCount');if(count&&window.BlogData)count.textContent=window.BlogData.wishes().length;
 }catch(e){console.error(e)}})();
