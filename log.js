(()=>{
 const D=window.BlogData,$=s=>document.querySelector(s),params=new URLSearchParams(location.search);
 const item={title:params.get('title')||'Untitled',type:params.get('type')||'movie',sourceId:params.get('sourceId')||'',image:params.get('image')||'',year:params.get('year')||''};
 const releaseYear=(()=>{const raw=params.get('year')||'';if(!raw)return '';const m=String(raw).match(/\\b(18|19|20|21)\\d{2}\\b/);return m?m[0]:''})();
 const today=new Date();let selectedDate=new Date(today.getFullYear(),today.getMonth(),today.getDate());let heart='neutral',viewMonth=new Date(selectedDate.getFullYear(),selectedDate.getMonth(),1);
 const monthNames=['January','February','March','April','May','June','July','August','September','October','November','December'];
 const pad=n=>String(n).padStart(2,'0'),iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
 const pretty=d=>`${pad(d.getDate())} ${monthNames[d.getMonth()].slice(0,3)} ${d.getFullYear()}`;
 $('#logTitle').textContent=item.title;$('#logPoster').src=item.image;$('#logPoster').style.visibility=item.image?'visible':'hidden';$('#logYear').textContent=releaseYear?`(${releaseYear})`:'';
 const type=D.typeName(item.type);
 const action=type==='movie'?'I watched...':type==='game'?'I played...':type==='book'?'I read...':'I listened...';
 $('#logAction').textContent=action;
 $('#dateLabel').textContent=type==='movie'?'Watched on':type==='game'?'Played on':type==='book'?'Read on':'Listened on';
 $('#dateButton').textContent=pretty(selectedDate);
 $('#logDateEnabled').onchange=()=>{$('#dateButton').disabled=!$('#logDateEnabled').checked;$('#dateButton').style.opacity=$('#dateButton').disabled?.45:1};
 function renderCalendar(){
   const first=new Date(viewMonth.getFullYear(),viewMonth.getMonth(),1),start=(first.getDay()+6)%7,days=new Date(viewMonth.getFullYear(),viewMonth.getMonth()+1,0).getDate();
   const prevDays=new Date(viewMonth.getFullYear(),viewMonth.getMonth(),0).getDate();
   const cells=[];for(let i=0;i<42;i++){let day,monthOffset=0;if(i<start){day=prevDays-start+i+1;monthOffset=-1}else if(i>=start+days){day=i-start-days+1;monthOffset=1}else day=i-start+1;const date=new Date(viewMonth.getFullYear(),viewMonth.getMonth()+monthOffset,day);cells.push({date,other:monthOffset!==0})}
   const cal=$('#calendar');cal.innerHTML=`<div class="calendar-head"><button type="button" data-step="-1" aria-label="Previous month">←</button><strong>${monthNames[viewMonth.getMonth()]} ${viewMonth.getFullYear()}</strong><button type="button" data-step="1" aria-label="Next month">→</button></div><div class="calendar-weekdays">${['Mo','Tu','We','Th','Fr','Sa','Su'].map(x=>`<span>${x}</span>`).join('')}</div><div class="calendar-days">${cells.map(({date,other})=>`<button type="button" class="${other?'other-month ':''}${iso(date)===iso(selectedDate)?'chosen':''}${iso(date)===iso(today)?'today':''}" data-date="${iso(date)}">${date.getDate()}</button>`).join('')}</div>`;
   cal.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{viewMonth=new Date(viewMonth.getFullYear(),viewMonth.getMonth()+Number(b.dataset.step),1);renderCalendar()});
   cal.querySelectorAll('[data-date]').forEach(b=>b.onclick=()=>{selectedDate=new Date(b.dataset.date+'T12:00:00');$('#dateButton').textContent=pretty(selectedDate);cal.hidden=true;$('#dateButton').setAttribute('aria-expanded','false')});
 }
 $('#dateButton').onclick=()=>{const open=$('#calendar').hidden;$('#calendar').hidden=!open;$('#dateButton').setAttribute('aria-expanded',String(open));if(open)renderCalendar()};
 document.addEventListener('click',e=>{if(!e.target.closest('.date-control')){$('#calendar').hidden=true;$('#dateButton').setAttribute('aria-expanded','false')}});
 const heartCurrent=$('#heartCurrent'),heartOptions=$('#heartOptions');
 heartCurrent.onclick=()=>{const opening=heartOptions.hidden;heartOptions.hidden=!opening;heartCurrent.setAttribute('aria-expanded',String(opening))};
 document.querySelectorAll('.heart-choice').forEach(b=>b.onclick=()=>{heart=b.dataset.heart;heartCurrent.textContent=b.textContent;document.querySelectorAll('.heart-choice').forEach(x=>x.classList.toggle('selected',x===b));heartOptions.hidden=true;heartCurrent.setAttribute('aria-expanded','false')});
 document.addEventListener('click',e=>{if(!e.target.closest('.heart-picker')){heartOptions.hidden=true;heartCurrent.setAttribute('aria-expanded','false')}});
 $('#cancelLog').onclick=()=>history.length>1?history.back():location.href='index.html';
 $('#saveLog').onclick=()=>{const date=$('#logDateEnabled').checked?iso(selectedDate):'';const id=D.addLog(item,{finishDate:date,notes:$('#logReview').value,heartStatus:heart});location.href='entry.html?id='+encodeURIComponent(id)};
 const count=$('#navWishCount');if(count)count.textContent=D.wishes().length;
})();
