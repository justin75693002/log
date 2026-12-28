const labels={film:"Film",book:"Book",game:"Game",music:"Music"};
const palettes=[["#8e6b59","#292a28"],["#777e75","#303a3b"],["#987b61","#43352f"],["#64717a","#282f38"],["#9a8b76","#51483e"]];
let entries=[],activeFilter="all",query="";
const $=id=>document.getElementById(id);
function escapeHTML(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function placeholder(entry){const p=palettes[(entry.title||"a").length%palettes.length];return `<div class="poster-placeholder" style="--cover-a:${p[0]};--cover-b:${p[1]}"><span class="placeholder-kicker">${escapeHTML((entry.category||"").toUpperCase())}</span><strong>${escapeHTML(entry.title||"Untitled")}</strong><small>${escapeHTML(entry.creator||"")}</small></div>`;}
function art(entry,detail=false){return entry.cover?`<img src="${escapeHTML(entry.cover)}" alt="${escapeHTML(entry.title)} cover">`:placeholder(entry);}
function searchable(e){return [e.title,e.creator,e.notes,e.status,e.format,e.platform].join(" ").toLowerCase().includes(query);}
function render(){
 const filtered=entries.filter(e=>e.public!==false&&searchable(e));
 $("item-count").textContent=filtered.length;
 let visible=0;
 ["film","book","game","music"].forEach(cat=>{
  const section=document.querySelector(`[data-section="${cat}"]`);
  const list=filtered.filter(e=>e.category===cat).sort((a,b)=>(b.sortDate||b.date||"").localeCompare(a.sortDate||a.date||""));
  $("count-"+cat).textContent=String(list.length).padStart(2,"0");
  const shelf=$("shelf-"+cat); shelf.innerHTML="";
  list.forEach(e=>{
   const card=document.createElement("button");card.className="poster-card";card.type="button";
   card.innerHTML=`<div class="poster">${art(e)}</div><div class="card-title">${escapeHTML(e.title)}</div><div class="card-subtitle">${escapeHTML(e.creator||e.status||"")}</div>`;
   card.addEventListener("click",()=>openDetail(e));shelf.appendChild(card);
  });
  section.hidden=(activeFilter!=="all"&&activeFilter!==cat)||list.length===0;
  if(!section.hidden)visible+=list.length;
 });
 $("empty-state").hidden=visible!==0;
}
function openDetail(e){
 $("detail-category").textContent=labels[e.category]||"Entry";
 $("detail-title").textContent=e.title||"Untitled";
 $("detail-creator").textContent=e.creator||"";
 $("detail-art").innerHTML=art(e,true);
 const fields=[["Status",e.status],["Dates",e.startDate||e.date?`${e.startDate||e.date}${e.finishDate?" — "+e.finishDate:""}`:""],["Format",e.format],["Platform",e.platform],["Access",e.ownership],["Rating",e.rating]];
 $("detail-meta").innerHTML=fields.filter(x=>x[1]).map(x=>`<div><dt>${escapeHTML(x[0])}</dt><dd>${escapeHTML(x[1])}</dd></div>`).join("");
 $("detail-notes").textContent=e.notes||"";
 $("detail-notes").hidden=!e.notes;
 $("detail-modal").hidden=false;document.body.style.overflow="hidden";
}
function closeDetail(){$("detail-modal").hidden=true;document.body.style.overflow="";}
document.querySelectorAll(".nav-link").forEach(b=>b.addEventListener("click",()=>{activeFilter=b.dataset.filter;document.querySelectorAll(".nav-link").forEach(x=>x.classList.toggle("active",x===b));render();}));
document.querySelectorAll(".shelf-arrow").forEach(b=>b.addEventListener("click",()=>{const shelf=b.parentElement.querySelector(".shelf");shelf.scrollBy({left:(b.classList.contains("right")?1:-1)*shelf.clientWidth*.8,behavior:"smooth"});}));
$("modal-close").addEventListener("click",closeDetail);$("detail-modal").addEventListener("click",e=>{if(e.target===$("detail-modal"))closeDetail();});document.addEventListener("keydown",e=>{if(e.key==="Escape")closeDetail();});
$("search-toggle").addEventListener("click",()=>{$("search-panel").hidden=!$("search-panel").hidden;if(!$("search-panel").hidden)$("search-input").focus();});
$("search-input").addEventListener("input",e=>{query=e.target.value.toLowerCase().trim();render();});
$("clear-search").addEventListener("click",()=>{$("search-input").value="";query="";render();});
const savedTheme=localStorage.getItem("catalogue-theme");
const prefersDark=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches;
function setTheme(t){document.documentElement.dataset.theme=t;$("theme-icon").textContent=t==="dark"?"☀":"☾";localStorage.setItem("catalogue-theme",t);}
setTheme(savedTheme|| (prefersDark?"dark":"light"));$("theme-toggle").addEventListener("click",()=>setTheme(document.documentElement.dataset.theme==="dark"?"light":"dark"));
$("footer-year").textContent=new Date().getFullYear();
fetch("catalogue-data.json").then(r=>{if(!r.ok)throw Error("Could not load catalogue data");return r.json();}).then(d=>{entries=Array.isArray(d)?d:(d.entries||[]);render();}).catch(()=>{entries=[];render();});
