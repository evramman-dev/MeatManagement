# مقابلة الشاهدين البحيريين لمزمور الراعي — 2026-12-12

## 1. تحديد المزمور والترقيم

المقارنة هنا تخص مزمور الراعي: Psalm 22 في ترقيم السبعينية (LXX)، ويقابله Psalm 23 في الترقيم العبري الماسوري الشائع (MT).

ملف Coptic SCRIPTORIUM ذو URN الفصل 22 هو النص المقصود. أما الفصل 23 فيبدأ «للرب الأرض وملؤها»، أي Psalm 24 في الترقيم العبري الشائع. لذلك لا يجوز مطابقة رقم الفصل وحده دون تثبيت نظام الترقيم.

## 2. الشاهد المحلي

- الملف: bible/data/cop-bohairic-psalms-151.json
- blob SHA: 7791d4b19a1cb49dab616dd83a39f056bf193a1f
- psalm key: 22
- source repository: pishoyg/coptic
- source commit: 7b01dfdf2d86fa33c95982480b755b31adda5eeb
- source path: bible/stshenouda_org/data/input/Psalms.json
- attribution in dataset: Claudius Labib, 1897; Coptic Reader input dataset
- local unit: six paragraph records, Psalm 22:1–6. These are source paragraphs, not six canonical verses.

النسبة إلى Labib هنا مثبتة كما تسجلها بيانات الملف. لا تزال مراجعة النسخة المطبوعة أو المصورة لعام 1897 لازمة لتأكيد النقل المباشر إليها.

## 3. شاهد Coptic SCRIPTORIUM

- repository: CopticScriptorium/corpora
- file: bohairic.ot/bohairic.ot_TEI/19_Psalmi_022.xml
- repository commit: 6fb51458e7156dd5387c2b2dca207aac1692e4d0
- blob SHA: de310777feb3e9d31d7ceafd5b11aa11294a4158
- URN: urn:cts:copticLit:ot.pss.bohairic_ed:22
- version: 6.0.0, 2024-10-31
- source metadata: Marcion, Hany Takla
- document metadata license: CC-BY-SA
- TEI publicationStmt license: CC-BY 4.0
- TEI profileDesc language: Sahidic Coptic
- corpus classification and site metadata: Bohairic Coptic / bohairic.ot

## 4. نتيجة المقابلة البنيوية

TEI يحفظ ترويسة النص في p n=0، ثم يقسم جسم المزمور إلى وحدات p n=1 حتى p n=7. الملف المحلي يحفظ ست وحدات مصدرية، ويضم بعض الجمل المتتابعة في الوحدة نفسها. لذلك لا تتطابق حدود الفقرات ولا أرقام الوحدات بين الملفين.

التسلسل العام للنص متوافق: الراعي وعدم الاحتياج، المرعى والمياه، رد النفس وطرق البر، وادي ظل الموت، العصا والعكاز والمائدة والمسحة والكأس، ثم الرحمة والسكنى في بيت الرب. لا يظهر من اختلاف تقسيم الفقرات وحده أي حذف أو إضافة.

## 5. فروق التمثيل المرصودة

### أ. الاسم الإلهي

- المحلي: ⲡϭ̅ⲥ̅
- TEI: ⲡϭⲟⲓⲥ

هذا فرق بين اختصار كتابي/تقليدي وصيغة موسعة. لا يصنف كاختلاف في المعنى أو قراءة نصية قبل تحديد سياسة الاختصارات في كل مصدر.

### ب. لفظ النفس

- المحلي: ⲛ̀ⲧⲁⲯⲩⲭⲏ
- TEI في محتوى عنصر الكلمة: ⲛ̀ⲧⲁ\'ⲩⲭⲏ

التمثيل الخارجي غير مألوف ويحتوي علامة backslash/apostrophe في النص المنقول من TEI. نسجله كما هو ولا نصححه تخمينًا. يلزم فحص ملف المصدر الأقدم أو سؤال المحررين لتحديد إن كان اختلافًا إملائيًا أم مشكلة ترميز/إدخال.

### ج. تفكيك الكلمات

TEI يجزئ الكلمات واللواصق إلى وحدات <w> و<phr> ومورفيمات داخلية. الملف المحلي غالبًا يضم هذه العناصر في سلسلة واحدة. المقارنة الحرفية البسيطة ستنتج فروقًا زائفة إذا لم تجرِ على مستوى Unicode والمورفيم.

## 6. الترخيص واللهجة

هناك تعارضان داخل بيانات SCRIPTORIUM:

1. صفحة الوثيقة تعرض CC-BY-SA، بينما TEI publicationStmt يحدد CC-BY 4.0. كلاهما محفوظ في سجل التدقيق. لا يعاد توزيع النص قبل توضيح الناشر للترخيص الحاكم لهذا الملف/الإصدار.
2. TEI profileDesc يذكر Sahidic Coptic، بينما اسم المجموعة وURN وواجهة البيانات الوصفية تصنف الوثيقة Bohairic. لا نقرر أي الوصفين صحيح من تلقاء أنفسنا.

## 7. ما ثبت وما لم يثبت

ثبت:
- العثور على ملف TEI الأصلي وإمكانية قراءة ترويسته ونصه.
- أن الملفين يعالجان مزمور الراعي نفسه مع اختلاف ترقيم LXX/MT المعروف.
- وجود اختلاف في بنية الفقرات وطريقة تمثيل الكلمات.
- وجود فروق موضعية في الاختصار والتمثيل الإملائي/الترميزي.

لم يثبت:
- أن الشاهدين مستقلان تاريخيًا أو أن أحدهما منقول من الآخر.
- أن نسبة النص المحلي إلى Labib تعني مقابلة مباشرة على نسخة 1897.
- أن اختلاف لفظ النفس قراءة قبطية مقصودة وليس مشكلة ترميز.
- أي حذف أو إضافة نصية بسبب اختلاف عدد الفقرات.
- الترخيص الحاكم النهائي أو اللهجة الصحيحة في بيانات الوثيقة الخارجية.

## 8. القرار

لا تعديل في نصوص رِحلة أو corpus أو الترقيم. لا ندمج الشاهدين. تظل المرحلة الأولى مفتوحة. الخطوة التالية هي مراجعة نسخة Labib المصورة إن توفرت، وفحص أصل Marcion/Takla أو سؤال فريق SCRIPTORIUM عن الترخيص واللهجة والتمثيل غير المألوف للفظ النفس. بعد ذلك يمكن إعداد جهاز فروق نهائي على مستوى كل موضع.

## المصادر

- Coptic SCRIPTORIUM document metadata and TEI links: https://data.copticscriptorium.org/texts/bohairicot/19_psalmi_22/sahidica/
- Pinned TEI file: https://github.com/CopticScriptorium/corpora/blob/6fb51458e7156dd5387c2b2dca207aac1692e4d0/bohairic.ot/bohairic.ot_TEI/19_Psalmi_022.xml
- Local source metadata: bible/data/cop-bohairic-psalms-151.json at MeatManagement main, blob SHA 7791d4b19a1cb49dab616dd83a39f056bf193a1f.