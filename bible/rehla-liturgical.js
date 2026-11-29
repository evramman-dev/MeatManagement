(function(){
"use strict";
const DATA_URL="./data/liturgical-ar.json";
let data=null;
let synDate=new Date();
let agpeyaState={hourId:null,pages:[],index:0,touchX:0,full:false};

const esc=v=>typeof window.escapeHtml==="function"?window.escapeHtml(String(v??"")):String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const iso=d=>window.localDateKey?window.localDateKey(d):d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const coptic=d=>window.copticDateFallback?window.copticDateFallback(d):{year:"",month:"",day:""};
const copticMonthNames=["توت","بابه","هاتور","كيهك","طوبة","أمشير","برمهات","برمودة","بشنس","بؤونة","أبيب","مسرى","النسيء"];
const hourMeta={
 prime:{name:"باكر",time:"6:00 صباحًا",remembrance:"قيامة الرب وقيامته من الأموات ونور الحياة"},
 terce:{name:"الساعة الثالثة",time:"9:00 صباحًا",remembrance:"حلول الروح القدس على التلاميذ ودعوة القلب للتجديد"},
 sext:{name:"الساعة السادسة",time:"12:00 ظهرًا",remembrance:"صلب الرب وآلامه الخلاصية"},
 none:{name:"الساعة التاسعة",time:"3:00 عصرًا",remembrance:"موت الرب على الصليب وقبول توبة اللص"},
 vespers:{name:"الغروب",time:"وقت الغروب",remembrance:"إنزال جسد الرب من على الصليب"},
 compline:{name:"النوم",time:"قبل النوم",remembrance:"دفن الرب وتذكر النهاية والدينونة"},
 midnight:{name:"نصف الليل",time:"منتصف الليل",remembrance:"المجيء الثاني للرب والسهر والاستعداد"},
 veil:{name:"الستار",time:"صلاة خاصة",remembrance:"فحص النفس والتوبة والسهر"}
};
function ensureData(){
 if(data)return Promise.resolve(data);
 return fetch(DATA_URL,{cache:"force-cache"}).then(r=>{if(!r.ok)throw new Error("liturgical-data-"+r.status);return r.json()}).then(v=>{data=v;return v});
}
function copticLabel(c){return (c.day||"")+" - "+(c.month||"")+" - "+(c.year||"")}
function synaxEntryHtml(e,i){
 return "<article class='liturgical-reading synax-entry'><div class='liturgical-reading-head'><h3>"+esc(e.name||("تذكار "+(i+1)))+"</h3></div><div class='reading-body-text'>"+esc(e.text||"").replace(/\n/g,"<br><br>")+"</div></article>";
}
function synaxPreamble(c){
 const day=Number(c.day)||1,month=c.month||"",last=month==="النسيء"||day>=16;
 return "بسم الآب والابن والروح القدس الإله الواحد آمين.\n\nاليوم "+day+" من شهر "+month+" المبارك، "+(last?"أحسن الله انقضاءه":"أحسن الله استقباله")+", وأعاده علينا وعليكم، ونحن في هدوء واطمئنان، مغفوري الخطايا والآثام، من قِبَل مراحم الرب، يا آبائي وإخوتي. آمين.";
}
function synaxForDate(date){
 const c=coptic(date),key=(c.day||"")+" "+(c.month||"");
 return {c,key,entries:(data?.synaxarium?.[key]||[])};
}
function renderSynaxPage(){
 const host=document.getElementById("synaxariumContent");if(!host||!data)return;
 const cinfo=synaxForDate(synDate),entries=cinfo.entries;
 const dateText=new Intl.DateTimeFormat("ar-EG",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(synDate);
 host.innerHTML="<div class='card coptic-reading-page'><div class='reading-top'><div class='reading-date-icon'>✦</div><div><div class='eyebrow'>الكنيسة القبطية الأرثوذكسية</div><h2 style='font-size:27px;margin:2px 0'>السنكسار القبطي</h2><div class='reading-date-main'>"+esc(dateText)+"</div><div class='reading-date-sub' style='text-align:center'>"+esc(copticLabel(cinfo.c))+"</div></div></div><div class='reading-preamble synax-preamble'>"+esc(synaxPreamble(cinfo.c)).replace(/\n/g,"<br>")+"</div><div class='reading-source'><strong>تذكارات اليوم</strong><span>"+(entries.length?entries.map(e=>esc(e.name)).join(" · "):"لا توجد تذكارات مسجلة لهذا اليوم.")+"</span></div><div class='liturgical-reading-list'>"+(entries.length?entries.map(synaxEntryHtml).join(""):"<div class='study-empty'>لا توجد تذكارات مسجلة لهذا التاريخ المحلي.</div>")+"</div></div>";
 const input=document.getElementById("synaxDate");if(input)input.value=iso(synDate);
}
function openSynaxarium(){
 const btn=document.querySelector('.nav button[data-view="synaxarium"]');window.showView("synaxarium",btn);synDate=new Date();synDate.setHours(12,0,0,0);ensureData().then(renderSynaxPage).catch(()=>{const h=document.getElementById("synaxariumContent");if(h)h.innerHTML="<div class='card'><p class='note'>تعذر فتح السنكسار المحلي.</p></div>"});
}
function moveSynax(days){synDate.setDate(synDate.getDate()+days);renderSynaxPage()}
function renderSynaxInline(dateKey){
 if(!data)return "";
 const d=new Date(dateKey+"T12:00:00"),info=synaxForDate(d);
 if(!info.entries.length)return "<section class='liturgical-reading synaxarium-in-liturgy'><div class='liturgical-reading-head'><h3>السنكسار القبطي</h3></div><div class='reading-date-sub' style='text-align:center'>"+esc(copticLabel(info.c))+"</div><div class='reading-preamble synax-preamble'>"+esc(synaxPreamble(info.c)).replace(/\n/g,"<br>")+"</div><p class='note'>لا توجد تذكارات مسجلة لهذا اليوم المحلي.</p></section>";
 return "<section class='liturgical-reading synaxarium-in-liturgy'><div class='liturgical-reading-head'><h3>السنكسار القبطي</h3></div><div class='reading-date-sub' style='text-align:center'>"+esc(copticLabel(info.c))+"</div><div class='reading-preamble synax-preamble'>"+esc(synaxPreamble(info.c)).replace(/\n/g,"<br>")+"</div>"+info.entries.map(synaxEntryHtml).join("")+"</section>";
}
function renderHomeSynaxariumSummary(dateKey,c){
 const namesHost=document.getElementById("homeSynaxariumNames"),dateHost=document.getElementById("homeCopticDate");
 if(dateHost)dateHost.textContent="الموافق "+c.day+"، "+c.month+"، "+c.year+" للشهداء";
 const entries=data?.synaxarium?.[(c.day||"")+" "+(c.month||"")]||[];
 if(namesHost)namesHost.innerHTML="<div class='reading-heading'>التذكارات</div><div class='home-synax-names'>"+(entries.length?entries.map(e=>"<span>"+esc(e.name)+"</span>").join(""):"<span>لا توجد تذكارات مسجلة</span>")+"</div>";
}
function sectionText(section){
 const c=section?.content;
 if(!Array.isArray(c))return c?String(c):"";
 return c.map(x=>typeof x==="string"?x:(x?.text||"")).filter(Boolean);
}
function buildHourSections(id){
 const hour=data.hours[id],common=data.common?.sections||{},propers=new Map((hour?.sections||[]).map(s=>[s.id,s]));
 const resolve=id=>propers.get(id)||common[id]||null;
 const order=data.order?.[id]||[];
 const out=[];
 for(const entry of order){
  if(typeof entry==="string"){const s=resolve(entry);if(s)out.push({...s,groupName:""});}
  else if(entry&&entry.group){
   const group=hour.groups?.[entry.group];
   if(group)out.push({kind:"watch-heading",id:"watch-"+entry.group,title:group.name,theme:group.theme,groupName:group.name,content:group.prayer?[group.prayer]:[]});
   for(const sid of entry.order||[]){const s=resolve(sid);if(s)out.push({...s,groupName:group?.name||""});}
  }
 }
 return out;
}
function normalizeBookCode(book){
 return ({Matthew:"MAT",Mark:"MRK",Luke:"LUK",John:"JHN"})[book]||null;
}
async function gospelHtml(section){
 const code=normalizeBookCode(section.book);if(!code)return "<p class='note'>مرجع الإنجيل غير متاح محليًا.</p>";
 try{
  const part={bookCode:code,book:({MAT:"متى",MRK:"مرقس",LUK:"لوقا",JHN:"يوحنا"})[code],chapter:Number(section.chapter),startVerse:Number(section.startVerse),endVerse:Number(section.endVerse)};
  const blocks=await window.loadReadingPartVerses("AR-SVD-1865",part);
  return blocks.map(b=>"<div class='reader-page-flow'>"+b.verses.map(v=>"<span class='reader-verse-unit'><span class='reader-verse-number'>"+esc(window.readerVerseNumberText?window.readerVerseNumberText(v.verse):v.verse)+"</span><span class='reader-verse-text'>"+esc(v.text)+"</span></span> ").join("")+"</div>").join("");
 }catch(e){return "<p class='note'>تعذر تحميل نص الإنجيل المحلي.</p>"}
}
function sectionPageTitle(s){
 if(s.kind==="psalm")return s.title||("المزمور "+(s.psalmNumber||""));
 if(s.kind==="gospel")return "الإنجيل";
 if(s.kind==="litany")return "القطع";
 if(s.kind==="watch-heading")return s.title||"خدمة";
 return s.title||"صلاة";
}
async function renderAgpeyaPageHtml(s){
 const title=sectionPageTitle(s);
 let body="";
 if(s.kind==="psalm"){
  if(s.psalmNumber)body+="<div class='reading-date-sub' style='text-align:center'>المزمور "+esc(s.psalmNumber)+"</div>";
  body+=(s.verses||[]).length?"<div class='agpeya-psalm-text'>"+s.verses.map(v=>"<p><span class='reader-verse-number'>"+esc(v.num)+"</span><span class='reader-verse-text'>"+esc(v.text)+"</span></p>").join("")+"</div>":"<p class='note'>مرجع المزمور محفوظ محليًا دون نص الآيات في هذا الموضع.</p>";
 }else if(s.kind==="gospel"){
  body="<div class='reading-date-sub' style='text-align:center'>"+esc((s.book||"")+" "+s.chapter+":"+s.startVerse+"-"+s.endVerse)+"</div>"+await gospelHtml(s);
 }else if(s.kind==="watch-heading"){
  body="<p class='note' style='text-align:center'>"+esc(s.theme||"")+"</p>"+sectionText(s).map(x=>"<p>"+esc(x)+"</p>").join("");
 }else{
  body=sectionText(s).map(x=>"<p class='reader-paragraph'>"+esc(x)+"</p>").join("");
 }
 return "<article class='reader-book-page agpeya-book-page reader-font-"+esc(typeof readerSelection!=="undefined"&&readerSelection.font?readerSelection.font:"naskh")+" paper-"+esc(typeof readerDisplay!=="undefined"&&readerDisplay.paper?readerDisplay.paper:"cream")+"' data-agpeya-kind='"+esc(s.kind||"")+"'><div class='reader-running-head'><span>"+esc(hourMeta[agpeyaState.hourId]?.name||"الأجبية")+"</span><span>"+esc(title)+"</span></div><h2 class='reader-book-title'>"+esc(title)+"</h2>"+(s.groupName?"<div class='agpeya-group-label'>"+esc(s.groupName)+"</div>":"")+body+"</article>";
}
async function openAgpeyaHour(id){
 await ensureData();
 agpeyaState.hourId=id;agpeyaState.index=0;
 const hour=id==="veil"?data.veil:data.hours[id];if(!hour)return;
 const sections=id==="veil"?(hour.sections||[]):buildHourSections(id);
 const pages=[];
 for(const s of sections){
  if(s.kind==="gospel"||s.kind==="psalm"||s.kind==="litany"||s.kind==="hour-intro"||s.kind==="opening"||s.kind==="thanksgiving"||s.kind==="conclusion"||s.kind==="come-let-us-worship"||s.kind==="lords-prayer"||s.kind==="watch-heading"||s.kind==="hymn"||s.kind==="prayer"||s.kind==="closing"||s.kind==="creed"||s.kind==="gloria"||s.kind==="holy-holy-holy"||s.kind==="litany"||s.kind==="rubric"||s.kind==="gospel-conclusion"||s.kind==="thanksgiving-after"||s.kind==="conclusion"){
    pages.push(await renderAgpeyaPageHtml(s));
  }
 }
 agpeyaState.pages=pages;
 const host=document.getElementById("agpeyaBookPages");
 if(!host)return;
 host.innerHTML=pages.join("");
 host.querySelectorAll(".agpeya-book-page").forEach((p,i)=>{p.classList.toggle("is-current",i===0);p.classList.toggle("is-hidden",i!==0);p.style.display=i===0?"block":"none"});
 const quick=document.getElementById("agpeyaQuickSelect");
 if(quick)quick.innerHTML=pages.map((p,i)=>{const tmp=document.createElement("div");tmp.innerHTML=p;const el=tmp.firstElementChild,title=el?.querySelector(".reader-book-title")?.textContent||"قسم";const kind=el?.dataset.agpeyaKind||"";return ["psalm","gospel","litany"].includes(kind)?"<option value='"+i+"'>"+esc(title)+"</option>":""}).join("");
 const heading=document.getElementById("agpeyaCurrentHourTitle");if(heading)heading.textContent=hour.name||hourMeta[id].name;
 const meta=document.getElementById("agpeyaHourRemembrance");if(meta)meta.textContent=hourMeta[id]?.remembrance||"";
 const time=document.getElementById("agpeyaHourTime");if(time)time.textContent=hourMeta[id]?.time||hour.traditionalTime||"";
 updateAgpeyaPage();
}
function updateAgpeyaPage(){
 const host=document.getElementById("agpeyaBookPages");if(!host)return;
 host.querySelectorAll(".agpeya-book-page").forEach((p,i)=>{p.style.display=i===agpeyaState.index?"block":"none";p.classList.toggle("is-current",i===agpeyaState.index);p.classList.toggle("is-hidden",i!==agpeyaState.index)});
 const sel=document.getElementById("agpeyaQuickSelect");if(sel)sel.value=String(agpeyaState.index);
 const counter=document.getElementById("agpeyaPageCounter");if(counter)counter.textContent=(agpeyaState.index+1)+" / "+agpeyaState.pages.length;
}
function goAgpeya(delta){const n=agpeyaState.index+delta;if(n<0||n>=agpeyaState.pages.length)return;agpeyaState.index=n;updateAgpeyaPage()}
function setAgpeyaFullscreen(active){
 const screen=document.getElementById("agpeyaReaderScreen");if(!screen)return;
 screen.classList.toggle("reader-fullscreen",active);
 const exit=document.getElementById("agpeyaExitFullscreen");if(exit)exit.classList.toggle("hidden",!active);
}
async function toggleAgpeyaFullscreen(){const screen=document.getElementById("agpeyaReaderScreen");if(!screen)return;if(!document.fullscreenElement){setAgpeyaFullscreen(true);try{await screen.requestFullscreen()}catch(e){}}else{try{await document.exitFullscreen()}catch(e){}setAgpeyaFullscreen(false)}}
function renderAgpeyaHome(){
 const host=document.getElementById("agpeyaHoursList");if(!host||!data)return;
 const ids=["prime","terce","sext","none","vespers","compline","midnight","veil"];
 host.innerHTML=ids.map(id=>{const h=hourMeta[id];return "<button type='button' class='agpeya-hour-card' data-agpeya-hour='"+id+"'><div><strong>"+esc(h.name)+"</strong><small>"+esc(h.time)+"</small></div><p>"+esc(h.remembrance)+"</p><span>افتح الساعة</span></button>"}).join("");
 host.querySelectorAll("[data-agpeya-hour]").forEach(b=>b.onclick=()=>openAgpeyaHourView(b.dataset.agpeyaHour));
}
function openAgpeyaHourView(id){
 const list=document.getElementById("agpeyaHoursList"),reader=document.getElementById("agpeyaReaderScreen");if(list)list.classList.add("hidden");if(reader)reader.classList.remove("hidden");
 const btn=document.querySelector('.nav button[data-view="agpeya"]');window.showView("agpeya",btn);
 ensureData().then(()=>{renderAgpeyaHome();openAgpeyaHour(id)}).catch(()=>{const h=document.getElementById("agpeyaHoursList");if(h)h.innerHTML="<p class='note'>تعذر تحميل مكتبة الأجبية المحلية.</p>"});
}
function openAgpeya(){window.showView("agpeya",document.querySelector('.nav button[data-view="agpeya"]'));const list=document.getElementById("agpeyaHoursList"),reader=document.getElementById("agpeyaReaderScreen");if(list)list.classList.remove("hidden");if(reader)reader.classList.add("hidden");ensureData().then(renderAgpeyaHome)}
function bind(){
 document.getElementById("synPrev")?.addEventListener("click",()=>moveSynax(-1));
 document.getElementById("synNext")?.addEventListener("click",()=>moveSynax(1));
 document.getElementById("synDate")?.addEventListener("change",e=>{synDate=new Date(e.target.value+"T12:00:00");renderSynaxPage()});
 document.getElementById("agpeyaPrev")?.addEventListener("click",()=>goAgpeya(-1));
 document.getElementById("agpeyaNext")?.addEventListener("click",()=>goAgpeya(1));
 document.getElementById("agpeyaQuickSelect")?.addEventListener("change",e=>{agpeyaState.index=Number(e.target.value)||0;updateAgpeyaPage()});
 document.getElementById("agpeyaViewButton")?.addEventListener("click",toggleAgpeyaFullscreen);
 document.getElementById("agpeyaBackToHours")?.addEventListener("click",()=>openAgpeya());
 document.getElementById("agpeyaExitFullscreen")?.addEventListener("click",()=>{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});setAgpeyaFullscreen(false)});
 const page=document.getElementById("agpeyaBookPages");
 if(page){page.addEventListener("touchstart",e=>{agpeyaState.touchX=e.touches[0]?.clientX||0},{passive:true});page.addEventListener("touchend",e=>{const x=e.changedTouches[0]?.clientX||0,d=x-agpeyaState.touchX;if(Math.abs(d)>45)goAgpeya(d<0?1:-1)},{passive:true})}
 window.addEventListener("fullscreenchange",()=>{if(!document.fullscreenElement)setAgpeyaFullscreen(false)});
}
window.openRehlaSynaxarium=openSynaxarium;
window.openRehlaAgpeya=openAgpeya;
window.openRehlaAgpeyaHour=openAgpeyaHourView;
window.renderLocalSynaxariumInline=renderSynaxInline;
window.renderLocalSynaxariumHome=renderHomeSynaxariumSummary;
window.refreshRehlaLiturgical=()=>ensureData().then(()=>{renderAgpeyaHome();renderSynaxPage();if(window.loadCopticReadings)window.loadCopticReadings()});
bind();
ensureData().then(()=>{renderAgpeyaHome();renderSynaxPage();if(window.loadCopticReadings)window.loadCopticReadings()}).catch(()=>{});
})();