# تدقيق خطوط النص القبطي

التاريخ: 2026-12-04

## المشكلة
كان القارئ يطلب عائلة Antinoou في CSS دون تحميل ملف الخط. لذلك كان المتصفح يستخدم Noto Sans Coptic كبديل، فلا يظهر فرق عند اختيار Antinoou.

## الإصلاح
- إضافة Antinoou WOFF من Coptic SCRIPTORIUM، مثبتًا على commit `30e02f9e2d6a64386eaf788ec5d6ccb467daca4b`.
- إضافة `@font-face` وقواعد العرض في القارئ والمعاينة والقراءة المتوازية.
- إبقاء Noto Sans Coptic بديلًا.
- تخزين الخط مؤقتًا في Service Worker ورفع cache version إلى `rehla-v319`.
- اختبار المتصفح يتحقق من نجاح استجابة ملف الخط ومن تحميل FontFace، مع التأكد من عدم تغير نص الآية.

## الخطوط القديمة من St-Takla
تسرد صفحات St-Takla خطوط Copt Coptic Font وNew Athanasius Coptic Font وAthanasuis Plain Coptic Font. هذه الخطوط تعتمد ترميزًا خاصًا غير Unicode. أُضيفت ملفات الخطوط الثلاثة مضمّنة في CSS عبر `@font-face`، وأُضيفت جداول التحويل الخاصة بها في `coptic-font-matrix.js`، ويحوّل `coptic-legacy-fonts.js` النص أثناء العرض فقط. يظل النص الأصلي Unicode، ويعيد النسخ النص القبطي الأصلي بدل ترميز الخط.

## المصدر والترخيص
- Repository: https://github.com/CopticScriptorium/coptic-nlp
- File: `antinoou-webfont.woff`
- Commit: `30e02f9e2d6a64386eaf788ec5d6ccb467daca4b`
- License: Apache 2.0, included in `bible/fonts/LICENSE-APACHE-2.0.txt`.
- Attribution: `bible/fonts/NOTICE.md`.

## المراجع
- https://st-takla.org/Download-Software-Free/Coptic_Downloads_Ta7mil___Christian_%26_Coptic_Free-Fonts_04.html
- https://st-takla.org/Download-Software-Free/Coptic_Downloads_Ta7mil___Christian_%26_Coptic_Free-Fonts_05.html
- https://st-takla.org/Download-Software-Free/Coptic_Downloads_Ta7mil___Christian_%26_Coptic_Free-Fonts_02.html
- https://copticslide.com/en/resources/coptic-fonts
- https://copticchurch.net/coptic_fonts


## حالة التحقق — 2026-12-05
- ملفات الخطوط الثلاثة القديمة مضمّنة داخل `bible/index.html`، فلا تعتمد على تثبيت الخط على هاتف المستخدم ولا على تنزيل ملف خارجي وقت القراءة.
- يختبر Playwright تحميل كل عائلة عبر `document.fonts.check`، وتحويل Unicode ذهابًا وإيابًا، ونسخ النص الأصلي دون تغيير.
- أضيف تحقق بصري يقارن لقطات النص بعد اختيار كل خط، ويرفض أن تكون صور الخطوط الستة متطابقة. اللقطات التي جرى فحصها تُظهر اختلافًا مرئيًا بين Noto وAntinoou وFreeSerif والخطوط القديمة الثلاثة.
- في اختبار تغطية يوحنا 1 البحيري، يغطي جدول Copt 23 من 24 حرفًا مستخدمًا في الفصل؛ الحرف ⲯ غير ممثل في جدول Copt الحالي. يغطي جدولا New Athanasius وAthanasius Plain الحروف الأربعة والعشرين المستخدمة في الفصل. لا نضيف مفتاحًا للـⲯ دون التحقق من ترميز الخط الأصلي.
- الخطوط القديمة تعمل بتحويل العرض. علامات التنفس والجنكم وعلامات الترقيم تبقى مرتبطة بالنص الأصلي، لكن يلزم فحصها على الهاتف في النصوص الطويلة قبل إعلان اكتمال QA البصري.


## استكمال تغطية Copt للحرف ⲯ — 2026-12-05
- أظهر مخطط لوحة المفاتيح في كتيب CPT 100 الصادر عن إيبارشية جنوب الولايات المتحدة أن مفتاح علامة الاقتباس المزدوجة `"` يخرج حرف Epsi (Ⲯ/ⲯ) في خط COPTIC.
- أضفنا هذا الربط إلى جدول COPTIC في `coptic-font-matrix.js` باستخدام مفتاح Unicode escape `\\u0022` حتى لا يتأثر تركيب JavaScript.
- أضفنا اختبار round-trip يثبت أن ⲯ يتحول إلى المفتاح `"` ثم يعود إلى ⲯ، وأضفنا الحرف إلى عينة اختبار الخط.
- هذا الإصلاح خاص بجدول COPTIC، ولا يغير جداول New Athanasius أو Athanasius Plain.
- المصدر: Coptic Orthodox Diocese of the Southern United States, CPT 100: Coptic Language (2008), p. 3، لوحة مفاتيح خط COPTIC.


## 2026-12-05 — معاينة Copt بعد إصلاح ⲯ
- فحصنا لقطة `coptic-font-copt.png` من artifact اختبار المتصفح بعد دمج PR #927.
- يظهر النص البحيري في خط Copt، بما في ذلك عينة ⲯ التي تمر عبر المفتاح الموثق `\u0022`.
- اختبار التحويل والعودة إلى Unicode نجح، واختبارات المتصفح التي تنتج اللقطة نجحت.
- هذا تحقق متصفح على بيئة CI، وليس بديلًا عن اختبار الهاتف الفعلي للنصوص الطويلة والعلامات المركبة.


## 2026-12-06 — فحص ملفات الخطوط القبطية التي أرسلها المستخدم
- فحصت الملفات الثلاثة المرفقة مباشرة باستخدام FontTools، دون تغيير أي ملف من ملفات الخطوط الأصلية.
- `copt.ttf` مطابق بايتًا لبايت للخط `Copt Legacy` المضمّن حاليًا في `bible/index.html`؛ الحجم 32,888 بايت وبصمة FNV-1a ‏`e3085465`.
- `NEWATH.ttf` مطابق بايتًا لبايت للخط `New Athanasius Legacy` المضمّن حاليًا؛ الحجم 27,908 بايت وبصمة FNV-1a ‏`6624c9e2`.
- لذلك لا نضيف نسخًا مكررة من هذين الملفين. يظل خيارا Copt وNew Athanasius الحاليان مرتبطين بالملفين اللذين أرسلهما المستخدم.
- `CSAvaVeni-Regular.ttf` خط جديد غير موجود في خيارات القارئ الحالية. الاسم الداخلي `CS Ava Veni`، وحجمه 414,372 بايت. خريطة المحارف تتضمن 86 محرفًا من كتلة Coptic Unicode و10 علامات تشكيل شائعة، مع ميزات OpenType `ccmp` و`dlig` و`frac` و`liga` و`rlig` و`sups`، وميزات تموضع `cpsp` و`kern`.
- توضح المصادر الصحفية المنشورة أن CS Ava Veni صُمم لعرض القبطية باستخدام Unicode، مع دعم Android واختصارات وعلامات قبطية. هذه المعلومات تفسر سبب ملاءمته كخيار Unicode مستقل، لكنها لا تغني عن اختبار نصوص رِحلة نفسها.
- الخطوة التالية في التطبيق: إضافة CS Ava Veni كخيار Unicode مستقل بجوار Noto وAntinoou وFreeSerif وNew Athena، وتطبيقه على القارئ والمعاينة والقراءة المتوازية، ثم اختبار علامات التشكيل والنسخ والنصوص الطويلة على الهاتف.
- لم تُغيّر هذه المراجعة أي نص كتابي أو ترقيم آيات أو بيانات Supabase. ولم يُعلن دمج CS Ava Veni بعد؛ يلزم إدراج ملف الويب نفسه داخل `bible/fonts/` قبل تفعيل الخيار.
- الملف الأصلي الذي أرسله المستخدم محفوظ دون تعديل في بيئة هذه المحادثة. عند إدراجه للويب، يفضّل تحويل نسخة منه إلى WOFF2 مع الاحتفاظ بميزات OpenType اللازمة، وترك الملف الأصلي دون تغيير.


## 2026-12-07 — التحقق النهائي من الإصلاح المنشور وبيانات CS Ava Veni
- اجتازت بنجاح مسارات: cloud browser tests، Rehla Bible corpus browser QA، JavaScript validation، وبناء ونشر GitHub Pages. لا تعني هذه الاختبارات أن CS Ava Veni قد أُضيف؛ فهي تخص إصلاح استمرار New Athena Unicode.
- نتيجة فحص الخط الأصلي: `CS Ava Veni`, Regular, Version 1.006، 414,372 بايت، 651 محرفًا في cmap، منها 86 محرفًا في كتلة Coptic Unicode. تتضمن جداول OpenType `GSUB` و`GPOS` وميزات `ccmp`, `dlig`, `frac`, `liga`, `rlig`, `sups`, `cpsp`, `kern`.
- بيانات الاسم وحقوق النشر تسجل: Copyright (c) 2023 by EK. Ashraf Joseph and EK Beshoy Magdy. All rights reserved. كما تسجل العلامة التجارية CS Ava Veni باسم Ashraf Joseph. يجب الحفاظ على هذه البيانات عند التحويل أو التضمين.
- ملف الخط الأصلي لم يتغير. لا يزال محفوظًا في مساحة العمل باسم `CSAvaVeni-Regular.ttf`، ولم يُرفع إلى GitHub. أداة GitHub المتاحة لا تقبل ملفًا من مسار محلي؛ لذا يلزم مسار رفع ثنائي مدعوم قبل بناء نسخة WOFF2 وإضافتها إلى الواجهة.
- الخطوة التالية بعد توفير مسار رفع: تحويل نسخة إلى WOFF2 مع اختبار عدم فقد ميزات التشكيل، إدراجها في `bible/fonts/`، تسجيلها في CSS وواجهة اختيار الخط، دعم القارئ والمعاينة والقراءة المتوازية، ثم اختبارات Android للنص القبطي المركب والنسخ والبحث.


## 2026-12-07 — فحص CS Copt والنسخة المرفقة من CS Ava Veni

### CS Ava Veni
- الملف: `CSAvaVeni-Regular (1).ttf`، الحجم 414,372 بايت.
- الاسم الداخلي: CS Ava Veni، Regular، الإصدار 1.006.
- يحتوي cmap على 651 محرفًا، منها 86 محرفًا قبطيًا Unicode.
- يحتوي على GSUB وGPOS وميزات OpenType تشمل `ccmp`, `dlig`, `frac`, `liga`, `rlig`, `sups`.
- حقوق النشر: Copyright (c)2023 by EK. Ashraf Joseph and EK Beshoy Magdy. All rights reserved. والعلامة التجارية CS Ava Veni باسم Ashraf Joseph.
- النتيجة: مناسب تقنيًا للاختبار كخط Unicode للقارئ بعد تحويله إلى WOFF2 مع الحفاظ على بيانات النسبة والحقوق واختبار العلامات القبطية المركبة.

### CS Copt
- الملف: `cs-copt.ttf`، الحجم 46,944 بايت، الإصدار الداخلي 2.1 من عام 2002.
- يحتوي cmap على 169 تعيينًا، ولا يحتوي على أي codepoint من كتلة Coptic Unicode.
- لا يحتوي على جدولي GSUB أو GPOS. وتُظهر تعيينات ASCII أسماء glyphs خاصة، ما يعني أن الحروف التي يكتبها المستخدم باللاتينية تظهر كأشكال قبطية قديمة وفق ترميز الخط.
- النتيجة: خط تراثي غير Unicode. لا يُستخدم مباشرة مع نص الآيات Unicode ولا يضاف إلى قائمة القارئ. أي توافق مستقبلي يحتاج جدول تحويل موثقًا من ترميز CS Copt إلى Unicode، ثم اختبار البحث والنسخ وعلامات التشكيل.

### حالة الدمج
- لم يُرفع أي من الملفين إلى المستودع ولم يتغير CSS أو اختيار الخطوط.
- CS Ava Veni هو المرشح المعتمد للاختبار في القارئ. ما زال الدمج متوقفًا على توفير مسار موثوق لرفع ملف WOFF2 إلى `bible/fonts/`.
- لا نعرض خيار خط غير موجود فعليًا في ملفات النشر، ولا نغيّر النص القبطي أو بياناته لهذا الاختبار.
- SHA-256 للملفين المرفقين: CS Ava Veni `a500ed0e24f3b888752dcd124313f42a8cb92d47fc1e6997a6bbd12c33d8f41d`، وCS Copt `56a4be2300e95c5a85ae0addb2046468bf7335911886f7456986c3c38a860703`.


## 2026-12-07 — نسخة WOFF2 جاهزة للاختبار
- أُنتج ملف `CS-Ava-Veni.woff2` محليًا من TTF الأصلي دون تقليل مجموعة المحارف.
- الحجم 124,496 بايت، وعدد المحارف 651، ومحارف Coptic Unicode عددها 86. جداول GSUB وGPOS موجودة بعد التحويل، وميزات GSUB المحفوظة: `ccmp`, `dlig`, `frac`, `liga`, `rlig`, `sups`.
- SHA-256: `233159c7f2b92f8b8b91e69c6703202ffdcf476516d071e4462eba29fd0c7ec4`.
- هذا تحقق تحويل محلي فقط، وليس دمجًا منشورًا. ما زال يلزم رفع الملف الثنائي إلى `bible/fonts/` قبل ربط CSS والواجهة واختبار العرض على Android.
