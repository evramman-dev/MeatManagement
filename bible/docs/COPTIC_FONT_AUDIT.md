# تدقيق خطوط النص القبطي

التاريخ: 2026-12-04

## المشكلة
كان القارئ يطلب عائلة Antinoou في CSS دون تحميل ملف الخط. لذلك كان المتصفح يستخدم Noto Sans Coptic كبديل، فلا يظهر فرق عند اختيار Antinoou.

## الإصلاح
- إضافة Antinoou WOFF من Coptic SCRIPTORIUM، مثبتًا على commit `30e02f9e2d6a64386eaf788ec5d6ccb467daca4b`.
- إضافة `@font-face` وقواعد العرض في القارئ والمعاينة والقراءة المتوازية.
- إبقاء Noto Sans Coptic بديلًا.
- تخزين الخط مؤقتًا في Service Worker ورفع cache version إلى `rehla-v318`.
- اختبار المتصفح يتحقق من نجاح استجابة ملف الخط ومن تحميل FontFace، مع التأكد من عدم تغير نص الآية.

## الخطوط القديمة من St-Takla
تسرد صفحات St-Takla خطوط Copt Coptic Font وNew Athanasius Coptic Font وAthanasuis Plain Coptic Font. هذه الخطوط تعتمد ترميزًا خاصًا غير Unicode. لا تُطبق مباشرة على نص الكتاب الحالي دون جدول تحويل مستقل لكل خط. سيبقى النص محفوظًا بـUnicode حتى يكتمل تحويل موثق يحافظ على الحروف الكبيرة والصغيرة والجنكم والتنفس والاختصارات.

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


## معيار نجاح الاختبار
لا يكفي أن تُظهر CSS اسم عائلة Antinoou. يجب أن ينجح طلب ملف WOFF من CDN، وأن تظهر FontFace باسم Antinoou بحالة loaded، وأن يبقى نص الآية مطابقًا حرفيًا قبل التبديل وبعده.
