# الحالة الحالية لمشروع «رِحلة» (CURRENT_STATE)

> **آخر تحديث:** 2026-12-29  
> **الغرض:** هذا الملف هو «نقطة البداية السريعة» لأي محادثة جديدة (مع Antigravity أو ChatGPT). يُحدَّث مكانه ليصف **الوضع الفعلي اليوم فقط** دون تكديس سجلات قديمة.  
> **السجلات التاريخية الكاملة محفوظة في:** `bible/docs/archive/`

## 1. أين وصلنا على `main`؟
- **آخر إصدار مستهدف على main بعد توحيد بطاقات Strong ومساحات الدراسة:** `v204`. ملف الدراسة `rehla-study.js?v=614`، Service Worker `rehla-v457`، وقاموس Strong العربي `v32`.
- **سلامة النصوص (Corpus):**
  - فان دايك (`ar-svd-1865`): **31,104 / 31,104** متطابق.
  - كتاب الحياة (`ar-keh-2012`): **31,103 / 31,103** متطابق.
  - النصوص الأصلية المحلية: العبري (`WLC 2017`)، اليوناني (`RP 2018`، `LXX Brenton 1851`، `LXX Swete 1907` الجامعة)، القبطي البحيري (عهد جديد وقديم ومزامير).
  - 9 ترجمات إنجليزية محلية + شبكة شواهد (`cross-references.json`) + قواميس Strong محلية (عبري 10 أجزاء + يوناني 8 أجزاء) + قاموس عربي محلي. التغطية العربية المهيكلة والمراجعة: **619** مدخلًا (572 يونانيًا و47 عبريًا). تبقى **521** صيغة قديمة غير مهيكلة خارج عدّ التغطية المعتمدة حتى مراجعتها أمام المصدر.
- **دراسة الكلمات:** محلية بالكامل (تمت إزالة الرجوع الشبكي إلى Free Use Bible API).
- **شواهد Strong:** أضيف فهرس محلي يربط 1,085 رقم Strong بمواضعها في RP2018 عبر أسفار العهد الجديد الـ27. يغطي 7,957 سجل آية و140,149 كلمة من بيانات المصدر، ويحفظ المراجع فقط دون نسخ نص الآيات. أضيفت شواهد WLC العبرية من Strong الصريح، كما أضيف crosswalk LXX مستقل يقبل اللمّة الفريدة فقط ويستبعد الملتبس.
- **الربط بين الدراسات التاريخية واللغوية:** دراستا «مصر بعد الفتح العربي» و«سقوط القسطنطينية 1453» مربوطتان بتاريخ الكنيسة والخط الزمني والأطلس؛ ودراسة الاختصارات القبطية مربوطة بدرس مركز اللغات البحيري.
- **دفتر الدراسات المحررة (`user-misc-studies-curated-20261222.json`):** وصل إلى **28 سجلًا محررًا** بعد PR #1157 (مع فهرس الفقرات الدقيقة في `bible/docs/REHLA_SOURCE_PARAGRAPH_INDEX_20261227.md`).
  - **تصحيح مهم:** التقدير الأولي السابق («64 وحدة» / «38 وحدة متبقية» من ملف `تأملات متفرقة.docx`) **تم سحبه رسميًا** ولا يُعتمد.

## 2. نتائج الجرد الآلي الحي للـ73 سفرًا (`REHLA_BOOK_AUDIT_LIVE.md`)
- جميع الأسفار القانونية الـ**73** لها ملفات في `bible/study/content/` بحالة `synthesis-draft` (متوسط ~108 كلمات للسفر).
- ملفات دراسة الإصحاحات المستقلة الحالية: **11 ملفًا** (`genesis-1.js` إلى `genesis-8.js`، و`matthew-1.js` إلى `matthew-3.js`).
- إحالات المصادر في مقدمات الأسفار: **91 إحالة** (منها **4 فقط** بموضع `locator` دقيق: `BAR` و`MAT`، و**0** معرفات غير مسجلة في `sources.js`).
- **فجوات رصدها الجرد الآلي:**
  - **17 سفرًا** لها مصفوفة `sourceRecords: []` فارغة (`TOB, JDT, EST, 1MA, 2MA, DAN, HOS, JOL, AMO, OBA, 1CO, GAL, PHP, 1TH, 2TH, TIT, REV`).
  - **5 أسفار** لها `keyPlaces: []` فارغة (`2PE, 1JN, 2JN, 3JN, JUD`).
  - 72 سفرًا من أصل 73 ناقصة حقول التوسعة الستة (`date, setting, keyEvents, relationToBible, chapterSummaries, review`)؛ متى هو السفر الوحيد المكتمل لهذه الحقول.

## 3. الملاحظات التقنية والمعمارية الجارية
- **إدارة PRs:** توجد طلبات قديمة مفتوحة تحتاج فرزًا دوريًا؛ لا تُدمج طلبات قديمة قبل مراجعة تعارضها مع `main` الحالي وفحوصها.
- **المعجم البحيري (`BOHAIRIC_LEXICON_SEED.json`):** حالته `RESEARCH_SEED_NOT_APP_DATA`؛ لا يُعامل كمعجم معتمد.
- **تحسينات الأداء والتجربة:** اكتمل فصل كاش الواجهة والبيانات، وأصبح عداد Strong ديناميكيًا، وأُضيفت تجربة مزمور 23 (22) التفاعلية. يستمر تطوير النماذج الذهبية ومراجعة مصادر النص.

## 4. الأولويات التالية مباشرة
1. مراجعة عينات من شواهد WLC وLXX ذات المطابقة الفريدة، والتحقق من مراجعها المصدرية في القارئ. تظل اللمم الملتبسة مستبعدة.
2. استكمال مراجعة الفروق السبعة عشر في أحدث أرشيف فان دايك عبر صور الطبعة المطبوعة، دون تعديل النص قبل التحقق.
3. مراجعة مقدمات المزامير الـ116 بوصفها مسارًا مستقلًا عن متن الآيات.
4. إكمال النماذج الذهبية (**متى 1–5** + **مزمور 23/22** + **تكوين 1–8**) قبل التعميم على بقية الأسفار.
5. سد فجوات `sourceRecords` و`keyPlaces`، وإكمال الحقول الستة الناقصة في 72 سفرًا وفق مصادر محددة.
6. استكمال تدقيق وحدات ملف `تأملات متفرقة.docx` نصيًا دون تقديرات مسبقة.

## 5. كيف تستكمل في أي محادثة جديدة؟
أرسل فقط هذه الجملة:
> «اقرأ `bible/docs/CURRENT_STATE.md` و`bible/docs/MASTER_PLAN.md` و`bible/docs/ARCHITECTURE.md` من مستودع `evramman-dev/MeatManagement` وكمّل من آخر نقطة.»
## 6. تحديث الخطوط الافتراضية وتجربة مزمور 23 — 2026-12-27
- تم دمج PR #1160 على commit `d169fabd54386956383d43c5745f771a1a6e4717`، واكتمل بناء GitHub Pages والنشر بنجاح. إصدار الواجهة الحالي v186 وService Worker v436.
- الافتراضات حسب لغة النص: العبري SBL Hebrew، اليوناني SBL Greek، القبطي البحيري CS Ava Veni · Unicode.
- العبري واليوناني كانا مضبوطين بالفعل كافتراضيين في قارئ الكتاب؛ جرى توحيد استخدامهما في شاشات الدراسة أيضًا.
- القبطي انتقل من Noto Sans Coptic إلى CS Ava Veni كافتراضي. بقيت Noto Sans Coptic وAntinoou وFreeSerif والخطوط القديمة ضمن البدائل.
- أُضيف ترحيل محلي لمرة واحدة لتحديث الاختيار القبطي السابق إذا كان ما زال على Noto الافتراضي، مع الحفاظ على اختيارات الخطوط الأخرى.
- أُضيف CS Ava Veni إلى عرض النص الموازي، وإلى جداول الحروف في مركز اللغات بحسب اللغة.
- تجربة مزمور 23 تستخدم SBL Hebrew وSBL Greek وCS Ava Veni. صُحح ربط مختبر الكلمة في الآية الأولى حتى لا يحيل إلى חֶסֶד الموجود في الآية السادسة.
- أُضيفت ملفات SBL إلى مسار التخزين المؤقت للخطوط في Service Worker، مع إبقاء بيانات النصوص الأصلية دون تعديل.

## 7. توحيد الخطوط على مستوى التطبيق — 2026-12-27
- عولج قصور PR #1160: كانت قواعد الخطوط محصورة في `#studyPanel`، وكانت صفحة القراءات تفرض Noto Sans Coptic.
- أصبحت الخطوط الافتراضية عامة: SBL Hebrew لكل نص عبري، SBL Greek لكل نص يوناني، وCS Ava Veni · Unicode لكل نص قبطي.
- أضيف محرك يكتشف مقاطع الحروف العبرية واليونانية والقبطية داخل النصوص الحالية والمضافة ديناميكيًا، ويضع وسم اللغة عليها دون تغيير النص.
- تُستثنى شاشة القارئ والنص الموازي من الاكتشاف العام حتى تظل اختيارات الخطوط البديلة للمستخدم فعالة.
- أُصلح خط صفحة القراءات القبطية، مع اختبار استمرار بديل Noto عند اختياره يدويًا في القارئ.
- الإصدار المستهدف v186 وService Worker v436؛ لا يُعلن النشر قبل نجاح فحوص المتصفح وPages.

## 2026-12-27 — توحيد أرقام الآيات القبطية مع خط النص
- رصدت مراجعة v186 قاعدة قديمة تفرض system-ui على أرقام الآيات داخل النص القبطي، رغم استخدام CS Ava Veni للنص نفسه.
- أزيل هذا التعارض على مستوى العرض العام: أرقام الآيات داخل مكونات النص القبطي تستخدم CS Ava Veni مثل الحروف، مع الاحتفاظ بحجم الرقم وموضعه ولونه.
- أضيف اختبار متصفح يقيس الخط المحسوب لرقم الآية داخل كتلة قبطية، إلى جانب اختبارات الخطوط العامة واختيارات الخطوط البديلة.
- الإصدار المستهدف v187 وService Worker v437. لا يتغير أي نص أو ترقيم في corpus.

## 8. الحالة المؤكدة بعد PR #1166 — 2026-12-27
- الإصدار المنشور: v190، وService Worker cache: `rehla-v440`. دمج PR #1166 بالـ commit `3616016acd4b02629efdf10d4f20a9c291609eec`.
- محرك اللغة يصنف الحروف القبطية في U+03E2–U+03EF كقبطية قبل كشف اليونانية، ويطبق CS Ava Veni في الشاشات العامة. اليونانية الفعلية تظل SBL Greek.
- نجحت فحوص `browser-tests` و`bible-browser` و`inline-js-syntax` و`publish-verified-books` و`pages build and deployment` بعد الدمج.
- تدقيق فان دايك: الشواهد الرقمية توافق الأرشيف الأحدث في 16 من 17 موضعًا، و2 صموئيل 2:31 يحتاج حسم التشكيل. لا تغيير على Corpus أو اعتماد للأرشيف الأحدث. التقرير: `REHLA_VANDYCK_17_LATEST_ARCHIVE_REVIEW_20261227.md`.

## Van Dyck 1872 scan audit
- Preliminary OCR locators were identified for 1 Kings 7:15, 2 Samuel 2:31 and 8:10, and Ruth 3:15.
- The scanned 1872 London item lacks a title page, copyright page, and contents pages according to its archive record. Internet Archive reports 1,714 pages while the Wikimedia PDF file index reports 1,712.
- OCR is locator-only and cannot verify Arabic letterforms, diacritics, or conjunctions. No scanned-page reading has been accepted and no local Bible corpus data was changed.
- Detailed report: `REHLA_VANDYCK_17_LATEST_ARCHIVE_REVIEW_20261227.md`.


## تحديث تدقيق نسخة فان دايك 1872 — 2026-12-27
- توضيح فهرسة الصفحات: Commons يصف PDF بأنه 1,712 صفحة، وسجل Internet Archive يذكر 1,714 صفحة للعنصر، بينما Open Library يسجل التجليد «1276, 426 p.» لمجلدين. هذه مقاييس مختلفة، ولم يثبت بعد ربط صفحات PDF بالأوراق المطبوعة.
- علامات OCR المرشحة: راعوث 3:15 قرب الرقم 302؛ 2 صموئيل 8:10 قرب انتقال تظهر بعده علامة 460؛ 2 صموئيل 2:31 قرب انتقال لاحق تظهر بعده علامة 452. كلها إرشادات وصول لا أرقام نهائية.
- لا توجد معاينة بصرية موثقة حتى الآن، ولم يتغير corpus أو نص فان دايك المحلي أو ترقيم الآيات.


## Van Dyck 1872 scan — visual opening-page check
- Visually inspected PDF page 1 (the volume cover) and page 2 (a British and Foreign Bible Society presentation/ownership leaf to the University of Toronto Library, referring to the February 1890 fire).
- The PDF sequence begins with binding and provenance material, so PDF page indices must not be treated as printed page numbers.
- No internal variant page has yet been visually inspected; no Van Dyck corpus text, verse numbering, or local data changed.

## تحديث تدقيق مسح فان دايك 1872 — 2026-12-27
- تصحيح توثيقي: توجد معاينة بصرية موثقة للصفحتين الافتتاحيتين، وليست المعاينة غائبة؛ الصفحة الأولى غلاف، والثانية ورقة إهداء/تملك. العبارة الأقدم التي تقول «لا توجد معاينة بصرية» تخص مرحلة سابقة فقط.
- اختُبر Open Library، لكن رابط القراءة يحوّل إلى واجهة استعارة Internet Archive غير المتاحة في بيئة الفحص. كما نجح الانتقال المتتابع في Commons للصفحات القريبة، بينما فشل الوصول المباشر إلى صفحة داخلية بعيدة.
- لا تزال صفحات الفروق السبعة عشر غير مفحوصة بصريًا. لا تغيير على النص المحلي أو corpus أو ترقيم الآيات.
- سجل التفاصيل في REHLA_VANDYCK_17_LATEST_ARCHIVE_REVIEW_20261227.md.


## تحديث فهرسة طبعة فان دايك 1872 — 2026-12-27
- عُثر على سجل Source Library للنسخة نفسها، يعرض 1,714 مسحًا وفهرس الأسفار مع بدايات الصفحات المطبوعة. حُدد نطاق السفر الذي يقع فيه كل مرجع من الفروق السبعة عشر.
- هذا تقدم في تحديد المكان، وليس تحققًا بصريًا للقراءات. روابط الصفحات المفردة وواجهة quote API لم تُفتح بعد في بيئة التصفح.
- علامة OCR «302» قرب راعوث 3:15 غير متوافقة مع نطاق راعوث المطبوع 393–398، فلا تعتمد كرقم صفحة. علامة 460 في 2 صموئيل تقع داخل نطاق السفر فقط وتظل غير مؤكدة.
- لا تغيير على نص فان دايك المحلي أو corpus أو ترقيم الآيات. التقرير التفصيلي في REHLA_VANDYCK_17_LATEST_ARCHIVE_REVIEW_20261227.md.


## 2026-12-27 — Van Dyck 1872: first internal page visually verified
- Internet Archive BookReader successfully opened the original scan at leaf 396. The enlarged printed line at Ruth 3:15 reads “فحملته ودخلت المدينة”; the final ت is visibly present.
- The printed folio number visible at the bottom of the scan is 392. Reader URL: https://archive.org/details/bibleinarabic00lond/page/n396/mode/1up
- This contradicts the earlier OCR candidate “دخل المدينة”; OCR is rejected for this reading. No local Van Dyck text, corpus, or verse numbering was changed.
- A pagination discrepancy remains: the scan visibly prints 392, while `bibleinarabic00lond_page_numbers.json` maps this leaf to 373 and Source Library's Ruth index range begins at 393. Keep these as separate locators until the mapping is independently reconciled.
- The other sixteen candidate variants remain unverified from print images.


## 2026-12-27 — Van Dyck 1872: 1 Kings 7:15 visually verified
- The enlarged original scan at Internet Archive leaf 509 reads: “وطول العمود الواحد ثمانية عشر ذراعا”. The printed form is “ثمانية عشر”, not “ثماني عشر”.
- Reader URL: https://archive.org/details/bibleinarabic00lond/page/n509/mode/1up
- The reading is visually resolved. A printed folio is not clearly legible in the scan; `page_numbers.json` maps this leaf to 505, while automated readings disagreed (506/507). Record 505 only as an index locator, not a visually confirmed printed page number.
- The scan supports retaining “ثمانية عشر” in the local text and does not support the newer archive candidate “ثماني عشر”. No corpus or local text change.


## 2026-12-27 — Van Dyck 1872: 1 Samuel 17:25 visually checked
- The original enlarged scan at Internet Archive leaf 426 (printed page 26) reads “الصاعد” with the definite article and “ويعطيه بنته” with no initial alif on “بنته”.
- Reader URL: https://archive.org/details/bibleinarabic00lond/page/n426/mode/1up
- Record this as a print witness for comparison with the 1865 text and the local digital text. No local text or corpus change is made at this stage.


## 2026-12-27 — Van Dyck 1872: 2 Samuel 2:31 scan review
- Original scan inspected at Internet Archive leaf 454: https://archive.org/details/bibleinarabic00lond/page/n454/mode/1up
- The passage reads “فمات ثلاث مئة وستون رجلاً”. The word is graphically “مئة” with hamza on yāʾ and no alif after mīm; the lexical spelling agrees with the digital text.
- Kasra beneath mīm is visible. The mark on tāʾ marbūṭa is not reliably resolved. Printed verse marker placement (31/32) and folio (450/451) also remain uncertain; the archive page map assigns leaf 454 to 450.
- Classification: partial visual witness. No proven lexical or vocalization difference; no local text or corpus change.


## 2026-12-27 — Van Dyck 1872: 2 Samuel 8:10 preliminary review
- Internet Archive BookReader reached leaf 463 (printed page 460 in the displayed spread): https://archive.org/details/bibleinarabic00lond/page/n463/mode/2up
- The phrase under review appears as “… لأن هدد عزر كانت له حروب مع توعي”. Two visual readings suggested “كانت” without a preceding wāw, but an intermediate zoom reading suggested a wāw.
- A reliable standalone high-resolution scan could not be retrieved; the image-server URL returned unrelated leaves. Treat the reading as unresolved, not as proof of omission. No OCR-only decision and no local text/corpus change.


## 2026-12-27 — Van Dyck 1872: 2 Chronicles 8:8 visually confirmed
- Original scan at Internet Archive leaf 650, headed 2 Chronicles, chapter 8: https://archive.org/details/bibleinarabic00lond/page/n650/mode/1up
- The printed reading is “من بينهم الذين بقوا بعدهم في الأرض الذين لم يفنهم بنو إسرائيل فجعل سليمان عليهم سخرة إلى هذا اليوم”. The disputed word is “بينهم”, not “بنيهم”.
- This confirms the reading in the 1872 witness only. No local text or corpus change is made pending comparison with other witnesses.


## 2026-12-27 — Van Dyck 1872: 2 Samuel 8:10 visually resolved
- A renewed enlarged inspection of the original scan at Internet Archive leaf 463 clearly shows a wāw before “كانت”: the printed reading is “وكانت له حروب مع توعي”.
- The visible printed page number is 460; 463 is the BookReader leaf locator. Reader URL: https://archive.org/details/bibleinarabic00lond/page/n463/mode/1up
- This supersedes the earlier preliminary unresolved assessment, which reflected conflicting intermediate zoom readings.
- This establishes the 1872 print witness only. No local text or corpus change is made pending comparison with the other textual witnesses.
- Current audit count: five visually resolved locations, one partial location, and eleven not yet inspected.


## 2026-12-27 — Van Dyck 1872: Isaiah 11:5 location attempt, not resolved
- Internet Archive's in-book search repeatedly failed, and the full OCR text download timed out. OCR was not used to decide the spelling.
- Manual calibration places the beginning of Isaiah near leaf 950, but Isaiah 11:5 itself was not located or opened. Leaf 960 is only an unverified estimate, not a confirmed locator.
- The disputed word “منطقه/منطقة” has not been inspected in the original scan. Status remains unresolved; no local text or corpus change.

## 2026-12-27 — تحسين مسار مصادر مراجعة فان دايك 1872
- تم اعتماد مصدر ببليوغرافي محدد للطبعة: Open Library / OCLC 219472511، London, Gilbert and Rivington, 1872، مرتبط بمعرّف Internet Archive `bibleinarabic00lond`.
- تم تحديد نسخة المسح الكاملة على Wikimedia Commons (1,712 صفحة)، وبياناتها تنسب الرقمنة إلى Robarts / University of Toronto.
- Source Library يوفر فهرس الأسفار والصفحات المطبوعة، ويعلن عن بحث نصي يربط نتائج المطابقة بصفحات وصور المسح. سيُستخدم لتحديد الموضع بدل المعايرة اليدوية الطويلة.
- معيار الإثبات لم يتغير: الصورة الأصلية وحدها تحسم القراءة الطباعية؛ OCR والفهارس أدوات وصول.
- إشعياء 11:5 لا يزال غير محسوم حتى الوصول إلى صورة موضع الكلمة. لا تغيير على النص المحلي أو corpus أو ترقيم الآيات.



## 2026-12-28 — تأسيس النموذج الدراسي الذهبي لإنجيل متى
- أُضيفت إلى سجل متى حقول التاريخ والسياق المكاني والأحداث المحورية والعلاقة بين العهدين وملخصات الإصحاحات ومراجعة النطاق.
- التاريخ معروض كتقدير بحثي نحو 80–90م مع إبقاء نطاقات أوسع ومقترحات أسبق ظاهرة. أنطاكية مرشح لمكان التأليف وليست حقيقة محسومة.
- أُنشئت ملخصات أولية للإصحاحات 1–5 فقط، مع إعلان صريح أن بقية الإصحاحات لم تُلخص بعد.
- رُبطت بيانات المقدمة بمراجع Harrington وMyles المسجلة في دليل المصادر. لا تغيير في نص الكتاب أو الترقيم أو بيانات القارئ.
- هذه مرحلة تأسيسية بحالة مسودة، وليست اعتمادًا تفسيريًا نهائيًا. المرحلة التالية دراسة متى 1–5 آيةً آيةً وفق طبقات المقارنة واللغة والسياق والتفسير والآباء والتطبيق.


## 9. دراسة متى 1 آيةً آيةً — 2026-12-28
- ملف الدراسة: `bible/study/content/chapters/matthew-1.js`.
- التغطية: 25/25 آية، مع تقسيم أدبي من عنوان النسب حتى استجابة يوسف وولادة يسوع.
- رُبط الإصحاح بمسار `REHLA_VERSE_CHAPTER_STUDIES`، وأضيف مصدرا Yale Divinity School وUSCCB إلى سجل المراجع.
- كل الآيات بحالة draft. لا توجد بعد مراجعة صرفية يونانية كاملة أو مراجعة آبائية شاملة أو تحقيق مخطوطي مستقل.
- نقاط مفتوحة: عدّ الأجيال في 1:17، اختلاف بعض أسماء الملوك في الشواهد، سياق إشعياء 7:14 وعلاقة النص العبري بالسبعينية، ودلالة «حتى» في 1:25.
- لم يتغير نص فان دايك أو كتاب الحياة أو أي نص أصلي أو ترقيم آيات. الإصدار المنشور يبقى v190 / SW440 حتى نجاح الاختبارات والنشر.

الأولوية التالية: مراجعة متى 1:1-25 على مستوى اليونانية والشواهد والآباء، ثم توسيع النموذج إلى متى 2.


## 2026-12-28 — حالة دراسة متى 2
أضيفت تغطية أولية للآيات 1-23 في ملف مستقل وربطت بالفهرس. مصادر المراجعة: USCCB، دراسة أكاديمية من Oxford، وتفسير تادرس يعقوب ملطي والقمص أنطونيوس فكري. الحالة draft. لم يتغير corpus أو النصوص القانونية. الخطوة التالية فحص اختبارات PR، ثم مراجعة متى 1-2 قبل التوسع إلى متى 3.


## 2026-12-28 — إظهار دراسات الآيات داخل مكتبة الأسفار
أضيفت مساحة ظاهرة في مكتبة رِحلة تعرض تلقائيًا الإصحاحات التي لها سجلات دراسة آية بآية في فهرس المحتوى. عند اختيار إصحاح، تحفظ المكتبة موقع الدراسة، وتفتح السفر في مركز الدراسة المتكاملة على تبويب «دراسة النص والآيات» ثم تنتقل إلى موضع الدراسة. العرض ديناميكي لكل سفر، ولا يثبت متى أو عدد إصحاحاته داخل الواجهة. إذا لم توجد دراسة للسفر، تظهر حالة واضحة بدل مساحة فارغة. جرى تحديث نسخة ملف الدراسة إلى v603 وService Worker إلى v441، وإضافة ملفي متى 1 و2 إلى قائمة الأصول الأساسية للكاش. لم يتغير أي نص كتابي أو corpus أو ترقيم آيات.


## 2026-12-28 — مواءمة فحوص الكاش مع الإصدار الجديد
أظهر أول تشغيل للاختبارات أن الفشل الوحيد في اختبار PWA كان بسبب بقاء توقعات الاختبار على SW v440 وملف الدراسة v602، بعد رفع التطبيق إلى SW v441 وملف الدراسة v603. جرى تحديث رقم تسجيل Service Worker في الصفحة الرئيسية إلى v441، ومزامنة توقعات الاختبار مع الإصدارات الجديدة والتحقق من وجود وحدتي دراسة متى 1 و2 ضمن الأصول المخزنة. اجتازت فحوص JavaScript، ونجح 86 اختبار متصفح قبل هذا التعديل مع فشل اختبار توافق رقم النسخة فقط. أُعيد تشغيل الفحوص بعد التصحيح.


## 2026-12-28 — دراسة متى 3 آيةً آيةً
أُضيفت مسودة دراسة مستقلة لمتى 3:1-17، وربطت بفهرس دراسات الإصحاحات. تغطي ظهور يوحنا، ودعوة التوبة، وثمرها، وإعلان الآتي، وحوار المعمودية، وإعلان الابن ونزول الروح. أُرفقت مراجع USCCB وYale Bible Study وWorking Preacher وتفسيري القمص تادرس يعقوب ملطي والقمص أنطونيوس فكري، مع مواضع استخدام واضحة. جرى تمييز المسائل التفسيرية المفتوحة، خصوصًا معنى «نكمل كل بر» و«الروح والنار» وصدى إشعياء 42 ومزمور 2. جميع السجلات draft وتحتاج مراجعة لغوية يونانية وآبائية مستقلة. لا تغيير على النص الكتابي أو corpus أو ترقيم الآيات. أضيف الملف إلى أصول Service Worker، ورُفع إصدار الدراسة إلى v604 وService Worker إلى v442.


## استكمال فحص PR #1187 — 2026-12-28
كشف اختبار Corpus عن توقع قديم لإصدار Service Worker v441 بعد رفعه إلى v442. لم يكن الخلل في محتوى الدراسة؛ نجحت 86 حالة واكتمل فحص JavaScript والفحص الأساسي للمتصفح. تم تحديث اختبار PWA ليتوقع v442 ويتحقق أيضًا من وجود ملف دراسة متى 3 ضمن الأصول المخزنة مسبقًا. يعاد تشغيل الاختبارات قبل الدمج. لا تغيير على نصوص الكتاب أو corpus.


### Matthew 3 release verification correction (2026-12-28)
The first browser/corpus run exposed a stale service-worker registration in `bible/index.html`: the app still registered `sw.js?v=441` while `bible/sw.js` and the release assertions were already at v442. Updated the registration to `sw.js?v=442`. This is a cache-version alignment fix only; it does not change Bible text, verse numbering, or study content.

## 2026-12-28 — الحالة الحالية لمنهج الدراسة الموحد

المحتوى الذي كان موزعًا بين دراسات الآيات والوحدات الأدبية وتقرير المزمور أصبح مرتبطًا بعقد موحد للمراحل العشر. معرفات المراحل وترتيبها ثابتة في المنهج وملف السجل والواجهة.

التغطية الحالية:
- التكوين 1–8: 206 آيات.
- متى 1–3: 65 آية.
- وحدات متى الأدبية في الإصحاحات 1–5: 22 وحدة.
- مزمور 23/22: 14 قسمًا بحثيًا.
- سجل المصادر المركزي: 130 مصدرًا.

تم إصلاح دمج متى 2:19–20 في سجل واحد، وأصبح فحص البيانات يطلب سجلًا واحدًا لكل آية، دون فجوات أو تكرار. كما تم ربط مصادر دراسات التكوين 6–8 ومتى 3 بالسجل المركزي.

الواجهة تعرض المراحل نفسها للآيات والوحدات البحثية. ومدخل «الدراسات المتاحة» داخل مكتبة الأسفار يجمع دراسات الآيات والدراسات البحثية في مكان واحد. الإصدارات: الواجهة v191، ملف الدراسة v605، Service Worker v443.

حالة المراجعة: المسودات تظل مسودات. توحيد طريقة العرض لا يرفع حالة الاعتماد ولا يثبت صحة كل تفسير. لم يتغير النص الكتابي أو corpus أو الترقيم.

## 2026-12-28 — إتاحة دفعة دراسة الكلمات الأصلية دون اتصال

تأكدنا من اتصال مركز الدراسة المتكاملة بملفات WLC وLXX وRP2018 المحلية. أضيفت ملفات التكوين والمزامير من الشاهدين العبري واليوناني، وفهرس المداخل اليونانية، وملف متى RP2018 إلى قائمة الأصول التي يهيئها Service Worker مسبقًا. كان ذلك وصف المرحلة التجريبية الأولى. التحديث اللاحق عمّم التخزين المسبق على جميع ملفات WLC وLXX المحلية.

أضيف تحويل ترقيم السبعينية للمزامير 11–113 و117–146، بحيث يطابق مزمور 23 العبري مزمور 22 اليوناني. لم نغيّر المواضع المركبة أو المنقسمة 9–10 و114–116 و147 دون مطابقة على مستوى الآية. أضيف اختبار متصفح يتحقق من عينات التكوين ومزمور 23/22 ومتى 1:1 ومصادرها.

الإصدار المستهدف Service Worker v445. لا تغيير على corpus الكتاب أو نصوص الترجمات أو ترقيمها.


## 2026-12-28 — تغطية بيانات الكلمات الأصلية

أصبحت جميع مجموعات WLC الـ39 وجميع مجموعات LXX الـ59 الموجودة في manifest متاحة لمسار دراسة الكلمات. يبلغ المخزون 23,213 موضعًا عبريًا و30,603 مواضع يونانية و928,947 كلمة مسجلة. تشمل مجموعات LXX شواهد ونسخًا موازية لبعض الأسفار، وليست 59 سفرًا قانونيًا مستقلًا.

يهيئ Service Worker ملفات المصدر وفهرس اللمم اليونانية للتخزين دون اتصال على دفعات من أربعة ملفات. أضيف دانيال إلى مسار LXX، واختُبرت عينات من الأسفار القانونية الثانية. كان التخزين المسبق يشمل ملف متى فقط؛ أما ملفات بقية أسفار العهد الجديد فكانت موجودة محليًا لكنها لم تكن مسجلة في manifest أو ضمن الكاش.

الإصدار: الواجهة v193، Service Worker v446. لا تغيير على النصوص أو الترجمات أو الترقيم.


## 2026-12-28 — تغطية RP2018 الصرفية لكامل العهد الجديد

أصبحت ملفات RP2018 المحلية الـ27 مسجلة في manifest ومهيأة للتخزين دون اتصال. كانت الملفات موجودة مسبقًا، لكن الكاش المسبق كان يشمل متى فقط. أصبح loader يختار ملف السفر من manifest، وأصبح Service Worker يجلب manifest الأحدث عند التثبيت لتجنب الاعتماد على نسخة قديمة داخل كاش البيانات.

التغطية: 27 سفرًا، 7,957 سجل آية، 140,149 كلمة، وحجم ملفات 3,421,544 بايت. الملفات تتضمن Strong's ورموز التحليل الصرفي من مصدر Robinson–Pierpont المحلي. أضيف اختبار تحقق من الملفات الـ27 وعينات من متى ومرقس وأعمال الرسل ورومية والعبرانيين والرؤيا.

الإصدار المستهدف: الواجهة v194، Service Worker v447. لم يتغير نص الكتاب أو الترجمات أو ترقيم الآيات.

## آخر تحديث — 2026-12-28
- الإصدار الحالي بعد الدمج المستهدف: Rehla v195، rehla-study.js?v=607، Service Worker rehla-v448.
- قاموس Strong العربي: v28.
- المعجم العربي المهيكل والمراجع: 539 مدخلًا (492 يونانيًا، 47 عبريًا).
- دفعة اليوم: 41 مدخلًا يونانيًا شائعًا جرى ربطه باللمّة والنقل اللاتيني والمقابل المصدر، و7 مداخل عبرية جديدة.
- تصحيح عدم تطابق G0018 (ἀγαθός = good) وG0068 (ἀγρός = field).
- بقيت 601 صيغة عربية قديمة غير مهيكلة، خارج عدد التغطية المعتمدة، حتى مراجعتها أمام المصدر.
- شاشة القاموس تبحث بالمعنى العربي ورقم Strong واللمّة والنقل اللاتيني والمقابل المصدر، وتعرض إسناد المدخل.
- مفتاح الكاش الجديد strongs-ar.json?v=28، مع اختبار CI لمطابقة 48 مدخلًا بالمصادر المحلية.
- لا تغيير في نصوص الكتاب أو الترجمات أو ترقيم الآيات.


## 2026-12-28 — مراجعة الدفعة الأولى من صيغ Strong القديمة
- حُولت 20 صيغة يونانية من السلاسل العربية المختصرة إلى مداخل منظمة بعد مطابقة Strong واللمّة والنقل اللاتيني والمقابل المعجمي في المصدر المحلي.
- أصبح القاموس العربي 559 مدخلًا مهيكلًا ومراجعًا (512 يونانيًا و47 عبريًا)، والمتبقي 581 صيغة قديمة غير مهيكلة.
- الإصدار: الواجهة v196، قاموس Strong v29، Service Worker v449. ملف التقرير: `REHLA_STRONGS_LEGACY_REVIEW_20261228.md`.
- لم يتغير نص الكتاب أو الترجمات أو ترقيم الآيات.


## 2026-12-28 — تدقيق Strong حسب التكرار، الدفعة 02
- تمت مراجعة 20 صيغة يونانية قديمة بعد ترتيبها حسب تكرار أرقام Strong في corpus RP2018 المحلي للأسفار الـ27.
- تمت مطابقة رقم Strong واللمّة اليونانية والنقل اللاتيني والمقابل المعجمي المحلي. لم يُنشأ نطق عربي أو ترجمة آلية للتعريفات.
- التغطية بعد الدفعة: 579 مدخلًا مهيكلًا ومراجعًا (532 يونانيًا و47 عبريًا)، والمتبقي 561 صيغة قديمة غير مهيكلة.
- الإصدار المستهدف: v197، قاموس Strong v30، Service Worker rehla-v450. لا تغيير في نصوص الكتاب أو الترجمات أو ترقيم الآيات.
- سجل الدفعة: `REHLA_STRONGS_LEGACY_REVIEW_20261228_BATCH_02.md`.


## آخر تحديث — 2026-12-28: قاموس رِحلة وتجربة البحث

- الإصدار المنشور المستهدف: الواجهة v198، `rehla-study.js?v=608`، وService Worker `rehla-v451`.
- قاموس Strong العربي: v31، وبيانات اللغات الأصلية: v24.
- التغطية: 599 مدخلًا مهيكلًا ومراجعًا (552 يونانيًا و47 عبريًا)، و541 صيغة قديمة متبقية خارج التغطية المعتمدة.
- أصلحنا عدم تطابق مفتاح الكاش في شاشة القاموس، التي كانت تطلب v28 بدلًا من v30. أصبحت شاشة القاموس تطلب v31 وتعرض أرقام Strong واللمّات والنقل اللاتيني والمقابل المصدر.
- جُددت تجربة القاموس بإضافة اختصارات البحث، وفلاتر أنواع المداخل، ومؤشرات التغطية، وبطاقات مفصلة، ونسخ رقم Strong.
- أضيفت دفعة Strong الثالثة المكونة من 20 مدخلًا بعد مراجعتها أمام بيانات المصدر المحلية.
- لا تغيير في نص الكتاب أو الترجمات أو ترقيم الآيات.


## آخر تحديث — 2026-12-28: مراجعة Strong الدفعة الرابعة
- تمت مراجعة 20 مدخلًا يونانيًا إضافيًا بعد ترتيب الصيغ القديمة بحسب تكرار Strong في ملفات RP2018 المحلية للأسفار الـ27.
- جرى التحقق من اللمّة والنقل اللاتيني والمقابل المعجمي في ملفات STEPBible/BSB المحلية، مع الحفاظ على المعنى العربي السابق دون إضافة نطق أو ترجمة آلية.
- المداخل: G0756، G4750، G1699، G4383، G4592، G3140، G0071، G0615، G4613، G2776، G4442، G5457، G2474، G4487، G4245، G4143، G1535، G1427، G2362، G1140.
- التغطية الحالية: 619 مدخلًا مهيكلًا ومراجعًا (572 يونانيًا و47 عبريًا)، والمتبقي 521 صيغة قديمة غير مهيكلة.
- قاموس Strong v32، بيانات المصادر v25، الواجهة v199، ملف الدراسة v609، وService Worker rehla-v452.
- لا تغيير في نصوص الكتاب أو الترجمات أو ترقيم الآيات.


## آخر تحديث — 2026-12-29: ربط قاموس Strong بشواهد RP2018
- أضيف فهرس محلي من ثلاثة ملفات مع manifest: `strongs-verse-index-manifest.json` و`strongs-verse-index-rp2018-1..3.json`.
- الفهرس مستخرج من ملفات Robinson–Pierpont 2018 المحلية ذات أرقام Strong والتحليل الصرفي، ويغطي الأسفار الـ27: 7,957 سجل آية و140,149 كلمة و1,085 رقم Strong فريدًا.
- بطاقة المدخل اليوناني في مكتبة رِحلة تعرض عدد الشواهد والأسفار. عند فتحها تظهر المراجع مجمعة حسب السفر، والضغط على المرجع يفتح الآية في القارئ.
- المداخل العبرية تعرض نطاق التغطية بوضوح؛ لم نعرض غياب الشواهد كأنه نتيجة بحث سلبية لأن فهرس WLC لم يُبنَ بعد.
- الإصدار المستهدف: التطبيق v200، ملف الدراسة v610، Service Worker rehla-v453. لا تغيير في نصوص الكتاب أو الترجمات أو ترقيم الآيات.


## Original-language Strong source audit — 2026-12-29
- Added CI audit for the actual WLC/LXX JSONL source schema and manifest record counts.
- Artifact: `rehla-original-language-strong-source-audit` (30-day retention).
- No app, text, translation, verse-numbering, or Service Worker version change in this audit-only stage.
- Next gate: use the audit output to implement a WLC-only reverse index from explicit Hebrew Strong fields, then evaluate LXX separately without inferred word alignments.


## Old Testament Strong source audit — 2026-12-29
- WLC: 39/39 files validated, 23,213 verse records, 305,507 word records, and 299,556 explicit Strong identifiers in words[].strongs.
- LXX: 59/59 source groups validated, 30,603 verse records, 623,440 word records, and zero explicit H/G Strong identifiers in words[].strongs.
- All source record counts match the local manifest; no malformed JSONL records were found.
- Next: generate a source-native WLC H-to-reference index preserving each WLC book/chapter/verse label. Keep LXX separate unless a documented word-level mapping is added.
- Audit artifact: rehla-original-language-strong-source-audit, GitHub Actions run 52399807808.


## آخر تحديث — 2026-12-29: شواهد Strong العبرية
- الإصدار الحالي: v201، ملف الدراسة rehla-study.js?v=611، Service Worker rehla-v454.
- مداخل Strong العبرية تُظهر الآن مواضعها من WLC، باستخدام معرّفات السفر والفصل والآية الأصلية في المصدر.
- الفهرس يُبنى عند الحاجة من words[].strongs ويُحفظ محليًا في Cache Storage بمفتاح مرتبط بإصدار مصدر WLC.
- شواهد Strong اليونانية تظل من RP2018 للعهد الجديد.
- السبعينية لا تعرض شواهد Strong في الوقت الحالي؛ ملفاتها المحلية لا تحتوي على أرقام Strong صريحة.
- لم يتغير أي نص كتابي أو ترجمة أو ترقيم.


## 2026-12-29 — توحيد بطاقات Strong وربط لمم السبعينية

- الإصدار المستهدف: التطبيق v203، ملف الدراسة `rehla-study.js?v=613`، Service Worker `rehla-v456`، وقاموس Strong العربي `v32`.
- أضيف جسر بيانات محلي لـ47 مدخلًا عبريًا من STEPBible TBESH، مربوطًا برقم Strong الدقيق. تظهر اللمّة العبرية والنقل اللاتيني والمقابل المعجمي والتعريف والتحليل الصرفي والمصدر والترخيص.
- أصبحت بطاقة H0430 تعرض `אֱלֹהִים` وبيانات المصدر الأصلية، مع فصل حالة «ربط المصدر آليًا» عن حالة «مراجعة تحريرية مكتملة». لا تُمنح حالة المراجعة دون سجل وتاريخ مراجعة مستقلين.
- توحّدت بنية عرض المصدر والمعنى العربي وشواهد النص بين البطاقات العبرية واليونانية. البحث يقبل النقل اللاتيني بعد تجاهل نقاط تقسيم المقاطع.
- أُنشئ فهرس LXX على مستوى الكلمة واللمّة من 59 مجموعة محلية: 30,603 سجل آية و623,440 كلمة. قُبلت فقط اللمّة اليونانية المطابقة التي تقود إلى رقم Strong واحد عبر ملفات المعجم كاملة.
- نتيجة المطابقة: 352,939 موضع كلمة فريد اللمّة، 513 رقم Strong ضمن القاموس العربي الحالي، و259,552 مرجع آية. استُبعدت 117,565 حالة ملتبسة عبر 60 لمّة، كما استُبعدت المطابقات الفريدة لأرقام لا يضمها القاموس العربي الحالي. لم تُستخدم محاذاة آيات أو استنتاجات سياقية.
- أعيد تشغيل تدقيق الأسفار: 73/73 سجل دراسة، و11 ملف دراسة إصحاحات (التكوين 1–8 ومتى 1–3)، و91 إحالة مصدر، منها 4 ذات محدد موضع. جميع الإحالات مسجلة في سجل المصادر. ما زالت حالات الأسفار 73/73 مسودات تركيبية، و72 سفرًا تفتقد الحقول الستة الإضافية؛ متى هو السفر الوحيد المكتمل لهذه الحقول.
- لا تغيير في نصوص الكتاب أو الترجمات أو ترقيم الآيات. ملفات التقرير والفهرس الناتج تُحفظ مع مصدرها وقاعدة القبول.


## تحقق الإصدار v203 — 2026-12-29
- فحص القاموس العربي العبري واليوناني: ناجح.
- تدقيق الأسفار الـ73 وتوليد فهرس LXX باللمّة الفريدة: ناجح.
- فحص JavaScript: ناجح.
- اختبار المتصفح: 95/95 ناجحًا في Rehla Bible corpus browser QA، و95/95 في cloud browser checks.
- اختبارات H0430 وG5037 وLXX الفريد وG3551 الملتبس ناجحة.


## 2026-12-29 — توحيد مساحات مركز الدراسة

- إصدار الواجهة v204، ملف الدراسة `rehla-study.js?v=614`، Service Worker `rehla-v457`.
- أصبح لكل سفر هيكل موحد من ثلاث مساحات: `خريطة الدراسة` للتنقل بين المراحل، `دراسة النص والآيات` للنصوص والمقارنة واللغة والكلمات ودراسة الآية، و`البحث المتكامل` للوحدات والتفسير والسياق والآباء والتطبيق والمراجع ودفتر الدراسة.
- انتقلت وحدات الدراسات التجريبية وتقارير البحث ومرشح البحث ودفتر الملاحظات إلى مساحة البحث المتكامل. بقيت دراسة النص والآيات مستقلة عن محتوى الوحدات البحثية.
- توجيه المراحل أصبح حسب نوعها: المقارنة واللغة والمعجم تفتح دراسة النص والآيات؛ السياق والتفسير واللاهوت والآباء والتطبيق والمراجع تفتح البحث المتكامل.
- طبّق الهيكل نفسه على نماذج التكوين 1–8، ومتى 1–3 مع وحدات متى 1–5، ومزمور 23. بقيت بيانات البحث كما هي دون حذف أو إعادة صياغة.
- أضيفت اختبارات متصفح تتحقق من ظهور المساحات الثلاث بالأسماء نفسها في التكوين ومتى ومزمور 23، ومن انتقال الوحدات والمراجع ودفتر الملاحظات إلى المساحة الصحيحة.
- لا يعني توحيد الواجهة اعتماد المحتوى علميًا؛ تظل حالة المراجعة منفصلة عن اكتمال العرض.
