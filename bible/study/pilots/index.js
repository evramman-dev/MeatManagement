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
    scope: "متى 1:1-25 و2:1-23 — الافتتاح وسجل النسب والميلاد والمجوس والهروب والعودة",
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
      },
      {
        id: "mat-01-18-25-birth",
        type: "literary-unit",
        reference: { bookCode: "MAT", chapterStart: 1, verseStart: 18, chapterEnd: 1, verseEnd: 25 },
        title: "ميلاد المسيح: يوسف والطاعة لإعلان الله",
        information: "يروي متى أن مريم كانت مخطوبة ليوسف قبل اجتماعهما، وأن حملها كان من الروح القدس. ثم يذكر تفكير يوسف في إنهاء الخطبة سرًا، وظهور ملاك الرب له في حلم، وتكليفه بأن يأخذ مريم ويسمي المولود يسوع، ويصل ذلك بإعلان عمانوئيل، ثم يذكر تنفيذ يوسف لما أُمر به.",
        explanation: "يتحرك السرد من وضع مريم ويوسف إلى إعلان الملاك، ثم إلى تفسير اسم يسوع وعلاقة الميلاد بنص إشعياء 7:14، وأخيرًا إلى استجابة يوسف. ينبغي التمييز بين ما يرويه متى، وبين طريقة تفسيره للنص النبوي، وبين الشروح الكنسية اللاحقة. لا تحسم هذه الوحدة وحدها كل الأسئلة التاريخية أو اللغوية المتعلقة بلفظ «العذراء» أو سياق إشعياء الأصلي.",
        reflection: "يجمع المقطع بين إعلان الله واستجابة يوسف العملية. فالإيمان هنا لا يبقى فكرة، بل يظهر في قبول المسؤولية وتنفيذ ما فهمه يوسف من الرسالة.",
        application: {
          prompt: "ما الخطوة التي اتخذها يوسف بعد أن فهم الرسالة، وكيف تفرق بين سماع كلمة الله والاستجابة لها؟",
          action: "اقرأ متى 1:18-25، وحدد فعلًا واحدًا قام به يوسف، ثم اكتب استجابة عملية واحدة تناسب ما فهمته من النص دون مساواة ظروفك بظروفه."
        },
        sourceRefs: [
          { sourceId: "tadros-yacoub-malty", scope: "متى 1:18-25", url: "https://st-takla.org/pub_Bible-Interpretations/Holy-Bible-Tafsir-02-New-Testament/Father-Tadros-Yacoub-Malaty/01-Engeel-Matta/Tafseer-Engil-Mata__01-Chapter-01.html", locator: "تقسيم الصفحة: «مريم المخطوبة» ع18، «حلم يوسف» ع19-24، «ميلاد المسيح المبكّر» ع25؛ مواضع الأقسام 4-6", status: "locator-verified-review-required" },
          { sourceId: "antonios-fikry", scope: "متى 1:18-25", url: "https://st-takla.org/pub_Bible-Interpretations/Holy-Bible-Tafsir-02-New-Testament/Father-Antonious-Fekry/01-Engeel-Matta/Tafseer-Engil-Mata__01-Chapter-01.html", locator: "تفسير الإصحاح الأول، الآيات 18-25؛ من آية 18 إلى تنفيذ يوسف في ع25", status: "locator-verified-review-required" },
          { sourceId: "st-mark-new-cairo", scope: "متى 1:18-25", url: "https://st-takla.org/bible/commentary/ar/nt/church-encyclopedia/matthew/chapter-01.html", locator: "تعليقات الإصحاح الأول على الميلاد وموقف يوسف وإعلان الملاك، الآيات 18-25", status: "locator-verified-review-required" }
        ],
        review: {
          status: "source-checked-not-approved",
          notes: "تم التحقق من تقسيم تادرس يعقوب ملطي للآيات 18 و19-24 و25، ومن وجود شرح أنطونيوس فكري للآيات 18-25. تحتاج الوحدة إلى مراجعة مستقلة لسياق إشعياء 7:14 في موضعه التاريخي، وللعلاقة بين النص العبري والسبعينية واقتباس متى، قبل اعتماد أي استنتاج لغوي أو تفسيري."
        }
      }
    ],
    chapterUnits: [
      {
        id: "mat-02-01-06-magi-arrival",
        type: "literary-unit",
        reference: { bookCode: "MAT", chapterStart: 2, verseStart: 1, chapterEnd: 2, verseEnd: 6 },
        title: "المجوس في أورشليم: سؤال الملك وقراءة النبوة",
        information: "يروي متى وصول مجوس من المشرق إلى أورشليم وسؤالهم عن المولود ملك اليهود. يذكر اضطراب هيرودس وأورشليم، واجتماع رؤساء الكهنة والكتبة، وإجابتهم بأن بيت لحم هي موضع الميلاد بحسب ما كُتب بالنبي.",
        explanation: "يجمع السرد بين سؤال المجوس، ورد فعل السلطة، والرجوع إلى نص ميخا 5:2 في تحديد بيت لحم. يميز الدرس بين ما يقوله النص عن المجوس وبين التفاصيل التي أضافتها تقاليد أو تفاسير لاحقة؛ فالنص لا يحدد عددهم ولا أسماءهم ولا يصفهم صراحة بأنهم ملوك.",
        reflection: "يضع المقطع أمام القارئ استجابتين مختلفتين للخبر: باحثون يقطعون الطريق للسؤال عن الملك، وسلطة تنزعج من احتمال منافسة سلطتها. أما معرفة النص النبوي فتحتاج أن تتحول إلى استجابة لا إلى معلومة محفوظة فقط.",
        application: {
          prompt: "كيف يختلف موقف من يبحث عن المسيح عن موقف من يسمع عنه ويكتفي بالمعلومة؟",
          action: "اقرأ متى 2:1-6، ثم اقرأ ميخا 5:2 في سياقه. اكتب ما يذكره متى صراحة، وما لا يذكره عن المجوس."
        },
        sourceRefs: [
          { sourceId: "tadros-matthew-2-coptic-treasures", url: "https://coptic-treasures.com/chapter/matthew-002-tadros-malaty/", scope: "متى 2:1-6", locator: "الأصحاح الثاني، القسم 1 «مجيء المجوس»، الأعداد 1-6", status: "locator-verified-review-required" },
          { sourceId: "antonios-fikry-matthew-2", url: "https://st-takla.org/pub_Bible-Interpretations/Holy-Bible-Tafsir-02-New-Testament/Father-Antonious-Fekry/01-Engeel-Matta/Tafseer-Engil-Mata__01-Chapter-02.html", scope: "متى 2:1-6", locator: "الآيات 1-6، سؤال المجوس وإجابة رؤساء الكهنة والكتبة", status: "locator-verified-review-required" }
        ],
        review: { status: "source-checked-not-approved", notes: "تم التحقق من تقسيم تادرس يعقوب ملطي ومناقشة أنطونيوس فكري. يلزم تدقيق اقتباس ميخا 5:2 في النص العبري والسبعيني، ومراجعة الخلفية التاريخية للمجوس دون تحويل احتمالات التفسير إلى حقائق." }
      },
      {
        id: "mat-02-07-12-magi-worship",
        type: "literary-unit",
        reference: { bookCode: "MAT", chapterStart: 2, verseStart: 7, chapterEnd: 2, verseEnd: 12 },
        title: "سجود المجوس: الهدايا والطريق الآخر",
        information: "يدعو هيرودس المجوس سرًا ويسألهم عن زمن ظهور النجم، ثم يرسلهم إلى بيت لحم. يتبع المجوس النجم حتى موضع الصبي، فيسجدون له ويقدمون هداياهم، ثم يتلقون تحذيرًا في حلم ألا يرجعوا إلى هيرودس، فيعودون إلى بلادهم من طريق آخر.",
        explanation: "تتحول حركة السرد من أورشليم إلى بيت لحم، ومن سؤال المجوس إلى سجودهم. يذكر النص الذهب واللبان والمر، لكنه لا يشرح في هذا الموضع وحده رمزية تفصيلية ثابتة لكل هدية؛ لذلك تُعرض الرموز الروحية بوصفها قراءات تفسيرية منسوبة إلى مصادرها لا باعتبارها تصريحًا مباشرًا من متى.",
        reflection: "تنتهي رحلة المجوس بتغيير الطريق بعد التحذير. يربط النص بين اللقاء والاستجابة، لكنه لا يطلب من القارئ أن يفرض على كل تفصيل رمزية واحدة.",
        application: {
          prompt: "ما الفرق بين أن تقدم للمسيح شيئًا، وأن تسمح للقاء به أن يغير طريقك؟",
          action: "اقرأ متى 2:7-12. سجل الأفعال التي ينسبها النص للمجوس، ثم افصل بينها وبين أي تفسير رمزي تسمعه عن الهدايا."
        },
        sourceRefs: [
          { sourceId: "tadros-matthew-2-coptic-treasures", url: "https://coptic-treasures.com/chapter/matthew-002-tadros-malaty/", scope: "متى 2:7-12", locator: "الأقسام 2 «ثورة هيرودس» و3 «سجود المجوس» و4 «انصراف المجوس»، الأعداد 7-12", status: "locator-verified-review-required" },
          { sourceId: "antonios-fikry-matthew-2", url: "https://st-takla.org/pub_Bible-Interpretations/Holy-Bible-Tafsir-02-New-Testament/Father-Antonious-Fekry/01-Engeel-Matta/Tafseer-Engil-Mata__01-Chapter-02.html", scope: "متى 2:7-12", locator: "الآيات 7-12، سؤال هيرودس وسجود المجوس وانصرافهم", status: "locator-verified-review-required" }
        ],
        review: { status: "source-checked-not-approved", notes: "تم تحديد مواضع الأقسام في تفسير تادرس يعقوب ملطي ومواضع الآيات في تفسير أنطونيوس فكري. يلزم إسناد أي تفسير رمزي للهدايا إلى مصدره، مع إبقاء نص متى منفصلًا عن التأمل." }
      },
      {
        id: "mat-02-13-18-flight",
        type: "literary-unit",
        reference: { bookCode: "MAT", chapterStart: 2, verseStart: 13, chapterEnd: 2, verseEnd: 18 },
        title: "الهروب إلى مصر: حماية الطفل وصرخة بيت لحم",
        information: "بعد انصراف المجوس يظهر ملاك الرب ليوسف في حلم ويأمره أن يأخذ الصبي وأمه إلى مصر. يذكر متى تنفيذ يوسف للأمر، ثم غضب هيرودس وقتله أطفال بيت لحم وما حولها، ويربط بكاء الأمهات بكلمات إرميا النبي.",
        explanation: "يجاور المقطع بين حفظ حياة الطفل يسوع والعنف الذي يصيب أطفال بيت لحم. لا ينبغي أن يحول الشرح مأساة الأطفال إلى تفصيل رمزي يتجاهل ألمها، ولا أن ينسب إلى النص تفسيرًا تاريخيًا يتجاوز ما يصرح به. كما يجب قراءة اقتباس إرميا 31:15 داخل سياقه في إرميا، ثم ملاحظة طريقة متى في توظيفه.",
        reflection: "لا يخفي السرد الألم الواقع على الأبرياء. ويضع أمام القارئ خبر الهروب إلى مصر وصوت البكاء معًا، فلا ينفصل الرجاء في عمل الله عن الاعتراف بوجع الضحايا.",
        application: {
          prompt: "كيف تقرأ خبر الحماية الإلهية في المقطع دون أن تتجاهل بكاء الأمهات وألم الأطفال؟",
          action: "اقرأ متى 2:13-18 ثم إرميا 31:15-17. اكتب ما يقوله كل سياق عن الحزن والرجاء، وتجنب اختزال المأساة في تفسير سريع."
        },
        sourceRefs: [
          { sourceId: "tadros-matthew-2-coptic-treasures", url: "https://coptic-treasures.com/chapter/matthew-002-tadros-malaty/", scope: "متى 2:13-18", locator: "القسم 5 «الهروب إلى مصر» للأعداد 13-15، والقسم 6 «قتل أطفال بيت لحم» للأعداد 16-18", status: "locator-verified-review-required" },
          { sourceId: "antonios-fikry-matthew-2", url: "https://st-takla.org/pub_Bible-Interpretations/Holy-Bible-Tafsir-02-New-Testament/Father-Antonious-Fekry/01-Engeel-Matta/Tafseer-Engil-Mata__01-Chapter-02.html", scope: "متى 2:13-18", locator: "الآيات 13-18، الهروب إلى مصر ومقتل أطفال بيت لحم واقتباس إرميا", status: "locator-verified-review-required" }
        ],
        review: { status: "source-checked-not-approved", notes: "تم التحقق من مواضع تفسير الهروب إلى مصر وقتل أطفال بيت لحم. يلزم فحص إرميا 31:15-17 في سياقه، وتوثيق الخلفية التاريخية لهيرودس ومجزرة الأطفال من مصادر تاريخية مستقلة قبل إضافة أي تفاصيل خارج نص الإنجيل." }
      },
      {
        id: "mat-02-19-23-return",
        type: "literary-unit",
        reference: { bookCode: "MAT", chapterStart: 2, verseStart: 19, chapterEnd: 2, verseEnd: 23 },
        title: "العودة إلى أرض إسرائيل والاستقرار في الناصرة",
        information: "بعد موت هيرودس يظهر ملاك الرب ليوسف في حلم ويأمره بالعودة. يسمع يوسف أن أرخيلاوس يملك على اليهودية فيخاف الذهاب إلى هناك، ثم يتلقى تحذيرًا في حلم وينصرف إلى نواحي الجليل، ويسكن في مدينة الناصرة. ويذكر متى أن ذلك ارتبط بما قيل بالأنبياء إنه سيدعى ناصريًا.",
        explanation: "ينهي الإصحاح سلسلة الانتقالات الجغرافية: مصر، ثم أرض إسرائيل، ثم الجليل والناصرة. يربط متى مكان الإقامة بإتمام ما قيل بالأنبياء. وتحتاج عبارة «ناصريًا» إلى دراسة مستقلة لأن متى لا يسندها هنا إلى اقتباس واحد باسم نبي محدد؛ فلا يصح اختراع نص مباشر أو حسم أصل العبارة دون بحث.",
        reflection: "يتابع يوسف الاستجابة لما يتلقاه من إرشاد في ظروف متغيرة. ويختم متى الإصحاح بمكان نشأة يسوع، مع إبقاء القارئ منتبهًا إلى صلة الأحداث بتاريخ إسرائيل ونصوصه.",
        application: {
          prompt: "ما الذي يلفت انتباهك في تتابع قرارات يوسف، وكيف تفرق بين ما يصرح به النص وما تحتاج إلى بحثه؟",
          action: "اقرأ متى 2:19-23، وحدد انتقالات الأسرة وأسبابها كما يذكرها النص. ثم ضع عبارة «يدعى ناصريًا» في قائمة الأسئلة التي تحتاج مراجعة كتابية وتاريخية."
        },
        sourceRefs: [
          { sourceId: "tadros-matthew-2-coptic-treasures", url: "https://coptic-treasures.com/chapter/matthew-002-tadros-malaty/", scope: "متى 2:19-23", locator: "القسم 7 «العودة إلى الناصرة»، الأعداد 19-23", status: "locator-verified-review-required" },
          { sourceId: "antonios-fikry-matthew-2", url: "https://st-takla.org/pub_Bible-Interpretations/Holy-Bible-Tafsir-02-New-Testament/Father-Antonious-Fekry/01-Engeel-Matta/Tafseer-Engil-Mata__01-Chapter-02.html", scope: "متى 2:19-23", locator: "الآيات 19-23، العودة من مصر والسكن في الناصرة", status: "locator-verified-review-required" }
        ],
        review: { status: "source-checked-not-approved", notes: "مواضع المصادر محددة. عبارة «ناصريًا» تحتاج مقارنة بالنصوص النبوية المقترحة في التفاسير وبالدلالة التاريخية للاسم، دون تقديم فرضية واحدة كأنها محسومة." }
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
          { sourceId: "psalm23-lexical-comparison", path: "bible/docs/REHLA_PSALM_23_LEXICAL_COMPARISON_20261207.md", locator: "sections 2-3", status: "preliminary-analysis" },
          { sourceId: "augustine-psalm-22", url: "https://ancientlibrary.net/augustine-enarrationes-in-psalmos-psalms-179/22/", scope: "Augustine, Enarrationes in Psalmum XXII, verses 1-3", locator: "Latin text, sections [uers. 1]-[uers. 3]; edition PL 36 via Corpus Corporum", status: "patristic-text-locator-verified-review-required" },
          { sourceId: "theodoret-psalm-22", url: "https://catholiclibrary.org/library/view?chunk.id=00000099&docId=/Fathers-Synchronized-EN/Theodoretus_of_Cyrrhus__Interpretatio_in_Psalmos.en.html", scope: "Theodoret, Interpretation on Psalm 22, opening verse", locator: "section 1, opening exposition of «The Lord is my shepherd»", status: "patristic-text-locator-verified-review-required" },
          { sourceId: "coptic-psalm22-liturgical-use", url: "https://copticssc.org/public/uploads/pdfs/Spiritual_Subjects.pdf#page=87", scope: "Coptic Orthodox Sunday School Program, Psalm 22 (23)", locator: "section «Holy Bible Study — The Lord is my Shepherd», page 87; identifies it as a Psalm of the Third Hour", status: "coptic-liturgical-context-verified-review-required" },
          { sourceId: "horner-coptic-altar-consecration-1902", url: "https://www.coptic.org/language/serviceforconsec00hornuoft.pdf#page=31", scope: "Coptic rite for church and altar consecration", locator: "printed page 13, altar consecration rubric; whole Psalm 22 followed by identification «Psalm xxiii (xxii). The Lord is my shepherd»; edition 1902 from Coptic-Arabic manuscript dated 1307", status: "historical-liturgical-witness-verified" }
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
          { sourceId: "net-psalm-23-notes", url: "https://study.bible.org/byverse/Psalms%2B23?side=studies", scope: "Psalm 23:4, lexical note 13", locator: "NET note contrasts traditional compound shadow of death with צַלְמוּת deep darkness and surveys parallel usages", status: "secondary-lexical-analysis-verified" },
          { sourceId: "augustine-psalm-22", url: "https://ancientlibrary.net/augustine-enarrationes-in-psalmos-psalms-179/22/", scope: "Augustine, Enarrationes in Psalmum XXII, verse 4", locator: "Latin text, [uers. 4], interpretation of umbra mortis; edition PL 36 via Corpus Corporum", status: "patristic-text-locator-verified-review-required" },
          { sourceId: "coptic-psalm22-liturgical-use", url: "https://copticssc.org/public/uploads/pdfs/Spiritual_Subjects.pdf#page=87", scope: "Coptic Orthodox Sunday School Program, Psalm 22 (23)", locator: "page 87, Psalm of the Third Hour; source offers modern church educational framing", status: "coptic-liturgical-context-verified-review-required" },
          { sourceId: "horner-coptic-altar-consecration-1902", url: "https://www.coptic.org/language/serviceforconsec00hornuoft.pdf#page=31", scope: "Coptic rite for church and altar consecration", locator: "printed page 13, altar consecration rubric; Psalm xxiii (xxii)", status: "historical-liturgical-witness-verified" }
        ],
        review: { status: "lexical-and-context-sources-checked-not-approved", notes: "تم التحقق من BDB وNET، ومن تفسير أغسطينوس للعدد في Enarrationes in Psalmum XXII، مع وجود شاهد ثيودوريتي افتتاحي للمزمور. يظل خلاف ظل الموت/الظلمة العميقة مفتوحًا. يلزم تحليل صرفي ونحوي للشواهد ومراجعة آبائية تحريرية قبل اعتماد التأمل." }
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
          { sourceId: "crum-coptic-dictionary", url: "https://remnqymi.com/crum/275.html", scope: "Bohairic ⲛⲉϩ in Psalm 22:5 source paragraph", locator: "Crum, A Coptic Dictionary, p. 240b, entry ⲛⲉϩ: oil; Bohairic form and attestations", status: "lexicon-locator-verified-review-required" },
          { sourceId: "augustine-psalm-22", url: "https://ancientlibrary.net/augustine-enarrationes-in-psalmos-psalms-179/22/", scope: "Augustine, Enarrationes in Psalmum XXII, verses 5-6", locator: "Latin text, [uers. 5]-[uers. 6], oil/anointing, cup, mercy and dwelling; edition PL 36 via Corpus Corporum", status: "patristic-text-locator-verified-review-required" },
          { sourceId: "theodoret-psalm-22", url: "https://catholiclibrary.org/library/view?chunk.id=00000099&docId=/Fathers-Synchronized-EN/Theodoretus_of_Cyrrhus__Interpretatio_in_Psalmos.en.html", scope: "Theodoret, Interpretation on Psalm 22, opening verse", locator: "section 1, shepherd and mystical feast in opening exposition", status: "patristic-text-locator-verified-review-required" },
          { sourceId: "coptic-psalm22-liturgical-use", url: "https://copticssc.org/public/uploads/pdfs/Spiritual_Subjects.pdf#page=87", scope: "Coptic Orthodox Sunday School Program, Psalm 22 (23)", locator: "page 87, Psalm of the Third Hour", status: "coptic-liturgical-context-verified-review-required" },
          { sourceId: "horner-coptic-altar-consecration-1902", url: "https://www.coptic.org/language/serviceforconsec00hornuoft.pdf#page=31", scope: "Coptic rite for church and altar consecration", locator: "printed page 13, altar consecration rubric; Psalm xxiii (xxii)", status: "historical-liturgical-witness-verified" }
        ],
        review: { status: "lexical-liturgical-sources-checked-not-approved", notes: "تم التحقق من BDB وNET وCrum ص 240b، ومن تفسير أغسطينوس للأعداد 5-6. كما وُثق استخدام المزمور في الساعة الثالثة وشاهد تاريخي من رتبة تكريس المذبح القبطية. لا يثبت معنى ⲛⲉϩ وحده تحليل العبارة. يلزم استكمال النحو اليوناني والقبطي ومراجعة النص الآبائي في سياقه قبل اعتماد التأمل." }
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
