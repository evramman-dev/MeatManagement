# خريطة المعمارية والكود في «رِحلة» (ARCHITECTURE)

> **آخر تحديث:** 2026-12-29  
> **النسخة التاريخية الكاملة السابقة محفوظة في:** `bible/docs/archive/BIBLE_APP_REFERENCE_2026-12-27.md`

## 1. موقع التطبيق في المستودع
يعيش تطبيق **«رِحلة»** حاليًا داخل مجلد `bible/` في مستودع `evramman-dev/MeatManagement` (بجانب نظام إدارة اللحوم في الجذر).

## 2. الملفات الأساسية للواجهة
| المسار | الدور | ملاحظة |
|---|---|---|
| `bible/index.html` | الصفحة الرئيسية والقارئ والأنماط الأساسية | ~567 KB (يُخطط لتفكيكه تدريجيًا) |
| `bible/rehla-study.js` | منطق مركز الدراسة والبحث والقاموس والأسفار | ~331 KB |
| `bible/rehla-liturgical.js` | القراءات والسنكسار والأجبية | ~75 KB |
| `bible/sw.js` | Service Worker للتشغيل بدون إنترنت | يفصل بين كاش الواجهة وكاش البيانات الضخمة |
| `bible/study/psalm23-experience.js` | *(جديد)* واجهة مزمور 23/22 التفاعلية | ES Module مستقل يُحمّل داخل صفحة المزمور |

## 3. بنية بيانات الدراسة (`bible/study/`)
- `bible/study/books.js` — كتالوج الأسفار الـ**73** وفق القانون القبطي الأرثوذكسي.
- `bible/study/content/` — **73** ملف مقدمة/دراسة سفر + `index.js`.
- `bible/study/content/chapters/` — **8** ملفات دراسة إصحاحات (`genesis-1.js` .. `genesis-8.js`).
- `bible/study/pilots/` — النموذجان التجريبيان (`index.js`، `psalm23-research.js`، `validate.mjs`).
- `bible/study/sources.js` — سجل المراجع المركزي (**122** مرجعًا).

## 4. النصوص والمعاجم المحلية (`bible/data/`)
- العربية: `ar-svd-1865.jsonl.gz`، `ar-keh-2012.jsonl.gz`، `ar-deutero-1877/`
- الأصلية: `he-wlc-2017.jsonl.gz`، `grc-koine-rp-2018.jsonl.gz`، `grc-lxx-brenton-1851.jsonl.gz`، `grc-lxx-swete-1907-ecclesiastes.jsonl.gz`
- القبطية البحيرية: `cop-bohairic-deir-anba-bishoi-nt.jsonl.gz`، `cop-bohairic-horner-nt.jsonl.gz`، `cop-bohairic-psalms-151.json`، `cop-bohairic-ot/`
- الإنجليزية: 9 ترجمات محلية (`asv, bsb, dby, dra, gnv, kjvd, msb, webbe, ylt`).
- المعاجم والروابط: `hebrew-strongs-1..10.json`، `greek-strongs-1..8.json`، `strongs-ar.json` (**572** يوناني + **47** عبري؛ إجمالي 619 مدخلًا مهيكلًا، و521 صيغة قديمة متبقية خارج التغطية المراجعة)، `cross-references.json`، `BOHAIRIC_LEXICON_SEED.json` (`RESEARCH_SEED_NOT_APP_DATA`).
- فهرس شواهد Strong: `strongs-verse-index-manifest.json` وثلاثة أجزاء `strongs-verse-index-rp2018-1..3.json`. يربط 1,085 رقم Strong بمواضعها في 27 سفرًا من RP2018 (7,957 سجل آية، 140,149 كلمة). يخزن المراجع فقط، ولا ينسخ نص الآيات. نطاقه الحالي العهد الجديد اليوناني.
- البحوث: `bible/data/research/` (ومنها `PSALM_23_FOUR_WITNESS_EXTRACT.json`، `user-misc-studies-curated-20261222.json`، وملفات البطاركة 1–118).

## 5. أدوات الفحص والاختبارات
- `node bible/study/pilots/validate.mjs` — بوابة التحقق من النماذج والروابط في CI.
- `node bible/tools/audit-books.mjs` — الجرد الآلي الكامل للـ73 سفرًا (يكتب `bible/docs/REHLA_BOOK_AUDIT_LIVE.md` و`bible/data/audits/book-study-audit.json`).
- `python3 bible/tools/qa_coptic_catalog.py` — تحقق من كتالوج الأسفار القبطية.
- `tests/bible-corpus.spec.cjs` — اختبارات Playwright الكاملة لتطبيق رِحلة.
- `node bible/tools/test_strongs_verse_index.cjs` — تحقق من فهرس Strong ومراجع RP2018 وأمثلة G5037 وG3551 وG1125.
- GitHub Actions: `.github/workflows/bible-corpus-browser.yml` و`validate-index-syntax.yml`.
## 6. خطوط النصوص الأصلية
- ملف الخط القبطي المحلي: bible/fonts/CS-Ava-Veni.woff2، مع إبقاء FreeSerif.ttf كبديل.
- الخطوط الافتراضية: SBL Hebrew للعبرية وSBL Greek لليونانية وCS Ava Veni للقبطية.
- محرك الخطوط العام في نهاية `bible/index.html` يطبق `lang` على المقاطع العبرية واليونانية والقبطية الحالية والمضافة ديناميكيًا. يستثني `.reader-page` و`.parallel-language-text` لأنهما يملكان اختيارًا صريحًا للخط.
- تعريفات SBL موجودة في bible/index.html، وتُضاف ملفاتها إلى قائمة تخزين الخطوط في bible/sw.js ضمن كاش البيانات.
- اختيار الخط مرتبط باللغة (fontByScript) ويُستخدم في القارئ والنص الموازي، كما تُطبّق الخطوط ذاتها على تجربة مزمور 23 وجداول حروف مركز اللغات.
- bible/study/psalm23-experience.js يحتفظ بنصوص الشواهد المستخرجة كما هي، ويضبط طبقة العرض فقط.
- الإصدار المستهدف بعد إصلاح التعميم: v186. إصدار Service Worker: v436، ويحمّل rehla-study.js?v=602 ويجهز ملفات SBL في كاش البيانات.

## 2026-12-27 — توحيد أرقام الآيات القبطية مع خط النص
- رصدت مراجعة v186 قاعدة قديمة تفرض system-ui على أرقام الآيات داخل النص القبطي، رغم استخدام CS Ava Veni للنص نفسه.
- أزيل هذا التعارض على مستوى العرض العام: أرقام الآيات داخل مكونات النص القبطي تستخدم CS Ava Veni مثل الحروف، مع الاحتفاظ بحجم الرقم وموضعه ولونه.
- أضيف اختبار متصفح يقيس الخط المحسوب لرقم الآية داخل كتلة قبطية، إلى جانب اختبارات الخطوط العامة واختيارات الخطوط البديلة.
- الإصدار المستهدف v187 وService Worker v437. لا يتغير أي نص أو ترقيم في corpus.

## 2026-12-27 — محرك تصنيف الحروف القبطية وإصدار v190
- محرك اللغات الأصلية في `bible/index.html` يقدّم النطاق القبطي `U+03E2–U+03EF` على الكشف اليوناني، إلى جانب النطاق القبطي الأساسي `U+2C80–U+2CFF`.
- تُوسم هذه المحارف `lang="cop"` وتستخدم CS Ava Veni · Unicode. تبقى المحارف اليونانية العادية `lang="grc"` وتستخدم SBL Greek.
- الإصدار المنشور v190، وService Worker cache `rehla-v440`. لا تغيير في نصوص Corpus أو ترقيم الآيات.


## 2026-12-28 — بنية قاموس Strong العربي v30
- القاموس `bible/data/strongs-ar.json` يضم الآن 579 مدخلًا مهيكلًا ومراجعًا، إضافة إلى 561 قيمة نصية قديمة لم تُراجع بعد.
- المداخل المهيكلة تحفظ اللغة ورقم Strong واللمّة الأصلية والنقل اللاتيني والمقابل المعجمي المصدر وحالة المراجعة وتاريخها، إلى جانب الصياغة العربية التحريرية.
- تُحمّل الواجهة `strongs-ar.json?v=30`، وارتفع Service Worker إلى `rehla-v450` لضمان تحديث الكاش.

- الدفعة الثانية اختيرت حسب تكرار Strong في ملفات RP2018 المحلية للأسفار الـ27، مع مطابقة المصدر قبل ترقية أي صيغة عربية قديمة.


## 2026-12-28 — تحديث قاموس Strong بعد الدفعة الرابعة
- قاموس Strong العربي: v32، وبيانات مصادر اللغات الأصلية: v25.
- التغطية: 619 مدخلًا مهيكلًا ومراجعًا (572 يونانيًا و47 عبريًا)، مع 521 صيغة عربية قديمة غير مهيكلة متبقية.
- ملفات التحميل: `bible/data/strongs-ar.json?v=32`، و`bible/rehla-study.js?v=609`، وService Worker `rehla-v452`.
- لا تغيير على نصوص الكتاب أو الترجمات أو ترقيم الآيات.


## 2026-12-29 — ربط قاموس Strong بشواهد RP2018
- أضيفت طبقة فهرسة عكسية من رقم Strong إلى السفر والإصحاح والآية، مشتقة من ملفات RP2018 المحلية الـ27.
- تتكون من manifest وثلاثة أجزاء؛ تغطي 1,085 رقم Strong فريدًا، و7,957 سجل آية، و140,149 كلمة مصدرية.
- شاشة القاموس تحمل الفهرس عند عرض مداخل Strong، وتؤجل رسم قوائم المراجع حتى فتح تفاصيل الشواهد. كل مرجع يفتح موضعه في القارئ.
- WLC والسبعينية لم يدخلا هذا الفهرس بعد. لا يُعرض نقصهما على أنه عدم وجود شاهد.
- التطبيق v200، `rehla-study.js?v=610`، Service Worker `rehla-v453`.
