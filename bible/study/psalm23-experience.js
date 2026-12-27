/**
 * Interactive Psalm 23 (22) Study Experience for Rehla Study Center.
 * Uses verbatim text from ./data/research/PSALM_23_FOUR_WITNESS_EXTRACT.json
 * and keeps source numbering strictly separated (Masoretic/Arabic 23 vs LXX/Bohairic 22).
 */

const ARABIC_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦"];

const VERSE_META = [
  {
    n: 1, act: 1, voice: "ضمير الغائب (هو)", voiceType: "third",
    copNote: "فقرة مصدرية 22:1 في نسخة Labib المحلية.",
    diffNote: "العبري تركيب اسمي «يهوه راعيّ، لا أفتقر»، بينما السبعينية تصوغها فعلًا «الرب يرعاني».",
    pulse: "تبدأ الرحلة بإعلان هوية الراعي قبل أي تفاصيل أخرى: الاكتفاء هنا ليس وفرة ممتلكات، بل كفاية العلاقة بالراعي نفسه.",
    prompt: "في أي أمر من يومك تشعر بنقص، ويمكنك أن تسمّي الله «راعيّ» فيه؟",
    wordIds: ["hesed"]
  },
  {
    n: 2, act: 1, voice: "ضمير الغائب (هو)", voiceType: "third",
    copNote: "فقرة مصدرية 22:2 — تحفظ المرعى والماء والراحة.",
    diffNote: "السبعينية تستخدم فعلًا من مجال التغذية والتنشئة عند الماء (ἐξέθρεψέ με) مقارنة بالقيادة في العبري.",
    pulse: "الراحة في المزمور عطية يرتّبها الراعي، لا استرخاءً ننتزعه وحدنا: هو يُربض وهو يورد إلى مياه ساكنة.",
    prompt: "ما المساحة الهادئة الصغيرة التي تحتاج اليوم أن «تستريح» فيها مع الله دون عجلة؟",
    wordIds: []
  },
  {
    n: 3, act: 1, voice: "ضمير الغائب (هو)", voiceType: "third",
    copNote: "تظهر كلمة ⲯⲩⲭⲏ ذات الأصل اليوناني (النفس)، ولا يكفي هذا وحده لحسم أصل كل النص القبطي.",
    diffNote: "تبدأ العبارة العبرية بتقديم المفعول «نفسي يردّ» لتوكيد الاستعادة؛ وفي التصنيف الصرفي للفعل خلاف مسجّل (Piel / Polel).",
    pulse: "قبل أن يرشدك الراعي إلى «الطريق»، يردّ «نفسك» المشتتة إليه — والضمان هنا هو اسمه الأمين، لا مهارتنا.",
    prompt: "أين شعرت أن نفسك مُشتتة أو متعبة وتحتاج إلى «ردّ» هادئ قبل أي قرار؟",
    wordIds: ["shuv", "psyche"]
  },
  {
    n: 4, act: 2, voice: "نقطة التحوّل · المخاطب (أنت)", voiceType: "second",
    copNote: "الفقرة القبطية الرابعة تضم علامتين داخليتين (3) و(4) — نعرضها كاملة دون تقسيم قسري.",
    diffNote: "هنا بالضبط يتحوّل الضمير في الشواهد الأربعة من «هو» إلى «أنت»! ولفظ צַלְמָוֶת له قراءتان معجميتان مفتوحتان.",
    pulse: "قلب المزمور النابض: لم يَعِد الله بإخفاء الوادي، بل غيّر المسافة داخله — ففي العتمة يصير الحديث من «عنه» إلى «معك أنت».",
    prompt: "في أصعب «وادٍ» تمرّ به الآن، ماذا يتغيّر في قلبك لو خاطبت الله مباشرة قائلًا: «لأنك أنت معي»؟",
    wordIds: ["tsalmavet"]
  },
  {
    n: 5, act: 3, voice: "ضمير المخاطب (أنت)", voiceType: "second",
    copNote: "الفقرة القبطية الخامسة تضم ثلاث علامات داخلية (4) و(5) و(6). وتركيب ⲁⲙⲁϩⲓ ما زال غير محسوم نحويًا.",
    diffNote: "العبري يقول «كأسي ريّا»، بينما السبعينية (Brenton 22:5) تقول «كأسك μεθύσκον ὡς κράτιστον» — صياغة مركبة تحتاج دراسة أوسع.",
    pulse: "تنتقل الصورة من الراعي إلى المضيف الكريم: الله لا ينقذك فقط من الخطر، بل يولِم لك مائدة كرامة ودهن فرح أمام ما يضايقك.",
    prompt: "أين لمست «مائدة» ونعمة هادئة وسط ضيق أو تحدٍّ كنت تظن أنه سيغلبك؟",
    wordIds: ["neh", "thohs", "methyskon"]
  },
  {
    n: 6, act: 3, voice: "ضمير المخاطب ← رجاء البيت", voiceType: "second",
    copNote: "الفقرة السادسة تحمل العلامة (7)؛ وقراءة ⲡⲉⲕⲛⲁⲓ أولية بمعنى رحمتك/حنانك.",
    diffNote: "العبري يذكر «خيرًا ورحمة» (טוֹב וָחֶסֶד) بصيغة ثنائية، بينما المستخرج من Brenton يذكر «رحمتك» منفردة دون مقابل مستقل للخير.",
    pulse: "الفعل العبري «يتبعانني» يحمل قوة الملاحقة الوفية: الخير والعهد الثابت لا يتأخران عنك، بل يلاحقانك كل الأيام حتى البيت.",
    prompt: "اذكر علامة واحدة من «الخير والرحمة» لحقت بك هذا الأسبوع ولو من حيث لم تتوقع.",
    wordIds: ["hesed", "peknai"]
  }
];

const WORDS = [
  {
    id: "tsalmavet", term: "צַלְמָוֶת", lang: "عبري", langCls: "p23-heb", refVerse: 4,
    translit: "tsalmāwet", code: "BDB · H6757", status: "خلاف معجمي مفتوح", statusCls: "p23-open",
    source: "Brown–Driver–Briggs (BDB)، ص 853b في ترقيم الطبعة",
    gloss: "«ظل الموت» أو «الظلمة العميقة / الظل الثقيل»",
    adds: "اللغة العربية تحسمها في «ظل الموت» لأن الصيغة تقارب كلمتي צֵל (ظل) وמָוֶת (موت)، بينما الدراسات المعجمية تترك المجال مفتوحًا أيضًا لمعنى «الظلمة الكثيفة».",
    openNote: "يبقى الخلاف مفتوحًا في نموذج رِحلة؛ لا نُغلق قراءة معجمية متنازعًا فيها بعبارة جازمة."
  },
  {
    id: "hesed", term: "חֶסֶד", lang: "عبري", langCls: "p23-heb", refVerse: 6,
    translit: "ḥesed", code: "BDB · H2617", status: "موثق معجميًا", statusCls: "p23-ok",
    source: "Brown–Driver–Briggs (BDB)، H2617 — مزمور 23:6",
    gloss: "اللطف، الرحمة، المحبة الوفية المرتبطة بالعهد",
    adds: "مفردة «رحمة» وحدها لا تسع مجال اللفظ العبري؛ فهو يجمع بين الحنان العملي والوفاء الثابت غير المتقلّب.",
    openNote: "يُدرس الارتباط مع ἔλεος في السبعينية وⲡⲉⲕⲛⲁⲓ في القبطي كاستعمالات سياقية لا كمعادلة جامدة."
  },
  {
    id: "shuv", term: "יְשׁוֹבֵב", lang: "عبري", langCls: "p23-heb", refVerse: 3,
    translit: "yᵉšôbēb", code: "الجذر שׁוּב", status: "قيد المراجعة", statusCls: "p23-warn",
    source: "BDB — مدخل שׁוּב، معنى الرد والاستعادة (مزمور 23:3)",
    gloss: "يردّ، يُعيد، يُرجع النفس إلى موضعها",
    adds: "الصورة الحركية أقرب إلى «إعادة الضال أو المنهك إلى الحياة والانتعاش»، وليست مجرد مواساة عابرة.",
    openNote: "التصنيف الصرفي للفعل يسجّل اختلافًا بين Piel وPolel، فيُحفظ هذا التباين صراحة."
  },
  {
    id: "neh", term: "ⲛⲉϩ", lang: "قبطي بحيري", langCls: "p23-cop", refVerse: 5,
    translit: "neh", code: "Crum · ص 240b", status: "موثق معجميًا", statusCls: "p23-ok",
    source: "W. E. Crum، القاموس القبطي، ص 240b",
    gloss: "اسم بمعنى «الزيت»",
    adds: "في فقرة مزمور 22:5 البحيرية تظهر الكلمة في عبارة ⲁⲕⲑⲱϩⲥ ⲛ̀ⲧⲁⲁⲫⲉ ⲛ̀ⲟⲩⲛⲉϩ («دهنت رأسي بزيت»).",
    openNote: "لا يُحوّل المعنى المعجمي المفرد إلى حكم نحوي على كامل التركيب."
  },
  {
    id: "thohs", term: "ⲑⲱϩⲥ", lang: "قبطي بحيري", langCls: "p23-cop", refVerse: 5,
    translit: "thōhs", code: "Crum · ص 461b", status: "موثق معجميًا", statusCls: "p23-ok",
    source: "Crum، ص 461b — شاهد Psalm 22:5 B ومقابل λιπαίνω",
    gloss: "فعل الدهن / المسح بالزيت",
    adds: "توثيق شاهد المزمور نفسه داخل معجم Crum يمنح القارئ صلة مباشرة بين المفردة القبطية والمقابل السبعيني.",
    openNote: "تُحفظ مقارنة نسخة Labib مع شاهد Coptic SCRIPTORIUM كمسألة مفتوحة منفصلة."
  },
  {
    id: "methyskon", term: "μεθύσκον ὡς κράτιστον", lang: "يوناني LXX", langCls: "p23-grc", refVerse: 5,
    translit: "methyskon hōs kratiston", code: "Brenton 22:5", status: "يحتاج تحليلًا أوسع", statusCls: "p23-open",
    source: "Brenton 1851، مع مقابلة Rahlfs–Hanhart 2006",
    gloss: "صياغة مركبة للكأس: «مُروٍ / مُسكر كأجود ما يكون»",
    adds: "فان دايك تترجم العبري بوضوح «كأسي ريّا»، أما السبعينية فتقدّم تعبيرًا أغنى بالاستعارة («كأسك...»).",
    openNote: "الصياغة مثبتة في Rahlfs–Hanhart وتحتاج تحليلًا نحويًا وسياقيًا ومقارنة طبعات قبل أي ترجيح."
  },
  {
    id: "psyche", term: "ⲯⲩⲭⲏ", lang: "قبطي بحيري", langCls: "p23-cop", refVerse: 3,
    translit: "psychē", code: "مقترض يوناني", status: "قيد المراجعة", statusCls: "p23-warn",
    source: "ملاحظة المقارنة اللفظية لمزمور 22:3 في المستودع",
    gloss: "النفس / الحياة (لفظ يوناني الأصل في النص القبطي)",
    adds: "ظهور المفردة اليونانية داخل القبطي يعكس تفاعل اللغات في مصر المسيحية.",
    openNote: "لا يثبت وحده أن كل النص القبطي تُرجم مباشرة من شاهد يوناني واحد."
  },
  {
    id: "peknai", term: "ⲡⲉⲕⲛⲁⲓ", lang: "قبطي بحيري", langCls: "p23-cop", refVerse: 6,
    translit: "peknai", code: "قراءة أولية", status: "قيد المراجعة", statusCls: "p23-warn",
    source: "فقرة Labib المحلية 22:6 — يحتاج توثيق lemma",
    gloss: "«رحمتك / حنانك» (قراءة أولية)",
    adds: "يتوافق التركيب في البحيري مع السبعينية في إبراز مخاطبة الله («رحمتك») بضمير المخاطب.",
    openNote: "يحتاج ربطًا موثّقًا بمدخل Crum / CDO قبل اعتماده كمدخل معجمي نهائي."
  }
];

const ECHOES = [
  {
    type: "nt", badge: "صدى موضوعي · عهد جديد", badgeCls: "p23-ok",
    title: "الراعي الصالح الذي يبذل نفسه", ref: "يوحنا 10:11، 14", openRef: "يو 10:11",
    quote: "«أَنَا هُوَ ٱلرَّاعِي ٱلصَّالِحُ، وَٱلرَّاعِي ٱلصَّالِحُ يَبْذِلُ نَفْسَهُ عَنِ ٱلْخِرَافِ... أَمَّا أَنَا فَإِنِّي ٱلرَّاعِي ٱلصَّالِحُ، وَأَعْرِفُ خَاصَّتِي وَخَاصَّتِي تَعْرِفُنِي»",
    link: "ارتباط مع مزمور 23:1–3",
    note: "يمتد لقب الراعي في العهد الجديد إلى معرفة شخصية وفداء؛ صدى وتتميم موضوعي لا اقتباس حرفي."
  },
  {
    type: "nt", badge: "صدى لفظي وموضوعي · عهد جديد", badgeCls: "p23-ok",
    title: "ينابيع ماء حية ومراعي الأبدية", ref: "رؤيا 7:17", openRef: "رؤ 7:17",
    quote: "«لِأَنَّ ٱلْخَرُوفَ ٱلَّذِي فِي وَسَطِ ٱلْعَرْشِ يَرْعَاهُمْ، وَيَقْتَادُهُمْ إِلَى يَنَابِيعِ مَاءٍ حَيَّةٍ، وَيَمْسَحُ ٱللهُ كُلَّ دَمْعَةٍ مِنْ عُيُونِهِمْ»",
    link: "ارتباط مع مزمور 23:2 و23:6",
    note: "صورة الراعي ومياه الراحة تعود في سفر الرؤيا بصياغة سماوية تكتمل فيها حركة المزمور نحو السكن الدائم."
  },
  {
    type: "nt", badge: "ألقاب الرعاية · رسائل", badgeCls: "p23-ok",
    title: "راعي الخراف العظيم وراعي النفوس", ref: "عبرانيين 13:20 · 1 بطرس 2:25", openRef: "عب 13:20",
    quote: "«رَاعِيَ ٱلْخِرَافِ ٱلْعَظِيمَ، رَبَّنَا يَسُوعَ، بِدَمِ ٱلْعَهْدِ ٱلْأَبَدِيِّ» · «لَكِنَّكُمْ رَجَعْتُمُ ٱلْآنَ إِلَى رَاعِي نُفُوسِكُمْ وَأُسْقُفِهَا»",
    link: "ارتباط مع مزمور 23:1 و23:3",
    note: "مقابلة موضوعية تجمع بين صورة الراعي وردّ النفس دون ادعاء اقتباس نصي مباشر."
  },
  {
    type: "liturgy", badge: "قراءة ليتورجية وكنيسة", badgeCls: "p23-gold",
    title: "المائدة والكأس والأجبية وطقس التكريس", ref: "مرقس 14:22–24 · 1 كورنثوس 10:16", openRef: "1كو 10:16",
    quote: "«كَأْسُ ٱلْبَرَكَةِ ٱلَّتِي نُبَارِكُهَا، أَلَيْسَتْ هِيَ شَرِكَةَ دَمِ ٱلْمَسِيحِ؟ ٱلْخُبْزُ ٱلَّذِي نَكْسِرُهُ، أَلَيْسَ هُوَ شَرِكَةَ جَسَدِ ٱلْمَسِيحِ؟»",
    link: "ارتباط قرائي مع مزمور 23:5 (مفصول عن النص المزموري)",
    note: "يُستخدم المزمور 22 (23) في سياق صلاة الساعة الثالثة بالأجبية، وظهر تاريخيًا في طقس تكريس الكنيسة والمذبح (Horner، ص 13)."
  },
  {
    type: "fathers", badge: "قراءة آبائية (قيد المراجعة)", badgeCls: "p23-warn",
    title: "الراعي والوليمة الروحية في تفسير الآباء", ref: "أغسطينوس · ثيودوريت القورشي", openRef: "",
    quote: "مواضع مسجلة في بحث رِحلة: Enarrationes in Psalmos XXII لأغسطينوس، وInterpretatio in Psalmos 22 لثيودوريت القورشي.",
    link: "الحالة: المواضع محددة، والاقتباس العربي النهائي قيد المراجعة",
    note: "نحفظ موضع المصدر فقط حتى اعتماد ترجمة عربية مراجعة، بدون اقتباس آلي من الذاكرة."
  }
];

const memoryStore = {};
const safeRead = (key, fallback) => {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return memoryStore[key] !== undefined ? memoryStore[key] : fallback;
  }
};
const safeWrite = (key, val) => {
  memoryStore[key] = val;
  try {
    window.localStorage.setItem(key, JSON.stringify(val));
    return true;
  } catch (e) {
    return false;
  }
};
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));

function ensureStyles() {
  if (document.getElementById("rehla-p23-exp-style")) return;
  const style = document.createElement("style");
  style.id = "rehla-p23-exp-style";
  style.textContent = `
    .p23x{margin:12px 0 18px;border:1px solid #ded8cc;border-radius:18px;background:#f4f0e7;color:#24332e;overflow:hidden;box-shadow:0 8px 24px rgba(38,59,53,.06);font-family:inherit}
    .p23x,.p23x *{box-sizing:border-box}
    .p23x-head{background:#fffdf8;border-bottom:1px solid #ded8cc;padding:14px 16px}
    .p23x-kicker{display:inline-block;font-size:11px;font-weight:700;color:#a47b3b;background:#f5ede0;border:1px solid #e7d6b8;padding:2px 9px;border-radius:999px}
    .p23x-head h4{margin:7px 0 3px;font-size:17px;color:#24332e}
    .p23x-head p{margin:0;font-size:12px;color:#62726a;line-height:1.7}
    .p23x-tabs{display:flex;gap:6px;flex-wrap:nowrap;overflow-x:auto;margin-top:11px;padding-bottom:2px;scrollbar-width:none}
    .p23x-tabs::-webkit-scrollbar{display:none}
    .p23x-tab{flex:0 0 auto;border:1px solid #d8d1c4;background:#fffdf8;color:#5f6f67;border-radius:999px;padding:6px 12px;font-size:12px;font-weight:700;cursor:pointer;font-family:inherit}
    .p23x-tab.is-active{background:#31584b;border-color:#31584b;color:#fffdf8}
    .p23x-body{padding:14px}
    .p23x-panel[hidden]{display:none}
    .p23x-card{background:#fffdf8;border:1px solid #ded8cc;border-radius:15px;padding:14px;margin-bottom:12px}
    .p23x-card:last-child{margin-bottom:0}
    .p23x-acts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
    @media(max-width:600px){.p23x-acts{grid-template-columns:1fr}}
    .p23x-act{text-align:right;border:1px solid #ded8cc;background:#f4f0e7;border-radius:12px;padding:10px;cursor:pointer;color:#24332e;font-family:inherit}
    .p23x-act.is-active{background:#e6eee9;border-color:#31584b}
    .p23x-act.is-pivot.is-active{background:#f5ede0;border-color:#a47b3b}
    .p23x-act strong{display:block;font-size:12px;margin:4px 0 2px}
    .p23x-act small{display:block;font-size:11px;color:#62726a}
    .p23x-svg{width:100%;height:auto;display:block;margin:10px 0 4px}
    .p23x-orbs{display:flex;align-items:center;gap:7px;flex-wrap:wrap;justify-content:space-between;margin-top:8px}
    .p23x-orb-row{display:flex;gap:6px;flex-wrap:wrap}
    .p23x-orb{width:34px;height:34px;border-radius:999px;border:1px solid #d5cebf;background:#fffdf8;color:#24332e;font-weight:800;font-size:13px;cursor:pointer;position:relative;font-family:inherit}
    .p23x-orb.is-pivot{border-color:#a47b3b}
    .p23x-orb.is-active{background:#31584b;border-color:#31584b;color:#fffdf8}
    .p23x-orb.is-saved::after{content:"";position:absolute;top:-2px;left:-2px;width:8px;height:8px;border-radius:999px;background:#a47b3b}
    .p23x-verse-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding-bottom:10px;border-bottom:1px solid #e7e1d6}
    .p23x-badge{display:inline-block;font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px}
    .p23x-ok{background:#e3efe8;color:#235340}
    .p23x-warn{background:#fbf2e1;color:#7a5418}
    .p23x-open{background:#f4e8e6;color:#7c352d}
    .p23x-gold{background:#f5ede0;color:#8a6328;border:1px solid #e7d6b8}
    .p23x-ar{font-family:"Amiri","Noto Naskh Arabic","Traditional Arabic",Georgia,serif;text-align:center;line-height:2.15;margin:16px 0;color:#24332e}
    .p23x-mini{border:1px solid #d8d1c4;background:#fffdf8;color:#31584b;border-radius:9px;padding:4px 9px;font-size:11px;font-weight:700;cursor:pointer;font-family:inherit}
    .p23x-mini.is-active{background:#31584b;color:#fffdf8;border-color:#31584b}
    .p23x-pulse{font-size:13px;line-height:1.85;background:#f5ede0;border-radius:11px;padding:10px 12px;margin:0;color:#24332e}
    .p23x-pills{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;align-items:center}
    .p23x-witness-grid{display:grid;grid-template-columns:1fr;gap:9px;margin-top:10px}
    @media(min-width:700px){.p23x-witness-grid.is-side{grid-template-columns:repeat(3,minmax(0,1fr))}}
    .p23x-wcard{background:#f4f0e7;border:1px solid #ded8cc;border-radius:12px;padding:11px}
    .p23x-whead{display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;padding-bottom:6px;margin-bottom:7px;border-bottom:1px solid #ded8cc;font-size:11px}
    .p23x-heb{font-family:"SBL Hebrew","Ezra SIL","Times New Roman",serif;direction:rtl;unicode-bidi:isolate}
    .p23x-grc{font-family:"Gentium Plus","Palatino Linotype",Georgia,serif;direction:ltr;unicode-bidi:isolate}
    .p23x-cop{font-family:"New Athena Unicode","Antinoou","Segoe UI Historic","Noto Sans Coptic",serif;direction:ltr;unicode-bidi:isolate}
    .p23x-wtext{margin:0;font-size:16px;line-height:1.9;color:#24332e}
    .p23x-wnote{margin:7px 0 0;padding-top:6px;border-top:1px solid #ded8cc;font-size:11px;color:#5f6f67;line-height:1.7}
    .p23x-word-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
    @media(min-width:640px){.p23x-word-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
    .p23x-word-btn{text-align:right;background:#f4f0e7;border:1px solid #ded8cc;border-radius:12px;padding:9px;cursor:pointer;color:#24332e;font-family:inherit}
    .p23x-word-btn.is-active{background:#e6eee9;border-color:#31584b}
    .p23x-word-btn strong{display:block;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .p23x-word-btn small{display:block;font-size:11px;color:#62726a;margin-top:2px}
    .p23x-echo-quote{margin:8px 0;padding:10px 12px;border-right:3px solid #a47b3b;background:#f4f0e7;border-radius:10px;font-family:"Amiri","Noto Naskh Arabic",Georgia,serif;font-size:16px;line-height:2;color:#24332e}
    .p23x-note-box{width:100%;border:1px solid #d5cebf;border-radius:12px;padding:10px 12px;font-family:inherit;font-size:13px;line-height:1.8;background:#fffdf8;color:#24332e;min-height:74px;resize:vertical}
    .p23x-note-row{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:8px}
    .p23x-save-btn{background:#31584b;color:#fffdf8;border:0;border-radius:10px;padding:7px 14px;font-size:12px;font-weight:700;cursor:pointer;font-family:inherit}
    .p23x-alert{background:#fbf2e1;color:#7a5418;border-radius:10px;padding:9px 11px;font-size:11px;line-height:1.75}
    .p23x-split{display:grid;grid-template-columns:1fr;gap:9px;margin-top:10px}
    @media(min-width:640px){.p23x-split{grid-template-columns:1fr 1fr}}
  `;
  document.head.appendChild(style);
}

let cachedExtract = null;
async function loadFourWitnesses() {
  if (cachedExtract) return cachedExtract;
  const res = await fetch("./data/research/PSALM_23_FOUR_WITNESS_EXTRACT.json", { cache: "force-cache" });
  if (!res.ok) throw new Error("Unable to load Psalm 23 four-witness extract");
  cachedExtract = await res.json();
  return cachedExtract;
}

export async function mountPsalm23Experience(container, { openRef } = {}) {
  if (!container) return;
  ensureStyles();
  container.innerHTML = '<div class="p23x"><div class="p23x-body"><p style="margin:0;font-size:12px;color:#5f6f67">جاري تحميل تجربة مزمور 23 (22) التفاعلية...</p></div></div>';
  let extract;
  try {
    extract = await loadFourWitnesses();
  } catch (err) {
    container.innerHTML = '<div class="p23x"><div class="p23x-body"><div class="p23x-alert">تعذر تحميل بيانات الشواهد الأربعة محليًا؛ ما زالت الأقسام البحثية متاحة بالأسفل.</div></div></div>';
    return;
  }
  if (!container.isConnected) return;

  const w = extract.witnesses || {};
  const getVerse = (n) => {
    const i = n - 1;
    return {
      ...VERSE_META[i],
      ar: w.arabic_van_dyck?.verses?.[i]?.text || "",
      heb: w.hebrew_wlc?.verses?.[i]?.text || "",
      grc: w.greek_lxx_brenton?.verses?.[i]?.text || "",
      cop: w.bohairic_coptic?.paragraphs?.[i]?.text || ""
    };
  };

  const state = {
    tab: "journey",
    verse: 1,
    wordId: "tsalmavet",
    echoFilter: "all",
    sideBySide: false,
    fontSize: 22,
    bookmarks: safeRead("rehla_p23_bookmarks_v1", []),
    notes: safeRead("rehla_p23_notes_v1", {})
  };

  const root = document.createElement("section");
  root.className = "p23x";
  root.setAttribute("data-psalm23-experience", "true");
  root.innerHTML = `
    <header class="p23x-head">
      <span class="p23x-kicker">تجربة الدراسة التفاعلية · مسودة للمراجعة</span>
      <h4>رحلة داخل مزمور الراعي: ٢٣ (٢٢)</h4>
      <p>من الحديث «عن الله» إلى مخاطبته «أنت معي» — شواهد أربعة حرفية مع فصل الترقيم والمصادر.</p>
      <div class="p23x-tabs" role="tablist" aria-label="أقسام دراسة مزمور 23">
        <button type="button" class="p23x-tab is-active" data-p23-tab="journey">الرحلة</button>
        <button type="button" class="p23x-tab" data-p23-tab="words">مختبر الكلمة</button>
        <button type="button" class="p23x-tab" data-p23-tab="echoes">الصدى والتأمل</button>
      </div>
    </header>
    <div class="p23x-body">
      <div class="p23x-panel" data-p23-panel="journey"></div>
      <div class="p23x-panel" data-p23-panel="words" hidden></div>
      <div class="p23x-panel" data-p23-panel="echoes" hidden></div>
    </div>
  `;
  container.innerHTML = "";
  container.appendChild(root);

  const panels = {
    journey: root.querySelector('[data-p23-panel="journey"]'),
    words: root.querySelector('[data-p23-panel="words"]'),
    echoes: root.querySelector('[data-p23-panel="echoes"]')
  };

  const switchTab = (tab) => {
    state.tab = tab;
    root.querySelectorAll("[data-p23-tab]").forEach((b) => b.classList.toggle("is-active", b.dataset.p23Tab === tab));
    Object.entries(panels).forEach(([k, el]) => { el.hidden = k !== tab; });
    if (tab === "journey") renderJourney();
    if (tab === "words") renderWords();
    if (tab === "echoes") renderEchoes();
  };

  const renderArc = () => {
    const pts = [
      { n: 1, x: 545, y: 36, c: "#31584b" },
      { n: 2, x: 455, y: 22, c: "#31584b" },
      { n: 3, x: 365, y: 26, c: "#31584b" },
      { n: 4, x: 265, y: 38, c: "#a47b3b" },
      { n: 5, x: 165, y: 24, c: "#a47b3b" },
      { n: 6, x: 65, y: 32, c: "#31584b" }
    ];
    return `<svg class="p23x-svg" viewBox="0 0 600 62" role="img" aria-label="خط التحوّل في مزمور 23">
      <path d="M550 36 Q410 12 280 36 T50 32" fill="none" stroke="#31584b" stroke-opacity=".18" stroke-width="2.5" stroke-dasharray="4 4"/>
      ${pts.map((p) => {
        const active = p.n === state.verse;
        const r = active ? 13 : 9;
        return `<g data-p23-v="${p.n}" style="cursor:pointer">
          ${p.n === 4 ? `<circle cx="${p.x}" cy="${p.y}" r="${r + 4}" fill="none" stroke="#a47b3b" stroke-opacity=".45" stroke-width="1.5"/>` : ""}
          <circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${active ? p.c : "#fffdf8"}" stroke="${p.c}" stroke-width="2"/>
          <text x="${p.x}" y="${p.y + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="${active ? "#fffdf8" : "#24332e"}">${ARABIC_DIGITS[p.n]}</text>
          ${p.n === 4 ? `<text x="${p.x}" y="58" text-anchor="middle" font-size="11" font-weight="700" fill="#a47b3b">التحوّل</text>` : ""}
        </g>`;
      }).join("")}
    </svg>`;
  };

  const renderJourney = () => {
    const v = getVerse(state.verse);
    const saved = state.bookmarks.includes(v.n);
    panels.journey.innerHTML = `
      <div class="p23x-card">
        <div class="p23x-acts">
          <button type="button" class="p23x-act ${v.act === 1 ? "is-active" : ""}" data-p23-act="1">
            <span class="p23x-badge p23-ok">١–٣ · الغائب</span>
            <strong>الراعي والمرعى والهداية</strong>
            <small>يربضني · يوردني · يرد نفسي</small>
          </button>
          <button type="button" class="p23x-act is-pivot ${v.act === 2 ? "is-active" : ""}" data-p23-act="2">
            <span class="p23x-badge p23-gold">٤ · نقطة التحوّل</span>
            <strong>في الوادي: «أنت معي»</strong>
            <small>تحوّل المسافة إلى حضور مباشر</small>
          </button>
          <button type="button" class="p23x-act ${v.act === 3 ? "is-active" : ""}" data-p23-act="3">
            <span class="p23x-badge p23-ok">٥–٦ · مضيف وبيت</span>
            <strong>المائدة والزيت والسكن</strong>
            <small>ترتّب · مسحت · خير ورحمة</small>
          </button>
        </div>
        ${renderArc()}
        <div class="p23x-orbs">
          <div class="p23x-orb-row">
            ${VERSE_META.map((m) => `<button type="button" class="p23x-orb ${m.n === v.n ? "is-active" : ""} ${m.n === 4 ? "is-pivot" : ""} ${state.bookmarks.includes(m.n) ? "is-saved" : ""}" data-p23-v="${m.n}" aria-label="الآية ${m.n}">${ARABIC_DIGITS[m.n]}</button>`).join("")}
          </div>
          <div style="display:flex;gap:6px">
            <button type="button" class="p23x-mini" data-p23-nav="-1" ${v.n === 1 ? "disabled" : ""}>→ السابقة</button>
            <button type="button" class="p23x-mini" data-p23-nav="1" ${v.n === 6 ? "disabled" : ""}>التالية ←</button>
          </div>
        </div>
      </div>

      <article class="p23x-card">
        <div class="p23x-verse-bar">
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
            <span class="p23x-badge" style="background:#31584b;color:#fffdf8">مزمور ٢٣ : ${ARABIC_DIGITS[v.n]}</span>
            <span class="p23x-badge ${v.voiceType === "second" ? "p23-gold" : "p23-ok"}">${esc(v.voice)}</span>
          </div>
          <div style="display:flex;gap:5px;align-items:center">
            <button type="button" class="p23x-mini" data-p23-font="-2" title="تصغير الخط">أ−</button>
            <button type="button" class="p23x-mini" data-p23-font="2" title="تكبير الخط">أ+</button>
            <button type="button" class="p23x-mini ${saved ? "is-active" : ""}" data-p23-bookmark>${saved ? "★ محفوظة" : "☆ حفظ"}</button>
          </div>
        </div>
        <p class="p23x-ar" style="font-size:${state.fontSize}px">${esc(v.ar)}</p>
        <p class="p23x-pulse"><strong>نبضة الآية:</strong> ${esc(v.pulse)}</p>
        <div class="p23x-pills">
          ${v.wordIds.length
            ? `<span style="font-size:11px;color:#62726a">كلمات موثّقة:</span>` + v.wordIds.map((wid) => {
              const wd = WORDS.find((x) => x.id === wid);
              return `<button type="button" class="p23x-mini" data-p23-openword="${esc(wd.id)}"><span class="${wd.langCls}">${esc(wd.term)}</span> ← مختبر الكلمة</button>`;
            }).join("")
            : `<button type="button" class="p23x-mini" data-p23-gotowords>استكشف مختبر الكلمة ←</button>`}
        </div>
      </article>

      <div class="p23x-card">
        <div class="p23x-verse-bar" style="margin-bottom:9px">
          <strong style="font-size:13px">الشواهد النصية الأربعة (الآية نفسها)</strong>
          <div style="display:flex;gap:5px">
            <button type="button" class="p23x-mini ${!state.sideBySide ? "is-active" : ""}" data-p23-layout="stack">عمودي</button>
            <button type="button" class="p23x-mini ${state.sideBySide ? "is-active" : ""}" data-p23-layout="side">متجاور</button>
          </div>
        </div>
        <div class="p23x-alert"><strong>تنبيه ترقيم:</strong> رقم المزمور <strong>23</strong> في العبري الماسوري وفان دايك، و<strong>22</strong> في السبعينية والقبطي البحيري. الفقرات القبطية لا تُفترض مساويةً آليًا لآية واحدة.</div>
        <div class="p23x-witness-grid ${state.sideBySide ? "is-side" : ""}">
          <div class="p23x-wcard">
            <div class="p23x-whead"><strong>العبري الماسوري</strong><span dir="ltr">WLC · 23:${v.n}</span></div>
            <p class="p23x-wtext p23-heb">${esc(v.heb)}</p>
            <p class="p23x-wnote">${esc(v.diffNote)}</p>
          </div>
          <div class="p23x-wcard">
            <div class="p23x-whead"><strong>اليوناني السبعيني</strong><span dir="ltr">Brenton · 22:${v.n}</span></div>
            <p class="p23x-wtext p23-grc">${esc(v.grc)}</p>
          </div>
          <div class="p23x-wcard">
            <div class="p23x-whead"><strong>القبطي البحيري</strong><span dir="ltr">Labib · 22:${v.n}</span></div>
            <p class="p23x-wtext p23-cop">${esc(v.cop)}</p>
            <p class="p23x-wnote">${esc(v.copNote)}</p>
          </div>
        </div>
      </div>
    `;

    panels.journey.querySelectorAll("[data-p23-v]").forEach((el) => el.addEventListener("click", () => {
      state.verse = Number(el.dataset.p23V);
      renderJourney();
    }));
    panels.journey.querySelectorAll("[data-p23-act]").forEach((el) => el.addEventListener("click", () => {
      state.verse = { 1: 1, 2: 4, 3: 5 }[Number(el.dataset.p23Act)];
      renderJourney();
    }));
    panels.journey.querySelectorAll("[data-p23-nav]").forEach((el) => el.addEventListener("click", () => {
      state.verse = Math.max(1, Math.min(6, state.verse + Number(el.dataset.p23Nav)));
      renderJourney();
    }));
    panels.journey.querySelectorAll("[data-p23-font]").forEach((el) => el.addEventListener("click", () => {
      state.fontSize = Math.max(17, Math.min(30, state.fontSize + Number(el.dataset.p23Font)));
      renderJourney();
    }));
    panels.journey.querySelector("[data-p23-bookmark]")?.addEventListener("click", () => {
      const i = state.bookmarks.indexOf(state.verse);
      if (i === -1) state.bookmarks.push(state.verse);
      else state.bookmarks.splice(i, 1);
      safeWrite("rehla_p23_bookmarks_v1", state.bookmarks);
      renderJourney();
    });
    panels.journey.querySelectorAll("[data-p23-layout]").forEach((el) => el.addEventListener("click", () => {
      state.sideBySide = el.dataset.p23Layout === "side";
      renderJourney();
    }));
    panels.journey.querySelectorAll("[data-p23-openword]").forEach((el) => el.addEventListener("click", () => {
      state.wordId = el.dataset.p23Openword;
      switchTab("words");
    }));
    panels.journey.querySelector("[data-p23-gotowords]")?.addEventListener("click", () => switchTab("words"));
  };

  const renderWords = () => {
    const wItem = WORDS.find((x) => x.id === state.wordId) || WORDS[0];
    panels.words.innerHTML = `
      <div class="p23x-card">
        <div class="p23x-word-grid">
          ${WORDS.map((item) => `<button type="button" class="p23x-word-btn ${item.id === wItem.id ? "is-active" : ""}" data-p23-word="${esc(item.id)}">
            <strong class="${item.langCls}">${esc(item.term)}</strong>
            <small>${esc(item.lang)} · آية ${ARABIC_DIGITS[item.refVerse]}</small>
          </button>`).join("")}
        </div>
      </div>
      <div class="p23x-card">
        <div class="p23x-verse-bar">
          <div>
            <span class="${wItem.langCls}" style="font-size:24px;font-weight:700">${esc(wItem.term)}</span>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;align-items:center">
              <span class="p23x-badge ${wItem.statusCls}">${esc(wItem.status)}</span>
              <span style="font-size:11px;color:#62726a" dir="ltr">${esc(wItem.translit)}</span>
              <span style="font-size:11px;color:#62726a">· ${esc(wItem.code)}</span>
            </div>
          </div>
          <button type="button" class="p23x-mini" data-p23-jump="${wItem.refVerse}">افتح الآية ${ARABIC_DIGITS[wItem.refVerse]}</button>
        </div>
        <div class="p23x-split">
          <div class="p23x-wcard">
            <strong style="font-size:12px;color:#31584b">١. المعنى المعجمي المباشر</strong>
            <p style="margin:6px 0;font-size:14px;font-weight:700;line-height:1.7">${esc(wItem.gloss)}</p>
            <p class="p23x-wnote"><strong>المصدر:</strong> ${esc(wItem.source)}</p>
          </div>
          <div class="p23x-wcard" style="background:#e6eee9">
            <strong style="font-size:12px;color:#31584b">٢. ما الذي يضيفه الأصل للترجمة؟</strong>
            <p style="margin:6px 0 0;font-size:13px;line-height:1.85">${esc(wItem.adds)}</p>
          </div>
        </div>
        <div class="p23x-alert" style="margin-top:10px"><strong>حدود الجزم:</strong> ${esc(wItem.openNote)}</div>
      </div>
    `;
    panels.words.querySelectorAll("[data-p23-word]").forEach((el) => el.addEventListener("click", () => {
      state.wordId = el.dataset.p23Word;
      renderWords();
    }));
    panels.words.querySelector("[data-p23-jump]")?.addEventListener("click", (e) => {
      state.verse = Number(e.currentTarget.dataset.p23Jump);
      switchTab("journey");
    });
  };

  const renderEchoes = () => {
    const v = getVerse(state.verse);
    const items = state.echoFilter === "all" ? ECHOES : ECHOES.filter((e) => e.type === state.echoFilter);
    const savedCount = Object.values(state.notes).filter((t) => String(t || "").trim()).length;
    panels.echoes.innerHTML = `
      <div class="p23x-card">
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;justify-content:space-between">
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            ${[["all", "الكل"], ["nt", "العهد الجديد"], ["liturgy", "ليتورجيا"], ["fathers", "الآباء"]].map(([k, lbl]) =>
              `<button type="button" class="p23x-mini ${state.echoFilter === k ? "is-active" : ""}" data-p23-ef="${k}">${lbl}</button>`
            ).join("")}
          </div>
          <span class="p23x-badge p23-gold">مقترح للمراجعة</span>
        </div>
      </div>
      ${items.map((e) => `
        <article class="p23x-card">
          <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center">
            <span class="p23x-badge ${e.badgeCls}">${esc(e.badge)}</span>
            <span style="font-size:12px;font-weight:700;color:#31584b">${esc(e.ref)}</span>
          </div>
          <h5 style="margin:8px 0 4px;font-size:14px;color:#24332e">${esc(e.title)}</h5>
          <blockquote class="p23x-echo-quote">${esc(e.quote)}</blockquote>
          <p style="margin:0;font-size:12px;line-height:1.8;color:#24332e"><strong>${esc(e.link)}:</strong> ${esc(e.note)}</p>
          ${e.openRef && typeof openRef === "function" ? `<button type="button" class="p23x-mini" style="margin-top:8px" data-p23-ref="${esc(e.openRef)}">افتح الشاهد في القارئ</button>` : ""}
        </article>
      `).join("")}
      <div class="p23x-card">
        <div class="p23x-verse-bar" style="margin-bottom:8px">
          <strong style="font-size:13px">مساحة صلاتي · آية ${ARABIC_DIGITS[v.n]}</strong>
          <span class="p23x-badge p23-ok">${savedCount} محفوظة محليًا</span>
        </div>
        <p style="margin:0 0 8px;font-size:12px;line-height:1.8;color:#5f6f67">${esc(v.prompt)}</p>
        <textarea class="p23x-note-box" data-p23-note placeholder="اكتب جملة واحدة: ماذا تقول للرب وأنت تقرأ هذه الآية اليوم؟">${esc(state.notes[v.n] || "")}</textarea>
        <div class="p23x-note-row">
          <div style="display:flex;gap:6px">
            <button type="button" class="p23x-save-btn" data-p23-savenote>حفظ على جهازي</button>
            <button type="button" class="p23x-mini" data-p23-clearnote>مسح</button>
          </div>
          <span data-p23-savestatus style="font-size:11px;color:#62726a"></span>
        </div>
      </div>
    `;
    panels.echoes.querySelectorAll("[data-p23-ef]").forEach((el) => el.addEventListener("click", () => {
      state.echoFilter = el.dataset.p23Ef;
      renderEchoes();
    }));
    panels.echoes.querySelectorAll("[data-p23-ref]").forEach((el) => el.addEventListener("click", () => openRef?.(el.dataset.p23Ref)));
    panels.echoes.querySelector("[data-p23-savenote]")?.addEventListener("click", () => {
      const val = (panels.echoes.querySelector("[data-p23-note]")?.value || "").trim();
      if (val) state.notes[v.n] = val;
      else delete state.notes[v.n];
      const ok = safeWrite("rehla_p23_notes_v1", state.notes);
      renderEchoes();
      const st = panels.echoes.querySelector("[data-p23-savestatus]");
      if (st) st.textContent = val ? (ok ? "تم الحفظ محليًا ✓" : "تم الحفظ لهذه الجلسة ✓") : "لا يوجد نص للحفظ";
    });
    panels.echoes.querySelector("[data-p23-clearnote]")?.addEventListener("click", () => {
      delete state.notes[v.n];
      safeWrite("rehla_p23_notes_v1", state.notes);
      renderEchoes();
    });
  };

  root.querySelectorAll("[data-p23-tab]").forEach((b) => b.addEventListener("click", () => switchTab(b.dataset.p23Tab)));
  renderJourney();
}
