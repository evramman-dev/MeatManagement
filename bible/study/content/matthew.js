export const MATTHEW_STUDY = {
  bookCode: "MAT",
  title: "متى",
  summary: "إنجيل يعلن يسوع باعتباره المسيح والملك، ويربط مجيئه بوعود العهد القديم ويقدم ملكوت الله وتعاليم المسيح وحياته وموته وقيامته.",
  introduction: "متى يقرأ حياة يسوع داخل قصة إسرائيل. يبدأ بالنسب والولادة، ثم يعلن اقتراب الملكوت، ويجمع تعليم المسيح في وحدات كبيرة، ويعرض أعماله وعلاقته بالتلاميذ والجموع والقيادات الدينية، ثم يصل إلى الصليب والقيامة وإرسال التلاميذ.",
  purpose: "إظهار أن يسوع هو المسيح المنتظر وأن حياته وتعليمه يحققان مسارًا من وعود العهد القديم، مع إعلان ملكوت الله ودعوة التلاميذ إلى حياة الإيمان والطاعة.",
  historicalContext: "ينتمي إلى الأناجيل الإزائية ويظهر اهتمامًا واضحًا بالسياق اليهودي وبالربط بين أحداث حياة يسوع وكتب العهد القديم.",
  authorship: { statement: "ينسب التقليد الكنسي الإنجيل إلى متى الرسول أحد الاثني عشر.", confidence: "تقليدي", notes: "توجد دراسات أكاديمية متعددة حول تاريخ الصياغة والعلاقة بين الأناجيل الإزائية." },
  audience: "جمهور مسيحي له معرفة بالسياق اليهودي، مع حضور واضح لدعوة الأمم أيضًا.",
  themes:["المسيح","ملكوت الله","البر","التلمذة","الناموس","الرحمة","الكنيسة","الصليب","القيامة","الإرسالية"],
  structure:[
    {title:"هوية الملك",range:"متى 1-4",summary:"النسب والولادة والمعمودية والتجربة وبداية الخدمة."},
    {title:"تعليم الملك",range:"متى 5-7",summary:"العظة على الجبل وأسس حياة الملكوت."},
    {title:"خدمة الملك",range:"متى 8-20",summary:"المعجزات والتعليم والتلمذة."},
    {title:"رفض الملك وآلامه",range:"متى 21-27",summary:"الدخول إلى أورشليم والصدام والمحاكمة والصلب."},
    {title:"قيامة الملك وإرساليته",range:"متى 28",summary:"القيامة والإرسالية."}
  ],
  theology:[
    "يسوع هو المسيح ابن داود والملك.",
    "ملكوت الله يدعو إلى توبة وإيمان وحياة بر.",
    "تعليم المسيح يطلب قلبًا يطيع لا مظهرًا دينيًا فقط.",
    "الصليب والقيامة في قلب الرسالة.",
    "الإرسالية تمتد إلى جميع الأمم."
  ],
  keyPersons:["يسوع المسيح","متى","يوحنا المعمدان","بطرس","مريم","يوسف"],
  keyPlaces:["بيت لحم","الجليل","كفرناحوم","أورشليم"],
  keyVerses:["متى 1:1","متى 5:17","متى 6:33","متى 16:16","متى 28:18-20"],
  sourceRecords:[
    {sourceId:"tadros-yacoub-malty",scope:"Matthew 1:1-17 genealogy only; limited support, not the full book introduction"},
    {sourceId:"antonios-fikry",scope:"Matthew 1:1-17 genealogy only; limited support, not the full book introduction"},
    {sourceId:"st-mark-new-cairo",scope:"Matthew 1:1-17 genealogy only; limited support, not the full book introduction"},
    {sourceId:"oxford-bibliographies-matthew-harrington",scope:"Book-level literary overview, date range, five teaching discourses and post-70 Jewish-Christian setting",locator:"Introduction, paragraphs 1-2"},
    {sourceId:"burkett-matthew-introduction",scope:"Authorship tradition and Papias; distinguish the reported sayings collection from the canonical Greek Gospel",locator:"Chapter 12, pp. 174-194, section AUTHOR OF THE GOSPEL"},
    {sourceId:"myles-cdamm-matthew",scope:"Authorship, Synoptic source theories, date range, proposed setting and five teaching discourses",locator:"Introduction and Background"}
  ],
  status:"synthesis-draft"
};
