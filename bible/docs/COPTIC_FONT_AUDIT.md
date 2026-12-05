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
