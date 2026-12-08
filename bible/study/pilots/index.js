/* Rehla pilot study units.
 * Educational synthesis only. Scripture text stays in the Bible corpus.
 * Every claim carries source pointers and an explicit review state.
 */

export const REHLA_PILOT_VERSION = "0.1.0";

export const REHLA_PILOT_METHOD = {
  sequence: ["information", "explanation", "reflection", "application", "sources"],
  principles: [
    "Keep textual observations separate from interpretation.",
    "Preserve each witness numbering and source-unit boundaries.",
    "Do not publish an interpretive claim as reviewed without a page or passage locator.",
    "Reflection must arise from the literary movement of the passage."
  ]
};

export const REHLA_STUDY_PILOTS = {
  matthew: {
    id: "pilot-book-matthew",
    bookCode: "MAT",
    title: "إنجيل متى",
    scope: "متى 1:1-17 — افتتاح الإنجيل وسجل النسب",
    status: "draft-needs-source-review",
    introduction: {
      information: "يفتتح الإنجيل بتقديم يسوع المسيح من خلال نسبه، ثم يروي ميلاده وبداية خدمته. يضع هذا الافتتاح يسوع داخل تاريخ إسرائيل قبل الانتقال إلى أحداث حياته وتعليمه.",
      explanation: "سجل النسب ليس مقدمة شكلية. إنه يربط بداية الرواية بأسماء وشخصيات من تاريخ العهد القديم، ويهيئ القارئ لقراءة هوية يسوع في ضوء هذا التاريخ. ينبغي في النسخة المعتمدة فحص طريقة تنظيم الأسماء والفروق بين سجل متى وسجل لوقا كلٌّ في سياقه، دون افتراض أن الغرض منهما واحد.",
      reflection: "يبدأ متى روايته من تاريخ ممتد، لا من حدث معزول. يدعو هذا الافتتاح القارئ إلى أن يرى عمل الله داخل تاريخ أشخاص وأجيال، مع ما يحمله هذا التاريخ من انتظار وتعثر ورجاء.",
      application: {
        prompt: "ما الذي يتغير في قراءتك لقصة يسوع عندما تبدأ بالنظر إلى امتدادها داخل تاريخ شعب الله؟",
        action: "اقرأ متى 1:1-17، وحدد ثلاثة أسماء تعرف قصتها من العهد القديم، ثم لاحظ كيف يضعها متى في بداية إنجيله."
      },
      sourceRefs: [
        { sourceId: "tadros-yacoub-malty", scope: "متى 1:1-17", url: "https://st-takla.org/pub_Bible-Interpretations/Holy-Bible-Tafsir-02-New-Testament/Father-Tadros-Yacoub-Malaty/01-Engeel-Matta/Tafseer-Engil-Mata__01-Chapter-01.html", locator: "عنوان الصفحة «متى 1 - تفسير إنجيل متى»؛ القسم «1. نسب المسيح» والشرح المتصل بسجل النسب", status: "locator-verified-review-required" },
        { sourceId: "antonios-fikry", scope: "تفسير متى 1:1-17", url: "https://st-takla.org/pub_Bible-Interpretations/Holy-Bible-Tafsir-02-New-Testament/Father-Antonious-Fekry/01-Engeel-Matta/Tafseer-Engil-Mata__01-Chapter-01.html", locator: "تفسير الإصحاح الأول، مع إبقاء دراسة سلسلة الأنساب مرجعًا مستقلًا", status: "locator-verified-review-required" },
        { sourceId: "antonios-fikry-genealogy-study", scope: "دراسة سلسلة أنساب السيد المسيح", url: "https://st-takla.org/pub_Bible-Interpretations/Holy-Bible-Tafsir-02-New-Testament/Father-Antonious-Fekry/00-1-Bible-Introductions/Mokademat-El-Engil__01-Chapter-13.html", locator: "العنوان «دراسة في سلسلة أنساب السيد المسيح»، مناقشة متى 1:1-17 ولوقا 3:23-38", status: "locator-verified-review-required" },
        { sourceId: "st-mark-new-cairo", scope: "متى 1:1-17", url: "https://st-takla.org/bible/commentary/ar/nt/church-encyclopedia/matthew/chapter-01.html", locator: "القسم «(1) نسب المسيح (ع 1-17)» ثم التعليقات «ع1» و«ع2-17»", status: "locator-verified-review-required" }
      ],
      review: {
        status: "source-checked-not-approved",
        notes: "تم التحقق من مواضع تادرس يعقوب ملطي (متى 1، الأقسام 1 و2 و3) وأنطونيوس فكري (دراسة سلسلة الأنساب) والموسوعة الكنسية (متى 1:1-17). لا تزال تفسيرات اختلاف نسب يوسف بين متى ولوقا، ودلالة تقسيم 14 جيلًا، وبعض الاستنتاجات الآبائية بحاجة إلى مراجعة مستقلة. لا تعتمد الوحدة ولا تنشر قبل مراجعة تاريخية/تفسيرية تحريرية."
      }
    },
    units: [
      {
        id: "mat-01-01-17-genealogy",
        type: "literary-unit",
        reference: { bookCode: "MAT", chapterStart: 1, verseStart: 1, chapterEnd: 1, verseEnd: 17 },
        title: "سجل النسب: يسوع داخل تاريخ إسرائيل",
        information: "يعرض متى النسب في ثلاث مجموعات متتابعة، ويذكر شخصيات من تاريخ إسرائيل وصولًا إلى يوسف ومريم والمسيح.",
        explanation: "ترتيب الأسماء وطريقة تقسيمها جزء من بناء النص. يحتاج تفسير الأرقام والتقسيمات إلى دراسة مستقلة، ولا يصح اختزالها في حساب آلي أو افتراض أن كل اسم يمثل جيلًا بيولوجيًا متصلًا بالطريقة نفسها.",
        reflection: "يعرض النص تاريخ الخلاص من خلال أشخاص حقيقيين وأجيال متعاقبة. التركيز ليس على كمال كل شخصية، بل على أمانة الله في مسار التاريخ الذي يقود إلى المسيح.",
        application: {
          prompt: "أي شخصية في سجل النسب تحتاج أن تعود إلى قصتها في العهد القديم حتى تفهم حضورها هنا؟",
          action: "اختر اسمًا واحدًا، واقرأ موضعه الأصلي، ثم اكتب ما يضيفه سياقه إلى قراءتك لمتى."
        },
        sourceRefs: [
          { sourceId: "tadros-yacoub-malty", scope: "تفسير متى 1:1-17", url: "https://st-takla.org/pub_Bible-Interpretations/Holy-Bible-Tafsir-02-New-Testament/Father-Tadros-Yacoub-Malaty/01-Engeel-Matta/Tafseer-Engil-Mata__01-Chapter-01.html", locator: "عنوان القسم «1. نسب المسيح» و«2. شجرة الأنساب» و«3. عدد الأجيال»", status: "locator-verified-review-required" },
          { sourceId: "antonios-fikry", scope: "تفسير متى 1:1-17", url: "https://st-takla.org/pub_Bible-Interpretations/Holy-Bible-Tafsir-02-New-Testament/Father-Antonious-Fekry/01-Engeel-Matta/Tafseer-Engil-Mata__01-Chapter-01.html", locator: "تفسير الإصحاح الأول، الآيات 1-17", status: "locator-verified-review-required" },
          { sourceId: "antonios-fikry-genealogy-study", scope: "دراسة سلسلة أنساب السيد المسيح", url: "https://st-takla.org/pub_Bible-Interpretations/Holy-Bible-Tafsir-02-New-Testament/Father-Antonious-Fekry/00-1-Bible-Introductions/Mokademat-El-Engil__01-Chapter-13.html", locator: "العنوان «دراسة في سلسلة أنساب السيد المسيح»، مناقشة متى 1:1-17 ولوقا 3:23-38", status: "locator-verified-review-required" },
          { sourceId: "st-mark-new-cairo", scope: "تفسير متى 1:1-17", url: "https://st-takla.org/bible/commentary/ar/nt/church-encyclopedia/matthew/chapter-01.html", locator: "القسم «نسب المسيح (ع 1-17)» والتعليقان «ع1» و«ع2-17»", status: "locator-verified-review-required" }
        ],
        review: { status: "source-checked-not-approved", notes: "مواضع المصادر الأساسية فُتحت وتحققت. يلزم الآن تدقيق الادعاءات واحدًا واحدًا، خصوصًا النسب الطبيعي/الشرعي، وعدّ الأجيال، ودلالة النساء المذكورات، وعدم تحويل قراءة تفسيرية إلى حقيقة تاريخية." }
      }
    ]
  },

  psalm23: {
    id: "pilot-psalm-23",
    bookCode: "PSA",
    title: "مزمور 23 بحسب الترقيم الماسوري",
    parallelNumbering: {
      masoretic: "مزمور 23",
      septuagint: "مزمور 22",
      bohairicSource: "مزمور 22"
    },
    sourceExtract: "bible/data/research/PSALM_23_FOUR_WITNESS_EXTRACT.json",
    status: "draft-needs-lexical-and-patristic-review",
    units: [
      {
        id: "psa23-01-03-shepherd",
        type: "literary-unit",
        title: "الراعي والرعاية والهداية",
        reference: { masoretic: "مزمور 23:1-3", septuagint: "مزمور 22:1-3", bohairic: "مزمور 22:1-3 source records" },
        information: "تتحرك الوحدة من صورة الرب الراعي وعدم الاحتياج، إلى المرعى والمياه، ثم إلى استعادة النفس والهداية في طرق البر.",
        explanation: "تجمع الأعداد الثلاثة بين الرعاية والقيادة. وتظهر المقارنة اللفظية اختلافًا في بناء بعض الأفعال بين العبري واليوناني والعربي والقبطي، لذلك يجب شرح كل شاهد بحسب عبارته، لا افتراض تطابق حرفي بين الترجمات.",
        reflection: "لا يصف النص الرعاية باعتبارها توفيرًا فقط. فهو يربطها أيضًا بالهداية واستعادة النفس والسير في طريق مستقيم.",
        application: {
          prompt: "أي جانب من صور الرعاية في هذا المقطع تحتاج أن تتوقف عنده: الاحتياج أم الراحة أم الهداية؟",
          action: "اقرأ الأعداد الثلاثة ببطء، واكتب العبارة التي تصف احتياجك الحالي دون أن تفصلها عن سياق المزمور."
        },
        sourceRefs: [
          { sourceId: "psalm23-four-witness-extract", path: "bible/data/research/PSALM_23_FOUR_WITNESS_EXTRACT.json", locator: "WLC 23:1-3; Brenton 22:1-3; Van Dyck 23:1-3; Bohairic source records 22:1-3", status: "text-extract-verified" },
          { sourceId: "psalm23-lexical-comparison", path: "bible/docs/REHLA_PSALM_23_LEXICAL_COMPARISON_20261207.md", locator: "sections 2-3", status: "preliminary-analysis" }
        ],
        review: { status: "preliminary", notes: "يلزم استكمال التحليل الصرفي للعبري واليوناني والقبطي قبل اعتماد شرح الكلمات." }
      },
      {
        id: "psa23-04-presence",
        type: "literary-unit",
        title: "الحضور في وادي الظلمة",
        reference: { masoretic: "مزمور 23:4", septuagint: "مزمور 22:4", bohairic: "مزمور 22:4 source paragraph" },
        information: "ينتقل الخطاب من الحديث عن الرب بضمير الغائب إلى مخاطبته مباشرة: «أنت معي». وتظهر العصا والعكاز في نهاية العدد ضمن صورة الراعي.",
        explanation: "هذا التحول في ضمير الخطاب عنصر بنائي في المزمور. أما التعبير العبري צַלְמָוֶת فله نقاش معجمي حول «ظل الموت» و«الظلمة العميقة»، فلا يحسم هذا الدرس الخلاف قبل مراجعة المعاجم والدراسات. الفقرة القبطية المصدرية تضم أكثر من علامة رقمية داخلية، ولا يجوز مساواتها بآية واحدة.",
        reflection: "لا يَعِد المقطع بأن الطريق يخلو من الوادي، بل يجعل محور الطمأنينة هو حضور الله مع المتكلم داخله.",
        application: {
          prompt: "كيف يغير الانتقال من «هو» إلى «أنت» طريقة الصلاة في هذا العدد؟",
          action: "حوّل العدد إلى صلاة شخصية قصيرة، مع الاحتفاظ بمعنى النص وعدم إضافة وعد لا يقوله."
        },
        sourceRefs: [
          { sourceId: "psalm23-four-witness-extract", path: "bible/data/research/PSALM_23_FOUR_WITNESS_EXTRACT.json", locator: "WLC 23:4; Brenton 22:4; Van Dyck 23:4; Bohairic source paragraph Psalm 22:4", status: "text-extract-verified" },
          { sourceId: "psalm23-lexical-comparison", path: "bible/docs/REHLA_PSALM_23_LEXICAL_COMPARISON_20261207.md", locator: "section 3, unit 4", status: "preliminary-analysis" },
          { sourceId: "bdb-hebrew-lexicon", url: "https://hebrewcollege.edu/wp-content/uploads/2018/10/BDB.pdf#page=2070", scope: "צַלְמָוֶת (H6757), Psalm 23:4", locator: "BDB entry צַלְמָוֶת, original pagination 853b; meanings death-shadow/deep shadow and the alternative deep-darkness reading", status: "lexicon-locator-verified-review-required" },
          { sourceId: "net-psalm-23-notes", url: "https://study.bible.org/byverse/Psalms%2B23?side=studies", scope: "Psalm 23:4, lexical note 13", locator: "NET note contrasts traditional compound shadow of death with צַלְמוּת deep darkness and surveys parallel usages", status: "secondary-lexical-analysis-verified" }
        ],
        review: { status: "lexical-source-checked-not-approved", notes: "تم التحقق من BDB ص 853b ومن ملاحظة NET في مزمور 23:4: القراءة التقليدية ظل الموت، وقراءة الظلمة العميقة. يبقى الخلاف مفتوحًا. يلزم تحليل صرفي ونحوي للشواهد ومراجعة آبائية وليتورجية قبل اعتماد التأمل." }
      },
      {
        id: "psa23-05-06-table-home",
        type: "literary-unit",
        title: "المائدة والخير والسكن",
        reference: { masoretic: "مزمور 23:5-6", septuagint: "مزمور 22:5-6", bohairic: "مزمور 22:5-6 source records" },
        information: "تنتقل الصور من الراعي إلى المضيف الذي يهيئ مائدة ويدهن الرأس، ثم إلى الخير والرحمة والسكن في بيت الرب.",
        explanation: "تجمع الوحدة بين صورة الضيافة وصورة السكن الدائم. وتحتاج عبارة الكأس في Brenton، وكذلك مقابلات الخير والرحمة في اليوناني والقبطي، إلى دراسة لفظية مستقلة؛ لا يكفي نقل صياغة فان دايك إلى بقية الشواهد.",
        reflection: "ينتهي المزمور بصورة علاقة مستمرة: الخير والرحمة يرافقان المتكلم، وبيت الرب هو جهة السكن والرجاء.",
        application: {
          prompt: "ما الفرق بين أن ترى عطايا الله أحداثًا منفصلة وأن تقرأها داخل علاقة مستمرة معه؟",
          action: "اذكر في صلاتك عطية واحدة، ثم اربط الشكر بها بمعنى الرحمة والسكن في ختام المزمور."
        },
        sourceRefs: [
          { sourceId: "psalm23-four-witness-extract", path: "bible/data/research/PSALM_23_FOUR_WITNESS_EXTRACT.json", locator: "WLC 23:5-6; Brenton 22:5-6; Van Dyck 23:5-6; Bohairic source records 22:5-6", status: "text-extract-verified" },
          { sourceId: "psalm23-lexical-comparison", path: "bible/docs/REHLA_PSALM_23_LEXICAL_COMPARISON_20261207.md", locator: "section 3, units 5-6", status: "preliminary-analysis" },
          { sourceId: "hesed-bdb-entry", url: "https://lemma.gebible.app/w/H2617?book=psalms", scope: "חֶסֶד (H2617), especially Psalm 23:6", locator: "BDB I. goodness/kindness/faithfulness; cross-reference to טוב וחסד in Psalm 23:6", status: "lexicon-locator-verified-review-required" },
          { sourceId: "net-psalm-23-notes", url: "https://www.biblegateway.com/passage/?search=psalm+23%3A6&version=NET", scope: "Psalm 23:6, NET lexical footnote", locator: "Footnote on חֶסֶד: action benefiting the recipient within a deep and enduring commitment", status: "secondary-lexical-analysis-verified" },
          { sourceId: "crum-coptic-dictionary", url: "https://remnqymi.com/crum/275.html", scope: "Bohairic ⲛⲉϩ in Psalm 22:5 source paragraph", locator: "Crum, A Coptic Dictionary, p. 240b, entry ⲛⲉϩ: oil; Bohairic form and attestations", status: "lexicon-locator-verified-review-required" }
        ],
        review: { status: "lexical-source-checked-not-approved", notes: "تم التحقق من BDB للفظ חֶסֶד ومن NET في مزمور 23:6، ومن Crum ص 240b للفظ البحيري ⲛⲉϩ بمعنى الزيت. لا يثبت معنى المفردة وحده تحليل تركيب العبارة القبطية. يلزم استكمال النحو اليوناني والقبطي ومراجعة الشواهد الليتورجية والآبائية." }
      }
    ]
  }
};

export function validateRehlaPilot(pilot) {
  const errors = [];
  if (!pilot || !pilot.id || !pilot.bookCode) errors.push("pilot identity is incomplete");
  if (!Array.isArray(pilot.units)) errors.push("pilot units must be an array");
  for (const unit of pilot.units || []) {
    if (!unit.id || !unit.title) errors.push("unit identity is incomplete");
    for (const field of ["information", "explanation", "reflection", "application", "sourceRefs", "review"]) {
      if (unit[field] === undefined || unit[field] === null) errors.push(`${unit.id || "unknown"}: missing ${field}`);
    }
    if (!Array.isArray(unit.sourceRefs) || unit.sourceRefs.length === 0) errors.push(`${unit.id || "unknown"}: sourceRefs required`);
  }
  return { valid: errors.length === 0, errors };
}
