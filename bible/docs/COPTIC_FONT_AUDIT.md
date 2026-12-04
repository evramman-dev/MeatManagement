# تدقيق خطوط النص القبطي

التاريخ: 2026-12-04

## سبب عدم ظهور فرق عند اختيار Antinoou

كان القارئ يعرّف قواعد CSS لعائلة `Antinoou` لكنه لم يحمّل ملف الخط. لذلك كان المتصفح يعرض النص بخط Noto Sans Coptic الاحتياطي، رغم تغيير اسم العائلة في الاختيار.

الإصلاح:
- تعريف `@font-face` لخط Antinoou Unicode.
- تثبيت المصدر على commit محدد من مستودع Coptic SCRIPTORIUM.
- استخدام الخط في القارئ والمعاينة والقراءة المتوازية.
- إبقاء Noto Sans Coptic خطًا احتياطيًا.
- إضافة تخزين مؤقت لملف الخط في Service Worker، مع عدم تعطيل تثبيت التطبيق إذا تعذر تنزيله.
- رفع إصدار التخزين إلى `rehla-v318`.

## تصنيف الخطوط المطلوبة

تسرد صفحات St-Takla الأسماء التالية:
- Copt Coptic Font
- New Athanasius Coptic Font
- Athanasuis Plain Coptic Font

هذه الأسماء ضمن مجموعات الخطوط القبطية التقليدية. تشرح مراجع الخطوط القبطية أن كثيرًا من هذه العائلات القديمة تستبدل أشكال الحروف اللاتينية برموز قبطية، ولا تخزن النص على هيئة Unicode. لذلك لا يصح وضعها مباشرة على نص الكتاب الحالي. تحتاج كل عائلة إلى جدول تحويل مستقل من Unicode إلى ترميزها، مع اختبار علامات الجنكم والتنفس والاختصارات والحروف الكبيرة والصغيرة.

لن نعرض هذه الخطوط كخيارات مباشرة قبل اكتمال التحويل واختباره. يبقى النص الأصلي محفوظًا بـUnicode.

## المصادر

- St-Takla — Copt Coptic Font: https://st-takla.org/Download-Software-Free/Coptic_Downloads_Ta7mil___Christian_%26_Coptic_Free-Fonts_04.html
- St-Takla — New Athanasius Coptic Font: https://st-takla.org/Download-Software-Free/Coptic_Downloads_Ta7mil___Christian_%26_Coptic_Free-Fonts_05.html
- St-Takla — Athanasuis Plain Coptic Font: https://st-takla.org/Download-Software-Free/Coptic_Downloads_Ta7mil___Christian_%26_Coptic_Free-Fonts_02.html
- CopticSlide — distinction between legacy and Unicode fonts: https://copticslide.com/en/resources/coptic-fonts
- CopticChurch.net — Unicode Coptic fonts: https://copticchurch.net/coptic_fonts

## Antinoou source and license

- Repository: https://github.com/CopticScriptorium/coptic-nlp
- File: `antinoou-webfont.woff`
- Pinned commit: `30e02f9e2d6a64386eaf788ec5d6ccb467daca4b`
- License: Apache License 2.0, copied into `bible/fonts/LICENSE-APACHE-2.0.txt`.
- Attribution: `bible/fonts/NOTICE.md`.

## Browser verification

The Bible corpus browser test now checks:
- The Antinoou font file returns a successful response.
- The Antinoou FontFace is present and reaches `loaded` status.
- Switching from Noto to Antinoou does not change the underlying Coptic text.
- The rendered text remains Unicode and the screenshot is captured for review.

No Bible verse text or Unicode marks were rewritten by this change.
