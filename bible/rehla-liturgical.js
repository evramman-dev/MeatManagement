(function(){
"use strict";
let synaxDateState=null;
let agpeyaData=null;
let agpeyaFlip=null;
let agpeyaPages=[];
let agpeyaPageIndex=0;
let agpeyaReadingMode="cards",agpeyaActiveHour="prime",agpeyaActiveWatch=null;
const AGPEYA_PROGRESS_KEY="rh_agpeya_progress.v1";
function agpeyaReadProgress(){try{return JSON.parse(localStorage.getItem(AGPEYA_PROGRESS_KEY)||"{}")}catch(e){return {}}}
function agpeyaWriteProgress(hour,watch,index){try{localStorage.setItem(AGPEYA_PROGRESS_KEY,JSON.stringify({hour,watch:watch||null,index:Number(index)||0,updatedAt:new Date().toISOString()}))}catch(e){}}
function updateAgpeyaResumeCard(){const grid=document.getElementById("agpeyaHours"),progress=agpeyaReadProgress();if(!grid||!progress.hour)return;let card=document.getElementById("agpeyaResumeLast");if(!card){card=document.createElement("button");card.type="button";card.id="agpeyaResumeLast";card.className="agpeya-resume-card";grid.prepend(card)}card.innerHTML="<strong>استكمال آخر صلاة</strong><span>"+esc(HOURS.find(h=>h.id===progress.hour)?.name||"")+"</span>";card.onclick=()=>openAgpeyaHour(progress.hour,progress.watch||null)}
function agpeyaSuggestedHour(){const h=new Date().getHours();if(h>=5&&h<9)return "prime";if(h>=9&&h<12)return "terce";if(h>=12&&h<15)return "sext";if(h>=15&&h<18)return "none";if(h>=18&&h<21)return "vespers";if(h>=21)return "compline";return "midnight"}
const HOURS=[
 {id:"prime",name:"باكر",time:"6:00 صباحًا",memory:"تذكار قيامة السيد المسيح"},
 {id:"terce",name:"الساعة الثالثة",time:"9:00 صباحًا",memory:"تذكار حلول الروح القدس، ومعه تذكارات المحاكمة والصعود"},
 {id:"sext",name:"الساعة السادسة",time:"12:00 ظهرًا",memory:"تذكار صلب السيد المسيح"},
 {id:"none",name:"الساعة التاسعة",time:"3:00 عصرًا",memory:"تذكار موت السيد المسيح على الصليب"},
 {id:"vespers",name:"الغروب",time:"6:00 مساءً",memory:"تذكار إنزال المسيح من على الصليب ودفنه"},
 {id:"compline",name:"النوم",time:"9:00 مساءً",memory:"تذكار الموت والرجاء في القيامة"},
 {id:"veil",name:"الستار",time:"خدمة خاصة",memory:"صلاة الستار"},
 {id:"midnight",name:"نصف الليل",time:"12:00 منتصف الليل",memory:"تذكار السهر والاستعداد للمجيء الثاني"}
];
const bookCodes={Matthew:"MAT",Mark:"MRK",Luke:"LUK",John:"JHN"};
const esc=v=>typeof escapeHtml==="function"?escapeHtml(String(v??"")):String(v??"").replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[m]));
function todayLiturgicalDate(){const now=new Date();return new Date(now.getFullYear(),now.getMonth(),now.getDate()+(now.getHours()>=17?1:0),12,0,0)}
function iso(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
async function loadAgpeyaData(){
 if(agpeyaData)return agpeyaData;
 const r=await fetch("./data/liturgical/agpeya.ar.json?v=226",{cache:"no-store",headers:{Accept:"application/json"}});
 if(!r.ok)throw new Error("local_agpeya_"+r.status);
 agpeyaData=await r.json();
 return agpeyaData;
}
let rehlaLocalSynaxarium=null;
let rehlaSynaxSummaryRequest=0;
async function ensureRehlaLocalSynaxarium(){
 if(rehlaLocalSynaxarium)return rehlaLocalSynaxarium;
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),12000);
 try{
  const response=await fetch("./data/liturgical/synaxarium.ar.json",{headers:{Accept:"application/json"},signal:controller.signal});
  if(!response.ok)throw new Error("local_synaxarium_"+response.status);
  rehlaLocalSynaxarium=await response.json();
  return rehlaLocalSynaxarium;
 }finally{clearTimeout(timeout)}
}
const rehlaSynaxMonthKeys=["Tout","Baba","Hator","Kiahk","Toba","Amshir","Baramhat","Baramouda","Bashans","Paona","Epep","Mesra","Nasie"];
function rehlaSynaxCopticMonthNumber(coptic){
 const raw=Number(coptic?.month);
 if(Number.isFinite(raw)&&raw>=1&&raw<=13)return raw;
 const name=String(coptic?.month||"");
 const idx=Array.isArray(copticMonths)?copticMonths.indexOf(name):-1;
 return idx>=0?idx+1:13;
}
function rehlaSynaxCopticKey(coptic){
 const monthNumber=rehlaSynaxCopticMonthNumber(coptic);
 return String(coptic.day)+" "+rehlaSynaxMonthKeys[monthNumber-1];
}
function rehlaSynaxText(value){let text=String(value??"");for(let i=0;i<3;i++){text=text.replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&#x27;/gi,"'").replace(/&#34;/g,'"').replace(/&lt;/g,"<").replace(/&gt;/g,">");}return text;}
function synaxTextHtml(value){return rehlaSynaxText(value).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
function synaxTextParagraphHtml(value){const normalized=rehlaSynaxText(value).replace(/\r\n?/g,"\n").trim();if(!normalized)return "";return normalized.split(/\n[ \t]*\n+/).map(paragraph=>paragraph.replace(/[ \t]*\n[ \t]*/g," ").replace(/[ \t]{2,}/g," ").trim()).filter(Boolean).map(paragraph=>"<p>"+synaxTextHtml(paragraph)+"</p>").join("");}
function rehlaSynaxPreamble(coptic){
 const monthNumber=rehlaSynaxCopticMonthNumber(coptic);
 const month=Array.isArray(copticMonths)?(copticMonths[monthNumber-1]||coptic.month):coptic.month;
 const ending=(monthNumber===13||Number(coptic.day)>=16)?"انقضاءه":"استقباله";
 return "بسم الآب والابن والروح القدس الإله الواحد آمين. اليوم "+readerVerseNumberText(coptic.day)+" من شهر "+month+" المبارك، أحسن الله "+ending+"، وأعاده علينا وعليكم، ونحن في هدوء واطمئنان، مغفوري الخطايا والآثام، من قِبَل مراحم الرب، يا آبائي وإخوتي. آمين.";
}
async function rehlaGetLocalSynaxarium(date){
 const data=await ensureRehlaLocalSynaxarium();
 const coptic=copticDateFallback(date);
 const key=rehlaSynaxCopticKey(coptic);
 return {date,coptic,key,entries:Array.isArray(data[key])?data[key]:[]};
}
function synaxNamesHtml(entries){
 return entries.length?entries.map(e=>"<span>"+esc(e.name||"تذكار")+"</span>").join(""):"<span>لا توجد تذكارات مسجلة لهذا اليوم.</span>";
}
async function renderLocalSynaxariumHome(dateKey,coptic){
 const host=document.getElementById("homeSynaxariumNames");
 if(!host)return;
 const request=++rehlaSynaxSummaryRequest;
 try{
  const syn=await rehlaGetLocalSynaxarium(new Date(dateKey+"T12:00:00"));
  if(request!==rehlaSynaxSummaryRequest)return;
  const names=(syn.entries||[]).map(e=>e.name||"تذكار");
  const html=names.length?names.map(n=>"<span>"+esc(n)+"</span>").join(""):"<span>لا توجد تذكارات مسجلة لهذا اليوم.</span>";
  host.innerHTML="<div class='reading-heading'>التذكارات</div>"+html;
  const readingHost=document.getElementById("readingSynaxNames");
  if(readingHost)readingHost.innerHTML=html;
 }catch(e){
  if(request!==rehlaSynaxSummaryRequest)return;
  const html="<span>تعذر تحميل تذكارات اليوم. يمكنك إعادة المحاولة.</span><button type='button' class='secondary' id='retryHomeSynaxarium'>إعادة المحاولة</button>";
  host.innerHTML="<div class='reading-heading'>التذكارات</div>"+html;
  document.getElementById("retryHomeSynaxarium")?.addEventListener("click",()=>renderLocalSynaxariumHome(dateKey,coptic));
  const readingHost=document.getElementById("readingSynaxNames");
  if(readingHost)readingHost.innerHTML="<span>تعذر تحميل تذكارات اليوم.</span>";
 }
}
async function renderLocalSynaxariumInline(dateKey){
 try{
  const syn=await rehlaGetLocalSynaxarium(new Date(dateKey+"T12:00:00"));
  const dateLine="الموافق "+readerVerseNumberText(syn.coptic.day)+" "+(copticMonths[rehlaSynaxCopticMonthNumber(syn.coptic)-1]||"النسيء")+" "+readerVerseNumberText(syn.coptic.year)+" للشهداء";
  const entries=syn.entries||[];
  return "<section id='lit-Synaxarium' class='liturgical-reading synaxarium-in-liturgy'><div class='liturgical-reading-head'><h3>السنكسار القبطي</h3><button class='secondary reading-back-button' type='button' data-reading-back='copticReadingRows'>العودة إلى كارت القراءات</button></div><div class='reading-ref-line'>"+esc(dateLine)+"</div><div class='reading-preamble'>"+esc(rehlaSynaxPreamble(syn.coptic))+"</div>"+(entries.length?entries.map((e,i)=>"<article class='synaxarium-entry'><h3>"+esc(e.name||"تذكار")+"</h3><div class='synaxarium-body' lang='ar' dir='rtl'>"+synaxTextParagraphHtml(e.text||"")+"</div><div class='synax-card-actions'><button type='button' data-synax-copy='"+i+"'>نسخ السيرة</button><button type='button' data-synax-share='"+i+"'>مشاركة</button></div></article>").join(""):"<p class='note'>لا توجد تذكارات مسجلة لهذا اليوم في السجل المحلي.</p>")+"</section>";
 }catch(e){return "<section class='liturgical-reading synaxarium-in-liturgy'><div class='liturgical-reading-head'><h3>السنكسار القبطي</h3></div><p class='note'>تعذر قراءة سجل السنكسار المحلي.</p></section>"}
}
window.rehlaGetLocalSynaxarium=rehlaGetLocalSynaxarium;
window.rehlaSynaxPreamble=rehlaSynaxPreamble;
window.rehlaSynaxTextParagraphHtml=synaxTextParagraphHtml;
window.renderLocalSynaxariumHome=renderLocalSynaxariumHome;
window.renderRehlaSynaxariumSummary=renderLocalSynaxariumHome;
function setupLiturgicalReadingView(hostId){
 const host=document.getElementById(hostId);if(!host)return;
 host.classList.add("liturgical-fullscreen-host","reader-screen");
 host.dataset.readingMode="continuous";
 host.querySelectorAll(".liturgical-reading,.synax-reading-card,.synax-saint-card").forEach(card=>{card.hidden=false;card.removeAttribute("aria-hidden")});
 host.querySelectorAll(".coptic-reading-group-heading").forEach(el=>el.hidden=false);
 try{localStorage.removeItem("rh_liturgical_view_state.v1")}catch(e){}
}
window.setupLiturgicalReadingView=setupLiturgicalReadingView;
async function toggleLiturgicalFullscreen(hostId,force){
 const host=document.getElementById(hostId);if(!host)return;const active=typeof force==="boolean"?force:!host.classList.contains("reader-fullscreen");
 if(active){window.applyCopticReadingDisplay?.();host.classList.add("liturgical-fullscreen","reader-fullscreen");try{if(!document.fullscreenElement&&host.requestFullscreen)await host.requestFullscreen()}catch(e){}}
 else{try{if(document.fullscreenElement===host&&document.exitFullscreen)await document.exitFullscreen()}catch(e){}host.classList.remove("liturgical-fullscreen","reader-fullscreen")}
}
document.addEventListener("click",event=>{
 const enter=event.target.closest("[data-liturgical-fullscreen]");
 if(enter){toggleLiturgicalFullscreen(enter.dataset.liturgicalFullscreen,true);return}
 const exit=event.target.closest("[data-liturgical-exit]");
 if(exit){toggleLiturgicalFullscreen(exit.dataset.liturgicalExit,false);return}
 const action=event.target.closest("#copticReadingTextSections [data-synax-copy],#copticReadingTextSections [data-synax-share]");
 if(action){
  const article=action.closest(".synaxarium-entry"),body=article?.querySelector(".synaxarium-body");
  if(article&&body)synaxCopyOrShare({name:article.querySelector("h3")?.textContent||"تذكار",text:body.innerText},!!action.hasAttribute("data-synax-share"));
 }
});
document.addEventListener("fullscreenchange",()=>{
 ["copticReadingTextSections","standaloneSynaxContent"].forEach(id=>{
  const host=document.getElementById(id);
  if(host&&document.fullscreenElement!==host&&!document.fullscreenElement)host.classList.remove("liturgical-fullscreen","reader-fullscreen");
 });
});
window.renderLocalSynaxariumInline=renderLocalSynaxariumInline;
function copticDisplay(c){
 const month=copticMonths?.[Number(c.month)-1]||c.month||"النسيء";
 return "الموافق "+(typeof readerVerseNumberText==="function"?readerVerseNumberText(c.day):c.day)+" "+month+" "+(typeof readerVerseNumberText==="function"?readerVerseNumberText(c.year):c.year)+" للشهداء";
}
function synaxCopticDateFromKey(key){const m=String(key||"").match(/^(\d{1,2})\s+(.+)$/);if(!m)return null;const ix=rehlaSynaxMonthKeys.indexOf(m[2]);return ix<0?null:{day:Number(m[1]),month:ix+1}}
function synaxFindGregorianDate(day,month,anchor){const base=anchor instanceof Date?anchor:todayLiturgicalDate(),found=[];for(let n=-380;n<=380;n++){const d=new Date(base.getFullYear(),base.getMonth(),base.getDate()+n,12),c=copticDateFallback(d);if(Number(c.day)===Number(day)&&rehlaSynaxCopticMonthNumber(c)===Number(month))found.push(d)}found.sort((x,y)=>Math.abs(x-base)-Math.abs(y-base));return found[0]||null}
function synaxFavorites(){try{return JSON.parse(localStorage.getItem("rh_synax_favorites.v1")||"[]")}catch(e){return []}}
function synaxSaveFavorites(v){try{localStorage.setItem("rh_synax_favorites.v1",JSON.stringify(v))}catch(e){}}
function renderSynaxSearchResults(query){const host=document.getElementById("synaxSearchResults");if(!host)return;const normalize=v=>String(v||"").normalize("NFD").replace(/[ًٌٍَُِّْٰ]/g,"").replace(/\s+/g,"").toLocaleLowerCase("ar");const q=normalize(query);if(!q){host.innerHTML="<div class='synax-search-hint'>ابحث باسم قديس أو مناسبة، أو اختر شهرًا قبطيًا ويومًا.</div>";return}ensureRehlaLocalSynaxarium().then(data=>{const results=[];Object.entries(data).forEach(([key,entries])=>{const c=synaxCopticDateFromKey(key);(Array.isArray(entries)?entries:[]).forEach(entry=>{if(normalize(entry.name).includes(q)){const date=c?synaxFindGregorianDate(c.day,c.month,todayLiturgicalDate()):null;results.push({key,entry,date})}})});results.sort((x,y)=>String(x.entry.name).localeCompare(String(y.entry.name),"ar"));host.innerHTML=results.length?results.slice(0,40).map((r,i)=>"<button type='button' class='synax-search-result' data-synax-result='"+i+"'><strong>"+esc(r.entry.name||"تذكار")+"</strong><span>"+esc(r.key)+"</span></button>").join(""):"<div class='synax-search-hint'>لا توجد نتيجة مطابقة في السجل المحلي.</div>";host.querySelectorAll("[data-synax-result]").forEach((button,i)=>button.addEventListener("click",()=>{const r=results[i];if(!r?.date)return;document.getElementById("synaxDateInput").value=iso(r.date);renderStandaloneSynaxarium();document.getElementById("standaloneSynaxContent")?.scrollIntoView({behavior:"smooth",block:"start"})}))}).catch(()=>{host.innerHTML="<div class='synax-search-hint'>تعذر البحث في السجل المحلي. أعد المحاولة.</div>"})}
async function synaxCopyOrShare(entry,share){const text=String(entry?.name||"تذكار")+"\n\n"+String(entry?.text||"");if(share&&navigator.share){try{await navigator.share({title:entry?.name||"السنكسار القبطي",text});return}catch(e){if(e?.name==="AbortError")return}}try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);return}}catch(e){}const area=document.createElement("textarea");area.value=text;area.style.position="fixed";area.style.opacity="0";document.body.appendChild(area);area.select();try{document.execCommand("copy")}catch(e){}area.remove()}
function renderSynaxFavorites(){const host=document.getElementById("synaxFavoritesList"),count=document.getElementById("synaxFavoritesCount");if(!host)return;const ids=synaxFavorites();if(count)count.textContent=String(ids.length);if(!ids.length){host.innerHTML="<div class='synax-search-hint'>لم تحفظ تذكارات بعد. استخدم النجمة بجوار اسم القديس.</div>";return}ensureRehlaLocalSynaxarium().then(data=>{const rows=[];Object.entries(data).forEach(([key,entries])=>(Array.isArray(entries)?entries:[]).forEach((entry,i)=>{const id=String(entry.id||entry.name||key+"-"+i);if(ids.includes(id))rows.push({key,entry})}));host.innerHTML=rows.length?rows.map((r,i)=>"<button type='button' class='synax-favorite-row' data-synax-fav-row='"+i+"'><strong>"+esc(r.entry.name||"تذكار")+"</strong><span>"+esc(r.key)+"</span></button>").join(""):"<div class='synax-search-hint'>لا توجد تفاصيل محفوظة لهذه العناصر في السجل الحالي.</div>";host.querySelectorAll("[data-synax-fav-row]").forEach((button,i)=>button.addEventListener("click",()=>{const c=synaxCopticDateFromKey(rows[i].key),d=c&&synaxFindGregorianDate(c.day,c.month,todayLiturgicalDate());if(d){document.getElementById("synaxDateInput").value=iso(d);renderStandaloneSynaxarium()}}))}).catch(()=>{host.innerHTML="<div class='synax-search-hint'>تعذر تحميل المفضلة.</div>"})}
function renderStandaloneSynaxarium(){
 const input=document.getElementById("synaxDateInput"),host=document.getElementById("standaloneSynaxContent");if(!input||!host)return;
 if(!input.value)input.value=iso(todayLiturgicalDate());const date=new Date(input.value+"T12:00:00");if(Number.isNaN(date.getTime()))return;
 synaxDateState=date;try{localStorage.setItem("rh_synax_last_day.v1",input.value)}catch(e){}host.innerHTML="<div class='coptic-reading-loading'>جاري تحميل السنكسار المحلي...</div>";
 document.getElementById("standaloneSynaxDate").textContent=new Intl.DateTimeFormat("ar-EG",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(date);
 (async()=>{try{const syn=await window.rehlaGetLocalSynaxarium(date);document.getElementById("standaloneSynaxDateSub").textContent=copticDisplay(syn.coptic);const entries=syn.entries||[],favorites=synaxFavorites();let relatedByName={};try{const corpus=await ensureRehlaLocalSynaxarium(),normalizeName=value=>String(value||"").normalize("NFD").replace(/[ًٌٍَُِّْٰ]/g,"").replace(/\s+/g,"").toLocaleLowerCase("ar");Object.entries(corpus).forEach(([key,items])=>(Array.isArray(items)?items:[]).forEach(item=>{const name=normalizeName(item.name);if(!name)return;(relatedByName[name]||(relatedByName[name]=[])).push(key)}));entries.forEach(entry=>{entry.__rehlaRelatedDays=(relatedByName[normalizeName(entry.name)]||[]).filter((key,index,list)=>key!==syn.key&&list.indexOf(key)===index)})}catch(e){}host.classList.add("liturgical-fullscreen-host");host.innerHTML="<div class='liturgical-view-toolbar'><button type='button' data-liturgical-fullscreen='standaloneSynaxContent'>ملء الشاشة</button></div><button type='button' class='liturgical-fullscreen-exit' data-liturgical-exit='standaloneSynaxContent' aria-label='إنهاء عرض القراءة'>×</button><div class='synax-reading-card synax-reading-intro-card'><div class='synax-day-banner'><span>تذكار اليوم</span><strong>"+esc(copticDisplay(syn.coptic))+"</strong><button type='button' class='synax-open-readings' data-synax-open-readings>افتح قراءات اليوم</button></div><div class='synaxarium-preamble'>"+esc(window.rehlaSynaxPreamble(syn.coptic))+"</div></div>"+(entries.length?entries.map((e,i)=>{const id=String(e.id||e.name||syn.key+"-"+i),saved=favorites.includes(id),source=e.url?"<a href='"+esc(e.url)+"' target='_blank' rel='noopener noreferrer'>مصدر نص السيرة</a>":"",bio=e.biographyUrl?"<a href='"+esc(e.biographyUrl)+"' target='_blank' rel='noopener noreferrer'>مرجع تعريف القديس</a>":"",related=e.__rehlaRelatedDays?.length?"<div class='synax-related-days'><small>تذكارات أخرى</small>"+e.__rehlaRelatedDays.map(key=>"<button type='button' data-synax-related-day='"+esc(key)+"'>"+esc(key)+"</button>").join("")+"</div>":"";return "<article class='synaxarium-entry synax-saint-card'><div class='synax-saint-card-head'><span class='synax-saint-mark' aria-hidden='true'>✦</span><h3>"+esc(e.name||"تذكار")+"</h3><button type='button' class='synax-favorite-button"+(saved?" is-saved":"")+"' data-synax-favorite='"+esc(id)+"' aria-label='"+(saved?"إزالة من المفضلة":"أضف للمفضلة")+"'>"+(saved?"★":"☆")+"</button></div><div class='synaxarium-body' dir='rtl'>"+synaxTextParagraphHtml(e.text||"")+"</div><div class='synax-related-days-wrap'>"+related+"</div><div class='synax-source-links'>"+source+bio+"</div><div class='synax-card-actions'><button type='button' data-synax-copy='"+i+"'>نسخ السيرة</button><button type='button' data-synax-share='"+i+"'>مشاركة</button></div></article>"}).join(""):"<div class='synax-reading-card synax-reading-empty'><p class='note'>لا توجد تذكارات مسجلة لهذا اليوم في السجل المحلي.</p></div>");setupLiturgicalReadingView('standaloneSynaxContent');window.applyCopticReadingDisplay?.();host.querySelectorAll("[data-synax-favorite]").forEach(button=>button.addEventListener("click",()=>{const id=button.dataset.synaxFavorite,list=synaxFavorites(),next=list.includes(id)?list.filter(x=>x!==id):list.concat(id);synaxSaveFavorites(next);button.classList.toggle("is-saved",next.includes(id));button.textContent=next.includes(id)?"★":"☆";button.setAttribute("aria-label",next.includes(id)?"إزالة من المفضلة":"أضف للمفضلة");renderSynaxFavorites()}));host.querySelector("[data-synax-open-readings]")?.addEventListener("click",()=>{const button=document.querySelector('.nav button[data-view="copticReadings"]');showView("copticReadings",button);loadCopticReadings()});host.querySelectorAll("[data-synax-copy]").forEach(button=>button.addEventListener("click",()=>synaxCopyOrShare(entries[Number(button.dataset.synaxCopy)],false)));host.querySelectorAll("[data-synax-share]").forEach(button=>button.addEventListener("click",()=>synaxCopyOrShare(entries[Number(button.dataset.synaxShare)],true)));host.querySelectorAll("[data-synax-related-day]").forEach(button=>button.addEventListener("click",()=>{const c=synaxCopticDateFromKey(button.dataset.synaxRelatedDay),nextDate=c?synaxFindGregorianDate(c.day,c.month,todayLiturgicalDate()):null;if(nextDate){input.value=iso(nextDate);renderStandaloneSynaxarium();host.scrollIntoView({behavior:"smooth",block:"start"})}}))}catch(e){host.innerHTML="<div class='study-empty' role='status'>تعذر تحميل سجل السنكسار المحلي. تحقق من الاتصال ثم أعد المحاولة.</div><button type='button' class='secondary' id='retryStandaloneSynaxarium'>إعادة المحاولة</button>";document.getElementById("retryStandaloneSynaxarium")?.addEventListener("click",renderStandaloneSynaxarium)}})();
}
window.renderStandaloneSynaxarium=renderStandaloneSynaxarium;
function litText(value){return String(value??"").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">");}
function contentToHtml(value){
 if(value==null)return "";
 if(Array.isArray(value)){
  let html="",i=0;
  while(i<value.length){
   const item=value[i];
   const isEnd=item&&typeof item==="object"&&(item.isResponse||item.isAgpeyaAddedRubric);
   if(isEnd){
    const parts=[];
    while(i<value.length){
     const next=value[i];
     const yes=next&&typeof next==="object"&&(next.isResponse||next.isAgpeyaAddedRubric);
     if(!yes)break;
     parts.push(next);i++;
    }
    html+="<div class='lit-ending-card'>"+parts.map(part=>contentToHtml(part)).join("")+"</div>";
    continue;
   }
   html+=contentToHtml(item);i++;
  }
  return html;
 }
 if(typeof value==="string")return "<p class='lit-page-text'>"+esc(value)+"</p>";
 if(typeof value==="object"){
  const t=value.text||value.content||"";
  const added=value.isAgpeyaAddedRubric?" lit-added-rubric":"";
  const response=value.isResponse?" lit-response":"";
  return t?"<p class='lit-page-text"+added+response+"'>"+esc(t)+"</p>":"";
 }
 return "";
}
function arabicDigits(value){return String(value??"").replace(/[0-9]/g,d=>"٠١٢٣٤٥٦٧٨٩"[Number(d)])}
function gospelBookName(book){return ({Matthew:"متى",Mark:"مرقس",Luke:"لوقا",John:"يوحنا"})[book]||String(book||"")}
function gospelWitness(section){
 const name=gospelBookName(section.book);
 const start=arabicDigits(section.startVerse),end=arabicDigits(section.endVerse),chapter=arabicDigits(section.chapter);
 return "("+name+" "+chapter+": "+start+"-"+end+")";
}
async function gospelHtml(section){
 const code=bookCodes[section.book]||section.book;
 const edition=(typeof readerSelection!=="undefined"&&String(readerSelection.translation||"").startsWith("AR-"))?readerSelection.translation:"AR-SVD-1865";
 try{
  if(typeof ensureReaderCorpus==="function")await ensureReaderCorpus();
  if(typeof loadTranslationChapter!=="function")throw new Error("reader");
  const rows=await loadTranslationChapter(edition,code,Number(section.chapter));
  const verses=rows.filter(v=>Number(v.verse)>=Number(section.startVerse)&&Number(v.verse)<=Number(section.endVerse));
  const rubric="فصل من الإنجيل المقدس، لمعلمنا "+gospelBookName(section.book)+" البشير بركته علي جميعنا امين.";
  return "<div class='lit-page-rubric'>"+esc(rubric)+"</div><div class='lit-page-rubric'>"+esc(gospelWitness(section))+"</div>"+verses.map(v=>"<p class='lit-page-verse'><b>"+esc(typeof readerVerseNumberText==="function"?readerVerseNumberText(v.verse):v.verse)+"</b>"+esc(v.text||"")+"</p>").join("")+"<p class='note'>النص الكتابي من Corpus رِحلة المحلي · "+esc(translationCatalog?.find?.(x=>x.id===edition)?.name||edition)+"</p>";
 }catch(e){return "<div class='study-empty'>تعذر تحميل نص الإنجيل من Corpus المحلي.</div>"}
}
const AGPEYA_PSALM_50=[
 "ارحمني يا الله كعظيم رحمتك، ومثل كثرة رأفتك امحُ إثمي.",
 "اغسلني كثيرًا من إثمي، ومن خطيتي طهرني.",
 "لأني أنا عارف بإثمي، وخطيتي أمامي في كل حين.",
 "لك وحدك أخطأت، والشر قدام عينيك صنعت، لكي تتبرر في أقوالك، وتغلب في قضائك.",
 "هأنذا بالإثم حُبل بي، وبالخطية ولدتني أمي.",
 "لأنك هكذا قد أحببت الحق، وأوضحت لي غوامض حكمتك وسرائرك.",
 "تنضح عليّ بزوفاك فأطهر، تغسلني فأبيض أكثر من الثلج.",
 "تسمعني سرورًا وفرحًا، فتبتهج عظامي المنسحقة.",
 "اصرف وجهك عن خطاياي، وامحُ كل آثامي.",
 "قلبًا نقيًا اخلق فيّ يا الله، وروحًا مستقيمًا جدد في أحشائي.",
 "لا تطرحني من قدام وجهك، وروحك القدوس لا تنزعه مني.",
 "أعطني بهجة خلاصك، وبروح رئاسي عضدني.",
 "فأعلم الأثمة طرقك، والمنافقون إليك يرجعون.",
 "نجني من الدماء يا الله، إله خلاصي، فيبتهج لساني بعدلك.",
 "يا رب افتح شفتي، فيخبر فمي بتسبيحك.",
 "لأنك لو آثرت الذبيحة لكنت الآن أعطي، لكنك لا تسر بالمحرقات.",
 "ذبائح الله هي روح منسحق، القلب المتخشع والمنكسر لا يرذله الله.",
 "أنعم يا رب بمسرتك على صهيون، ولتبنَ أسوار أورشليم.",
 "حينئذ تسر بذبائح البر، قربانًا وتقدمات، حينئذ يصعدون على مذبحك العجول."
];
async function paulineHtml(){
 const edition="AR-SVD-1865";
 try{
  if(typeof loadTranslationCorpus==="function")await loadTranslationCorpus(edition);
  if(typeof loadTranslationChapter!=="function")throw new Error("reader");
  const rows=await loadTranslationChapter(edition,"EPH",4);
  const verses=rows.filter(v=>Number(v.verse)>=1&&Number(v.verse)<=5);
  return "<div class='lit-page-rubric'>البولس فصل من رسالة معلمنا بولس الرسول إلى أهل أفسس، بركته تكون معنا. آمين.</div><div class='lit-page-rubric'>(أفسس ٤: ١-٥)</div>"+verses.map(v=>"<p class='lit-page-verse'><b>"+esc(typeof readerVerseNumberText==="function"?readerVerseNumberText(v.verse):v.verse)+"</b>"+esc(v.text||"")+"</p>").join("")+"<p class='note'>النص الكتابي من Corpus رِحلة المحلي · "+esc(translationCatalog?.find?.(x=>x.id===edition)?.name||edition)+"</p>";
 }catch(e){return "<div class='study-empty'>تعذر تحميل نص البولس من Corpus المحلي.</div>"}
}
function sectionLabel(s){
 if(s.kind==="psalm")return s.title||("المزمور "+s.psalmNumber);
 if(s.kind==="gospel")return "الإنجيل";
 if(s.kind==="litany-piece")return s.title||"قطعة";
 if(s.kind==="litany")return s.title||"القطع";
 if(s.kind==="conclusion")return s.title||"التحليل";
 if(s.kind==="opening")return s.title||"مقدمة كل ساعة";
 if(s.kind==="thanksgiving")return s.title||"صلاة الشكر";
 if(s.kind==="hour-intro")return s.title||"بدء الصلاة";
 if(s.kind==="come-let-us-worship")return s.title||"هلم نسجد";
 if(s.kind==="intro-psalm")return s.title||"المزمور";
 return s.title||"صلاة";
}
async function sectionPageHtml(section,index,total,hourName,groupName){
 let body="";
 if(section.kind==="psalm"){
  if(section.psalmsIntro)body+="<div class='lit-page-rubric'>"+esc(section.psalmsIntro)+"</div>";
  let psalmVerses=Array.isArray(section.verses)?section.verses:[];
  if(String(section.id||"")==="psalm-50"){
   psalmVerses=AGPEYA_PSALM_50.map((text,i)=>({num:i+1,text}));
  }
  if(!psalmVerses.length){
   const m=String(section.id||"").match(/psalm-(\d+)/);
   const psalmNumber=Number(section.psalmNumber||m?.[1]||0);
   try{
    const edition=(typeof readerSelection!=="undefined"&&String(readerSelection.translation||"").startsWith("AR-"))?readerSelection.translation:"AR-SVD-1865";
    const ref=typeof parseChapterReference==="function"?parseChapterReference("مزمور "+psalmNumber):null;
    if(psalmNumber&&ref&&typeof loadTranslationChapter==="function"){
     psalmVerses=await loadTranslationChapter(edition,ref.bookCode,psalmNumber);
    }
   }catch(e){}
  }
  if(psalmVerses.length)body+=psalmVerses.map(v=>"<p class='lit-page-verse'><b>"+esc(typeof readerVerseNumberText==="function"?readerVerseNumberText(v.verse??v.num):v.verse??v.num)+"</b>"+esc(v.text||"")+"</p>").join("");
 }else if(section.kind==="gospel"){
  body+=await gospelHtml(section);
 }else if(section.kind==="pauline"){
  body+=await paulineHtml();
 }else{
  body+=contentToHtml(section.content);
  if(section.rubric)body="<div class='lit-page-rubric'>"+esc(section.rubric)+"</div>"+body;
  if(section.reference)body="<div class='lit-page-rubric'>"+esc(section.reference)+"</div>"+body;
 }
 const group=groupName?"<div class='lit-page-subtitle'>"+esc(groupName)+"</div>":"";
 return "<article class='reader-book-page'><div class='reader-running-head'><span>الأجبية · "+esc(hourName)+"</span><span>"+(index+1)+" / "+total+"</span></div><h2 class='lit-page-title'>"+esc(sectionLabel(section))+"</h2>"+group+body+"</article>";
}
function addSecondLordsPrayerAfterConclusion(list,hourId){
 const conclusionId=hourId==="veil"?"veil-conclusion-of-every-hour":"conclusion-of-every-hour";
 const conclusionIndex=list.findIndex(section=>String(section?.id||"")===conclusionId);
 if(conclusionIndex<0)return list;
 const prayer=list.find(section=>String(section?.id||"")==="lords-prayer");
 if(!prayer)return list;
 const duplicate={...prayer,id:conclusionId+"-lords-prayer"};
 list.splice(conclusionIndex+1,0,duplicate);
 return list;
}
function resolveHourSections(hourId,watch){
 const data=agpeyaData;
 const hour=data[hourId];
 if(!hour)return [];
 const common=data.common?.sections||{};
 const own=Array.isArray(hour.sections)?hour.sections:[];
 const ownMap=new Map(own.map(x=>[String(x.id),x]));
 const getSection=id=>ownMap.get(String(id))||common[String(id)];
 if(hourId==="midnight"&&watch){
  const target="midnight-"+String(watch),configured=Array.isArray(data.order?.midnight)?data.order.midnight:[];
  const groupEntry=configured.find(item=>item&&typeof item==="object"&&String(item.group)===target);
  const groupOrder=Array.isArray(groupEntry?.order)?groupEntry.order:[],group=hour.groups?.[target];
  const list=[],seen=new Set();
  const localPsalm50=()=>({id:"psalm-50",kind:"psalm",psalmNumber:50,title:"المزمور الخمسون",verses:AGPEYA_PSALM_50.map((text,i)=>({num:i+1,text}))});
  const expandMidnight=section=>{
   if(!section)return [];
   if(section.kind!=="litany"||!Array.isArray(section.content)||section.content.length<=1)return [section];
   const pieces=[];
   section.content.forEach(item=>{
    const isEnding=!!(item&&typeof item==="object"&&(item.isResponse||item.isAgpeyaAddedRubric));
    if(isEnding&&pieces.length){pieces[pieces.length-1].content.push(item);return;}
    pieces.push({content:[item]});
   });
   const names=["الأولى","الثانية","الثالثة","الرابعة","الخامسة","السادسة","السابعة","الثامنة","التاسعة","العاشرة"];
   if(String(section.id)==="veil-litany"){
   const merged=[];
   const holyIndexes=new Set([3,5,6]);
   pieces.forEach((piece,i)=>{
    if(holyIndexes.has(i)){
     const target=merged.find(x=>x.__threeHoly);
     if(target){
      piece.content.forEach(item=>{
       const isEnding=!!(item&&typeof item==="object"&&(item.isResponse||item.isAgpeyaAddedRubric));
       if(!isEnding)target.content.push(item);
      });
     }else{
      const content=piece.content.filter(item=>!(item&&typeof item==="object"&&(item.isResponse||item.isAgpeyaAddedRubric)));
      merged.push({__threeHoly:true,content});
     }
     return;
    }
    merged.push({content:piece.content});
   });
   let pieceNo=0;
   return merged.map(piece=>{
    if(piece.__threeHoly)return{id:String(section.id)+"-three-holies",kind:"litany-piece",title:"الثلاث تقديسات",content:piece.content,rubric:section.rubric,reference:section.reference};
    pieceNo++;
    return{id:String(section.id)+"-piece-"+pieceNo,kind:"litany-piece",title:"القطعة "+(names[pieceNo-1]||String(pieceNo)),content:piece.content,rubric:section.rubric,reference:section.reference};
   });
  }
  return pieces.map((piece,i)=>({id:String(section.id)+"-piece-"+(i+1),kind:"litany-piece",title:"القطعة "+(names[i]||String(i+1)),content:piece.content,rubric:section.rubric,reference:section.reference}));
  };
  const push=id=>{
   const key=String(id);if(seen.has(key))return;
   let section=getSection(key);
   if(key==="psalm-50"&&!section)section=localPsalm50();
   if(section)expandMidnight(section).forEach(item=>{if(!item)return;list.push(item);seen.add(String(item.id||key));});
   seen.add(key);
  };
  push("midnight-opening");push("thanksgiving-prayer");push("psalm-50");
  if(group){
   const intro={id:target+"-intro",kind:"hour-intro",title:group.name,content:[group.prayer||"",{text:group.psalmsIntro||"من مزامير وتراتيل أبينا داود النبي والملك الطاهر. بركاته علي جميعنا. أمين.",isAgpeyaAddedRubric:true}]};
   const introAfter=target==="midnight-1"?"midnight-1-light-sons":null;
   let introAdded=false;
   groupOrder.forEach(id=>{
    if(!introAfter&&!introAdded){list.push(intro);introAdded=true;}
    push(id);
    if(introAfter&&String(id)===introAfter&&!introAdded){list.push(intro);introAdded=true;}
   });
   if(!introAdded)list.push(intro);
  }
  return list;
 }
 if(hourId==="prime"){
  const configured=Array.isArray(data.order?.[hourId])?data.order[hourId]:[];
  const ids=[];
  configured.forEach(item=>{
   if(typeof item==="string")ids.push(item);
   else if(item&&typeof item==="object"&&item.group)(item.order||[]).forEach(id=>ids.push(id));
  });
  if(!ids.length)own.forEach(x=>ids.push(x.id));
  const list=[];const seen=new Set();
  const getPrime=id=>getSection(id);
  ids.forEach(id=>{const key=String(id);if(seen.has(key))return;const section=getPrime(key);if(section){list.push(section);seen.add(key)}});
  const worshipIndex=list.findIndex(s=>String(s.id)==="prime-come-let-us-worship");
  const startIndex=list.findIndex(s=>String(s.id)==="prime-hour-intro");
  if(worshipIndex>=0){
   const cards=[
    {id:"prime-pauline",kind:"pauline",title:"البولس",reference:"أفسس ٤: ١-٥"},
    {id:"prime-faith-of-church",kind:"litany-piece",title:"من إيمان الكنيسة",content:["واحد هو الله أبو كل أحد. واحد هو أيضا ابنه يسوع المسيح الكلمة، الذي تجسد ومات وقام من الأموات في اليوم الثالث وأقامنا معه، واحد هو الروح القدس المعزى الواحد بأقنومه، منبثق من الآب، يطهر كل البرية. يعلمنا أن نسجد للثالوث القدوس بلاهوت واحد وطبيعة واحدة، نسبحه ونباركه إلى الأبد. آمين."]}
   ];
   const insertAt=startIndex>worshipIndex?worshipIndex+1:list.length;
   list.splice(insertAt,0,...cards);
  }
  return addSecondLordsPrayerAfterConclusion(list,hourId);
 }
 const configured=Array.isArray(data.order?.[hourId])?data.order[hourId]:[];
 const ids=[];
 configured.forEach(item=>{
  if(typeof item==="string")ids.push(item);
  else if(item&&typeof item==="object"&&item.group)(item.order||[]).forEach(id=>ids.push(id));
 });
 if(!ids.length)own.forEach(x=>ids.push(x.id));
 const list=[]; const seen=new Set();
 const localPsalm50=()=>({id:"psalm-50",kind:"psalm",psalmNumber:50,title:"المزمور الخمسون",verses:AGPEYA_PSALM_50.map((text,i)=>({num:i+1,text}))});
 const expandSection=section=>{
  if(!section)return [];
  if(section.kind!=="litany"||!Array.isArray(section.content)||section.content.length<=1)return [section];
  const pieces=[];
  section.content.forEach(item=>{
   const isEnding=!!(item&&typeof item==="object"&&(item.isResponse||item.isAgpeyaAddedRubric));
   if(isEnding&&pieces.length){
    pieces[pieces.length-1].content.push(item);
    return;
   }
   pieces.push({content:[item]});
  });
  return pieces.map((piece,i)=>({
   id:String(section.id)+"-piece-"+(i+1),
   kind:"litany-piece",
   title:"القطعة "+(["الأولى","الثانية","الثالثة","الرابعة","الخامسة","السادسة","السابعة","الثامنة","التاسعة","العاشرة"][i]||String(i+1)),
   content:piece.content,
   rubric:section.rubric,
   reference:section.reference
  }));
 };
 ids.forEach(id=>{
  const key=String(id);if(seen.has(key))return;
  let section=getSection(key);if(key==="psalm-50")section=localPsalm50();
  expandSection(section).forEach((item,i)=>{
   if(!item)return;
   const itemKey=String(item.id||key+"-piece-"+(i+1));
   if(seen.has(itemKey))return;
   list.push(item);seen.add(itemKey);
  });
  seen.add(key);
 });
 if(hourId==="prime"&&!seen.has("psalm-50")){const psalm50=localPsalm50(),at=list.findIndex(s=>String(s.id)==="thanksgiving-prayer");list.splice(at>=0?at+1:Math.min(2,list.length),0,psalm50);seen.add("psalm-50");}
 if(hourId==="midnight"&&!seen.has("psalm-50")){const psalm50=localPsalm50();list.splice(Math.min(2,list.length),0,psalm50);seen.add("psalm-50");}
 return addSecondLordsPrayerAfterConclusion(list,hourId);
}
function closeAgpeyaReader(){
 if(agpeyaFlip){try{agpeyaFlip.destroy()}catch(e){}agpeyaFlip=null}
 document.body.classList.remove("agpeya-reader-active");
 const host=document.getElementById("agpeyaReaderHost");if(host)host.classList.add("hidden");
 document.getElementById("agpeyaHours")?.classList.remove("hidden");
 updateAgpeyaResumeCard();
}
async function toggleAgpeyaFullscreen(){
 const screen=document.querySelector("#agpeyaReaderHost .agpeya-reader-shell"),exit=document.getElementById("agpeyaCloseReaderFullscreen");
 if(!screen)return;
 const active=!screen.classList.contains("reader-fullscreen");
 if(active){
  screen.classList.add("reader-fullscreen");
  document.getElementById("agpeyaPrev")?.setAttribute("aria-hidden","true");
  document.getElementById("agpeyaNext")?.setAttribute("aria-hidden","true");
  try{if(!document.fullscreenElement&&screen.requestFullscreen)await screen.requestFullscreen()}catch(e){}
 }else{
  try{if(document.fullscreenElement&&document.exitFullscreen)await document.exitFullscreen()}catch(e){}
  screen.classList.remove("reader-fullscreen");
  document.getElementById("agpeyaPrev")?.removeAttribute("aria-hidden");
  document.getElementById("agpeyaNext")?.removeAttribute("aria-hidden");
 }
 if(exit)exit.classList.toggle("hidden",!active);
}
function applyAgpeyaReaderDisplay(){
 const shell=document.querySelector(".agpeya-reader-shell");
 const pages=Array.from(document.querySelectorAll("#agpeyaPageFlip .reader-book-page"));
 const lineMap={normal:2.2,wide:2.65,extra:3.05},wordMap={normal:"0px",wide:"3px",extra:"6px"},sizeMap={normal:"20px",large:"23px",xl:"26px"};
 const font=typeof readerSelection!=="undefined"?readerSelection.font:"naskh";
 const display=typeof readerDisplay!=="undefined"?readerDisplay:{lineSpacing:"normal",wordSpacing:"normal",fontSize:"normal",paper:"cream"};
 if(shell){
  shell.classList.add("reader-screen");
  const keepFullscreen=shell.classList.contains("reader-fullscreen");
  shell.classList.remove("agpeya-fullscreen");
  shell.classList.toggle("reader-fullscreen",keepFullscreen);
  shell.classList.remove("reader-font-naskh","reader-font-thuluth","reader-font-amoshref-thulth");
  shell.classList.add("reader-font-"+font,"paper-"+(display.paper||"cream"));
  shell.style.setProperty("--reader-line",lineMap[display.lineSpacing]||2.2);
  shell.style.setProperty("--reader-word",wordMap[display.wordSpacing]||"0px");
  shell.style.setProperty("--reader-size",sizeMap[display.fontSize]||"20px");
 }
 pages.forEach(p=>{p.classList.remove("paper-cream","paper-white","paper-old","paper-ivory");p.classList.add("paper-"+(display.paper||"cream"),"reader-font-"+font);p.style.setProperty("--reader-line",lineMap[display.lineSpacing]||2.2);p.style.setProperty("--reader-word",wordMap[display.wordSpacing]||"0px");p.style.setProperty("--reader-size",sizeMap[display.fontSize]||"20px")});
}
function agpeyaResetScrollTop(root){
 if(!root)return;
 const reset=()=>{
  root.scrollTop=0;
  if(typeof root.scrollTo==="function")root.scrollTo({top:0,left:0,behavior:"auto"});
 };
 reset();
 requestAnimationFrame(()=>{reset();requestAnimationFrame(reset);});
}
function agpeyaInitSwipe(root){
 if(!root)return;
 let startX=0,startY=0,startTime=0,moved=false;
 const threshold=48,maxDuration=900;
 root.ontouchstart=event=>{
  if(event.touches.length!==1)return;
  const t=event.touches[0];
  startX=t.clientX;startY=t.clientY;startTime=Date.now();moved=false;
 };
 root.ontouchmove=event=>{
  if(!startTime||event.touches.length!==1)return;
  const t=event.touches[0];
  const dx=t.clientX-startX,dy=t.clientY-startY;
  moved=Math.abs(dx)>12||Math.abs(dy)>12;
 };
 root.ontouchend=event=>{
  if(!startTime)return;
  const elapsed=Date.now()-startTime;
  const dx=event.changedTouches?.[0]?.clientX-startX;
  const dy=event.changedTouches?.[0]?.clientY-startY;
  const wasHorizontal=Math.abs(dx)>=threshold&&Math.abs(dx)>Math.abs(dy)*1.2&&elapsed<=maxDuration;
  startX=0;startY=0;startTime=0;
  if(!wasHorizontal)return;
  if(dx<0)agpeyaSetPage(agpeyaPageIndex-1);
  else agpeyaSetPage(agpeyaPageIndex+1);
 };
 root.ontouchcancel=()=>{startX=0;startY=0;startTime=0;moved=false};
}
function agpeyaSetPage(index){
 if(!agpeyaPages.length)return;
 agpeyaPageIndex=Math.max(0,Math.min(Number(index)||0,agpeyaPages.length-1));
 const root=document.getElementById("agpeyaPageFlip");
 if(root){root.style.overflowY="auto";root.style.overflowX="hidden";root.style.touchAction="pan-y";}
 Array.from(root?.children||[]).forEach((p,i)=>{
  const active=i===agpeyaPageIndex;
  p.classList.toggle("is-current",active);
  p.classList.toggle("is-hidden",!active);
  p.style.visibility=active?"visible":"hidden";
  p.style.display=active?"block":"none";
  p.style.overflowY="visible";
  p.style.overflowX="hidden";
  p.style.touchAction="pan-y";
  if(active)p.scrollTop=0;
 });
 if(agpeyaReadingMode==="cards"){agpeyaResetScrollTop(root)}else{Array.from(root?.children||[]).forEach(p=>{p.classList.add("is-current");p.classList.remove("is-hidden");p.style.visibility="visible";p.style.display="block";p.style.overflow="visible"});root?.children?.[agpeyaPageIndex]?.scrollIntoView?.({behavior:"smooth",block:"start"})}
 const q=document.getElementById("agpeyaQuickJump");if(q)q.value=String(agpeyaPageIndex);
 const prev=document.getElementById("agpeyaPrev"),next=document.getElementById("agpeyaNext");if(prev)prev.disabled=agpeyaPageIndex<=0;if(next)next.disabled=agpeyaPageIndex>=agpeyaPages.length-1;
 agpeyaWriteProgress(agpeyaActiveHour,agpeyaActiveWatch,agpeyaPageIndex);
}
async function openAgpeyaHour(hourId,watch){
 agpeyaActiveHour=hourId;agpeyaActiveWatch=watch||null;agpeyaReadingMode='cards';
 const host=document.getElementById("agpeyaReaderHost");if(!host)return;
 document.getElementById("agpeyaHours")?.classList.add("hidden");
 host.classList.remove("hidden");
 try{await loadAgpeyaData()}catch(e){host.innerHTML="<div class='study-empty'>تعذر تحميل نص الأجبية المحلي.</div>";document.getElementById("agpeyaHours")?.classList.remove("hidden");host.classList.add("hidden");console.error("Rehla Agpeya load failed",e);return}
 if(hourId==="midnight"&&!watch){
  host.innerHTML="<div class='agpeya-midnight-chooser'><div class='agpeya-midnight-chooser-head'><h2>صلاة نصف الليل</h2><p>اختر الخدمة التي تريد قراءتها من بدايتها إلى نهايتها.</p></div><div class='agpeya-midnight-services'>"+["1","2","3"].map(id=>{const g=agpeyaData.midnight?.groups?.["midnight-"+id];return "<button class='agpeya-midnight-service' type='button' data-midnight-watch='"+id+"'><span class='agpeya-midnight-service-name'>"+esc(g?.name||("الخدمة "+id))+"</span><span class='agpeya-midnight-service-theme'>"+esc(g?.theme||"")+"</span></button>"}).join("")+"</div><button class='secondary' id='agpeyaMidnightBack' type='button'>رجوع</button></div>";
  host.querySelectorAll("[data-midnight-watch]").forEach(button=>button.addEventListener("click",()=>openAgpeyaHour("midnight",button.dataset.midnightWatch)));
  document.getElementById("agpeyaMidnightBack")?.addEventListener("click",closeAgpeyaReader);
  return;
 }
 host.innerHTML="<div class='agpeya-reader-shell reader-font-"+((typeof readerSelection!=="undefined"?readerSelection.font:"naskh"))+"'><div class='agpeya-reader-toolbar'><div class='agpeya-reader-toolbar-row agpeya-reader-toolbar-row-primary'><select id='agpeyaQuickJump' aria-label='فهرس الصلاة'></select><button id='agpeyaFullBtn' class='secondary' type='button'>عرض القراءة</button></div><div class='agpeya-language-switch' role='group' aria-label='لغة الصلاة'><button type='button' class='is-active'>عربي</button><button type='button' disabled title='لا يتوفر نص قبطي موثق ضمن بيانات الأجبية الحالية'>قبطي</button><button type='button' disabled title='لا يتوفر نص قبطي موثق للتعريب'>قبطي معرّب</button></div><p class='agpeya-language-note'>النص المحلي المتاح حاليًا عربي. سنفعّل النص القبطي والقبطي المعرّب بعد توثيق مصدرهما ومراجعتهما.</p><div class='agpeya-reading-mode' role='group' aria-label='طريقة عرض الصلاة'><button type='button' class='is-active' data-agpeya-mode='cards'>بطاقة ببطاقة</button><button type='button' data-agpeya-mode='continuous'>عرض متصل</button></div><div class='agpeya-reader-toolbar-row agpeya-reader-toolbar-row-secondary'><button id='agpeyaGospelBtn' class='secondary' type='button'>الإنجيل</button><button id='agpeyaQuietBtn' class='secondary' type='button'>وضع الصلاة الهادئ</button><button id='agpeyaCloseBtn' class='secondary' type='button'>رجوع</button></div></div><div id='agpeyaPageFlip' class='agpeya-reader-pageflip'></div><div class='agpeya-reader-controls'><button id='agpeyaPrev' class='secondary' type='button'>السابق</button><button id='agpeyaNext' class='secondary' type='button'>التالي</button></div><button id='agpeyaQuietExit' class='secondary agpeya-quiet-exit' type='button' hidden>إنهاء وضع الصلاة</button></div>";
 const hour=agpeyaData[hourId];if(!hour){host.innerHTML="<div class='study-empty'>هذه الصلاة غير متاحة.</div>";return}
 
 let sections=resolveHourSections(hourId,watch);
 if(!sections.length){
  host.innerHTML="<div class='study-empty'>لا توجد صفحات مسجلة لهذه الصلاة.</div>";
  document.getElementById("agpeyaHours")?.classList.remove("hidden");
  host.classList.add("hidden");
  return;
 }
 const pageHtmls=[];
 for(let i=0;i<sections.length;i++){
  const section=sections[i];
  let groupName="";
  if(hourId==="midnight"){
   const match=String(section.id||"").match(/^midnight-(1|2|3)-/);
   groupName=match?hour.groups?.["midnight-"+match[1]]?.name||"":"";
  }else if(watch)groupName=hour.groups?.["midnight-"+watch]?.name||"";
  pageHtmls.push(await sectionPageHtml(section,i,sections.length,hour.name,groupName));
 }
 const root=document.getElementById("agpeyaPageFlip");
 agpeyaPages=pageHtmls;
 root.innerHTML=pageHtmls.join("");
 applyAgpeyaReaderDisplay();
 const saved=agpeyaReadProgress(),resume=saved.hour===hourId&&(saved.watch||null)===(watch||null);
 agpeyaSetPage(resume?Math.min(saved.index||0,pageHtmls.length-1):0);
 agpeyaInitSwipe(root);
 const q=document.getElementById("agpeyaQuickJump");
 if(q){
  q.innerHTML=sections.map((s,i)=>"<option value='"+i+"'>"+esc(sectionLabel(s))+"</option>").join("");
  q.value="0";
  q.addEventListener("change",()=>agpeyaSetPage(q.value));
  q.addEventListener("input",()=>agpeyaSetPage(q.value));
 }
 document.getElementById("agpeyaPrev").onclick=()=>agpeyaSetPage(agpeyaPageIndex-1);
 document.getElementById("agpeyaNext").onclick=()=>agpeyaSetPage(agpeyaPageIndex+1);
 document.getElementById("agpeyaGospelBtn").onclick=()=>{const index=sections.findIndex(s=>s.kind==="gospel");if(index>=0)agpeyaSetPage(index);};
 host.querySelectorAll("[data-agpeya-mode]").forEach(button=>button.addEventListener("click",()=>{agpeyaReadingMode=button.dataset.agpeyaMode;host.querySelectorAll("[data-agpeya-mode]").forEach(b=>b.classList.toggle("is-active",b===button));agpeyaSetPage(agpeyaPageIndex)}));
 const shell=host.querySelector(".agpeya-reader-shell"),quietExit=document.getElementById("agpeyaQuietExit");
 document.getElementById("agpeyaQuietBtn")?.addEventListener("click",()=>{shell?.classList.add("agpeya-quiet");if(quietExit)quietExit.hidden=false});
 quietExit?.addEventListener("click",()=>{shell?.classList.remove("agpeya-quiet");quietExit.hidden=true});
 document.getElementById("agpeyaFullBtn").onclick=toggleAgpeyaFullscreen;
 const closeFs=document.createElement("button");closeFs.id="agpeyaCloseReaderFullscreen";closeFs.className="secondary agpeya-reader-fullscreen-close";closeFs.type="button";closeFs.textContent="×";closeFs.hidden=true;root.parentElement.appendChild(closeFs);closeFs.onclick=toggleAgpeyaFullscreen;
 document.getElementById("agpeyaCloseBtn").onclick=()=>{if(hourId==="midnight"&&watch){openAgpeyaHour("midnight");return}closeAgpeyaReader();};
}
function renderAgpeyaHome(){
 const grid=document.getElementById("agpeyaHours"),host=document.getElementById("agpeyaReaderHost");if(!grid)return;
 const suggestedName=HOURS.find(h=>h.id===agpeyaSuggestedHour())?.name||"باكر",suggestedLabel=document.getElementById("homeSuggestedPrayer");if(suggestedLabel)suggestedLabel.textContent=suggestedName;
 closeAgpeyaReader();
 grid.classList.remove("hidden");
 const suggested=agpeyaSuggestedHour(),progress=agpeyaReadProgress();
 grid.innerHTML=(progress.hour&&HOURS.some(h=>h.id===progress.hour)?"<button class='agpeya-resume-card' type='button' id='agpeyaResumeLast'><strong>استكمال آخر صلاة</strong><span>"+esc(HOURS.find(h=>h.id===progress.hour)?.name||"")+"</span></button>":"")+"<div class='agpeya-suggested-note'>الساعة المقترحة حسب توقيت جهازك</div>"+HOURS.map(h=>"<button class='agpeya-hour-card"+(h.id===suggested?" is-current-hour":"")+"' type='button' data-agpeya-hour='"+h.id+"'><h3>"+h.name+"</h3><div class='agpeya-hour-time'>"+h.time+"</div><div class='agpeya-hour-memory'>"+h.memory+"</div>"+(h.id===suggested?"<span class='agpeya-current-badge'>الساعة المناسبة الآن</span>":"")+"</button>").join("");
 grid.querySelectorAll("[data-agpeya-hour]").forEach(b=>b.onclick=async()=>openAgpeyaHour(b.dataset.agpeyaHour));
 document.getElementById("agpeyaResumeLast")?.addEventListener("click",()=>openAgpeyaHour(progress.hour,progress.watch||null));
 loadAgpeyaData().catch(()=>{});
}
window.renderAgpeyaHome=renderAgpeyaHome;
window.openAgpeyaHour=openAgpeyaHour;
let copticReadingDateRequest=0;
function setCopticReadingDateStatus(message){const el=document.getElementById("copticReadingsDateStatus");if(el)el.textContent=message}
async function renderCopticReadingsForDate(date){
 const input=document.getElementById("copticReadingsDateInput"),status=document.getElementById("copticReadingsStatus"),gregorian=document.getElementById("copticGregorianDate"),coptic=document.getElementById("copticDateText"),rows=document.getElementById("copticReadingRows"),textHost=document.getElementById("copticReadingTextSections");
 if(!(date instanceof Date)||Number.isNaN(date.getTime()))return;
 const target=new Date(date.getFullYear(),date.getMonth(),date.getDate(),12),dateKey=iso(target),token=++copticReadingDateRequest;
 if(input)input.value=dateKey;
 const selectedCoptic=copticDateFallback(target);
 const statusLine=document.getElementById("copticReadingsDateStatus");
 if(statusLine)statusLine.textContent="التاريخ المختار: "+new Intl.DateTimeFormat("ar-EG",{day:"numeric",month:"long",year:"numeric"}).format(target)+" · "+readerVerseNumberText(selectedCoptic.day)+" "+(selectedCoptic.month||"")+" "+readerVerseNumberText(selectedCoptic.year);
 try{localStorage.setItem(COPTIC_READING_LAST_DATE_KEY,dateKey)}catch(e){}copticCalendarCurrent={year:Number(selectedCoptic.year),month:rehlaSynaxCopticMonthNumber(selectedCoptic),selectedDate:dateKey};copticCalendarSave();
 const readingTitle=document.querySelector("#copticReadings .coptic-reading-heading");
 if(readingTitle)readingTitle.textContent=dateKey===iso(todayLiturgicalDate())?"قراءات اليوم":"قراءات التاريخ المختار";
 const dateText=new Intl.DateTimeFormat("ar-EG",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(target);
 if(gregorian)gregorian.textContent=dateText;
 const cacheKey="rehla.copticReadings."+dateKey,calendarKey="rehla.copticReadings.calendar."+dateKey;
 let readings=null,calendar=null;
 try{readings=JSON.parse(localStorage.getItem(cacheKey)||"null");calendar=JSON.parse(localStorage.getItem(calendarKey)||"null")}catch(e){}
 const paint=async()=>{
  if(token!==copticReadingDateRequest)return;
  const c=calendar?.coptic||copticDateFallback(target);
  if(coptic)coptic.textContent="الموافق "+readerVerseNumberText(c.day)+" "+(c.month||"")+" "+readerVerseNumberText(c.year)+" للشهداء";
  const season=document.getElementById("copticSeason");
  if(season){if(readings?.season){season.textContent="الموسم: "+formatCopticSeason(readings.season);season.classList.remove("hidden")}else season.classList.add("hidden")}
  if(rows)rows.innerHTML=readingRowsHtml(readings);
  if(window.renderLocalSynaxariumHome)window.renderLocalSynaxariumHome(dateKey,c);
  if(textHost){textHost.innerHTML="<div class='coptic-reading-loading'>جاري تجهيز نصوص القراءات...</div>";await renderCopticReadingText(readings,dateKey)}
 };
 if(readings){await paint();if(status)status.textContent="نعرض القراءات المحفوظة لهذا التاريخ."}
 else {if(rows)rows.innerHTML="<div class='coptic-reading-loading'>جاري تحميل مراجع هذا التاريخ...</div>";if(textHost)textHost.innerHTML="<div class='coptic-reading-loading'>جاري تحميل نصوص القراءات...</div>";if(status)status.textContent="جاري تحميل قراءات التاريخ المختار..."}
 setCopticReadingDateStatus("التاريخ الميلادي: "+dateText+" · جارٍ جلب القراءات المحلية.");
 try{
  const response=await fetch(COPTIC_READINGS_API+"/"+dateKey,{headers:{Accept:"application/json"}});
  if(!response.ok)throw new Error("readings_"+response.status);
  readings=await response.json();
  try{const cr=await fetch(COPTIC_CALENDAR_API+"/"+dateKey,{headers:{Accept:"application/json"}});if(cr.ok)calendar=await cr.json()}catch(e){}
  if(token!==copticReadingDateRequest)return;
  try{localStorage.setItem(cacheKey,JSON.stringify(readings));if(calendar)localStorage.setItem(calendarKey,JSON.stringify(calendar))}catch(e){}
  await paint();
  if(status)status.textContent="تم تحميل قراءات التاريخ المختار.";
  const c=calendar?.coptic||copticDateFallback(target);
  setCopticReadingDateStatus("التاريخ القبطي: "+readerVerseNumberText(c.day)+" "+(c.month||"")+" "+readerVerseNumberText(c.year)+" للشهداء · "+dateText);
 }catch(error){
  if(token!==copticReadingDateRequest)return;
  if(status)status.textContent=readings?"تعذر تحديث القراءات. نعرض النسخة المحفوظة.":"تعذر تحميل قراءات هذا التاريخ. تحقق من الاتصال ثم أعد المحاولة.";
  setCopticReadingDateStatus(readings?"نعرض النسخة المحفوظة من القراءات لهذا التاريخ.":"لم تتوفر قراءات لهذا التاريخ الآن. يمكنك إعادة المحاولة أو اختيار تاريخ آخر.");
  if(!readings){if(rows)rows.innerHTML="<p class='note' role='status'>تعذر تحميل مراجع هذا التاريخ.</p><button type='button' class='secondary' id='retryCopticReadingsDate'>إعادة المحاولة</button>";if(textHost)textHost.innerHTML="<p class='note' role='status'>تعذر تحميل نصوص القراءات.</p><button type='button' class='secondary' id='retryCopticReadingsDateText'>إعادة المحاولة</button>";const retry=()=>window.renderCopticReadingsForDate(new Date(dateKey+'T12:00:00'));document.getElementById("retryCopticReadingsDate")?.addEventListener("click",retry);document.getElementById("retryCopticReadingsDateText")?.addEventListener("click",retry)}
 }
}
window.renderCopticReadingsForDate=renderCopticReadingsForDate;

const COPTIC_CALENDAR_STATE_KEY="rehla.copticCalendar.state.v1";
const COPTIC_READING_LAST_DATE_KEY="rh_coptic_reading_last_date.v1";
const copticCalendarWeekdays=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
function copticCalendarYearMap(year){
 const start=new Date(Number(year)+283,8,1,12),map={};
 for(let i=0;i<400;i++){
  const date=new Date(start.getFullYear(),start.getMonth(),start.getDate()+i,12),c=copticDateFallback(date);
  const monthNumber=rehlaSynaxCopticMonthNumber(c);
  if(Number(c.year)===Number(year)&&monthNumber>=1&&monthNumber<=13)(map[monthNumber]||(map[monthNumber]={}))[Number(c.day)]=date;
 }
 return map;
}
function copticCalendarState(){
 try{const saved=JSON.parse(localStorage.getItem(COPTIC_CALENDAR_STATE_KEY)||"null");if(saved&&Number.isInteger(Number(saved.year))&&Number(saved.month)>=1&&Number(saved.month)<=13)return {year:Number(saved.year),month:Number(saved.month),selectedDate:/^\d{4}-\d{2}-\d{2}$/.test(saved.selectedDate||"")?saved.selectedDate:""};}catch(e){}
 const today=copticDateFallback(todayLiturgicalDate());return {year:Number(today.year),month:rehlaSynaxCopticMonthNumber(today),selectedDate:""};
}
let copticCalendarCurrent=copticCalendarState();
function copticCalendarSave(){try{localStorage.setItem(COPTIC_CALENDAR_STATE_KEY,JSON.stringify(copticCalendarCurrent))}catch(e){}}
function copticCalendarRender(){
 const host=document.getElementById("copticMonthlyCalendarPanel");if(!host)return;
 const map=copticCalendarYearMap(copticCalendarCurrent.year),days=map[copticCalendarCurrent.month]||{},entries=Object.entries(days).map(([day,date])=>({day:Number(day),date})).sort((a,b)=>a.day-b.day);
 const monthName=copticMonths[copticCalendarCurrent.month-1]||"النسيء",first=days[1];
 const title=document.getElementById("copticCalendarMonthTitle"),grid=document.getElementById("copticCalendarGrid"),yearLabel=document.getElementById("copticCalendarYear");
 if(title)title.textContent=monthName;if(yearLabel)yearLabel.textContent=readerVerseNumberText(copticCalendarCurrent.year)+" للشهداء";if(!grid)return;
 const offset=first?first.getDay():0,cellCount=Math.ceil((offset+entries.length)/7)*7;
 let synax=rehlaLocalSynaxarium;
 const cells=[];
 for(let i=0;i<cellCount;i++){
  const day=i-offset+1,item=days[day];
  if(!item){cells.push("<span class='coptic-calendar-empty' aria-hidden='true'></span>");continue}
  const dateKey=iso(item),c=copticDateFallback(item),synKey=rehlaSynaxCopticKey(c),events=Array.isArray(synax?.[synKey])?synax[synKey]:[];
  const selected=dateKey===copticCalendarCurrent.selectedDate?" is-selected":"",today=dateKey===iso(todayLiturgicalDate())?" is-today":"",event=events.length?" has-synax-event":"",eventNames=events.map(entry=>entry.name||"تذكار").join("، ");
  cells.push("<button type='button' class='coptic-calendar-day"+selected+today+event+"' data-coptic-calendar-date='"+dateKey+"' aria-label='"+esc(readerVerseNumberText(day)+" "+monthName+" "+copticCalendarCurrent.year+(events.length?"، "+eventNames:""))+"'"+(events.length?" title='"+esc(eventNames)+"'":"")+"><span>"+esc(readerVerseNumberText(day))+"</span><small>"+esc(new Intl.DateTimeFormat("ar-EG",{day:"numeric",month:"numeric"}).format(item))+"</small>"+(events.length?"<i aria-hidden='true'></i>":"")+"</button>");
 }
 grid.innerHTML=copticCalendarWeekdays.map(name=>"<span class='coptic-calendar-weekday'>"+name+"</span>").join("")+cells.join("");
 grid.querySelectorAll("[data-coptic-calendar-date]").forEach(button=>button.addEventListener("click",()=>{
  const dateKey=button.dataset.copticCalendarDate;copticCalendarCurrent.selectedDate=dateKey;copticCalendarSave();copticCalendarRender();renderCopticReadingsForDate(new Date(dateKey+"T12:00:00"));
 }));
 if(!synax){ensureRehlaLocalSynaxarium().then(data=>{if(host.isConnected){rehlaLocalSynaxarium=data;copticCalendarRender()}}).catch(()=>{});}
}
function copticCalendarShiftMonth(delta){let month=copticCalendarCurrent.month+delta,year=copticCalendarCurrent.year;if(month<1){month=13;year--}else if(month>13){month=1;year++}copticCalendarCurrent={...copticCalendarCurrent,year,month};copticCalendarSave();copticCalendarRender()}
function copticCalendarShiftYear(delta){copticCalendarCurrent={...copticCalendarCurrent,year:copticCalendarCurrent.year+delta};copticCalendarSave();copticCalendarRender()}
function setupCopticMonthlyCalendar(){
 const toggle=document.getElementById("copticCalendarToggle"),panel=document.getElementById("copticMonthlyCalendarPanel");if(!toggle||!panel)return;
 const savedDate=(()=>{try{return localStorage.getItem(COPTIC_READING_LAST_DATE_KEY)||""}catch(e){return ""}})();
 if(/^\d{4}-\d{2}-\d{2}$/.test(savedDate)&&!copticCalendarCurrent.selectedDate){const c=copticDateFallback(new Date(savedDate+"T12:00:00"));copticCalendarCurrent={year:Number(c.year),month:rehlaSynaxCopticMonthNumber(c),selectedDate:savedDate}}
 copticCalendarSave();
 toggle.addEventListener("click",()=>{const open=panel.hidden;panel.hidden=!open;toggle.setAttribute("aria-expanded",String(open));toggle.textContent=open?"إخفاء التقويم الشهري":"افتح التقويم القبطي الشهري";if(open)copticCalendarRender()});
 document.getElementById("copticCalendarPrevMonth")?.addEventListener("click",()=>copticCalendarShiftMonth(-1));
 document.getElementById("copticCalendarNextMonth")?.addEventListener("click",()=>copticCalendarShiftMonth(1));
 document.getElementById("copticCalendarPrevYear")?.addEventListener("click",()=>copticCalendarShiftYear(-1));
 document.getElementById("copticCalendarNextYear")?.addEventListener("click",()=>copticCalendarShiftYear(1));
 document.getElementById("copticCalendarToday")?.addEventListener("click",()=>{const today=todayLiturgicalDate(),c=copticDateFallback(today),key=iso(today);copticCalendarCurrent={year:Number(c.year),month:rehlaSynaxCopticMonthNumber(c),selectedDate:key};copticCalendarSave();copticCalendarRender();renderCopticReadingsForDate(today)});
}

function setupCopticReadingDateSearch(){
 const input=document.getElementById("copticReadingsDateInput"),month=document.getElementById("copticReadingsCopticMonth"),day=document.getElementById("copticReadingsCopticDay");
 if(!input)return;
 const modeButtons=[...document.querySelectorAll("[data-reading-date-mode]")];
 const setMode=mode=>{modeButtons.forEach(button=>{const active=button.dataset.readingDateMode===mode;button.classList.toggle("is-active",active);button.setAttribute("aria-pressed",String(active))});document.querySelectorAll("[data-reading-date-panel]").forEach(panel=>{panel.hidden=panel.dataset.readingDatePanel!==mode})};
 modeButtons.forEach(button=>button.addEventListener("click",()=>setMode(button.dataset.readingDateMode)));
 setMode("gregorian");
 const shift=n=>{const d=new Date((input.value||iso(todayLiturgicalDate()))+"T12:00:00");d.setDate(d.getDate()+n);renderCopticReadingsForDate(d)};
 const savedDate=(()=>{try{return localStorage.getItem(COPTIC_READING_LAST_DATE_KEY)||""}catch(e){return ""}})();
 input.value=/^\d{4}-\d{2}-\d{2}$/.test(savedDate)?savedDate:iso(todayLiturgicalDate());
 document.getElementById("copticReadingsPrevDay")?.addEventListener("click",()=>shift(-1));
 document.getElementById("copticReadingsNextDay")?.addEventListener("click",()=>shift(1));
 input.addEventListener("change",()=>{if(input.value)renderCopticReadingsForDate(new Date(input.value+"T12:00:00"))});
 document.getElementById("copticReadingsToday")?.addEventListener("click",()=>renderCopticReadingsForDate(todayLiturgicalDate()));
 document.getElementById("copticReadingsCopticGo")?.addEventListener("click",()=>{
  const monthNumber=month?.selectedIndex||0,dayNumber=Number(day?.value);
  if(monthNumber<1||monthNumber>13||!Number.isInteger(dayNumber)||dayNumber<1||dayNumber>(monthNumber===13?6:30)){
   day?.setCustomValidity("أدخل يومًا صحيحًا للشهر القبطي");day?.reportValidity();return;
  }
  day.setCustomValidity("");
  const date=synaxFindGregorianDate(dayNumber,monthNumber,todayLiturgicalDate());
  if(date)renderCopticReadingsForDate(date);
 });
 day?.addEventListener("input",()=>day.setCustomValidity(""));
}
let synaxCopticCalendarCursor=null;
function renderSynaxCopticCalendar(){
 const panel=document.getElementById("synaxCopticCalendarPanel"),grid=document.getElementById("synaxCopticCalendarGrid"),title=document.getElementById("synaxCopticCalendarTitle"),yearLabel=document.getElementById("synaxCopticCalendarYear");if(!panel||!grid)return;
 if(!synaxCopticCalendarCursor){const current=copticDateFallback(synaxDateState||todayLiturgicalDate());synaxCopticCalendarCursor={year:Number(current.year),month:rehlaSynaxCopticMonthNumber(current),selectedDate:iso(synaxDateState||todayLiturgicalDate())}}
 const monthName=copticMonths[synaxCopticCalendarCursor.month-1]||"النسيء",map=copticCalendarYearMap(synaxCopticCalendarCursor.year),days=map[synaxCopticCalendarCursor.month]||{},first=days[1],entries=Object.entries(days).map(([day,date])=>({day:Number(day),date})).sort((a,b)=>a.day-b.day);
 if(title)title.textContent=monthName;if(yearLabel)yearLabel.textContent=readerVerseNumberText(synaxCopticCalendarCursor.year)+" للشهداء";
 const offset=first?first.getDay():0,total=Math.ceil((offset+entries.length)/7)*7,cells=[];
 for(let i=0;i<total;i++){const day=i-offset+1,item=days[day];if(!item){cells.push("<span class='coptic-calendar-empty' aria-hidden='true'></span>");continue}
  const dateKey=iso(item),c=copticDateFallback(item),key=rehlaSynaxCopticKey(c),events=Array.isArray(rehlaLocalSynaxarium?.[key])?rehlaLocalSynaxarium[key]:[],selected=dateKey===synaxCopticCalendarCursor.selectedDate?" is-selected":"",today=dateKey===iso(todayLiturgicalDate())?" is-today":"",names=events.map(entry=>entry.name||"تذكار").join("، ");
  cells.push("<button type='button' class='coptic-calendar-day"+selected+today+(events.length?" has-synax-event":"")+"' data-synax-coptic-date='"+dateKey+"' aria-label='"+esc(readerVerseNumberText(day)+" "+monthName+" "+synaxCopticCalendarCursor.year+(names?"، "+names:""))+"'"+(names?" title='"+esc(names)+"'":"")+"><span>"+esc(readerVerseNumberText(day))+"</span><small>"+esc(new Intl.DateTimeFormat("ar-EG",{day:"numeric",month:"numeric"}).format(item))+"</small>"+(events.length?"<i aria-hidden='true'></i>":"")+"</button>");
 }
 grid.innerHTML=copticCalendarWeekdays.map(name=>"<span class='coptic-calendar-weekday'>"+name+"</span>").join("")+cells.join("");
 grid.querySelectorAll("[data-synax-coptic-date]").forEach(button=>button.addEventListener("click",()=>{const dateKey=button.dataset.synaxCopticDate,selected=new Date(dateKey+"T12:00:00"),c=copticDateFallback(selected),input=document.getElementById("synaxDateInput"),day=document.getElementById("synaxCopticDay"),month=document.getElementById("synaxCopticMonth");synaxCopticCalendarCursor.selectedDate=dateKey;if(input)input.value=dateKey;if(day)day.value=String(c.day);if(month)month.value=String(rehlaSynaxCopticMonthNumber(c));panel.hidden=true;document.getElementById("synaxCopticCalendarToggle")?.setAttribute("aria-expanded","false");renderStandaloneSynaxarium()}));
 if(!rehlaLocalSynaxarium)ensureRehlaLocalSynaxarium().then(data=>{if(panel.isConnected){rehlaLocalSynaxarium=data;renderSynaxCopticCalendar()}}).catch(()=>{});
}
function synaxCopticCalendarShiftMonth(delta){if(!synaxCopticCalendarCursor)renderSynaxCopticCalendar();let month=synaxCopticCalendarCursor.month+delta,year=synaxCopticCalendarCursor.year;if(month<1){month=13;year--}else if(month>13){month=1;year++}synaxCopticCalendarCursor={...synaxCopticCalendarCursor,year,month};renderSynaxCopticCalendar()}
function synaxCopticCalendarShiftYear(delta){if(!synaxCopticCalendarCursor)renderSynaxCopticCalendar();synaxCopticCalendarCursor={...synaxCopticCalendarCursor,year:synaxCopticCalendarCursor.year+delta};renderSynaxCopticCalendar()}
function setupSynaxCopticCalendar(){
 const toggle=document.getElementById("synaxCopticCalendarToggle"),panel=document.getElementById("synaxCopticCalendarPanel");if(!toggle||!panel)return;
 toggle.addEventListener("click",()=>{const open=panel.hidden;panel.hidden=!open;toggle.setAttribute("aria-expanded",String(open));toggle.textContent=open?"إخفاء التقويم الشهري":"افتح التقويم القبطي الشهري";if(open)renderSynaxCopticCalendar()});
 document.getElementById("synaxCopticCalendarPrevMonth")?.addEventListener("click",()=>synaxCopticCalendarShiftMonth(-1));
 document.getElementById("synaxCopticCalendarNextMonth")?.addEventListener("click",()=>synaxCopticCalendarShiftMonth(1));
 document.getElementById("synaxCopticCalendarPrevYear")?.addEventListener("click",()=>synaxCopticCalendarShiftYear(-1));
 document.getElementById("synaxCopticCalendarNextYear")?.addEventListener("click",()=>synaxCopticCalendarShiftYear(1));
 document.getElementById("synaxCopticCalendarToday")?.addEventListener("click",()=>{const today=todayLiturgicalDate(),c=copticDateFallback(today),dateKey=iso(today),input=document.getElementById("synaxDateInput");synaxCopticCalendarCursor={year:Number(c.year),month:rehlaSynaxCopticMonthNumber(c),selectedDate:dateKey};if(input)input.value=dateKey;renderStandaloneSynaxarium();renderSynaxCopticCalendar()});
}
document.addEventListener("DOMContentLoaded",()=>{
 setupCopticReadingDateSearch();
 setupCopticMonthlyCalendar();
 const synPrev=document.getElementById("synaxPrevDay"),synNext=document.getElementById("synaxNextDay"),synInput=document.getElementById("synaxDateInput");
 if(synInput){let savedDay="";try{savedDay=localStorage.getItem("rh_synax_last_day.v1")||""}catch(e){}synInput.value=/^\d{4}-\d{2}-\d{2}$/.test(savedDay)?savedDay:iso(todayLiturgicalDate())}
 synPrev?.addEventListener("click",()=>{const d=new Date((synInput.value||iso(todayLiturgicalDate()))+"T12:00:00");d.setDate(d.getDate()-1);synInput.value=iso(d);renderStandaloneSynaxarium()});
 synNext?.addEventListener("click",()=>{const d=new Date((synInput.value||iso(todayLiturgicalDate()))+"T12:00:00");d.setDate(d.getDate()+1);synInput.value=iso(d);renderStandaloneSynaxarium()});
 synInput?.addEventListener("change",renderStandaloneSynaxarium);
 document.getElementById("synaxToday")?.addEventListener("click",()=>{synInput.value=iso(todayLiturgicalDate());renderStandaloneSynaxarium()});
 setupSynaxCopticCalendar();
 document.querySelectorAll("[data-synax-date-mode]").forEach(button=>button.addEventListener("click",()=>{const mode=button.dataset.synaxDateMode;document.querySelectorAll("[data-synax-date-mode]").forEach(item=>{const active=item.dataset.synaxDateMode===mode;item.classList.toggle("is-active",active);item.setAttribute("aria-pressed",String(active))});document.querySelectorAll("#synaxDateGateway [data-synax-date-panel]").forEach(panel=>{panel.hidden=panel.dataset.synaxDatePanel!==mode});if(mode==="coptic"&&synaxCopticCalendarCursor===null){const c=copticDateFallback(synaxDateState||todayLiturgicalDate());const month=document.getElementById("synaxCopticMonth");if(month)month.value=String(rehlaSynaxCopticMonthNumber(c));const day=document.getElementById("synaxCopticDay");if(day)day.value=String(c.day)}}));
 const search=document.getElementById("synaxSearchInput");search?.addEventListener("input",()=>renderSynaxSearchResults(search.value));
 document.getElementById("synaxCopticGo")?.addEventListener("click",()=>{const month=Number(document.getElementById("synaxCopticMonth")?.value||0),field=document.getElementById("synaxCopticDay"),day=Number(field?.value);if(month<1||month>13||!Number.isInteger(day)||day<1||day>(month===13?6:30)){field?.setCustomValidity("أدخل يومًا صحيحًا للشهر القبطي");field?.reportValidity();return}field.setCustomValidity("");const d=synaxFindGregorianDate(day,month,synaxDateState||todayLiturgicalDate());if(!d){field.setCustomValidity("تعذر تحديد التاريخ القبطي. اختر يومًا آخر.");field.reportValidity();return}synInput.value=iso(d);renderStandaloneSynaxarium()});
 document.getElementById("synaxCopticDay")?.addEventListener("input",e=>e.target.setCustomValidity(""));
 renderStandaloneSynaxarium();renderSynaxFavorites();renderAgpeyaHome();
 document.getElementById("openHomeAgpeyaButton")?.addEventListener("click",()=>{const button=document.querySelector(".nav button[data-view=\"agpeya\"]");showView("agpeya",button);openAgpeyaHour(agpeyaSuggestedHour())});
});
})();
document.addEventListener("fullscreenchange",()=>{
 const screen=document.querySelector("#agpeyaReaderHost .agpeya-reader-shell"),exit=document.getElementById("agpeyaCloseReaderFullscreen");
 if(!screen)return;
 const active=document.fullscreenElement===screen;
 if(!active&&!screen.classList.contains("reader-fullscreen"))return;
 screen.classList.toggle("reader-fullscreen",active);
 document.getElementById("agpeyaPrev")?.toggleAttribute("hidden",active);
 document.getElementById("agpeyaNext")?.toggleAttribute("hidden",active);
 if(exit)exit.classList.toggle("hidden",!active);
 if(active){const root=document.getElementById("agpeyaPageFlip");if(root){root.scrollTop=0;root.scrollTo?.(0,0);}}
});
