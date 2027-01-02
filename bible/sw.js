// Rehla Service Worker v469: refreshes liturgical readings and local original-language study assets
const CACHE="rehla-v471";
const DATA_CACHE="rehla-data-v2";
const COPTIC_FONT_URL="https://cdn.jsdelivr.net/gh/CopticScriptorium/coptic-nlp@30e02f9e2d6a64386eaf788ec5d6ccb467daca4b/antinoou-webfont.woff";
const NEW_ATHENA_FONT_URL="https://cdn.jsdelivr.net/gh/SteelWagstaff/new-athena-unicode@cfaa30b98bc55298c3de4202f977e98d9c037fd0/newathu5_5.woff";
const SBL_GREEK_FONT_URL="https://www.sbl-site.org/wp-content/themes/basket/fonts/bib-fonts/SBL_grk.ttf";
const SBL_HEBREW_FONT_URL="https://www.sbl-site.org/wp-content/themes/basket/fonts/bib-fonts/SBL_Hbrw.ttf";
const ORIGINAL_LANGUAGE_FONT_URLS=[COPTIC_FONT_URL,NEW_ATHENA_FONT_URL,SBL_GREEK_FONT_URL,SBL_HEBREW_FONT_URL];
const CORE_ASSETS=[
  "./",
  "./index.html",
  "./rehla-study.js?v=623",
  "./rehla-liturgical.js?v=20270102-psalm-witnesses-v216",
  "./manifest.json",
  "./coptic-font-matrix.js?v=1",
  "./coptic-legacy-fonts.js?v=1",
  "./study/content/index.js",
  "./study/methodology.js",
  "./study/sources.js",
  "./study/content/chapters/genesis-1.js",
  "./study/content/chapters/genesis-2.js",
  "./study/content/chapters/genesis-3.js",
  "./study/content/chapters/genesis-4.js",
  "./study/content/chapters/genesis-5.js",
  "./study/content/chapters/genesis-6.js",
  "./study/content/chapters/genesis-7.js",
  "./study/content/chapters/genesis-8.js",
  "./study/content/chapters/matthew-1.js",
  "./study/content/chapters/matthew-2.js",
  "./study/content/chapters/matthew-3.js",
  "./study/content/chapters/matthew-4.js",
  "./study/content/chapters/matthew-5.js",
  "./study/pilots/index.js",
  "./study/pilots/psalm23-research.js",
  "./study/psalm23-experience.js?v=1"
];
const HEAVY_DATA_ASSETS=[
  "./data/liturgical-ar.json",
  "./data/liturgical/agpeya.ar.json?v=226",
  "./data/liturgical/synaxarium.ar.json",
  "./data/liturgical/synaxarium.sources.json",
  "./data/research/bohairic-stgeorge/PSA.json",
  "./data/research/bohairic-stgeorge/MANIFEST.json",
  "./data/research/PSALM_23_FOUR_WITNESS_EXTRACT.json",
  "./fonts/FreeSerif.ttf",
  "./fonts/CS-Ava-Veni.woff2",
  "./data/svd-section-headings.json",
  "./data/strongs-ar.json?v=35",
  "./data/hebrew-strongs-card-index.json?v=2",
  "./data/greek-strongs-card-index.json?v=4",
  "./data/strongs-verse-index-lxx.json.gz?v=1",
  "./data/strongs-verse-index-manifest.json?v=1",
  "./data/strongs-verse-index-rp2018-1.json",
  "./data/strongs-verse-index-rp2018-2.json",
  "./data/strongs-verse-index-rp2018-3.json",
  "./data/BOHAIRIC_LEXICON_SEED.json",
  "./data/LANGUAGE_STUDY_CARDS.json",
  "./data/original-language-sources.json",
  "./data/word-study/manifest.json",
  "./data/word-study/wlc/GEN.jsonl.gz",
  "./data/word-study/wlc/PSA.jsonl.gz",
  "./data/word-study/lxx/genesis.jsonl.gz",
  "./data/word-study/lxx/psalms-lxx.jsonl.gz",
  "./data/word-study/greek-lemma-index.json.gz",
  "./data/word-study/rp2018/MAT.csv",
  "./lib/page-flip.browser.js",
  "./data/hebrew-strongs-1.json",
  "./data/hebrew-strongs-2.json",
  "./data/hebrew-strongs-3.json",
  "./data/hebrew-strongs-4.json",
  "./data/hebrew-strongs-5.json",
  "./data/hebrew-strongs-6.json",
  "./data/hebrew-strongs-7.json",
  "./data/hebrew-strongs-8.json",
  "./data/hebrew-strongs-9.json",
  "./data/hebrew-strongs-10.json",
  "./data/greek-strongs-1.json",
  "./data/greek-strongs-2.json",
  "./data/greek-strongs-3.json",
  "./data/greek-strongs-4.json",
  "./data/greek-strongs-5.json",
  "./data/greek-strongs-6.json",
  "./data/greek-strongs-7.json",
  "./data/greek-strongs-8.json",
  "./data/grc-lxx-swete-1907-ecclesiastes.jsonl.gz",
  "./data/cross-references.json",
  "./data/research/coptic-patriarchs-user-seed-20261220.tsv",
  "./data/research/coptic-patriarch-date-variants-20261220.json",
  "./data/research/coptic-patriarch-profiles-seed-001-020-20261220.json",
  "./data/research/coptic-patriarch-profiles-seed-021-040-20261220.json",
  "./data/research/coptic-patriarch-profiles-seed-041-060-20261220.json",
  "./data/research/coptic-patriarch-profiles-seed-061-080-20261220.json",
  "./data/research/coptic-patriarch-profiles-seed-081-100-20261220.json",
  "./data/research/coptic-patriarch-profiles-seed-101-118-20261220.json",
  "./data/research/coptic-patriarch-synaxarium-crosswalk-20261222.json",
  "./data/research/messianic-patterns-and-prophecy-seeds-20261220.json",
  "./data/research/user-misc-studies-curated-20261222.json"
];
const isHeavyDataRequest=pathname=>/\/data\/|\/fonts\/|\/lib\//.test(pathname);
async function precacheWordStudyDatasets(dataCache){
  try{
    let manifestResponse=await fetch("./data/word-study/manifest.json",{cache:"no-cache"}).catch(()=>null);
    if(!manifestResponse||!manifestResponse.ok)manifestResponse=await dataCache.match("./data/word-study/manifest.json");
    if(!manifestResponse)return;
    await dataCache.put("./data/word-study/manifest.json",manifestResponse.clone());
    const manifest=await manifestResponse.clone().json();
    const assets=[...Object.values(manifest.wlc||{}),...Object.values(manifest.lxx||{}),...Object.values(manifest.rp2018||{})]
      .map(item=>item&&item.path).concat(manifest.greek_lemma_index&&manifest.greek_lemma_index.path)
      .filter(path=>typeof path==="string"&&path.startsWith("./data/word-study/"));
    const unique=[...new Set(assets)];
    const batchSize=4;
    for(let index=0;index<unique.length;index+=batchSize){
      const batch=unique.slice(index,index+batchSize);
      await Promise.allSettled(batch.map(async asset=>{
        if(!await dataCache.match(asset))await dataCache.add(asset);
      }));
    }
  }catch(error){
    console.warn("Original-language word-study precache incomplete",error);
  }
}
self.addEventListener("install",event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(CORE_ASSETS);
  // Pre-warm heavy data assets resiliently without blocking or failing SW install on slow mobile networks
  const dataCache=await caches.open(DATA_CACHE);
  await Promise.allSettled(HEAVY_DATA_ASSETS.map(async asset=>{
    try{
      const existing=await dataCache.match(asset);
      if(!existing)await dataCache.add(asset);
    }catch(e){}
  }));
  await precacheWordStudyDatasets(dataCache);
  await Promise.allSettled(ORIGINAL_LANGUAGE_FONT_URLS.map(async fontUrl=>{try{if(!await dataCache.match(fontUrl))await dataCache.add(fontUrl)}catch(e){}}));
  await self.skipWaiting();
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(key=>(/^rehla-v\d+$/.test(key)&&key!==CACHE)||(/^rehla-data-v\d+$/.test(key)&&key!==DATA_CACHE)).map(key=>caches.delete(key)));
  await self.clients.claim();
})()));
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET")return;
  const url=new URL(event.request.url);
  if(ORIGINAL_LANGUAGE_FONT_URLS.includes(url.href)){
    const fontUrl=url.href;
    event.respondWith(caches.match(fontUrl).then(cached=>cached||fetch(event.request).then(response=>{if(response.ok&&response.type!=="opaque")caches.open(DATA_CACHE).then(cache=>cache.put(fontUrl,response.clone()));return response})));
    return;
  }
  if(url.origin!==self.location.origin)return;
  const isPage=event.request.mode==="navigate"||url.pathname.endsWith("/bible/")||url.pathname.endsWith("/bible/index.html");
  if(isPage){
    event.respondWith(fetch(event.request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put("./index.html",copy))}return response}).catch(()=>caches.match("./index.html")));
    return;
  }
  if(isHeavyDataRequest(url.pathname)){
    event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request).then(response=>{if(response.ok){const copy=response.clone();caches.open(DATA_CACHE).then(cache=>cache.put(event.request,copy))}return response})));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy))}return response})));
});
