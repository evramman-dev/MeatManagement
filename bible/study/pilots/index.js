/* Rehla pilot study units.
 * Educational synthesis only. Scripture text stays in the Bible corpus.
 * Every claim carries source pointers and an explicit review state.
 */

export const REHLA_PILOT_VERSION = "0.3.0";

export const REHLA_PILOT_METHOD = {
  sequence: ["information", "explanation", "theologicalMeaning", "languageAnalysis", "background", "crossReferences", "reflection", "application", "sourceRefs"],
  layers: {
    information: "ملاحظة ما يقوله النص دون إدخال تفسير غير مميز",
    explanation: "شرح المعنى في السياق الأدبي والكتابي",
    theologicalMeaning: "الدلالة اللاهوتية عند وجود معالجة موثقة",
    languageAnalysis: "تحليل الكلمات الأصلية عند توافر بيانات لغوية ومراجع",
    background: "الخلفية التاريخية والثقافية والجغرافية عند ثبوتها",
    crossReferences: "الشواهد والروابط الكتابية مع بيان العلاقة",
    reflection: "تأمل نابع من حركة الوحدة الأدبية",
    application: "خطوة عملية مرتبطة بالنص",
    sourceRefs: "المصادر ومواضعها وحالة مراجعتها"
  },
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
    scope: "متى 1:1-25 و2:1-23 و3:1-17 و4:1-25 و5:1-48 — الافتتاح والميلاد والتجربة وبداية الخدمة والموعظة على الجبل حتى ختام الإصحاح الخامس",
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
          { sourceId: "tadros-yacoub-malty-matthew-1-18-25", scope: "متى 1:18-25", url: "https://st-takla.org/pub_Bible-Interpretations/Holy-Bible-Tafsir-02-New-Testament/Father-Tadros-Yacoub-Malaty/01-Engeel-Matta/Tafseer-Engil-Mata__01-Chapter-01.html", locator: "تقسيم الصفحة: «مريم المخطوبة» ع18، «حلم يوسف» ع19-24، «ميلاد المسيح المبكّر» ع25؛ مواضع الأقسام 4-6", status: "locator-verified-review-required" },
          { sourceId: "antonios-fikry-matthew-1-18-25", scope: "متى 1:18-25", url: "https://st-takla.org/pub_Bible-Interpretations/Holy-Bible-Tafsir-02-New-Testament/Father-Antonious-Fekry/01-Engeel-Matta/Tafseer-Engil-Mata__01-Chapter-01.html", locator: "تفسير الإصحاح الأول، الآيات 18-25؛ من آية 18 إلى تنفيذ يوسف في ع25", status: "locator-verified-review-required" },
          { sourceId: "st-mark-new-cairo-matthew-1-18-25", scope: "متى 1:18-25", url: "https://st-takla.org/bible/commentary/ar/nt/church-encyclopedia/matthew/chapter-01.html", locator: "تعليقات الإصحاح الأول على الميلاد وموقف يوسف وإعلان الملاك، الآيات 18-25", status: "locator-verified-review-required" }
        ],
        review: {
          status: "source-checked-not-approved",
          notes: "تم التحقق من تقسيم تادرس يعقوب ملطي للآيات 18 و19-24 و25، ومن وجود شرح أنطونيوس فكري للآيات 18-25. تحتاج الوحدة إلى مراجعة مستقلة لسياق إشعياء 7:14 في موضعه التاريخي، وللعلاقة بين النص العبري والسبعينية واقتباس متى، قبل اعتماد أي استنتاج لغوي أو تفسيري."
        }
      },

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
      },
      {
        id: "mat-03-01-06-john-prepares-way",
        type: "literary-unit",
        reference: { bookCode: "MAT", chapterStart: 3, verseStart: 1, chapterEnd: 3, verseEnd: 6 },
        title: "يوحنا المعمدان: الدعوة إلى التوبة وإعداد الطريق",
        information: "يقدم متى يوحنا المعمدان وهو يكرز في برية اليهودية، داعيًا إلى التوبة لأن ملكوت السماوات قد اقترب. يربط الإنجيلي خدمته بصوت إشعياء الداعي إلى إعداد طريق الرب، ويصف لباس يوحنا وطعامه، ثم يذكر خروج أهل أورشليم واليهودية ومنطقة الأردن إليه واعتمادهم معترفين بخطاياهم.",
        explanation: "يركز المقطع على رسالة يوحنا وموقعه في بداية خدمة يسوع. اقتباس إشعياء 40:3 يُقرأ داخل سياق إشعياء 40:1-11 الذي يبدأ بالتعزية ويتحدث عن إعداد طريق الرب؛ فلا يُختزل إلى شعار منفصل عن سياقه. وتشابه لباس يوحنا مع وصف إيليا في 2 ملوك 1:8 ملاحظة كتابية للمقارنة، لا تصريحًا من متى بأن يوحنا هو إيليا حرفيًا. كما يجب التمييز بين معمودية يوحنا المرتبطة بدعوة التوبة وبين المعمودية المسيحية كما تشرحها التقاليد الكنسية.",
        reflection: "تبدأ الرسالة بإعداد الطريق والتوبة، لا بمجرد انتظار حدث جديد. ويعرض النص اعتراف الناس بخطاياهم بوصفه جزءًا من استجابتهم لنداء يوحنا.",
        application: {
          prompt: "ما الذي يعنيه إعداد الطريق للرب في ضوء دعوة يوحنا إلى التوبة؟",
          action: "اقرأ متى 3:1-6 ثم إشعياء 40:1-11. اكتب فرقًا واحدًا بين معنى النص في سياقه الأصلي وطريقة توظيف متى له، وحدد خطوة توبة عملية دون تحويلها إلى حكم على الآخرين."
        },
        sourceRefs: [
          { sourceId: "tadros-matthew-3-coptic-treasures", url: "https://coptic-treasures.com/chapter/matthew-003-tadros-malaty/", scope: "متى 3:1-6", locator: "الأصحاح الثالث، القسم 1 «سابق الملك»، الأعداد 1-6", status: "locator-verified-review-required" },
          { sourceId: "antonios-fikry-matthew-3", url: "https://st-takla.org/pub_Bible-Interpretations/Holy-Bible-Tafsir-02-New-Testament/Father-Antonious-Fekry/01-Engeel-Matta/Tafseer-Engil-Mata__01-Chapter-03.html", scope: "متى 3:1-6", locator: "شرح متى 3، الآيات 1-6، يوحنا المعمدان واقتباس إشعياء واعتماد الجموع", status: "locator-verified-review-required" },
          { sourceId: "biblical-context-matthew-3", url: "https://www.biblegateway.com/passage/?search=Isaiah%2040%3A1-11%3B%20Malachi%203%3A1%3B%204%3A5-6%3B%202%20Kings%201%3A8&version=NKJV", scope: "إشعياء 40:1-11؛ ملاخي 3:1 و4:5-6؛ 2 ملوك 1:8", locator: "النصوص الكتابية المتوازية: سياق التعزية وإعداد الطريق، رسول الرب، صورة إيليا ولباسه", status: "scripture-context-reference-review-required" }
        ],
        review: { status: "source-checked-not-approved", notes: "تم فتح مواضع تادرس يعقوب ملطي وأنطونيوس فكري للإصحاح الثالث. يلزم تدقيق اقتباس إشعياء 40:3 في العبري والسبعينية، ومقارنة ملاخي 3:1 و4:5-6، وعدم تحويل التشابه مع 2 ملوك 1:8 إلى تطابق تاريخي محسوم. يلزم كذلك فصل شرح معمودية يوحنا عن التعليم الكنسي اللاحق عن سر المعمودية." }
      },
      {
        id: "mat-03-07-12-call-to-fruit",
        type: "literary-unit",
        reference: { bookCode: "MAT", chapterStart: 3, verseStart: 7, chapterEnd: 3, verseEnd: 12 },
        title: "ثمر التوبة ودينونة الآتي",
        information: "يخاطب يوحنا كثيرين من الفريسيين والصدوقيين القادمين إلى معموديته، وينذرهم من الاتكال على الانتساب إلى إبراهيم، ويدعوهم إلى إظهار ثمر يليق بالتوبة. ثم يستخدم صور الفأس الموضوعة على أصل الشجر، والآتي الأقوى منه الذي يعمد بالروح القدس ونار، والذي يحمل المذراة لينقي بيدره.",
        explanation: "ينقل المقطع التركيز من إعلان قرب الملكوت إلى صدق الاستجابة له. يرفض يوحنا الاكتفاء بالانتساب العائلي إلى إبراهيم دون ثمر، ويستخدم صورًا نبوية للدينونة والتمييز. لا ينبغي أن يُفهم وصف الفريسيين والصدوقيين على أنه حكم على كل فرد ينتمي إلى أي منهما، ولا أن تُفسر «النار» بمعنى واحد دون مراجعة السياق ومقارنة صور النار في الكتاب. كما لا يُختزل التحذير إلى تهديد منفصل عن دعوة التوبة وإثمارها.",
        reflection: "يربط يوحنا التوبة بما يظهر في الحياة، لا بمجرد إعلان الانتماء أو سماع النداء. وتضع الصور الختامية القارئ أمام جدية الاستجابة للآتي.",
        application: {
          prompt: "ما الفرق بين أن تقول إنك تائب وأن يظهر ثمر التوبة في تصرفاتك؟",
          action: "اقرأ متى 3:7-12، واختر علاقة أو عادة واحدة تحتاج إلى مراجعة. اكتب فعلًا محددًا يمكن أن يكون ثمرة توبة، مع تجنب استخدام النص لإدانة جماعة أخرى."
        },
        sourceRefs: [
          { sourceId: "tadros-matthew-3-coptic-treasures", url: "https://coptic-treasures.com/chapter/matthew-003-tadros-malaty/", scope: "متى 3:7-12", locator: "الأصحاح الثالث، القسم 2 «تهيئة الطريق»، الأعداد 7-12", status: "locator-verified-review-required" },
          { sourceId: "antonios-fikry-matthew-3", url: "https://st-takla.org/pub_Bible-Interpretations/Holy-Bible-Tafsir-02-New-Testament/Father-Antonious-Fekry/01-Engeel-Matta/Tafseer-Engil-Mata__01-Chapter-03.html", scope: "متى 3:7-12", locator: "شرح متى 3، الآيات 7-12، الفريسيون والصدوقيون والثمر والفأس والمذراة", status: "locator-verified-review-required" },
          { sourceId: "biblical-context-matthew-3", url: "https://www.biblegateway.com/passage/?search=Genesis%2017%3A4-8%3B%20Deuteronomy%2010%3A16%3B%20Isaiah%201%3A16-20%3B%20Malachi%203%3A2-3&version=NKJV", scope: "تكوين 17:4-8؛ تثنية 10:16؛ إشعياء 1:16-20؛ ملاخي 3:2-3", locator: "العهد لإبراهيم، صورة ختان القلب، دعوة التوبة العملية، وصورة التنقية", status: "scripture-context-reference-review-required" }
        ],
        review: { status: "source-checked-not-approved", notes: "مواضع الشرح محددة. يلزم مراجعة خلفية الفريسيين والصدوقيين دون تعميم، ودراسة استعمال «ثمر التوبة» وصور الفأس والنار والمذراة في سياقها الكتابي. لا تحسم الوحدة دلالة «النار» قبل مقارنة الشواهد والتفاسير." }
      },
      {
        id: "mat-03-13-17-jesus-baptism",
        type: "literary-unit",
        reference: { bookCode: "MAT", chapterStart: 3, verseStart: 13, chapterEnd: 3, verseEnd: 17 },
        title: "معمودية يسوع: إتمام البر وإعلان الابن",
        information: "يأتي يسوع من الجليل إلى الأردن ليعتمد من يوحنا. يعترض يوحنا أولًا، فيجيبه يسوع بأن السماح الآن يليق بهما لإكمال كل بر. وبعد المعمودية تنفتح السماوات، ويرى يسوع روح الله نازلًا مثل حمامة وآتيًا عليه، ويأتي صوت من السماوات يعلن أنه الابن الحبيب الذي به سُر.",
        explanation: "يركز السرد على مبادرة يسوع إلى المعمودية، وحوار «إكمال كل بر»، ثم العلامات الثلاث في المشهد: يسوع، والروح النازل، والصوت السماوي. يقرأ التقليد المسيحي المشهد إعلانًا للثالوث، لكن ينبغي أولًا وصف عناصر النص كما وردت، ثم عرض القراءة اللاهوتية بوصفها تفسيرًا كنسيًا. ويمكن مقارنة الصوت السماوي بمزمور 2:7 وإشعياء 42:1، مع إبقاء طبيعة الصلة بينهما وبين صياغة متى موضع دراسة لا اقتباسًا حرفيًا مفترضًا.",
        reflection: "لا يقدم النص بداية خدمة يسوع كإعلان قوة منفصل عن الاتضاع والطاعة. ويضع عبارة «هذا هو ابني الحبيب» في قلب المشهد، قبل انتقال الرواية إلى التجربة والخدمة.",
        application: {
          prompt: "كيف يجمع المشهد بين الاتضاع وإعلان هوية يسوع، وما الذي يتغير عندما تقرأ الحدث في ضوء ما يسبقه وما يتبعه؟",
          action: "اقرأ متى 3:13-17، ثم قارن مزمور 2:7 وإشعياء 42:1. دوّن ما يقوله متى صراحة، وما تعرضه المقارنة الكتابية من صلات تحتاج تفسيرًا."
        },
        sourceRefs: [
          { sourceId: "tadros-matthew-3-coptic-treasures", url: "https://coptic-treasures.com/chapter/matthew-003-tadros-malaty/", scope: "متى 3:13-17", locator: "الأصحاح الثالث، القسم 3 «عماد المسيح»، الأعداد 13-17", status: "locator-verified-review-required" },
          { sourceId: "antonios-fikry-matthew-3", url: "https://st-takla.org/pub_Bible-Interpretations/Holy-Bible-Tafsir-02-New-Testament/Father-Antonious-Fekry/01-Engeel-Matta/Tafseer-Engil-Mata__01-Chapter-03.html", scope: "متى 3:13-17", locator: "شرح متى 3، الآيات 13-17، حوار يوحنا ويسوع وانفتاح السماوات", status: "locator-verified-review-required" },
          { sourceId: "biblical-context-matthew-3", url: "https://www.biblegateway.com/passage/?search=Psalm%202%3A7%3B%20Isaiah%2042%3A1%3B%20Mark%201%3A9-11%3B%20Luke%203%3A21-22%3B%20John%201%3A29-34&version=NKJV", scope: "مزمور 2:7؛ إشعياء 42:1؛ مرقس 1:9-11؛ لوقا 3:21-22؛ يوحنا 1:29-34", locator: "نصوص المقارنة لإعلان الابن والعبد المختار وروايات العماد في الأناجيل", status: "scripture-context-reference-review-required" }
        ],
        review: { status: "source-checked-not-approved", notes: "تم تحديد مواضع تادرس يعقوب ملطي وأنطونيوس فكري. يلزم تحليل عبارة «نكمّل كل بر» في سياق متى، ومقارنة صياغة الصوت السماوي بمزمور 2:7 وإشعياء 42:1، وفصل الوصف السردي عن التفسير الثالوثي والشرح الأسراري اللاحق." }
      },
      {
        id: "mat-04-01-11-temptation",
        type: "literary-unit",
        reference: {
          bookCode: "MAT",
          chapterStart: 4,
          verseStart: 1,
          chapterEnd: 4,
          verseEnd: 11
        },
        title: "تجربة يسوع والانتصار بكلمة الله",
        information: "يقود الروح يسوع إلى البرية، حيث يصوم أربعين يومًا وأربعين ليلة ثم يجوع. يواجه ثلاث تجارب تتعلق بتحويل الحجارة إلى خبز، وإلقاء نفسه من جناح الهيكل، وقبول ممالك العالم مقابل السجود للمجرّب. يرد يسوع في كل مرة بنص كتابي، ثم يتركه إبليس وتأتي ملائكة تخدمه.",
        explanation: "يعرض متى التجارب الثلاث في ترتيب يختلف عن ترتيب لوقا، ويجعل إجابات يسوع مرتبطة بنصوص من تثنية 8:3 و6:16 و6:13. يجب قراءة هذه الاقتباسات في سياق خطاب موسى عن البرية والعهد والعبادة، لا باعتبارها عبارات منفصلة. كما ينبغي التمييز بين رواية متى وتفاصيل لوقا، وعدم تحويل التجربة إلى وصفة آلية تضمن غياب الألم أو المرض.",
        reflection: "تظهر استجابة يسوع ارتباط الثقة بالله بالطاعة لكلمته، ورفض تحويل البنوة إلى استعراض أو استخدام السلطة لتحقيق مصلحة ذاتية.",
        application: {
          prompt: "ما الذي تكشفه إجابات يسوع عن الثقة بالله وعن طريقة استخدام النص الكتابي؟",
          action: "اقرأ متى 4:1-11 ثم تثنية 6 و8. سجّل كل اقتباس كتابي، وحدد معناه في سياقه الأول قبل ملاحظة طريقة استخدام متى له."
        },
        sourceRefs: [
          {
            sourceId: "tadros-matthew-4-coptic-treasures",
            url: "https://coptic-treasures.com/chapter/matthew-004-tadros-malaty/",
            scope: "متى 4:1-11",
            locator: "الأعداد 1-11، قسم «التجربة»؛ مع تفصيل التجارب الثلاث والردود الكتابية",
            status: "locator-verified-review-required"
          },
          {
            sourceId: "antonios-fikry-matthew-4-coptic-treasures",
            url: "https://coptic-treasures.com/chapter/matthew-004-antonios-fekry/",
            scope: "متى 4:1-11",
            locator: "الأصحاح الرابع، «تجربة المسيح»؛ الشرح المتتابع للآيات 1-11، مع تقسيم التجارب الثلاث",
            status: "locator-verified-review-required"
          },
          {
            sourceId: "biblical-context-matthew-4",
            url: "https://www.biblegateway.com/passage/?search=Deuteronomy%208%3A1-3%3B%206%3A10-16%3B%20Isaiah%209%3A1-2%3B%20Psalm%2091%3A11-12%3B%20Mark%201%3A12-20%3B%20Luke%204%3A1-15%3B%20Luke%205%3A1-11&version=NKJV",
            scope: "تثنية 8:1-3؛ 6:10-16؛ مزمور 91:11-12؛ مرقس 1:12-13؛ لوقا 4:1-13",
            locator: "المواضع الكتابية المقارنة المسجلة بحسب الوحدة؛ يجب مراجعة كل إحالة في سياقها",
            status: "scripture-context-reference-review-required"
          }
        ],
        review: {
          status: "source-checked-not-approved",
          notes: "يلزم التحقق من ترتيب التجارب واختلاف روايتي متى ولوقا، ومن سياق تثنية 6 و8. لا تُستخدم مزمور 91 لتقرير أن الوعد بالحفظ يبرر تعريض النفس للخطر. لا يُختزل الصوم إلى ضمان آلي للنصرة أو سبب وحيد لكل تجربة."
        }
      },
      {
        id: "mat-04-12-17-galilee-light",
        type: "literary-unit",
        reference: {
          bookCode: "MAT",
          chapterStart: 4,
          verseStart: 12,
          chapterEnd: 4,
          verseEnd: 17
        },
        title: "بداية الخدمة في الجليل والنور في الظلمة",
        information: "بعد سماع يسوع خبر تسليم يوحنا، ينصرف إلى الجليل، ويترك الناصرة ليسكن في كفرناحوم الواقعة في تخوم زبولون ونفتاليم. يربط متى انتقاله باقتباس إشعياء عن الشعب الجالس في الظلمة ورؤية نور عظيم. ومنذ ذلك الوقت يبدأ يسوع يكرز بالتوبة لأن ملكوت السماوات قد اقترب.",
        explanation: "يجمع المقطع بين حدث جغرافي وبداية إعلان يسوع، ثم يفسره متى من خلال إشعياء 8:23–9:2 بحسب ترقيم شائع، مع اختلاف ترقيم الإصحاح بين الطبعات. يجب فحص النص العبري والسبعينية وصياغة متى قبل تقرير طبيعة الاقتباس. ولا ينبغي تحميل أسماء الأماكن أو عبارة «جليل الأمم» تفاصيل ديموغرافية قاطعة من دون مصدر تاريخي مستقل.",
        reflection: "يقدم النص انتقال يسوع إلى الجليل بوصفه بداية ظهور النور وإعلان اقتراب الملكوت، ويربط الدعوة إلى التوبة بمركز خدمته.",
        application: {
          prompt: "كيف يربط متى بين المكان الذي بدأ فيه يسوع خدمته وبين صورة النور في إشعياء؟",
          action: "اقرأ متى 4:12-17 وإشعياء 8:23–9:2 في ترجمتين. دوّن أوجه التشابه والاختلاف، ثم اكتب معنى دعوة التوبة كما يظهر في المقطع."
        },
        sourceRefs: [
          {
            sourceId: "tadros-matthew-4-coptic-treasures",
            url: "https://coptic-treasures.com/chapter/matthew-004-tadros-malaty/",
            scope: "متى 4:12-17",
            locator: "الأعداد 12-17، قسم «انصرافه إلى الجليل» وشرح اقتباس إشعياء",
            status: "locator-verified-review-required"
          },
          {
            sourceId: "antonios-fikry-matthew-4-coptic-treasures",
            url: "https://coptic-treasures.com/chapter/matthew-004-antonios-fekry/",
            scope: "متى 4:12-17",
            locator: "الأصحاح الرابع، شرح متى 4:12-17 وبداية خدمة المسيح في الجليل",
            status: "locator-verified-review-required"
          },
          {
            sourceId: "biblical-context-matthew-4",
            url: "https://www.biblegateway.com/passage/?search=Deuteronomy%208%3A1-3%3B%206%3A10-16%3B%20Isaiah%209%3A1-2%3B%20Psalm%2091%3A11-12%3B%20Mark%201%3A12-20%3B%20Luke%204%3A1-15%3B%20Luke%205%3A1-11&version=NKJV",
            scope: "إشعياء 8:23–9:2؛ مرقس 1:14-15؛ لوقا 4:14-21",
            locator: "المواضع الكتابية المقارنة المسجلة بحسب الوحدة؛ يجب مراجعة كل إحالة في سياقها",
            status: "scripture-context-reference-review-required"
          }
        ],
        review: {
          status: "source-checked-not-approved",
          notes: "يلزم ضبط اختلاف ترقيم إشعياء بين الطبعات، ومقارنة النص العبري والسبعينية وصياغة متى. لا تعتمد الوحدة معلومات جغرافية أو سكانية من تفسير قديم دون تحقق تاريخي."
        }
      },
      {
        id: "mat-04-18-22-first-disciples",
        type: "literary-unit",
        reference: {
          bookCode: "MAT",
          chapterStart: 4,
          verseStart: 18,
          chapterEnd: 4,
          verseEnd: 22
        },
        title: "دعوة الصيادين واتباع يسوع",
        information: "يمشي يسوع عند بحر الجليل فيرى سمعان المدعو بطرس وأندراوس يلقيان شبكة في البحر، فيدعوهما إلى اتباعه ويعدهما بأن يجعلهما صيادي الناس. فيتركان الشباك ويتبعانه. ثم يرى يعقوب بن زبدي ويوحنا مع أبيهما في السفينة، فيدعوهما، فيتركان السفينة وأباهما ويتبعانه.",
        explanation: "يركز السرد على مبادرة يسوع وعلى استجابة التلاميذ الفورية. ويجب قراءة هذا المقطع إلى جوار مرقس 1:16-20 ولوقا 5:1-11 مع الانتباه إلى اختلاف التفاصيل والسياق، وعدم دمج الروايات في قصة واحدة أو افتراض أن كل إنجيلي يصف اللحظة نفسها بالطريقة ذاتها. عبارة «صيادي الناس» صورة دعوة ورسالة، ولا ينبغي تحويلها إلى تبرير للإكراه أو التعامل مع الناس كأهداف.",
        reflection: "يضع النص الاستجابة للدعوة في صورة اتباع عملي يغيّر الأولويات ويبدأ مسارًا من التعلم والخدمة.",
        application: {
          prompt: "ما الذي يبرزه متى في سرعة استجابة الصيادين، وما الذي لا يخبرنا به النص عن تفاصيل حياتهم السابقة؟",
          action: "قارن متى 4:18-22 بمرقس 1:16-20 ولوقا 5:1-11. اكتب نقطتين مشتركتين واختلافًا واحدًا دون دمج الروايات."
        },
        sourceRefs: [
          {
            sourceId: "tadros-matthew-4-coptic-treasures",
            url: "https://coptic-treasures.com/chapter/matthew-004-tadros-malaty/",
            scope: "متى 4:18-22",
            locator: "الأعداد 18-22، قسم «دعوة التلاميذ»",
            status: "locator-verified-review-required"
          },
          {
            sourceId: "antonios-fikry-matthew-4-coptic-treasures",
            url: "https://coptic-treasures.com/chapter/matthew-004-antonios-fekry/",
            scope: "متى 4:18-22",
            locator: "الأصحاح الرابع، شرح دعوة التلاميذ في الآيات 18-22",
            status: "locator-verified-review-required"
          },
          {
            sourceId: "biblical-context-matthew-4",
            url: "https://www.biblegateway.com/passage/?search=Deuteronomy%208%3A1-3%3B%206%3A10-16%3B%20Isaiah%209%3A1-2%3B%20Psalm%2091%3A11-12%3B%20Mark%201%3A12-20%3B%20Luke%204%3A1-15%3B%20Luke%205%3A1-11&version=NKJV",
            scope: "مرقس 1:16-20؛ لوقا 5:1-11؛ يوحنا 1:35-42",
            locator: "المواضع الكتابية المقارنة المسجلة بحسب الوحدة؛ يجب مراجعة كل إحالة في سياقها",
            status: "scripture-context-reference-review-required"
          }
        ],
        review: {
          status: "source-checked-not-approved",
          notes: "توجد اختلافات سردية بين الأناجيل في مشاهد الدعوة الأولى والصيد العجيب. لا تدمجها ولا تقرر تسلسلًا زمنيًا تفصيليًا من دون دراسة مستقلة. لا تُنسب تفاصيل دعوة أندراوس في يوحنا إلى مشهد متى."
        }
      },
      {
        id: "mat-04-23-25-teaching-healing",
        type: "literary-unit",
        reference: {
          bookCode: "MAT",
          chapterStart: 4,
          verseStart: 23,
          chapterEnd: 4,
          verseEnd: 25
        },
        title: "تعليم الملكوت والكرازة والشفاء",
        information: "يجول يسوع في كل الجليل يعلم في مجامعهم ويكرز ببشارة الملكوت ويشفي كل مرض وكل ضعف في الشعب. ينتشر خبره في سورية، فيأتون إليه بمرضى ومتألمين وممسوسين ومصروعين ومفلوجين فيشفيهم. وتتسع الجموع القادمة من الجليل والعشر المدن وأورشليم واليهودية ومن عبر الأردن.",
        explanation: "يلخص المقطع نطاق خدمة يسوع في ثلاثة أفعال مترابطة: التعليم والكرازة والشفاء. ويهيئ هذا الملخص للخطاب الطويل في الإصحاحات التالية. يجب الحفاظ على وصف النص دون تحويل قائمة الأمراض القديمة إلى تشخيصات طبية حديثة، ودون اختزال الشفاء الجسدي إلى رمز روحي فقط أو الادعاء بأن كل مريض سيُشفى بالطريقة نفسها.",
        reflection: "يجمع النص بين إعلان الملكوت والاقتراب من المتألمين، فلا يعرض الخدمة تعليمًا مجردًا ولا شفاءً منفصلًا عن الرسالة.",
        application: {
          prompt: "كيف يربط متى بين تعليم يسوع وإعلانه للملكوت وشفائه للمتألمين؟",
          action: "اقرأ متى 4:23-25 ثم راجع متى 9:35. استخرج أفعال الخدمة الثلاثة، واكتب كيف يحافظ الدرس على حضور المرضى وكرامتهم داخل القراءة."
        },
        sourceRefs: [
          {
            sourceId: "tadros-matthew-4-coptic-treasures",
            url: "https://coptic-treasures.com/chapter/matthew-004-tadros-malaty/",
            scope: "متى 4:23-25",
            locator: "الأعداد 23-25، قسم «الكرازة والعمل»",
            status: "locator-verified-review-required"
          },
          {
            sourceId: "antonios-fikry-matthew-4-coptic-treasures",
            url: "https://coptic-treasures.com/chapter/matthew-004-antonios-fekry/",
            scope: "متى 4:23-25",
            locator: "الأصحاح الرابع، خاتمة الإصحاح عن التعليم والكرازة والشفاء",
            status: "locator-verified-review-required"
          },
          {
            sourceId: "biblical-context-matthew-4",
            url: "https://www.biblegateway.com/passage/?search=Deuteronomy%208%3A1-3%3B%206%3A10-16%3B%20Isaiah%209%3A1-2%3B%20Psalm%2091%3A11-12%3B%20Mark%201%3A12-20%3B%20Luke%204%3A1-15%3B%20Luke%205%3A1-11&version=NKJV",
            scope: "متى 9:35؛ لوقا 4:16-21؛ إشعياء 35:5-6",
            locator: "المواضع الكتابية المقارنة المسجلة بحسب الوحدة؛ يجب مراجعة كل إحالة في سياقها",
            status: "scripture-context-reference-review-required"
          }
        ],
        review: {
          status: "source-checked-not-approved",
          notes: "لا تُحوّل أسماء الأمراض القديمة إلى تشخيصات حديثة دون دراسة تاريخ الطب واللغة. لا تُقدّم الشفاء باعتباره وعدًا فرديًا مضمونًا لكل قارئ، ولا تختزل معاناة المرضى إلى استعارة روحية."
        }
      },
      {
        id: "mat-05-01-12-beatitudes",
        type: "literary-unit",
        reference: { bookCode: "MAT", chapterStart: 5, verseStart: 1, chapterEnd: 5, verseEnd: 12 },
        title: "التطويبات: ملامح حياة الملكوت",
        information: "يبدأ يسوع تعليمه بإعلان التطويبات. يذكر متى المساكين بالروح، والحزانى، والودعاء، والجياع والعطاش إلى البر، والرحماء، وأنقياء القلب، وصانعي السلام، والمضطهدين من أجل البر، ثم يربط التطويب بالاضطهاد من أجله.",
        explanation: "لا يقدم النص قائمة صفات منفصلة أو شروطًا حسابية لاكتساب البركة. تتتابع التطويبات لتصف اتجاه حياة التلميذ وعلاقته بالله وبالآخرين، وتربط حالات الضعف والاحتياج برجاء ملكوت السماوات. يجب قراءة كل تطويبة في عبارتها، وعدم اختزال «المساكين بالروح» في الفقر المادي أو تحويل الوعد إلى ضمان للراحة الزمنية.",
        reflection: "يفتتح يسوع الموعظة لا بمدح القوة أو الاكتفاء، بل بإعلان البركة لمن يطلبون الله ويصنعون الرحمة والسلام ويثبتون في البر.",
        application: {
          prompt: "أي تطويبة تكشف احتياجًا حاضرًا في حياتك، وأي تطويبة تدعوك إلى فعل تجاه شخص آخر؟",
          action: "اقرأ متى 5:3-12 ببطء. اكتب عبارة واحدة تحتاج إلى فهم أعمق، ثم اختر ممارسة واحدة مرتبطة بها خلال يومك."
        },
        sourceRefs: [
          { sourceId: "tadros-matthew-5-coptic-treasures", scope: "متى 5:3-12", url: "https://coptic-treasures.com/chapter/matthew-005-tadros-malaty/", locator: "الأصحاح الخامس، القسم 2 «التطويبات»، الأعداد 3-12", status: "locator-verified-review-required" },
          { sourceId: "antonios-fikry-matthew-5-coptic-treasures", scope: "متى 5:3-12", url: "https://coptic-treasures.com/chapter/matthew-005-antonios-fekry/", locator: "الأصحاح الخامس، شرح متى 5:1-12، وبخاصة الأعداد 3-12", status: "locator-verified-review-required" },
          { sourceId: "biblical-context-matthew-5", scope: "موازيات التطويبات وسياق البر والرحمة", url: "https://www.biblegateway.com/passage/?search=Luke%206%3A20-23%3B%20Isaiah%2061%3A1-3%3B%20Psalm%2037%3A11&version=NKJV", locator: "لوقا 6:20-23؛ إشعياء 61:1-3؛ مزمور 37:11. تُقارن الصياغات دون افتراض التطابق الكامل بين متى ولوقا", status: "scripture-locator-verified-review-required" }
        ],
        review: { status: "source-checked-not-approved", notes: "تم التحقق من تقسيم تادرس يعقوب ملطي للتطويبات ومن موضع شرح أنطونيوس فكري. يلزم تدقيق كل تطويبة في سياقها ومراجعة أي إحالة آبائية قبل اعتماد الوحدة. لا تُعرض التأملات باعتبارها اقتباسات من المراجع." }
      },
      {
        id: "mat-05-13-16-salt-light",
        type: "literary-unit",
        reference: { bookCode: "MAT", chapterStart: 5, verseStart: 13, chapterEnd: 5, verseEnd: 16 },
        title: "الملح والنور: شهادة التلميذ",
        information: "يستخدم يسوع صورتَي الملح والنور ليصف أثر التلاميذ. يتحدث عن الملح الذي يفقد ملوحته، وعن السراج الذي يوضع على المنارة، ثم يربط ظهور الأعمال الصالحة بتمجيد الآب الذي في السماوات.",
        explanation: "تنتقل الموعظة من وصف ملامح التلميذ في التطويبات إلى أثر حياته أمام الناس. لا يحدد النص هنا تركيبًا كيميائيًا للملح ولا يشرح كل تفاصيل الصورة؛ لذلك لا ينبغي بناء تفسير علمي أو تاريخي جازم على العبارة وحدها. كما أن الغاية التي يذكرها النص ليست تمجيد التلميذ، بل تمجيد الآب.",
        reflection: "الشهادة في هذا المقطع لا تنفصل عن الحياة. ما يراه الآخرون من أعمال التلميذ ينبغي أن يقود النظر إلى الآب لا إلى طلب المجد الشخصي.",
        application: {
          prompt: "ما العمل الصالح الذي تستطيع أن تقوم به دون أن تجعل انتباه الناس أو مدحهم هو الهدف؟",
          action: "اقرأ متى 5:13-16. اختر عملًا واحدًا لخدمة شخص قريب، ونفذه دون انتظار تقدير."
        },
        sourceRefs: [
          { sourceId: "tadros-matthew-5-coptic-treasures", scope: "متى 5:13-16", url: "https://coptic-treasures.com/chapter/matthew-005-tadros-malaty/", locator: "الأصحاح الخامس، القسم 3 «رسالة المسيحي»، الأعداد 13-16", status: "locator-verified-review-required" },
          { sourceId: "antonios-fikry-matthew-5-coptic-treasures", scope: "متى 5:13-16", url: "https://coptic-treasures.com/chapter/matthew-005-antonios-fekry/", locator: "الأصحاح الخامس، شرح متى 5:13-16، صور الملح والنور والأعمال الصالحة", status: "locator-verified-review-required" }
        ],
        review: { status: "source-checked-not-approved", notes: "مواضع القسم والآيات متحققة. يلزم فحص خلفية صور الملح والسراج من مصدر تاريخي مستقل قبل اعتماد أي تفصيل ثقافي، مع إبقاء غاية الأعمال الصالحة كما يصرح بها النص." }
      },
      {
        id: "mat-05-17-20-law-fulfillment",
        type: "literary-unit",
        reference: { bookCode: "MAT", chapterStart: 5, verseStart: 17, chapterEnd: 5, verseEnd: 20 },
        title: "إتمام الناموس والأنبياء",
        information: "يصرح يسوع أنه لم يأت لينقض الناموس أو الأنبياء بل ليكمل، ويتحدث عن ثبات كلمة الله، ثم يدعو إلى بر يفوق بر الكتبة والفريسيين.",
        explanation: "يضع المقطع تعليم يسوع في علاقة مباشرة بالناموس والأنبياء. لفظ «أكمل» يحتاج إلى قراءة داخل سياق متى كله، ولا يصح تفسيره هنا على أنه إلغاء بسيط للشريعة أو إبقاء حرفي منفصل عن بقية العظة. يشرح السياق التالي كيف ينتقل يسوع من ذكر الوصية إلى كشف عمقها ومقصدها.",
        reflection: "لا يكتفي يسوع بمظهر الالتزام. يدعو المقطع القارئ إلى فحص العلاقة بين ما يعرفه من الوصية وما يعيشه في القلب والعمل.",
        application: {
          prompt: "هل تقيس أمانتك للوصية بما يظهر أمام الناس أم بما يتغير في نيتك وسلوكك؟",
          action: "اقرأ متى 5:17-20، ثم اقرأ بقية الإصحاح ولاحظ كيف يشرح يسوع الوصايا في مواقف الحياة."
        },
        sourceRefs: [
          { sourceId: "tadros-matthew-5-coptic-treasures", scope: "متى 5:17-20", url: "https://coptic-treasures.com/chapter/matthew-005-tadros-malaty/", locator: "الأصحاح الخامس، القسم 4 «تكميل الناموس»، الأعداد 17-20", status: "locator-verified-review-required" },
          { sourceId: "antonios-fikry-matthew-5-coptic-treasures", scope: "متى 5:17-20", url: "https://coptic-treasures.com/chapter/matthew-005-antonios-fekry/", locator: "الأصحاح الخامس، شرح متى 5:17-20، إتمام الناموس والبر", status: "locator-verified-review-required" },
          { sourceId: "biblical-context-matthew-5", scope: "خلفية الناموس والأنبياء", url: "https://www.biblegateway.com/passage/?search=Deuteronomy%206%3A4-9%3B%20Deuteronomy%2010%3A12-16%3B%20Jeremiah%2031%3A31-34&version=NKJV", locator: "تثنية 6:4-9؛ 10:12-16؛ إرميا 31:31-34، للمقارنة السياقية لا لإلغاء خصوصية متى", status: "scripture-locator-verified-review-required" }
        ],
        review: { status: "source-checked-not-approved", notes: "تم تحديد موضع القسم في تفسيري تادرس يعقوب ملطي وأنطونيوس فكري. تبقى صياغة العلاقة بين الناموس والإنجيل بحاجة إلى مراجعة كتابية ولاهوتية أوسع قبل الاعتماد." }
      },
      {
        id: "mat-05-21-26-reconciliation",
        type: "literary-unit",
        reference: { bookCode: "MAT", chapterStart: 5, verseStart: 21, chapterEnd: 5, verseEnd: 26 },
        title: "الغضب والمصالحة: عمق الوصية",
        information: "يبدأ يسوع بوصية «لا تقتل»، ثم يتناول الغضب والإهانة والخصومة، وينقل التعليم إلى صورة الذهاب إلى المذبح مع تذكر أن للأخ شيئًا على الإنسان، ثم إلى المبادرة بالمصالحة مع الخصم.",
        explanation: "لا يساوي النص بين كل درجات الغضب وبين القتل من الناحية القانونية، بل يكشف خطورة العداوة والكلام المهين وما قد يقود إليه النزاع. وتظهر المصالحة هنا بوصفها أمرًا عاجلًا لا يؤجل لمجرد إتمام ممارسة دينية شكلية. ينبغي تفسير الألفاظ القضائية في سياقها وعدم تحويلها إلى وصف تفصيلي لنظام محكمة معاصر.",
        reflection: "يربط يسوع العبادة بعلاقات الإنسان. لا ينفصل الوقوف أمام الله عن مسؤولية النظر إلى الخصومة والسعي إلى المصالحة.",
        application: {
          prompt: "هل توجد خصومة تستطيع أن تبدأ تجاهها خطوة مصالحة دون أن تنتظر أن يبدأ الطرف الآخر؟",
          action: "اقرأ متى 5:21-26. حدد خطوة آمنة وصادقة لإصلاح علاقة متوترة، مثل الاعتذار أو طلب حوار أو رد حق."
        },
        sourceRefs: [
          { sourceId: "tadros-matthew-5-coptic-treasures", scope: "متى 5:21-26", url: "https://coptic-treasures.com/chapter/matthew-005-tadros-malaty/", locator: "الأصحاح الخامس، القسم 5 «القتل»، الأعداد 21-26", status: "locator-verified-review-required" },
          { sourceId: "antonios-fikry-matthew-5-coptic-treasures", scope: "متى 5:21-26", url: "https://coptic-treasures.com/chapter/matthew-005-antonios-fekry/", locator: "الأصحاح الخامس، شرح متى 5:21-26، الغضب والصلح مع الأخ والخصم", status: "locator-verified-review-required" },
          { sourceId: "biblical-context-matthew-5", scope: "الوصية وسياق المصالحة", url: "https://www.biblegateway.com/passage/?search=Exodus%2020%3A13%3B%20Leviticus%2019%3A17-18%3B%20Proverbs%2025%3A8-10&version=NKJV", locator: "خروج 20:13؛ لاويين 19:17-18؛ أمثال 25:8-10", status: "scripture-locator-verified-review-required" }
        ],
        review: { status: "source-checked-not-approved", notes: "موضع القسم الخامس في تفسير تادرس ومواضع الآيات في شرح أنطونيوس محددة. يلزم تدقيق المصطلحات القضائية والتمييز بين التفسير الأخلاقي والسياق القانوني التاريخي." }
      },

      {
        id: "mat-05-27-30-heart-purity",
        type: "literary-unit",
        reference: { bookCode: "MAT", chapterStart: 5, verseStart: 27, chapterEnd: 5, verseEnd: 30 },
        title: "نقاوة القلب وضبط ما يقود إلى الخطية",
        information: "ينتقل يسوع من الوصية التي تمنع الزنى إلى مسؤولية الإنسان عن نظره ورغبته. ثم يستخدم صورة العين واليد التي تعثر الإنسان ليؤكد ضرورة التعامل الحاسم مع ما يقوده إلى السقوط.",
        explanation: "يركز المقطع على اتجاه القلب، لا على الفعل الظاهر وحده. وصورتا اقتلاع العين وقطع اليد تأتيان في سياق المبالغة التحذيرية التي تشدد على خطورة الخطية، ولا تقدمان أمرًا بإيذاء الجسد. ينبغي قراءة التحذير بوصفه دعوة إلى قطع أسباب التعثر، لا إلى إيذاء النفس أو الآخرين.",
        theologicalMeaning: "يربط يسوع الطهارة بداخل الإنسان وباختياراته. لا يكتفي التلميذ بتجنب الفعل الخارجي، بل يفحص ما يغذي الرغبة وما يوجه الإرادة.",
        crossReferences: "خروج 20:14 يضع الوصية في أصلها. متى 18:8-9 يعيد صورة العين واليد في سياق التعثر. مرقس 9:43-48 يقدم صياغة موازية للتحذير، ويُقرأ كل موضع في سياقه.",
        reflection: "ما الذي تسمح له أن يستقر في نظرك وفكرك حتى يؤثر في قراراتك؟",
        application: {
          prompt: "ما مصدر التعثر الذي تحتاج إلى وضع حد واضح له؟",
          action: "اقرأ متى 5:27-30، وحدد خطوة عملية تحمي بها نقاوة الفكر والسلوك دون إيذاء جسدك أو إدانة الآخرين."
        },
        sourceRefs: [
          { sourceId: "tadros-matthew-5-coptic-treasures", scope: "متى 5:27-30", url: "https://coptic-treasures.com/chapter/matthew-005-tadros-malaty/", locator: "القسم 6 «الزنا»، شرح الأعداد 27-30", status: "locator-verified-review-required" },
          { sourceId: "antonios-fikry-matthew-5", scope: "متى 5:27-30", url: "https://st-takla.org/pub_Bible-Interpretations/Holy-Bible-Tafsir-02-New-Testament/Father-Antonious-Fekry/01-Engeel-Matta/Tafseer-Engil-Mata__01-Chapter-05.html", locator: "آيات 27-30، الزنا والنظر وصورتا العين واليد", status: "locator-verified-review-required" },
          { sourceId: "matthew-5-parallel-text", scope: "متى 5:27-30؛ متى 18:8-9؛ مرقس 9:43-48", url: "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=50&chapter=5", locator: "متى 5:27-30، مع المقارنة بمواضع التحذير الموازية", status: "scripture-reference-review-required" }
        ],
        review: { status: "source-checked-not-approved", notes: "يجب إبقاء لغة المبالغة واضحة، وعدم تفسير العين واليد تفسيرًا حرفيًا أو ربط الوحدة بإيذاء الجسد. يلزم تدقيق المقارنة بين صيغ متى ومرقس قبل الاعتماد." }
      },
      {
        id: "mat-05-31-32-marriage-covenant",
        type: "literary-unit",
        reference: { bookCode: "MAT", chapterStart: 5, verseStart: 31, chapterEnd: 5, verseEnd: 32 },
        title: "الطلاق ومسؤولية العهد الزوجي",
        information: "يعرض يسوع صيغة كتاب الطلاق، ثم يتناول مسؤولية الزوج تجاه زوجته وما يترتب على الطلاق والزواج من مطلقة.",
        explanation: "يربط المقطع قرار الطلاق بمسؤولية أخلاقية وعهدية، ويرفض التعامل مع العلاقة الزوجية باعتبارها أمرًا ينهيه الإنسان باستخفاف. لا يجوز اقتطاع العددين من سياقهما أو تحويلهما إلى حكم آلي على كل حالة معاصرة؛ فالمقطع يحتاج إلى قراءته مع متى 19:3-9 ومعالجة ظروف الأشخاص ومسؤوليات الرعاية والعدل.",
        theologicalMeaning: "يضع يسوع الأمانة والمسؤولية تجاه الطرف الآخر في قلب الحديث عن الزواج. ويكشف أن القرار الشخصي قد يمس حياة إنسان آخر وكرامته وحقوقه.",
        crossReferences: "تثنية 24:1-4 هو النص التشريعي الذي يستحضره المقطع. متى 19:3-9 يعيد مناقشة السؤال في سياق أوسع. مرقس 10:2-12 يقدم رواية موازية ينبغي مقارنتها دون دمج الاختلافات.",
        reflection: "كيف تتعامل مع العهد والمسؤولية عندما تصبح العلاقة صعبة؟",
        application: {
          prompt: "ما الفرق بين قرار يحفظ كرامة الطرف الآخر وقرار يتعامل معه كوسيلة؟",
          action: "اقرأ متى 5:31-32 ثم متى 19:3-9. دوّن الأسئلة التي تحتاج إلى فهم رعوي وكتابي قبل إصدار حكم على حالة واقعية."
        },
        sourceRefs: [
          { sourceId: "tadros-matthew-5-coptic-treasures", scope: "متى 5:31-32", url: "https://coptic-treasures.com/chapter/matthew-005-tadros-malaty/", locator: "القسم 7 «التطليق»، الأعداد 31-32", status: "locator-verified-review-required" },
          { sourceId: "antonios-fikry-matthew-5", scope: "متى 5:31-32", url: "https://st-takla.org/pub_Bible-Interpretations/Holy-Bible-Tafsir-02-New-Testament/Father-Antonious-Fekry/01-Engeel-Matta/Tafseer-Engil-Mata__01-Chapter-05.html", locator: "شرح متى 5:31-32 ضمن موضوع الطلاق", status: "locator-verified-review-required" },
          { sourceId: "matthew-19-marriage-context", scope: "متى 19:3-9؛ مرقس 10:2-12؛ تثنية 24:1-4", url: "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=50&chapter=19", locator: "مناقشة سؤال الطلاق في متى 19، للمقارنة مع متى 5", status: "scripture-reference-review-required" }
        ],
        review: { status: "source-checked-not-approved", notes: "يلزم تدقيق الخلفية القانونية والتاريخية من مصدر مستقل. لا تستخدم هذه الوحدة لإصدار أحكام مختزلة على حالات الطلاق أو العنف أو الهجر، ولا تتجاوز النصوص الموازية." }
      },
      {
        id: "mat-05-33-37-truthful-speech",
        type: "literary-unit",
        reference: { bookCode: "MAT", chapterStart: 5, verseStart: 33, chapterEnd: 5, verseEnd: 37 },
        title: "الصدق في الكلام والوفاء بالوعد",
        information: "ينتقل يسوع إلى الأقسام والحنث، ويمنع اتخاذ السماء أو الأرض أو أورشليم أو الرأس ضمانًا للكلام. ويضع بدلًا من ذلك وضوح الإجابة: نعم أو لا.",
        explanation: "لا يعالج النص وسيلة القسم فقط، بل يكشف حاجة الإنسان إلى أن يكون كلامه صادقًا دون أن يستند إلى صيغ تؤكد صدقه كل مرة. يربط يسوع الكلام بأمانة الشخص، ويمنع التلاعب بالألفاظ والوعود.",
        theologicalMeaning: "الصدق هنا جزء من حياة التلميذ أمام الله والناس. لا تنفصل العبادة عن أمانة اللسان والوفاء بما يقوله الإنسان.",
        crossReferences: "لاويين 19:12 يحذر من الحلف الكاذب باسم الله. يعقوب 5:12 يقدم تعليمًا موازيًا عن نعم ولا. مزمور 15:4 يصف أمانة الإنسان في وعده.",
        reflection: "هل يحتاج الناس إلى تأكيدات كثيرة حتى يصدقوا كلامك، أم يعرفون أنك تفي بما تقول؟",
        application: {
          prompt: "أي وعد أو التزام يحتاج منك إلى وضوح أو تصحيح؟",
          action: "اقرأ متى 5:33-37، وراجع وعدًا قائمًا: إما أن تفي به، أو تصارح صاحبه مبكرًا بما تستطيع فعله."
        },
        sourceRefs: [
          { sourceId: "tadros-matthew-5-coptic-treasures", scope: "متى 5:33-37", url: "https://coptic-treasures.com/chapter/matthew-005-tadros-malaty/", locator: "القسم 8 «القسم»، الأعداد 33-37", status: "locator-verified-review-required" },
          { sourceId: "antonios-fikry-matthew-5", scope: "متى 5:33-37", url: "https://st-takla.org/pub_Bible-Interpretations/Holy-Bible-Tafsir-02-New-Testament/Father-Antonious-Fekry/01-Engeel-Matta/Tafseer-Engil-Mata__01-Chapter-05.html", locator: "شرح متى 5:33-37، «ليكن كلامكم نعم نعم لا لا»", status: "locator-verified-review-required" },
          { sourceId: "james-5-12-parallel", scope: "يعقوب 5:12؛ لاويين 19:12؛ مزمور 15:4", url: "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=66&chapter=5", locator: "يعقوب 5:12، مع الشواهد الكتابية الموازية", status: "scripture-reference-review-required" }
        ],
        review: { status: "source-checked-not-approved", notes: "لا يُحوّل المقطع إلى حكم على كل صورة قانونية من الشهادة أو القسم قبل دراسة السياق الكتابي والكنسي. التركيز هنا على صدق الكلام والوفاء." }
      },
      {
        id: "mat-05-38-42-nonretaliation",
        type: "literary-unit",
        reference: { bookCode: "MAT", chapterStart: 5, verseStart: 38, chapterEnd: 5, verseEnd: 42 },
        title: "رفض الانتقام ومبادرة الخير",
        information: "يذكر يسوع مبدأ العين بالعين والسن بالسن، ثم يدعو إلى عدم مقابلة الشر بالشر، ويقدم أمثلة الخد الآخر والثوب والميل الثاني والعطاء.",
        explanation: "ينقل يسوع التلميذ من منطق رد الإساءة إلى مبادرة لا تجعل الانتقام هو الذي يحدد الفعل. الأمثلة تصف كسر دائرة الرد بالمثل، ولا تعني أن الإنسان يوافق على الظلم أو يتنازل عن حماية الضعيف أو يمنع طلب العدالة.",
        theologicalMeaning: "يدعو المقطع إلى حرية داخلية لا تتحكم فيها إساءة الآخر. ويظهر الخير كمبادرة مسؤولة، لا كاستسلام يترك المعتدي بلا مساءلة.",
        crossReferences: "خروج 21:23-25 ولاويين 24:19-20 يقدمان صيغة القصاص في سياقها التشريعي. رومية 12:17-21 يشرح رفض الانتقام وصنع الخير. لوقا 6:27-36 يقدم تعليمًا موازيًا.",
        reflection: "كيف يمكنك أن ترفض الانتقام دون أن تتنازل عن الحق أو سلامة إنسان؟",
        application: {
          prompt: "ما رد الفعل الذي تستطيع استبداله بخطوة لا تزيد دائرة الشر؟",
          action: "اقرأ متى 5:38-42. اختر ردًا يوقف التصعيد ويحفظ السلامة والكرامة، واطلب العون عند وجود خطر أو اعتداء."
        },
        sourceRefs: [
          { sourceId: "tadros-matthew-5-coptic-treasures", scope: "متى 5:38-42", url: "https://coptic-treasures.com/chapter/matthew-005-tadros-malaty/", locator: "القسم 9 وما يتصل به من شرح عدم مقاومة الشر بالشر، الأعداد 38-42", status: "locator-verified-review-required" },
          { sourceId: "antonios-fikry-matthew-5", scope: "متى 5:38-42", url: "https://st-takla.org/pub_Bible-Interpretations/Holy-Bible-Tafsir-02-New-Testament/Father-Antonious-Fekry/01-Engeel-Matta/Tafseer-Engil-Mata__01-Chapter-05.html", locator: "شرح متى 5:38-42، الانتقام والميل الثاني والعطاء", status: "locator-verified-review-required" },
          { sourceId: "romans-12-nonretaliation", scope: "رومية 12:17-21؛ لوقا 6:27-36", url: "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=52&chapter=12", locator: "رومية 12:17-21، عدم مجازاة أحد عن شر بشر", status: "scripture-reference-review-required" }
        ],
        review: { status: "source-checked-not-approved", notes: "يجب التمييز بين رفض الانتقام وبين قبول الاعتداء أو تعطيل العدالة. لا تُستخدم الأمثلة لتبرير العنف الأسري أو الإيذاء أو إسكات المتضرر." }
      },
      {
        id: "mat-05-43-48-love-enemies",
        type: "literary-unit",
        reference: { bookCode: "MAT", chapterStart: 5, verseStart: 43, chapterEnd: 5, verseEnd: 48 },
        title: "محبة الأعداء والكمال في المحبة",
        information: "يبدأ المقطع بما سمعه التلاميذ عن محبة القريب وبغض العدو، ثم يأمرهم يسوع بمحبة الأعداء والصلاة لأجل المضطهدين. ويستشهد بعطاء الآب للشمس والمطر للصالحين والأشرار، ثم يختم بالدعوة إلى الكمال.",
        explanation: "لا يختزل يسوع المحبة في مبادلة من يحبوننا، بل يمدها إلى من يعادوننا. ويقدم عمل الآب في الشمس والمطر أساسًا لهذا الاتساع. أما الكمال فيقرأ داخل هذا السياق بوصفه دعوة إلى محبة لا تقف عند حدود المعاملة بالمثل، لا مطالبة بادعاء العصمة أو إنكار الألم.",
        theologicalMeaning: "تتجه الوحدة إلى صورة الآب السماوي: عطاء لا يحصر الخير في دائرة الأصدقاء. ومحبة العدو لا تعني تبرير الشر، بل رفض أن يتحول القلب إلى نسخة من العداوة التي يواجهها.",
        crossReferences: "لاويين 19:18 يذكر محبة القريب. لوقا 6:27-36 يوازي الدعوة إلى محبة الأعداء والإحسان. رومية 12:14 و20 يربط البركة والصلاة وصنع الخير تجاه المقاوم.",
        reflection: "من الشخص الذي يصعب عليك أن تصلي لأجله دون أن تبرر ما فعله؟",
        application: {
          prompt: "ما الخطوة التي تجمع بين محبة العدو وحفظ الحق والحدود؟",
          action: "اقرأ متى 5:43-48. صلِّ من أجل شخص تختلف معه، واختر عمل خير لا يعرّضك أو يعرّض غيرك للخطر."
        },
        sourceRefs: [
          { sourceId: "tadros-matthew-5-coptic-treasures", scope: "متى 5:43-48", url: "https://coptic-treasures.com/chapter/matthew-005-tadros-malaty/", locator: "القسم 10 «محبة الأعداء»، الأعداد 43-48", status: "locator-verified-review-required" },
          { sourceId: "antonios-fikry-matthew-5", scope: "متى 5:43-48", url: "https://st-takla.org/pub_Bible-Interpretations/Holy-Bible-Tafsir-02-New-Testament/Father-Antonious-Fekry/01-Engeel-Matta/Tafseer-Engil-Mata__01-Chapter-05.html", locator: "شرح متى 5:43-48، محبة الأعداء والكمال", status: "locator-verified-review-required" },
          { sourceId: "matthew-5-enemy-love-parallels", scope: "لاويين 19:18؛ لوقا 6:27-36؛ رومية 12:14،20", url: "https://st-takla.org/Bibles/BibleSearch/showChapter.php?book=52&chapter=12", locator: "رومية 12:14،20، مع المقارنة بلوقا 6:27-36", status: "scripture-reference-review-required" }
        ],
        review: { status: "source-checked-not-approved", notes: "يجب عدم مساواة المحبة بالموافقة على الإساءة أو إسقاط الحدود والعدالة. يلزم تدقيق معنى «كاملين» في سياق متى كله قبل اعتماد صياغة لاهوتية نهائية." }
      },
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
        languageAnalysis: "في العبري، יַרְבִּיצֵנִי في العدد 2 صيغة Hiphil yiqtol للغائب المفرد مع ضمير المفعول «ني»، ومعناها «يجعلني أربض». أما יְנַהֲלֵנִי فصيغة Piel yiqtol للغائب المفرد مع الضمير نفسه، ومعناها «يقودني/يرشدني». في العدد 3، יְשׁוֹבֵב صيغة yiqtol من שוב، وتختلف أدوات التحليل في تصنيفها بين Polel وPiel؛ ودلالتها هنا «يردّ النفس/ينعشها». لا نستنتج معنى التكرار أو التكثيف من اسم البناء وحده. وיַנְחֵנִי صيغة Hiphil yiqtol من נחה مع ضمير المفعول، أي «يهديني». في اليونانية، ἐξέθρεψέν με في العدد 2 فعل ماضٍ معلوم من ἐκτρέφω، يبرز معنى التغذية/الإنعاش بدل المطابقة الحرفية لفعل القيادة العبري. في القبطي، ⲯⲩⲭⲏ اقتراض يوناني واضح، لكن تحليل بقية الأفعال البحيرية يحتاج مقابلة معجمية وصرفية مستقلة قبل اعتماد بطاقات الكلمات.",
        reflection: "لا يصف النص الرعاية باعتبارها توفيرًا فقط. فهو يربطها أيضًا بالهداية واستعادة النفس والسير في طريق مستقيم.",
        application: {
          prompt: "أي جانب من صور الرعاية في هذا المقطع تحتاج أن تتوقف عنده: الاحتياج أم الراحة أم الهداية؟",
          action: "اقرأ الأعداد الثلاثة ببطء، واكتب العبارة التي تصف احتياجك الحالي دون أن تفصلها عن سياق المزمور."
        },
        sourceRefs: [
          { sourceId: "psalm23-four-witness-extract", path: "bible/data/research/PSALM_23_FOUR_WITNESS_EXTRACT.json", locator: "WLC 23:1-3; Brenton 22:1-3; Van Dyck 23:1-3; Bohairic source records 22:1-3", status: "text-extract-verified" },
          { sourceId: "brenton-greek-lxx-psalm22", url: "https://ebible.org/find/details.php?id=grcbrent", scope: "Brenton Greek Septuagint (GRCBRE), Psalm 22:1-3", locator: "Source edition PSA 22:1-3; source archive grcbrent_usfm.zip", status: "source-edition-and-archive-audit-verified" },
          { sourceId: "rahlfs-hanhart-lxx-psalm22", url: "https://www.die-bibel.de/en/bible/LXX/PSA.22", scope: "Rahlfs-Hanhart 2006, Psalm 22:1-6", locator: "Psalm 22:1-3; independent Greek edition cross-check", status: "edition-text-cross-checked" },
          { sourceId: "psalm23-lexical-comparison", path: "bible/docs/REHLA_PSALM_23_LEXICAL_COMPARISON_20261207.md", locator: "sections 2-3", status: "preliminary-analysis" },
          { sourceId: "hebrew-psalm23-2-morphology", url: "https://biblehub.com/text/psalms/23-2.htm", scope: "Psalm 23:2, Hebrew morphology", locator: "יַרְבִּיצֵנִי Hiphil yiqtol; יְנַהֲלֵנִי Piel yiqtol", status: "morphology-cross-checked-review-required" },
          { sourceId: "hebrew-psalm23-3-morphology", url: "https://biblehub.com/text/psalms/23-3.htm", scope: "Psalm 23:3, Hebrew morphology", locator: "יְשׁוֹבֵב yiqtol; classification differs between Piel and Polel references", status: "morphology-cross-checked-review-required" },
          { sourceId: "bdb-shub-psalm23-3", url: "https://hebrewcollege.edu/wp-content/uploads/2018/10/BDB.pdf#page=2426", scope: "Root שוב, Psalm 23:3", locator: "BDB entry, restore/refresh sense", status: "lexicon-locator-verified-review-required" },
          { sourceId: "crum-coptic-path", url: "https://remnqymi.com/crum/construction.html", scope: "ⲙⲱⲓⲧ, Bohairic noun road/path", locator: "Crum entry 316", status: "lexicon-locator-verified-review-required" },
          
          { sourceId: "lambdin-bohairic-conditional", url: "https://coptic.wiki/lambdin_bohairic/", scope: "Bohairic conditional conjugation", locator: "Lesson 29.1: ⲁϥϣⲁⲛ- third-person masculine form; conditional clause", status: "grammar-cross-checked-review-required" },
          { sourceId: "coptic-scriptorium-tagging-guidelines", url: "https://copticscriptorium.org/download/copticscriptorium-HD-51907-14-whitepaper-rev.pdf#page=48", scope: "POS tagging convention", locator: "Infinitives after articles may be tagged NOUN when used nominally", status: "annotation-convention-verified" },
          { sourceId: "fontes-bohairic-psalms-methodology", url: "https://fontes.page/texts/bohairic-psalms/", scope: "Bohairic Psalter source and annotation reliability", locator: "Describes translation from Greek; automatic analysis, no published Bohairic accuracy figures", status: "methodology-caveat-verified" },
          { sourceId: "coptic-compass-amahi", url: "https://www.copticcompass.com/en/dictionary", scope: "Bohairic ⲁⲙⲁϩⲓ lexical field", locator: "Verb; prevailing, ruling, possessing and holding", status: "exploratory-lexicon-review-required" },
{ sourceId: "coptic-scriptorium-bohairic-psalm22", url: "https://data.copticscriptorium.org/texts/bohairicot/19_psalmi_22/", scope: "Independent Psalm 22 witness, not the local Labib witness; TEI header contains unresolved dialect metadata conflict", locator: "URN urn:cts:copticLit:ot.pss.bohairic_ed:22, version 6.0.0; CoNLL-U file bohairic.ot/bohairic.ot_CONLLU/19_Psalmi_022.conllu; TEI file bohairic.ot/bohairic.ot_TEI/19_Psalmi_022.xml; TEI declares CC-BY 4.0", status: "independent-witness-file-and-metadata-verified-review-required" },
          { sourceId: "rahlfs-hanhart-lxx-psalm22", url: "https://www.die-bibel.de/en/bible/LXX/PSA.22", scope: "Rahlfs-Hanhart 2006, Psalm 22:1-6", locator: "full Psalm 22 text; especially vv. 2, 5-6", status: "edition-text-cross-checked" },
          { sourceId: "augustine-psalm-22", url: "https://theofons.net/la/enps/22/1", scope: "Augustine, Enarrationes in Psalmum XXII, verses 1-3", locator: "Latin text, sections [uers. 1]-[uers. 3]; Latin text hosted by TheoFons; verify critical edition before quotation", status: "patristic-text-locator-verified-review-required" },
          { sourceId: "theodoret-psalm-22", url: "https://catholiclibrary.org/library/view?chunk.id=00000099&docId=/Fathers-Synchronized-EN/Theodoretus_of_Cyrrhus__Interpretatio_in_Psalmos.en.html", scope: "Theodoret, Interpretation on Psalm 22, opening verse", locator: "section 1, opening exposition of «The Lord is my shepherd»", status: "patristic-text-locator-verified-review-required" },
          { sourceId: "coptic-psalm22-liturgical-use", url: "https://copticssc.org/public/uploads/pdfs/Spiritual_Subjects.pdf#page=87", scope: "Coptic Orthodox Sunday School Program, Psalm 22 (23)", locator: "section «Holy Bible Study — The Lord is my Shepherd», page 87; identifies it as a Psalm of the Third Hour", status: "coptic-liturgical-context-verified-review-required" },
          { sourceId: "horner-coptic-altar-consecration-1902", url: "https://www.coptic.org/language/serviceforconsec00hornuoft.pdf#page=31", scope: "Coptic rite for church and altar consecration", locator: "printed page 13, altar consecration rubric; whole Psalm 22 followed by identification «Psalm xxiii (xxii). The Lord is my shepherd»; edition 1902 from Coptic-Arabic manuscript dated 1307", status: "historical-liturgical-witness-verified" }
        ],
        review: { status: "lexical-review-stage-2", notes: "أضيف تحليل صرفي أولي موثق لأفعال العبري في العددين 2-3، وسُجل اختلاف تصنيف יְשׁוֹבֵב بين Polel وPiel. حُذف الاستنتاج الآلي بأنه تكراري/تكثيفي. أضيفت طبقة اللغة إلى الوحدة. ما زال التحليل القبطي للأفعال غير مكتمل، لذلك لا تعتمد الوحدة نهائيًا." }
      },
      {
        id: "psa23-04-presence",
        type: "literary-unit",
        title: "الحضور في وادي الظلمة",
        reference: { masoretic: "مزمور 23:4", septuagint: "مزمور 22:4", bohairic: "مزمور 22:4 source paragraph" },
        information: "ينتقل الخطاب من الحديث عن الرب بضمير الغائب إلى مخاطبته مباشرة: «أنت معي». وتظهر العصا والعكاز في نهاية العدد ضمن صورة الراعي.",
        explanation: "هذا التحول في ضمير الخطاب عنصر بنائي في المزمور. أما التعبير العبري צַלְמָוֶת فله نقاش معجمي حول «ظل الموت» و«الظلمة العميقة»، فلا يحسم هذا الدرس الخلاف قبل مراجعة المعاجم والدراسات. الفقرة القبطية المصدرية تضم أكثر من علامة رقمية داخلية، ولا يجوز مساواتها بآية واحدة.",
        languageAnalysis: "العبري צַלְמָוֶת موضع خلاف معجمي: يسجل BDB قراءة «ظل الموت/الظل العميق» ويعرض قراءة بديلة «الظلمة العميقة». والسبعينية σκιᾶς θανάτου تعكس قراءة «ظل الموت»، لكنها لا تحسم وحدها اشتقاق اللفظ العبري. في اليونانية، πορευθῶ تابع لأداة الشرط ἐὰν، ثم يأتي οὐ φοβηθήσομαι بصيغة المستقبل، ويتحول الخطاب إلى «أنت معي» في σὺ μετ’ ἐμοῦ εἶ. في القبطي، الفقرة المصدرية الرابعة تجمع علامتي (3) و(4)، كما تبدأ الفقرة التالية بالعلامة (4)، لذلك نحفظ تقسيم المصدر ولا ننشئ مقابلة آية بآية بالتخمين.",
        reflection: "لا يَعِد المقطع بأن الطريق يخلو من الوادي، بل يجعل محور الطمأنينة هو حضور الله مع المتكلم داخله.",
        application: {
          prompt: "كيف يغير الانتقال من «هو» إلى «أنت» طريقة الصلاة في هذا العدد؟",
          action: "حوّل العدد إلى صلاة شخصية قصيرة، مع الاحتفاظ بمعنى النص وعدم إضافة وعد لا يقوله."
        },
        sourceRefs: [
          { sourceId: "psalm23-four-witness-extract", path: "bible/data/research/PSALM_23_FOUR_WITNESS_EXTRACT.json", locator: "WLC 23:4; Brenton 22:4; Van Dyck 23:4; Bohairic source paragraph Psalm 22:4", status: "text-extract-verified" },
          { sourceId: "brenton-greek-lxx-psalm22", url: "https://ebible.org/find/details.php?id=grcbrent", scope: "Brenton Greek Septuagint (GRCBRE), Psalm 22:4", locator: "Source edition PSA 22:4; source archive grcbrent_usfm.zip", status: "source-edition-and-archive-audit-verified" },
          { sourceId: "rahlfs-hanhart-lxx-psalm22", url: "https://www.die-bibel.de/en/bible/LXX/PSA.22", scope: "Rahlfs-Hanhart 2006, Psalm 22:1-6", locator: "Psalm 22:4; independent Greek edition cross-check", status: "edition-text-cross-checked" },
          { sourceId: "psalm23-lexical-comparison", path: "bible/docs/REHLA_PSALM_23_LEXICAL_COMPARISON_20261207.md", locator: "section 3, unit 4", status: "preliminary-analysis" },
          { sourceId: "bdb-hebrew-lexicon", url: "https://hebrewcollege.edu/wp-content/uploads/2018/10/BDB.pdf#page=2070", scope: "צַלְמָוֶת (H6757), Psalm 23:4", locator: "BDB entry צַלְמָוֶת, original pagination 853b; meanings death-shadow/deep shadow and the alternative deep-darkness reading", status: "lexicon-locator-verified-review-required" },
          { sourceId: "net-psalm-23-notes", url: "https://www.biblegateway.com/passage/?search=Psalm+23&version=NET", scope: "Psalm 23:4, lexical note 13", locator: "NET note contrasts traditional compound shadow of death with צַלְמוּת deep darkness and surveys parallel usages", status: "secondary-lexical-analysis-verified" },
          { sourceId: "augustine-psalm-22", url: "https://theofons.net/la/enps/22/1", scope: "Augustine, Enarrationes in Psalmum XXII, verse 4", locator: "Latin text, [uers. 4], interpretation of umbra mortis; Latin text hosted by TheoFons; verify critical edition before quotation", status: "patristic-text-locator-verified-review-required" },
          { sourceId: "coptic-psalm22-liturgical-use", url: "https://copticssc.org/public/uploads/pdfs/Spiritual_Subjects.pdf#page=87", scope: "Coptic Orthodox Sunday School Program, Psalm 22 (23)", locator: "page 87, Psalm of the Third Hour; source offers modern church educational framing", status: "coptic-liturgical-context-verified-review-required" },
          { sourceId: "horner-coptic-altar-consecration-1902", url: "https://www.coptic.org/language/serviceforconsec00hornuoft.pdf#page=31", scope: "Coptic rite for church and altar consecration", locator: "printed page 13, altar consecration rubric; Psalm xxiii (xxii)", status: "historical-liturgical-witness-verified" }
        ],
        review: { status: "lexical-review-stage-2", notes: "تمت مراجعة نطاق צַלְמָוֶת في BDB، ومقابلة صياغة السبعينية σκιᾶς θανάτου، مع إبقاء الخلاف مفتوحًا. أضيف تحليل التحول إلى المخاطب في اليونانية، وحُفظت حدود الفقرات القبطية دون crosswalk تخميني. يلزم استكمال التحليل القبطي ومراجعة الشاهدين الآبائيين في سياقهما قبل الاعتماد." }
      },
      {
        id: "psa23-05-06-table-home",
        type: "literary-unit",
        title: "المائدة والخير والسكن",
        reference: { masoretic: "مزمور 23:5-6", septuagint: "مزمور 22:5-6", bohairic: "مزمور 22:5-6 source records" },
        information: "تنتقل الصور من الراعي إلى المضيف الذي يهيئ مائدة ويدهن الرأس، ثم إلى الخير والرحمة والسكن في بيت الرب.",
        explanation: "تجمع الوحدة بين صورة الضيافة وصورة السكن الدائم. وتحتاج عبارة الكأس في Brenton، وكذلك مقابلات الخير والرحمة في اليوناني والقبطي، إلى دراسة لفظية مستقلة؛ لا يكفي نقل صياغة فان دايك إلى بقية الشواهد.",
        languageAnalysis: "في اليونانية، ἡτοίμασας وἐλίπανας فعلان ماضيان معلومـان للمخاطب المفرد. ويسجل Crum للفعل البحيري ⲑⲱϩⲥ معنى «يدهن/يمسح بالزيت»، ويورد مزمور 22:5 في الشواهد السعيدية والبحيرية مع المقابل λιπαίνω؛ كما يسجل ⲛⲉϩ بمعنى «زيت». أما μεθύσκον في نص السبعينية فهو وصف للكأس من الفعل μεθύσκω، ولا يبرر وحده ترجمة «يفيض»؛ ويجب فصل تفسير أغسطينوس الروحي للكأس عن التحليل الصرفي. في العبري، טוֹב וָחֶסֶד اسمان يتبعهما الفعل الجمع יִרְדְּפוּנִי، بينما صياغة السبعينية τὸ ἔλεός σου καταδιώξεταί με مفردة. وفي القبطي، ⲡⲉⲕⲛⲁⲓ تُقرأ مبدئيًا «رحمتك/شفقتك»، أما ⲁⲙⲁϩⲓ في تركيب الكأس فما زالت وظيفتها النحوية غير محسومة؛ لذلك لا نترجمها «فيضًا» ولا نخلطها بالفعل ⲙⲟϩ.",
        reflection: "ينتهي المزمور بصورة علاقة مستمرة: الخير والرحمة يرافقان المتكلم، وبيت الرب هو جهة السكن والرجاء.",
        application: {
          prompt: "ما الفرق بين أن ترى عطايا الله أحداثًا منفصلة وأن تقرأها داخل علاقة مستمرة معه؟",
          action: "اذكر في صلاتك عطية واحدة، ثم اربط الشكر بها بمعنى الرحمة والسكن في ختام المزمور."
        },
        sourceRefs: [
          { sourceId: "psalm23-four-witness-extract", path: "bible/data/research/PSALM_23_FOUR_WITNESS_EXTRACT.json", locator: "WLC 23:5-6; Brenton 22:5-6; Van Dyck 23:5-6; Bohairic source records 22:5-6", status: "text-extract-verified" },
          { sourceId: "brenton-greek-lxx-psalm22", url: "https://ebible.org/find/details.php?id=grcbrent", scope: "Brenton Greek Septuagint (GRCBRE), Psalm 22:5-6", locator: "Source edition PSA 22:5-6; source archive grcbrent_usfm.zip", status: "source-edition-and-archive-audit-verified" },
          { sourceId: "rahlfs-hanhart-lxx-psalm22", url: "https://www.die-bibel.de/en/bible/LXX/PSA.22", scope: "Rahlfs-Hanhart 2006, Psalm 22:1-6", locator: "Psalm 22:5-6; independent Greek edition cross-check, including μεθύσκον ὡς κράτιστον and τὸ ἔλεός σου καταδιώξεταί με", status: "edition-text-cross-checked" },
          { sourceId: "psalm23-lexical-comparison", path: "bible/docs/REHLA_PSALM_23_LEXICAL_COMPARISON_20261207.md", locator: "section 3, units 5-6", status: "preliminary-analysis" },
          { sourceId: "hesed-bdb-entry", url: "https://lemma.gebible.app/w/H2617?book=psalms", scope: "חֶסֶד (H2617), especially Psalm 23:6", locator: "BDB I. goodness/kindness/faithfulness; cross-reference to טוב וחסד in Psalm 23:6", status: "lexicon-locator-verified-review-required" },
          { sourceId: "net-psalm-23-notes", url: "https://www.biblegateway.com/passage/?search=Psalm+23&version=NET", scope: "Psalm 23:6, NET lexical footnote", locator: "Footnote on חֶסֶד: action benefiting the recipient within a deep and enduring commitment", status: "secondary-lexical-analysis-verified" },
          { sourceId: "crum-coptic-dictionary", url: "https://remnqymi.com/crum/275.html", scope: "Bohairic ⲛⲉϩ in Psalm 22:5 source paragraph", locator: "Crum, A Coptic Dictionary, p. 240b, entry ⲛⲉϩ: oil; Bohairic form and attestations", status: "lexicon-locator-verified-review-required" },
          { sourceId: "crum-coptic-psalm22-anointing", url: "https://remnqymi.com/crum/246.html", scope: "ⲑⲱϩⲥ, Bohairic verb anoint", locator: "Crum p. 461b; explicitly cites Psalm 22:5 B and Greek λιπαίνω", status: "lexicon-and-verse-locator-verified" },
          { sourceId: "crum-coptic-head", url: "https://remnqymi.com/crum/anatomy.html", scope: "ⲁⲫⲉ, Bohairic noun head", locator: "Crum entry 522", status: "lexicon-locator-verified-review-required" },
          { sourceId: "augustine-psalm-22", url: "https://theofons.net/la/enps/22/1", scope: "Augustine, Enarrationes in Psalmum XXII, verses 5-6", locator: "Latin text, [uers. 5]-[uers. 6], oil/anointing, cup, mercy and dwelling; Latin text hosted by TheoFons; verify critical edition before quotation", status: "patristic-text-locator-verified-review-required" },
          { sourceId: "theodoret-psalm-22", url: "https://catholiclibrary.org/library/view?chunk.id=00000099&docId=/Fathers-Synchronized-EN/Theodoretus_of_Cyrrhus__Interpretatio_in_Psalmos.en.html", scope: "Theodoret, Interpretation on Psalm 22, opening verse", locator: "section 1, shepherd and mystical feast in opening exposition", status: "patristic-text-locator-verified-review-required" },
          { sourceId: "coptic-psalm22-liturgical-use", url: "https://copticssc.org/public/uploads/pdfs/Spiritual_Subjects.pdf#page=87", scope: "Coptic Orthodox Sunday School Program, Psalm 22 (23)", locator: "page 87, Psalm of the Third Hour", status: "coptic-liturgical-context-verified-review-required" },
          { sourceId: "horner-coptic-altar-consecration-1902", url: "https://www.coptic.org/language/serviceforconsec00hornuoft.pdf#page=31", scope: "Coptic rite for church and altar consecration", locator: "printed page 13, altar consecration rubric; Psalm xxiii (xxii)", status: "historical-liturgical-witness-verified" }
        ],
        review: { status: "lexical-review-stage-2", notes: "ثُبتت دلالة ⲑⲱϩⲥ وⲛⲉϩ من Crum، مع توضيح أن Crum يورد Psalm 22:5 S B مقابل λιπαίνω. تمت مقابلة نص Rahlfs-Hanhart، وتوثق مواضع أغسطينوس للأعداد 5-6 وافتتاح تفسير ثيودوريت للمزمور. لم يُحسم تركيب ⲁⲙⲁϩⲓ، ولم يُعتمد معنى «يفيض». يلزم تحليل نحوي أدق للكأس والقبطي، ومراجعة تحريرية للشواهد الآبائية قبل اعتماد الوحدة." }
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
