# تدقيق بيانات TEI لمجموعة المزامير الموسومة بحيرية — 2026-12-05

## السؤال

هل ملفات TEI في مسار `bohairic.ot/bohairic.ot_TEI` تمثل شاهدًا مخطوطيًا بحيريًا مستقلًا يمكن استخدامه لإثبات نص أو ترقيم؟

## العينات التي فُحصت

جرت مراجعة ملفات المزمور 118 و104 و151 عند commit المصدر `d6332e37c7f92c737f51deb4f6e7ee872bfd603f` من مستودع CopticScriptorium/corpora.

| العنصر | Psalm 104 | Psalm 118 | Psalm 151 |
|---|---|---|---|
| مسار corpus | bohairic.ot | bohairic.ot | bohairic.ot |
| CTS URN | ot.pss.bohairic_ed:104 | ot.pss.bohairic_ed:118 | ot.pss.bohairic_ed:151 |
| TEI langUsage | Sahidic Coptic | Sahidic Coptic | Sahidic Coptic |
| المصدر المصرح به | Marcion, Hany Takla | Marcion, Hany Takla | Marcion, Hany Takla |
| msName | none | none | none |
| origin place/date | none | none | none |

## ما تثبته البيانات

1. يوجد تعارض متكرر بين مسار corpus ومرجع CTS اللذين يضعان النص ضمن مجموعة Bohairic، وبين وسم اللغة داخل TEI الذي يقول Sahidic Coptic.
2. رأس TEI لا يسجل مخطوطة محددة، أو مستودعًا، أو رقم حفظ، أو مكانًا/تاريخًا للأصل؛ حقول المخطوطة والأصل تحمل `none`.
3. يذكر TEI مصدرًا رقميًا/تحريريًا هو Marcion وHany Takla، ولا يقدم في هذه الملفات وحدها إحالة مخطوطية قابلة للتحقق.
4. لذلك لا يصح وصف ملفات TEI هذه بأنها شاهد مخطوطي مستقل، ولا الاستدلال بها وحدها لإثبات قراءة قديمة أو تاريخ ترجمة.

## أثر ذلك على crosswalk

- يمكن إبقاء TEI للمقارنة النصية والبنيوية، مع إبراز أن لهجة النص تحتاج إلى حسم من مسؤولي corpus.
- لا يجوز التعامل مع TEI وCoptic Reader/Labib 1897 كأنهما شاهدان مخطوطيان مستقلان.
- تبقى خريطة فقرات TEI إلى مراجع القارئ أداة بحثية لفهم التجزئة والامتداد، لا أساسًا لإعادة الترقيم.
- أي اعتماد نهائي يتطلب تحديد الطبعة/المصدر الذي اعتمد عليه Marcion/Hany Takla، وتصحيح metadata اللهجة من جهة corpus، ثم مقابلة النص بمخطوطة أو طبعة نقدية ذات بيانات منشورة.

## القرار

`SOURCE_METADATA_CONFLICT — NOT A VERIFIED MANUSCRIPT WITNESS`

لا تغيير في نصوص المزامير أو أرقام الآيات.
