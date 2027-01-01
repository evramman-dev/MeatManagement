(function(){
const H='rehla.study.history.v2';
let canonicalStudyModulePromise=null;
let pilotStudyModulePromise=null;
let studyMethodologyModulePromise=null;
const canonicalStudyAliases={JHN:'JOH',EZE:'EZK',JOE:'JOL'};

function studyWordArabicMorphology(word){
 const raw=String(word?.morphology||word?.parsing||"").trim();
 const lang=word?.lang;
 if(!raw)return "لا يحتوي سجل هذه المفردة على تحليل صرفي من المصدر، لذلك لا يمكن تحديد نوعها أو وظيفتها النحوية من هذه البيانات وحدها.";
 const greekCase={N:"الرفع",G:"المضاف إليه",D:"المجرور غير المباشر",A:"النصب",V:"النداء"};
 const gender={M:"مذكر",F:"مؤنث",N:"محايد"};
 const number={S:"مفرد",P:"جمع"};
 if(lang==="grc"){
  const parts=raw.toUpperCase().split("-");
  const pos=parts[0]||"";
  const second=parts[1]||"";
  const tail=parts[2]||"";
  const posNames={N:"اسم",V:"فعل",A:"صفة",T:"أداة تعريف",P:"ضمير",R:"حرف جر",D:"ظرف",C:"حرف عطف",X:"أداة أو جسيم لغوي",I:"صيغة تعجب"};
  const pieces=[];
  if(posNames[pos])pieces.push(posNames[pos]);
  if(pos==="V"&&second.length>=3){
   const tense={P:"المضارع",I:"الماضي الناقص",F:"المستقبل",A:"الأوريست (حدث ماضٍ يُعرض كوحدة)",X:"التام",Y:"ما قبل التام"}[second[0]];
   const voice={A:"المعلوم",M:"المتوسط",P:"المجهول",E:"المتوسط أو المجهول",D:"صيغة وسطية لازمة"}[second[1]];
   const mood={I:"الخبر",S:"الاحتمال أو التبعية",O:"التمني",M:"الأمر",N:"المصدر",P:"اسم الفاعل أو اسم المفعول (صيغة المشاركة)"}[second[2]];
   if(tense)pieces.push(tense);
   if(voice)pieces.push(voice);
   if(mood)pieces.push(mood);
   const person=tail.match(/^([123])([SP])/);
   if(person)pieces.push(({1:"المتكلم",2:"المخاطب",3:"الغائب"})[person[1]]+"، "+number[person[2]]);
   const participle=second[2]==="P"&&tail.length>=3;
   if(participle){
    const c=tail[0],n=tail[1],g=tail[2];
    if(gender[g])pieces.push(gender[g]);
    if(number[n])pieces.push(number[n]);
    if(greekCase[c])pieces.push("في حالة "+greekCase[c]);
   }
  }else{
   const morphology=second||"";
   const pronoun=pos==="P"&&/^[123]/.test(morphology);
   if(pronoun)pieces.push(({1:"ضمير المتكلم",2:"ضمير المخاطب",3:"ضمير الغائب"})[morphology[0]]);
   const offset=pronoun?1:0;
   const c=morphology[offset],n=morphology[offset+1],g=morphology[offset+2];
   if(greekCase[c])pieces.push("في حالة "+greekCase[c]);
   if(number[n])pieces.push(number[n]);
   if(gender[g])pieces.push(gender[g]);
  }
  if(pieces.length>1){
   let explanation="التحليل يصف الكلمة بأنها "+pieces.join("، ")+".";
   if(greekCase.G&&raw.toUpperCase().includes("G"))explanation+=" حالة المضاف إليه قد تعبّر عن الملكية أو التخصيص أو تأتي بعد حرف جر، ولا نختار المقابل العربي قبل فحص تركيب العبارة.";
   if(raw.toUpperCase().includes("-PAP-")||raw.toUpperCase().includes("-PMP-")||raw.toUpperCase().includes("-PPP-"))explanation+=" صيغة المشاركة تحمل وصفًا مرتبطًا بالفعل، وقد تُترجم باسم فاعل أو مفعول أو بجملة فعلية بحسب السياق.";
   return explanation;
  }
  if(/3rd\s+gen\s+sg/i.test(raw))return "ضمير غائب في حالة المضاف إليه، مفرد. تحدد الجملة ما إذا كان المقصود «له» أو «منه» أو «معه» أو معنى آخر.";
  return "رمز التحليل اليوناني محفوظ كما ورد من المصدر. لم نتمكن من تفكيك جميع علاماته آليًا، لذلك لن ننسب إليه وظيفة غير مؤكدة.";
 }
 if(lang==="he"){
  const code=raw.replace(/^H/i,"");
  const pos=code[0]||"";
  const posNames={N:"اسم",V:"فعل",A:"صفة",P:"ضمير",C:"حرف عطف",R:"حرف جر",D:"ظرف",T:"أداة أو علامة نحوية",S:"علامة صرفية"};
  const pieces=[];
  if(posNames[pos])pieces.push(posNames[pos]);
  if(pos==="V"){
   const stem=code[1]||"";
   const form=code[2]||"";
   const stems={q:"قال",n:"نيفعال",p:"پيعل",P:"پوَعَل",h:"هيفعيل",H:"هوفعال",t:"هتپيعل"};
   const forms={p:"تام",q:"غير تام (مضارع أو مستقبل بحسب السياق)",w:"صيغة واو السرد",v:"أمر",P:"اسم فاعل أو صيغة مشاركة",a:"مصدر مطلق",c:"مصدر مضاف"};
   if(stems[stem])pieces.push("بناء "+stems[stem]);
   if(forms[form])pieces.push(forms[form]);
   const match=code.slice(3).match(/^([123])([mf])([sp])/i);
   if(match)pieces.push(({1:"المتكلم",2:"المخاطب",3:"الغائب"})[match[1]]+"، "+({m:"مذكر",f:"مؤنث"})[match[2].toLowerCase()]+"، "+({s:"مفرد",p:"جمع"})[match[3].toLowerCase()]);
  }else if(pos==="N"||pos==="A"){
   const subtype=code[1]||"";
   const g=code[2]||"",n=code[3]||"",state=code[4]||"";
   if(pos==="N"&&subtype==="c")pieces.push("اسم جنس");
   if(pos==="N"&&subtype==="p")pieces.push("اسم علم");
   if(g==="m"||g==="f")pieces.push(g==="m"?"مذكر":"مؤنث");
   if(n==="s"||n==="p")pieces.push(n==="s"?"مفرد":"جمع");
   if(state==="a")pieces.push("في حالة الإطلاق");
   if(state==="c")pieces.push("في حالة الإضافة");
   if(state==="d")pieces.push("في حالة التعريف");
  }else if(pos==="P"){
   const person=code.match(/([123])([mf])?([sp])?/i);
   if(person)pieces.push(({1:"المتكلم",2:"المخاطب",3:"الغائب"})[person[1]]);
  }
  if(pieces.length>1){
   let explanation="التحليل العبري يصف الكلمة بأنها "+pieces.join("، ")+".";
   if(code[0]==="N"&&code[4]==="c")explanation+=" حالة الإضافة تربط الاسم بما يليه، وغالبًا نعبّر عنها بالعربية بالإضافة مثل «كلمة الله».";
   if(code[0]==="V")explanation+=" وصف البناء يشرح طريقة تصريف الفعل، ولا يكفي وحده لتحديد زمن عربي حرفي؛ نقرأه مع الفاعل وبقية الجملة.";
   return explanation;
  }
  return "الرمز الصرفي العبري محفوظ من قاعدة Open Scriptures Hebrew Bible. لم نتمكن من تفكيك جميع علاماته بثقة، لذلك نعرض الرمز ومصدره دون تخمين.";
 }
 return "التحليل الصرفي محفوظ من مصدر النص الأصلي. لم تُضف ترجمة عربية موثقة لكل رموزه.";
}
function studyWordArabicContextGuidance(word){
 const raw=String(word?.morphology||word?.parsing||"").toUpperCase();
 if(word?.lang==="grc"){
  if(/(^|-)V-/.test(raw))return "هذه مفردة فعلية. لفهمها داخل الآية، حدّد من يقوم بالفعل، وما الذي يقع عليه الفعل، ثم اربط صيغة الفعل بزمن السرد وتسلسل الأحداث.";
  if(/(^|-)N-/.test(raw)||/(^|-)A-/.test(raw))return "هذه مفردة اسمية أو وصفية. اقرأ الكلمة مع الأداة والصفة وحروف الجر القريبة منها لتعرف علاقتها ببقية العبارة.";
  if(/(^|-)P-/.test(raw))return "هذه ضمير. ارجع إلى الاسم أو الشخص الذي يشير إليه في الجملة، ولا تعتمد على معنى الضمير في القاموس وحده.";
  if(/(^|-)R-/.test(raw))return "هذا حرف جر. معناه يتحدد بالحالة الإعرابية للاسم الذي يليه وبالعلاقة التي يصنعها داخل الجملة.";
 }
 if(word?.lang==="he"){
  if(/^H?V/i.test(raw))return "هذه صيغة فعلية. افحص الفاعل والضمائر الملحقة بالفعل والكلمات المرتبطة به قبل تحديد المعنى العربي.";
  if(/^H?N/i.test(raw))return "هذه مفردة اسمية. افحص حالة الإضافة والتعريف، ثم اقرأ الاسم مع الكلمة التي تتعلق به.";
  if(/^H?R/i.test(raw))return "هذه أداة جر أو علاقة. لا تُترجم منفصلة عن الاسم أو الضمير المتصل بها.";
 }
 return "لفهم وظيفة الكلمة في الجملة، نحتاج إلى تحليل الكلمات المحيطة بها وربطها بالنص الأصلي الكامل. لا تتوفر بعد ملاحظة سياقية موثقة خاصة بهذه المفردة.";
}
function studyWordArabicLexicalExplanation(word){
 const lemma=String(word?.lemma||"").trim();
 const token=String(word?.token||"").trim();
 if(word?.lang==="grc"&&(lemma==="αὐτός"||token==="αὐτοῦ")){
  return "المدخل المعجمي αὐτός هو ضمير الغائب. تتغير ترجمته بحسب الحالة الإعرابية والسياق، وقد يأتي بمعنى هو أو إياه أو نفسه أو الخاص به. لا نختار معنى واحدًا قبل قراءة تركيب الجملة.";
 }
 return "";
}
function studyWordMorphInfo(word){
 const raw=String(word?.morphology||word?.parsing||"").trim().toUpperCase();
 const lang=word?.lang;
 if(!raw)return {raw,lang,pos:""};
 if(lang==="grc"){
  const parts=raw.split("-");
  const pos=parts[0]||"";
  const form=parts[1]||"";
  let caseCode="",numberCode="",genderCode="",personCode="";
  if(pos==="V"){
   const tail=parts[2]||"";
   if(/^[123][SP]$/.test(tail)){personCode=tail[0];numberCode=tail[1];}
   else if(/^[NAGDV][SP][MFN]$/.test(tail)){caseCode=tail[0];numberCode=tail[1];genderCode=tail[2];}
  }else{
   const code=form;
   const pronoun=pos==="P"&&/^[123]/.test(code);
   const offset=pronoun?1:0;
   if(pronoun)personCode=code[0]||"";
   caseCode=code[offset]||"";
   numberCode=code[offset+1]||"";
   genderCode=code[offset+2]||"";
  }
  return {raw,lang,pos,form,caseCode,numberCode,genderCode,personCode};
 }
 if(lang==="he"){
  const code=raw.replace(/^H/,"");
  const pos=code[0]||"";
  let numberCode="",genderCode="",personCode="",stateCode="";
  if(pos==="V"){
   const m=code.slice(3).match(/^([123])([MF])([SP])/);
   if(m){personCode=m[1];genderCode=m[2];numberCode=m[3];}
  }else if(pos==="N"||pos==="A"){
   genderCode=code[2]||"";numberCode=code[3]||"";stateCode=code[4]||"";
  }else if(pos==="P"){
   const m=code.match(/([123])([MF])?([SP])?/);
   if(m){personCode=m[1];genderCode=m[2]||"";numberCode=m[3]||"";}
  }
  return {raw,lang,pos,genderCode,numberCode,personCode,stateCode};
 }
 return {raw,lang,pos:""};
}
function studyWordMorphCompatible(a,b,options={}){
 if(!a||!b)return false;
 if(options.caseCode&&b.caseCode!==options.caseCode)return false;
 if(a.numberCode&&b.numberCode&&a.numberCode!==b.numberCode)return false;
 if(a.genderCode&&b.genderCode&&a.genderCode!==b.genderCode)return false;
 return true;
}
function studyWordNearest(list,index,predicate,limit=6){
 const hits=[];
 for(let distance=1;distance<=limit;distance++){
  for(const direction of [-1,1]){
   const i=index+(distance*direction);
   if(i<0||i>=list.length)continue;
   const item=list[i];
   if(predicate(item,i,distance,direction))hits.push({item,index:i,distance,direction});
  }
 }
 return hits;
}
function studyWordArabicSyntacticRole(word,syntaxContext){
 const info=studyWordMorphInfo(word);
 if(!info.raw)return "";
 if(info.lang==="grc"){
  if(info.pos==="V"){
   let text="هذه مفردة فعلية، لذلك نبحث عن فاعلها ومفعولها وبقية متعلقاتها في الجملة، ولا ننسب إليها وظيفة اسمية.";
   if(syntaxContext?.subjectCandidate)text+=" يوجد «"+syntaxContext.subjectCandidate+"» كمرشح قريب للفاعل، مع توافق الصرف المتاح.";
   if(syntaxContext?.objectCandidate)text+=" ويوجد «"+syntaxContext.objectCandidate+"» كمرشح قريب للمفعول به، مع بقاء الحكم النهائي متعلقًا بتركيب الجملة.";
   return text;
  }
  if(info.pos==="A"){
   if(syntaxContext?.governedWord)return "هذه صفة، وتظهر مرتبطة بالاسم «"+syntaxContext.governedWord+"» وفق التوافق الصرفي المتاح. نقرأ الصفة مع الاسم كوحدة وصفية، ثم نحدد الوظيفة النحوية من تركيب الجملة.";
   return "هذه صفة. نبحث عن اسم يتوافق معها في الحالة والعدد والجنس قبل تحديد وظيفتها داخل الجملة.";
  }
  if(info.caseCode==="N"){
   let text="حالة الرفع تجعل المفردة مرشحة لأن تكون فاعلًا أو خبرًا أو عنصرًا مرفوعًا آخر. لا نثبت وظيفة «فاعل» من الحالة وحدها.";
   if(syntaxContext?.governingVerb)text+=" يرتبط بها فعل قريب «"+syntaxContext.governingVerb+"» بوصفه الفعل الذي يستحق فحص علاقتها به.";
   return text;
  }
  if(info.caseCode==="A"){
   let text="حالة النصب تجعل المفردة مرشحة لأن تكون مفعولًا به أو عنصرًا منصوبًا آخر. لا نثبت وظيفة «مفعول به» من الحالة وحدها.";
   if(syntaxContext?.governingVerb)text+=" يوجد فعل قريب «"+syntaxContext.governingVerb+"» يستحق فحص علاقته بها.";
   return text;
  }
  if(info.caseCode==="G"){
   if(syntaxContext?.genitivePreposition){const articleNote=syntaxContext.genitivePrepositionArticle?" مع وجود أداة التعريف بينهما":"";return "حالة المضاف إليه هنا يحكمها حرف الجر «"+syntaxContext.genitivePreposition+"»"+articleNote+". نقرأ الحرف والأداة والمفردة كوحدة جر واحدة، ولا ننشئ علاقة إضافة اسمية موازية."}
   if(syntaxContext?.genitiveHead)return "حالة المضاف إليه تربط «"+(word?.token||"هذه المفردة")+"» بتركيب قريب، ويظهر «"+syntaxContext.genitiveHead+"» كرأس محتمل للعلاقة. قد تكون ملكية أو تخصيصًا أو علاقة أخرى، لذلك نعرضها كترجيح سياقي.";
   return "حالة المضاف إليه تربط المفردة بتركيب آخر، وقد تدل على الملكية أو التخصيص أو علاقة يحددها حرف الجر. لا نختار واحدة منها دون سياق.";
  }
  if(info.caseCode==="D")return "حالة المجرور غير المباشر تشير إلى علاقة يحددها الفعل أو الحرف أو التركيب، ولا نختزلها في معنى عربي واحد.";
  if(info.caseCode==="V")return "هذه صيغة نداء، ووظيفتها مناداة المخاطب داخل الجملة.";
  if(info.pos==="R"){
   return syntaxContext?.governedWord
    ?"هذه حرف جر، وتظهر بعده المفردة «"+syntaxContext.governedWord+"» بوصفها الكلمة المرتبطة به صرفيًا في هذا الموضع."
    :"هذه حرف جر، ووظيفته إنشاء علاقة مع الاسم أو الضمير الذي يرتبط به.";
  }
  if(info.pos==="P"){
   return syntaxContext?.pronounReference
    ?"هذه ضمير، ويظهر «"+syntaxContext.pronounReference+"» كمرجع محتمل قريب له وفق توافق العدد والجنس المتاح. هذا مرجع محتمل وليس حكمًا قطعيًا."
    :"هذه ضمير. وظيفته الإشارة إلى شخص أو شيء آخر في السياق، ومرجعه يحتاج إلى قراءة الجملة.";
  }
 }
 if(info.lang==="he"){
  if(info.pos==="V"){
   let text="هذه مفردة فعلية. تحديد الفاعل والمفعول والعلاقات التابعة لها يحتاج إلى قراءة بقية الجملة مع علامات الصرف.";
   if(syntaxContext?.subjectCandidate)text+=" يوجد «"+syntaxContext.subjectCandidate+"» كمرشح قريب للفاعل مع توافق العدد والجنس المتاح.";
   return text;
  }
  if(info.pos==="A"){
   if(syntaxContext?.governedWord)return "هذه صفة، وتظهر مرتبطة بالاسم «"+syntaxContext.governedWord+"» وفق توافق العدد والجنس والحالة المتاحة. نقرأ الصفة مع الاسم كوحدة وصفية.";
   return "هذه صفة. نبحث عن الاسم الذي يتوافق معها في العدد والجنس والحالة قبل تحديد وظيفتها داخل الجملة.";
  }
  if(info.pos==="N"){
   if(info.stateCode==="C")return "هذه مفردة اسمية في حالة الإضافة، فهي مرتبطة بما يليها في تركيب إضافي. لا نحدد معنى الإضافة من الحالة وحدها.";
   return "هذه مفردة اسمية. قد تكون فاعلًا أو مفعولًا أو خبرًا بحسب موقعها، ولا يثبت ذلك رمز الصرف وحده.";
  }
  if(info.pos==="P"){
   return syntaxContext?.pronounReference
    ?"هذه ضمير، ويظهر «"+syntaxContext.pronounReference+"» كمرجع محتمل قريب وفق توافق العدد والجنس المتاح. هذا ترجيح سياقي وليس حكمًا قطعيًا."
    :"هذه ضمير، ومرجعه ووظيفته داخل الجملة يحتاجان إلى مراجعة الكلمات المرتبطة به.";
  }
  if(info.pos==="R")return syntaxContext?.governedWord?"هذه أداة جر أو علاقة، وترتبط هنا بالمفردة «"+syntaxContext.governedWord+"».":"هذه أداة جر أو علاقة، وتُقرأ مع الاسم أو الضمير الذي تتصل به.";
 }
 return "";
}
function studyWordArabicDetailedExplanation(word,syntaxContext,verifiedContext){
 const token=String(word?.token||"").trim();
 const lemma=String(word?.lemma||"").trim();
 const morphology=String(word?.morphology||word?.parsing||"").trim();
 const morphologyArabic=String(word?.morphologyArabic||"").trim();
 const lexical=String(word?.lexical||"").trim();
 const contextual=String(word?.contextual||"").trim();
 const pronunciation=String(word?.pronunciation||"").trim();
 const source=String(word?.source||"").trim();
 const parts=[];
 if(!token)return "";
 if(word?.lang==="grc"){
  parts.push("الصيغة «"+token+"» هي الصورة التي نقرأها في النص اليوناني هنا.");
  if(lemma)parts.push("ترجع هذه الصيغة إلى المدخل المعجمي «"+lemma+"». هذا يحدد أصل المفردة، لكنه لا يفرض ترجمة عربية واحدة في كل موضع.");
  if(morphologyArabic)parts.push(morphologyArabic);
 const syntacticRole=studyWordArabicSyntacticRole(word,syntaxContext);
 if(syntacticRole)parts.push(syntacticRole);
  if(syntaxContext?.clause&&syntaxContext.clause!==syntaxContext.sentence){
   parts.push("التركيب المحلي الذي تقع فيه الكلمة هو «"+syntaxContext.clause+"»، وهذا يساعد على فهم علاقتها بالكلمات القريبة دون خلطها بتركيب آخر داخل الآية.");
  }
  if(syntaxContext?.previous||syntaxContext?.next){
   const near=[];
   if(syntaxContext.previous)near.push("قبلها «"+syntaxContext.previous+"»");
   if(syntaxContext.next)near.push("وبعدها «"+syntaxContext.next+"»");
   parts.push("في تسلسل النص تقع «"+token+"» "+near.join(" ")+"، ولذلك نقرأها مع الكلمات المحيطة بها لا منفصلة.");
  }
  if(syntaxContext?.relation&&syntaxContext.relation.indexOf("لم تُراجع بعد")===-1)parts.push(syntaxContext.relation);
  if(verifiedContext)parts.push(verifiedContext);
  else if(contextual)parts.push("المعنى السياقي المسجل في بيانات الدراسة هو «"+contextual+"».");
  if(lexical)parts.push("المعنى المعجمي العربي المتاح هو «"+lexical+"». نستخدمه كنقطة بداية، ثم نراجع الحالة الإعرابية والتركيب والسياق.");
  else parts.push("لا يوجد مقابل عربي معجمي موثق في السجل الحالي، لذلك لا نضيف معنى من عندنا.");
  if(pronunciation)parts.push("النقل الصوتي «"+pronunciation+"» يساعد في قراءة اللفظ، لكنه لا يحدد المعنى.");
 }else if(word?.lang==="he"){
  parts.push("الصيغة «"+token+"» هي الصورة التي نقرأها في النص العبري هنا.");
  if(lemma)parts.push("ترجع هذه الصيغة إلى المدخل المعجمي «"+lemma+"». المدخل يوضح الأصل، لكن المعنى العربي يتحدد مع الصيغة وتركيب الجملة.");
  if(morphologyArabic)parts.push(morphologyArabic);
  if(syntaxContext?.previous||syntaxContext?.next){
   const near=[];
   if(syntaxContext.previous)near.push("قبلها «"+syntaxContext.previous+"»");
   if(syntaxContext.next)near.push("وبعدها «"+syntaxContext.next+"»");
   parts.push("السياق القريب يضم "+near.join(" ")+"، لذلك نربط الصيغة بما حولها قبل اختيار المقابل العربي.");
  }
  if(syntaxContext?.relation&&syntaxContext.relation.indexOf("لم تُراجع بعد")===-1)parts.push(syntaxContext.relation);
  if(verifiedContext)parts.push(verifiedContext);
  else if(contextual)parts.push("المعنى السياقي المسجل في بيانات الدراسة هو «"+contextual+"».");
  if(lexical)parts.push("المعنى المعجمي العربي المتاح هو «"+lexical+"». نختبره داخل الجملة ولا نعتبره ترجمة نهائية منفصلة عن السياق.");
  else parts.push("لا يوجد مقابل عربي معجمي موثق في السجل الحالي، لذلك لا نضيف معنى من عندنا.");
  if(pronunciation)parts.push("النقل الصوتي «"+pronunciation+"» يساعد في القراءة ولا يحدد المعنى.");
 }else{
  return "";
 }
 if(source)parts.push("مصدر بيانات المفردة: «"+source+"».");
 parts.push("طريقة القراءة: ابدأ بالصورة الموجودة في النص، ثم المدخل المعجمي، ثم التحليل الصرفي، ثم علاقة الكلمة بما قبلها وما بعدها، وبعد ذلك حدد المعنى العربي في هذا الموضع. بهذه الخطوات نفصل بين معنى القاموس ومعنى الآية.");
 return parts.join(" ");
}
function studyWordArabicSentenceExplanation(word,syntaxContext){
 const token=String(word?.token||"").trim();
 const lexical=String(word?.lexical||"").trim();
 const ctx=syntaxContext||{};
 if(!token||!ctx.clause)return "";
 const subject=String(ctx.subjectCandidate||"").trim();
 const object=String(ctx.objectCandidate||"").trim();
 const verb=String(ctx.governingVerb||"").trim();
 const ref=String(ctx.pronounReference||"").trim();
 const governed=String(ctx.governedWord||"").trim();
 const previousToken=String(ctx.previous||"").trim();
 const info=studyWordMorphInfo(word);
 const meaning=lexical?(" والمعنى العربي المتاح لها هنا «"+lexical+"»"):"";
 if(info.lang==="grc"){
  if(info.caseCode==="G"&&ctx.genitivePreposition){
   const articleNote=ctx.genitivePrepositionArticle?" رغم وجود أداة التعريف بين حرف الجر والاسم":"";
   const referenceNote=ref?" ويظهر «"+ref+"» كمرجع محتمل للضمير داخل التركيب نفسه":"";
   return "قراءة الجملة: حرف الجر «"+ctx.genitivePreposition+"» يحكم «"+token+"» في حالة المضاف إليه"+articleNote+". نقرأ حرف الجر والأداة والاسم كوحدة واحدة، ولا نعامل الاسم كمضاف إليه لاسم سابق لمجرد قربه"+referenceNote+"."+meaning+".";
  }
  if(info.pos==="V"){
   if(subject&&object)return "قراءة الجملة: «"+subject+"» هو المرشح للفاعل في هذا التركيب، والفعل «"+token+"» هو الحدث، و«"+object+"» هو المرشح للمفعول به. لذلك نقرأ العلاقة داخل هذا التركيب نفسه ولا ننقل فاعلًا أو مفعولًا من تركيب آخر."+meaning+".";
   if(subject)return "قراءة الجملة: «"+subject+"» هو المرشح للفاعل في التركيب المحلي، و«"+token+"» هو الفعل الذي يصف الحدث. لا يظهر مفعول به موثوق في البيانات الحالية، لذلك لا نضيف واحدًا بالتخمين."+meaning+".";
   if(object)return "قراءة الجملة: الفعل «"+token+"» يرتبط بمرشح للمفعول به هو «"+object+"». لا نثبت فاعلًا من كلمة بعيدة ما لم يدعمه تركيب الجملة."+meaning+".";
   return "قراءة الجملة: «"+token+"» فعل داخل التركيب المحلي «"+ctx.clause+"». لا توجد في البيانات الحالية قرينة كافية لتسمية الفاعل أو المفعول، لذلك نعرض العلاقة دون تخمين."+meaning+".";
  }
  if(info.pos==="P"&&ref)return "قراءة الجملة: «"+token+"» ضمير، ويظهر «"+ref+"» كمرجع محتمل له داخل التركيب نفسه بسبب التوافق الصرفي والسياق القريب. هذا ترجيح سياقي وليس حكمًا قطعيًا."+meaning+".";
  if(info.pos==="R"&&governed)return "قراءة الجملة: حرف الجر «"+token+"» يعمل مع «"+governed+"» في هذا الموضع. نقرأهما كوحدة واحدة، ثم نحدد المعنى العربي من الحالة الإعرابية والسياق."+meaning+".";
  if(info.pos==="A"&&governed)return "قراءة الجملة: الصفة «"+token+"» مرتبطة بالاسم «"+governed+"» وفق التوافق الصرفي المتاح. نقرأهما كوحدة وصفية قبل تحديد المعنى العربي."+meaning+".";
  if(info.pos==="P"&&governed)return "قراءة الجملة: الضمير «"+token+"» يأتي بعد حرف الجر «"+(previousToken||"الحرف السابق")+"»، لذلك نقرأهما كوحدة جر، ثم نبحث عن مرجع الضمير داخل الجملة."+meaning+".";
  if(info.caseCode==="G"&&ctx.genitiveHead)return "قراءة الجملة: «"+token+"» في حالة المضاف إليه، ويظهر «"+ctx.genitiveHead+"» كرأس محتمل للعلاقة داخل التركيب المحلي. قد تعبّر العلاقة عن ملكية أو تخصيص أو معنى آخر، لذلك نعرضها كقراءة سياقية."+meaning+".";
  if((info.pos==="N"||info.pos==="A")&&verb)return "قراءة الجملة: المفردة «"+token+"» ترتبط بالفعل «"+verb+"» داخل التركيب المحلي. علامة الصرف تجعلها عنصرًا يحتاج إلى تحديد الوظيفة من بقية الجملة، لذلك لا نحولها إلى فاعل أو مفعول قطعي دون قرينة إضافية."+meaning+".";
 }
 if(info.lang==="he"){
  if(info.pos==="V"&&subject)return "قراءة الجملة: «"+subject+"» هو المرشح للفاعل في التركيب المحلي، والفعل «"+token+"» يصف الحدث. هذا الربط يعتمد على توافق العدد والجنس المتاح، ولا نضيف مفعولًا غير مدعوم."+meaning+".";
  if(info.pos==="P"&&ref)return "قراءة الجملة: «"+token+"» ضمير، و«"+ref+"» هو المرجع المحتمل داخل التركيب نفسه وفق توافق العدد والجنس المتاح. هذا ترجيح سياقي."+meaning+".";
  if(info.stateCode==="C"&&governed)return "قراءة الجملة: «"+token+"» في حالة الإضافة، ويتلوها «"+governed+"» كمتمم إضافة مرشح. نقرأ السلسلة معًا قبل تحديد المقابل العربي."+meaning+".";
  if((info.pos==="N"||info.pos==="A")&&verb)return "قراءة الجملة: «"+token+"» عنصر اسمي أو وصفي مرتبط بفعل «"+verb+"» داخل التركيب المحلي. نحتاج إلى بقية العلاقات لتحديد وظيفته النهائية."+meaning+".";
  if(info.pos==="R"&&governed)return "قراءة الجملة: الأداة «"+token+"» مرتبطة بالمفردة «"+governed+"»، لذلك لا نقرأها منفصلة عن الكلمة التي تتعلق بها."+meaning+".";
 }
 return "قراءة الجملة: الكلمة «"+token+"» تقع داخل التركيب «"+ctx.clause+"». نربطها بالكلمات القريبة ونحافظ على الحكم كقرينة عندما لا تكفي البيانات لإثبات الوظيفة."+meaning+".";
}
function studyWordClauseInfo(list,index,lang){
 const items=Array.isArray(list)?list:[];
 const text=value=>String(value?.text||value?.surface||"").trim();
 const punctuation=lang==="grc"?/[.;·:?!·]/:lang==="he"?/[׃:;,.?!]/:/[.;:?!]/;
 const morphAt=i=>studyWordMorphInfo({...items[i],lang});
 const isFiniteVerb=i=>morphAt(i).pos==="V"&&!!morphAt(i).personCode;
 const isClauseConjunction=i=>{
  const m=morphAt(i);
  if(lang==="grc"&&m.pos==="C"){
   const left=items.slice(0,i).some((_,j)=>isFiniteVerb(j));
   const right=items.slice(i+1).some((_,j)=>isFiniteVerb(i+1+j));
   return left&&right;
  }
  if(lang==="he"){
   const t=text(items[i]).replace(/[\\u0591-\\u05C7]/g,"");
   const hasEarlierVerb=items.slice(0,i).some((_,j)=>isFiniteVerb(j));
   if(!hasEarlierVerb)return false;
   const m=morphAt(i);
   const narrativeWawVerb=m.pos==="V"&&/^וַ/.test(t);
   const wawConjunction=/^ו(?:ְ|ּ|ִ|ָ)/.test(t);
   if(narrativeWawVerb)return true;
   return wawConjunction&&items.slice(i+1).some((_,j)=>isFiniteVerb(i+1+j));
  }
  return false;
 };
 const currentIsBoundary=index>=0&&isClauseConjunction(index);
 let start=currentIsBoundary?index:0,end=items.length-1;
 if(currentIsBoundary&&index>0&&lang==="he"){
  const previousInfo=studyWordMorphInfo({...items[index-1],lang});
  if((previousInfo.pos==="N"||previousInfo.pos==="A")&&studyWordMorphCompatible(studyWordMorphInfo({...items[index],lang}),previousInfo))start=index-1;
 }
 for(let i=index-1;i>=0&&!currentIsBoundary;i--){
  if(punctuation.test(text(items[i]))){start=i+1;break;}
  if(isClauseConjunction(i)){start=i+1;break;}
 }
 const endStart=currentIsBoundary?index+1:index;
 for(let i=endStart;i<items.length;i++){
  if(punctuation.test(text(items[i]))){end=i;break;}
  if(isClauseConjunction(i)){end=i-1;break;}
 }
 return {start,end,items:items.slice(start,end+1),index:index-start};
}
function studyWordClauseNearest(clause,index,predicate,limit=8,options={}){
 const hits=[];
 const precedingFirst=options.precedingFirst!==false;
 for(let distance=1;distance<=limit;distance++){
  const dirs=precedingFirst?[-1,1]:[1,-1];
  for(const direction of dirs){
   const i=index+(distance*direction);
   if(i<0||i>=clause.length)continue;
   const item=clause[i];
   if(predicate(item,i,distance,direction))hits.push({item,index:i,distance,direction});
  }
 }
 return hits;
}
function studyWordCandidateScore(hit,role,info,lang,token){
 const item=hit?.item;
 const c=studyWordMorphInfo({...item,lang});
 let score=100;
 score-=Math.min(36,hit.distance*5);
 if(role==="subject"&&hit.direction<0)score+=7;
 if(role==="object"&&hit.direction>0)score+=7;
 if(role==="governor"&&hit.direction<0)score+=6;
 if(c.pos==="N")score+=5;
 if(c.pos==="A")score+=2;
 if(c.pos==="P")score-=3;
 if(c.pos==="T"||c.pos==="C"||c.pos==="R")score-=30;
 if(info?.numberCode&&c.numberCode===info.numberCode)score+=5;
 if(info?.genderCode&&c.genderCode===info.genderCode)score+=5;
 if(lang==="grc"&&role==="object"&&c.caseCode==="A")score+=4;
 if(lang==="grc"&&role==="subject"&&c.caseCode==="N")score+=4;
 return score;
}
function studyWordRankCandidates(hits,role,info,lang,token,limit=3){
 return (Array.isArray(hits)?hits:[])
  .map(hit=>({...hit,score:studyWordCandidateScore(hit,role,info,lang,token)}))
  .sort((a,b)=>b.score-a.score||a.distance-b.distance)
  .slice(0,limit);
}
function studyWordPronounScore(hit,info,lang){
 const c=studyWordMorphInfo({...hit.item,lang});
 let score=100-Math.min(40,hit.distance*6);
 if(hit.direction<0)score+=10;
 if(c.pos==="N")score+=7;
 if(c.pos==="A")score+=2;
 if(c.pos==="P")score-=4;
 if(info?.numberCode&&c.numberCode===info.numberCode)score+=8;
 if(info?.genderCode&&c.genderCode===info.genderCode)score+=8;
 return score;
}
function studyWordRankPronounRefs(hits,info,lang,limit=3){
 return (Array.isArray(hits)?hits:[])
  .map(hit=>({...hit,score:studyWordPronounScore(hit,info,lang)}))
  .sort((a,b)=>b.score-a.score||a.distance-b.distance)
  .slice(0,limit);
}
function studyWordGreekPrepositionCases(value){
 const prep=String(value||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[᾿’‘']/g,"").toLowerCase();
 const expected={"μετα":["G","A"],"μετ":["G","A"],"δια":["G","A"],"δι":["G","A"],"εκ":["G"],"εξ":["G"],"εις":["A"],"εν":["D"],"απο":["G"],"απ":["G"],"προς":["A","G","D"],"κατα":["G","A"],"καθ":["G","A"],"υπο":["G","A"],"υπ":["G","A"],"συν":["D"],"περι":["G","A"],"παρα":["G","D","A"],"επι":["G","D","A"],"υπερ":["G","A"],"αμφι":["G","A","D"]};
 return expected[prep]||[];
}
function studyWordPrepositionScore(hit,prep,allowed,lang){
 const c=studyWordMorphInfo({...hit.item,lang});
 let score=100-Math.min(40,hit.distance*8);
 if(hit.direction>0)score+=14;
 if(c.pos==="T")score-=25;
 if(allowed.length&&allowed.includes(c.caseCode))score+=15;
 if(c.pos==="N")score+=6;
 if(c.pos==="A")score+=3;
 if(c.pos==="P")score+=5;
 if(lang==="grc"&&c.caseCode==="")score-=20;
 return score;
}
function studyWordRankPrepositionObjects(hits,prep,allowed,lang,limit=3){
 return (Array.isArray(hits)?hits:[])
  .map(hit=>({...hit,score:studyWordPrepositionScore(hit,prep,allowed,lang)}))
  .sort((a,b)=>b.score-a.score||a.distance-b.distance)
  .slice(0,limit);
}
function studyWordGenitiveScore(hit,info,lang){
 const c=studyWordMorphInfo({...hit.item,lang});
 let score=100-Math.min(48,hit.distance*9);
 if(hit.direction<0)score+=14;
 if(c.pos==="N")score+=18;
 if(c.pos==="A")score+=3;
 if(c.pos==="P")score-=4;
 if(c.pos==="V"||c.pos==="R"||c.pos==="T")score-=40;
 if(c.caseCode==="G"){
  if(hit.direction<0&&hit.distance<=2)score+=12;
  else score-=35;
 }
 if(c.caseCode==="N"||c.caseCode==="A"||c.caseCode==="D")score+=10;
 if(info?.numberCode&&c.numberCode&&info.numberCode===c.numberCode)score+=2;
 return score;
}
function studyWordRankGenitiveHeads(hits,info,lang,limit=3){
 return (Array.isArray(hits)?hits:[])
  .map(hit=>({...hit,score:studyWordGenitiveScore(hit,info,lang)}))
  .filter(hit=>{
   const c=studyWordMorphInfo({...hit.item,lang});
   return (c.pos==="N"||c.pos==="A")&&(c.caseCode!=="G"||(hit.direction<0&&hit.distance<=2));
  })
  .sort((a,b)=>b.score-a.score||a.distance-b.distance)
  .slice(0,limit);
}
function studyWordAdjectiveScore(hit,info,lang){
 const c=studyWordMorphInfo({...hit.item,lang});
 let score=100-Math.min(42,hit.distance*7);
 if(hit.direction<0)score+=10;
 if(c.pos==="N")score+=12;
 if(c.pos==="A")score-=12;
 if(c.pos==="P")score-=8;
 if(info?.caseCode&&c.caseCode===info.caseCode)score+=8;
 if(info?.numberCode&&c.numberCode===info.numberCode)score+=8;
 if(info?.genderCode&&c.genderCode===info.genderCode)score+=8;
 return score;
}
function studyWordRankAdjectiveNouns(hits,info,lang,limit=3){
 return (Array.isArray(hits)?hits:[])
  .map(hit=>({...hit,score:studyWordAdjectiveScore(hit,info,lang)}))
  .filter(hit=>studyWordMorphInfo({...hit.item,lang}).pos==="N")
  .sort((a,b)=>b.score-a.score||a.distance-b.distance)
  .slice(0,limit);
}
function studyWordSentenceContext(word,items,verseText,lang){
 const list=Array.isArray(items)?items:[];
 const index=Number.isInteger(Number(word?.index))?Number(word.index):-1;
 const previous=index>0?list[index-1]:null;
 const next=index>=0&&index<list.length-1?list[index+1]:null;
 const token=value=>String(value?.text||value?.surface||"").trim();
 const info=studyWordMorphInfo({...word,lang});
 const clauseInfo=studyWordClauseInfo(list,index,lang);
 const clause=clauseInfo.items;
 const clauseIndex=clauseInfo.index;
 let relation="العلاقة النحوية في السياق لم تُراجع بعد. نعرض الكلمة داخل تركيبها المحلي دون افتراض علاقة لا تثبتها بيانات التحليل.";
 let subjectCandidate="",objectCandidate="",governingVerb="",governedWord="",pronounReference="";
 let subjectDistance=0,objectDistance=0,genitiveHead="",genitivePreposition="",genitivePrepositionArticle=false;
 if(index>=0&&info.raw&&clause.length){
  if(lang==="grc"){
   const candidateInfo=item=>studyWordMorphInfo({...item,lang});
   if(info.caseCode==="G"){
    let governorIndex=clauseIndex-1;
    while(governorIndex>=0&&candidateInfo(clause[governorIndex]).pos==="T")governorIndex--;
    if(governorIndex>=0&&candidateInfo(clause[governorIndex]).pos==="R"){
     const candidatePreposition=token(clause[governorIndex]);
     if(studyWordGreekPrepositionCases(candidatePreposition).includes("G")){
      genitivePreposition=candidatePreposition;
      genitivePrepositionArticle=governorIndex<clauseIndex-1;
     }
    }
   }
   if(info.pos==="V"){
    const subjects=studyWordClauseNearest(clause,clauseIndex,item=>{
     const c=candidateInfo(item);
     return (c.pos==="N"||c.pos==="A"||c.pos==="P")&&c.caseCode==="N"&&studyWordMorphCompatible(info,c);
    },8,{precedingFirst:true});
    const objects=studyWordClauseNearest(clause,clauseIndex,item=>{
     const c=candidateInfo(item);
     return (c.pos==="N"||c.pos==="A"||c.pos==="P")&&c.caseCode==="A"&&studyWordMorphCompatible(info,c);
    },8,{precedingFirst:false});
    const allSubjects=subjects.slice();
    if(!allSubjects.length){
     const followingSubjects=studyWordClauseNearest(clause,clauseIndex,item=>{
      const c=candidateInfo(item);
      return (c.pos==="N"||c.pos==="A"||c.pos==="P")&&c.caseCode==="N"&&studyWordMorphCompatible(info,c);
     },8,{precedingFirst:false});
     allSubjects.push(...followingSubjects);
    }
    const rankedSubjects=studyWordRankCandidates(allSubjects,"subject",info,lang,token,3);
    const allObjects=objects.slice();
    if(!allObjects.length){
     const precedingObjects=studyWordClauseNearest(clause,clauseIndex,item=>{
      const c=candidateInfo(item);
      return (c.pos==="N"||c.pos==="A"||c.pos==="P")&&c.caseCode==="A"&&studyWordMorphCompatible(info,c);
     },8,{precedingFirst:true});
     allObjects.push(...precedingObjects);
    }
    const rankedObjects=studyWordRankCandidates(allObjects,"object",info,lang,token,3);
    if(rankedSubjects.length){subjectCandidate=token(rankedSubjects[0].item);subjectDistance=rankedSubjects[0].distance;}
    if(rankedObjects.length){objectCandidate=token(rankedObjects[0].item);objectDistance=rankedObjects[0].distance;}
    if(subjectCandidate||objectCandidate){
     const parts=[];
     if(subjectCandidate)parts.push("«"+subjectCandidate+"» مرشح للفاعل ضمن التركيب نفسه"+(subjectDistance===1?"":" وعلى مسافة "+subjectDistance+" كلمات"));
     if(objectCandidate)parts.push("«"+objectCandidate+"» مرشح للمفعول به ضمن التركيب نفسه"+(objectDistance===1?"":" وعلى مسافة "+objectDistance+" كلمات"));
     relation="داخل التركيب المحلي تظهر قرائن صرفية: "+parts.join("، ")+". لا نعبر هذه القرائن إلى حكم إعرابي قطعي.";
    }
   }else if(info.pos==="N"||info.pos==="A"){
    const verbs=studyWordClauseNearest(clause,clauseIndex,item=>candidateInfo(item).pos==="V",8,{precedingFirst:true});
    const followingVerbs=studyWordClauseNearest(clause,clauseIndex,item=>candidateInfo(item).pos==="V",8,{precedingFirst:false});
    const rankedVerbs=studyWordRankCandidates(verbs.concat(followingVerbs),"governor",info,lang,token,3);
    if(rankedVerbs.length)governingVerb=token(rankedVerbs[0].item);
    if(info.pos==="A"){
     const nouns=studyWordClauseNearest(clause,clauseIndex,item=>{
      const c=candidateInfo(item);
      return c.pos==="N"&&studyWordMorphCompatible(info,c);
     },6,{precedingFirst:true});
     const followingNouns=studyWordClauseNearest(clause,clauseIndex,item=>{
      const c=candidateInfo(item);
      return c.pos==="N"&&studyWordMorphCompatible(info,c);
     },6,{precedingFirst:false});
     const rankedNouns=studyWordRankAdjectiveNouns(nouns.concat(followingNouns),info,lang,3);
     if(rankedNouns.length)governedWord=token(rankedNouns[0].item);
    }
   }else if(info.pos==="P"){
    const refs=studyWordClauseNearest(clause,clauseIndex,item=>{
     const c=candidateInfo(item);
     return (c.pos==="N"||c.pos==="A"||c.pos==="P")&&c.numberCode===info.numberCode&&(!info.genderCode||!c.genderCode||c.genderCode===info.genderCode);
    },8,{precedingFirst:true});
    const followingRefs=studyWordClauseNearest(clause,clauseIndex,item=>{
     const c=candidateInfo(item);
     return (c.pos==="N"||c.pos==="A"||c.pos==="P")&&c.numberCode===info.numberCode&&(!info.genderCode||!c.genderCode||c.genderCode===info.genderCode);
    },8,{precedingFirst:false});
    const rankedRefs=studyWordRankPronounRefs(refs.concat(followingRefs),info,lang,3);
    if(rankedRefs.length)pronounReference=token(rankedRefs[0].item);
    const verbs=studyWordClauseNearest(clause,clauseIndex,item=>candidateInfo(item).pos==="V",6,{precedingFirst:true});
    const followingVerbs=studyWordClauseNearest(clause,clauseIndex,item=>candidateInfo(item).pos==="V",6,{precedingFirst:false});
    const rankedVerbs=studyWordRankCandidates(verbs.concat(followingVerbs),"governor",info,lang,token,3);
    if(rankedVerbs.length)governingVerb=token(rankedVerbs[0].item);
   }else if(info.caseCode==="G"){
    // A genitive governed by a preposition is one prepositional unit, not a parallel noun-to-noun relation.
    const governedByPreposition=!!genitivePreposition;
    if(!governedByPreposition){
     // Greek genitive chains may depend on a preceding noun that is itself genitive.
     // Prefer preceding heads; accept a genitive head only when immediately adjacent (through an article).
     const heads=studyWordClauseNearest(clause,clauseIndex,item=>{
      const c=candidateInfo(item);
      return c.pos==="N"||c.pos==="A";
     },6,{precedingFirst:true});
     const precedingHeads=heads.filter(hit=>hit.direction<0);
     const rankedHeads=studyWordRankGenitiveHeads(precedingHeads,info,lang,3);
     if(rankedHeads.length)genitiveHead=token(rankedHeads[0].item);
    }
   }else if(info.pos==="R"){
    const expected={"μετά":["G","A"],"μετ":["G","A"],"διά":["G","A"],"δι":["G","A"],"ἐκ":["G"],"εἰς":["A"],"ἐν":["D"],"ἀπό":["G"],"ἀπ":["G"],"πρός":["A","G","D"],"κατά":["G","A"],"ὑπό":["G","A"],"σύν":["D"],"περί":["G","A"],"παρά":["G","D","A"],"ἐπί":["G","D","A"]};
    const prep=token(word).normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/᾿|’|‘|'/g,"").toLowerCase();
    const allowed=studyWordGreekPrepositionCases(token(word));
    const prepHits=[];
    for(let distance=1;distance<=6;distance++){
     const i=clauseIndex+distance;
     if(i>=clause.length)break;
     const c=candidateInfo(clause[i]);
     if(c.pos==="T")continue;
     if(c.pos==="N"||c.pos==="A"||c.pos==="P")prepHits.push({item:clause[i],index:i,distance,direction:1});
    }
    const rankedPrep=studyWordRankPrepositionObjects(prepHits,prep,allowed,lang,3);
    if(rankedPrep.length)governedWord=token(rankedPrep[0].item);
   }
   if(info.pos==="A"&&governedWord){
    relation="تتوافق الصفة «"+token(word)+"» مع الاسم «"+governedWord+"» في العلامات الصرفية المتاحة، لذلك نقرأهما كوحدة وصفية واحدة. هذا ربط صرفي يحتاج إلى السياق الكامل للتأكيد.";
   }else if(info.caseCode==="G"&&genitivePreposition){
    governedWord=token(word);
    const articleNote=genitivePrepositionArticle?" مع وجود أداة التعريف بينهما":"";
    const referenceNote=pronounReference?" ويظهر «"+pronounReference+"» كمرجع محتمل للضمير داخل التركيب نفسه.":"";
    relation="يحكم حرف الجر «"+genitivePreposition+"» المفردة «"+token(word)+"» في حالة المضاف إليه"+articleNote+". نقرأ الحرف والأداة والاسم كوحدة جر واحدة، ولا ننشئ علاقة إضافة اسمية موازية."+referenceNote;
   }else if(info.pos==="P"&&previous&&studyWordMorphInfo({...previous,lang}).pos==="R"){
    governedWord=token(word);
    relation="يأتي الضمير «"+token(word)+"» بعد حرف الجر «"+token(previous)+"»، لذلك نقرأهما كوحدة جر واحدة قبل تحديد المرجع الذي يشير إليه الضمير. المرجع الاسمي شيء آخر عن الكلمة التي يحكمها حرف الجر.";
   }else if(info.pos==="R"&&governedWord){
    relation="حرف الجر «"+token(word)+"» يرتبط داخل التركيب المحلي بالمفردة «"+governedWord+"» وفق الحالة الإعرابية الظاهرة. العلاقة هنا مبنية على الصرف وترتيب الكلمات.";
   }else if(info.pos==="P"&&pronounReference){
    relation="يظهر «"+pronounReference+"» كمرجع محتمل للضمير داخل التركيب نفسه، مع توافق العدد والجنس المتاح. نعرضه كمرجع محتمل وليس كحكم قطعي.";
   }else if((info.pos==="N"||info.pos==="A")&&governingVerb){
    relation="يرتبط هذا العنصر بفعل قريب «"+governingVerb+"» داخل التركيب نفسه، وتحتاج وظيفته النهائية إلى قراءة العلاقة بين الفعل وبقية العناصر.";
   }else if(info.caseCode==="G"&&genitiveHead){
    relation="تظهر المفردة «"+token(word)+"» في حالة المضاف إليه، ويظهر «"+genitiveHead+"» كمرشح لرأس التركيب القريب. قد تكون العلاقة ملكية أو تخصيصًا أو علاقة أخرى، لذلك نعرضها كترشيح يحتاج إلى السياق.";
   }else if(info.caseCode==="G"){
    relation="تظهر المفردة في حالة المضاف إليه داخل التركيب المحلي. لا نحدد نوع العلاقة من الصرف وحده.";
   }
  }else if(lang==="he"){
   const candidateInfo=item=>studyWordMorphInfo({...item,lang});
   if(info.pos==="V"){
    const subjects=studyWordClauseNearest(clause,clauseIndex,item=>{
     const c=candidateInfo(item);
     return (c.pos==="N"||c.pos==="A"||c.pos==="P")&&(!info.numberCode||!c.numberCode||c.numberCode===info.numberCode)&&(!info.genderCode||!c.genderCode||c.genderCode===info.genderCode);
    },8,{precedingFirst:true});
    if(subjects.length)subjectCandidate=token(subjects[0].item);
    if(!subjectCandidate){
     const followingSubjects=studyWordClauseNearest(clause,clauseIndex,item=>{
      const c=candidateInfo(item);
      return (c.pos==="N"||c.pos==="A"||c.pos==="P")&&(!info.numberCode||!c.numberCode||c.numberCode===info.numberCode)&&(!info.genderCode||!c.genderCode||c.genderCode===info.genderCode);
     },8,{precedingFirst:false});
     if(followingSubjects.length)subjectCandidate=token(followingSubjects[0].item);
    }
    if(info.pos==="A"&&governedWord){
     relation="تتوافق الصفة «"+token(word)+"» مع الاسم «"+governedWord+"» في العدد والجنس وحالة الصرف المتاحة. هذا ربط صرفي داخل التركيب، وليس حكمًا نهائيًا على المعنى.";
    }else if(info.pos==="P"&&clauseIndex>0&&candidateInfo(clause[clauseIndex-1]).pos==="R"){
     governedWord=token(word);
     relation="يأتي الضمير «"+token(word)+"» بعد أداة الجر «"+token(previous)+"»، لذلك نقرأ الأداة والضمير كوحدة واحدة. مرجع الضمير يحتاج إلى فحص مستقل داخل الجملة.";
    }else if(subjectCandidate)relation="داخل التركيب المحلي يظهر «"+subjectCandidate+"» كمرشح للفاعل مع توافق العدد والجنس المتاح. هذا ترشيح للمراجعة وليس حكمًا قطعيًا.";
   }else if(info.pos==="P"){
    const refs=studyWordClauseNearest(clause,clauseIndex,item=>{
     const c=candidateInfo(item);
     return (c.pos==="N"||c.pos==="A"||c.pos==="P")&&c.numberCode===info.numberCode&&(!info.genderCode||!c.genderCode||c.genderCode===info.genderCode);
    },8,{precedingFirst:true});
    const followingRefs=studyWordClauseNearest(clause,clauseIndex,item=>{
     const c=candidateInfo(item);
     return (c.pos==="N"||c.pos==="A"||c.pos==="P")&&c.numberCode===info.numberCode&&(!info.genderCode||!c.genderCode||c.genderCode===info.genderCode);
    },8,{precedingFirst:false});
    const rankedRefs=studyWordRankPronounRefs(refs.concat(followingRefs),info,lang,3);
    if(rankedRefs.length)pronounReference=token(rankedRefs[0].item);
   }else if(info.pos==="N"||info.pos==="A"){
    const verbs=studyWordClauseNearest(clause,clauseIndex,item=>candidateInfo(item).pos==="V",8,{precedingFirst:true});
    const followingVerbs=studyWordClauseNearest(clause,clauseIndex,item=>candidateInfo(item).pos==="V",8,{precedingFirst:false});
    const rankedVerbs=studyWordRankCandidates(verbs.concat(followingVerbs),"governor",info,lang,token,3);
    if(rankedVerbs.length)governingVerb=token(rankedVerbs[0].item);
   }else if(info.pos==="R"&&next)governedWord=token(next);
   if(info.stateCode==="C"){
    const constructNext=clauseIndex>=0&&clauseIndex<clause.length-1?clause[clauseIndex+1]:null;
    const constructNextInfo=constructNext&&candidateInfo(constructNext);
    if(constructNextInfo&&(constructNextInfo.pos==="N"||constructNextInfo.pos==="A"||constructNextInfo.pos==="P")){
     governedWord=token(constructNext);
     relation="هذه مفردة في حالة الإضافة العبرية، ويتلوها «"+governedWord+"» بوصفه متمم الإضافة المرشح داخل التركيب المحلي نفسه. نقرأهما كسلسلة إضافية واحدة، ونترك المعنى النهائي للسياق.";
    }else{
     relation="تظهر المفردة في حالة الإضافة العبرية، ولا تتوفر كلمة تالية مناسبة داخل التركيب المحلي لربطها بها.";
    }
   }else if(info.pos==="P"&&pronounReference){
    relation="يظهر «"+pronounReference+"» كمرجع محتمل للضمير داخل التركيب نفسه مع توافق العدد والجنس المتاح.";
   }else if((info.pos==="N"||info.pos==="A")&&governingVerb){
    relation="يوجد فعل قريب «"+governingVerb+"» داخل التركيب نفسه، وتحتاج الوظيفة النهائية للمفردة إلى قراءة العبارة كاملة.";
   }
  }
 }
 return {
  sentence:list.map(token).filter(Boolean).join(" ")||String(verseText||"").trim(),
  position:index>=0?("الكلمة "+(index+1)+" من "+list.length):"",
  previous:token(previous),current:token(word),next:token(next),
  clause:clause.map(token).filter(Boolean).join(" "),
  clausePosition:clauseIndex>=0?("الكلمة "+(clauseIndex+1)+" من "+clause.length+" داخل التركيب المحلي"):"",
  relation,subjectCandidate,objectCandidate,governingVerb,governedWord,pronounReference,genitiveHead,genitivePreposition,genitivePrepositionArticle
 };
}
function studyWordVerifiedContext(word,verse,texts,book,chapter){
 if(word?.lang!=="grc"||book!=="GEN"||Number(chapter)!==8||Number(verse?.verse)!==1)return "";
 const greek=String(texts?.greek||"");
 if(!greek.includes("αὐτοῦ")||!greek.includes("μετ"))return "";
 if(word.token!=="αὐτοῦ")return "";
 return "تأتي الكلمة هنا في العبارة اليونانية «μετ’ αὐτοῦ»؛ وحرف الجر μετά مع حالة المضاف إليه يفيد المصاحبة. لذلك فالمعنى في هذا الموضع «معه»، والضمير يعود على نوح المذكور في الآية. العبارة تصف الحيوانات والطيور التي كانت مع نوح في الفلك، ولا تعني هنا «منه» أو «خاصته».";
}
function renderChapterStudyOverview(id,host,chapterNumber=1){
 if(!host)return;
 const code=canonicalStudyAliases[id]||id;
 if(!canonicalStudyModulePromise)canonicalStudyModulePromise=import('./study/content/index.js');
 canonicalStudyModulePromise.then(mod=>{
  if(!host.isConnected||host.closest('#bookDetail')?.dataset.bookId!==id)return;
  const chapter=Math.max(1,Number(chapterNumber)||1);
  const data=mod.getVerseChapterStudy(code,chapter);
  if(!data){host.innerHTML='<section class="study-chapter-overview"><span class="study-section-kicker">ملخص الإصحاح وتقسيمه</span><p>لا يتوفر ملخص بحثي مسجل لهذا الإصحاح بعد.</p></section>';return;}
  const structure=Array.isArray(data.structure)?data.structure:[];
  host.innerHTML='<section class="study-chapter-overview"><header><span class="study-section-kicker">ملخص الإصحاح وتقسيمه</span><h3>ملخص الإصحاح '+new Intl.NumberFormat('ar-EG').format(chapter)+'</h3><p>'+(data.summary?esc(data.summary):'لم يُسجل ملخص مستقل لهذا الإصحاح بعد.')+'</p></header>'+(structure.length?'<div class="study-chapter-structure">'+structure.map(item=>'<button type="button" data-study-structure-range="'+esc(item.range||'')+'"><span>'+esc(item.range||'')+'</span><strong>'+esc(item.title||'وحدة من الإصحاح')+'</strong></button>').join('')+'</div>':'<p>لم يُسجل تقسيم أدبي لهذا الإصحاح بعد.</p>')+'</section>';
  host.querySelectorAll('[data-study-structure-range]').forEach(button=>button.addEventListener('click',()=>{
   const match=String(button.dataset.studyStructureRange||'').match(/^\s*\d+\s*[:：]\s*(\d+)/);
   const firstVerse=match?Number(match[1]):1;
   pSafeStudyPane(id);
   setTimeout(()=>{
    const select=document.querySelector('#bookDetail [data-verse-study-chapter]');
    if(select&&Number(select.value)!==chapter){select.value=String(chapter);select.dispatchEvent(new Event('change',{bubbles:true}));}
    setTimeout(()=>document.querySelector('#bookDetail [data-pick-verse="'+firstVerse+'"]')?.click(),80);
   },80);
  }));
 }).catch(error=>{console.error('Rehla chapter overview failed',error);if(host.isConnected)host.innerHTML='<div class="study-empty">تعذر تحميل ملخص الإصحاح وتقسيمه.</div>';});
}
function pSafeStudyPane(id){
 const root=document.getElementById('bookDetail');
 if(root?.dataset.bookId!==id)return;
 root.querySelector('[data-integrated-pane="study"]')?.click();
}
function renderCanonicalVerseStudy(id,host,preferredChapter=0){
 if(!host)return;
 const code=canonicalStudyAliases[id]||id;
 if(!canonicalStudyModulePromise)canonicalStudyModulePromise=import('./study/content/index.js');
 if(!studyMethodologyModulePromise)studyMethodologyModulePromise=import('./study/methodology.js');
 Promise.all([canonicalStudyModulePromise,studyMethodologyModulePromise,import('./study/sources.js')]).then(([mod,methodology,sourceModule])=>{
  const sourceRegistry=new Map((sourceModule.REHLA_SOURCE_REGISTRY||[]).map(source=>[source.id,source]));
  if(!host.isConnected||host.closest('#bookDetail')?.dataset.bookId!==id)return;
  const chapters=mod.listVerseChapterStudies(code);
  let savedStudyLocation=get('rehla.study.location.v1',{});if(!savedStudyLocation||typeof savedStudyLocation!=='object'||Array.isArray(savedStudyLocation))savedStudyLocation={};
  const savedForBook=savedStudyLocation.book===id;
  const requestedChapter=Number(preferredChapter)||(savedForBook?Number(savedStudyLocation.chapter)||0:0);
  const renderStudyAvailability=()=>{
   const chapter=requestedChapter||1;
   const availableLinks=chapters.length?'<div class="study-available-chapters"><strong>إصحاحات لها دراسة تفصيلية</strong><div>'+chapters.map(ch=>'<button type="button" data-open-study-chapter="'+ch+'">الإصحاح '+new Intl.NumberFormat('ar-EG').format(ch)+'</button>').join('')+'</div></div>':'<p class="study-availability-note">لم تُضف بعد دراسة آيات موثقة لهذا السفر. لن نعرض تحليلًا أو تفسيرًا غير موجود في المصادر.</p>';
   host.innerHTML='<section class="study-text-availability"><div class="study-text-availability-head"><span class="study-section-kicker">مساحة النص واللغة</span><h3>الإصحاح '+new Intl.NumberFormat('ar-EG').format(chapter)+'</h3><p>يمكنك قراءة النص من القارئ المحلي. أما المقارنة والتحليل اللغوي التفصيلي فيظهران هنا عندما تتوفر لهما سجلات بحثية موثقة.</p></div><div class="study-text-preview"><strong>نص الإصحاح كاملًا · مقارنة الترجمات</strong><div data-study-text-preview>جاري تحميل آيات الإصحاح من المخزون المحلي…</div></div>'+availableLinks+'<button type="button" class="study-open-reader" data-open-selected-chapter>افتح الإصحاح في قارئ الكتاب</button></section>';
   host.querySelector('[data-open-selected-chapter]')?.addEventListener('click',()=>openBook(id,chapter));
   host.querySelectorAll('[data-open-study-chapter]').forEach(button=>button.addEventListener('click',()=>renderCanonicalVerseStudy(id,host,Number(button.dataset.openStudyChapter))));
   const preview=host.querySelector('[data-study-text-preview]');
   if(preview&&typeof window.rehlaGetStudyVerseTexts==='function'){
    window.rehlaGetStudyChapterTexts(code,chapter).then(verses=>{
     if(!preview.isConnected)return;
     const languages=[['arabic','العربية','rtl'],['hebrew','العبرية','rtl'],['greek','اليونانية','ltr'],['coptic','القبطية البحيرية','ltr']];
     preview.innerHTML=verses.length?'<div class="study-text-preview-chapter" style="max-height:620px;overflow:auto;padding-inline:2px">'+verses.map(verse=>{
      const rows=languages.filter(([key])=>verse[key]).map(([key,label,dir])=>'<div class="study-text-preview-row" style="padding:9px 0;border-top:1px solid var(--border,#ddd)"><b style="display:block;font-size:11px;color:var(--muted,#667)">'+label+'</b><p dir="'+dir+'" style="margin:5px 0 0;line-height:1.9;overflow-wrap:anywhere">'+esc(verse[key])+'</p></div>').join('');
      return '<article data-study-text-verse="'+esc(verse.verse)+'" style="padding:10px 8px;border:1px solid var(--border,#ddd);border-radius:10px;margin:8px 0"><strong style="display:block">الآية '+new Intl.NumberFormat('ar-EG').format(Number.parseInt(verse.verse,10)||0)+'</strong>'+rows+'</article>';
     }).join('')+'</div>':'<p>لا تتوفر آيات لهذا الإصحاح في المخزون المحلي.</p>';
    }).catch(()=>{if(preview.isConnected)preview.textContent='تعذر تحميل نص الإصحاح من المخزون المحلي.'});
   }
  };
  if(requestedChapter>0&&(!chapters.length||!chapters.includes(requestedChapter))){renderStudyAvailability();return}
  if(!chapters.length){renderStudyAvailability();return}
  let activeChapter=chapters.includes(requestedChapter)?requestedChapter:chapters[0];
  const savedReaderVerse=(typeof readerSelection!=='undefined'&&readerSelection.book===code&&Number(readerSelection.chapter)===activeChapter)?Number(readerSelection.verse)||1:1;
  let activeVerse=savedForBook&&Number(savedStudyLocation.chapter)===activeChapter?Number(savedStudyLocation.verse)||savedReaderVerse:savedReaderVerse;
  let activeTab=savedForBook&&Number(savedStudyLocation.chapter)===activeChapter&&typeof savedStudyLocation.tab==='string'?savedStudyLocation.tab:'exegesis';
  const saveStudyLocation=()=>{const current=get('rehla.study.location.v1',{});const next=current&&typeof current==='object'&&!Array.isArray(current)?current:{};if(!safeStorageBatch([['rehla.study.location.v1',JSON.stringify({...next,book:id,chapter:activeChapter,verse:activeVerse,tab:activeTab,updatedAt:Date.now()})]]))announceStudyStorageError()};
  const studyTextCache=new Map();
  let studyLexiconPromise=null;
  const getStudyLexicon=()=>{if(!studyLexiconPromise)studyLexiconPromise=fetch('./data/strongs-ar.json?v=35',{cache:'force-cache'}).then(r=>r.ok?r.json():{}).catch(()=>({}));return studyLexiconPromise};
  const normalizeStudyWord=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\u0591-\u05C7]/g,'').replace(/[\u064B-\u065F\u0670]/g,'').replace(/[־ـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ם/g,'מ').replace(/ן/g,'נ').replace(/ך/g,'כ').replace(/ף/g,'פ').replace(/ץ/g,'צ').replace(/ς/g,'σ').toLowerCase();
  const tokenizeStudyText=s=>String(s||'').replace(/[¶]/g,' ').split(/[\s،؛,.!?׃־]+/u).map(x=>x.trim()).filter(Boolean);
  const hebrewToArabic=s=>String(s||'').replace(/[א-תךםןףץ]/g,ch=>({'א':'','ב':'ب','ג':'ج','ד':'د','ה':'ه','ו':'و','ז':'ز','ח':'ح','ט':'ط','י':'ي','כ':'ك','ך':'ك','ל':'ل','מ':'م','ם':'م','נ':'ن','ן':'ن','ס':'س','ע':'ع','פ':'ف','ף':'ف','צ':'ص','ץ':'ص','ק':'ق','ר':'ر','ש':'ش','ת':'ت'}[ch]||ch)).replace(/[ְֱֲֳִֵֶַָׇֹֻ]/g,m=>({'ְ':'ْ','ֱ':'َ','ֲ':'َ','ֳ':'ُ','ִ':'ِ','ֵ':'ي','ֶ':'ِ','ַ':'َ','ָ':'ا','ֹ':'و','ֻ':'ُ','ׇ':'َ'}[m]||'' )).replace(/[ּ־ׁׂׅׄ]/g,'');
  const greekToArabic=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[Α-ω]/g,ch=>({'Α':'أ','α':'ا','Β':'ڤ','β':'ڤ','Γ':'غ','γ':'غ','Δ':'د','δ':'ذ','Ε':'إ','ε':'إ','Ζ':'ز','ζ':'ز','Η':'ي','η':'ي','Θ':'ث','θ':'ث','Ι':'ي','ι':'ي','Κ':'ك','κ':'ك','Λ':'ل','λ':'ل','Μ':'م','μ':'م','Ν':'ن','ν':'ن','Ξ':'كس','ξ':'كس','Ο':'أو','ο':'و','Π':'ب','π':'ب','Ρ':'ر','ρ':'ر','Σ':'س','σ':'س','ς':'س','Τ':'ت','τ':'ت','Υ':'ي','υ':'ي','Φ':'ف','φ':'ف','Χ':'خ','χ':'خ','Ψ':'بس','ψ':'بس','Ω':'أو','ω':'أو'}[ch]||ch));
  const draw=()=>{
   const data=mod.getVerseChapterStudy(code,activeChapter);
   renderChapterStudyOverview(id,document.getElementById('studyChapterOverview'),activeChapter);
   const results=host.querySelector('[data-verse-study-results]');
   if(!data||!results)return;
   const verse=(data.verses||[]).find(v=>Number(v.verse)===activeVerse)||data.verses?.[0];
   if(!verse){results.innerHTML='<div class="study-empty">لا توجد آيات مسجلة لهذا الإصحاح بعد.</div>';return;}
   const tabLabels=methodology.getAvailableVerseStudyStages(verse,data).filter(stage=>stage.id!=="text").map(stage=>[stage.id,stage.label]);
   window.rehlaSyncIntegratedStudyAvailability?.('tabs',tabLabels.map(item=>item[0]));
   if(!tabLabels.some(([key])=>key===activeTab))activeTab=tabLabels[0]?.[0]||"exegesis";
   const verseNo=Number(verse.verse)||1,total=(data.verses||[]).length;
   const words='<div class="study-word-loading">جاري تحميل كلمات نص الآية بلغاتها الأصلية...</div>';
    const crossReferences=[...new Set((Array.isArray(verse.crossReferences)?verse.crossReferences:[]).map(ref=>String(ref||'').trim()).filter(Boolean))];
    const cross=crossReferences.map(ref=>'<button type="button" class="study-ref-pill" data-verse-ref="'+esc(ref)+'">'+esc(ref)+'</button>').join('');
    const structureRows=Array.isArray(data.structure)?data.structure:[];
    const verseUnit=structureRows.find(item=>{
     const range=String(item?.range||'').trim();
     const simple=range.match(/^(\d+)\s*[-–]\s*(\d+)$/);
     if(simple)return activeChapter>=Number(simple[1])&&activeChapter<=Number(simple[2]);
     const detailed=range.match(/(?:\d+\s*[:：])?(\d+)\s*[-–—]\s*(?:(\d+)\s*[:：])?(\d+)/);
     if(!detailed)return false;
     const startVerse=Number(detailed[1]),endChapter=detailed[2]?Number(detailed[2]):activeChapter,endVerse=Number(detailed[3]);
     const startChapter=range.match(/^(?:\D*?)(\d+)\s*[:：]/);
     const fromChapter=startChapter?Number(startChapter[1]):activeChapter;
     return (activeChapter>fromChapter||activeChapter===fromChapter&&verseNo>=startVerse)&&(activeChapter<endChapter||activeChapter===endChapter&&verseNo<=endVerse);
    })||null;
    const unitVerseNumbers=(()=>{
     if(!verseUnit)return [];
     const match=String(verseUnit.range||'').trim().match(/^(\d+)\s*[:：]\s*(\d+)\s*[-–—]\s*(?:(\d+)\s*[:：])?(\d+)$/);
     if(!match)return [];
     const startChapter=Number(match[1]),startVerse=Number(match[2]),endChapter=match[3]?Number(match[3]):startChapter,endVerse=Number(match[4]);
     if(activeChapter<startChapter||activeChapter>endChapter)return [];
     const first=activeChapter===startChapter?startVerse:1;
     const last=activeChapter===endChapter?endVerse:Math.max(0,...(data.verses||[]).map(item=>Number(item.verse)||0));
     return (data.verses||[]).map(item=>Number(item.verse)||0).filter(number=>number>=first&&number<=last);
    })();
    const unitVerseNav=unitVerseNumbers.length>1?'<div class="study-literary-unit-verses"><span>انتقل إلى آية داخل الوحدة</span><div>'+unitVerseNumbers.map(number=>'<button type="button" data-pick-verse="'+number+'" class="'+(number===verseNo?'active':'')+'" aria-label="الآية '+new Intl.NumberFormat('ar-EG').format(number)+'">'+new Intl.NumberFormat('ar-EG').format(number)+'</button>').join('')+'</div></div>':'';
    const verseUnitCard=verseUnit?'<section class="study-literary-unit"><span>موضع الآية في تقسيم الإصحاح</span><strong>'+esc(verseUnit.title||'وحدة أدبية')+'</strong><small>'+esc(verseUnit.range||'')+'</small>'+unitVerseNav+'</section>':'';
   const bookLabel=readerBookHeading((books.find(b=>b.id===code)?.name||data.title||''),code);
   const notes=(Array.isArray(verse.interpretiveNotes)?verse.interpretiveNotes:[]).filter(x=>typeof x==='string'&&x.trim());
   const translations=(Array.isArray(verse.translationNotes)?verse.translationNotes:[]).filter(x=>typeof x==='string'&&x.trim());
   const sourceLinks=(data.sourceRecords||[]).map(s=>'<a href="'+esc(s.url||'#')+'" target="_blank" rel="noopener noreferrer">'+esc(s.name||s.sourceId||'المصدر')+'</a>').join(' · ');
   let body='';
   const theology=Array.isArray(verse.theology)?verse.theology.filter(x=>typeof x==='string'&&x.trim()):typeof verse.theology==='string'&&verse.theology.trim()?[verse.theology]:[];
   const topics=Array.isArray(verse.topics)?verse.topics.filter(x=>typeof x==='string'&&x.trim()):[];
   const displayValue=value=>{
    if(value===null||value===undefined||value==="")return "";
    if(Array.isArray(value)){const rows=value.map(displayValue).filter(Boolean);return rows.length?"<ul>"+rows.map(row=>"<li>"+row+"</li>").join("")+"</ul>":"";}
    if(typeof value==="object"){const labels={before:"السياق السابق",after:"السياق اللاحق",whyHere:"وظيفة الموضع",historical:"السياق التاريخي",cultural:"السياق الثقافي",geographical:"السياق الجغرافي",social:"السياق الاجتماعي",religious:"السياق الديني",political:"السياق السياسي",observation:"الملاحظة النصية",literary:"السياق الأدبي",analysis:"التحليل اللغوي",terms:"الكلمات الأصلية",entries:"المداخل المعجمية",variants:"الفروق النصية",translations:"ملاحظات الترجمات",interpretation:"التفسير",theology:"الدلالة اللاهوتية",crossReferences:"الشواهد الكتابية",reflection:"التأمل",prompt:"سؤال للتأمل",action:"خطوة عملية",prayer:"الصلاة",notes:"ملاحظات",status:"حالة المراجعة",reviewedAt:"تاريخ المراجعة"};return Object.entries(value).map(([key,val])=>{const rendered=displayValue(val);return rendered?'<div class="study-detail-subsection"><strong>'+esc(labels[key]||key)+'</strong>'+rendered+'</div>':''}).join("");}
    return esc(String(value));
   };
   const section=(heading,value)=>{const rendered=displayValue(value);return rendered?'<section class="study-detail-section"><h4>'+heading+'</h4>'+rendered+'</section>':''};
   const sourceContent=methodology.getStudyStageContent(verse,data,'sources');
   const sourceCards=(sourceContent.records||[]).map(source=>{
    const registered=sourceRegistry.get(source.sourceId||source.id);
    const name=source.name||registered?.name||source.sourceId||"مرجع";
    const url=source.url||registered?.url;
    return '<article class="study-source-card"><strong>'+esc(name)+'</strong>'+(source.scope?'<p>'+esc(source.scope)+'</p>':'')+(source.locator?'<p>'+esc(source.locator)+'</p>':'<p>الموضع التفصيلي غير مسجل في هذه الإحالة.</p>')+(source.status?'<p>'+esc(source.status)+'</p>':'')+(url?'<p><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">فتح المصدر</a></p>':'')+'</article>';
   }).join("");
   const review=sourceContent.review;
   const stageContent=methodology.getStudyStageContent(verse,data,activeTab);
   if(activeTab==='exegesis')body=(stageContent.summary?'<div class="study-focus-card"><span class="study-focus-label">خلاصة الآية</span><p>'+esc(stageContent.summary)+'</p></div>':'')+section('المعنى والتفسير',stageContent.meaning)+section('ملاحظات تفسيرية',stageContent.interpretiveNotes);
   if(activeTab==='language')body=section('التحليل اللغوي والصرفي',stageContent.analysis)+section('الكلمات الأصلية',stageContent.terms)+'<div class="study-word-intro">يعرض هذا القسم مفردات النص بلغاتها الأصلية، ويفصل الصيغة الواردة عن المدخل المعجمي والمعنى في السياق.</div><div class="study-word-grid" data-study-word-list>'+words+'</div>';
   if(activeTab==='comparison')body=section('الفروق بين الشواهد النصية',stageContent.variants)+section('ملاحظات الترجمات',stageContent.translations);
   if(activeTab==='lexicon')body=section('المداخل المعجمية المرتبطة',stageContent.entries);
   if(activeTab==='context')body=section('الملاحظة النصية',stageContent.observation)+section('السياق والبناء الأدبي',stageContent.literary)+section('الخلفية التاريخية والثقافية',stageContent.background)+section('تقسيم الوحدة الأدبية',stageContent.structure);
   if(activeTab==='theology')body=section('الدلالة اللاهوتية',stageContent.theology)+section('الشواهد والروابط الكتابية',stageContent.crossReferences)+ (cross?'<div class="study-cross-reference-actions">'+cross+'</div>':'');
   if(activeTab==='patristic')body=section('التفسير الآبائي والكنسي',stageContent.interpretation);
   if(activeTab==='application')body=section('التأمل',stageContent.reflection)+section('سؤال للتأمل',stageContent.prompt)+section('التطبيق العملي',stageContent.action)+section('الصلاة',stageContent.prayer)+(topics.length?section('موضوعات مرتبطة',topics):'');
   if(activeTab==='sources')body=(sourceCards?'<section class="study-detail-section"><h4>المراجع ومواضعها</h4><div class="study-source-list">'+sourceCards+'</div></section>':'')+section('حالة المراجعة',review);
   results.innerHTML=
    '<details class="study-chapter-overview"><summary><span>ملخص الإصحاح وتقسيمه</span><span class="study-overview-hint">عرض</span></summary><div class="study-overview-content"><div><span class="study-focus-label">ملخص الإصحاح</span><p>'+esc(data.summary||'')+'</p></div><div class="study-chapter-structure">'+(data.structure||[]).map(x=>'<div><strong>'+esc(x.range||'')+'</strong><span>'+esc(x.title||'')+'</span></div>').join('')+'</div></div></details>'+
    '<div class="study-verse-picker-head"><div><span class="study-section-kicker">تصفح الآيات</span><strong>الآية '+verseNo+' من '+total+'</strong></div><span class="study-chip">'+esc(verse.review?.status||data.review?.status||'draft')+'</span></div>'+
    (verseUnitCard||'')+
    '<div class="study-verse-picker">'+(data.verses||[]).map(v=>'<button type="button" class="'+(Number(v.verse)===verseNo?'active':'')+'" data-pick-verse="'+v.verse+'">'+v.verse+'</button>').join('')+'</div>'+
    '<article class="study-verse-detail"><div class="study-verse-detail-head"><div><span class="study-section-kicker">'+esc(bookLabel)+' · الإصحاح '+new Intl.NumberFormat('ar-EG').format(activeChapter)+'</span><h3>الآية '+new Intl.NumberFormat('ar-EG').format(verseNo)+'</h3></div><button type="button" class="study-open-reader" data-open-reader>عرض الشاهد</button></div>'+
    '<div class="study-stage-text-label">01 · النص الكتابي والترجمات</div><div class="study-verse-texts" data-study-verse-texts><div class="study-text-line"><b>العربية</b><p>جاري تحميل نص الآية...</p></div></div>'+
    '<nav class="study-verse-tabs" aria-label="أقسام دراسة الآية">'+tabLabels.map(([key,label])=>'<button type="button" data-verse-tab="'+key+'" class="'+(activeTab===key?'active':'')+'">'+label+'</button>').join('')+'</nav>'+
    '<div class="study-verse-tab-content">'+body+'</div>'+
    '<div class="study-verse-pager"><button type="button" data-prev-verse '+(verseNo<=1?'disabled':'')+'>الآية السابقة</button><button type="button" data-next-verse '+(verseNo>=total?'disabled':'')+'>الآية التالية</button></div></article>';
   results.querySelectorAll('[data-pick-verse]').forEach(b=>b.addEventListener('click',()=>{activeVerse=Number(b.dataset.pickVerse);saveStudyLocation();draw()}));
   results.querySelectorAll('[data-verse-tab]').forEach(b=>b.addEventListener('click',()=>{activeTab=b.dataset.verseTab;saveStudyLocation();draw()}));
   results.querySelectorAll('[data-verse-ref]').forEach(b=>b.addEventListener('click',()=>openRef(b.dataset.verseRef)));
   results.querySelector('[data-open-reader]')?.addEventListener('click',()=>openPatternReferenceDialog(String(activeChapter)+':'+String(verseNo),'نص الآية',code));
   results.querySelector('[data-prev-verse]')?.addEventListener('click',()=>{if(activeVerse>1){activeVerse--;saveStudyLocation();draw()}});
   results.querySelector('[data-next-verse]')?.addEventListener('click',()=>{if(activeVerse<total){activeVerse++;saveStudyLocation();draw()}});
   hydrateStudyVerseTexts(results,code,activeChapter,verseNo,verse);
  };
  const hydrateStudyVerseTexts=async(results,book,chapter,verseNo,verse)=>{
   const box=results.querySelector('[data-study-verse-texts]');if(!box)return;
   const cacheKey=book+':'+chapter+':'+verseNo;
   try{
    let texts=studyTextCache.get(cacheKey);
    if(!texts){texts=await window.rehlaGetStudyVerseTexts(book,chapter,verseNo);studyTextCache.set(cacheKey,texts)}
    if(!box.isConnected)return;
    const rows=[['العربية',texts.arabic,'rtl','ar'],['العبرية',texts.hebrew,'rtl','he'],['اليونانية',texts.greek,'ltr','grc'],['القبطية',texts.coptic,'ltr','cop']].filter(row=>row[1]);
    box.innerHTML='<div class="study-translation-grid">'+rows.map(([label,value,dir,lang])=>'<section class="study-translation-card"><b>'+label+'</b><p dir="'+dir+'" lang="'+lang+'">'+esc(value)+'</p></section>').join('')+'</div>';
    if(activeTab==='language')renderAllStudyWords(results,texts,verse);
   }catch(error){if(box.isConnected)box.innerHTML='<div class="study-empty">تعذر تحميل نصوص الآية من المخزون المحلي.</div>';console.error('Rehla study verse texts failed',error)}
  };
  const renderAllStudyWords=async(results,texts,verse)=>{
   const wordHost=results.querySelector('[data-study-word-list]');if(!wordHost)return;
   wordHost.innerHTML='<div class="study-word-loading">جاري تحميل المفردات وربطها بالمصادر المعجمية والصرفية...</div>';
   const terms=[...(Array.isArray(verse.keyWords)?verse.keyWords:[]),...(Array.isArray(verse.keyTerms)?verse.keyTerms:[])].filter(Boolean);
   let original={hebrew:[],greek:[]};
   try{
    if(typeof window.rehlaGetCanonicalStudyWords==='function')original=await window.rehlaGetCanonicalStudyWords(code,activeChapter,Number(verse.verse)||1);
   }catch(error){console.warn('Canonical original-language study unavailable',error)}
   if(!wordHost.isConnected)return;
   let strongLexicon={};
   try{strongLexicon=await getStudyLexicon()}catch(error){console.warn('Arabic Strong lexicon unavailable',error)}
   if(!wordHost.isConnected)return;
   const normalizeLemma=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\u0591-\u05C7]/g,'').replace(/[\u064B-\u065F\u0670]/g,'').replace(/[־ـ]/g,'').replace(/[ךםןףץ]/g,ch=>({'ך':'כ','ם':'מ','ן':'נ','ף':'פ','ץ':'צ'}[ch])).toLowerCase();
   const normalizeStrongId=value=>{const m=String(value||'').trim().toUpperCase().match(/^([HG])0*(\d+)$/);return m?m[1]+m[2].padStart(4,'0'):''};
   const strongEntryFor=w=>{const id=normalizeStrongId(w.strongs||w.strongId||w.strongNumber);return id?strongLexicon?.[id]||null:null};
   const termFor=w=>terms.find(t=>{
    const strong=normalizeStrongId(t.strongId||t.strongNumber||t.strong);
    if(strong&&strong===normalizeStrongId(w.strongs||w.strongId||w.strongNumber))return true;
    const candidates=[t.hebrew,t.greek,t.lemma,t.root].filter(Boolean).map(normalizeLemma);
    const surface=normalizeLemma(w.text||w.surface);return candidates.includes(normalizeLemma(w.lemma))||candidates.includes(surface)||candidates.some(candidate=>candidate.split(/\s+/).includes(surface));
   })||null;
   const rows=[
    {label:'العربية',lang:'ar',items:tokenizeStudyText(texts.arabic).map((token,index)=>({text:token,index,lang:'ar',source:'نص فان دايك 1865'}))},
    {label:'العبرية',lang:'he',items:(original.hebrew||[]).map((w,index)=>({...w,index,lang:'he',text:w.text||w.surface||''}))},
    {label:'اليونانية',lang:'grc',items:(original.greek||[]).map((w,index)=>({...w,index,lang:'grc',text:w.text||w.surface||''}))}
   ];
   const words=rows.flatMap(group=>group.items.map(w=>{
    const term=termFor(w),strongEntry=strongEntryFor(w);
    const arabic=Array.isArray(w.arabicValues)?w.arabicValues.filter(Boolean):[];
    const lexical=[...new Set([...arabic,...(strongEntry?.arabic||[]),...(term?.meanings||[]),...(term?.meaning?[term.meaning]:[]),...(strongEntry?.meaning?[strongEntry.meaning]:[])].filter(Boolean))].join('، ');
    const contextual=term?.contextMeaning||term?.contextualMeaning||term?.context||term?.note||strongEntry?.context||'';
    return {...w,label:group.label,lang:group.lang,token:w.text,positionInVerse:Number(w.index)+1,syntaxContext:studyWordSentenceContext({...w,lang:group.lang},group.items,group.lang==='he'?texts.hebrew:texts.greek,group.lang),strongId:w.strongs||'',pronunciation:w.arabicPronunciation||term?.pronunciation||strongEntry?.pronunciation||'',lexical,lexiconSource:[strongEntry?.source,term?.source].filter(Boolean).filter((value,index,list)=>list.indexOf(value)===index).join(' · '),gloss:w.gloss||'',definition:w.definition||'',lemma:w.lemma||'',transliteration:w.transliteration||'',morphology:w.morphology||w.parsing||'',morphologySource:w.source||'',contextual,verseContext:verse.meaning||verse.summary||'',source:w.source||term?.source||strongEntry?.source||'',relatedSource:term?.source||'',occurrences:term?.occurrences||[],wordCrossReferences:Array.isArray(term?.crossReferences)?term.crossReferences.filter(item=>item&&item.reference).map(item=>({reference:String(item.reference),relationType:String(item.relationType||'نوع العلاقة غير محدد في المصدر'),scopeLabel:String(item.scopeLabel||''),evidence:String(item.evidence||''),sourceLabel:String(item.sourceLabel||term?.source||'مصدر غير محدد'),reviewStatus:String(item.reviewStatus||'draft')})):[],morphologyArabic:studyWordArabicMorphology({...w,lang:group.lang}),contextGuidance:studyWordArabicContextGuidance({...w,lang:group.lang}),lemmaArabic:studyWordArabicLexicalExplanation({...w,lang:group.lang,token:w.text}),verifiedContext:studyWordVerifiedContext({...w,lang:group.lang,token:w.text},verse,texts,code,activeChapter),sentenceArabicExplanation:studyWordArabicSentenceExplanation({...w,lang:group.lang,token:w.text},studyWordSentenceContext({...w,lang:group.lang},group.items,group.lang==='he'?texts.hebrew:texts.greek,group.lang)),detailedArabicExplanation:studyWordArabicDetailedExplanation({...w,lang:group.lang,token:w.text},studyWordSentenceContext({...w,lang:group.lang},group.items,group.lang==='he'?texts.hebrew:texts.greek,group.lang),studyWordVerifiedContext({...w,lang:group.lang,token:w.text},verse,texts,code,activeChapter))};
   }));
   if(!words.length){wordHost.innerHTML='<div class="study-empty">لا تتوفر بيانات الكلمات لهذه الآية في المصادر المحلية الحالية.</div>';return;}
   const groups=rows.map(group=>({label:group.label,lang:group.lang,items:words.map((w,i)=>({...w,globalIndex:i})).filter(w=>w.lang===group.lang)})).filter(group=>group.items.length);
   wordHost.innerHTML='<p class="study-word-count">المفردات مرتبطة بنصوص WLC والسبعينية أو Robinson-Pierpont، مع ربط معجم Strong العربي وبيانات الصرف المتاحة.</p><div class="study-word-groups study-word-groups-comparison">'+groups.map(group=>'<section class="study-word-group"><h4>'+group.label+' <span>'+group.items.length+' كلمة</span></h4><div class="study-word-chips">'+group.items.map(w=>'<button type="button" class="study-word-chip" data-study-word="'+w.globalIndex+'" dir="'+(w.lang==='ar'?'rtl':'ltr')+'">'+esc(w.token)+'</button>').join('')+'</div></section>').join('')+'</div><article class="study-word-detail" data-study-word-detail aria-live="polite"></article>';
   const showWord=index=>{
    const w=words[index];if(!w)return;
    const originalLang=w.lang==="he"?"he":w.lang==="grc"?"grc":w.lang==="cop"?"cop":"ar";
    wordHost.querySelectorAll('[data-study-word]').forEach(b=>b.classList.toggle('active',Number(b.dataset.studyWord)===index));
    const detail=wordHost.querySelector('[data-study-word-detail]');
    detail.innerHTML='<div class="study-word-detail-head"><span class="study-word-language">'+w.label+' · المفردة '+(w.index+1)+'</span><strong class="study-word-original" lang="'+originalLang+'" dir="'+(w.lang==='ar'?'rtl':'ltr')+'">'+esc(w.token)+'</strong></div>'+
    '<section class="study-word-explanation"><h5>الصيغة الموجودة في الآية</h5><p lang="'+originalLang+'">'+esc(w.token)+'</p><small>موضعها في ترتيب كلمات هذه الآية: '+esc(w.positionInVerse)+'</small><small>هذه هي صورة الكلمة كما وردت في النص، وقد تختلف عن صورتها في القاموس.</small></section>'+
    (w.lemma?'<section class="study-word-explanation"><h5>المدخل المعجمي والجذر</h5><p lang="'+originalLang+'" dir="'+(w.lang==='grc'?'ltr':'auto')+'">'+esc(w.lemma)+'</p>'+(w.lemmaArabic?'<p>'+esc(w.lemmaArabic)+'</p>':'')+'</section>':'')+
    (w.lexical?'<section class="study-word-explanation"><h5>المعنى المعجمي بالعربية</h5><p>'+esc(w.lexical)+'</p>'+(w.lexiconSource?'<small>مصدر المعنى: '+esc(w.lexiconSource)+'</small>':'')+'</section>':(w.lemmaArabic?'<section class="study-word-explanation"><h5>المعنى المعجمي</h5><p>'+esc(w.lemmaArabic)+'</p></section>':'<section class="study-word-explanation"><h5>المعنى المعجمي بالعربية</h5><p>لم تتوفر ترجمة عربية موثقة لهذا المدخل في القاموس المحلي حتى الآن.</p></section>'))+
    (w.morphology?'<section class="study-word-explanation"><h5>التحليل النحوي والصرفي بالعربية</h5><p>'+esc(w.morphologyArabic)+'</p><small>رمز المصدر: '+esc(w.morphology)+'</small>'+(w.morphologySource?'<small>مصدر النص والتحليل: '+esc(w.morphologySource)+'</small>':'')+'</section>':'')+'<section class="study-word-explanation"><h5>كيف نقرأها داخل الجملة؟</h5><p>'+esc(w.contextGuidance)+'</p></section>' + (w.syntaxContext?'<section class="study-word-explanation study-word-syntax"><h5>تركيب الجملة في تسلسل النص الأصلي</h5>'+(w.syntaxContext.position?'<small>'+esc(w.syntaxContext.position)+'</small>':'')+(w.syntaxContext.sentence?'<p class="study-original-sentence" lang="'+(w.lang==='he'?'he':'grc')+'" dir="'+(w.lang==='he'?'rtl':'ltr')+'">'+esc(w.syntaxContext.sentence)+'</p>':'')+'<p>'+esc(w.syntaxContext.relation)+'</p>'+(w.syntaxContext.previous||w.syntaxContext.next?'<small>السياق القريب: '+(w.syntaxContext.previous?esc(w.syntaxContext.previous)+' ← ':'')+'<b>'+esc(w.syntaxContext.current)+'</b>'+(w.syntaxContext.next?' → '+esc(w.syntaxContext.next):'')+'</small>':'')+'</section>':'') +
    (w.sentenceArabicExplanation?'<section class="study-word-explanation study-word-context"><h5>شرح الجملة بالعربية</h5><p>'+esc(w.sentenceArabicExplanation)+'</p></section>':'')+(w.detailedArabicExplanation?'<section class="study-word-explanation study-word-context"><h5>شرح الكلمة بالعربية</h5><p>'+esc(w.detailedArabicExplanation)+'</p></section>':'')+
    (w.verifiedContext?'<section class="study-word-explanation study-word-context"><h5>معنى الكلمة في هذه الآية</h5><p>'+esc(w.verifiedContext)+'</p></section>':(w.contextual?'<section class="study-word-explanation study-word-context"><h5>ملاحظة سياقية</h5><p>'+esc(w.contextual)+'</p></section>':'<section class="study-word-explanation study-word-context"><h5>المعنى في السياق</h5><p>لم يُراجع المعنى السياقي لهذه المفردة بعد. لن نضع ترجمة تخمينية اعتمادًا على قائمة معاني القاموس وحدها.</p></section>'))+
    (w.pronunciation?'<p><b>النقل الصوتي بالعربية:</b> '+esc(w.pronunciation)+'</p>':'')+
    (w.transliteration?'<small><b>النقل اللاتيني:</b> '+esc(w.transliteration)+'</small>':'')+
    (w.gloss&&/[\u0600-\u06FF]/.test(w.gloss)?'<small><b>المقابل العربي في المصدر:</b> '+esc(w.gloss)+'</small>':'')+
    (w.strongId?'<small><b>رقم Strong:</b> '+esc(w.strongId)+'</small>':'')+
    (w.source?'<small><b>مصدر بيانات الكلمة:</b> '+esc(w.source)+'</small>':'')+
    (w.occurrences.length?'<section class="study-word-explanation"><h5>مواضع أخرى مسجلة في بيانات المفردة</h5><p>'+w.occurrences.map(esc).join(' · ')+'</p>'+(w.relatedSource?'<small>مصدر الربط: '+esc(w.relatedSource)+'</small>':'')+'</section>':'')+'<section class="study-word-explanation study-word-references"><h5>الشواهد المرتبطة بالمفردة</h5>'+(w.wordCrossReferences.length?'<div class="study-word-reference-list">'+w.wordCrossReferences.map(ref=>'<article class="study-word-reference"><div class="study-word-reference-head"><button type="button" class="study-ref-pill" data-study-word-ref="'+esc(ref.reference)+'">'+esc(ref.reference)+'</button><strong>'+esc(ref.relationType)+'</strong></div>'+(ref.scopeLabel?'<small>نطاق العلاقة: '+esc(ref.scopeLabel)+'</small>':'')+(ref.evidence?'<p>'+esc(ref.evidence)+'</p>':'')+'<small>المصدر: '+esc(ref.sourceLabel)+'</small><small>حالة السجل: '+(ref.reviewStatus==='approved'?'مراجع ومعتمد':'مسودة تحتاج مراجعة')+'</small></article>').join('')+'</div>':'<p>لا توجد إحالات خاصة بهذه المفردة مسجلة في بيانات الدراسة الحالية. تظل شواهد الآية العامة منفصلة عن شواهد الكلمة.</p>')+'</section>'+'<section class="study-word-explanation"><h5>حالة المراجعة</h5><p>مصدر البيانات محدد عند توفره. لا يوجد في سجل هذه المفردة اعتماد تحريري مستقل مثبت، لذلك يظل التحليل للمراجعة ولا يُعرض كحقيقة نهائية.</p></section>'+
    '<section class="study-word-explanation"><h5>كيف تستفيد من التحليل؟</h5><p>ابدأ بصيغة الكلمة، ثم افهم وظيفتها النحوية، وبعد ذلك اقرأها داخل العبارة كاملة. رقم Strong والمدخل المعجمي يساعدانك في البحث، لكنهما لا يحددان وحدهما ترجمة الكلمة في كل موضع.</p></section>';
    detail.querySelectorAll('[data-study-word-ref]').forEach(b=>b.addEventListener('click',()=>openRef(b.dataset.studyWordRef)));
   };
   wordHost.querySelectorAll('[data-study-word]').forEach(b=>b.addEventListener('click',()=>showWord(Number(b.dataset.studyWord))));
   const firstOriginal=words.findIndex(w=>w.lang!=='ar'&&(w.lexical||w.gloss||w.definition));showWord(firstOriginal>=0?firstOriginal:0);
  };

  host.innerHTML='<section class="study-verse-workspace"><div class="study-workspace-heading"><div><span class="study-section-kicker">دراسة تفصيلية</span><h3>من الآية إلى المعنى</h3><p>اختر الإصحاح، ثم الآية، وانتقل بين طبقات الدراسة.</p></div><label>الإصحاح<select class="study-select" data-verse-study-chapter>'+chapters.map(ch=>'<option value="'+ch+'">الإصحاح '+ch+'</option>').join('')+'</select></label></div><div data-verse-study-results></div></section>';
  const select=host.querySelector('[data-verse-study-chapter]');
  select.addEventListener('change',()=>{activeChapter=Number(select.value);activeVerse=1;activeTab='meaning';saveStudyLocation();draw()});
  draw();
 }).catch(error=>{console.error('Rehla verse study load failed',error);if(host.isConnected)host.innerHTML='<div class="study-empty">تعذر تحميل دراسة الآيات الآن.</div>';});
}

function renderCanonicalBookStudy(id,host){
 if(!host)return;
 const code=canonicalStudyAliases[id]||id;
 if(!canonicalStudyModulePromise)canonicalStudyModulePromise=import('./study/content/index.js');
 canonicalStudyModulePromise.then(mod=>{
  if(!host.isConnected||host.closest('#bookDetail')?.dataset.bookId!==id)return;
  const data=mod.getBookStudy(code);
  if(!data){host.innerHTML='<div class="study-empty">محتوى هذا السفر قيد الإعداد.</div>';return;}
  const asItems=value=>Array.isArray(value)?value:(value?[value]:[]);
  const itemText=x=>typeof x==='string'?x:(x?.name||x?.title||'');
  const itemRole=x=>typeof x==='object'&&x?.role?'<p>'+esc(x.role)+'</p>':'';
  const list=(items,heading)=>{const rows=asItems(items).filter(Boolean);return rows.length?'<section class="canonical-study-section"><h4>'+heading+'</h4><ul>'+rows.map(x=>'<li><strong>'+esc(itemText(x))+'</strong>'+itemRole(x)+'</li>').join('')+'</ul></section>':''};
  const structure=asItems(data.structure).length?'<section class="canonical-study-section"><h4>تقسيم السفر</h4><div class="study-list">'+asItems(data.structure).map(x=>'<article class="study-card">'+(x.title?'<strong>'+esc(x.title)+'</strong>':'')+(x.range?'<span class="study-chip">'+esc(x.range)+'</span>':'')+'<p>'+esc(x.summary||'')+'</p></article>').join('')+'</div></section>':'';
  const verses=asItems(data.keyVerses).length?'<section class="canonical-study-section"><h4>شواهد أساسية</h4><div class="study-actions">'+asItems(data.keyVerses).map(ref=>'<button type="button" class="secondary study-ref" data-canonical-ref="'+esc(ref)+'">'+esc(ref)+'</button>').join('')+'</div></section>':'';
  const screens=[
   {id:'summary',title:'الخلاصة',hint:'الفكرة والهدف',content:(data.summary?'<section class="canonical-study-section canonical-study-summary"><h4>الخلاصة</h4><p>'+esc(data.summary)+'</p></section>':'')+(data.purpose?'<section class="canonical-study-section"><h4>هدف السفر</h4><p>'+esc(data.purpose)+'</p></section>':'')},
   {id:'intro',title:'مقدمة السفر',hint:'الكاتب والرسالة',content:(data.introduction?'<section class="canonical-study-section"><h4>مقدمة السفر</h4><p>'+esc(data.introduction)+'</p></section>':'')+(data.historicalContext?'<section class="canonical-study-section"><h4>السياق التاريخي</h4><p>'+esc(data.historicalContext)+'</p></section>':'')},
   {id:'structure',title:'تقسيم السفر',hint:'البنية والمحطات',content:structure},
   {id:'themes',title:'الموضوعات',hint:'المحاور والدلالات',content:list(data.themes,'الموضوعات الرئيسية')+list(data.theology,'رؤى لاهوتية')},
   {id:'people',title:'الشخصيات والأماكن',hint:'أهم الأسماء والمواقع',content:list(data.keyPersons,'شخصيات أساسية')+list(data.keyPlaces,'أماكن أساسية')},
   {id:'references',title:'الشواهد',hint:'آيات مفتاحية',content:verses}
  ].filter(x=>x.content);
  let active='summary';
  const draw=()=>{
   host.innerHTML='<div class="canonical-study-heading"><span class="study-chip">دراسة رِحلة</span><strong>محتوى السفر</strong></div><nav class="study-book-subnav" aria-label="أقسام مقدمة السفر">'+screens.map(x=>'<button type="button" data-book-subscreen="'+x.id+'" class="'+(x.id===active?'active':'')+'"><strong>'+x.title+'</strong><small>'+x.hint+'</small></button>').join('')+'</nav><div class="canonical-study-content">'+screens.map(x=>'<section class="study-book-subscreen" data-book-screen="'+x.id+'" '+(x.id===active?'':'hidden')+'>'+x.content+'</section>').join('')+'</div>';
   host.querySelectorAll('[data-book-subscreen]').forEach(button=>button.addEventListener('click',()=>{active=button.dataset.bookSubscreen;draw()}));
   host.querySelectorAll('[data-canonical-ref]').forEach(button=>button.addEventListener('click',()=>openRef(button.dataset.canonicalRef)));
  };
  draw();
 }).catch(error=>{console.error('Rehla canonical study failed',error);if(host.isConnected)host.innerHTML='<div class="study-empty">تعذر تحميل محتوى الدراسة الآن.</div>';});
}

window.openRehlaStudyCenter=function(btn){
 try{inject()}catch(error){console.error('Rehla study initialization failed',error)}
 const target=document.getElementById('study');
 if(!target)return false;
 const navButton=btn||document.querySelector('.nav [data-view="study"]');
 if(typeof showView==='function')showView('study',navButton);
 try{if(typeof showStudyHome==='function')showStudyHome();else if(typeof panel==='function')panel('books')}catch(error){console.error('Rehla study home failed',error)}
 return true;
};
window.openStudyAtReaderPosition=function(book,chapter,verse){
 if(!window.openRehlaStudyCenter())return false;
 if(!safeStorageBatch([['rehla.study.location.v1',JSON.stringify({book,chapter:Number(chapter)||1,verse:Number(verse)||1,tab:'meaning',updatedAt:Date.now()})]]))announceStudyStorageError();
 bookDetail(book,Number(chapter)||1);
 return true;
};
const searchKey=s=>String(s??'').normalize('NFKD').replace(/[\u064B-\u065F\u0670]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').toLowerCase();
const esc=s=>String(s??'').replace(/[&<>\"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[m]));
const studyStorageError='تعذر الحفظ على هذا الجهاز. قد تكون مساحة التخزين ممتلئة أو غير متاحة. احتفظ بالنص وحاول بعد توفير مساحة.';
const safeStorageText=(key,fallback='')=>{try{return localStorage.getItem(key)??fallback}catch{return fallback}};
const safeStorageBatch=entries=>{const previous=[];try{for(const [key] of entries)previous.push([key,localStorage.getItem(key)]);for(const [key,value] of entries)localStorage.setItem(key,value);return true}catch(error){for(const [key,value] of previous){try{if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,value)}catch(rollbackError){}}return false}};
const announceStudyStorageError=()=>{const panel=document.getElementById('studyPanel');if(!panel)return;let status=panel.querySelector('#studyStorageStatus');if(!status){status=document.createElement('p');status.id='studyStorageStatus';status.className='study-empty';status.setAttribute('role','status');panel.prepend(status)}status.textContent=studyStorageError};
const get=(k,d)=>{try{return JSON.parse(safeStorageText(k,'null'))??d}catch{return d}};
const put=(k,v)=>safeStorageBatch([[k,JSON.stringify(v)]]);
const sections=typeof readerSections!=='undefined'?readerSections:{OT:[],NT:[]};
const books=[];[...(sections.OT||[]),...(sections.NT||[])].forEach(g=>(g.books||[]).forEach(x=>{if(!books.some(b=>b.id===x[0]))books.push({id:x[0],name:x[1],group:g.name,testament:(sections.OT||[]).includes(g)?'العهد القديم':'العهد الجديد'})}));
const studyExtraBooks=[['TOB','طوبيا'],['JDT','يهوديت'],['WIS','الحكمة'],['SIR','يشوع بن سيراخ'],['BAR','باروخ'],['1MA','المكابيين الأول'],['2MA','المكابيين الثاني'],['LJE','رسالة إرميا'],['MAN','صلاة منسى'],['PSA151','مزمور 151'],['SUS','سوسنة'],['BEL','بل والتنين'],['1ES','عزرا الأول'],['3MA','المكابيين الثالث'],['4MA','المكابيين الرابع'],['2ES','عزرا الثاني']];
studyExtraBooks.forEach(([id,name])=>{if(readerBookNames[id]&&!books.some(b=>b.id===id))books.push({id,name:readerBookNames[id]||name,group:'إضافات الأسفار القانونية',testament:'العهد القديم'})});
const chapters={GEN:50,EXO:40,LEV:27,NUM:36,DEU:34,JOS:24,JDG:21,RUT:4,'1SA':31,'2SA':24,'1KI':22,'2KI':25,'1CH':29,'2CH':36,EZR:10,NEH:13,EST:10,JOB:42,PSA:150,PRO:31,ECC:12,SNG:8,ISA:66,JER:52,LAM:5,EZK:48,DAN:12,HOS:14,JOL:3,AMO:9,OBA:1,JON:4,MIC:7,NAM:3,HAB:3,ZEP:3,HAG:2,ZEC:14,MAL:4,MAT:28,MRK:16,LUK:24,JHN:21,ACT:28,ROM:16,'1CO':16,'2CO':13,GAL:6,EPH:6,PHP:4,COL:4,'1TH':5,'2TH':3,'1TI':6,'2TI':4,TIT:3,PHM:1,HEB:13,JAS:5,'1PE':5,'2PE':3,'1JN':5,'2JN':1,'3JN':1,JUD:1,REV:22,TOB:14,JDT:16,WIS:19,SIR:51,BAR:6,'1MA':16,'2MA':15,LJE:1,MAN:1,PSA151:1,SUS:1,BEL:1,'1ES':9,'3MA':7,'4MA':18,'2ES':16};
const groups={'أسفار الشريعة':['التقليد ينسبها إلى موسى','العصر التأسيسي لإسرائيل','تأسيس قصة العهد والشريعة والعبادة','الخليقة والعهد والهوية والعبادة'],'الأسفار التاريخية':['عدة كتّاب ومحررين','من دخول الأرض إلى ما بعد السبي','تتبع تاريخ شعب الله واستجابته للعهد','الأمانة والقيادة والسقوط والرجوع'],'الأسفار الشعرية والحكمية':['حكماء ومرنمون','فترات متعددة','التأمل في الله والحياة والحكمة والصلاة','الحكمة والصلاة والألم والرجاء'],'الأنبياء الكبار':['أنبياء العهد القديم','قبل السبي وأثناءه وبعده','دعوة الشعب للرجوع وإعلان الرجاء','الدينونة والتوبة والرجاء'],'الأنبياء الصغار':['أنبياء العهد القديم','عصر المملكتين وما بعد السبي','إعلان كلمة الله في ظروف تاريخية محددة','العدل والتوبة والرحمة'],'الأسفار المكابية':['كتّاب من العصر الهلنستي','العصر المكابي','حفظ ذاكرة الإيمان والمقاومة','الأمانة والعبادة والرجاء'],'الأناجيل':['رسل وشهود وتقليد رسولي','القرن الأول الميلادي','الشهادة لشخص يسوع وتعليمه وعمله','المسيح والملكوت والخلاص'],'السفر التاريخي':['لوقا بحسب التقليد','القرن الأول الميلادي','تتبع انتشار الإنجيل وعمل الروح القدس','الشهادة والروح والكنيسة'],'رسائل بولس':['بولس الرسول','القرن الأول الميلادي','تعليم الكنائس وتشجيعها','المسيح والنعمة والإيمان'],'الرسائل الجامعة':['الجيل الرسولي','القرن الأول الميلادي','تشجيع المؤمنين على الثبات','الإيمان والعمل والمحبة'],'السفر النبوي':['يوحنا بحسب التقليد','القرن الأول الميلادي','تشجيع الكنيسة وسط الضيق','الرجاء والعبادة والثبات']};
const special={TOB:['تقليد يهودي حكمي من القرن الثاني قبل الميلاد على الأرجح','الأمانة والصلاة والأسرة والرحمة'],JDT:['تقليد يهودي من العصر الهلنستي','الشجاعة والأمانة في مواجهة الخطر'],WIS:['تقليد الحكمة اليهودية في الإسكندرية','الحكمة والعدل والرجاء والحياة'],SIR:['يشوع بن سيراخ','الحكمة والتربية الدينية والحياة العملية'],BAR:['تقليد حكمي ونبوي مرتبط بباروخ','التوبة والحكمة والرجاء'],'1MA':['تقليد مكابي','المقاومة والأمانة والعبادة'],'2MA':['تقليد مكابي','الاستشهاد والقيامة والصلاة من أجل الموتى'],LJE:['تقليد مرتبط بباروخ','رفض عبادة الأصنام والتمسك بالله'],MAN:['تقليد صلاة منسى','التوبة والرحمة'],PSA151:['تقليد مزمور إضافي','الحمد والثقة بالله'],SUS:['تقليد إضافات دانيال','البراءة والعدل'],BEL:['تقليد إضافات دانيال','مواجهة عبادة الأصنام'],
'1ES':['تقليد يهودي تاريخي','العصر الهلنستي','إعادة سرد تاريخ إسرائيل من منظور ديني مع إبراز العبادة والهوية','الهيكل والعبادة والذاكرة التاريخية'],'3MA':['كاتب يهودي من العصر الهلنستي','القرن الأول قبل الميلاد على الأرجح','عرض اضطهاد اليهود في مصر وثباتهم على الإيمان','الأمانة والنجاة والصلاة'],'4MA':['كاتب يهودي هلنستي متأثر بالفلسفة اليونانية','نحو القرن الأول الميلادي','تأمل في سيادة العقل والتقوى على الأهواء','التقوى وضبط النفس والاستشهاد'],'2ES':['تقليد رؤيوي يهودي مرتبط بعزرا','أواخر القرن الأول الميلادي','التأمل في خراب أورشليم والشر والرجاء الأخروي','الألم والعدل والقيامة وتجديد الخليقة'],GEN:['موسى بحسب التقليد','الخليقة والسقوط والآباء ويوسف'],EXO:['موسى بحسب التقليد','الخروج والعهد والحضور الإلهي'],LEV:['موسى بحسب التقليد','القداسة والعبادة والاقتراب من الله'],NUM:['موسى بحسب التقليد','مسيرة الشعب في البرية'],DEU:['موسى بحسب التقليد','تجديد العهد قبل دخول الأرض'],MAT:['متى بحسب التقليد','يسوع والملكوت وتعليمه وآلامه وقيامته'],MRK:['مرقس بحسب التقليد','يسوع الخادم والابن'],LUK:['لوقا بحسب التقليد','الخلاص والرحمة والطريق إلى أورشليم'],JHN:['يوحنا بحسب التقليد','الإيمان بالمسيح والحياة'],ACT:['لوقا بحسب التقليد','امتداد الشهادة بالروح القدس'],ROM:['بولس الرسول','الإنجيل والنعمة والحياة الجديدة'],REV:['يوحنا بحسب التقليد','الثبات والرجاء وسط الضيق']};
const travelNotes={GEN:['الخليقة والآباء ويوسف','من الخلق إلى حياة يوسف','سفر البدايات: الخلق، السقوط، الدعوة، العهد، والآباء.'],EXO:['الخروج والعهد والحضور الإلهي','الخروج والعبور والعهد','انتقال الشعب من العبودية إلى حياة العهد والعبادة.'],PSA:['صلاة وترنيم أمام الله','مجموعة صلوات وترانيم','صلوات للحمد والشكوى والتوبة والثقة والرجاء.'],PRO:['الحكمة للحياة اليومية','أمثال وتعاليم حكيمة','تدريب القلب على الحكمة والتمييز ومخافة الرب.'],ISA:['الدينونة والرجاء والخلاص','دعوة ورجاء مسياني','رسالة تجمع بين قداسة الله ودعوة الشعب والرجاء بالخلاص.'],MAT:['يسوع والملكوت','تعليم وأعمال وآلام وقيامة','عرض حياة يسوع وتعليمه وإعلان ملكوت الله.'],MRK:['يسوع الخادم','خدمة وآلام وقيامة','سرد مركز لحياة يسوع وخدمته وآلامه وقيامته.'],LUK:['الخلاص والرحمة','الميلاد والخدمة والطريق إلى أورشليم والقيامة','إبراز رحمة الله وخلاصه ووصول الخبر السار إلى الجميع.'],JHN:['الإيمان بالمسيح والحياة','علامات وخطابات وآلام وقيامة','دعوة القارئ للإيمان بالمسيح ونوال الحياة فيه.'],ACT:['الشهادة بالروح القدس','القدس ثم السامرة ثم أقاصي الأرض','تتبع انتشار الشهادة ونشأة الكنيسة وخدمتها.'],ROM:['الإنجيل والنعمة والحياة الجديدة','الخطيئة والنعمة والإيمان والحياة','عرض رسالة الإنجيل وتأثيرها في حياة المؤمن والجماعة.'],REV:['الثبات والرجاء','رؤى ورسائل وعبادة ونهاية','تشجيع الكنيسة على الثبات والرجاء في وسط الضيق.']};
Object.assign(travelNotes,{
LEV:['الذبائح والكهنوت والقداسة','1–7: شرائع الذبائح؛ 8–10: تكريس الكهنة؛ 11–15: الطهارة؛ 16: يوم الكفارة؛ 17–22: قداسة الشعب والكهنة؛ 23–25: الأعياد والسبت واليوبيل؛ 26–27: البركات والنذور','لاحظ كيف يربط السفر العبادة اليومية بقداسة الحياة والعلاقة بالعهد.'],
NUM:['ترحال الشعب من سيناء إلى سهول موآب','1–10: الإحصاء وتنظيم المحلة؛ 11–14: التذمر والتجسس؛ 15–19: شرائع البرية؛ 20–25: الطريق إلى موآب؛ 26–36: الإحصاء الثاني وتقسيم الميراث','تتبع تكرار التذمر والقيادة والرحمة خلال مسيرة البرية.'],
DEU:['تجديد العهد قبل دخول الأرض','1–4: مراجعة الرحلة؛ 5–11: العهد ومحبة الله؛ 12–26: شرائع الحياة؛ 27–30: البركات واللعنات والاختيار؛ 31–34: كلمات موسى الأخيرة','اقرأ الخطابات بوصفها دعوة إلى أمانة العهد، لا مجرد تكرار تاريخي.'],
JOS:['الدخول إلى الأرض وتقسيمها وتجديد العهد','1–5: الاستعداد والعبور؛ 6–12: الحملات؛ 13–21: تقسيم الميراث؛ 22–24: تسوية الخلاف وتجديد العهد','انتبه إلى العلاقة بين الوعد والطاعة والأمانة في حياة الجماعة.'],
JDG:['دورات السقوط والصرخة والخلاص','1–3: بداية الانحراف؛ 3–16: القضاة وأعمال الخلاص؛ 17–21: اضطراب العبادة والحياة الاجتماعية','تكرار عبارة غياب الملك يهيئ القارئ لفهم أزمة القيادة في نهاية السفر.'],
RUT:['الفقد والوفاء والفداء','1: العودة من موآب؛ 2: لقاء راعوث ببوعز؛ 3: طلب الفداء؛ 4: إتمام الفداء والنسب','لاحظ كيف تظهر الأمانة والرحمة في قرارات يومية صغيرة.'],
'1SA':['صموئيل وشاول وبداية صعود داود','1–7: صموئيل وصندوق العهد؛ 8–15: طلب الملك وشاول؛ 16–20: اختيار داود؛ 21–31: مطاردة داود وموت شاول','قارن بين المظهر الخارجي وأمانة القلب في اختيار القائد.'],
'2SA':['ملك داود وعهده وسقوطه','1–5: تثبيت الملك؛ 6–10: أورشليم والعهد والانتصارات؛ 11–12: خطية داود ومواجهته؛ 13–20: اضطرابات البيت والملك؛ 21–24: ملاحق ختامية','لا يفصل السفر بين وعود العهد ومسؤولية الملك عن أفعاله.'],
'1KI':['سليمان وانقسام المملكة','1–11: حكم سليمان وبناء الهيكل وسقوطه؛ 12–16: الانقسام والملوك الأوائل؛ 17–22: إيليا ومواجهة أخآب','تابع أثر العبادة والقيادة في مصير المملكة الموحدة والمنقسمة.'],
'2KI':['الأنبياء وسقوط المملكتين والسبي','1–8: خدمة إيليا وإليشع؛ 9–17: ملوك إسرائيل وسقوط السامرة؛ 18–23: يهوذا والإصلاح؛ 24–25: سقوط أورشليم والسبي','اقرأ أخبار الملوك في ضوء التحذيرات النبوية المتكررة.'],
'1CH':['الأنساب وملك داود وتنظيم العبادة','1–9: الأنساب؛ 10–12: انتقال الملك إلى داود؛ 13–16: تابوت العهد والعبادة؛ 17–21: عهد داود وأحداث ملكه؛ 22–29: الاستعداد للهيكل وتسليم الملك','لاحظ تركيز السفر على هوية الجماعة والعبادة والهيكل.'],
'2CH':['سليمان والهيكل وملوك يهوذا','1–9: سليمان وبناء الهيكل؛ 10–28: ملوك يهوذا والانقسام؛ 29–35: الإصلاحات والعبادة؛ 36: السقوط وقرار العودة','تتكرر دعوة الرجوع إلى الله في مشاهد الإصلاح والعبادة.'],
EZR:['العودة وإعادة بناء الهيكل وتجديد الشريعة','1–6: العودة وبناء الهيكل؛ 7–8: مهمة عزرا والرحلة؛ 9–10: أزمة الزيجات والتوبة','ميّز بين مراحل العودة المختلفة وبين دور الهيكل والشريعة في الجماعة.'],
NEH:['إعادة بناء أسوار أورشليم وتجديد العهد','1–7: الصلاة وإعادة بناء الأسوار؛ 8–10: قراءة الشريعة وتجديد العهد؛ 11–13: تنظيم المدينة والإصلاح','يجمع السفر بين العمل العملي والصلاة وإصلاح حياة الجماعة.'],
EST:['تهديد شعب اليهود والنجاة في البلاط الفارسي','1–2: وصول أستير إلى الملك؛ 3–5: مؤامرة هامان وتدخل أستير؛ 6–8: انقلاب الموقف؛ 9–10: النجاة وتأسيس عيد الفوريم','تأمل في العناية الإلهية حتى حين لا يذكر النص اسم الله صراحة.'],
JOB:['الألم والحوارات والجواب الإلهي','1–2: التجربة؛ 3–31: حوارات أيوب وأصدقائه؛ 32–37: كلمات أليهو؛ 38–41: خطاب الله؛ 42: جواب أيوب والخاتمة','لا تختزل السفر في إجابة سريعة عن الألم، بل تابع حدود حكمة الإنسان أمام الله.'],
ECC:['تجارب الحياة وتأملات الحكمة وخاتمة السفر','1–2: اختبار الحكمة واللذة والعمل؛ 3–6: الزمن وحدود الإنسان؛ 7–11: أمثال وتأملات عملية؛ 12: تذكر الخالق والخاتمة','اقرأ تكرار عبارة البطلان في سياق البحث عن معنى الحياة ومخافة الله.'],
SNG:['قصائد المحبة والبحث واللقاء','1–2: بداية المحبة؛ 3–5: البحث واللقاء؛ 6–8: نمو المحبة وثباتها','راعِ طبيعة السفر الشعرية وصوره، ولا تحصر كل مقطع في معنى واحد دون قرينة.'],
JER:['دعوة إرميا وسقوط أورشليم وإعلان الرجاء','1–6: دعوة النبي والإنذارات؛ 7–20: عظات ومقاومة؛ 21–29: مواقف من الأزمة والمنفى؛ 30–33: كتاب التعزية والعهد الجديد؛ 34–45: سقوط المدينة وما بعده؛ 46–52: أقوال على الأمم وخاتمة تاريخية','لاحظ التوتر بين إعلان الدينونة ووعد التجديد والرجوع.'],
LAM:['مراثي أورشليم والصلاة وسط الخراب','1: المدينة في الحزن؛ 2: الدينونة والخراب؛ 3: الرجاء وسط الألم؛ 4: صور السقوط؛ 5: صلاة الجماعة','تتبع انتقال الصوت من الرثاء الفردي إلى الصلاة الجماعية.'],
EZK:['رؤى المجد والدينونة وتجديد الشعب','1–3: دعوة حزقيال؛ 4–24: علامات الدينونة على أورشليم؛ 25–32: أقوال على الأمم؛ 33–39: السقوط والرجاء والتجديد؛ 40–48: الهيكل والأرض الجديدة','انتبه إلى صور المجد والحضور والقلب الجديد في بنية السفر.'],
DAN:['الأمانة في المنفى ورؤى الممالك والرجاء','1–6: قصص الأمانة في البلاط؛ 7–12: رؤى الممالك والاضطهاد والرجاء','اجمع بين قصص الثبات والرؤى التي تشجع الجماعة على الأمانة.'],
HOS:['رمز الزواج ورسالة التوبة والرحمة','1–3: حياة هوشع كعلامة؛ 4–10: اتهام إسرائيل وكشف خيانتها؛ 11–14: محبة الله ودعوة الرجوع','لاحظ كيف يجمع السفر بين جدية العهد ورحمة الله.'],
JOL:['كارثة الجراد ويوم الرب ووعد الروح','1: وصف الكارثة؛ 2: الدعوة إلى التوبة ويوم الرب؛ 3: سكب الروح والدينونة والرجاء','انتبه إلى الانتقال من صورة الأزمة إلى دعوة التوبة ووعد الروح.'],
AMO:['إدانة الظلم ودعوة إسرائيل إلى العدل','1–2: أقوال على الأمم ويهوذا وإسرائيل؛ 3–6: خطايا إسرائيل والعبادة الزائفة؛ 7–9: الرؤى والخاتمة الرجائية','يقيس السفر العبادة بصدق العدل والرحمة في الحياة العامة.'],
OBA:['سقوط أدوم ورجاء ملكوت الرب','1–14: كبرياء أدوم وعنفها؛ 15–21: يوم الرب واسترداد شعب الله','السفر إصحاح واحد، والأرقام هنا تشير إلى أعداد الآيات. اربط رسالته بسياق العداوة والظلم بين الشعوب.'],
JON:['دعوة يونان وهروبه وتوبة نينوى','1: الهروب والعاصفة؛ 2: صلاة يونان؛ 3: توبة نينوى؛ 4: غضب يونان وتعليم الرحمة','الخاتمة تكشف أن سؤال السفر يتجاوز نجاة النبي إلى اتساع رحمة الله.'],
MIC:['الدينونة والعدل والرجاء في بيت لحم','1–3: اتهام القادة والأنبياء؛ 4–5: رجاء صهيون والحاكم الآتي؛ 6–7: دعوة العهد والرجاء','تأمل في اقتران العبادة بفعل العدل ومحبة الرحمة.'],
NAM:['دينونة نينوى وتعزية يهوذا','1: إعلان سلطان الله؛ 2: سقوط نينوى؛ 3: أسباب الدينونة','اقرأ صور الحرب في سياق إعلان سقوط قوة ظالمة، لا كدعوة للعنف.'],
HAB:['حوار النبي مع الله والانتظار بالإيمان','1: سؤال الظلم؛ 2: جواب الله والويلات؛ 3: صلاة النبي وإعلان الثقة','تابع تطور السؤال من الاحتجاج إلى الثقة وسط غياب الحل الفوري.'],
ZEP:['يوم الرب والدينونة وبقية متواضعة','1: يوم الرب؛ 2: دعوة الأمم ويهوذا؛ 3: تطهير أورشليم وفرح الله بشعبه','يصل السفر بين التحذير من الدينونة ووعد التجديد والفرح.'],
HAG:['دعوة إعادة بناء الهيكل','1: مواجهة إهمال البناء؛ 2: التشجيع ومجد الهيكل والرجاء','لاحظ ارتباط ترتيب الأولويات بحياة الجماعة وعبادتها.'],
ZEC:['رؤى الرجاء وتجديد أورشليم والملك الآتي','1–6: الرؤى الليلية؛ 7–8: الصوم والعدل والرجاء؛ 9–14: الملك والتطهير ويوم الرب','ميّز بين الرؤى الرمزية وأقوال الرجاء، مع الانتباه إلى صور الملك والرعاية.'],
MAL:['أمانة العهد والعبادة وانتظار يوم الرب','1: محبة الله والعبادة؛ 2: أمانة الكهنة والعهد والأسرة؛ 3–4: يوم الرب والرسول المنتظر','تظهر أسئلة السفر في صورة حوار بين الله وشعبه حول الأمانة.'],
'1CO':['مشكلات الكنيسة ووحدة الجسد والقيامة','1–4: الانقسامات والحكمة؛ 5–7: القداسة والزواج؛ 8–10: الحرية وعبادة الأوثان؛ 11–14: العبادة والمواهب والمحبة؛ 15: القيامة؛ 16: التوجيهات الختامية','اقرأ معالجة بولس لكل مشكلة في ضوء بناء جماعة واحدة في المسيح.'],
'2CO':['الخدمة الرسولية والمصالحة والعطاء','1–7: الضيق والخدمة والمصالحة؛ 8–9: العطاء؛ 10–13: الدفاع عن الرسالة الرسولية','لاحظ كيف يربط بولس قوة الخدمة بالضعف والأمانة لا بالمظاهر.'],
GAL:['إنجيل النعمة والحرية والحياة بالروح','1–2: الدفاع عن الإنجيل والرسالة؛ 3–4: الوعد والناموس والبنوة؛ 5–6: الحرية وثمر الروح والحياة العملية','تابع الفرق بين الاتكال على أعمال الناموس والسلوك بالإيمان العامل بالمحبة.'],
EPH:['وحدة الكنيسة والحياة الجديدة في المسيح','1–3: عمل الله ووحدة الجماعة؛ 4–6: الدعوة إلى السلوك الجديد والعلاقات والثبات','يربط السفر بين ما صنعه الله وبين طريقة حياة المؤمنين معًا.'],
PHP:['الشركة والاتضاع والفرح والثبات','1: الإنجيل وسط القيود؛ 2: مثال المسيح ووحدة الجماعة؛ 3: معرفة المسيح؛ 4: الفرح والقناعة','اقرأ نشيد الاتضاع في الإصحاح الثاني في سياق دعوة الكنيسة إلى الوحدة.'],
COL:['سمو المسيح وكفاية عمله والحياة الجديدة','1: شخص المسيح وعمله؛ 2: التحذير من التعاليم المضللة؛ 3–4: الحياة الجديدة والعلاقات والخدمة','اجعل مركز القراءة هو كفاية المسيح وأثر ذلك في السلوك اليومي.'],
'1TH':['الإيمان والمحبة والرجاء وانتظار مجيء الرب','1–3: بداية الكنيسة وثباتها؛ 4: القداسة والرجاء بشأن الراقدين؛ 5: الاستعداد ويوم الرب','اقرأ تعليم المجيء في سياق التعزية والثبات، لا في سياق حساب المواعيد.'],
'2TH':['الثبات وتصحيح الالتباس حول يوم الرب','1: التعزية وسط الضيق؛ 2: يوم الرب؛ 3: العمل والنظام والثبات','يربط بولس الرجاء الأخروي بالثبات والعمل المسؤول.'],
'1TI':['تنظيم التعليم والخدمة وحياة الكنيسة','1: التعليم السليم؛ 2–3: العبادة وصفات الخدام؛ 4–6: الرعاية والتقوى والعلاقات والمال','لاحظ اهتمام الرسالة بصحة التعليم ونمو حياة الجماعة معًا.'],
'2TI':['الأمانة في الخدمة والثبات في التعليم','1: تذكر الدعوة وعدم الخجل؛ 2: احتمال المشقات؛ 3: صعوبة الأيام الأخيرة والكتاب؛ 4: الوصية الأخيرة','اقرأ الرسالة كتشجيع على الأمانة ونقل التعليم إلى الجيل التالي.'],
TIT:['التعليم السليم وتنظيم الكنيسة والسلوك','1: اختيار القادة؛ 2: التعليم والسلوك؛ 3: النعمة والحياة الصالحة','تربط الرسالة بين سلامة التعليم وظهور أثره في الأعمال.'],
PHM:['رسالة شخصية عن أنسيمس والأخوة في المسيح','1–7: الشكر والشركة؛ 8–16: طلب قبول أنسيمس؛ 17–25: الشراكة والتحية','السفر إصحاح واحد، والأرقام هنا تشير إلى أعداد الآيات. لاحظ كيف يوجه الإنجيل العلاقات الشخصية نحو الأخوة والمصالحة.'],
HEB:['سمو الابن والكهنوت والعهد والثبات','1–4: الابن أعظم من الملائكة وموسى والدعوة إلى الراحة؛ 5–10: الكهنوت والعهد والذبيحة؛ 11–12: الإيمان والثبات؛ 13: الحياة العملية','تتبع الحجج التي تربط شخص المسيح وعمله بدعوة المؤمنين إلى الثبات.'],
JAS:['الإيمان العامل بالحكمة والأعمال واللسان','1: التجارب وسماع الكلمة؛ 2: الإيمان والأعمال؛ 3: اللسان والحكمة؛ 4–5: العلاقات والصبر والصلاة','اقرأ الرسالة بوصفها دعوة إلى ظهور الإيمان في السلوك.'],
'1PE':['الرجاء وسط الألم والقداسة وحياة الجماعة','1–2: الرجاء والهوية؛ 2–3: الشهادة والعلاقات؛ 4: احتمال الألم؛ 5: الرعاية والتواضع والثبات','يربط بطرس الرجاء في المسيح بطريقة احتمال الألم ومعاملة الآخرين.'],
'2PE':['النمو في المعرفة والتحذير من المعلمين الكذبة','1: النمو والثبات؛ 2: التحذير من المعلمين الكذبة؛ 3: يوم الرب والرجاء','انتبه إلى أن الرجاء في مجيء الرب يقود إلى حياة مقدسة.'],
'1JN':['الشركة والنور والمحبة والثقة في الحياة','1–2: النور والاعتراف والثبات؛ 3–4: البنوة والمحبة وتمييز الأرواح؛ 5: الإيمان والحياة','تتكرر اختبارات الإيمان في الاعتراف بالمسيح والمحبة العملية.'],
'2JN':['الحق والمحبة والتحذير من التعليم المضلل','1–6: السلوك في الحق والمحبة؛ 7–13: التحذير من المضللين والتحية','السفر إصحاح واحد، والأرقام هنا تشير إلى أعداد الآيات. لا يفصل الكاتب بين المحبة والتمسك بتعليم المسيح.'],
'3JN':['الضيافة والخدمة وأمثلة القيادة','1–8: أمانة غايس والضيافة؛ 9–12: ديوتريفس وديمتريوس؛ 13–15: الختام','السفر إصحاح واحد، والأرقام هنا تشير إلى أعداد الآيات. تأمل في أثر القيادة والضيافة على انتشار الخدمة.'],
JUD:['الثبات في الإيمان والتحذير من المضللين','1–4: الدعوة إلى الثبات؛ 5–16: أمثلة التحذير؛ 17–23: التذكر والبناء والرحمة؛ 24–25: التسبيح الختامي','السفر إصحاح واحد، والأرقام هنا تشير إلى أعداد الآيات. يجمع السفر بين الحزم تجاه التعليم المضلل والرحمة تجاه المترددين.'],
TOB:['المنفى والأسرة والرحلة والشفاء','1–3: أسرة طوبيا والصلاة؛ 4–6: تعليم الأب والرحلة؛ 7–11: الزواج والشفاء والعودة؛ 12–14: كشف الملاك والتسبيح والخاتمة','لاحظ حضور الصلاة والصدقة والأمانة الأسرية في تفاصيل القصة.'],
JDT:['خطر الغزو وشجاعة يهوديت ونجاة الشعب','1–7: تهديد أليفانا وحصار بيت فلوى؛ 8–13: خطة يهوديت ومواجهة أليفانا؛ 14–16: نجاة الشعب والتسبيح','اقرأ السفر في ضوء أدبه البطولي ورسالته عن الثقة بالله.'],
WIS:['العدل والخلود ومديح الحكمة وعملها في التاريخ','1–6: البر والخلود؛ 7–9: طبيعة الحكمة وطلبها؛ 10–19: عمل الحكمة في تاريخ الآباء والخروج','انتبه إلى أسلوب السفر الشعري والحكمي وإلى ربط الحكمة بالعدل.'],
SIR:['الحكمة في الحياة والعبادة وتاريخ الآباء','1–23: مخافة الرب والحكمة والعلاقات؛ 24–43: الحكمة والطبيعة والعبادة؛ 44–50: مديح الآباء ورؤساء الشعب؛ 51: صلاة ختامية','تأمل في ارتباط الحكمة بالسلوك والأسرة والعبادة وتاريخ شعب الله.'],
BAR:['الاعتراف والحكمة والتعزية والرجاء','1–3: الاعتراف والصلاة وطلب الحكمة؛ 4–5: التعزية والعودة والرجاء','يربط السفر بين الاعتراف بالخطأ والعودة إلى الحكمة والرجاء.'],
'1MA':['الاضطهاد والثورة المكابية وتطهير الهيكل','1–2: الاضطهاد وبداية المقاومة؛ 3–6: يهوذا المكابي والحروب وتطهير الهيكل؛ 7–9: الصراعات وموت يهوذا؛ 10–13: يوناثان؛ 14–16: سمعان والخاتمة','ضع الأحداث في سياق الحكم السلوقي والصراع على حرية العبادة.'],
'2MA':['الاضطهاد وتطهير الهيكل وشهادة الشهداء','1–2: رسائل تمهيدية؛ 3–5: أزمة الهيكل والاضطهاد؛ 6–7: الشهادة والقيامة؛ 8–10: انتصارات يهوذا وتطهير الهيكل؛ 11–15: الحروب والرجاء','لاحظ تركيز السفر على أمانة العبادة والقيامة والصلاة.'],
LJE:['رسالة تحذير من عبادة الأصنام','1: كشف عجز الأصنام والدعوة إلى عدم الخوف منها','اقرأ النص في سياق نقد عبادة الأصنام في البيئة البابلية.'],
MAN:['صلاة توبة منسوبة إلى منسى','1: الاعتراف بالخطية وطلب الرحمة','النص صلاة واحدة، لذلك ركز على حركة الاعتراف والاتضاع وطلب الغفران.'],
PSA151:['مزمور تسبيح مرتبط بداود','1: اختيار داود وانتصاره وتسبيحه','هذا مزمور إضافي قصير، ويُقرأ إلى جانب المزامير لا باعتباره إصحاحًا من المزمور 150.'],
SUS:['قصة سوسنة والاتهام الباطل','1: اتهام سوسنة وكشف شهادة الشيخين وبراءتها','ركز على دور دانيال في كشف الشهادة الكاذبة وإظهار العدل.'],
BEL:['بل والتنين ومواجهة عبادة الأصنام','1: كشف خدعة بل وإبطال عبادة التنين','قصة قصيرة تبرز التمييز بين الله الحي والأصنام.'],
'1ES':['الإصلاح والهيكل والعودة وتجديد الشريعة','1: يوشيا ونهاية المملكة؛ 2: العودة؛ 3–4: مناظرة الحراس؛ 5–6: العودة وبناء الهيكل؛ 7–8: عزرا وقراءة الشريعة؛ 9: ختام الجماعة','قارن ترتيب الأحداث وموازياتها في عزرا ونحميا مع مراعاة اختلاف تقاليد النص.'],
'3MA':['تهديد يهود مصر والنجاة بالصلاة','1–2: الأزمة ومحاولة الاضطهاد؛ 3–5: تدخل الله وثبات الشعب؛ 6–7: النجاة والاحتفال','ضع الرواية في سياق أدب الاضطهاد اليهودي في العصر الهلنستي.'],
'4MA':['سيادة التقوى على الأهواء وشهادة الشهداء','1–3: العقل والتقوى؛ 4–12: محنة الشهداء وثباتهم؛ 13–18: انتصار التقوى والخاتمة','لاحظ الطابع الفلسفي والوعظي للسفر، ولا تخلطه بسرد المكابيين التاريخي.'],
'2ES':['أسئلة الخراب والعدل والرؤى والرجاء','1–2: نداءات وتعزية؛ 3–5: أسئلة عزرا والرؤى؛ 6–10: رؤى الخراب والمدينة؛ 11–14: رؤى الممالك والوحي؛ 15–16: أقوال ختامية','هذا تقسيم إرشادي لسفر رؤيوي مركب، وتختلف طريقة تقسيمه بحسب التقليد النصي.']
});
const bookIntroExtra={
PSA:['داود وآخرون بحسب عناوين المزامير والتقليد','فترات متعددة من تاريخ إسرائيل حتى ما بعد السبي','تقديم صلوات وتسبيحات وشكاوى وتأملات تعبّر عن علاقة الإنسان بالله','الصلاة والعبادة والتوبة والرجاء والثقة بالله'],
PRO:['تقليد حكمي مرتبط بسليمان وحكماء إسرائيل','تجميعات من عصور متعددة في تاريخ إسرائيل','تدريب القارئ على الحكمة والتمييز في الحياة اليومية ومخافة الرب','الحكمة والتأديب والكلام والعمل والعلاقات ومخافة الرب'],
ISA:['إشعياء النبي بحسب التقليد الكتابي','بدأت رسالته في القرن الثامن قبل الميلاد مع امتداد النص إلى آفاق تاريخية لاحقة','دعوة يهوذا إلى التوبة وإعلان دينونة الله ورجائه وخلاصه','قداسة الله والعدل والتوبة والرجاء والخلاص'],
JOS:['يشوع بن نون بحسب التقليد','بعد موسى وقبل عصر القضاة','دخول أرض الموعد وتثبيت العهد','الدخول إلى الأرض والطاعة وتقسيم الميراث'],
JDG:['تقليد تاريخي لإسرائيل','عصر القضاة','عرض دورات السقوط والصرخة والخلاص','القيادة والرجوع إلى الله'],
RUT:['تقليد حكمي وتاريخي','زمن القضاة','إظهار الأمانة والنعمة في قصة راعوث وبوعز','الأمانة والفداء والنسب'],
'1SA':['تقليد تاريخي عن صموئيل وشاول وداود','الانتقال من عصر القضاة إلى الملكية','عرض نشأة الملكية وصراع شاول وداود','صموئيل وشاول وداود والاختيار'],
'2SA':['تقليد تاريخي عن داود','عصر ملك داود','عرض ملك داود وسقوطه وتجديده','الملك والعهد والسقوط والتوبة'],
'1KI':['تقليد تاريخي عن الملوك والأنبياء','من سليمان إلى انقسام المملكة','تتبع المملكة والهيكل والانقسام وبداية السقوط','سليمان والهيكل والانقسام والأنبياء'],
'2KI':['تقليد تاريخي عن الملوك والأنبياء','حتى السبي البابلي','تتبع سقوط المملكتين والسبي ودعوة الأنبياء','السقوط والسبي وكلمة الله'],
'1CH':['تقليد كهنوتي وتاريخي','بعد السبي في الصياغة النهائية','إعادة قراءة تاريخ داود والعبادة والهيكل','الأنساب وداود والعبادة'],
'2CH':['تقليد كهنوتي وتاريخي','بعد السبي في الصياغة النهائية','تتبع تاريخ يهوذا والهيكل والإصلاح والسبي والعودة','الهيكل والإصلاح والتوبة والعودة'],
EZR:['تقليد تاريخي بعد السبي','العصر الفارسي','تتبع العودة وإعادة بناء الهيكل وتجديد الشريعة','العودة والهيكل والشريعة'],
NEH:['تقليد تاريخي بعد السبي','العصر الفارسي','تتبع إعادة بناء أسوار أورشليم وتجديد الجماعة','البناء والإصلاح والعهد'],
EST:['تقليد يهودي تاريخي وحكمي','العصر الفارسي','رواية نجاة اليهود في خطر سياسي','الشجاعة والنجاة والعناية الإلهية'],
JOB:['تقليد حكمي','فترة غير محددة في السرد','طرح سؤال الألم والبر والرجاء أمام الله','الألم والعدل والحوار مع الله'],
ECC:['تقليد حكمي مرتبط بالجامعة','فترة الحكمة الإسرائيلية المتأخرة','التأمل في معنى الحياة والعمل والزمن','الحياة والزمن والحكمة ومخافة الله'],
SNG:['تقليد شعري حكمي','فترة الحكمة الإسرائيلية','تقديم شعر عن المحبة والعلاقة','المحبة والبحث والفرح'],
JER:['إرميا النبي وكتبة مرتبطون بخدمته','قبل السبي وأثناءه','دعوة يهوذا للتوبة وإعلان العهد والرجاء','الدينونة والعهد الجديد والرجاء'],
LAM:['تقليد شعري مرتبط بسقوط أورشليم','بعد سقوط أورشليم','الصلاة وسط الخراب والرجاء في رحمة الله','الحزن والاعتراف والرجاء'],
EZK:['حزقيال النبي','أثناء السبي البابلي','دعوة المسبيين لفهم الدينونة والرجاء والتجديد','المجد والدينونة والقلب الجديد'],
DAN:['تقليد رؤيوي وحكمي','السبي والعصر الهلنستي في تقاليد السفر','تشجيع الأمانة لله وسط ضغط الممالك','الأمانة والملكوت والرؤى'],
HOS:['هوشع النبي','القرن الثامن قبل الميلاد','دعوة إسرائيل إلى الرجوع وإعلان محبة الله','العهد والمحبة والتوبة'],
JOL:['يوئيل النبي','الفترة غير محسومة','قراءة أزمة الجراد والدينونة كدعوة للرجوع','التوبة والروح ويوم الرب'],
AMO:['عاموس النبي','القرن الثامن قبل الميلاد','إدانة الظلم والدعوة إلى العدل','العدل والرحمة والعبادة'],
OBA:['عوبديا النبي','بعد أزمة أورشليم في تقاليد السفر','إعلان الدينونة والرجاء لشعب الله','الدينونة والملكوت'],
JON:['يونان النبي في السرد التقليدي','الفترة غير محسومة','إظهار رحمة الله تجاه نينوى وكشف قلب النبي','الرحمة والتوبة والدعوة'],
MIC:['ميخا النبي','القرن الثامن قبل الميلاد','إدانة الظلم وإعلان الرجاء','العدل والرحمة والرجاء'],
NAM:['ناحوم النبي','القرن السابع قبل الميلاد','إعلان سقوط نينوى','الدينونة والعدل'],
HAB:['حبقوق النبي','أواخر القرن السابع قبل الميلاد','الحوار مع الله حول الشر والظلم','الإيمان والانتظار'],
ZEP:['صفنيا النبي','أواخر القرن السابع قبل الميلاد','دعوة يهوذا للتوبة وإعلان الرجاء','يوم الرب والتوبة والفرح'],
HAG:['حجي النبي','بعد العودة من السبي','تشجيع الشعب على إعادة بناء الهيكل','العودة والعبادة والرجاء'],
ZEC:['زكريا النبي','بعد العودة من السبي','تشجيع الجماعة وإعلان رؤى الرجاء','الهيكل والملك والرجاء'],
MAL:['ملاخي النبي في التقليد','الفترة الفارسية المتأخرة','دعوة الجماعة إلى أمانة العبادة والعهد','العبادة والعهد ويوم الرب'],
'1CO':['بولس الرسول','القرن الأول الميلادي','معالجة قضايا جماعة كورنثوس وربط الحياة بالإنجيل','الوحدة والقداسة والمواهب والقيامة'],
'2CO':['بولس الرسول','القرن الأول الميلادي','الدفاع عن الخدمة الرسولية وتشجيع الكنيسة','الخدمة والمصالحة والنعمة'],
GAL:['بولس الرسول','القرن الأول الميلادي','الدفاع عن إنجيل النعمة والحرية في المسيح','النعمة والحرية والروح'],
EPH:['بولس الرسول أو تقليد بولسي','القرن الأول الميلادي','عرض وحدة الكنيسة والحياة في المسيح','المسيح والكنيسة والحياة الجديدة'],
PHP:['بولس الرسول','القرن الأول الميلادي','تشجيع المؤمنين على الفرح والوحدة والثبات','الفرح والاتضاع والثبات'],
COL:['بولس الرسول أو تقليد بولسي','القرن الأول الميلادي','تركيز الإيمان على سمو المسيح وكفاية عمله','المسيح والحياة الجديدة'],
'1TH':['بولس الرسول','القرن الأول الميلادي','تشجيع الكنيسة وتعليمها بشأن الرجاء والمجيء','الإيمان والمحبة والرجاء'],
'2TH':['بولس الرسول','القرن الأول الميلادي','تصحيح الفهم حول يوم الرب وتشجيع الثبات','الثبات والرجاء والعمل'],
'1TI':['بولس الرسول','القرن الأول الميلادي','توجيه الخدمة وحياة الجماعة','التعليم والخدمة والقدوة'],
'2TI':['بولس الرسول','القرن الأول الميلادي','تشجيع تيموثاوس على الأمانة للخدمة','الأمانة والتعليم والاحتمال'],
TIT:['بولس الرسول','القرن الأول الميلادي','تنظيم الخدمة والتعليم والسلوك','التعليم والعمل الصالح'],
PHM:['بولس الرسول','القرن الأول الميلادي','تطبيق المصالحة المسيحية في علاقة شخصية','المصالحة والأخوة'],
HEB:['تقليد مسيحي مبكر','القرن الأول الميلادي','إظهار سمو المسيح وكمال عمله ودعوة المؤمنين للثبات','المسيح والكهنوت والإيمان'],
JAS:['يعقوب بحسب التقليد','القرن الأول الميلادي','ربط الإيمان بالحياة والعمل','الإيمان والعمل والحكمة'],
'1PE':['بطرس الرسول بحسب التقليد','القرن الأول الميلادي','تشجيع المؤمنين وسط الألم والاضطهاد','الرجاء والقداسة والاحتمال'],
'2PE':['تقليد رسولي مرتبط ببطرس','القرن الأول الميلادي','الدعوة إلى الثبات والنمو وانتظار يوم الرب','النمو والرجاء والثبات'],
'1JN':['تقليد يوحناوي','القرن الأول الميلادي','تثبيت الإيمان والتمييز والمحبة','المحبة والحق والحياة'],
'2JN':['تقليد يوحناوي','القرن الأول الميلادي','تشجيع الثبات في الحق والمحبة','الحق والمحبة'],
'3JN':['تقليد يوحناوي','القرن الأول الميلادي','تشجيع الأمانة في خدمة المؤمنين','الخدمة والضيافة'],
JUD:['يهوذا بحسب التقليد','القرن الأول الميلادي','دعوة المؤمنين إلى الثبات أمام التعليم المنحرف','الإيمان والتمييز والثبات'],
GEN:["موسى بحسب التقليد، مع نقاش بحثي حول مراحل تدوين السفر","يمتد السرد من الخليقة إلى زمن الآباء ويوسف","تقديم بدايات الخليقة والإنسان وشعب العهد","الخليقة والسقوط والعهد والآباء والعناية الإلهية"],
EXO:["موسى بحسب التقليد، مع نقاش بحثي حول مراحل تدوين السفر","زمن الخروج وتكوين جماعة إسرائيل في البرية","رواية تحرير الشعب وتأسيس العهد والعبادة","التحرير والعهد والحضور الإلهي والعبادة"],
LEV:["موسى بحسب التقليد، مع نقاش بحثي حول مراحل تدوين السفر","ضمن تقاليد الشريعة والعبادة في إسرائيل القديمة","توضيح العبادة والقداسة والحياة داخل العهد","القداسة والذبائح والكهنوت والطهارة"],
NUM:["موسى بحسب التقليد، مع نقاش بحثي حول مراحل تدوين السفر","مسيرة إسرائيل في البرية قبل دخول أرض الموعد","عرض اختبارات الشعب وتنظيمه ورحلته","البرية والقيادة والأمانة والتمرد"],
DEU:["موسى بحسب التقليد، مع نقاش بحثي حول مراحل تدوين السفر","خطاب الوداع قبل دخول أرض الموعد","تجديد العهد ودعوة الجيل الجديد إلى الأمانة","العهد والشريعة والمحبة والطاعة"],
TOB:["كاتب يهودي مجهول ضمن تقليد الحكمة","يرجح تأليفه في القرن الثاني قبل الميلاد","تعليم الأمانة والصلاة والرحمة من خلال قصة عائلية","الأمانة والصلاة والأسرة والصدقة وعناية الله"],
JDT:["كاتب يهودي مجهول","يرجح تأليفه في العصر الهلنستي، غالبًا القرن الثاني قبل الميلاد","تشجيع الجماعة على الثبات والثقة بالله في مواجهة الخطر","الشجاعة والإيمان والنجاة والاتكال على الله"],
WIS:["كاتب يهودي مجهول من بيئة يهودية هلنستية","يرجح تأليفه في الإسكندرية قرب نهاية القرن الأول قبل الميلاد أو بداية الأول الميلادي","الدفاع عن الحكمة والعدل ورجاء الحياة أمام ثقافة الوثنية","الحكمة والعدل والخلود والرجاء"],
SIR:["يشوع بن سيراخ، كما يذكر السفر","القرن الثاني قبل الميلاد، قبل سنة ١٨٠ ق.م. تقريبًا","نقل حكمة دينية وعملية للأجيال وحفظ الأمانة للتقليد","الحكمة ومخافة الرب والتربية والعبادة"],
BAR:["ينسب تقليديًا إلى باروخ، مع خلاف حول تاريخ التأليف","تاريخ الصياغة غير محسوم، ويرجح كثير من الدارسين مراحل هلنستية","دعوة الجماعة إلى التوبة والرجوع والتعزية في زمن الضيق","التوبة والحكمة والاعتراف والرجاء"],
'1MA':["كاتب يهودي مجهول قريب من الأحداث المكابية","أواخر القرن الثاني قبل الميلاد","حفظ تاريخ المقاومة المكابية والدفاع عن العبادة والهوية","الأمانة والعهد والحرية والعبادة"],
'2MA':["كاتب يهودي مجهول اختصر عمل ياسون القيرواني","القرن الثاني قبل الميلاد، في صورته المعروفة","تفسير أحداث الاضطهاد والمقاومة وإبراز الرجاء والعبادة","الاستشهاد والقيامة والصلاة والرجاء"],
MAT:["متى بحسب التقليد الكنسي","القرن الأول الميلادي، والتاريخ الدقيق محل نقاش","تقديم يسوع بوصفه المسيح والمعلم وإعلان ملكوت السماوات","المسيح والملكوت وتحقيق الكتب والتعليم والتلمذة"],
MRK:["مرقس بحسب التقليد الكنسي","القرن الأول الميلادي، ويرجح كثيرون فترة ما قبل سنة ٧٠م","إعلان هوية يسوع من خلال خدمته وآلامه وقيامته","المسيح الخادم والإيمان والتلمذة والصليب"],
LUK:["لوقا بحسب التقليد الكنسي","القرن الأول الميلادي، والتاريخ الدقيق محل نقاش","عرض عمل الخلاص ورحلة يسوع وامتداد البشارة","الرحمة والصلاة والروح القدس والخلاص للجميع"],
JHN:["يوحنا بحسب التقليد الكنسي","نهاية القرن الأول الميلادي في تقديرات شائعة","دعوة القارئ إلى الإيمان بيسوع المسيح ونوال الحياة","الكلمة والحياة والإيمان والمحبة والشهادة"],
ACT:["لوقا بحسب التقليد الكنسي","القرن الأول الميلادي، مع اختلاف تقديرات تاريخ التأليف","تتبع انتشار الشهادة للمسيح من أورشليم إلى الأمم","الروح القدس والكنيسة والشهادة والرسالة"],
ROM:["بولس الرسول","نحو سنة ٥٦–٥٨م بحسب تقديرات شائعة","عرض إنجيل البر بالإيمان وتهيئة جماعة روما للشركة في الرسالة","الخطية والنعمة والتبرير والإيمان والحياة في الروح"],
REV:["يوحنا الرائي بحسب نص السفر والتقليد","أواخر القرن الأول الميلادي في التقدير الشائع","تثبيت الكنائس على الأمانة والرجاء وسط الضيق","العبادة والثبات ودينونة الشر ورجاء الخليقة الجديدة"],
'1ES':["كاتب يهودي مجهول","العصر الهلنستي، والتاريخ الدقيق غير محسوم","إعادة عرض تاريخ إسرائيل مع إبراز الهيكل والعبادة وقصة زربابل","الهيكل والعبادة والحكمة والذاكرة التاريخية"],
'2ES':["كاتب رؤيوي يهودي، مع إضافات مسيحية لاحقة في بعض صور النص","القسم المعروف برؤى عزرا يرجع غالبًا إلى أواخر القرن الأول الميلادي","التأمل في خراب أورشليم والشر والعدل والرجاء الأخروي","الألم والعدل والقيامة وتجديد الخليقة"],
'3MA':["كاتب يهودي مجهول","التاريخ غير محسوم، ويرجح تأليفه في العصر الهلنستي","رواية اضطهاد يهود مصر وثباتهم ونجاتهم","الأمانة والصلاة والنجاة وحفظ الهوية"],
'4MA':["كاتب يهودي مجهول متأثر بالفلسفة اليونانية","يرجح تأليفه في القرن الأول الميلادي","التأمل في سلطان التقوى والعقل على الأهواء من خلال قصص الشهداء","التقوى وضبط النفس والشريعة والاستشهاد"],
LJE:["كاتب يهودي مجهول، ونسبته إلى إرميا تقليدية","تاريخ التأليف غير محسوم، ويرجح العصر الهلنستي","تحذير المسبيين من عبادة الأصنام والدعوة إلى التمسك بالله","رفض الأصنام والأمانة والعبادة"],
MAN:["صلاة منسوبة إلى منسى في التقليد","نص صلاة يهودي قديم، وتاريخ صياغته غير محسوم","تقديم نموذج للتوبة والاعتراف وطلب رحمة الله","التوبة والاعتراف والرحمة"],
PSA151:["نص مزموري من تقليد المزامير","مزمور قديم محفوظ في التقليد اليوناني، وله شاهد عبري في قمران","إكمال صورة داود وتسبيح الله على الخلاص والنصرة","التسبيح والاختيار والثقة بالله"],
SUS:["إضافة يونانية إلى سفر دانيال، وكاتبها غير معروف","العصر الهلنستي، والتاريخ الدقيق غير محسوم","إظهار حكمة الله في كشف الظلم وتبرئة البريئة","العدل والبراءة والحكمة والشهادة"],
BEL:["إضافة يونانية إلى سفر دانيال، وكاتبها غير معروف","العصر الهلنستي، والتاريخ الدقيق غير محسوم","كشف بطلان عبادة الأصنام وإظهار قدرة الله","رفض الأصنام والإيمان والنجاة"]};
const dailyRefs=[['مز 23','الرب راعيك في الطريق'],['إش 41','لا تجعل الخوف يقود يومك'],['مت 11','تعال بالمشكلة إلى المسيح'],['يو 14','اطلب السلام الذي يعطيه المسيح'],['رو 8','ثبّت رجاءك في محبة الله'],['في 4','حوّل القلق إلى صلاة'],['يع 1','اطلب الحكمة في القرار'],['1بط 5','ضع همك أمام الله']];
const topics=[['الصلاة',['مز 5:1','مت 6:9','لو 11:1','في 4:6']],['الإيمان',['عب 11:1','مر 9:24','رو 10:17']],['المحبة',['يو 13:34','1كو 13:1','1يو 4:7']],['الغفران',['مت 6:14','مت 18:21','لو 23:34']],['التوبة',['مز 51:1','لو 15:17','أع 3:19']],['الرجاء',['رو 5:2','رو 15:13','1بط 1:3']],['الخوف والقلق',['مز 23','مت 6:25','في 4:6']],['السلام',['يو 14:27','يو 16:33','في 4:7']],['الحكمة',['أم 1:7','يع 1:5','يع 3:13']],['الرحمة',['مز 103:8','لو 10:33','يع 2:13']],['النعمة',['يو 1:14','رو 3:24','2كو 12:9']],['الخلاص',['إش 53','يو 3:16','أف 2:8']],['الروح القدس',['يو 14:16','أع 2:1','غل 5:22']],['الصوم',['إش 58:6','مت 6:16','أع 13:2']],['الخدمة',['مر 10:45','يو 13:14','1بط 4:10']],['الحزن',['مز 42','يو 11:35','2كو 1:3']],['الشكر',['مز 100','لو 17:15','1تس 5:18']],['القيامة',['يو 11:25','1كو 15:20','1بط 1:3']],['الكنيسة',['أع 2:42','1كو 12:12','أف 4:12']],['المسيح',['يو 1:1','كو 1:15','عب 1:1']],['التواضع',['مت 23:12','في 2:3','1بط 5:5']],['الصبر والاحتمال',['يع 5:7','رو 12:12','عب 10:36']],['العدل والإنصاف',['مي 6:8','إش 1:17','عا 5:24']],['الأسرة والعلاقات',['أف 6:1','كو 3:18','1بط 3:7']],['المال والقناعة',['مت 6:21','لو 12:15','1تي 6:10']],['الغضب وضبط النفس',['يع 1:19','أف 4:26','أم 15:1']],['الكلام واللسان',['أف 4:29','يع 3:5','أم 18:21']],['الثقة بالله',['أم 3:5','مز 37:5','إش 26:4']],['العمل والأمانة',['كو 3:23','أم 16:3','2تس 3:10']]];
const dict=[['نعمة','عطاء الله الذي لا يقوم على استحقاق الإنسان.','أف 2:8'],['توبة','رجوع صادق عن طريق الخطأ نحو الله.','أع 3:19'],['إيمان','ثقة بالله وقبول كلمته والاتكال عليه.','عب 11:1'],['رحمة','لطف الله تجاه الضعف والخطية والألم.','مز 103:8'],['فداء','عمل الخلاص الذي يحرر الإنسان من سلطان الخطية.','مر 10:45'],['عهد','رابطة يعلن فيها الله وعده وعلاقته بشعبه.','خر 24:7'],['ملكوت الله','حكم الله وحضوره وعمله بين البشر.','مر 1:15'],['قداسة','تكريس الحياة لله والابتعاد عن الشر.','1بط 1:15'],['نبي','من يعلن كلمة الله في ظرف محدد ويدعو إلى الأمانة.','تث 18:18'],['إنجيل','خبر سار يشير إلى رسالة الخلاص في المسيح.','مر 1:1'],['تلميذ','من يتبع المعلم ويتعلم منه ويشارك في رسالته.','لو 9:23'],['قيامة','قيام من الموت وهي مركز الرجاء المسيحي.','1كو 15:20'],['روح القدس','روح الله الذي يظهر عمله في الخلق والتقديس وحياة الكنيسة.','أع 2:1'],['خلاص','عمل الله في إنقاذ الإنسان وإدخاله إلى حياة جديدة.','يو 3:16'],['بر','حياة منسجمة مع إرادة الله وتظهر في الإيمان والعمل.','مت 5:6'],['خطية','انحراف عن إرادة الله يفسد علاقة الإنسان بالله وبالآخر.','رو 3:23'],['تجسد','إعلان المسيح في الجسد بحسب الإيمان المسيحي.','يو 1:14'],['صليب','مركز آلام المسيح وعلامة محبته وبذله.','1كو 1:18'],['فصح','ذكرى الخلاص والعبور في الكتاب، ويرتبط في العهد الجديد بعمل المسيح.','خر 12:14'],['كنيسة','جماعة المؤمنين المدعوين للعبادة والشهادة والخدمة.','أع 2:42'],['عبادة','تقديم القلب والحياة لله بالصلاة والطاعة والشكر.','رو 12:1'],['حكمة','تمييز يقود إلى اختيار ما يوافق مخافة الرب.','أم 9:10'],['رجاء','انتظار ثابت لعمل الله ووعده.','رو 15:13'],['محبة','بذل الخير للآخرين على مثال محبة الله.','1كو 13:4'],['صوم','تدريب روحي يقوم على ضبط النفس والتوجه إلى الله.','مت 6:16'],['تقديس','عمل الله في تكريس الإنسان له وتشكيل حياته بحسب إرادته.','1تس 4:3'],['تبرير','إعلان قبول الإنسان أمام الله على أساس الإيمان بيسوع المسيح.','رو 5:1'],['مصالحة','إعادة العلاقة بين الله والإنسان بعمل المسيح.','2كو 5:18'],['تبنّي','قبول المؤمن في علاقة البنوة لله بالنعمة.','رو 8:15'],['شفاعة','طلب الخير والرحمة للآخرين أمام الله.','عب 7:25'],['معمودية','سر الدخول إلى حياة المسيح والموت والقيامة معه.','مت 28:19'],['الإفخارستيا','شركة جسد المسيح ودمه وتذكار موته بحسب العهد الجديد.','1كو 11:23'],['شركة','اشتراك المؤمنين في حياة الإيمان والمحبة والعبادة.','أع 2:42'],['اعتراف','إعلان الخطية أمام الله وطلب الغفران والرجوع إليه.','1يو 1:9'],['كهنوت','خدمة العبادة والوساطة التي يصف بها الكتاب خدمة الكهنة.','عب 5:1'],['رسول','مرسل يشهد للمسيح ويحمل رسالة الإنجيل.','أع 1:8'],['مثل','قصة أو صورة تعليمية تكشف معنى روحيًا أو أخلاقيًا.','مت 13:10'],['استشهاد','الثبات في الشهادة للإيمان حتى احتمال الموت.','رؤ 2:10'],['مسحة','علامة تكريس أو تقوية مرتبطة بعمل الروح القدس.','1يو 2:20'],['قيامة الأموات','رجاء قيام البشر من الموت في عمل الله الأخير.','1كو 15:52'],['دينونة','إعلان حكم الله العادل على أعمال البشر.','رو 2:6'],['وصية','تعليم أو أمر يوجه حياة الإنسان في علاقته بالله والناس.','يو 14:15'],['برية','موضع اختبار وتربية واعتماد الشعب على الله في مسيرته.','تث 8:2'],['منّ','الطعام الذي أعطاه الله للشعب في البرية.','خر 16:15'],['فداء المسيح','تحرير الإنسان بعمل المسيح وبذله نفسه.','أف 1:7'],['مجيء المسيح','رجاء ظهور المسيح واكتمال ملكوته.','1تس 4:16'],['خدمة','بذل الذات في محبة الآخرين على مثال المسيح.','مر 10:45'],['وحي','إعلان الله لكلمته ومقاصده للأنبياء والرسل.','2تي 3:16'],['عناية الله','رعاية الله وتدبيره لحياة خليقته وشعبه.','مت 6:26'],['تجديد','عمل الله في إعطاء حياة جديدة وتغيير الفكر والسلوك.','رو 12:2'] ];
const history=()=>{const value=get(H,[]);return Array.isArray(value)?value:[]};
const PROGRESS='rehla.study.reading-progress.v1';
const normalizeProgress=raw=>{const clean={};if(!raw||typeof raw!=='object'||Array.isArray(raw))return clean;Object.entries(raw).forEach(([id,list])=>{if(!books.some(b=>b.id===id)||!Array.isArray(list))return;const max=Number(chapters[id]||0);clean[id]=[...new Set(list.map(Number).filter(n=>Number.isInteger(n)&&n>=1&&n<=max))]});return clean};
const readingProgress=()=>{let raw=get(PROGRESS,{}),saved=normalizeProgress(raw);if(!Object.keys(saved).length){history().filter(x=>x&&x.book&&x.chapter).forEach(x=>{const id=String(x.book),n=Number(x.chapter),max=Number(chapters[id]||0);if(books.some(b=>b.id===id)&&Number.isInteger(n)&&n>=1&&n<=max)(saved[id]||(saved[id]=[])).push(n)});saved=normalizeProgress(saved)}if(JSON.stringify(raw)!==JSON.stringify(saved)&&!put(PROGRESS,saved))announceStudyStorageError();return saved};
const saveRead=(id,ch,verse='all')=>{const chapter=Number(ch),max=Number(chapters[id]||0);if(!id||!books.some(b=>b.id===id)||!Number.isInteger(chapter)||chapter<1||chapter>max)return false;const h=history().filter(x=>!(x.type==='reading'&&x.book===id&&Number(x.chapter)===chapter));const journeyId=safeStorageText('rh_journey_id',''),journeyDay=Number(safeStorageText('rh_journey_day','0'));h.unshift({type:'reading',book:id,chapter,verse:verse||'all',journeyId,journeyDay,date:new Date().toISOString()});const progress=readingProgress(),chaptersRead=progress[id]||[];if(!chaptersRead.includes(chapter))chaptersRead.push(chapter);progress[id]=chaptersRead;const ok=safeStorageBatch([[H,JSON.stringify(h.slice(0,100))],[PROGRESS,JSON.stringify(progress)]]);if(!ok)announceStudyStorageError();return ok};
const journeyProgress=()=>{const id=safeStorageText('rh_journey_id',''),day=Math.max(1,Math.min(30,Number(safeStorageText('rh_journey_day','1')))),done=get('rh_journey_completed',[]);return{id,day,done:Array.isArray(done)?done:[]}};
const meta=b=>{const g=groups[b.group]||['عدة كتّاب بحسب تقليد السفر','العصر الكتابي','عرض رسالة السفر في سياقه','الله والإنسان والعهد'];const s=special[b.id],x=bookIntroExtra[b.id];return{author:x?.[0]||s?.[0]||g[0],period:x?.[1]||g[1],purpose:x?.[2]||g[2],theme:x?.[3]||s?.[1]||g[3],chapters:chapters[b.id]||0}};
const refs={'مز':'PSA','أم':'PRO','إش':'ISA','مت':'MAT','مر':'MRK','لو':'LUK','يو':'JHN','أع':'ACT','رو':'ROM','كو':'COL','عب':'HEB','يع':'JAS','بط':'1PE','غل':'GAL','أف':'EPH','في':'PHP','تس':'1TH','تك':'GEN','خر':'EXO','تث':'DEU','عد':'NUM','لا':'LEV','1صم':'1SA','2صم':'2SA','1مل':'1KI','2مل':'2KI','1كو':'1CO','2كو':'2CO','يش':'JOS','قض':'JDG','را':'RUT','1يو':'1JN','2يو':'2JN','3يو':'3JN','رؤ':'REV','2بط':'2PE','2تس':'2TH','1تي':'1TI','2تي':'2TI','تي':'1TI','تيط':'TIT','فل':'PHM','يع':'JAS','دا':'DAN','حز':'EZK','هو':'HOS','يؤ':'JOL','عا':'AMO','عو':'OBA','يون':'JON','مي':'MIC','نا':'NAM','حب':'HAB','صف':'ZEP','حج':'HAG','زك':'ZEC','ملا':'MAL','نح':'NEH','عز':'EZR','است':'EST','أي':'JOB','جا':'JAS','بط':'1PE','1بط':'1PE','1تس':'1TH','روث':'RUT','1مك':'1MA','2مك':'2MA'};
function openBook(id,ch,verse='all'){const b=books.find(x=>x.id===id);if(!b)return;try{readerSelection.book=id;readerSelection.bookName=b.name;readerSelection.chapter=ch;readerSelection.verse=verse||'all';readerSelection.covenant=b.testament==='العهد القديم'?'OT':'NT';saveReaderSelection()}catch{};if(typeof showView==='function')showView('read',document.querySelector('[data-view="read"]'));if(typeof openSelectedReader==='function')openSelectedReader();saveRead(id,ch,verse);render()}
function openRef(r){return openPatternReferenceDialog(r,'الشاهد الكتابي')}
function map(title,a){return '<div class="study-card"><h3>'+title+'</h3><p>'+a.join(' · ')+'</p></div>'}
function inject(){const nav=document.querySelector('.nav .nav-inner');if(nav&&!nav.querySelector('[data-view="study"]')){const nb=document.createElement('button');nb.dataset.view='study';nb.textContent='الدراسة';nb.onclick=()=>window.openRehlaStudyCenter(nb);const readerNav=nav.querySelector('[data-view="read"]');if(readerNav)readerNav.after(nb);else nav.appendChild(nb)}let sec=document.getElementById('study');if(!sec){sec=document.createElement('section');sec.id='study';sec.className='view';sec.innerHTML='<div id="rehlaStudyCenter" class="study-hero"><div class="study-hero-head"><span class="study-hero-kicker">مركز الدراسة</span><span class="study-hero-label">الكتاب المقدس</span></div><h2>الكتاب في رِحلة</h2><p class="study-hero-description">مساحة واحدة لفهم الأسفار والكلمات والموضوعات ومتابعة تقدمك.</p></div><div id="studyPanel"></div>';document.querySelector('.nav').before(sec)}const studyHero=document.getElementById('rehlaStudyCenter');if(studyHero&&!document.getElementById('rehlaLibraryStatusButton')){const actions=document.createElement('div');actions.className='study-hero-actions study-actions';actions.innerHTML='<button type="button" class="secondary" id="rehlaLibraryStatusButton">حالة مكتبة رِحلة</button>';studyHero.appendChild(actions);actions.querySelector('#rehlaLibraryStatusButton').addEventListener('click',showLibraryStatus)}const homeStudyButton=document.getElementById('homeStudyButton');if(homeStudyButton)homeStudyButton.onclick=()=>window.openRehlaStudyCenter();if(!document.getElementById('rehlaStudyStyles')){const st=document.createElement('style');st.id='rehlaStudyStyles';st.textContent=`.nav{overflow-x:auto;scrollbar-width:none}.nav::-webkit-scrollbar{display:none}.nav-inner{display:flex;width:max-content;min-width:100%;max-width:none;justify-content:space-around}.nav-inner button{flex:0 0 auto;min-width:62px}.study-hero{background:linear-gradient(135deg,#263b35,#315748);color:#fff}.study-hero,.study-hero *{color:#fff!important}.study-hero .study-card{background:rgba(255,255,255,.13)!important;border-color:rgba(255,255,255,.32)!important}.study-hero .study-chip{background:rgba(255,255,255,.2)!important}.study-hero .secondary{background:rgba(255,255,255,.16)!important;border-color:rgba(255,255,255,.48)!important;color:#fff!important}.study-hero .primary{background:#fff!important;color:#173c2c!important;border-color:#fff!important}.study-hero .study-progress{background:rgba(255,255,255,.25)!important}.study-hero .study-progress i{background:#d6eadf!important}.home-study-entry{border:1px solid #cbd9d0;background:#f5f8f6}.home-study-entry h2{margin:4px 0 8px}.home-study-entry p{line-height:1.7}.study-actions,.study-search{display:flex;gap:8px;flex-wrap:wrap}.study-tabs{display:flex;gap:7px;overflow:auto;padding:10px 2px;scrollbar-width:none}.study-liturgical-entry{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:10px 0;padding:12px;border:1px solid var(--border,#d8dfdb);border-radius:16px;background:#f8faf8}.study-liturgical-entry p{margin:4px 0 0;color:var(--muted);font-size:11px;line-height:1.7}.study-liturgical-entry .study-actions{flex:0 0 auto}.study-tabs button{white-space:nowrap;border:1px solid var(--border,#d8dfdb);background:#fff;border-radius:999px;padding:9px 13px}.study-tabs button.active{background:#263b35;color:#fff}.study-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}.study-card{background:#fff;border:1px solid var(--border,#d8dfdb);border-radius:16px;padding:14px}.study-card h3{margin:0 0 7px}.study-card p{line-height:1.7}.study-meta{display:grid;grid-template-columns:repeat(2,1fr);gap:7px}.study-meta div{background:#f3f6f4;border-radius:10px;padding:8px}.study-map{background:#fff;border:1px solid var(--border,#d8dfdb);border-radius:16px;padding:12px}.study-map svg{width:100%;background:#f3f6f4;border-radius:12px;color:#315748}.study-search input{flex:1;min-width:0}.study-card,.study-map,.study-hero{min-width:0;overflow-wrap:anywhere}.study-card button{max-width:100%}.study-card h3,.study-card p,.study-stat span{overflow-wrap:anywhere}.study-meta{min-width:0}.study-grid{min-width:0}@media(max-width:520px){.study-liturgical-entry{display:block}.study-liturgical-entry .study-actions{margin-top:8px}.study-grid{grid-template-columns:1fr}.study-card{padding:12px}.study-tabs{max-width:100%;-webkit-overflow-scrolling:touch}.study-tabs button{flex:0 0 auto}.study-actions button{flex:1 1 140px;min-width:0}.study-map{padding:9px}.study-map svg{display:block;height:auto}.study-meta{grid-template-columns:1fr 1fr}}.pilot-study-intro{padding:14px;margin-bottom:12px;border:1px solid #d9e3dc;border-radius:16px;background:#f5f8f5}.pilot-study-intro h3{margin:8px 0}.pilot-study-intro p,.pilot-study-book>header p{line-height:1.8;color:#64736a}.pilot-study-filter{display:grid;gap:6px;margin:12px 0;font-size:12px;font-weight:700}.pilot-study-filter select{width:100%;min-height:44px;padding:9px;border:1px solid #cfd9d2;border-radius:11px;background:#fff;color:#243b30}.pilot-study-layer-tabs{display:flex;gap:6px;overflow-x:auto;padding:10px 0;scrollbar-width:thin;-webkit-overflow-scrolling:touch}.pilot-study-layer-tabs button{flex:0 0 auto;max-width:100%;border:1px solid #d7e1da;border-radius:999px;background:#f7faf8;color:#315748;padding:8px 11px;font-size:12px}.pilot-study-layer-tabs button.active{background:#263b35;border-color:#263b35;color:#fff}.pilot-study-layer-panels{min-width:0}.pilot-study-layer-panels section{padding:10px 0}.pilot-study-layer-panels section[hidden]{display:none}.pilot-study-source-list{display:grid;gap:9px}.pilot-study-source-list article{padding:10px;border:1px solid #e0e7e2;border-radius:12px;background:#f8faf8}.pilot-study-source-list article p{margin:5px 0;overflow-wrap:anywhere}.pilot-study-source-list a{color:#315748;text-decoration:underline}.pilot-study-layer-panels section>p{white-space:pre-line}.pilot-study-book{margin:18px 0}.pilot-study-book>header{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:10px}.pilot-study-book>header h3{margin:4px 0}.pilot-study-units{display:grid;gap:9px}.pilot-study-unit{padding:13px!important}.pilot-study-unit summary{cursor:pointer;list-style:none}.pilot-study-unit summary::-webkit-details-marker{display:none}.pilot-study-unit summary h3{margin:7px 0}.pilot-study-unit summary small{color:#6c7b72}.pilot-study-unit section{padding-top:8px}.pilot-study-unit section h4{margin:0 0 5px;color:#315748;font-size:13px}.pilot-study-unit section p{margin:0;line-height:1.85;font-size:13px}.pilot-study-sources{overflow-wrap:anywhere}.pilot-study-sources a{color:#315748;text-decoration:underline}.pilot-study-note,.pilot-study-footnote{font-size:11px;line-height:1.7;color:#7b6a4d;margin-top:10px}.pilot-study-footnote{padding:10px;border:1px dashed #d8c9a8;border-radius:12px}.study-list{display:grid;gap:8px}.study-stat{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid #e5e9e7}.study-progress{height:8px;background:#e7ece9;border-radius:99px;overflow:hidden}.study-progress i{display:block;height:100%;background:#315748}.study-empty{text-align:center;padding:18px;border:1px dashed #c9d4ce;border-radius:14px}.study-ref{font-weight:700}.study-chip{display:inline-block;background:#eef4f0;border-radius:999px;padding:4px 8px;font-size:12px}.study-select{width:100%;margin-bottom:10px}
#study{padding-bottom:22px}
#rehlaStudyCenter.study-hero{margin:8px 0 18px;padding:20px 17px 16px;border:1px solid #d8cbb0;border-radius:22px;background:linear-gradient(145deg,#f8f4e9 0%,#edf3ee 100%);box-shadow:0 9px 24px rgba(38,59,53,.08);color:#173c2c}
#rehlaStudyCenter.study-hero,#rehlaStudyCenter.study-hero *{color:#173c2c!important}
.study-hero-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}
.study-hero-kicker,.study-section-kicker{display:inline-flex;align-items:center;color:#8a6b35!important;font-size:11px;font-weight:800;letter-spacing:.02em}
.study-hero-label{padding:5px 10px;border:1px solid #d9c9a8;border-radius:999px;background:#fffaf0;color:#80632f!important;font-size:10px;font-weight:700}
#rehlaStudyCenter.study-hero h2{margin:0 0 7px;font-size:25px;line-height:1.45;font-weight:800}
#rehlaStudyCenter .study-hero-description{margin:0;color:#5e7068!important;font-size:13px;line-height:1.8}
.study-hero-actions{margin-top:14px}
.study-hero-actions button{flex:1 1 130px;min-height:43px;border-radius:13px}
#rehlaStudyCenter .study-hero-actions .primary{background:#173c2c!important;color:#fff!important;border-color:#173c2c!important}
#rehlaStudyCenter .study-hero-actions .secondary{background:#fffdf8!important;color:#315748!important;border-color:#c9d6cd!important}
.study-daily-card{margin-top:14px;padding:13px 14px;border:1px solid #ded4c0;border-radius:16px;background:rgba(255,255,255,.78)}
.study-daily-card .study-chip{background:#e9efe9;color:#315748!important;border:1px solid #d4e0d7}
.study-daily-card h3{margin:8px 0 4px;font-size:16px}
.study-daily-card p{margin:4px 0;color:#52665f!important;font-size:12px;line-height:1.8}
.study-daily-card .study-meta div{background:#f2f4ee;border:1px solid #e4e8df}
.study-daily-card .study-actions button,.study-daily-card>button{background:#fff!important;border-color:#cbd8cf!important;color:#315748!important}
.study-section-heading{display:flex;align-items:end;justify-content:space-between;gap:8px;margin:18px 2px 9px}
.study-section-heading h2{margin:3px 0 0;font-size:18px;color:#203e32}
.study-section-note{font-size:11px;color:#7b857f}
.study-tabs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;padding:0;margin:0 0 14px;overflow:visible}
.study-tabs button{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:4px;min-width:0;min-height:66px;padding:11px 12px;border:1px solid #d9e0db;border-radius:15px;background:linear-gradient(145deg,#fff,#f7f8f5);box-shadow:0 3px 10px rgba(38,59,53,.045);text-align:right;white-space:normal;transition:background .15s,border-color .15s,transform .15s}
.study-tabs button strong{font-size:13px;line-height:1.4;color:#284b3d}
.study-tabs button small{font-size:10px;line-height:1.4;color:#7b857f}
.study-tabs button.active{border-color:#315748;background:linear-gradient(145deg,#315748,#203f33);box-shadow:0 6px 15px rgba(38,59,53,.16)}
.study-tabs button.active strong,.study-tabs button.active small{color:#fff}
.study-liturgical-entry{align-items:center;margin:0 0 16px;padding:13px 14px;border-color:#e0d5bf;background:linear-gradient(120deg,#fbf7ee,#f6f8f4);box-shadow:0 3px 12px rgba(38,59,53,.04)}
.study-liturgical-copy{min-width:0}
.study-liturgical-copy>strong{display:block;margin-top:3px;color:#294b3c;font-size:14px}
.study-liturgical-entry p{font-size:11px;line-height:1.7}
.study-liturgical-entry .study-actions button{min-height:36px;padding:8px 11px;border-radius:11px;font-size:11px}
#studyPanel>.card{margin:0 0 12px;padding:16px;border:1px solid #dce3de;border-radius:18px;background:#fffefa;box-shadow:0 5px 16px rgba(38,59,53,.045)}
#studyPanel>.card>.eyebrow{color:#8a6b35}
#studyPanel>.card>h2{margin:3px 0 8px;color:#244536;font-size:20px}
#studyPanel .study-card,#studyPanel .study-map{border-color:#e0e5e0;border-radius:14px;background:#fbfcf9}
#studyPanel .study-card h3,#studyPanel .study-map h3{color:#294b3c;font-size:15px}
#studyPanel .study-chip{background:#edf3ee;color:#315748;border:1px solid #dce7df}
#studyPanel .study-select,#studyPanel .study-search input{min-height:44px;border:1px solid #d6dfd8;border-radius:12px;background:#fff;padding:10px 12px}
#studyPanel .study-search{align-items:stretch}
#studyPanel .study-search button{min-width:82px;border-radius:12px}
#studyPanel .study-empty{background:#fafbf8;color:#68766f}
#studyPanel .study-progress{height:9px;margin:8px 0 12px}
.study-center-menu{display:grid;gap:12px;margin:0 0 16px}
.study-center-menu-card{position:relative;display:grid;grid-template-columns:46px minmax(0,1fr) 24px;align-items:center;gap:12px;width:100%;min-width:0;padding:15px 14px;border:1px solid #d7e0da;border-radius:18px;background:linear-gradient(135deg,#fffefa,#f4f8f5);box-shadow:0 7px 18px rgba(38,59,53,.06);text-align:right;cursor:pointer}
.study-center-menu-card:active{transform:translateY(1px)}
.study-center-menu-card>span:nth-child(2){min-width:0}
.study-center-menu-card b{display:block;margin-bottom:4px;color:#244536;font-size:15px;line-height:1.45}
.study-center-menu-card small{display:block;color:#718079;font-size:10px;line-height:1.65}
.study-center-menu-card i{font-style:normal;font-size:25px;line-height:1;color:#315748}
.study-menu-icon{display:grid;place-items:center;width:42px;height:42px;border-radius:14px;background:#e8f0ea;color:#315748;font-size:11px;font-weight:800}
.study-screen-head{display:grid;gap:10px;margin:0 0 13px;padding:0 2px}
.study-screen-head h2{margin:4px 0 3px;color:#244536;font-size:20px}
.study-screen-head p{margin:0;color:#718079;font-size:11px;line-height:1.7}
.study-back-button{justify-self:start;border:0;background:transparent;padding:3px 0;color:#315748;font-size:12px;font-weight:800}
.study-library-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin-bottom:16px}
.study-library-grid button{min-width:0;min-height:78px;padding:12px;border:1px solid #d8e0da;border-radius:16px;background:#fffefa;box-shadow:0 4px 12px rgba(38,59,53,.045);text-align:right}
.study-library-grid b{display:block;margin-bottom:5px;color:#294b3c;font-size:13px}
.study-library-grid small{display:block;color:#7b857f;font-size:10px;line-height:1.5}
.study-daily-screen-card{margin-top:0}.study-full-screen{margin-top:0;padding:18px 0 28px;min-height:calc(100vh - 150px)}#rehlaStudyCenter.study-hero[hidden]{display:none!important}.study-full-screen .study-screen-head{padding-top:2px}.study-library-child-content{min-width:0}.study-library-child-head{margin-bottom:12px}
@media(max-width:390px){.study-center-menu-card{grid-template-columns:40px minmax(0,1fr) 18px;padding:13px 11px}.study-menu-icon{width:38px;height:38px}.study-center-menu-card b{font-size:14px}.study-library-grid{gap:7px}.study-library-grid button{padding:10px 9px}}
@media(min-width:620px){.study-library-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(min-width:620px){.study-tabs{grid-template-columns:repeat(4,minmax(0,1fr))}.study-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:520px){.study-liturgical-entry{display:flex;align-items:flex-start}.study-liturgical-entry .study-actions{margin-top:0;flex-wrap:wrap}.study-liturgical-entry .study-actions button{flex:0 0 auto}.study-tabs{grid-template-columns:repeat(2,minmax(0,1fr));max-width:none}.study-tabs button{min-height:62px;flex:initial}.study-hero-actions button{flex:1 1 120px}.study-grid{grid-template-columns:1fr}#studyPanel>.card{padding:13px}}
@media(hover:hover){.study-tabs button:not(.active):hover{border-color:#9eb3a5;transform:translateY(-1px)}}

/* Rehla study button harmonization */
.study-book-actions{
  display:grid;
  grid-template-columns:repeat(4,minmax(0,1fr));
  gap:8px;
  align-items:stretch;
}
.study-book-actions button{
  min-width:0;
  width:100%;
  min-height:42px;
  height:42px;
  padding:9px 10px;
  border-radius:12px;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  text-align:center;
  line-height:1.25;
  font-size:13px;
  font-weight:800;
  white-space:normal;
  align-self:stretch;
}
.study-book-actions button.primary{
  margin-top:0;
  box-shadow:0 3px 8px rgba(23,60,44,.10);
}
.study-book-actions [data-study-jump="library"]{
  background:#f8faf7;
  color:#45604f;
  border-color:#d9e3db;
}
.study-actions{
  align-items:stretch;
}
.study-actions button,
#studyPanel .study-ref,
#studyPanel .study-original-ref{
  min-height:38px;
  min-width:0;
  padding:8px 11px;
  border-radius:11px;
  line-height:1.35;
  font-size:11px;
  font-weight:700;
}
.study-actions button{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  text-align:center;
}
.study-search button{
  min-height:43px;
  height:43px;
  padding:9px 14px;
  border-radius:12px;
}
.study-library-book{
  min-height:0;
}
.study-library-book strong{
  line-height:1.45;
}
.study-book-main-nav{
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:8px;
}
.study-book-main-nav button{
  min-width:0;
  min-height:70px;
  padding:10px;
  border:1px solid #dfe7df;
  border-radius:15px;
  background:#fff;
  color:#294b3b;
  text-align:right;
}
.study-book-main-nav button.active{
  border-color:#9db5a4;
  background:#f0f6f0;
  box-shadow:0 0 0 2px rgba(49,87,68,.06);
}
.study-book-main-nav .study-main-icon{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:28px;
  height:28px;
  margin-bottom:6px;
  border-radius:9px;
  background:#edf3ee;
  color:#315744;
  font-size:10px;
  font-weight:800;
}
.study-book-main-nav strong{
  display:block;
  font-size:12px;
  line-height:1.4;
}
.study-book-main-nav small{
  display:block;
  margin-top:3px;
  color:#718078;
  font-size:9px;
  line-height:1.5;
}
@media(max-width:620px){
  .study-book-actions{
    grid-template-columns:repeat(2,minmax(0,1fr));
  }
  .study-book-actions button{
    min-height:40px;
    height:40px;
    padding:8px 7px;
    font-size:12px;
  }
}
@media(min-width:621px){
  .study-book-actions button{
    min-height:44px;
    height:44px;
    font-size:11px;
  }
}

/* Rehla study center redesign */
#study{max-width:100%;overflow:hidden}

.study-book-workspace{display:grid;gap:14px;min-width:0}
.study-book-cover{position:relative;overflow:hidden;padding:20px;border:1px solid #d9cbb0;border-radius:24px;background:linear-gradient(145deg,#f8f4e9 0%,#eaf1eb 72%,#e2ece4 100%);box-shadow:0 10px 28px rgba(29,58,43,.08)}
.study-book-cover:after{content:"";position:absolute;left:-34px;bottom:-74px;width:190px;height:190px;border:1px solid rgba(112,132,100,.18);border-radius:50%;box-shadow:0 0 0 18px rgba(112,132,100,.04),0 0 0 38px rgba(112,132,100,.035);pointer-events:none}
.study-book-cover-top,.study-book-title-row,.study-book-actions{display:flex;align-items:center;justify-content:space-between;gap:10px}
.study-book-kind{font-size:11px;color:#7c6844;background:#fffaf0;border:1px solid #e3d7bd;padding:5px 10px;border-radius:99px}
.study-book-title-row{align-items:flex-end;margin:14px 0}
.study-book-title-row h2{margin:4px 0;font-size:27px;color:#203d31}
.study-book-title-row p{margin:0;color:#627168;font-size:13px;line-height:1.8}
.study-book-number{width:64px;height:64px;flex:0 0 64px;display:grid;place-content:center;text-align:center;border-radius:19px;background:#173c2c;color:#fff;font-size:24px;font-weight:800}
.study-book-number small{display:block;font-size:10px;font-weight:500;color:#e5eee7}
.study-book-actions{justify-content:flex-start;flex-wrap:wrap}
.study-book-actions button{border-radius:12px;min-height:42px}
.study-book-facts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.study-book-facts>div{min-width:0;padding:12px;border:1px solid #dfe6df;border-radius:15px;background:#fff}
.study-book-facts small{display:block;color:#78847c;font-size:10px;margin-bottom:5px}
.study-book-facts strong{display:block;color:#294b3b;font-size:12px;line-height:1.7;overflow-wrap:anywhere}.study-guidance-list{display:grid;gap:4px}.study-guidance-list span{display:block;line-height:1.7}
.study-book-section-title{padding:8px 2px 0;scroll-margin-top:90px}
.study-book-section-title h3{margin:4px 0;color:#203d31;font-size:19px}
.study-book-section-title p{margin:0;color:#718078;font-size:12px;line-height:1.8}
.canonical-study-content{display:grid;gap:10px;min-width:0}
.canonical-study-heading{display:flex;align-items:center;gap:9px;padding:12px 14px;border-radius:15px;background:#eef4ef;border:1px solid #dbe6dd}
.canonical-study-heading strong{color:#244737}
.canonical-study-section{min-width:0;padding:15px;border:1px solid #e0e6e1;border-radius:17px;background:#fff;box-shadow:0 3px 12px rgba(30,55,40,.035)}
.canonical-study-section h4{margin:0 0 9px;color:#315744;font-size:14px}
.canonical-study-section p,.canonical-study-section li{font-size:13px;line-height:1.95;color:#4d5e54}
.canonical-study-section ul{padding-right:20px;margin:0}
.canonical-study-section .study-list{margin-top:8px}
.canonical-study-section .study-card{border-radius:13px;background:#f8faf7}
.study-verse-workspace{display:grid;gap:12px;min-width:0}
.study-workspace-heading{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;padding:16px;border:1px solid #dce6de;border-radius:18px;background:linear-gradient(145deg,#f5f8f4,#fff)}
.study-workspace-heading h3{margin:4px 0;color:#203d31;font-size:18px}
.study-workspace-heading p{margin:0;color:#738077;font-size:11px;line-height:1.7}
.study-workspace-heading label{flex:0 0 112px;color:#69776e;font-size:10px}
.study-workspace-heading .study-select{margin:5px 0 0;min-height:42px}
.study-chapter-overview{display:grid;gap:10px;padding:14px;border-radius:17px;background:#f5f8f4;border:1px solid #e0e8e0}
.study-focus-label{display:block;color:#92713c;font-size:10px;font-weight:800;margin-bottom:5px}
.study-chapter-overview p{margin:0;color:#4d5e54;font-size:12px;line-height:1.9}
.study-chapter-structure{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.study-chapter-structure>div{display:flex;gap:7px;align-items:center;padding:7px 9px;border-radius:10px;background:#fff;border:1px solid #e4e9e4}
.study-chapter-structure strong{flex:0 0 auto;color:#315744;font-size:10px}
.study-chapter-structure span{font-size:10px;color:#65736a;line-height:1.5}
.study-verse-picker-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.study-verse-picker-head strong{display:block;color:#294b3b;font-size:13px}
.study-verse-picker{display:flex;gap:6px;overflow-x:auto;padding:2px 1px 8px;scrollbar-width:thin}
.study-verse-picker button{flex:0 0 37px;height:37px;border-radius:11px;border:1px solid #dbe3dc;background:#fff;color:#52675b;font-size:12px;font-weight:700}
.study-verse-picker button.active{background:#173c2c;color:#fff;border-color:#173c2c;box-shadow:0 3px 9px rgba(23,60,44,.18)}
.study-verse-detail{min-width:0;overflow:hidden;border:1px solid #dce5dd;border-radius:20px;background:#fff;box-shadow:0 5px 18px rgba(31,57,42,.05)}
.study-verse-detail-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:15px 15px 10px}
.study-verse-detail-head h3{margin:3px 0 0;color:#203d31;font-size:19px}
.study-open-reader{border:1px solid #cbd9ce;border-radius:11px;background:#f3f7f3;color:#315744;padding:9px 11px;font-size:11px;font-weight:700}
.study-verse-tabs{display:flex;gap:6px;overflow-x:auto;padding:5px 12px 12px;border-bottom:1px solid #edf0ed;scrollbar-width:none}
.study-verse-tabs button{flex:0 0 auto;border:1px solid #e0e6e1;border-radius:99px;background:#fff;color:#66766b;padding:8px 12px;font-size:11px}
.study-verse-tabs button.active{background:#eaf1eb;border-color:#b9cdbf;color:#244b37;font-weight:800}
.study-verse-tab-content{padding:14px;min-height:130px}
.study-focus-card{padding:13px;border-radius:14px;background:#f2f6f1;border:1px solid #e0e9df}
.study-focus-card p{margin:0;color:#334d3e;font-size:13px;line-height:1.95}
.study-detail-section{margin-top:12px;padding:12px;border:1px solid #edf0ed;border-radius:13px;background:#fff}
.study-detail-section h4{margin:0 0 7px;color:#315744;font-size:12px}
.study-detail-section p,.study-detail-section li{margin:0;color:#526258;font-size:12px;line-height:1.95}
.study-detail-section ul{padding-right:18px;margin:0}
.study-detail-subsection{margin-top:8px;padding-top:7px;border-top:1px solid #edf0ed}
.study-detail-subsection>strong{display:block;margin-bottom:4px;color:#315744;font-size:11px}
.study-source-list{display:grid;gap:8px}
.study-source-card{padding:10px;border:1px solid #e1e8e2;border-radius:11px;background:#f8faf8;overflow-wrap:anywhere}
.study-source-card p{margin:5px 0;line-height:1.7}
.study-source-card a{color:#315744;text-decoration:underline}
.study-stage-text-label{margin:12px 0 7px;color:#315744;font-size:12px;font-weight:800}
 .study-literary-unit{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:4px 12px;margin:8px 0 12px;padding:11px 13px;border:1px solid #dce7dc;border-inline-start:3px solid #8b7447;border-radius:12px;background:#f6f8f4}
 .study-literary-unit>span{grid-column:1/-1;color:#718075;font-size:10px}
 .study-literary-unit strong{color:#294a38;font-size:13px;line-height:1.6}
 .study-literary-unit small{color:#8a744c;font-size:10px;white-space:nowrap}
 .study-literary-unit-verses{grid-column:1/-1;min-width:0;margin-top:6px}
 .study-literary-unit-verses>span{display:block;margin-bottom:6px;color:#718075;font-size:10px}
 .study-literary-unit-verses>div{display:flex;gap:5px;overflow-x:auto;padding:1px 1px 5px;scrollbar-width:thin}
 .study-literary-unit-verses button{flex:0 0 30px;width:30px;height:30px;border:1px solid #dce5dd;border-radius:9px;background:#fff;color:#52675b;font-size:11px}
 .study-literary-unit-verses button.active{border-color:#173c2c;background:#173c2c;color:#fff;font-weight:800}
.study-word-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.study-word-card{min-width:0;padding:12px;border:1px solid #e1e8e2;border-radius:14px;background:#f9fbf8}
.study-word-original{font-size:20px;color:#244b37;font-weight:700;overflow-wrap:anywhere}
.study-word-card strong{display:block;margin:4px 0;color:#96743d;font-size:11px}
.study-word-card p{margin:0 0 5px;color:#41594a;font-size:12px;line-height:1.7}
.study-word-card small{color:#748077;font-size:10px;line-height:1.7}
.study-cross-grid{display:flex;flex-wrap:wrap;gap:7px}
.study-ref-pill{display:inline-flex;align-items:center;border:1px solid #dce6dd;border-radius:99px;background:#f5f8f5;color:#315744;padding:8px 11px;font-size:11px;font-weight:700}
.study-verse-pager{display:flex;justify-content:space-between;gap:8px;padding:12px 14px;border-top:1px solid #edf0ed;background:#fafbf9}
.study-verse-pager button{border:1px solid #dce5dd;border-radius:11px;background:#fff;color:#315744;padding:9px 13px;font-size:11px}
.study-verse-pager button:disabled{opacity:.35}
@media(max-width:520px){.study-book-cover{padding:16px}.study-book-title-row h2{font-size:24px}.study-book-facts{gap:7px}.study-book-facts>div{padding:10px}.study-workspace-heading{align-items:stretch;flex-direction:column}.study-workspace-heading label{flex:auto}.study-chapter-structure{grid-template-columns:1fr}.study-word-grid{grid-template-columns:1fr}.study-verse-detail-head{align-items:flex-start}.study-book-actions button{flex:1 1 120px}}

.study-library{display:grid;gap:12px;min-width:0}
.study-library-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px;border:1px solid #dce5dc;border-radius:20px;background:linear-gradient(135deg,#f4f7f1,#fffaf0)}
.study-library-head h2{margin:5px 0;color:#203d31;font-size:20px}
.study-library-head p{margin:0;color:#6e7b72;font-size:11px;line-height:1.8}
.study-library-mark{flex:0 0 58px;width:58px;height:58px;display:grid;place-content:center;border-radius:18px;background:#173c2c;color:#f7f2e6;text-align:center;font-size:12px;line-height:1.5;font-weight:800}
.study-library-tools{display:grid;grid-template-columns:minmax(0,1fr) 130px;gap:8px}
.study-library-tools label{display:grid;gap:5px;color:#738078;font-size:10px}
.study-library-tools input,.study-library-tools select{width:100%;min-width:0;min-height:43px;padding:9px 11px;border:1px solid #d8e1d9;border-radius:12px;background:#fff;color:#294b3b}
.study-library-count{font-size:10px;color:#839087;padding:0 3px}
.study-library-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.study-library-book{min-width:0;display:flex;flex-direction:column;align-items:stretch;gap:7px;padding:11px;border:1px solid #e0e7e1;border-radius:14px;background:#fff;text-align:right;box-shadow:0 2px 8px rgba(30,55,40,.03)}
.study-library-book.active{border-color:#8eaa96;background:#f0f6f0;box-shadow:0 0 0 2px rgba(49,87,68,.08)}
.study-library-book-top{display:flex;justify-content:space-between;gap:4px;color:#8a958d;font-size:9px}
.study-library-book strong{color:#294b3b;font-size:13px;line-height:1.5}
.study-library-book>span:last-child{color:#7a877e;font-size:9px;line-height:1.4}
.study-library-detail{scroll-margin-top:90px;min-width:0}
@media(min-width:620px){.study-library-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:520px){.study-library-tools{grid-template-columns:minmax(0,1fr) 112px}.study-library-head{padding:14px}.study-library-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.study-library-book{padding:10px}}

.study-word-language{display:inline-block;margin-bottom:5px;padding:3px 7px;border-radius:99px;background:#edf3ee;color:#718075;font-size:9px}
.study-word-occurrences{margin-top:7px;padding-top:7px;border-top:1px solid #e7ece7;color:#718078;font-size:9px;line-height:1.7}
.study-word-occurrences b{color:#45614f}

/* Unified presentation for all secondary study screens */
#studyPanel>.card{min-width:0;padding:16px;border:1px solid #dfe7df;border-radius:20px;background:linear-gradient(180deg,#fff 0%,#fbfcfa 100%);box-shadow:0 5px 18px rgba(28,54,39,.045)}
#studyPanel>.card>.eyebrow{display:inline-flex;margin-bottom:5px;padding:5px 9px;border:1px solid #e4eadf;border-radius:99px;background:#f3f7f0;color:#92713c;font-size:10px;font-weight:800}
#studyPanel>.card>h2{margin:2px 0 8px;color:#203d31;font-size:20px;line-height:1.5}
#studyPanel>.card>.note{margin:0 0 12px;color:#718078;font-size:11px;line-height:1.9}
#studyPanel>.card>.study-search{display:flex;gap:8px;align-items:stretch;margin:12px 0}
#studyPanel>.card>.study-search input{flex:1;min-width:0;min-height:45px;padding:10px 12px;border:1px solid #d9e2da;border-radius:13px;background:#fff;color:#294b3b;font-size:13px}
#studyPanel>.card>.study-search button{min-width:76px;border-radius:13px}
#studyPanel .study-grid{gap:10px}
#studyPanel .study-grid>.study-card{min-width:0;border:1px solid #e1e8e2;border-radius:16px;background:#fff;box-shadow:0 3px 10px rgba(29,57,41,.035)}
#studyPanel .study-card h3{color:#294b3b;font-size:14px;line-height:1.6}
#studyPanel .study-card p{color:#586a5f;font-size:12px;line-height:1.9}
#studyPanel .study-stat{display:flex;align-items:center;gap:12px;margin:5px 0;padding:12px;border:1px solid #e3e9e3;border-radius:13px;background:#f8faf7}
#studyPanel .study-stat span{color:#65746a;font-size:11px}
#studyPanel .study-stat b{color:#244b37;font-size:14px}
#studyPanel .study-map{border:1px solid #dfe7df;border-radius:17px;background:linear-gradient(180deg,#fff,#f8faf7);box-shadow:0 3px 12px rgba(29,57,41,.035)}
#studyPanel .study-map h3{margin:0 0 8px;color:#294b3b;font-size:14px}
#studyPanel .study-map svg{border:1px solid #e6ece6;background:#f4f7f3}
#studyPanel .study-map .note{color:#728077;font-size:11px;line-height:1.8}
#studyPanel .study-actions button,#studyPanel .study-ref{border-radius:11px}
#studyPanel .study-chip{border:1px solid #dce7de;background:#f0f5f0;color:#315744}
#studyPanel .study-empty{border:1px dashed #cbd8cd;background:#fafcf9;color:#718078;font-size:12px;line-height:1.8}
#studyPanel .study-progress{margin:9px 0 13px;background:#e8eee8}
#studyPanel .study-progress i{background:linear-gradient(90deg,#315744,#8aa78f)}
.study-book-actions [data-study-jump="library"]{background:#f8faf7;color:#45604f;border-color:#d9e3db}
@media(max-width:520px){
 #studyPanel>.card{padding:13px;border-radius:17px}
 #studyPanel>.card>.study-search{flex-direction:column}
 #studyPanel>.card>.study-search button{width:100%}
 #studyPanel .study-stat{padding:10px}
 #studyPanel .study-map{padding:10px}
}
/* Study verse text and strict mobile containment */
#study,#studyPanel,.study-verse-workspace,.study-verse-detail,.study-verse-tab-content,.study-word-grid,.study-word-card,.study-text-line{box-sizing:border-box;min-width:0;max-width:100%}
#study{width:100%;overflow-x:hidden}
#studyPanel{width:100%;overflow-x:hidden}
.study-verse-workspace{width:100%;overflow-x:hidden}
.study-workspace-heading{display:grid;grid-template-columns:minmax(0,1fr) minmax(90px,112px);align-items:end;gap:8px}
.study-workspace-heading>div,.study-workspace-heading label{min-width:0;max-width:100%}
.study-verse-detail{width:100%;max-width:100%;overflow:hidden}
.study-verse-detail-head{min-width:0;max-width:100%;flex-wrap:wrap}
.study-verse-detail-head>div{min-width:0;max-width:100%}
.study-verse-texts{display:grid;gap:0;padding:0 14px 12px;border-bottom:1px solid #edf0ed;min-width:0;max-width:100%}
.study-text-line{min-width:0;max-width:100%;padding:9px 0;border-top:1px solid #eef1ed}
.study-text-line:first-child{border-top:0}
.study-text-line b{display:block;margin-bottom:5px;color:#92713c;font-size:11px}
.study-text-line p{margin:0;max-width:100%;white-space:normal;overflow-wrap:anywhere;word-break:normal;line-height:1.9;color:#334d3e;font-size:14px}
.study-text-line p[lang="he"],.study-text-line p[lang="grc"],.study-text-line p[lang="cop"]{font-size:17px;text-align:left;unicode-bidi:plaintext}
.study-verse-tabs{max-width:100%;min-width:0}
.study-verse-tab-content{padding:12px;overflow-wrap:anywhere}
.study-word-intro,.study-word-count{margin:0 0 10px;color:#65736a;font-size:11px;line-height:1.8}
.study-word-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;width:100%}
.study-word-card{width:100%;overflow:hidden;overflow-wrap:anywhere}
.study-word-original{max-width:100%;white-space:normal;word-break:break-word}
.study-word-card p,.study-word-card small{display:block;overflow-wrap:anywhere;word-break:normal;line-height:1.8}
.study-word-missing{color:#8a6b35!important;font-size:11px!important}
.study-word-language{display:block;color:#758078;font-size:10px;margin-bottom:4px}
.study-word-loading{padding:16px;text-align:center;color:#718078;font-size:12px}
.study-word-count{margin:0 0 8px}
.study-verse-pager{min-width:0;max-width:100%;flex-wrap:wrap}
.study-verse-pager button{min-width:0;max-width:100%}
@media(max-width:520px){
 #study{padding-left:0!important;padding-right:0!important}
 #studyPanel>.card{min-width:0;max-width:100%;padding:10px!important}
 .study-workspace-heading{grid-template-columns:minmax(0,1fr) 92px;padding:12px;gap:7px}
 .study-workspace-heading h3{font-size:16px}
 .study-verse-detail-head{padding:12px 11px 9px}
 .study-verse-detail-head h3{font-size:17px}
 .study-open-reader{padding:8px 9px;font-size:10px}
 .study-verse-texts{padding-left:11px;padding-right:11px}
 .study-verse-tab-content{padding:10px}
 .study-verse-tabs{padding-left:9px;padding-right:9px}
 .study-verse-pager{padding:10px}
 .study-verse-pager button{flex:1 1 120px}
}


/* Compact verse study and mobile width containment */
#bookDetail:has(.study-verse-workspace),#bookDetail:has(.study-verse-workspace) .study-verse-workspace,
#bookDetail:has(.study-verse-workspace) .study-verse-detail,
#bookDetail:has(.study-verse-workspace) .study-verse-tab-content,
#bookDetail:has(.study-verse-workspace) [data-verse-study-results]{
 width:100%;max-width:100%;min-width:0;box-sizing:border-box;
}
#bookDetail:has(.study-verse-workspace){overflow-x:clip;min-width:0;max-width:100%}
#bookDetail:has(.study-verse-workspace) *{box-sizing:border-box;min-width:0}
#bookDetail:has(.study-verse-workspace) .study-verse-workspace,
#bookDetail:has(.study-verse-workspace) .study-verse-detail,
#bookDetail:has(.study-verse-workspace) .study-verse-tab-content{overflow-wrap:anywhere}
.study-chapter-overview{padding:0!important;overflow:hidden}
.study-chapter-overview>summary{display:flex;align-items:center;justify-content:space-between;gap:8px;list-style:none;cursor:pointer;padding:10px 12px;color:#315744;font-size:11px;font-weight:800}
.study-chapter-overview>summary::-webkit-details-marker,.study-translation>summary::-webkit-details-marker{display:none}
.study-chapter-overview>summary:after{content:"＋";color:#92713c}
.study-chapter-overview[open]>summary:after{content:"－"}
.study-overview-hint{margin-inline-start:auto;color:#8b968d;font-size:9px;font-weight:500}
.study-overview-content{display:grid;gap:9px;padding:0 11px 11px}
.study-translation{border-top:1px solid #eef1ed;padding:0}
.study-translation>summary{display:flex;align-items:center;justify-content:space-between;gap:8px;cursor:pointer;list-style:none;padding:8px 0;color:#315744;font-size:10px}
.study-translation>summary span{color:#89948c;font-size:9px}
.study-translation[open]>summary span{display:none}
.study-translation>p{margin:0 0 9px;max-width:100%;overflow-wrap:anywhere;line-height:1.75;color:#334d3e;font-size:13px}
.study-translation>p[lang="he"],.study-translation>p[lang="grc"],.study-translation>p[lang="cop"]{font-size:16px;text-align:start;unicode-bidi:plaintext}
.study-word-groups{display:grid;gap:9px}
.study-word-group{padding:9px;border:1px solid #e5ebe5;border-radius:12px;background:#fbfcfa;min-width:0}
.study-word-group h4{display:flex;justify-content:space-between;gap:8px;margin:0 0 7px;color:#45604f;font-size:10px}
.study-word-group h4 span{color:#8a968d;font-weight:500}
.study-word-chips{display:flex;flex-wrap:wrap;gap:5px;max-height:126px;overflow:auto;overscroll-behavior:contain;padding:1px}
.study-word-chip{max-width:100%;min-width:0;border:1px solid #dce6dd;border-radius:8px;background:#fff;color:#294b3b;padding:5px 8px;font-size:12px;overflow-wrap:anywhere}
.study-word-chip.active{background:#e8f0e9;border-color:#8eaa96;color:#173c2c;font-weight:800}
.study-word-detail{margin-top:9px;padding:11px;border:1px solid #dce6dd;border-radius:13px;background:#f7faf6;min-width:0;overflow-wrap:anywhere}
.study-word-detail-head{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:7px}
.study-word-detail .study-word-original{font-size:21px}
.study-word-detail p{margin:5px 0;color:#41594a;font-size:11px;line-height:1.8;overflow-wrap:anywhere}
.study-word-detail small{display:block;margin-top:5px;color:#748077;font-size:9px;line-height:1.7}
.study-word-context-missing{color:#8a6b35!important}
@media(max-width:520px){
 #bookDetail:has(.study-verse-workspace){padding-left:0!important;padding-right:0!important}
 #bookDetail:has(.study-verse-workspace) .study-verse-workspace{padding-left:0;padding-right:0}
 .study-chapter-overview{border-radius:12px}
 .study-verse-picker{max-width:100%;overscroll-behavior-x:contain}
 .study-verse-tabs{overscroll-behavior-x:contain}
 .study-word-chips{max-height:108px}
 .study-word-detail{padding:9px}
}

/* Cascading Bible location picker and balanced mobile gutters */
#study{box-sizing:border-box;width:100%;max-width:100%;padding-inline:14px!important}
#studyPanel{box-sizing:border-box;width:100%;max-width:100%;min-width:0}
.study-location-shell{margin:8px 0 14px;padding:16px;border:1px solid #dce7dd;border-radius:20px;background:radial-gradient(circle at 95% 0%,rgba(205,224,207,.55),transparent 38%),linear-gradient(145deg,#fff 0%,#f6f9f5 100%);box-shadow:0 8px 22px rgba(31,62,43,.055);min-width:0}
.study-location-eyebrow{margin-bottom:10px;color:#8b754c;font-size:10px;font-weight:800;letter-spacing:.04em}
.study-location-current{display:flex;align-items:center;justify-content:space-between;gap:12px;min-width:0}
.study-location-copy{display:grid;gap:4px;min-width:0}
.study-location-copy>span{color:#7a887d;font-size:10px}
.study-location-copy strong{color:#203e30;font-size:17px;line-height:1.5;overflow-wrap:anywhere}
.study-location-copy small{color:#7d8a80;font-size:10px;line-height:1.6}
.study-location-change{display:flex;align-items:center;gap:8px;flex:0 0 auto;padding:10px 12px;border:1px solid #d4e1d5;border-radius:13px;background:#edf4ed;color:#244b36;font-size:11px;font-weight:800}
.study-location-change b{font-size:16px}
.study-location-tip{display:flex;align-items:center;gap:8px;margin-top:13px;padding-top:11px;border-top:1px solid #e7eee7;color:#758378;font-size:10px;line-height:1.7}
.study-location-tip-mark{display:grid;place-items:center;width:21px;height:21px;flex:0 0 21px;border-radius:7px;background:#e9f1e8;color:#8b754c}
.study-location-dialog{width:min(440px,calc(100% - 28px));max-width:calc(100% - 28px);max-height:min(88dvh,720px);padding:0;border:1px solid #d9e4da;border-radius:22px;background:#f9fbf8;color:#294637;box-shadow:0 24px 80px rgba(15,35,23,.25);overflow:auto}
.study-location-dialog::backdrop{background:rgba(15,30,21,.48);backdrop-filter:blur(3px)}
.study-location-dialog-card{padding:17px}
.study-location-dialog-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:15px}
.study-location-dialog-head h3{margin:3px 0 4px;color:#203e30;font-size:19px}
.study-location-dialog-head p{margin:0;color:#7b887e;font-size:11px;line-height:1.7}
.study-location-close{width:34px;height:34px;flex:0 0 34px;border:1px solid #e1e8e1;border-radius:11px;background:#fff;color:#52675a;font-size:23px;line-height:1}
.study-location-fields{display:grid;gap:11px}
.study-location-fields label{display:grid;gap:6px;min-width:0}
.study-location-fields label>span{color:#536b5a;font-size:11px;font-weight:800}
.study-location-fields select{width:100%;min-width:0;min-height:45px;padding:9px 12px;border:1px solid #d8e3d9;border-radius:12px;background:#fff;color:#244634;font:inherit;font-size:13px}
.study-location-preview{display:grid;gap:4px;margin-top:14px;padding:12px;border:1px solid #dce8dc;border-radius:13px;background:#eef5ed}
.study-location-preview span{color:#758579;font-size:10px}
.study-location-preview strong{color:#244b36;font-size:14px}
.study-location-preview small{color:#7d8a80;font-size:10px}
.study-location-dialog-actions{display:flex;gap:8px;margin-top:15px}
.study-location-dialog-actions button{flex:1;min-height:43px;height:43px;margin-top:0;border-radius:12px;display:flex;align-items:center;justify-content:center;line-height:1.2;padding-top:0;padding-bottom:0}
.study-library-detail{min-width:0;max-width:100%;margin-top:8px}
@media(max-width:520px){
 #study{padding-inline:11px!important}
 #studyPanel{padding-inline:0!important}
 .study-location-shell{margin:6px 0 12px;padding:13px;border-radius:17px}
 .study-location-copy strong{font-size:15px}
 .study-location-change{padding:9px 10px}
 .study-location-dialog{width:calc(100% - 22px);max-width:calc(100% - 22px);border-radius:19px}
 .study-location-dialog-card{padding:14px}
}

.study-translation-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;min-width:0;width:100%;padding:0 10px 12px}
.study-translation-card{min-width:0;max-width:100%;padding:9px 7px;border:1px solid #e0e8e0;border-radius:12px;background:linear-gradient(160deg,#fff,#f7faf6);overflow:hidden}
.study-translation-card>b{display:block;margin-bottom:7px;color:#8a6b35;font-size:10px;text-align:center}
.study-translation-card>p{margin:0;color:#294b3b;font-size:12px;line-height:1.9;overflow-wrap:anywhere;word-break:normal}
.study-translation-card>p[lang="he"],.study-translation-card>p[lang="grc"],.study-translation-card>p[lang="cop"]{font-size:14px;text-align:start;unicode-bidi:plaintext}
.study-word-groups-comparison{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.study-word-groups-comparison .study-word-group{padding:7px;border-radius:11px}
.study-word-groups-comparison .study-word-group h4{font-size:10px;display:block}
.study-word-groups-comparison .study-word-group h4 span{display:block;margin-top:3px;font-size:9px}
.study-word-groups-comparison .study-word-chips{max-height:220px;gap:4px}
.study-word-groups-comparison .study-word-chip{padding:5px 6px;font-size:12px}
.study-word-detail{border-color:#d7e3d8;background:linear-gradient(145deg,#f7faf6,#fff)}
.study-word-detail .study-word-original{font-size:23px}
@media(max-width:520px){.study-translation-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;padding-inline:7px}.study-translation-card{padding:8px 5px}.study-translation-card>p{font-size:11px;line-height:1.8}.study-translation-card>p[lang="he"],.study-translation-card>p[lang="grc"],.study-translation-card>p[lang="cop"]{font-size:12px}.study-word-groups-comparison{grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}.study-word-groups-comparison .study-word-group{padding:6px}.study-word-groups-comparison .study-word-chips{max-height:190px}.study-word-groups-comparison .study-word-chip{font-size:11px;padding:5px 4px}}
.study-book-main-nav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:14px 0;padding:0}
.study-book-main-nav button{position:relative;display:grid;grid-template-columns:34px minmax(0,1fr);grid-template-rows:auto auto;align-items:center;column-gap:9px;min-width:0;min-height:76px;padding:12px;border:1px solid #dce5dd;border-radius:17px;background:linear-gradient(145deg,#fff,#f5f8f4);text-align:right;box-shadow:0 4px 14px rgba(31,57,42,.045)}
.study-book-main-nav button.active{border-color:#315748;background:linear-gradient(145deg,#315748,#203f33);box-shadow:0 7px 17px rgba(38,59,53,.15)}
.study-book-main-nav button strong{align-self:end;color:#294b3b;font-size:13px}
.study-book-main-nav button small{align-self:start;color:#77847c;font-size:10px;line-height:1.5}
.study-book-main-nav button.active strong,.study-book-main-nav button.active small{color:#fff}
.study-main-icon{grid-row:1/3;display:grid;place-items:center;width:34px;height:34px;border-radius:11px;background:#edf3ee;color:#315748;font-size:12px;font-weight:800}
.study-book-main-nav button.active .study-main-icon{background:rgba(255,255,255,.17);color:#fff}
.study-book-main-screen[hidden],.study-book-subscreen[hidden]{display:none!important}
.study-book-subnav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:10px 0 12px}
.study-book-subnav button{display:flex;flex-direction:column;align-items:flex-start;gap:3px;min-width:0;padding:10px 11px;border:1px solid #e0e7e1;border-radius:13px;background:#fbfcf9;text-align:right}
.study-book-subnav button strong{color:#315744;font-size:11px}
.study-book-subnav button small{color:#7b877f;font-size:9px;line-height:1.4}
.study-book-subnav button.active{border-color:#b6cabb;background:#eaf1eb;box-shadow:inset 0 0 0 1px rgba(49,87,72,.06)}
.study-book-subscreen{display:grid;gap:9px;min-width:0}
.study-book-subscreen .canonical-study-section{margin:0}
@media(min-width:560px){.study-book-subnav{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:380px){.study-book-main-nav button{padding:10px 8px;column-gap:6px}.study-book-main-nav button small{font-size:9px}.study-book-subnav{gap:6px}.study-book-subnav button{padding:9px}}
`;document.head.appendChild(st)}showStudyHome();}
function setStudyScreenMode(home){const hero=document.getElementById('rehlaStudyCenter');const p=document.getElementById('studyPanel');if(hero)hero.hidden=!home;if(p)p.classList.toggle('study-full-screen',!home)}
function showStudyHome(){setStudyScreenMode(true);const p=document.getElementById('studyPanel');if(!p)return;p.innerHTML='<section class="study-center-menu"><button type="button" class="study-center-menu-card" data-study-home="daily"><span class="study-menu-icon">01</span><span><b>قراءة اليوم من رحلتك</b><small>القراءة والسؤال والخطوة والصلاة</small></span><i>›</i></button><button type="button" class="study-center-menu-card" data-study-home="library"><span class="study-menu-icon">02</span><span><b>مكتبة رِحلة</b><small>الأسفار والبحث والقاموس والموضوعات والخرائط والإحصائيات ومسيرتي</small></span><i>›</i></button></section>';p.querySelector('[data-study-home="daily"]').onclick=showDailyScreen;p.querySelector('[data-study-home="library"]').onclick=showLibraryScreen}
function openLibraryChildScreen(title,subtitle,renderer){
 setStudyScreenMode(false);
 const current=document.getElementById('studyPanel');
 if(!current)return;
 const host=current.cloneNode(false);
 host.id='studyPanel';
 current.replaceWith(host);
 const finish=()=>{
  const contentNodes=[...host.childNodes];
  host.innerHTML='<div class="study-screen-head study-library-child-head"><button type="button" class="study-back-button" data-library-back>‹ مكتبة رِحلة</button><div><span class="study-section-kicker">مكتبة رِحلة</span><h2>'+esc(title)+'</h2><p>'+esc(subtitle)+'</p></div></div>';
  const content=document.createElement('div');
  content.className='study-library-child-content';
  contentNodes.forEach(node=>content.appendChild(node));
  host.appendChild(content);
  host.querySelector('[data-library-back]').onclick=showLibraryScreen;
 };
 try{
  const result=renderer();
  if(result&&typeof result.then==='function'){
   result.then(finish).catch(error=>{
    console.error('Rehla library child screen failed',error);
    host.innerHTML='<div class="study-card"><h2>تعذر تحميل هذه المساحة</h2><p class="note">يمكنك العودة إلى مكتبة رِحلة والمحاولة مرة أخرى.</p></div>';
    host.querySelector('[data-library-back]')?.addEventListener('click',showLibraryScreen);
   });
  }else finish();
 }catch(error){
  console.error('Rehla library child screen failed',error);
  host.innerHTML='<div class="study-card"><h2>تعذر تحميل هذه المساحة</h2><p class="note">يمكنك العودة إلى مكتبة رِحلة والمحاولة مرة أخرى.</p></div>';
 }
}
function showDailyScreen(){setStudyScreenMode(false);const p=document.getElementById('studyPanel');p.innerHTML='<div class="study-screen-head"><button type="button" class="study-back-button" data-study-back>‹ مركز الدراسة</button><div><span class="study-section-kicker">01 · رِحلة اليوم</span><h2>قراءة اليوم من رحلتك</h2><p>محتوى محطتك الحالية في شاشة مستقلة.</p></div></div><div id="studyDaily" class="study-daily-card study-daily-screen-card"></div>';renderDaily();p.querySelector('[data-study-back]').onclick=showStudyHome}
function renderPilotBookStudy(bookId,host,textHost){
 if(!host)return;
 const code=canonicalStudyAliases[bookId]||bookId;
 host.innerHTML='<div class="study-empty">جاري تحميل وحدات الدراسة المرتبطة بهذا السفر...</div>';
 if(!pilotStudyModulePromise)pilotStudyModulePromise=import('./study/pilots/index.js');
 Promise.all([
  pilotStudyModulePromise,
  import('./study/methodology.js'),
  import('./study/sources.js'),
  code==='PSA'?import('./study/pilots/psalm23-research.js'):Promise.resolve(null)
 ]).then(([mod,methodology,sourceModule,researchModule])=>{
  const researchReport=researchModule?.PSALM_23_RESEARCH_REPORT;
  if(!host.isConnected||host.closest('#bookDetail')?.dataset.bookId!==bookId)return;
  const entries=Object.values(mod.REHLA_STUDY_PILOTS||{}).filter(pilot=>(canonicalStudyAliases[pilot.bookCode]||pilot.bookCode)===code);
  const sourceRegistry=new Map((sourceModule.REHLA_SOURCE_REGISTRY||[]).map(source=>[source.id,source]));
  if(!entries.length&&!researchReport){
   window.rehlaSyncIntegratedStudyAvailability?.('sections',[]);
   host.innerHTML='<div class="study-empty">لم تُضف وحدات تعليمية لهذا السفر بعد. ستظهر هنا عند إعدادها ومراجعتها.</div>';
   return;
  }
  const statusLabel=status=>({
   'source-checked-not-approved':'قيد المراجعة التحريرية',
   'lexical-and-context-sources-checked-not-approved':'مراجعة المصادر مكتملة · المحتوى غير معتمد',
   'lexical-liturgical-sources-checked-not-approved':'مراجعة المصادر مكتملة · المحتوى غير معتمد',
   'draft-needs-source-review':'مسودة تحتاج مراجعة مصادر',
   'draft-needs-lexical-and-patristic-review':'تحتاج مراجعة لغوية وآبائية'
  }[status]||'مسودة تعليمية قيد المراجعة');
  const refLabel=unit=>{
   const r=unit.reference||{};
   if(r.masoretic||r.septuagint||r.bohairic)return [r.masoretic,r.septuagint,r.bohairic].filter(Boolean).join(' · ');
   if(r.chapterStart)return (unit.bookCode==='MAT'?'متى ':'')+r.chapterStart+':'+(r.verseStart||1)+(r.chapterEnd===r.chapterStart&&r.verseEnd?'-'+r.verseEnd:'');
   return 'موضع الدراسة مسجل في بيانات الوحدة';
  };
  const sourceLink=source=>{
   const registered=sourceRegistry.get(source.sourceId||source.id);
   const href=source.url||registered?.url||(source.path?'./'+String(source.path).replace(/^bible\//,''):'');
   const label=source.title||source.name||registered?.name||source.sourceId||'مرجع';
   if(!href)return '<span>'+esc(label)+'</span>';
   const external=/^https?:\/\//i.test(href);
   return '<a href="'+esc(href)+'" '+(external?'target="_blank" rel="noopener noreferrer"':'')+'>'+esc(label)+'</a>';
  };
  const renderValue=value=>{
   if(value===null||value===undefined||value==='')return '';
   if(Array.isArray(value)){const rows=value.map(renderValue).filter(Boolean);return rows.length?'<ul class="pilot-research-list">'+rows.map(row=>'<li>'+row+'</li>').join('')+'</ul>':'';}
   if(typeof value==='object')return Object.entries(value).map(([key,val])=>{const rendered=renderValue(val);return rendered?'<div class="study-detail-subsection"><strong>'+esc(key)+'</strong>'+rendered+'</div>':''}).join('');
   return '<p>'+esc(String(value))+'</p>';
  };
  const renderReportSection=(section,index)=>{
   let body=(section.paragraphs||[]).map(p=>'<p>'+esc(p)+'</p>').join('');
   if(section.table){
    const t=section.table;
    body+='<div class="pilot-research-table-wrap"><table class="pilot-research-table"><thead><tr>'+t.headers.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+t.rows.map(row=>'<tr>'+row.map(cell=>'<td>'+esc(cell)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
   }
   if(section.subsections)body+=section.subsections.map(sub=>'<article class="pilot-research-subsection"><h4>'+esc(sub.title)+'</h4>'+(sub.paragraphs||[]).map(p=>'<p>'+esc(p)+'</p>').join('')+(sub.bullets?.length?'<ul class="pilot-research-list">'+sub.bullets.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')+'</article>').join('');
   if(section.sources)body+='<div class="pilot-research-sources">'+section.sources.map(source=>'<article><strong>'+esc(source.label||source.sourceId||'مرجع')+'</strong>'+(source.locator?'<p>'+esc(source.locator)+'</p>':'')+'<p>'+sourceLink(source)+'</p></article>').join('')+'</div>';
   if(section.note)body+='<div class="pilot-research-note">'+esc(section.note)+'</div>';
   return '<details class="pilot-research-section" data-research-section="'+esc(section.id||('section-'+index))+'"><summary>'+esc(section.title)+'</summary><div class="pilot-research-body">'+body+'</div></details>';
  };
  const reportStageMap={
   scope:'comparison',numbering:'comparison',comparison:'comparison',
   language:'language',lexicon:'lexicon',
   structure:'context',context:'context',
   exegesis:'exegesis',theology:'theology',patristic:'patristic',
   reflection:'application',conclusion:'application',
   sources:'sources',review:'sources'
  };
  const renderResearchReport=(report,mode='research')=>{
   if(!document.getElementById('rehla-psalm-research-style')){
    const style=document.createElement('style');style.id='rehla-psalm-research-style';
    style.textContent='.pilot-research-report{display:grid;gap:12px;margin:14px 0}.pilot-research-head{padding:15px;border:1px solid #d8e4da;border-radius:17px;background:linear-gradient(145deg,#f7faf6,#fff)}.pilot-research-head h3{margin:5px 0;color:#234936}.pilot-research-head p{margin:4px 0;color:#68776e;font-size:12px;line-height:1.8}.pilot-research-section{border:1px solid #dce5dd;border-radius:15px;background:#fff;overflow:hidden}.pilot-research-section>summary{padding:13px 14px;cursor:pointer;color:#254a37;font-weight:800;list-style:none}.pilot-research-section>summary::-webkit-details-marker{display:none}.pilot-research-section>summary:after{content:"＋";float:left;color:#688071}.pilot-research-section[open]>summary:after{content:"−"}.pilot-research-body{padding:0 13px 14px;min-width:0}.pilot-research-body p{font-size:13px;line-height:2;margin:9px 0;color:#35443a}.pilot-research-table-wrap{width:100%;overflow-x:auto;border:1px solid #e3e9e3;border-radius:11px;margin:11px 0;overscroll-behavior-inline:contain}.pilot-research-table{width:100%;min-width:620px;border-collapse:collapse;font-size:12px;line-height:1.8}.pilot-research-table th,.pilot-research-table td{padding:9px 10px;text-align:right;vertical-align:top;border-bottom:1px solid #e7ece7}.pilot-research-table th{background:#eff4ef;color:#294b39;white-space:nowrap}.pilot-research-table tr:last-child td{border-bottom:0}.pilot-research-subsection{margin:12px 0;padding:12px;border:1px solid #e5ebe5;border-radius:12px;background:#fbfcfa}.pilot-research-subsection h4{margin:0 0 7px;color:#315744;font-size:13px}.pilot-research-list{padding-right:20px;margin:8px 0;line-height:2;font-size:13px}.pilot-research-note{padding:10px 12px;border-right:3px solid #77927e;background:#f4f7f3;border-radius:8px;color:#536357;font-size:12px;line-height:1.9;margin-top:10px}.pilot-research-sources{display:grid;gap:9px}.pilot-research-sources article{padding:10px;border:1px solid #e5ebe5;border-radius:10px}.pilot-research-sources strong{font-size:12px;color:#2d503d}.pilot-research-sources p{margin:4px 0;font-size:11px}.pilot-research-sources a{color:#315f49;text-decoration:underline;overflow-wrap:anywhere}.pilot-research-status{display:inline-block;padding:5px 9px;border-radius:20px;background:#eef3ee;color:#49634f;font-size:11px;margin-top:6px}.pilot-research-stage-panel[hidden]{display:none!important}@media(max-width:520px){.pilot-research-table{font-size:11px}.pilot-research-table th,.pilot-research-table td{padding:8px}.pilot-research-body p{font-size:12px}}';
    document.head.appendChild(style);
   }
   const allowed=mode==='text'?new Set(['comparison','language','lexicon']):new Set(['context','exegesis','theology','patristic','application','sources']);
   const grouped=methodology.REHLA_STUDY_STAGES.filter(stage=>allowed.has(stage.id)).map(stage=>({
    stage,
    sections:(report.sections||[]).filter(section=>reportStageMap[section.id]===stage.id)
   })).filter(group=>group.sections.length);
   const firstStage=grouped[0]?.stage.id||'';
   const tabs='<nav class="study-verse-tabs pilot-standard-tabs" aria-label="مراحل الدراسة الموحدة">'+grouped.map((group,index)=>'<button type="button" data-research-stage="'+group.stage.id+'" class="'+(index===0?'active':'')+'">'+group.stage.label+'</button>').join('')+'</nav>';
   const panels=grouped.map((group,index)=>'<section class="pilot-research-stage-panel study-verse-tab-content" data-research-stage-panel="'+group.stage.id+'" '+(index===0?'':'hidden')+'>'+group.sections.map(renderReportSection).join('')+'</section>').join('');
   const heading=mode==='text'?'مختبر النص واللغة':esc(report.title);
   const kicker=mode==='text'?'النصوص والمقارنة والتحليل':'التفسير والسياق والقراءة الكنسية';
   const description=mode==='text'?'مقارنة الشواهد، وتحليل اللغة، والمعجم.':'السياق والتفسير والربط الكتابي والقراءة الآبائية والتطبيق والمراجع.';
   return '<section class="pilot-research-report" data-research-mode="'+mode+'"><header class="pilot-research-head"><span class="study-section-kicker">'+kicker+'</span><h3>'+heading+'</h3><p>'+description+(mode==='research'?' · '+esc(report.subtitle||''):'')+'</p><span class="pilot-research-status">'+esc(report.status||'قيد المراجعة')+'</span></header>'+tabs+panels+'</section>';
  };
  const renderLayers=(owner,unitId)=>{
   const stages=methodology.getAvailableVerseStudyStages(owner).filter(stage=>stage.id!=='text');
   const application=typeof owner.application==='string'?{action:owner.application}:owner.application||{};
   const contentFor=stageId=>{
    const payload=methodology.getStudyStageContent(owner,{},stageId);
    if(stageId==='comparison')return section('المقارنة النصية والترجمات',payload.variants)+section('ملاحظات الترجمات',payload.translations);
    if(stageId==='language')return section('التحليل اللغوي والصرفي',payload.analysis)+section('الكلمات الأصلية',payload.terms);
    if(stageId==='lexicon')return section('المداخل المعجمية',payload.entries);
    if(stageId==='context')return section('الملاحظة النصية',payload.observation)+section('السياق والبناء الأدبي',payload.literary)+section('الخلفية',payload.background)+section('تقسيم الوحدة',payload.structure);
    if(stageId==='exegesis')return section('خلاصة الوحدة',payload.summary)+section('المعنى والتفسير',payload.meaning)+section('ملاحظات تفسيرية',payload.interpretiveNotes);
    if(stageId==='theology')return section('الدلالة اللاهوتية',payload.theology)+section('الشواهد والروابط الكتابية',payload.crossReferences);
    if(stageId==='patristic')return section('التفسير الآبائي والكنسي',payload.interpretation);
    if(stageId==='application')return section('التأمل',payload.reflection)+section('سؤال للتأمل',payload.prompt)+section('خطوة عملية',payload.action)+section('الصلاة',payload.prayer);
    if(stageId==='sources'){
     const cards=(payload.records||[]).map(source=>{
      const registered=sourceRegistry.get(source.sourceId||source.id);
      const name=source.name||registered?.name||source.sourceId||'مرجع';
      return '<article class="study-source-card"><strong>'+esc(name)+'</strong>'+(source.scope?'<p>'+esc(source.scope)+'</p>':'')+(source.locator?'<p>'+esc(source.locator)+'</p>':'<p>الموضع التفصيلي غير مسجل في هذه الإحالة.</p>')+(source.status?'<p>'+esc(statusLabel(source.status))+'</p>':'')+'<p>'+sourceLink(source)+'</p></article>';
     }).join('');
     return (cards?'<section class="study-detail-section"><h4>المراجع ومواضعها</h4><div class="study-source-list pilot-study-sources">'+cards+'</div></section>':'')+section('حالة المراجعة',payload.review);
    }
    return '';
   };
   const section=(heading,value)=>{const rendered=renderValue(value);return rendered?'<section class="study-detail-section"><h4>'+heading+'</h4>'+rendered+'</section>':''};
   const key='pilot-layer-'+String(unitId).replace(/[^a-zA-Z0-9_-]/g,'-');
   if(!stages.length)return '';
   return '<nav class="study-verse-tabs pilot-standard-tabs" role="tablist" aria-label="مراحل الدراسة الموحدة">'+stages.map((stage,index)=>'<button type="button" role="tab" aria-selected="'+(index===0?'true':'false')+'" class="'+(index===0?'active':'')+'" data-pilot-layer="'+key+'" data-pilot-stage="'+stage.id+'" data-layer-index="'+index+'">'+stage.label+'</button>').join('')+'</nav>'+
    '<div class="pilot-study-layer-panels">'+stages.map((stage,index)=>'<section role="tabpanel" class="study-verse-tab-content" data-pilot-panel="'+key+'" data-layer-index="'+index+'" '+(index===0?'':'hidden')+'>'+contentFor(stage.id)+'</section>').join('')+'</div>';
  };
  const unitCard=(pilot,unit)=>{
   const r=unit.reference||{};
   const chapter=Number(r.chapterStart||String(r.masoretic||r.septuagint||'').match(/(\d+):/)?.[1]||1);
   const verse=Number(r.verseStart||0);
   const ref=pilot.bookCode==='MAT'?'مت '+chapter+(verse?':'+verse:''):'مز '+chapter;
   return '<details class="study-card pilot-study-unit"><summary><span class="study-chip">'+esc(refLabel(unit))+'</span><h3>'+esc(unit.title)+'</h3><small>'+esc(statusLabel(unit.review?.status||pilot.status))+'</small></summary>'+
    renderLayers(unit,unit.id)+
    (unit.review?.notes?'<p class="pilot-study-note">'+esc(unit.review.notes)+'</p>':'')+
    '<div class="study-actions"><button type="button" class="secondary" data-pilot-ref="'+esc(ref)+'">افتح موضع الدراسة في الكتاب</button></div>'+
    '<p class="pilot-study-note">هذه وحدة تعليمية قيد المراجعة، وليست تفسيرًا معتمدًا أو منشورًا نهائيًا.</p></details>';
  };
  const reportMarkup=researchReport?renderResearchReport(researchReport,'research'):'';
  host.innerHTML=entries.map(pilot=>'<section class="pilot-study-book"><header><div><span class="study-section-kicker">دراسة رِحلة · '+esc(pilot.bookCode||'')+'</span><h3>'+esc(pilot.title||'دراسة السفر')+'</h3><p>'+esc(pilot.scope||'')+'</p></div><span class="study-chip">'+esc(statusLabel(pilot.status))+'</span></header>'+
   (pilot.parallelNumbering?'<p class="study-note">الترقيم الموازي: '+esc(pilot.parallelNumbering.masoretic||'')+' · '+esc(pilot.parallelNumbering.septuagint||'')+' · '+esc(pilot.parallelNumbering.bohairicSource||'')+'</p>':'')+
   (code==='PSA'?'<div id="rehlaPsalm23ExperienceHost"></div>':'')+
   (pilot.introduction?'<details class="study-card pilot-study-intro"><summary><h3>مدخل الدراسة</h3><small>مدخل السفر ومنهج قراءة وحداته</small></summary>'+renderLayers(pilot.introduction,pilot.id+'-intro')+'</details>':'')+
   (researchReport?reportMarkup:'<div class="pilot-study-units">'+(pilot.units||[]).map(unit=>unitCard(pilot,unit)).join('')+'</div>')+'</section>').join('');
  if(!entries.length&&researchReport)host.innerHTML='<section class="pilot-study-book">'+reportMarkup+'</section>';
  if(code==='PSA'){
   const p23Host=host.querySelector('#rehlaPsalm23ExperienceHost');
   if(p23Host)import('./study/psalm23-experience.js?v=1').then(xp=>xp.mountPsalm23Experience?.(p23Host,{openRef})).catch(err=>console.warn('Rehla Psalm 23 experience unavailable',err));
  }
  const bindReportTabs=root=>{
   root?.querySelectorAll('[data-research-stage]').forEach(button=>button.addEventListener('click',()=>{
    const stage=button.dataset.researchStage,report=button.closest('.pilot-research-report');
    report?.querySelectorAll('[data-research-stage]').forEach(tab=>tab.classList.toggle('active',tab===button));
    report?.querySelectorAll('[data-research-stage-panel]').forEach(panel=>{panel.hidden=panel.dataset.researchStagePanel!==stage});
   }));
  };
  bindReportTabs(host);
  if(textHost&&researchReport){
   textHost.innerHTML=renderResearchReport(researchReport,'text');
   bindReportTabs(textHost);
   window.rehlaSyncIntegratedStudyAvailability?.('tabs',[...textHost.querySelectorAll('[data-research-stage]')].map(button=>button.dataset.researchStage));
  }
  const availableStages=[...host.querySelectorAll('[data-research-stage]')].map(button=>button.dataset.researchStage)
   .concat([...host.querySelectorAll('[data-pilot-stage]')].map(button=>button.dataset.pilotStage));
  window.rehlaSyncIntegratedStudyAvailability?.('sections',[...new Set(availableStages)]);
  host.querySelectorAll('[data-pilot-layer]').forEach(button=>button.addEventListener('click',()=>{
   const key=button.dataset.pilotLayer,index=button.dataset.layerIndex;
   host.querySelectorAll('[data-pilot-layer="'+key+'"]').forEach(tab=>{
    const active=tab.dataset.layerIndex===index;
    tab.classList.toggle('active',active);tab.setAttribute('aria-selected',active?'true':'false');
   });
   host.querySelectorAll('[data-pilot-panel="'+key+'"]').forEach(panel=>{panel.hidden=panel.dataset.layerIndex!==index});
  }));
  host.querySelectorAll('[data-pilot-ref]').forEach(button=>button.addEventListener('click',()=>openRef(button.dataset.pilotRef)));
 }).catch(error=>{
  console.error('Rehla book study units failed',error);
  if(host.isConnected)host.innerHTML='<div class="study-empty">تعذر تحميل وحدات الدراسة لهذا السفر. حاول تحديث الصفحة.</div>';
 });
}
function showLibraryScreen(){setStudyScreenMode(false);const p=document.getElementById('studyPanel');p.innerHTML='<div class="study-screen-head"><button type="button" class="study-back-button" data-study-back>‹ مركز الدراسة</button><div><span class="study-section-kicker">02 · مكتبة رِحلة</span><h2>مكتبة رِحلة</h2><p>اختر مساحة الدراسة التي تريد فتحها.</p></div></div><div class="study-library-grid"><button type="button" data-library-tab="books"><b>الأسفار</b><small>فهرس الكتاب</small></button><button type="button" data-library-tab="search"><b>بحث</b><small>ابحث في المكتبة</small></button><button type="button" data-library-tab="dictionary"><b>القاموس</b><small>الكلمات والمعاني</small></button><button type="button" data-library-tab="languages"><b>اللغات الأصلية</b><small>اليونانية والقبطية</small></button><button type="button" data-library-tab="topics"><b>الموضوعات</b><small>دراسة حسب الموضوع</small></button><button type="button" data-library-tab="collected"><b>دفتر الدراسات</b><small>تأملات ودراسات من ملفك</small></button><button type="button" data-library-tab="maps"><b>الخرائط</b><small>جغرافيا الكتاب</small></button><button type="button" data-library-tab="timeline"><b>الخط الزمني الكتابي</b><small>الحقب والأحداث عبر الأسفار</small></button><button type="button" data-library-tab="patriarchs"><b>تاريخ الكنيسة</b><small>بطاركة كرسي الإسكندرية</small></button><button type="button" data-library-tab="patterns"><b>الأنماط والنبوات</b><small>الرموز والاقتباسات المسيانية</small></button><button type="button" data-library-tab="stats"><b>الإحصائيات</b><small>تقدم القراءة</small></button><button type="button" data-library-tab="history"><b>مسيرتي</b><small>سجل قراءتك</small></button></div>';p.querySelector('[data-study-back]').onclick=showStudyHome;p.querySelectorAll('[data-library-tab]').forEach(b=>b.onclick=()=>{const t=b.dataset.libraryTab;if(t==='books')openLibraryChildScreen('الأسفار','فهرس الكتاب',showBooks);if(t==='search')openLibraryChildScreen('بحث','ابحث في المكتبة',showStudySearch);if(t==='dictionary')openLibraryChildScreen('القاموس','الكلمات والمعاني',showDict);if(t==='languages')openLibraryChildScreen('اللغات الأصلية','قواعد ومفردات اليونانية والقبطية',showLanguageStudy);if(t==='topics')openLibraryChildScreen('الموضوعات','دراسة حسب الموضوع',showTopics);if(t==='collected')openLibraryChildScreen('دفتر الدراسات والتأملات','مواد محررة ومرتبطة بالكتاب المقدس',showCollectedStudies);if(t==='maps')openLibraryChildScreen('الخرائط','جغرافيا الكتاب',showMaps);if(t==='timeline')openLibraryChildScreen('الخط الزمني الكتابي','الحقب والأحداث ومواضع القراءة',showBiblicalTimeline);if(t==='patriarchs')openLibraryChildScreen('تاريخ الكنيسة','بطاركة كرسي الإسكندرية',showPatriarchHistory);if(t==='patterns')openLibraryChildScreen('الأنماط والنبوات','الرموز والنبوات والقراءات الرسولية',showPatternsAndProphecies);if(t==='stats')openLibraryChildScreen('الإحصائيات','تقدم القراءة',showStats);if(t==='history')openLibraryChildScreen('مسيرتي','سجل قراءتك',showHistory)})}
function renderDaily(){const el=document.getElementById('studyDaily');if(!el)return;const journeyId=safeStorageText('rh_journey_id','');const day=Math.max(1,Math.min(30,Number(safeStorageText('rh_journey_day','1'))));const mood=typeof moods!=='undefined'?moods.find(x=>x.id===journeyId):null;const journeyItem=journeyId&&typeof journeyDays!=='undefined'?journeyDays[day-1]:null;const d=journeyItem?.refs?.length?[journeyItem.refs[0],journeyItem.title]:dailyRefs[(new Date().getDate()-1)%dailyRefs.length];const label=journeyItem?'قراءة اليوم من رحلتك':'مقطع اليوم';const extra=journeyItem?'<p class="note">اليوم '+day+' من 30'+(mood?' · '+esc(mood.title):'')+'</p><div class="study-meta"><div><strong>سؤال اليوم</strong><br>'+esc(journeyItem.question)+'</div><div><strong>خطوة اليوم</strong><br>'+esc(journeyItem.step)+'</div></div><p class="note" style="margin-top:9px"><strong>صلاة</strong> · '+esc(journeyItem.prayer)+'</p>':'';const refsHtml=journeyItem?.refs?.length?'<div class="study-actions" style="margin-top:9px">'+journeyItem.refs.map((r,i)=>'<button class="secondary" data-daily-ref="'+esc(r)+'">'+(i?'القراءة الثانية':'ابدأ القراءة')+' · '+esc(r)+'</button>').join('')+'</div>':'<button class="secondary" id="dailyOpen">'+esc(d[0])+'</button>';el.innerHTML='<div class="study-chip">'+label+'</div><h3 style="margin:7px 0">'+esc(d[1])+'</h3><p>'+esc(d[0])+'</p>'+extra+refsHtml;document.querySelectorAll('[data-daily-ref]').forEach(b=>b.onclick=()=>openRef(b.dataset.dailyRef));const open=document.getElementById('dailyOpen');if(open)open.onclick=()=>openRef(d[0])}
function panel(t){if(t==='books')showBooks();if(t==='search')showStudySearch();if(t==='dictionary')showDict();if(t==='topics')showTopics();if(t==='maps')showMaps();if(t==='stats')showStats();if(t==='history')showHistory();if(t==='synaxarium')showSynaxarium();if(t==='agpeya')showAgpeya()}
function showStudySearch(){const p=document.getElementById('studyPanel');p.innerHTML='<div class="card"><div class="eyebrow">بحث محلي</div><h2>ابحث داخل مركز الدراسة</h2><p class="note">البحث يعمل داخل فهرس الأسفار والقاموس والموضوعات ومسيرتك. لا يعتمد على مصدر خارجي.</p><div class="study-search"><input id="studySearchQ" type="search" placeholder="اسم سفر أو كلمة أو موضوع أو مرجع"><button id="studySearchGo" class="primary">بحث</button></div><div id="studySearchRows" class="study-list" style="margin-top:12px"></div></div>';const input=document.getElementById('studySearchQ');const run=()=>{const rawQ=input.value.trim(),q=searchKey(rawQ);const rows=[];if(q){books.filter(b=>searchKey(b.name+' '+b.group).includes(q)).slice(0,12).forEach(b=>rows.push({kind:'سفر',title:b.name,body:b.group,action:()=>{showBooks();const s=document.getElementById('bookSelect');if(s){s.value=b.id;bookDetail(b.id)}}}));dict.filter(x=>searchKey(x[0]+' '+x[1]+' '+x[2]).includes(q)).slice(0,12).forEach(x=>rows.push({kind:'قاموس',title:x[0],body:x[1]+' · '+x[2],action:()=>openRef(x[2])}));topics.filter(x=>searchKey(x[0]+' '+x[1].join(' ')).includes(q)).slice(0,12).forEach(x=>rows.push({kind:'موضوع',title:x[0],body:x[1].join(' · '),action:()=>openRef(x[1][0])}));history().filter(x=>searchKey(x.topic||'').includes(q)||searchKey(x.book||'').includes(q)||String(x.chapter||'').includes(q)).slice(0,8).forEach(x=>{const b=books.find(z=>z.id===x.book);rows.push({kind:'مسيرتي',title:x.topic||b?.name||'قراءة',body:x.book?'الإصحاح '+x.chapter:((x.refs||[]).join(' · ')),action:()=>x.book?openBook(x.book,Number(x.chapter)||1):x.refs?.[0]&&openRef(x.refs[0])})});const compactRef=rawQ.replace(/^([12])\s+(?=[أ-ي])/,'$1');const refMatch=compactRef.match(/^([أ-ي0-9]+)\s+(\d+)(?::(\d+))?$/);const parsedRef=refMatch&&refs[refMatch[1]]?{bookCode:refs[refMatch[1]],chapter:Number(refMatch[2])}:typeof parseChapterReference==='function'?parseChapterReference(rawQ):null;if(parsedRef?.bookCode&&Number.isInteger(Number(parsedRef.chapter))&&Number(parsedRef.chapter)>0)rows.unshift({kind:'مرجع',title:rawQ,body:'فتح المرجع في شاشة القراءة',action:()=>openRef(rawQ)});}document.getElementById('studySearchRows').innerHTML=rows.slice(0,30).map((x,i)=>'<div class="study-card"><span class="study-chip">'+esc(x.kind)+'</span><h3>'+esc(x.title)+'</h3><p>'+esc(x.body)+'</p><button class="secondary" data-study-search="'+i+'">فتح</button></div>').join('')||'<div class="study-empty">'+(q?'لا توجد نتيجة محلية.':'اكتب اسم سفر أو كلمة أو موضوع أو مرجع للبحث.')+'</div>';document.querySelectorAll('[data-study-search]').forEach(b=>b.onclick=()=>rows[Number(b.dataset.studySearch)]?.action())};document.getElementById('studySearchGo').onclick=run;input.oninput=run;input.onkeydown=e=>{if(e.key==='Enter')run();};run()}
function showBooks(){
 const p=document.getElementById('studyPanel');
 if(!document.getElementById('verse-study-discovery-style')){
  const style=document.createElement('style');style.id='verse-study-discovery-style';
  style.textContent='.verse-study-discovery{display:grid;gap:8px;margin:0 0 14px;padding:13px 14px;border:1px solid #dce5dd;border-radius:17px;background:linear-gradient(135deg,#f7faf6,#fffefa)}.verse-study-discovery>p,.verse-study-discovery-head p{margin:3px 0 0;color:#718079;font-size:11px;line-height:1.6}.verse-study-discovery>strong,.verse-study-discovery-head strong{display:block;color:#294b3c;font-size:13px}.verse-study-discovery-head{display:flex;align-items:center;justify-content:space-between;gap:10px}.verse-study-count{display:grid;place-items:center;min-width:34px;height:34px;padding:0 8px;border-radius:11px;background:#e8f0ea;color:#315748;font-size:13px;font-weight:800}.verse-study-discovery-actions{display:flex;flex-wrap:wrap;gap:7px;margin-top:4px}.verse-study-discovery-actions button{display:inline-flex;align-items:center;gap:8px;min-height:38px;padding:8px 11px;border:1px solid #cddbd0;border-radius:11px;background:#fff;color:#294b3c;font-size:11px;font-weight:800}.verse-study-discovery-actions button span{color:#8a9a8e}.verse-study-discovery-research{display:grid;gap:5px;padding:10px;border:1px solid #dce6dd;border-radius:12px;background:#fff}.verse-study-discovery-research>span{color:#315748;font-size:12px;font-weight:800}.verse-study-discovery-research small{color:#718079;font-size:10px;line-height:1.6}.verse-study-discovery-research button{justify-self:start;display:inline-flex;align-items:center;gap:8px;min-height:38px;padding:8px 11px;border:1px solid #cddbd0;border-radius:11px;background:#f5f8f5;color:#294b3c;font-size:11px;font-weight:800}.verse-study-discovery.has-studies{border-color:#cbdccf;background:linear-gradient(135deg,#f0f6f0,#fffefa)}';
  document.head.appendChild(style);
 }
 const storageKey='rehla.study.location.v1';
 const readSaved=()=>{const value=get(storageKey,{});return value&&typeof value==='object'&&!Array.isArray(value)?value:{}};
 const saveSaved=value=>{if(!safeStorageBatch([[storageKey,JSON.stringify(value)]]))announceStudyStorageError()};
 const validBook=id=>books.find(book=>book.id===id)||books[0];
 const saved=readSaved();
 const initial=validBook(saved.book||(typeof readerSelection!=='undefined'&&readerSelection.book)||'GEN');
 let selectedBook=initial,selectedChapter=Math.max(1,Number(saved.chapter||(typeof readerSelection!=='undefined'&&readerSelection.chapter))||1);
 if(selectedChapter>(chapters[selectedBook.id]||1))selectedChapter=1;
 p.innerHTML=
  '<section class="study-location-shell">'+
   '<div class="study-location-eyebrow">مكتبة رِحلة · دراسة الكتاب المقدس</div>'+
   '<div class="study-location-current"><div class="study-location-copy"><span>موقعك الحالي</span><strong id="studyLocationLabel">'+esc(selectedBook.name)+' · الإصحاح '+selectedChapter+'</strong><small id="studyLocationMeta">'+esc(selectedBook.testament)+' / '+esc(selectedBook.group)+'</small></div><button type="button" class="study-location-change" id="studyLocationChange"><span>تغيير المكان</span><b>⌄</b></button></div>'+
   '<div class="study-location-tip"><span class="study-location-tip-mark">✦</span><span>اختر العهد والقسم والسفر والإصحاح. القوائم تتغير مع كل اختيار.</span></div>'+
  '</section>'+
  '<section id="verseStudyDiscovery" class="verse-study-discovery" aria-live="polite"><span class="study-section-kicker">دراسات الآيات</span><p>جاري فحص الإصحاحات التي لها دراسة موثقة…</p></section>'+
  '<div id="bookDetail" class="study-library-detail"></div>'+
  '<dialog class="study-location-dialog" id="studyLocationDialog" aria-labelledby="studyLocationDialogTitle">'+
   '<form method="dialog" class="study-location-dialog-card">'+
    '<div class="study-location-dialog-head"><div><span class="study-section-kicker">انتقال سريع</span><h3 id="studyLocationDialogTitle">حدد مكان الدراسة</h3><p>ابدأ بالعهد، وستظهر لك الأقسام والأسفار التابعة له.</p></div><button type="button" class="study-location-close" id="studyLocationClose" aria-label="إغلاق">×</button></div>'+
    '<div class="study-location-fields">'+
     '<label><span>1 · العهد</span><select id="studyPickTestament"><option value="العهد القديم">العهد القديم</option><option value="العهد الجديد">العهد الجديد</option></select></label>'+
     '<label><span>2 · القسم</span><select id="studyPickGroup"></select></label>'+
     '<label><span>3 · السفر</span><select id="studyPickBook"></select></label>'+
     '<label><span>4 · الإصحاح</span><select id="studyPickChapter"></select></label>'+
    '</div>'+
    '<div class="study-location-preview" id="studyLocationPreview"></div>'+
    '<div class="study-location-dialog-actions"><button type="button" class="secondary" id="studyLocationCancel">إلغاء</button><button type="button" class="primary" id="studyLocationApply">اعرض الدراسة</button></div>'+
   '</form>'+
  '</dialog>';
 const detail=document.getElementById('bookDetail');
 const dialog=document.getElementById('studyLocationDialog');
 const testament=document.getElementById('studyPickTestament'),group=document.getElementById('studyPickGroup'),book=document.getElementById('studyPickBook'),chapter=document.getElementById('studyPickChapter');
 const closeDialog=()=>{if(typeof dialog.close==='function'&&dialog.open)dialog.close();else dialog.removeAttribute('open')};
 const openDialog=()=>{
  const current=validBook(selectedBook.id);
  testament.value=current.testament;
  fillGroups(current.group);
  fillBooks(current.id);
  fillChapters(selectedChapter);
  updatePreview();
  if(typeof dialog.showModal==='function'){if(!dialog.open)dialog.showModal()}else dialog.setAttribute('open','');
 };
 const fillGroups=preferred=>{
  const groups=[...new Set(books.filter(x=>x.testament===testament.value).map(x=>x.group))];
  group.innerHTML=groups.map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join('');
  group.value=groups.includes(preferred)?preferred:groups[0]||'';
 };
 const fillBooks=preferred=>{
  const rows=books.filter(x=>x.testament===testament.value&&x.group===group.value);
  book.innerHTML=rows.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name)+'</option>').join('');
  book.value=rows.some(x=>x.id===preferred)?preferred:rows[0]?.id||'';
 };
 const fillChapters=preferred=>{
  const count=Math.max(1,Number(chapters[book.value])||1);
  chapter.innerHTML=Array.from({length:count},(_,i)=>'<option value="'+(i+1)+'">الإصحاح '+(i+1)+'</option>').join('');
  chapter.value=String(Math.min(count,Math.max(1,Number(preferred)||1)));
 };
 const updatePreview=()=>{
  const current=validBook(book.value),ch=Number(chapter.value)||1;
  document.getElementById('studyLocationPreview').innerHTML='<span>ستنتقل إلى</span><strong>'+esc(current.name)+' · الإصحاح '+ch+'</strong><small>'+esc(current.testament)+' / '+esc(current.group)+'</small>';
 };
 testament.addEventListener('change',()=>{fillGroups();fillBooks();fillChapters(1);updatePreview()});
 group.addEventListener('change',()=>{fillBooks();fillChapters(1);updatePreview()});
 book.addEventListener('change',()=>{fillChapters(1);updatePreview()});
 chapter.addEventListener('change',updatePreview);
 const cancel=()=>closeDialog();
 document.getElementById('studyLocationChange').addEventListener('click',openDialog);
 document.getElementById('studyLocationClose').addEventListener('click',cancel);
 document.getElementById('studyLocationCancel').addEventListener('click',cancel);
 dialog.addEventListener('click',event=>{if(event.target===dialog)closeDialog()});
 document.getElementById('studyLocationApply').addEventListener('click',()=>{
  selectedBook=validBook(book.value);selectedChapter=Number(chapter.value)||1;
  saveSaved({book:selectedBook.id,chapter:selectedChapter});
  document.getElementById('studyLocationLabel').textContent=selectedBook.name+' · الإصحاح '+selectedChapter;
  document.getElementById('studyLocationMeta').textContent=selectedBook.testament+' / '+selectedBook.group;
  closeDialog();
  bookDetail(selectedBook.id,selectedChapter);
  renderVerseStudyDiscovery();
  detail.scrollIntoView({behavior:'smooth',block:'start'});
 });
 window.rehlaOpenStudyLocationPicker=openDialog;
 const discovery=document.getElementById('verseStudyDiscovery');
 const renderVerseStudyDiscovery=()=>{
  if(!discovery)return;
  discovery.dataset.bookId=selectedBook.id;
  discovery.innerHTML='<span class="study-section-kicker">الدراسات المتاحة</span><p>جاري فحص الدراسات المسجلة لهذا السفر...</p>';
  Promise.all([
   import('./study/content/index.js'),
   import('./study/pilots/index.js'),
   selectedBook.id==='PSA'?import('./study/pilots/psalm23-research.js'):Promise.resolve(null)
  ]).then(([mod,pilotModule,psalmModule])=>{
   if(!discovery.isConnected||discovery.dataset.bookId!==selectedBook.id)return;
   const code=canonicalStudyAliases[selectedBook.id]||selectedBook.id;
   const available=mod.listVerseChapterStudies(code);
   const pilots=Object.values(pilotModule.REHLA_STUDY_PILOTS||{}).filter(pilot=>(canonicalStudyAliases[pilot.bookCode]||pilot.bookCode)===code);
   const unitCount=pilots.reduce((total,pilot)=>total+(pilot.units||[]).length,0);
   const researchSections=psalmModule?.PSALM_23_RESEARCH_REPORT?.sections?.length||0;
   const hasResearch=Boolean(researchSections||pilots.some(pilot=>pilot.introduction||(pilot.units||[]).length));
   const researchCount=researchSections||unitCount;
   const hasAny=available.length>0||hasResearch;
   discovery.classList.toggle('has-studies',hasAny);
   if(!hasAny){
    discovery.innerHTML='<span class="study-section-kicker">الدراسات المتاحة</span><strong>لم تُسجل دراسة تفصيلية لهذا السفر بعد</strong><p>ستظهر هنا دراسات الآيات والوحدات البحثية بمجرد إضافتها ومراجعتها.</p>';
    return;
   }
   const countLabel=available.length+' إصحاحات بدراسة الآيات'+(hasResearch?' · '+researchCount+(researchSections?' أقسام بحثية':' وحدات تفسيرية'):'');
   discovery.innerHTML='<div class="verse-study-discovery-head"><div><span class="study-section-kicker">مكتبة الدراسات</span><strong>كل الدراسات المتاحة لهذا السفر</strong><p>'+new Intl.NumberFormat('ar-EG').format(available.length)+' إصحاحات · '+(hasResearch?new Intl.NumberFormat('ar-EG').format(researchCount)+(researchSections?' أقسام بحثية':' وحدات تفسيرية'):'لا توجد وحدات بحثية إضافية')+'</p></div><span class="verse-study-count">'+new Intl.NumberFormat('ar-EG').format(available.length+ (hasResearch?1:0))+'</span></div>'+
    (available.length?'<div class="verse-study-discovery-actions">'+available.map(ch=>'<button type="button" data-discovery-chapter="'+ch+'">الإصحاح '+new Intl.NumberFormat('ar-EG').format(ch)+' <span>←</span></button>').join('')+'</div>':'')+
    (hasResearch?'<div class="verse-study-discovery-research"><span>الدراسة البحثية والوحدات التفسيرية</span><small>'+esc(countLabel)+'</small><button type="button" data-discovery-research>افتح الدراسة الموحدة <span>←</span></button></div>':'');
   discovery.querySelectorAll('[data-discovery-chapter]').forEach(button=>button.addEventListener('click',()=>{
    const targetChapter=Number(button.dataset.discoveryChapter)||1;
    selectedChapter=targetChapter;
    saveSaved({book:selectedBook.id,chapter:selectedChapter,tab:'text',updatedAt:Date.now()});
    document.getElementById('studyLocationLabel').textContent=selectedBook.name+' · الإصحاح '+selectedChapter;
    bookDetail(selectedBook.id,selectedChapter);
    setTimeout(()=>{
     const integrated=document.querySelector('#bookDetail [data-book-main="integrated"]');
     if(integrated)integrated.click();
     const textPane=document.querySelector('#bookDetail [data-integrated-pane="study"]');
     if(textPane)textPane.click();
     const availability=document.getElementById('canonicalVerseAvailability');
     if(availability)availability.scrollIntoView({behavior:'smooth',block:'start'});
    },120);
   }));
   discovery.querySelector('[data-discovery-research]')?.addEventListener('click',()=>{
    bookDetail(selectedBook.id,selectedChapter);
    setTimeout(()=>{
     document.querySelector('#bookDetail [data-book-main="integrated"]')?.click();
     document.querySelector('#bookDetail [data-integrated-pane="research"]')?.click();
     document.getElementById('canonicalPilotStudy')?.scrollIntoView({behavior:'smooth',block:'start'});
    },160);
   });
  }).catch(error=>{
   console.error('Rehla study discovery failed',error);
   if(discovery.isConnected)discovery.innerHTML='<span class="study-section-kicker">الدراسات المتاحة</span><p>تعذر فحص فهرس الدراسات الآن. يمكنك إعادة فتح مكتبة رِحلة للمحاولة.</p>';
  });
 };
 window.rehlaOpenVerseChapterStudy=(bookId,chapterNo)=>{
  const chosen=validBook(bookId);
  if(!chosen)return false;
  selectedBook=chosen;selectedChapter=Math.max(1,Number(chapterNo)||1);
  saveSaved({book:selectedBook.id,chapter:selectedChapter,tab:'text',updatedAt:Date.now()});
  bookDetail(selectedBook.id,selectedChapter);
  return true;
 };
 bookDetail(selectedBook.id,selectedChapter);
 renderVerseStudyDiscovery();
}

function bookDetail(id,chapterNumber=1){
 const p=document.getElementById('bookDetail'),b=books.find(x=>x.id===id);
 if(!b)return;
 p.dataset.bookId=id;
 const m=meta(b),n=travelNotes[id]||[m.theme,'وحدات السفر بحسب ترتيب الإصحاحات','اقرأ السفر على مراحل، وارجع إلى بطاقة السفر أثناء القراءة.'];
 const guidanceParts=String(n[1]||'').split('؛').map(x=>x.trim()).filter(Boolean).map(x=>x.replace(/[0-9]/g,d=>String.fromCharCode(d.charCodeAt(0)+1584)));
 const stages=[
  {id:'text',number:'01',title:'النص والترجمات',hint:'اقرأ النص في شواهده',target:'text'},
  {id:'comparison',number:'02',title:'المقارنة النصية',hint:'أين تتفق الشواهد وتختلف؟',target:'comparison'},
  {id:'language',number:'03',title:'اللغة والصرف',hint:'افحص الصيغة والتركيب',target:'language'},
  {id:'lexicon',number:'04',title:'المعجم والمعنى',hint:'من اللفظ إلى دلالته',target:'lexicon'},
  {id:'context',number:'05',title:'السياق والبناء',hint:'اقرأ الوحدة داخل السفر',target:'context'},
  {id:'exegesis',number:'06',title:'التفسير',hint:'تابع المعنى خطوة خطوة',target:'exegesis'},
  {id:'theology',number:'07',title:'الشواهد والربط اللاهوتي',hint:'اربط الشواهد بالنص ومعناه',target:'theology'},
  {id:'patristic',number:'08',title:'الآباء والكنيسة',hint:'اقرأ تاريخ التلقي',target:'patristic'},
  {id:'reflection',number:'09',title:'التأمل والتطبيق والصلاة',hint:'اربط الفهم بخطوة عملية',target:'reflection'},
  {id:'sources',number:'10',title:'المراجع والمراجعة',hint:'تتبع الأدلة وحالة البحث',target:'sources'}
 ];
 if(!document.getElementById('rehla-integrated-study-style')){
  const style=document.createElement('style');style.id='rehla-integrated-study-style';
  style.textContent='.study-integrated-shell{display:grid;gap:13px;min-width:0}.study-integrated-hero{position:relative;overflow:hidden;padding:16px;border:1px solid #d7e3d9;border-radius:20px;background:radial-gradient(circle at 100% 0%,rgba(210,225,211,.75),transparent 48%),linear-gradient(145deg,#f8f7ef,#eef4ef)}.study-integrated-hero:after{content:"";position:absolute;left:-25px;bottom:-45px;width:120px;height:120px;border:1px solid rgba(49,87,72,.12);border-radius:50%;box-shadow:0 0 0 14px rgba(49,87,72,.035),0 0 0 30px rgba(49,87,72,.025);pointer-events:none}.study-integrated-hero h3{margin:5px 0;color:#234735;font-size:19px}.study-integrated-hero p{margin:4px 0;color:#68776e;font-size:12px;line-height:1.8}.study-integrated-hero-top{display:flex;align-items:center;justify-content:space-between;gap:8px}.study-integrated-status{padding:5px 9px;border:1px solid #d5dfd5;border-radius:99px;background:#fff;color:#5a6d60;font-size:10px}.study-integrated-progress{height:6px;margin-top:13px;overflow:hidden;border-radius:99px;background:#dfe8e0}.study-integrated-progress i{display:block;width:0;height:100%;border-radius:99px;background:#315748;transition:width .2s}.study-integrated-progress-label{display:flex;justify-content:space-between;gap:8px;margin-top:6px;color:#718078;font-size:10px}.study-integrated-nav{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;padding:5px;border:1px solid #e0e7e1;border-radius:16px;background:#f4f7f4}.study-integrated-nav button{min-width:0;min-height:68px;padding:7px 4px;border:1px solid transparent;border-radius:12px;background:transparent;color:#52675a;text-align:center}.study-integrated-nav button b{display:block;font-size:10px;line-height:1.35}.study-integrated-nav button small{display:block;margin-top:3px;font-size:8px;line-height:1.35;color:#7b877e}.study-integrated-nav button.active{border-color:#d3dfd5;background:#fff;box-shadow:0 3px 10px rgba(38,59,53,.07);color:#244b37}.study-integrated-pane[hidden]{display:none!important}.study-chapter-overview{display:grid;gap:10px;margin-bottom:14px;padding:14px;border:1px solid #dce5dd;border-radius:17px;background:linear-gradient(145deg,#fff,#f7faf7)}.study-chapter-overview h3{margin:3px 0;color:#294b39;font-size:16px}.study-chapter-overview p{margin:5px 0;color:#52675a;font-size:12px;line-height:1.9}.study-chapter-structure{display:grid;gap:7px}.study-chapter-structure button{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:10px;width:100%;padding:9px 10px;border:1px solid #e0e8e1;border-radius:11px;background:#fff;text-align:right;color:#34523f}.study-chapter-structure button span{padding:5px 7px;border-radius:8px;background:#edf3ee;color:#315748;font-size:10px;white-space:nowrap}.study-chapter-structure button strong{font-size:11px;font-weight:600}.study-stage-map{display:grid;gap:8px}.study-stage-map-head{display:flex;justify-content:space-between;align-items:end;gap:8px}.study-stage-map-head h3{margin:0;color:#244735;font-size:16px}.study-stage-map-head p{margin:3px 0 0;color:#758078;font-size:10px;line-height:1.6}.study-stage-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.study-stage-node{display:grid;grid-template-columns:30px minmax(0,1fr);align-items:start;gap:8px;min-width:0;padding:10px;border:1px solid #dfe7e0;border-radius:14px;background:#fff;text-align:right}.study-stage-node:active{transform:translateY(1px)}.study-stage-node[hidden]{display:none!important}.study-stage-node>span:first-child{display:grid;place-items:center;width:28px;height:28px;border-radius:9px;background:#edf3ee;color:#315748;font-size:10px;font-weight:800}.study-stage-node b{display:block;color:#2e4d3b;font-size:11px;line-height:1.5}.study-stage-node small{display:block;margin-top:3px;color:#78847c;font-size:9px;line-height:1.5}.study-integrated-pane-head{margin:0 0 10px}.study-integrated-pane-head h3{margin:4px 0;color:#244735;font-size:17px}.study-integrated-pane-head p{margin:0;color:#718078;font-size:11px;line-height:1.7}.study-research-tools{display:flex;gap:7px;flex-wrap:wrap;margin:8px 0}.study-research-tools input{flex:1 1 150px;min-width:0;min-height:42px;padding:9px 11px;border:1px solid #d7e1d9;border-radius:11px;background:#fff}.study-research-tools button{min-height:40px;padding:8px 11px;border:1px solid #d7e1d9;border-radius:11px;background:#f5f8f5;color:#315748;font-size:11px}.study-notebook{padding:14px;border:1px solid #dce5dd;border-radius:16px;background:linear-gradient(145deg,#fff,#f7faf7)}.study-notebook h3{margin:0 0 5px;color:#294b39;font-size:15px}.study-notebook p{margin:0 0 10px;color:#77837a;font-size:11px;line-height:1.7}.study-notebook textarea{display:block;width:100%;min-height:116px;resize:vertical;padding:11px;border:1px solid #d6e0d8;border-radius:12px;background:#fff;color:#2d4134;font:inherit;font-size:12px;line-height:1.8}.study-notebook-actions{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:9px}.study-notebook-actions button{min-height:40px;padding:8px 13px;border:1px solid #315748;border-radius:11px;background:#315748;color:#fff;font-size:11px}.study-notebook-actions small{color:#758078;font-size:10px}.study-research-empty{padding:13px;border:1px dashed #d1ddd3;border-radius:12px;color:#6d7b71;font-size:12px;text-align:center}.study-map-footnote{margin:3px 0 0;padding:9px 11px;border-radius:11px;background:#f4f7f4;color:#718078;font-size:10px;line-height:1.7}.canonical-pilot-study{display:grid;gap:15px;min-width:0}.pilot-research-report,.pilot-study-book{min-width:0;padding:14px;border:1px solid #dce5dd;border-radius:17px;background:#fff;box-shadow:0 4px 14px rgba(38,59,53,.035)}.pilot-research-head{padding:13px;border:1px solid #e0e8e1;border-radius:13px;background:linear-gradient(145deg,#f7faf7,#eef4ef)}.pilot-research-head h3,.pilot-study-book>header h3{margin:4px 0;color:#294b39;font-size:16px;line-height:1.5}.pilot-research-head p,.pilot-study-book>header p{color:#718078;font-size:11px;line-height:1.8}.pilot-study-units{display:grid;gap:10px;margin-top:12px}.pilot-study-unit{overflow:hidden;border:1px solid #dfe7e0!important;border-radius:14px!important;background:#fff!important;box-shadow:0 2px 8px rgba(38,59,53,.025)}.pilot-study-unit summary{padding:11px 12px;background:#f7faf7}.pilot-study-unit[open] summary{border-bottom:1px solid #e4ebe5;background:#eef4ef}.pilot-study-unit section{padding:12px!important}.pilot-study-unit section+section{border-top:1px solid #edf1ed}.pilot-study-unit section h4{margin-bottom:7px;font-size:12px}.pilot-study-unit section p{font-size:12px;line-height:1.9}.pilot-study-layer-tabs{margin:10px 0;padding:8px 0}.pilot-study-layer-tabs button{min-height:36px}.pilot-study-source-list article{padding:12px;border-radius:13px;background:#f7faf7}.pilot-study-source-list article strong{color:#315748;font-size:12px}.pilot-study-source-list article p{font-size:11px;line-height:1.7}.study-text-availability{display:grid;gap:12px;padding:14px;border:1px solid #dce5dd;border-radius:17px;background:#fff}.study-text-availability-head h3{margin:4px 0;color:#294b39;font-size:17px}.study-text-availability-head p,.study-availability-note{margin:4px 0;color:#718078;font-size:11px;line-height:1.8}.study-text-preview{padding:12px;border:1px solid #e1e9e2;border-radius:13px;background:#f8faf8}.study-text-preview>strong{display:block;margin-bottom:8px;color:#315748;font-size:11px}.study-text-preview-row{padding:8px 0;border-top:1px solid #e7ede8}.study-text-preview-row b{color:#718078;font-size:10px}.study-text-preview-row p{margin:4px 0;color:#2e4034;font-size:13px;line-height:1.9;overflow-wrap:anywhere}.study-available-chapters{display:grid;gap:8px}.study-available-chapters>strong{font-size:11px;color:#315748}.study-available-chapters>div{display:flex;gap:7px;flex-wrap:wrap}.study-available-chapters button{padding:8px 11px;border:1px solid #d8e3da;border-radius:10px;background:#f5f8f5;color:#315748;font-size:11px}#bookDetail:has(.study-integrated-shell){min-width:0;max-width:100%;overflow-x:clip}#bookDetail:has(.study-integrated-shell) *{box-sizing:border-box;min-width:0}@media(max-width:380px){.study-stage-grid{grid-template-columns:1fr}.study-integrated-nav button{min-height:64px}.study-integrated-hero{padding:13px}}@media(min-width:620px){.study-stage-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}';
  document.head.appendChild(style);
 }
 const noteKey='rehla.study.notebook.v1:'+id+':'+Math.max(1,Number(chapterNumber)||1);
 const progressKey='rehla.study.integrated-progress.v1:'+id+':'+Math.max(1,Number(chapterNumber)||1);
 const readProgress=()=>{const raw=get(progressKey,[]),allowed=new Set(stages.map(stage=>stage.target)),clean=Array.isArray(raw)?[...new Set(raw.filter(key=>typeof key==='string'&&allowed.has(key)))]:[];if(JSON.stringify(raw)!==JSON.stringify(clean)&&!safeStorageBatch([[progressKey,JSON.stringify(clean)]]))announceStudyStorageError();return clean};
 let visited=new Set(readProgress()),availableTabs=new Set(),availableSections=new Set(),availableStageIds=new Set();
 const stageAliases={text:['text'],comparison:['comparison'],language:['language'],lexicon:['lexicon'],context:['context'],exegesis:['exegesis'],theology:['theology'],patristic:['patristic'],reflection:['application'],sources:['sources']};
 const syncStageAvailability=()=>{availableStageIds.clear();stages.forEach(stage=>{const keys=stageAliases[stage.id]||[stage.id];const available=stage.id==='text'?availableTabs.size>0:keys.some(key=>availableTabs.has(key)||availableSections.has(key));if(available)availableStageIds.add(stage.id)});p.querySelectorAll('[data-study-stage]').forEach(button=>{button.hidden=!availableStageIds.has(button.dataset.studyStage)});const count=p.querySelector('.study-stage-map-head .study-chip');if(count)count.textContent=availableStageIds.size+' محطات متاحة';const bar=p.querySelector('.study-integrated-progress i'),label=p.querySelector('.study-integrated-progress-label strong');if(bar)bar.style.width=Math.round(visited.size/Math.max(1,availableStageIds.size)*100)+'%';if(label)label.textContent=visited.size+' من '+availableStageIds.size;};
 window.rehlaSyncIntegratedStudyAvailability=(kind,values)=>{if(p.dataset.bookId!==id)return;const target=kind==='tabs'?availableTabs:availableSections;target.clear();(values||[]).forEach(value=>target.add(String(value)));syncStageAvailability()};
 const progressMarkup=()=>'<div class="study-integrated-progress"><i style="width:'+Math.round(visited.size/Math.max(1,availableStageIds.size||stages.length)*100)+'%"></i></div><div class="study-integrated-progress-label"><span>تقدم هذه الجلسة</span><strong>'+visited.size+' من '+(availableStageIds.size||stages.length)+'</strong></div>';
 const mapMarkup=()=>'<section class="study-stage-map"><div class="study-stage-map-head"><div><span class="study-section-kicker">فهرس الدراسة</span><h3>خريطة الدراسة</h3><p>فهرس تفاعلي لمراحل الدراسة ومحتويات الإصحاح. اختر أي مرحلة للانتقال إلى موضعها داخل الدراسة الموحدة.</p></div><span class="study-chip">جارٍ فحص المحتوى…</span></div><div class="study-stage-grid">'+stages.map(stage=>'<button type="button" class="study-stage-node" data-study-stage="'+stage.target+'"><span>'+stage.number+'</span><span><b>'+stage.title+'</b><small>'+stage.hint+'</small></span></button>').join('')+'</div><p class="study-map-footnote">الخريطة فهرس للتنقل فقط. النص والمقارنة في تبويب دراسة النص والآيات، والوحدات والتفسير والمراجع في تبويب البحث المتكامل.</p></section>';
 p.innerHTML=
 '<div class="study-book-workspace">'+
  '<header class="study-book-cover"><div class="study-book-cover-top"><span class="study-chip">'+esc(b.group)+'</span><span class="study-book-kind">'+esc(b.testament)+'</span></div><div class="study-book-title-row"><div><span class="study-section-kicker">بطاقة السفر</span><h2>'+esc(b.name)+'</h2><p>'+esc(m.theme)+'</p></div><div class="study-book-number">'+(m.chapters||chapters[id]||'')+'<small>إصحاح</small></div></div>'+
  '<div class="study-book-actions"><button type="button" class="primary" id="startBook">ابدأ القراءة</button><button type="button" class="secondary" data-study-jump="overview">مقدمة السفر</button><button type="button" class="secondary" data-study-jump="integrated">مركز الدراسة</button><button type="button" class="secondary" data-study-jump="library">تغيير مكان الدراسة</button></div></header>'+
  '<section class="study-book-facts"><div><small>الكاتب</small><strong>'+esc(m.author)+'</strong></div><div><small>الفترة</small><strong>'+esc(m.period)+'</strong></div><div><small>الغرض</small><strong>'+esc(m.purpose)+'</strong></div><div><small>التقسيم الإرشادي</small><strong class="study-guidance-list">'+guidanceParts.map(x=>'<span>'+esc(x)+'</span>').join('')+'</strong></div></section>'+
  '<nav class="study-book-main-nav" aria-label="مساحات دراسة السفر"><button type="button" class="active" data-book-main="overview"><span class="study-main-icon">01</span><strong>مقدمة السفر</strong><small>الخلاصة والسياق والتقسيم</small></button><button type="button" data-book-main="integrated"><span class="study-main-icon">02</span><strong>مركز الدراسة المتكاملة</strong><small>النص واللغة والتفسير والآباء والتطبيق</small></button></nav>'+
  '<section class="study-book-main-screen" data-book-main-screen="overview"><div class="study-book-section-title" id="studyBookOverview"><span class="study-section-kicker">01 · تعرف على السفر</span><h3>مقدمة ودراسة عامة</h3><p>اختر جانبًا من مقدمة السفر، ثم انتقل إلى مركز الدراسة المتكاملة.</p></div><div id="canonicalStudyContent"><div class="study-empty">جاري تحميل دراسة رِحلة لهذا السفر...</div></div></section>'+
  '<section class="study-book-main-screen" data-book-main-screen="integrated" hidden><div class="study-integrated-shell">'+
   '<header class="study-integrated-hero"><div class="study-integrated-hero-top"><span class="study-section-kicker">مساحة بحث مترابطة · رِحلة</span><span class="study-integrated-status">منهج موحد · محتوى بحسب السفر</span></div><h3>مركز الدراسة المتكاملة</h3><p>ابدأ من الآية أو من سؤال بحثي. انتقل بين النصوص واللغة والتفسير والقراءة الكنسية، واحفظ ملاحظاتك في دفتر خاص على هذا الجهاز.</p>'+progressMarkup()+'</header>'+
   '<nav class="study-integrated-nav" aria-label="مساحات الدراسة"><button type="button" class="active" data-integrated-pane="map"><b>خريطة الدراسة</b><small>المراحل والتنقل</small></button><button type="button" data-integrated-pane="study"><b>دراسة النص والآيات</b><small>النص والمقارنة واللغة والكلمات</small></button><button type="button" data-integrated-pane="research"><b>البحث المتكامل</b><small>الوحدات والمراجع</small></button></nav>'+
   '<section class="study-integrated-pane" data-integrated-content="map"><div id="studyChapterOverview"></div>'+mapMarkup()+'</section>'+
   '<section class="study-integrated-pane" data-integrated-content="study" hidden><header class="study-integrated-pane-head"><span class="study-section-kicker">النص واللغة</span><h3>دراسة النص والآيات</h3><p>النصوص المحلية والمقارنة والترجمات والتحليل اللغوي وشرح الكلمات ودراسة الآية.</p></header><div id="canonicalVerseStudy" class="canonical-verse-study"><div id="canonicalVerseAvailability"></div><div id="canonicalVerseResearch"></div></div></section>'+
   '<section class="study-integrated-pane" data-integrated-content="research" hidden><header class="study-integrated-pane-head"><span class="study-section-kicker">الوحدات والمراجع</span><h3>البحث المتكامل</h3><p>الوحدات البحثية والتفسير والسياق والقراءة الآبائية والتطبيق والمراجع المرتبطة بالسفر.</p></header><div class="study-research-tools"><input id="studyResearchFilter" type="search" placeholder="ابحث داخل عناوين ونتائج الدراسة"><button type="button" id="studyResearchClear">مسح البحث</button></div><div id="canonicalPilotStudy" class="canonical-pilot-study"></div><div class="study-notebook" style="margin-top:14px"><h3>دفتر الدراسة الشخصي</h3><p>احفظ سؤالًا أو ملاحظة أو نتيجة مرتبطة بدراستك لهذا السفر.</p><textarea id="studyNotebookText" placeholder="اكتب سؤالك أو ملاحظتك هنا"></textarea><div class="study-notebook-actions"><small id="studyNotebookStatus">تحفظ الملاحظات محليًا على هذا الجهاز.</small><button type="button" id="studyNotebookSave">حفظ الملاحظة</button></div></div></section>'+
  '</div></section>'+
 '</div>';
 document.getElementById('startBook').onclick=()=>openBook(id,Math.max(1,Number(chapterNumber)||1));
 const activateMain=key=>{p.querySelectorAll('[data-book-main]').forEach(button=>button.classList.toggle('active',button.dataset.bookMain===key));p.querySelectorAll('[data-book-main-screen]').forEach(screen=>screen.hidden=screen.dataset.bookMainScreen!==key);};
 const setPane=key=>{p.querySelectorAll('[data-integrated-pane]').forEach(button=>button.classList.toggle('active',button.dataset.integratedPane===key));p.querySelectorAll('[data-integrated-content]').forEach(section=>section.hidden=section.dataset.integratedContent!==key);};
 const saveVisited=key=>{
  if(!availableStageIds.has(key))return;
  const next=new Set(visited);next.add(key);
  if(!safeStorageBatch([[progressKey,JSON.stringify([...next])]])){const status=p.querySelector('#studyNotebookStatus')||p.querySelector('.study-integrated-progress-label');if(status)status.textContent=studyStorageError;announceStudyStorageError();return}
  visited=next;
  const bar=p.querySelector('.study-integrated-progress i'),label=p.querySelector('.study-integrated-progress-label strong');
  if(bar)bar.style.width=Math.round(visited.size/stages.length*100)+'%';
  if(label)label.textContent=visited.size+' من '+stages.length;
 };
 p.querySelectorAll('[data-integrated-pane]').forEach(button=>button.addEventListener('click',()=>setPane(button.dataset.integratedPane)));
 p.querySelectorAll('[data-study-stage]').forEach(button=>button.addEventListener('click',()=>{
  const target=button.dataset.studyStage;
  const textTargets={text:'',comparison:'comparison',language:'language',lexicon:'lexicon'};
  if(Object.prototype.hasOwnProperty.call(textTargets,target)){
   setPane('study');saveVisited(target);
   const tabKey=textTargets[target];
   if(tabKey)setTimeout(()=>{
    const reportSection=p.querySelector('#canonicalVerseStudy [data-research-section="'+target+'"]');
    if(reportSection){
     const panel=reportSection.closest('[data-research-stage-panel]');
     const stage=panel?.dataset.researchStagePanel;
     if(stage)p.querySelector('#canonicalVerseResearch [data-research-stage="'+stage+'"]')?.click();
     reportSection.open=true;reportSection.scrollIntoView({behavior:'smooth',block:'start'});return;
    }
    p.querySelector('[data-verse-tab="'+tabKey+'"]')?.click();
   },100);
   return;
  }
  saveVisited(target);
  const openTarget=()=>{
   const reportSection=p.querySelector('[data-research-section="'+target+'"]');
   if(reportSection){setPane('research');const panel=reportSection.closest('[data-research-stage-panel]');const stage=panel?.dataset.researchStagePanel;if(stage)p.querySelector('[data-research-stage="'+stage+'"]').click();reportSection.open=true;reportSection.scrollIntoView({behavior:'smooth',block:'start'});return}
   const pilotKey=target==='reflection'?'application':target;
   const pilotTab=p.querySelector('[data-pilot-stage="'+pilotKey+'"]');
   if(pilotTab){const unit=pilotTab.closest('.pilot-study-unit,.pilot-study-intro');if(unit?.tagName==='DETAILS')unit.open=true;setPane('research');pilotTab.click();unit?.scrollIntoView({behavior:'smooth',block:'start'});return}
   const verseTab=p.querySelector('[data-verse-tab="'+target+'"]');
   if(verseTab){setPane('study');verseTab.click()}
  };
  setTimeout(openTarget,100);
 }));
 p.querySelectorAll('[data-study-jump]').forEach(button=>button.addEventListener('click',()=>{
  const key=button.dataset.studyJump;
  if(key==='overview'||key==='integrated'){activateMain(key);p.querySelector('[data-book-main="'+key+'"]')?.scrollIntoView({behavior:'smooth',block:'nearest'})}
  else window.rehlaOpenStudyLocationPicker?.();
 }));
 const noteField=p.querySelector('#studyNotebookText'),noteStatus=p.querySelector('#studyNotebookStatus');
 noteField.value=safeStorageText(noteKey,'');
 p.querySelector('#studyNotebookSave').addEventListener('click',()=>{
  if(safeStorageBatch([[noteKey,noteField.value]]))noteStatus.textContent='تم حفظ الملاحظة محليًا.';
  else noteStatus.textContent=studyStorageError;
 });
 const filter=p.querySelector('#studyResearchFilter');
 const runResearchFilter=()=>{
  const query=searchKey(filter?.value||''),report=p.querySelector('#canonicalPilotStudy');
  if(!report)return;
  let shown=0;
  const sections=report.querySelectorAll('[data-research-section]');
  const searchable=sections.length?sections:report.querySelectorAll('.pilot-study-unit,.pilot-study-intro');
  let firstMatchedStage='';
  searchable.forEach(section=>{
   const match=!query||searchKey(section.textContent).includes(query);
   section.hidden=!match;
   if(match){
    shown++;
    const stagePanel=section.closest('[data-research-stage-panel]');
    if(!firstMatchedStage&&stagePanel)firstMatchedStage=stagePanel.dataset.researchStagePanel;
   }
  });
  if(query&&firstMatchedStage)report.querySelector('[data-research-stage="'+firstMatchedStage+'"]')?.click();
  const empty=report.querySelector('[data-research-empty]');if(empty)empty.remove();
  if(query&&!shown){const message=document.createElement('div');message.className='study-research-empty';message.dataset.researchEmpty='true';message.textContent='لا توجد نتيجة داخل عناوين ووحدات الدراسة الحالية.';report.appendChild(message)}
 };
 filter?.addEventListener('input',runResearchFilter);
 p.querySelector('#studyResearchClear').addEventListener('click',()=>{filter.value='';runResearchFilter()});
 p.querySelectorAll('[data-book-main]').forEach(button=>button.addEventListener('click',()=>{activateMain(button.dataset.bookMain);if(button.dataset.bookMain==='integrated')setPane('map')}));
 syncStageAvailability();
 renderCanonicalBookStudy(id,document.getElementById('canonicalStudyContent'));
 renderCanonicalVerseStudy(id,document.getElementById('canonicalVerseAvailability'),chapterNumber);
 renderChapterStudyOverview(id,document.getElementById('studyChapterOverview'),chapterNumber);
 renderPilotBookStudy(id,document.getElementById('canonicalPilotStudy'),document.getElementById('canonicalVerseResearch'));
 activateMain('overview');
}

function showDict(){
 const p=document.getElementById('studyPanel');
 p.innerHTML=`<style>
 .rehla-dictionary{--dict-green:#173c2c;--dict-line:#dfe7e0;--dict-muted:#66766b;color:var(--text,#20352a)}
 .rehla-dictionary-hero{padding:18px;border:1px solid var(--dict-line);border-radius:20px;background:linear-gradient(145deg,#f4f8f4 0%,#fff 70%);position:relative;overflow:hidden}
 .rehla-dictionary-hero:after{content:"";position:absolute;width:150px;height:150px;border:1px solid rgba(23,60,44,.08);border-radius:50%;left:-55px;top:-65px;box-shadow:0 0 0 18px rgba(23,60,44,.025),0 0 0 38px rgba(23,60,44,.02)}
 .rehla-dictionary-eyebrow{font-size:.76rem;font-weight:800;color:#7b6843;letter-spacing:.02em}
 .rehla-dictionary-hero h2{margin:5px 0 7px;font-size:1.45rem;color:var(--dict-green)}
 .rehla-dictionary-hero p{margin:0;color:var(--dict-muted);font-size:.91rem;line-height:1.8;max-width:58ch}
 .dict-search-row{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:7px;margin-top:16px;position:relative;z-index:1}
 .dict-search-row input{width:100%;min-width:0;min-height:48px;padding:11px 13px;border:1px solid #cbd8ce;border-radius:13px;background:#fff;color:#20352a;font:inherit;outline:none}
 .dict-search-row input:focus{border-color:#52765f;box-shadow:0 0 0 3px rgba(23,60,44,.1)}
 .dict-search-row button{min-height:46px;padding:9px 14px;border:0;border-radius:12px;background:var(--dict-green);color:#fff;font:inherit;font-weight:750}
 .dict-search-row button.dict-clear{background:#e9efea;color:#294936}
 .dict-shortcuts{display:flex;gap:7px;flex-wrap:wrap;margin:12px 0 0;position:relative;z-index:1}
 .dict-shortcuts button,.dict-filter{border:1px solid var(--dict-line);border-radius:999px;padding:7px 11px;background:#fff;color:#355341;font:inherit;font-size:.8rem;font-weight:700}
 .dict-shortcuts button{background:#f8faf8}
 .dict-filter-row{display:flex;gap:7px;overflow-x:auto;padding:13px 1px 4px;scrollbar-width:thin}
 .dict-filter[aria-pressed=true]{background:var(--dict-green);border-color:var(--dict-green);color:#fff}
 .dict-overview{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:12px 0}
 .dict-stat{padding:10px 11px;border:1px solid var(--dict-line);border-radius:13px;background:#fff}
 .dict-stat b{display:block;font-size:1.05rem;color:var(--dict-green);font-variant-numeric:tabular-nums}
 .dict-stat span{font-size:.72rem;color:var(--dict-muted)}
 .dict-result-head{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:14px 2px 9px}
 .dict-result-head strong{font-size:.92rem;color:#294936}
 .dict-result-head small{font-size:.76rem;color:var(--dict-muted)}
 .dict-result-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:10px}
 .dict-entry-card{padding:14px;border:1px solid var(--dict-line);border-radius:16px;background:#fff;box-shadow:0 4px 15px rgba(25,53,35,.035);min-width:0}
 .dict-entry-top{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}
 .dict-entry-top h3{margin:0;color:var(--dict-green);font-size:1rem}
 .dict-entry-kind{display:inline-flex;padding:4px 8px;border-radius:999px;background:#edf3ee;color:#496451;font-size:.68rem;font-weight:800;white-space:nowrap}
 .dict-entry-original{margin:10px 0 7px;padding:10px;border-radius:11px;background:#f5f8f5;display:grid;gap:4px}
 .dict-entry-original b{font-size:.72rem;color:var(--dict-muted)}
 .dict-entry-original .dict-lemma{font-family:"SBL Greek","Noto Serif",serif;font-size:1.18rem;color:#203d2b;overflow-wrap:anywhere}
 .dict-entry-original .dict-translit{font-size:.78rem;color:#52685a;direction:ltr;text-align:left}
 .dict-entry-gloss{font-size:.78rem;color:#68766b;line-height:1.6}
 .dict-entry-meaning{margin:9px 0 0;font-size:.94rem;line-height:1.8;color:#263d2e}
 .dict-entry-arabic{margin:5px 0 0;font-size:.8rem;line-height:1.7;color:#596d5e}
 .dict-entry-source{margin-top:10px;padding-top:8px;border-top:1px solid #edf1ed;font-size:.68rem;line-height:1.6;color:#78857b}
 .dict-entry-actions{display:flex;gap:7px;flex-wrap:wrap;margin-top:10px}
 .dict-entry-actions button{border:1px solid #d8e2da;border-radius:9px;padding:6px 9px;background:#f7faf7;color:#355341;font:inherit;font-size:.75rem;font-weight:700}
 .dict-empty{padding:22px 14px;text-align:center;border:1px dashed #cbd8ce;border-radius:15px;background:#f8faf8;color:#637268;line-height:1.8}
 .dict-empty b{display:block;color:#294936;margin-bottom:4px}
 .dict-section-label{margin:15px 2px 8px;font-size:.84rem;font-weight:800;color:#496451}
 .dict-coptic-note{padding:9px 11px;border-radius:10px;background:#fbf8f0;color:#77643f;font-size:.75rem;line-height:1.7}
 .dict-witnesses{margin-top:12px;border:1px solid #dce6dd;border-radius:12px;background:#fbfdfb;overflow:hidden}
 .dict-witnesses summary{padding:10px 11px;color:#315744;font-size:.8rem;font-weight:800;cursor:pointer;list-style:none}
 .dict-witnesses summary::-webkit-details-marker{display:none}
 .dict-witness-body{display:grid;gap:9px;padding:0 10px 10px}
 .dict-witness-group{padding-top:8px;border-top:1px solid #e7eee8}
 .dict-witness-group>strong{display:block;margin-bottom:6px;color:#294936;font-size:.78rem}
 .dict-witness-refs{display:flex;flex-wrap:wrap;gap:5px}
 .dict-witness-refs button{border:1px solid #d5e1d7;border-radius:8px;padding:5px 8px;background:#fff;color:#315744;font:inherit;font-size:.72rem}
 .dict-witness-note{margin:10px 0 0;padding:9px 10px;border-radius:10px;background:#f5f8f5;color:#68776d;font-size:.72rem;line-height:1.7}
 .dict-entry-card{position:relative;overflow:hidden;transition:transform .18s ease,border-color .18s ease,box-shadow .18s ease}
 .dict-entry-card:before{content:"";position:absolute;inset:0 0 auto;height:3px;background:linear-gradient(90deg,#173c2c,#9a875a)}
 .dict-entry-card:hover{transform:translateY(-2px);border-color:#bdcfc0;box-shadow:0 10px 25px rgba(23,60,44,.09)}
 .dict-entry-top h3{font-size:1.08rem;letter-spacing:.02em}
 .dict-entry-original{border:1px solid #e4ece5;background:linear-gradient(145deg,#f2f7f2,#fbfcfa)}
 .dict-entry-original .dict-lemma{font-size:1.4rem;line-height:1.8}
 .dict-entry-meaning{font-size:.98rem;font-weight:650}
 .dict-entry-actions button{min-height:38px;cursor:pointer;transition:background .15s,border-color .15s}
 .dict-entry-actions button:hover,.dict-witness-refs button:hover{background:#eaf2eb;border-color:#a9c0ad}
 .dict-witnesses{margin-top:11px;border:1px solid #e0e9e1;border-radius:12px;background:#fbfdfb;overflow:hidden}
 .dict-witnesses>summary{padding:11px 12px;cursor:pointer;font-size:.8rem;font-weight:800;color:#294936;list-style:none}
 .dict-witnesses>summary::-webkit-details-marker{display:none}
 .dict-witnesses>summary:after{content:"＋";float:left;color:#64806a}
 .dict-witnesses[open]>summary:after{content:"−"}
 .dict-witness-body{padding:0 11px 12px;max-height:420px;overflow:auto}
 .dict-witness-group{padding-top:10px;margin-top:8px;border-top:1px solid #e7eee8}
 .dict-witness-refs button{cursor:pointer;min-width:58px;min-height:34px}
 .dict-witness-ref-static{display:inline-flex;padding:5px 8px;color:#758176;font-size:.75rem}
 .dict-witnesses-possible{border-style:dashed;background:#fcfbf7}
 .dict-witnesses-possible>summary{color:#6c5b37}
 .dict-witness-modal{position:fixed;inset:0;z-index:10050;display:grid;place-items:center;padding:18px}
 .dict-witness-backdrop{position:absolute;inset:0;background:rgba(13,28,19,.66);backdrop-filter:blur(4px)}
 .dict-witness-dialog{position:relative;width:min(100%,620px);max-height:min(88dvh,780px);overflow:hidden;display:flex;flex-direction:column;border:1px solid #dce7dd;border-radius:22px;background:#fff;box-shadow:0 24px 80px rgba(0,0,0,.28)}
 .dict-witness-dialog-head{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:17px 18px;background:linear-gradient(140deg,#173c2c,#28563e);color:#fff}
 .dict-witness-dialog-head span{font-size:.72rem;opacity:.8}
 .dict-witness-dialog-head h2{margin:4px 0 0;font-size:1.05rem;color:#fff}
 .dict-witness-close{width:38px;height:38px;border:1px solid rgba(255,255,255,.35);border-radius:50%;background:rgba(255,255,255,.12);color:#fff;font-size:1.5rem;cursor:pointer}
 .dict-witness-dialog-body{padding:15px;overflow:auto;display:grid;gap:12px}
 .dict-witness-text-card{border:1px solid #e0e9e1;border-radius:15px;padding:13px;background:#fbfdfb}
 .dict-witness-text-label{display:flex;justify-content:space-between;gap:8px;align-items:center;color:#355341}
 .dict-witness-text-label b{font-size:.82rem}
 .dict-witness-text-label span{font-size:.68rem;color:#829087}
 .dict-witness-text-card p{margin:12px 0 0;font-size:1.13rem;line-height:2;overflow-wrap:anywhere;color:#20392b}
 .dict-witness-original p{font-family:"SBL Greek","SBL Hebrew","Noto Serif",serif;font-size:1.3rem}
 .dict-witness-arabic{background:#f8faf8}
 .dict-witness-loading,.dict-witness-error{padding:22px;text-align:center;color:#68776d;line-height:1.8}
 .dict-witness-dialog footer{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:11px 15px;border-top:1px solid #e8eee8;color:#879188;font-size:.7rem}
 .dict-witness-dialog footer button{border:0;border-radius:10px;padding:9px 16px;background:#173c2c;color:#fff;font:inherit;cursor:pointer}
 @media(max-width:560px){.dict-result-grid{grid-template-columns:1fr}.dict-witness-modal{padding:0;align-items:end}.dict-witness-dialog{width:100%;max-height:90dvh;border-radius:20px 20px 0 0}.dict-witness-dialog-body{padding:12px}.dict-witness-text-card p{font-size:1.04rem}}

 @media(max-width:430px){.dict-search-row{grid-template-columns:minmax(0,1fr) auto}.dict-search-row .dict-clear{grid-column:2}.dict-overview{gap:6px}.dict-stat{padding:9px 7px}.dict-stat span{font-size:.67rem}}
 </style>
 <section class="rehla-dictionary" dir="rtl">
  <div class="rehla-dictionary-hero">
   <div class="rehla-dictionary-eyebrow">مركز المعاجم والفهارس</div>
   <h2>قاموس رِحلة</h2>
   <p>ابحث في المعاني العربية، واللمّات اليونانية والعبرية، والنطق، وأرقام Strong. كل مدخل يعرض بياناته ومصدره بوضوح.</p>
   <div class="dict-search-row">
    <input id="dictQ" type="search" autocomplete="off" spellcheck="false" aria-label="ابحث في قاموس رِحلة" placeholder="مثال: G5037 أو محبة أو νόμος">
    <button id="dictGo" type="button">ابحث</button>
    <button id="dictClear" class="dict-clear" type="button" aria-label="مسح البحث">مسح</button>
   </div>
   <div class="dict-shortcuts" aria-label="عمليات بحث مقترحة">
    <button type="button" data-dict-query="G5037">G5037</button>
    <button type="button" data-dict-query="G3551">G3551</button>
    <button type="button" data-dict-query="G1125">G1125</button>
    <button type="button" data-dict-query="H7225">H7225</button>
    <button type="button" data-dict-query="محبة">محبة</button>
    <button type="button" data-dict-query="نعمة">نعمة</button>
   </div>
  </div>
  <div class="dict-filter-row" role="group" aria-label="تصفية أنواع النتائج">
   <button type="button" class="dict-filter" data-dict-filter="all" aria-pressed="true">الكل</button>
   <button type="button" class="dict-filter" data-dict-filter="strong" aria-pressed="false">Strong واللغات الأصلية</button>
   <button type="button" class="dict-filter" data-dict-filter="concept" aria-pressed="false">المفاهيم العربية</button>
   <button type="button" class="dict-filter" data-dict-filter="coptic" aria-pressed="false">المفردات القبطية</button>
  </div>
  <div class="dict-overview" id="dictOverview" aria-live="polite"></div>
  <div id="dictRows" aria-live="polite"></div>
 </section>`;
 const originalLinks={
  'نعمة':[{id:'G5485',ref:'أف 2:8'}],'إيمان':[{id:'G4102',ref:'عب 11:1'}],
  'عهد':[{id:'H1285',ref:'خر 24:7'},{id:'G1242',ref:'لو 22:20'}],
  'ملكوت الله':[{id:'G0932',ref:'مر 1:15'}],'إنجيل':[{id:'G2098',ref:'مر 1:1'}],
  'تلميذ':[{id:'G3101',ref:'لو 9:23'}],'روح القدس':[{id:'G4151',ref:'أع 2:1'}],
  'خلاص':[{id:'G4991',ref:'يو 4:22'}],'بر':[{id:'G1343',ref:'مت 5:6'}],
  'خطية':[{id:'G0266',ref:'رو 5:12'}],'كنيسة':[{id:'G1577',ref:'أع 2:42'}],
  'حكمة':[{id:'G4678',ref:'يع 1:5'}],'رجاء':[{id:'G1680',ref:'رو 15:13'}],
  'محبة':[{id:'G0026',ref:'1كو 13:4'}],'خلق':[{id:'H1254',ref:'تك 1:1'}],
  'الله':[{id:'H0430',ref:'تك 1:1'}],'كلمة':[{id:'H1697',ref:'تث 8:3'}],
  'روح':[{id:'H7307',ref:'تك 1:2'}],'سلام':[{id:'H7965',ref:'مز 29:11'}]
 };
 let localLexicon=null,localLexiconPromise=null,localCopticLexicon=null,activeFilter='all';
 let localStrongVerseIndex=null,localStrongVerseIndexPromise=null,localWlcStrongVerseIndex=null,localWlcStrongVerseIndexPromise=null,localLxxStrongVerseIndex=null,localLxxStrongVerseIndexPromise=null,dictRenderSequence=0;
 const loadStrongVerseIndex=async()=>{if(localStrongVerseIndex)return localStrongVerseIndex;if(!localStrongVerseIndexPromise){localStrongVerseIndexPromise=(async()=>{const manifestResponse=await fetch('./data/strongs-verse-index-manifest.json?v=1',{cache:'force-cache'});if(!manifestResponse.ok)throw new Error('Strong verse index manifest unavailable');const manifest=await manifestResponse.json();const chunks=await Promise.all((manifest.indexed_files||[]).map(async file=>{const response=await fetch(file.path,{cache:'force-cache'});if(!response.ok)throw new Error('Strong verse index chunk unavailable: '+file.path);return await response.json()}));const index=Object.create(null);for(const chunk of chunks){for(const [id,byBook] of Object.entries(chunk)){if(id==='_meta')continue;index[id]=Object.assign(index[id]||{},byBook)}}index._meta=manifest;localStrongVerseIndex=index;return index})().catch(error=>{console.warn('Rehla Strong verse index unavailable',error);localStrongVerseIndexPromise=null;return null})}return await localStrongVerseIndexPromise};
 const loadWlcStrongVerseIndex=async()=>{
  if(localWlcStrongVerseIndex)return localWlcStrongVerseIndex;
  if(!localWlcStrongVerseIndexPromise){
   localWlcStrongVerseIndexPromise=(async()=>{
    const manifestResponse=await fetch('./data/word-study/manifest.json',{cache:'force-cache'});
    if(!manifestResponse.ok)throw new Error('WLC word-study manifest unavailable');
    const manifest=await manifestResponse.json();
    const sourceCommit=manifest.sources?.wlc?.commit||'unversioned';
    const cacheKey=new Request(new URL('./data/strongs-verse-index-wlc-runtime-v2.json?source='+encodeURIComponent(sourceCommit),location.href).href);
    let dataCache=null;
    try{
     dataCache=await caches.open('rehla-data-v1');
     const cached=await dataCache.match(cacheKey);
     if(cached){
      const cachedIndex=await cached.json();
      if(cachedIndex?._meta?.sourceCommit===sourceCommit){localWlcStrongVerseIndex=cachedIndex;return cachedIndex}
     }
    }catch(error){console.warn('WLC Strong index cache unavailable; rebuilding locally',error)}
    if(typeof DecompressionStream!=='function')throw new Error('This browser cannot decompress the local WLC corpus');
    const index=Object.create(null);
    let verseRecords=0,wordRecords=0,strongOccurrences=0;
    const sourceBooks=Object.entries(manifest.wlc||{});
    for(let offset=0;offset<sourceBooks.length;offset+=4){
     const batch=sourceBooks.slice(offset,offset+4);
     await Promise.all(batch.map(async([book,file])=>{
      const response=await fetch(file.path,{cache:'force-cache'});
      if(!response.ok)throw new Error('WLC source unavailable: '+file.path);
      const compressedBytes=await response.arrayBuffer();
      const byteView=new Uint8Array(compressedBytes);
      const isGzip=byteView.length>2&&byteView[0]===31&&byteView[1]===139;
      const sourceText=isGzip
       ?await new Response(new Blob([compressedBytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text()
       :new TextDecoder('utf-8').decode(compressedBytes);
      let bookVerses=0,bookWords=0;
      for(const line of sourceText.split(/\r?\n/)){
       if(!line.trim())continue;
       const record=JSON.parse(line);
       bookVerses++;
       const chapter=Number(record.chapter),verse=Number(record.verse);
       if(!Number.isInteger(chapter)||!Number.isInteger(verse))throw new Error('Invalid source-native WLC reference in '+book);
       const reference=chapter+':'+verse;
       for(const word of record.words||[]){
        bookWords++;
        const raw=Array.isArray(word.strongs)?word.strongs.join(' '):String(word.strongs||'');
        const matches=raw.match(/\bH0*(\d{1,4})([A-Z])?\b/gi)||[];
        for(const match of matches){
         const parsed=match.toUpperCase().match(/^H0*(\d{1,4})([A-Z]?)$/);
         const digits=parsed[1];
         const baseId='H'+digits.padStart(4,'0');
         const extendedId=baseId+parsed[2];
         const id=parsed[2]&&localLexicon?.[extendedId]?.language==='hebrew'?extendedId:baseId;
         const byBook=index[id]||(index[id]=Object.create(null));
         const refs=byBook[book]||(byBook[book]=[]);
         if(refs[refs.length-1]!==reference)refs.push(reference);
         strongOccurrences++;
        }
       }
      }
      if(bookVerses!==Number(file.verses)||bookWords!==Number(file.words))throw new Error('WLC manifest coverage mismatch for '+book+': '+bookVerses+'/'+bookWords);
      verseRecords+=bookVerses;wordRecords+=bookWords;
     }));
    }
    index._meta={source:'Westminster Leningrad Codex / MorphHB',sourceCommit,books:sourceBooks.length,verseRecords,wordRecords,strongOccurrences,strongIds:Object.keys(index).length,numbering:'Source-native WLC chapter and verse fields'};
    localWlcStrongVerseIndex=index;
    if(dataCache){try{await dataCache.put(cacheKey,new Response(JSON.stringify(index),{headers:{'Content-Type':'application/json'}}))}catch(error){console.warn('WLC Strong index could not be persisted; it remains available for this session',error)}}
    return index;
   })().catch(error=>{console.warn('Rehla WLC Strong verse index unavailable',error);localWlcStrongVerseIndexPromise=null;return null});
  }
  return await localWlcStrongVerseIndexPromise;
 };
 // LXX crosswalk accepts unique exact-lemma matches only; ambiguous Strong candidates never become visible witnesses.
 const loadLxxStrongVerseIndex=async()=>{
  if(localLxxStrongVerseIndex)return localLxxStrongVerseIndex;
  if(!localLxxStrongVerseIndexPromise){
   localLxxStrongVerseIndexPromise=(async()=>{
    if(typeof DecompressionStream!=='function')throw new Error('This browser cannot decompress the local LXX crosswalk');
    const response=await fetch('./data/strongs-verse-index-lxx.json.gz?v=1',{cache:'force-cache'});
    if(!response.ok)throw new Error('LXX Strong lemma crosswalk unavailable');
    const compressed=await response.arrayBuffer();
    const decoded=await new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
    const payload=JSON.parse(decoded);
    if(payload?._meta?.confidence!=='unique-exact-lemma'||!payload?.index)throw new Error('LXX Strong crosswalk acceptance metadata is invalid');
    localLxxStrongVerseIndex=payload;
    return payload;
   })().catch(error=>{console.warn('Rehla LXX Strong lemma crosswalk unavailable',error);localLxxStrongVerseIndexPromise=null;return null});
  }
  return await localLxxStrongVerseIndexPromise;
 };
 const loadLexicon=async()=>{if(localLexicon)return localLexicon;if(!localLexiconPromise){localLexiconPromise=(async()=>{const r=await fetch('./data/strongs-ar.json?v=35',{cache:'no-cache'});if(!r.ok)throw new Error('HTTP '+r.status);const lexicon=await r.json();for(const [path,language] of [['./data/hebrew-strongs-card-index.json?v=2','hebrew'],['./data/greek-strongs-card-index.json?v=4','greek']]){try{const sourceResponse=await fetch(path,{cache:'force-cache'});if(sourceResponse.ok){const bridge=await sourceResponse.json();for(const [id,fields] of Object.entries(bridge.entries||{})){if(lexicon[id]&&lexicon[id].language===language)Object.assign(lexicon[id],fields)}}}catch(sourceError){console.warn(language+' Strong source metadata bridge unavailable',sourceError)}}localLexicon=lexicon;return localLexicon})().catch(e=>{console.error('Rehla dictionary load failed',e);localLexiconPromise=null;return null})}return await localLexiconPromise};
 const loadCopticLexicon=async()=>{if(localCopticLexicon)return localCopticLexicon;try{const r=await fetch('./data/BOHAIRIC_LEXICON_SEED.json',{cache:'force-cache'});if(!r.ok)return null;localCopticLexicon=await r.json();return localCopticLexicon}catch(e){return null}};
 const digits=s=>String(s||'').replace(/[٠-٩]/g,ch=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(ch))).replace(/[۰-۹]/g,ch=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(ch)));
 const queryKey=s=>{let q=searchKey(digits(String(s||'').trim()));q=q.replace(/^([gh])\s*0*(\d{1,4})([a-z]?)$/i,(_,prefix,num,suffix)=>prefix+num.padStart(4,'0')+suffix.toUpperCase());return q};
 const entrySearchText=(id,e)=>[id,e.meaning,(e.arabic||[]).join(' '),e.pronunciation,e.sourceLemma,e.sourceTransliteration,String(e.sourceTransliteration||'').replace(/[.\s-]/g,''),e.sourceGloss,e.source].join(' ');
 const lxxBookCodes={'1-chronicles':'1CH','1-esdras':'1ES','1-kings':'1KI','1-maccabees':'1MA','1-samuel':'1SA','2-chronicles':'2CH','2-esdras':'2ES','2-kings':'2KI','2-maccabees':'2MA','2-samuel':'2SA','3-maccabees':'3MA','4-maccabees':'4MA','amos':'AMO','baruch':'BAR','bel-and-the-dragon':'BEL','bel-and-the-dragon-theodotion':'BEL','daniel':'DAN','daniel-theodotion':'DAN','deuteronomy':'DEU','ecclesiastes':'ECC','esther-greek':'EST','exodus':'EXO','ezekiel':'EZK','genesis':'GEN','habakkuk':'HAB','haggai':'HAG','hosea':'HOS','isaiah':'ISA','jeremiah-lxx':'JER','job-lxx':'JOB','joel':'JOL','jonah':'JON','joshua':'JOS','joshua-vaticanus-b':'JOS','judges':'JDG','judges-vaticanus-b':'JDG','judith':'JDT','lamentations':'LAM','letter-of-jeremiah':'LJE','leviticus':'LEV','malachi':'MAL','micah':'MIC','nahum':'NAM','numbers':'NUM','obadiah':'OBA','psalms-lxx':'PSA','ruth':'RUT','sirach':'SIR','song-of-solomon':'SNG','susanna':'SUS','susanna-theodotion':'SUS','tobit':'TOB','tobit-sinaiticus':'TOB','wisdom':'WIS','zechariah':'ZEC','zephaniah':'ZEP'};
 const ntBookCodes=new Set(['MAT','MRK','LUK','JHN','ACT','ROM','1CO','2CO','GAL','EPH','PHP','COL','1TH','2TH','1TI','2TI','TIT','PHM','HEB','JAS','1PE','2PE','1JN','2JN','3JN','JUD','REV']);
 const openDictionaryWitness=async(bookCode,reference,language='auto')=>{
  const code=String(bookCode||'').toUpperCase(),refText=String(reference||'').trim(),parts=refText.match(/(?:^|\s)(\d+):(\d+[a-z]?)$/i),chapter=Number(parts?.[1]),verse=String(parts?.[2]||'');
  if(!code||!Number.isInteger(chapter)||!verse)return;
  const mode=language==='auto'?(ntBookCodes.has(code)?'greek':'hebrew'):language;
  const bookName=books.find(book=>book.id===code)?.name||code;
  let modal=document.getElementById('dictWitnessDialog');if(modal)modal.remove();
  modal=document.createElement('div');modal.id='dictWitnessDialog';modal.className='dict-witness-modal';
  modal.innerHTML='<div class="dict-witness-backdrop" data-dict-modal-close></div><section class="dict-witness-dialog" role="dialog" aria-modal="true" aria-labelledby="dictWitnessTitle" dir="rtl"><header class="dict-witness-dialog-head"><div><span>شاهد من النص الكتابي</span><h2 id="dictWitnessTitle">'+esc(bookName)+' · '+esc(chapter+':'+verse)+'</h2></div><button type="button" class="dict-witness-close" data-dict-modal-close aria-label="إغلاق">×</button></header><div class="dict-witness-dialog-body"><div class="dict-witness-loading">جاري تحميل النصين من المخزون المحلي…</div></div><footer><span>نصوص رِحلة المحلية</span><button type="button" data-dict-modal-close>إغلاق</button></footer></section>';
  document.body.appendChild(modal);
  const close=()=>{modal.remove();document.removeEventListener('keydown',onKey)},onKey=event=>{if(event.key==='Escape')close()};
  modal.querySelectorAll('[data-dict-modal-close]').forEach(button=>button.addEventListener('click',close));document.addEventListener('keydown',onKey);
  const body=modal.querySelector('.dict-witness-dialog-body');
  try{if(typeof window.rehlaGetStudyVerseTexts!=='function')throw new Error('Local study text service is unavailable');const texts=await window.rehlaGetStudyVerseTexts(code,chapter,verse);if(!modal.isConnected)return;
   const original=mode==='hebrew'?texts.hebrew:texts.greek,originalTitle=mode==='hebrew'?'العبرية · WLC':(mode==='lxx'?'اليونانية · السبعينية':'اليونانية · RP2018');
   body.innerHTML='<section class="dict-witness-text-card dict-witness-original"><div class="dict-witness-text-label"><b>'+originalTitle+'</b><span>النص الأصلي</span></div><p dir="'+(mode==='hebrew'?'rtl':'ltr')+'" lang="'+(mode==='hebrew'?'he':'grc')+'">'+(original?esc(original):'لا يتوفر نص هذه الآية في المصدر المحلي المحدد.')+'</p></section><section class="dict-witness-text-card dict-witness-arabic"><div class="dict-witness-text-label"><b>العربية · فان دايك</b><span>النص العربي</span></div><p dir="rtl" lang="ar">'+(texts.arabic?esc(texts.arabic):'لا يتوفر نص عربي محلي لهذه الآية في نسخة فان دايك.')+'</p></section>';
  }catch(error){if(modal.isConnected)body.innerHTML='<div class="dict-witness-error">تعذر تحميل نص الشاهد من المخزون المحلي.</div>';console.warn('Dictionary witness modal failed',error)}
 };
 const openDictionaryReference=(reference,language='auto')=>{const value=String(reference||'').trim().replace(/^([12])\s+(?=[أ-ي])/,'$1');const match=value.match(/^([أ-ي0-9]+)\s+(\d+)(?::(\d+))?$/);const code=match&&refs[match[1]];if(code)openDictionaryWitness(code,match[2]+':'+(match[3]||'1'),language)};
 const witnessGroupMarkup=(groups,language)=>groups.map(([book,refs])=>{const code=language==='lxx'?lxxBookCodes[book]:book,name=books.find(item=>item.id===code)?.name||book;return '<section class="dict-witness-group"><strong>'+esc(name)+' · '+refs.length.toLocaleString('ar-EG')+' موضعًا</strong><div class="dict-witness-refs">'+refs.map(ref=>code?'<button type="button" data-dict-witness-book="'+esc(code)+'" data-dict-witness-ref="'+esc(ref)+'" data-dict-witness-language="'+esc(language)+'">'+esc(ref)+'</button>':'<span class="dict-witness-ref-static">'+esc(ref)+'</span>').join('')+'</div></section>'}).join('');
 const strongMatches=(lex,q)=>{const exact=q.match(/^([gh])0*(\d{1,4})([a-z]?)$/i);const exactId=exact?exact[1].toUpperCase()+exact[2].padStart(4,'0')+exact[3].toUpperCase():'';return Object.entries(lex||{}).filter(([id,e])=>/^([GH])\d{4}[A-Z]?$/.test(id)&&e&&typeof e==='object'&&e.language&&e.meaning&&(!q||(exactId?id===exactId:queryKey(entrySearchText(id,e)).includes(q))))};
 const strongCard=(id,e)=>{
  const sourceIndex=e.language==='greek'?localStrongVerseIndex:localWlcStrongVerseIndex,byBook=sourceIndex?.[id]||{},groups=Object.entries(byBook).filter(([,refs])=>Array.isArray(refs)&&refs.length),witnessCount=groups.reduce((sum,[,refs])=>sum+refs.length,0);
  const witnessMarkup=e.language==='greek'?(!localStrongVerseIndex?'<p class="dict-witness-note">تعذر تحميل فهرس RP2018 المحلي.</p>':(witnessCount?'<details class="dict-witnesses" data-dict-witnesses="'+esc(id)+'"><summary>شواهد العهد الجديد · '+witnessCount.toLocaleString('ar-EG')+' موضعًا في '+groups.length.toLocaleString('ar-EG')+' أسفار</summary><div class="dict-witness-body">'+witnessGroupMarkup(groups,'greek')+'</div></details>':'<p class="dict-witness-note">لا توجد مواضع لهذا الرقم في فهرس RP2018 المحلي.</p>')):(!localWlcStrongVerseIndex?'<p class="dict-witness-note">تعذر تحميل فهرس WLC العبري المحلي.</p>':(witnessCount?'<details class="dict-witnesses" data-dict-witnesses="'+esc(id)+'"><summary>شواهد العهد القديم · WLC · '+witnessCount.toLocaleString('ar-EG')+' موضعًا في '+groups.length.toLocaleString('ar-EG')+' أسفار</summary><div class="dict-witness-body">'+witnessGroupMarkup(groups,'hebrew')+'</div></details>':'<p class="dict-witness-note">لا توجد مواضع لهذا الرقم في فهرس WLC المحلي.</p>'));
  const lxxByBook=e.language==='greek'?(localLxxStrongVerseIndex?.index?.[id]||{}):{},lxxGroups=Object.entries(lxxByBook).filter(([,refs])=>Array.isArray(refs)&&refs.length),lxxRefCount=lxxGroups.reduce((sum,[,refs])=>sum+refs.length,0),lxxWordCount=Number(localLxxStrongVerseIndex?.wordOccurrencesByStrong?.[id]||0);
  const ambiguousByBook=e.language==='greek'?(localLxxStrongVerseIndex?.ambiguousIndex?.[id]||{}):{},ambiguousGroups=Object.entries(ambiguousByBook).filter(([,refs])=>Array.isArray(refs)&&refs.length),ambiguousRefCount=ambiguousGroups.reduce((sum,[,refs])=>sum+refs.length,0),ambiguousWordCount=Number(localLxxStrongVerseIndex?.ambiguousWordOccurrencesByStrong?.[id]||0);
  const lxxWitnessMarkup=e.language!=='greek'?'':(!localLxxStrongVerseIndex?'<p class="dict-witness-note">تعذر تحميل فهرس مطابقة لمم السبعينية المحلي.</p>':((lxxGroups.length?'<details class="dict-witnesses" data-dict-lxx-witnesses="'+esc(id)+'"><summary>مواضع المطابقة الفريدة في السبعينية · '+lxxWordCount.toLocaleString('ar-EG')+' كلمة في '+lxxRefCount.toLocaleString('ar-EG')+' موضعًا</summary><div class="dict-witness-body">'+witnessGroupMarkup(lxxGroups,'lxx')+'</div></details>':'')+(ambiguousGroups.length?'<details class="dict-witnesses dict-witnesses-possible" data-dict-lxx-ambiguous="'+esc(id)+'"><summary>مواضع اللمّة المحتملة في السبعينية · '+ambiguousWordCount.toLocaleString('ar-EG')+' كلمة في '+ambiguousRefCount.toLocaleString('ar-EG')+' موضعًا</summary><div class="dict-witness-body"><p class="dict-witness-note">هذه مواضع ظهرت فيها اللمّة نفسها مع أكثر من رقم Strong محتمل. نعرضها كلها للبحث، من دون نسبتها إلى رقم واحد على سبيل الجزم.</p>'+witnessGroupMarkup(ambiguousGroups,'lxx')+'</div></details>':'')+(!lxxGroups.length&&!ambiguousGroups.length?'<p class="dict-witness-note">لا توجد مواضع لمّة مرتبطة بهذا المدخل في ملفات السبعينية المحلية.</p>':'')));
  const sourceLabel=e.sourceAttribution||(e.sourceName?e.sourceName+' · '+(e.sourceRepository||''):e.source||'قاموس رِحلة المحلي'),sourceLicense=e.sourceLicense||((e.source||'').match(/CC BY-SA|CC BY 4\.0/)||[])[0]||'';
  const reviewMarkup=e.reviewStatus==='source-reviewed'?'<div class="dict-entry-source">حالة المراجعة: تمت مراجعة بيانات المصدر · '+esc(e.reviewedAt||'تاريخ غير مسجل')+'</div>':(e.sourceReviewStatus==='source-reviewed'?'<div class="dict-entry-source">حالة المراجعة: تمت مراجعة بيانات المصدر · '+esc(e.reviewedAt||'تاريخ غير مسجل')+'</div>':(e.sourceReviewStatus==='exact-strong-id-linked'?'<div class="dict-entry-source">حالة المصدر: ربط بمعرّف Strong المطابق · '+esc(e.sourceLinkedAt||'2026-12-29')+' · بيانات المصدر غير معتمدة كمراجعة تحريرية مستقلة.</div>':'<div class="dict-entry-source">حالة المراجعة: لا يوجد سجل مراجعة مصدرية مستقل.</div>'));
  return '<article class="dict-entry-card"><div class="dict-entry-top"><h3>'+esc(id)+'</h3><span class="dict-entry-kind">'+(e.language==='greek'?'يوناني':'عبري')+'</span></div>'+(e.sourceLemma?'<div class="dict-entry-original"><b>المدخل في اللغة الأصلية</b><span class="dict-lemma" dir="ltr" lang="'+(e.language==='greek'?'grc':'he')+'">'+esc(e.sourceLemma)+'</span>'+(e.sourceTransliteration?'<span class="dict-translit">'+esc(e.sourceTransliteration)+'</span>':'')+(e.sourceGloss?'<span class="dict-entry-gloss">المقابل المعجمي: '+esc(e.sourceGloss)+'</span>':'')+'</div>':'')+(e.pronunciation?'<p class="dict-entry-arabic"><b>النطق بالعربية:</b> '+esc(e.pronunciation)+'</p>':'')+'<p class="dict-entry-meaning">'+esc(e.meaning)+'</p>'+(e.arabic?.length?'<p class="dict-entry-arabic"><b>المعاني العربية:</b> '+esc(e.arabic.join('، '))+'</p>':'')+(e.sourceDefinition?'<details class="dict-source-definition"><summary>تعريف المعجم الأصلي</summary><p>'+esc(e.sourceDefinition)+'</p></details>':'')+(e.sourceMorphology?'<div class="dict-entry-source">التحليل الصرفي في المصدر: '+esc(e.sourceMorphology)+'</div>':'')+witnessMarkup+lxxWitnessMarkup+reviewMarkup+'<div class="dict-entry-source">المصدر: '+esc(sourceLabel)+(sourceLicense?' · الترخيص: '+esc(sourceLicense):'')+'</div><div class="dict-entry-actions"><button type="button" data-dict-copy="'+esc(id)+'">نسخ رقم Strong</button></div></article>';
 };
 const conceptCard=x=>{const links=(originalLinks[x[0]]||[]).filter(link=>{const e=localLexicon?.[link.id];return e&&typeof e==='object'&&e.language&&e.meaning});return'<article class="dict-entry-card"><div class="dict-entry-top"><h3>'+esc(x[0])+'</h3><span class="dict-entry-kind">مفهوم عربي</span></div><p class="dict-entry-meaning">'+esc(x[1])+'</p><div class="dict-entry-actions"><button type="button" class="secondary study-ref" data-ref="'+esc(x[2])+'">افتح الشاهد: '+esc(x[2])+'</button></div>'+(links.length?'<div class="dict-entry-original"><b>مدخل مرتبط باللغة الأصلية</b>'+links.map(link=>'<div><span dir="ltr">'+esc(link.id)+'</span> · '+esc(localLexicon[link.id].meaning)+' <button type="button" class="secondary study-original-ref" data-original-ref="'+esc(link.ref)+'" data-witness-language="'+(link.id.startsWith('H')?'hebrew':'greek')+'">افتح الشاهد</button></div>').join('')+'</div>':'')+'</article>'};
 let lastQuery='';
 const render=async()=>{
  const sequence=++dictRenderSequence;
  const input=p.querySelector('#dictQ'),q=queryKey(input?.value||''),lex=await loadLexicon(),coptic=await loadCopticLexicon();
  const validStrong=Object.entries(lex||{}).filter(([id,e])=>/^([GH])\d{4}[A-Z]?$/.test(id)&&e&&typeof e==='object'&&e.language&&e.meaning);
  const popularIds=['G0026','G2316','G2962','G2424','G5547','G4151'];
  const strong=activeFilter==='concept'||activeFilter==='coptic'?[]:(q?strongMatches(lex,q).slice(0,36):activeFilter==='strong'?popularIds.map(id=>[id,lex?.[id]]).filter(([,e])=>e&&typeof e==='object'):[]);
  const concepts=activeFilter==='strong'||activeFilter==='coptic'||(!q&&activeFilter==='all')?[]:dict.filter(x=>!q||queryKey([x[0],x[1],x[2]].join(' ')).includes(q)).slice(0,24);
  const copticEntries=activeFilter==='strong'||activeFilter==='concept'||(!q&&activeFilter==='all')?[]:(coptic?.entries||[]).filter(e=>{const forms=(e.forms||[]).filter(f=>f.dialect==='B').map(f=>f.form);return !q||queryKey([e.lemma,e.arabic_gloss,e.english_gloss,String(e.id),...forms].join(' ')).includes(q)}).slice(0,18);
  const visibleStrong=strong;
  if(visibleStrong.some(([,entry])=>entry.language==='greek')){await loadStrongVerseIndex();await loadLxxStrongVerseIndex();}
  if(visibleStrong.some(([,entry])=>entry.language==='hebrew'))await loadWlcStrongVerseIndex();
  if(sequence!==dictRenderSequence||!p.isConnected)return;
  p.querySelector('#dictOverview').innerHTML='<div class="dict-stat"><b>'+validStrong.filter(([id])=>id.startsWith('G')).length+'</b><span>مداخل يونانية</span></div><div class="dict-stat"><b>'+validStrong.filter(([id])=>id.startsWith('H')).length+'</b><span>مداخل عبرية</span></div><div class="dict-stat"><b>'+((coptic?.entries||[]).length)+'</b><span>سجلات قبطية بحثية</span></div>';
  let html='';
  if(visibleStrong.length){html+='<div class="dict-result-head"><strong>'+(q?'نتائج Strong واللغات الأصلية':'مداخل مقترحة')+'</strong><small>'+visibleStrong.length+' نتيجة</small></div><div class="dict-result-grid">'+visibleStrong.map(([id,e])=>strongCard(id,e)).join('')+'</div>'}
  if(concepts.length){html+='<div class="dict-result-head"><strong>المفاهيم والمعاني العربية</strong><small>'+concepts.length+' نتيجة</small></div><div class="dict-result-grid">'+concepts.map(conceptCard).join('')+'</div>'}
  if(copticEntries.length){html+='<div class="dict-result-head"><strong>المفردات القبطية البحيرية</strong><small>'+copticEntries.length+' سجل بحثي</small></div><div class="dict-coptic-note">هذه بيانات بحثية قابلة للتتبع، وليست معجمًا منشورًا معتمدًا. تظهر الصيغ المسجلة في المصدر فقط.</div><div class="dict-result-grid">'+copticEntries.map(e=>{const forms=(e.forms||[]).filter(f=>f.dialect==='B');return'<article class="dict-entry-card"><div class="dict-entry-top"><h3 dir="ltr">'+esc(e.lemma)+'</h3><span class="dict-entry-kind">قبطي بحيري</span></div><p class="dict-entry-meaning">'+forms.map(f=>'<span dir="ltr">'+esc(f.form)+'</span>').join('، ')+'</p><p class="dict-entry-arabic"><b>المعنى:</b> '+esc(e.arabic_gloss||'لم يثبت بعد')+'</p><div class="dict-entry-source">رقم المدخل '+esc(e.id)+' · '+esc(e.part_of_speech||'النوع قيد المراجعة')+'</div>'+(e.source_url?'<div class="dict-entry-actions"><a href="'+esc(e.source_url)+'" target="_blank" rel="noopener">مصدر المدخل</a></div>':'')+'</article>'}).join('')+'</div>'}
  const count=visibleStrong.length+concepts.length+copticEntries.length;
  if(q&&!count)html='<div class="dict-empty"><b>لم نعثر على مدخل مطابق</b>جرّب رقم Strong مثل G5037، أو كلمة عربية، أو اللمّة اليونانية أو العبرية.</div>';
  if(!q&&!count)html='<div class="dict-empty"><b>ابدأ البحث في القاموس</b>اكتب رقم Strong أو معنى عربي أو كلمة من اللغات الأصلية.</div>';
  p.querySelector('#dictRows').innerHTML=html||'<div class="dict-empty">لا توجد نتائج في هذا التصنيف.</div>';
  p.querySelectorAll('[data-ref]').forEach(b=>b.onclick=()=>openDictionaryReference(b.dataset.ref,b.dataset.witnessLanguage||'auto'));
  p.querySelectorAll('[data-original-ref]').forEach(b=>b.onclick=()=>openDictionaryReference(b.dataset.originalRef,b.dataset.witnessLanguage||'auto'));
  p.querySelectorAll('[data-dict-witness-book]').forEach(button=>button.addEventListener('click',()=>openDictionaryWitness(button.dataset.dictWitnessBook,button.dataset.dictWitnessRef,button.dataset.dictWitnessLanguage)));

  p.querySelectorAll('[data-dict-copy]').forEach(b=>b.onclick=async()=>{const value=b.dataset.dictCopy;try{await navigator.clipboard.writeText(value);b.textContent='تم النسخ'}catch{const temp=document.createElement('textarea');temp.value=value;p.appendChild(temp);temp.select();document.execCommand('copy');temp.remove();b.textContent='تم النسخ'}});
  lastQuery=q;
 };
 const input=p.querySelector('#dictQ');
 p.querySelector('#dictGo').onclick=render;
 input.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();render()}});
 input.addEventListener('input',render);
 p.querySelector('#dictClear').onclick=()=>{input.value='';activeFilter='all';p.querySelectorAll('[data-dict-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.dictFilter==='all')));render();input.focus()};
 p.querySelectorAll('[data-dict-query]').forEach(b=>b.onclick=()=>{input.value=b.dataset.dictQuery;activeFilter='all';p.querySelectorAll('[data-dict-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.dictFilter==='all')));render();input.focus()});
 p.querySelectorAll('[data-dict-filter]').forEach(b=>b.onclick=()=>{activeFilter=b.dataset.dictFilter;p.querySelectorAll('[data-dict-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render()});
 render();
}

function showLanguageStudy(initialQuery=''){
 const p=document.getElementById('studyPanel');
 p.innerHTML='<style>'+
 '.language-study-track{margin:18px 0 24px;padding:14px;border:1px solid var(--line,#dfe5df);border-radius:16px;background:var(--surface,#fff)}'+
 '.language-track-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:12px}'+
 '.language-track-head h3{margin:0}.language-track-head p{margin:5px 0 0;color:var(--muted,#68736a);font-size:.9rem}'+
 '.language-path{display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:7px;margin:12px 0 18px}'+
 '.language-path-step{border:1px solid var(--line,#dfe5df);border-radius:10px;padding:8px;font-size:.8rem;background:var(--bg,#f6f8f6)}'+
 '.language-path-step b{display:block;margin-bottom:3px}.language-stage{margin:16px 0}.language-stage>h4{margin:0 0 5px;font-size:1rem}.language-stage>p{margin:0 0 10px;color:var(--muted,#68736a);font-size:.88rem}'+
 '.language-alphabet-block{margin:14px 0;padding:12px;border:1px solid var(--line,#dfe5df);border-radius:12px;background:var(--surface,#fff)}'+
 '.language-alphabet-block h4{margin:0 0 8px;font-size:1rem}.language-table-scroll{width:100%;overflow-x:auto;overscroll-behavior-inline:contain}'+
 '.language-alphabet-table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:.82rem;line-height:1.55}'+
 '.language-alphabet-table th,.language-alphabet-table td{padding:7px 5px;border:1px solid var(--line,#dfe5df);vertical-align:middle;text-align:right;overflow-wrap:anywhere;word-break:normal}'+
 '.language-alphabet-table th{background:var(--bg,#f2f5f2);font-weight:700}.language-alphabet-table .language-glyph{direction:ltr;unicode-bidi:isolate;text-align:center;font-size:1.25rem;font-weight:700;font-family:"CS Ava Veni","SBL Hebrew","SBL Greek",serif}.language-stage article[data-language="bohairic"] .language-glyph{font-family:"CS Ava Veni","Noto Sans Coptic",serif}.language-stage article[data-language="greek"] .language-glyph{font-family:"SBL Greek","Noto Serif",serif}.language-stage article[data-language="hebrew"] .language-glyph{font-family:"SBL Hebrew","Noto Serif Hebrew",serif}'+
 '.language-ipa{display:block;direction:ltr;unicode-bidi:isolate;color:var(--muted,#68736a);font-size:.76rem;text-align:right}.language-pronunciation-note{padding:9px 11px;border-right:3px solid var(--accent,#b89b62);background:var(--bg,#f5f7f5);border-radius:8px;font-size:.88rem;line-height:1.7}'+
 '.language-example-note{margin:8px 0;padding:8px 10px;border-right:3px solid var(--accent,#b89b62);background:var(--bg,#f5f7f5);border-radius:8px;font-size:.84rem;line-height:1.75;color:var(--muted,#68736a)}'+
 '.language-table-caption{font-size:.8rem;color:var(--muted,#68736a);margin:7px 0 0}'+
 '.language-lesson-goal{margin:12px 0;padding:10px 12px;border-right:3px solid var(--accent,#b89b62);background:var(--bg,#f5f7f5);border-radius:8px;line-height:1.8}'+
 '.language-exercises{margin:14px 0;padding:12px;border:1px solid var(--line,#dfe5df);border-radius:12px;background:var(--bg,#f7f8f7)}'+
 '.language-exercises h4{margin:0 0 9px}.language-exercise{margin:8px 0;padding:9px 10px;border:1px solid var(--line,#dfe5df);border-radius:9px;background:var(--surface,#fff)}'+
 '.language-exercise summary{cursor:pointer;font-weight:600;line-height:1.65}.language-exercise p{margin:8px 0;line-height:1.75}.language-exercise-answer{margin-top:8px;padding:8px 10px;border-right:3px solid var(--accent,#b89b62);background:var(--bg,#f5f7f5);border-radius:7px}'+
 '@media(max-width:420px){.language-alphabet-table{font-size:.76rem}.language-alphabet-table th,.language-alphabet-table td{padding:6px 3px}.language-alphabet-table .language-glyph{font-size:1.12rem}}'+
 '</style><div class="card"><div class="eyebrow">مركز اللغات الأصلية</div><h2>العبرية واليونانية والقبطية</h2><p class="note">منهج متدرج مستقل لكل لغة. يبدأ بالحروف والنطق، ثم بناء الكلمة والقواعد والمفردات، ثم تحليل النصوص ومقارنة الشواهد وتاريخها.</p><div class="study-search"><input id="languageStudyQ" type="search" placeholder="ابحث في القواعد أو المفردات"><button id="languageStudyGo" class="primary">بحث</button></div><div class="study-actions" style="margin:10px 0"><button type="button" class="secondary" data-language-filter="all">الكل</button><button type="button" class="secondary" data-language-filter="hebrew">العبرية</button><button type="button" class="secondary" data-language-filter="greek">اليونانية</button><button type="button" class="secondary" data-language-filter="bohairic">القبطية البحيرية</button></div><div id="languageStudyRows" class="study-grid"></div></div>';
 let groups=[],active='all';
 const stageOrder=['letters-pronunciation','word-formation','grammar-syntax','vocabulary','text-analysis','text-comparison','sources-history'];
 const table=(title,rows,kind)=>{if(!Array.isArray(rows)||!rows.length)return '';let headers=[],cells=[];
  if(kind==='alphabet'){headers=['الحرف','اسم الحرف','النطق بالعربية','ملاحظة'];cells=rows.map(x=>'<tr><td class="language-glyph" dir="ltr">'+esc(x.letter)+'</td><td>'+esc(x.name_ar||x.name)+'<span class="language-ipa">'+esc(x.name||'')+'</span></td><td>'+esc(x.arabic)+'<span class="language-ipa">'+esc(x.ipa||'')+'</span></td><td>'+esc(x.note||'')+'</td></tr>')}
  else if(kind==='final'){headers=['الشكل الأساسي','الشكل النهائي','اسم الحرف','النطق'];cells=rows.map(x=>'<tr><td class="language-glyph" dir="ltr">'+esc(x.base)+'</td><td class="language-glyph" dir="ltr">'+esc(x.final)+'</td><td>'+esc(x.name)+'</td><td>'+esc(x.arabic)+'</td></tr>')}
  else if(kind==='vowel'){headers=['العلامة','الاسم','النطق بالعربية','القيمة الصوتية'];cells=rows.map(x=>'<tr><td class="language-glyph" dir="ltr">'+esc(x.symbol)+'</td><td>'+esc(x.name)+'</td><td>'+esc(x.arabic)+'</td><td><span dir="ltr">'+esc(x.ipa||'')+'</span></td></tr>')}
  else{headers=['التركيب','الاسم','النطق بالعربية','ملاحظة'];cells=rows.map(x=>'<tr><td class="language-glyph" dir="ltr">'+esc(x.letter)+'</td><td>'+esc(x.name)+'</td><td>'+esc(x.arabic)+'<span class="language-ipa">'+esc(x.ipa||'')+'</span></td><td>'+esc(x.note||'')+'</td></tr>')}
  return '<div class="language-alphabet-block"><h4>'+esc(title)+'</h4><div class="language-table-scroll"><table class="language-alphabet-table"><thead><tr>'+headers.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+cells.join('')+'</tbody></table></div></div>';
 };
 const renderAlphabet=(card)=>{if(!card.alphabet&&!card.vowels&&!card.final_forms&&!card.combinations)return '';
  return '<div class="language-pronunciation-note"><b>نظام النطق:</b> '+esc(card.pronunciation_system||'')+'<br>'+esc(card.pronunciation_note||'')+'</div>'+
  (card.alphabet?table('جدول الأبجدية',card.alphabet,'alphabet'):'')+
  (card.combinations?table('الأصوات المزدوجة',card.combinations,'combination'):'')+
  (card.vowels?table('علامات الحركات',card.vowels,'vowel'):'')+
  (card.final_forms?table('الأشكال النهائية للحروف',card.final_forms,'final'):'')+
  (card.teaching_steps?.length?'<div class="study-original"><b>طريقة التدريب</b><ol>'+card.teaching_steps.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol></div>':'');
 };
 const renderExercises=(card)=>card.exercises?.length?'<section class="language-exercises"><h4>تدريبات الفهم والتطبيق</h4>'+card.exercises.map((exercise,index)=>'<details class="language-exercise"><summary>تمرين '+(index+1)+' · '+esc(exercise.prompt)+'</summary><div class="language-exercise-answer"><b>الإجابة</b><p>'+esc(exercise.answer)+'</p><b>التفسير</b><p>'+esc(exercise.explanation)+'</p></div></details>').join('')+'</section>':'';
 const renderCard=(card)=>'<article class="study-card" data-language="'+esc(card.languageId||'')+'"><span class="study-section-kicker study-stage-label">'+esc(card.learningStageTitle)+'</span><h3>'+esc(card.title)+'</h3><p>'+esc(card.summary)+'</p><p>'+esc(card.details)+'</p>'+(card.goal?'<div class="language-lesson-goal"><b>هدف الدرس:</b> '+esc(card.goal)+'</div>':'')+(!card.alphabet?.length&&(card.pronunciation_system||card.pronunciation_note)?'<div class="language-pronunciation-note"><b>نظام النطق:</b> '+esc(card.pronunciation_system||'')+' '+esc(card.pronunciation_note||'')+'</div>':'')+(card.prerequisite_ids?.length?'<p class="language-table-caption">المتطلبات السابقة: '+esc(card.prerequisite_ids.join('، '))+'</p>':'')+renderAlphabet(card)+(card.teaching_steps?.length?'<div class="study-original"><b>خطوات التعلم</b><ol>'+card.teaching_steps.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol></div>':'')+(card.examples?.length?'<div class="study-original" dir="auto"><b>أمثلة</b>'+(card.examples_note?'<p class="language-example-note">'+esc(card.examples_note)+'</p>':'')+'<ul>'+card.examples.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>':'')+(card.learning_points?.length?'<div><b>نقاط الدراسة</b><ul>'+card.learning_points.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>':'')+renderExercises(card)+'<div class="study-source-links"><small>المراجع</small><p>'+(card.source_urls||[]).map((u,i)=>'<a href="'+esc(u)+'" target="_blank" rel="noopener">مرجع '+(i+1)+'</a>').join(' · ')+'</p><small>حالة المراجعة: '+esc(card.review||'draft')+'</small></div></article>';
 const render=()=>{
  const q=searchKey(document.getElementById('languageStudyQ').value.trim());
  const visibleGroups=groups.filter(group=>active==='all'||group.id===active);
  const output=visibleGroups.map(group=>{
   const groupCards=(group.cards||[]).filter(card=>!q||searchKey([card.title,card.summary,card.details,...(card.examples||[]),...(card.learning_points||[]),...(card.teaching_steps||[]),...(card.exercises||[]).flatMap(x=>[x.prompt,x.answer,x.explanation]),...(card.alphabet||[]).flatMap(x=>[x.letter,x.name,x.name_ar,x.arabic,x.note]),...(card.vowels||[]).flatMap(x=>[x.symbol,x.name,x.arabic])].join(' ')).includes(q));
   if(!groupCards.length)return '';
   const path=group.learning_path||[];
   const stages=path.map((stage,index)=>{
    const items=groupCards.filter(card=>card.learning_stage===stage.id).sort((a,b)=>(a.lesson_order||999)-(b.lesson_order||999)||a.title.localeCompare(b.title,'ar'));
    if(!items.length)return '';
    return '<section class="language-stage"><h4>'+esc(stage.order||index+1)+'. '+esc(stage.title)+'</h4>'+(stage.objective?'<p>'+esc(stage.objective)+' '+esc(stage.outcome||'')+'</p>':'')+'<div class="study-grid">'+items.map(card=>renderCard({...card,learningStageTitle:stage.title,languageId:group.id})).join('')+'</div></section>';
   }).join('');
   return '<section class="language-study-track"><div class="language-track-head"><div><h3>'+esc(group.title)+'</h3><p>'+groupCards.length+' درسًا في المسار المعروض</p></div></div><div class="language-path">'+path.map((stage,index)=>'<div class="language-path-step"><b>'+esc(stage.order||index+1)+'. '+esc(stage.title)+'</b><span>'+esc(stage.outcome||'')+'</span></div>').join('')+'</div>'+stages+'</section>';
  }).join('');
  document.getElementById('languageStudyRows').innerHTML=output||'<div class="study-empty">لا توجد مادة مطابقة للبحث في هذا القسم.</div>';
 };
 const load=async()=>{try{const r=await fetch('./data/LANGUAGE_STUDY_CARDS.json',{cache:'no-cache'});if(!r.ok)throw new Error('HTTP '+r.status);const data=await r.json();groups=Array.isArray(data.languages)?data.languages:[];if(initialQuery){active='bohairic';document.getElementById('languageStudyQ').value=initialQuery}render()}catch(e){document.getElementById('languageStudyRows').innerHTML='<div class="study-empty">تعذر تحميل مواد دراسة اللغات. حاول تحديث الصفحة.</div>'}};
 document.getElementById('languageStudyGo').onclick=render;
 document.getElementById('languageStudyQ').oninput=render;
 p.querySelectorAll('[data-language-filter]').forEach(b=>b.onclick=()=>{active=b.dataset.languageFilter;render()});
 load();
}
function showTopics(){const p=document.getElementById('studyPanel');p.innerHTML='<div class="card"><div class="eyebrow">فهرس موضوعي</div><h2>موضوعات الكتاب</h2><p class="note">ابحث في الموضوعات أو افتح أي مرجع.</p><div class="study-search"><input id="topicQ" type="search" placeholder="ابحث عن موضوع مثل السلام أو الصلاة"><button id="topicGo" class="primary">بحث</button></div><div id="topicRows" class="study-grid" style="margin-top:12px"></div></div>';const renderTopics=()=>{const q=searchKey(document.getElementById('topicQ').value.trim());document.getElementById('topicRows').innerHTML=topics.map((t,i)=>({t,i})).filter(x=>!q||searchKey(x.t[0]).includes(q)||x.t[1].some(r=>searchKey(r).includes(q))).map(x=>'<div class="study-card"><h3>'+esc(x.t[0])+'</h3><p>'+x.t[1].map(r=>'<button class="secondary study-ref" data-ref="'+r+'">'+r+'</button>').join(' ')+'</p><button class="primary" data-topic="'+x.i+'">ابدأ قراءة عن الموضوع</button></div>').join('')||'<div class="study-empty">لا توجد نتيجة محلية.</div>';document.querySelectorAll('[data-ref]').forEach(b=>b.onclick=()=>openRef(b.dataset.ref));document.querySelectorAll('[data-topic]').forEach(b=>b.onclick=()=>{const t=topics[Number(b.dataset.topic)],h=history().filter(x=>!(x.topic===t[0]));h.unshift({topic:t[0],refs:t[1],date:new Date().toISOString()});put(H,h.slice(0,100));openRef(t[1][0])})};document.getElementById('topicGo').onclick=renderTopics;document.getElementById('topicQ').oninput=renderTopics;renderTopics()}
async function showCollectedStudies(initialRecordId=null){
 const p=document.getElementById('studyPanel');
 if(!p)return;
 p.innerHTML='<section class="study-card"><span class="study-section-kicker">مكتبة رِحلة</span><h2>دفتر الدراسات والتأملات</h2><p class="note">جاري تحميل المواد التي انتهت مراجعتها…</p></section>';
 try{
  const response=await fetch('./data/research/user-misc-studies-curated-20261222.json',{cache:'no-cache'});
  if(!response.ok)throw new Error('تعذر تحميل دفتر الدراسات المحلي');
  const data=await response.json();
  const records=Array.isArray(data.records)?data.records:[];
  const categories=['الكل',...new Set(records.map(item=>item.category))];
  let activeCategory='الكل';
  let query='';
  const render=()=>{
   const q=searchKey(query);
   const filtered=records.filter(item=>(activeCategory==='الكل'||item.category===activeCategory)&&(!q||searchKey(item.title+' '+item.summary+' '+item.refs.join(' ')).includes(q)));
   p.innerHTML='<section class="study-card"><span class="study-section-kicker">مكتبة رِحلة · مواد منتقاة</span><h2>دفتر الدراسات والتأملات</h2><p class="note">أعدنا تحرير المواد وربطناها بمواضع الكتاب. هذه الدفعة تضم '+records.length+' مادة محررة من أصل '+Number(data.sourceSectionCount||64)+' مادة في الملف. بقية المواد لا تظهر هنا حتى تنتهي مراجعتها.</p><div class="study-search"><input id="collectedStudyQ" type="search" placeholder="ابحث في عنوان أو موضوع أو مرجع" value="'+esc(query)+'"><button type="button" class="secondary" id="collectedStudyClear">مسح</button></div><div class="study-actions" id="collectedStudyFilters">'+categories.map(category=>'<button type="button" class="'+(category===activeCategory?'primary':'secondary')+'" data-note-category="'+esc(category)+'">'+esc(category)+'</button>').join('')+'</div><p class="note">عرض '+filtered.length+' مادة</p><div class="study-list" id="collectedStudyRows">'+filtered.map(item=>'<article class="study-card"><div class="study-stat"><span>'+esc(item.category)+'</span><span>'+esc(item.sourceLabel||('المادة '+item.sourceBlock+' من '+data.sourceSectionCount))+'</span></div><h3>'+esc(item.title)+'</h3><p>'+esc(item.summary)+'</p><button type="button" class="primary" data-note-open="'+esc(item.id)+'">افتح الدراسة</button></article>').join('')+'</div></section>';
   p.querySelector('#collectedStudyQ')?.addEventListener('input',event=>{query=event.target.value;const cursor=query.length;render();const next=p.querySelector('#collectedStudyQ');if(next){next.focus();next.setSelectionRange(cursor,cursor)}});
   p.querySelector('#collectedStudyClear')?.addEventListener('click',()=>{query='';render()});
   p.querySelectorAll('[data-note-category]').forEach(button=>button.addEventListener('click',()=>{activeCategory=button.dataset.noteCategory;render()}));
   p.querySelectorAll('[data-note-open]').forEach(button=>button.addEventListener('click',()=>openRecord(button.dataset.noteOpen)));
  };
  const openRecord=id=>{
   const item=records.find(record=>record.id===id);
   if(!item)return;
   p.innerHTML='<section class="study-card"><button type="button" class="study-back-button" id="collectedStudyBack">العودة إلى دفتر الدراسات</button><span class="study-section-kicker">'+esc(item.category)+' · '+esc(item.sourceLabel||('المادة '+item.sourceBlock+' من '+data.sourceSectionCount))+'</span><h2>'+esc(item.title)+'</h2><p>'+esc(item.summary)+'</p>'+(Array.isArray(item.relatedLessons)&&item.relatedLessons.length?'<section class="study-card"><h3>مسار تعليمي مرتبط</h3><p class="note">يمكنك متابعة الجانب اللغوي في مركز اللغات دون مغادرة مسار الدراسة.</p>'+item.relatedLessons.map(lesson=>'<button type="button" class="secondary" data-note-lesson="'+esc(lesson.query)+'">'+esc(lesson.title)+'</button>').join(' ')+'</section>':'')+(Array.isArray(item.relatedDestinations)&&item.relatedDestinations.length?'<section class="study-card"><h3>مسارات موسوعية مرتبطة</h3><p class="note">انتقل من الدراسة إلى الأقسام القائمة في مكتبة رِحلة. هذه روابط استكشافية ولا تضيف مراجع كتابية غير موجودة في المصدر.</p>'+item.relatedDestinations.map(destination=>({churchHistory:'تاريخ الكنيسة',timeline:'الخط الزمني الكتابي',atlas:'الأطلس الكتابي'}[destination]?'<button type="button" class="secondary" data-note-destination="'+esc(destination)+'">'+({churchHistory:'تاريخ الكنيسة',timeline:'الخط الزمني الكتابي',atlas:'الأطلس الكتابي'}[destination])+'</button>':'')).join(' ')+'</section>':'')+'<div class="study-actions">'+item.refs.map(ref=>'<button type="button" class="secondary" data-note-ref="'+esc(ref)+'">'+esc(ref)+'</button>').join('')+'</div>'+item.sections.map(section=>'<section class="study-card"><h3>'+esc(section.title)+'</h3>'+section.paragraphs.map(paragraph=>'<p>'+esc(paragraph)+'</p>').join('')+'</section>').join('')+(Array.isArray(item.sources)&&item.sources.length?'<section class="study-card"><h3>المصادر والمراجع التاريخية</h3>'+item.sources.map(source=>'<p><a href="'+esc(source.url)+'" target="_blank" rel="noopener noreferrer">'+esc(source.title)+'</a><br><span class="note">'+esc(source.note||'')+'</span></p>').join('')+'</section>':'')+'<section class="study-card"><h4>ملاحظة تحريرية</h4><p class="note">'+esc(item.editorialNote)+'</p></section><p class="note">المادة محررة من الملف الذي أرسلته، والمواضع الكتابية مرتبطة بالقارئ المحلي.</p></section>';
   p.querySelector('#collectedStudyBack')?.addEventListener('click',render);
   p.querySelectorAll('[data-note-ref]').forEach(button=>button.addEventListener('click',()=>openRef(button.dataset.noteRef)));
   p.querySelectorAll('[data-note-lesson]').forEach(button=>button.addEventListener('click',()=>openLibraryChildScreen('اللغات الأصلية','قواعد ومفردات اليونانية والقبطية',()=>showLanguageStudy(button.dataset.noteLesson))));
   p.querySelectorAll('[data-note-destination]').forEach(button=>button.addEventListener('click',()=>{const destination=button.dataset.noteDestination;if(destination==='churchHistory')openLibraryChildScreen('تاريخ الكنيسة','بطاركة كرسي الإسكندرية والمحطات التاريخية',showPatriarchHistory);if(destination==='timeline')openLibraryChildScreen('الخط الزمني الكتابي','الحقب والأحداث ومواضع القراءة',showBiblicalTimeline);if(destination==='atlas')openLibraryChildScreen('الأطلس الكتابي','جغرافيا الكتاب والخرائط التعليمية',showMaps)}));
  };
  render();
  if(initialRecordId)openRecord(initialRecordId);
 }catch(error){
  console.error('Rehla collected studies failed',error);
  p.innerHTML='<section class="study-card"><h2>تعذر تحميل دفتر الدراسات</h2><p class="note">تحقق من اتصال ملفات التطبيق المحلية ثم أعد المحاولة.</p><button type="button" class="secondary" id="collectedStudyRetry">إعادة المحاولة</button></section>';
  p.querySelector('#collectedStudyRetry')?.addEventListener('click',showCollectedStudies);
 }
}
function mapSvg(points){return '<svg viewBox="0 0 360 150" role="img" aria-label="خريطة تخطيطية">'+points.map((p,i)=>{const x=35+i*95,y=75+(i%2?25:-20);return '<circle cx="'+x+'" cy="'+y+'" r="7" fill="currentColor"></circle><text x="'+x+'" y="'+(y+25)+'" text-anchor="middle" font-size="12">'+esc(p)+'</text>'+(i?'<path d="M '+(x-88)+' '+(y+(i%2?-25:20))+' L '+(x-7)+' '+y+'" stroke="currentColor" fill="none" stroke-width="2"></path>':'' )}).join('')+'</svg>'}
function showMaps(){const p=document.getElementById('studyPanel');const data=[{title:'رحلة الآباء',points:['أور','حران','كنعان','مصر'],refs:['تك 11','تك 12','تك 13','تك 46'],detail:'من دعوة إبراهيم إلى انتقال يعقوب وأسرته إلى مصر'},{title:'الخروج والبرية',points:['مصر','سيناء','قادش','موآب'],refs:['خر 12','خر 13','خر 19','تث 1'],detail:'الخروج من مصر والوصول إلى سيناء ثم مسيرة البرية'},{title:'أرض الموعد',points:['الأردن','أريحا','السامرة','القدس'],refs:['يش 1','يش 3','يش 6','يش 24'],detail:'الاستعداد لعبور الأردن ودخول الأرض وتقسيمها وتجديد العهد'},{title:'خدمة يسوع',points:['الجليل','السامرة','أورشليم'],refs:['مت 4','مر 1','يو 4','لو 9'],detail:'محطات من بداية الخدمة في الجليل والعبور بالسامرة والطريق إلى أورشليم'},{title:'رحلات بولس',points:['أنطاكية','آسيا الصغرى','اليونان','روما'],refs:['أع 13','أع 16','أع 18','أع 28'],detail:'محطات من الإرسال من أنطاكية إلى الخدمة في اليونان والوصول إلى روما'},{title:'الأرض المقدسة',points:['الجليل','القدس','بيت لحم','السامرة'],refs:['مت 2','لو 2','يو 4','لو 23'],detail:'مواضع مرتبطة بميلاد المسيح وخدمته وآلامه' }];p.innerHTML='<div class="card"><div class="eyebrow">خرائط</div><h2>الكتاب والجغرافيا</h2><p class="note">رسوم تخطيطية تعليمية وليست خرائط بمقياس جغرافي. كل مجموعة مراجع تقودك إلى مقاطع مرتبطة بمراحل المسار.</p><div class="study-grid">'+data.map(x=>'<div class="study-map"><h3>'+esc(x.title)+'</h3>'+mapSvg(x.points)+'<p class="note">'+esc(x.detail)+'</p><div class="study-actions">'+x.refs.map(r=>'<button class="secondary" data-map-ref="'+esc(r)+'">'+esc(r)+'</button>').join('')+'</div></div>').join('')+'</div></div>';p.querySelectorAll('[data-map-ref]').forEach(button=>button.onclick=()=>openRef(button.dataset.mapRef))}
function showBiblicalTimeline(){
 const p=document.getElementById('studyPanel');
 const eras=[
  {group:'العهد القديم',title:'العصر البدائي',refs:['تك 1','تك 6'],people:'آدم ونوح',summary:'الخليقة والسقوط والطوفان وبدايات تاريخ الإنسان.'},
  {group:'العهد القديم',title:'عصر الآباء',refs:['تك 12','تك 22','تك 37'],people:'إبراهيم وإسحاق ويعقوب ويوسف',summary:'الدعوة والوعد والعهد وانتقال عائلة يعقوب إلى مصر.'},
  {group:'العهد القديم',title:'الخروج والتيه',refs:['خر 12','خر 19','عد 14'],people:'موسى وهارون',summary:'الخروج من مصر، والعهد في سيناء، ومسيرة البرية.'},
  {group:'العهد القديم',title:'أرض الموعد',refs:['يش 1','يش 6','يش 24'],people:'يشوع بن نون',summary:'عبور الأردن ودخول الأرض وتجديد العهد.'},
  {group:'العهد القديم',title:'عصر القضاة',refs:['قض 1','را 1','1 صم 1'],people:'دبورة وجدعون وشمشون وصموئيل',summary:'مرحلة القضاة والقيادة المحلية قبل قيام الملكية.'},
  {group:'العهد القديم',title:'المملكة المتحدة',refs:['1 صم 8','2 صم 7','1 مل 8'],people:'شاول وداود وسليمان',summary:'قيام الملكية وتثبيت العرش الداودي وبناء الهيكل.'},
  {group:'العهد القديم',title:'المملكة المنقسمة',refs:['1 مل 12','2 مل 17'],people:'رحبعام ويربعام وإيليا',summary:'انقسام المملكة وتاريخ المملكتين الشمالية والجنوبية.'},
  {group:'العهد القديم',title:'عصر السبي',refs:['2 مل 25','دا 1','حز 1'],people:'إرميا ودانيال وحزقيال',summary:'السبي البابلي وخراب أورشليم والهيكل.'},
  {group:'العهد القديم',title:'الرجوع والترميم',refs:['عز 1','نح 1','است 1'],people:'زربابل وعزرا ونحميا وأستير',summary:'العودة من السبي وإعادة بناء الهيكل والأسوار واستعادة الحياة الجماعية.'},
  {group:'العهد القديم',title:'ما بين العهدين',refs:['1 مك 1','2 مك 1','ملا 1'],people:'شخصيات العصر المكابي',summary:'تطورات العصر الهلنستي والمكابي والبيئة السابقة للعهد الجديد.'},
  {group:'العهد الجديد',title:'تجسد المسيح وحياته',refs:['مت 1','لو 2','يو 1'],people:'يسوع المسيح والعذراء مريم ويوحنا المعمدان',summary:'الميلاد والخدمة وإعلان الملكوت والآلام والقيامة.'},
  {group:'العهد الجديد',title:'ميلاد الكنيسة',refs:['أع 1','أع 2','أع 15'],people:'بطرس واستفانوس ويعقوب',summary:'حلول الروح القدس ونشأة الجماعة المسيحية والكرازة الأولى.'},
  {group:'العهد الجديد',title:'الكرازة المسكونية',refs:['أع 13','أع 16','أع 28'],people:'بولس وبرنابا وتيموثاوس ولوقا',summary:'انتشار الكرازة وتأسيس الكنائس في آسيا الصغرى وأوروبا.'},
  {group:'العهد الجديد',title:'الكتابات الرسولية والختام النبوي',refs:['يو 1','1 يو 1','رؤ 1'],people:'يوحنا الرسول',summary:'الشهادة الرسولية والتعليم والرجاء الأخروي.'}
 ];
 const groupHtml=group=>'<section class="study-card"><span class="study-section-kicker">'+esc(group)+'</span><div class="study-list">'+eras.filter(x=>x.group===group).map((x,i)=>'<article class="study-card"><div class="study-stat"><span>'+esc(group)+' · '+(i+1)+'</span><span class="study-chip">إطار زمني بحثي</span></div><h3>'+esc(x.title)+'</h3><p>'+esc(x.summary)+'</p><p class="note">شخصيات: '+esc(x.people)+'</p><div class="study-actions">'+x.refs.map(ref=>'<button type="button" class="secondary" data-timeline-ref="'+esc(ref)+'">'+esc(ref)+'</button>').join('')+'</div></article>').join('')+'</div></section>';
 p.innerHTML='<section class="study-card"><span class="study-section-kicker">موسوعة رِحلة · التاريخ الكتابي</span><h2>الخط الزمني للكتاب المقدس</h2><p>تسلسل يربط الحقب بالأحداث والشخصيات والأسفار. افتح أي مرجع لتنتقل مباشرة إلى نص الكتاب، ثم أكمل الدراسة من صفحة السفر.</p><p class="note">التقسيم هنا خريطة تعليمية أولية. التواريخ التفصيلية ستضاف بعد مراجعة كل فترة ومصادرها، مع تمييز التاريخ التقليدي من التقديرات البحثية.</p><div class="study-grid"><div class="study-card"><strong>10 حقبات</strong><p>العهد القديم</p></div><div class="study-card"><strong>4 مراحل</strong><p>العهد الجديد</p></div></div></section>'+groupHtml('العهد القديم')+groupHtml('العهد الجديد')+'<section class="study-card"><span class="study-section-kicker">تاريخ الكنيسة في مصر</span><h2>من الحكم البيزنطي إلى التحول العربي</h2><p>محطات تاريخية مستقلة عن التسلسل الكتابي، تربط الإدارة واللغة وتاريخ الكنيسة القبطية بمصادرها.</p><article class="study-card"><div class="study-stat"><span>639–642م وما بعدها</span><span class="study-chip">دراسة موثقة</span></div><h3>فتح مصر والتحول الإداري واللغوي</h3><p>الحملة والاتفاقات، استمرار المؤسسات المحلية، وتدرج انتقال العربية إلى الإدارة والحياة اليومية مع بقاء التراث القبطي.</p><button type="button" class="primary" data-timeline-study="egypt-coptic-transition">افتح الدراسة التاريخية</button></article></section><section class="study-card"><span class="study-section-kicker">تاريخ الكنيسة والإمبراطورية البيزنطية</span><h2>القسطنطينية في الذاكرة التاريخية</h2><p>دراسة مستقلة تفحص الشهادات المبكرة، ومصير الإمبراطور، وانتقال الروايات إلى الذاكرة الأوروبية.</p><article class="study-card"><div class="study-stat"><span>1453م</span><span class="study-chip">مراجعة مصادر</span></div><h3>سقوط القسطنطينية: الشهادة والذاكرة التاريخية</h3><p>ليوناردو دي خيوس، رواية الصليب، مصير قسطنطين الحادي عشر، ومصادر النهضة الأوروبية.</p><button type="button" class="primary" data-timeline-study="constantinople-fall-1453-source-review">افتح الدراسة التاريخية</button></article></section><div class="study-actions"><button type="button" class="secondary" id="timelineBooks">افتح دليل الأسفار</button><button type="button" class="secondary" id="timelineMaps">افتح الأطلس الكتابي</button><button type="button" class="secondary" id="timelineChurchHistory">افتح تاريخ الكنيسة</button></div>';
 p.querySelectorAll('[data-timeline-ref]').forEach(b=>b.onclick=()=>openRef(b.dataset.timelineRef));
 p.querySelector('[data-timeline-study]')?.addEventListener('click',()=>openLibraryChildScreen('دفتر الدراسات والتأملات','تاريخ الكنيسة في مصر',()=>showCollectedStudies('egypt-coptic-transition')));
 p.querySelector('[data-timeline-study="constantinople-fall-1453-source-review"]')?.addEventListener('click',()=>openLibraryChildScreen('دفتر الدراسات والتأملات','تاريخ الكنيسة والإمبراطورية البيزنطية',()=>showCollectedStudies('constantinople-fall-1453-source-review')));
 document.getElementById('timelineBooks')?.addEventListener('click',()=>openLibraryChildScreen('الأسفار','فهرس الكتاب',showBooks));
 document.getElementById('timelineMaps')?.addEventListener('click',()=>openLibraryChildScreen('الخرائط','جغرافيا الكتاب',showMaps));
 document.getElementById('timelineChurchHistory')?.addEventListener('click',()=>openLibraryChildScreen('تاريخ الكنيسة','بطاركة كرسي الإسكندرية والمحطات التاريخية',showPatriarchHistory));
}
function showPatriarchHistory(){
 const p=document.getElementById('studyPanel');
 if(!p)return;
 p.innerHTML='<section class="study-card"><span class="study-section-kicker">موسوعة رِحلة · تاريخ الكنيسة</span><h2>بطاركة كرسي الإسكندرية</h2><p>جاري تحميل الفهرس التاريخي الأولي…</p></section>';
 const load=async()=>{
  const getHost=()=>document.querySelector('#studyPanel .study-library-child-content')||document.getElementById('studyPanel');
  try{
   const response=await fetch('./data/research/coptic-patriarchs-user-seed-20261220.tsv',{cache:'no-cache'});
   if(!response.ok)throw new Error('تعذر تحميل ملف التسلسل الأولي');
   const raw=await response.text();
   const rows=raw.trim().split(/\r?\n/).slice(1).map(line=>{const parts=line.split('\t');return{sequence:Number(parts[0]),name:parts[1]||'',startYear:Number(parts[2]),endText:parts[3]||'',endYear:parts[3]==='الآن'?null:Number(parts[3])}}).filter(x=>x.sequence&&x.name);
   let variantData={records:[]};
   try{
    const variantsResponse=await fetch('./data/research/coptic-patriarch-date-variants-20261220.json',{cache:'no-cache'});
    if(variantsResponse.ok)variantData=await variantsResponse.json();
   }catch(variantError){console.warn('Rehla patriarch source variants unavailable',variantError)}
   const variantMap=new Map((variantData.records||[]).map(item=>[item.sequence,item]));
   const profileFiles=[
    './data/research/coptic-patriarch-profiles-seed-001-020-20261220.json',
    './data/research/coptic-patriarch-profiles-seed-021-040-20261220.json',
    './data/research/coptic-patriarch-profiles-seed-041-060-20261220.json',
    './data/research/coptic-patriarch-profiles-seed-061-080-20261220.json',
    './data/research/coptic-patriarch-profiles-seed-081-100-20261220.json',
    './data/research/coptic-patriarch-profiles-seed-101-118-20261220.json'
   ];
   const profileChunks=await Promise.all(profileFiles.map(async url=>{try{const response=await fetch(url,{cache:'no-cache'});if(!response.ok)return[];const data=await response.json();return data.records||[]}catch(error){console.warn('Rehla patriarch profile chunk unavailable',url,error);return[]}}));
   const profileRecords=profileChunks.flat();
   const profileMap=new Map(profileRecords.map(item=>[item.sequence,item]));
   let synaxCrosswalk={records:[]};
   try{
    const synaxLinksResponse=await fetch('./data/research/coptic-patriarch-synaxarium-crosswalk-20261222.json',{cache:'no-cache'});
    if(synaxLinksResponse.ok)synaxCrosswalk=await synaxLinksResponse.json();
   }catch(synaxLinksError){console.warn('Rehla patriarch synaxarium crosswalk unavailable',synaxLinksError)}

   const sourceLabels={
    'copticchurch-net-popes-chronology':'CopticChurch.net',
    'copticorthodox-church-history-patriarchs':'موقع الكنيسة القبطية الأرثوذكسية · التاريخ',
    'copticorthodox-patriarch-biographies':'موقع الكنيسة القبطية الأرثوذكسية · السيرة',
    'spsa-popes-of-alexandria':'SPSA · مراجعة تاريخية ذات هوامش'
   };
   const host=getHost();
   if(!host)return;
   const render=()=>{
    const query=searchKey(host.querySelector('#patriarchSearch')?.value||'');
    const filtered=rows.filter(x=>{const comparison=variantMap.get(x.sequence);const comparisonText=comparison?[comparison.userFilePeriod,...comparison.variants.map(v=>v.period)].join(' '):'';const profile=profileMap.get(x.sequence);const profileText=profile?(profile.fields||[]).map(field=>field.join(' ')).join(' '):'';return !query||searchKey(x.name+' '+x.startYear+' '+x.endText+' '+x.sequence+' '+comparisonText+' '+profileText).includes(query)});
    const groups=new Map();
    filtered.forEach(x=>{const century=Math.floor((x.startYear-1)/100)+1;const label='القرن '+century;if(!groups.has(label))groups.set(label,[]);groups.get(label).push(x)});
    const list=[...groups.entries()].map(([label,items])=>'<section class="study-card"><h3>'+esc(label)+'</h3><div class="study-list">'+items.map(x=>{
     const comparison=variantMap.get(x.sequence);
     const profile=profileMap.get(x.sequence);
     const profileHtml=profile&&profile.fields&&profile.fields.length?'<details class="study-patriarch-profile" data-patriarch-profile="'+x.sequence+'"><summary>افتح بطاقة السيرة</summary><div class="study-patriarch-profile-content"></div></details>':'';
     const comparisonHtml=comparison?'<details class="study-source-variants"><summary>مقارنة التواريخ بين المصادر</summary><p>ملف المستخدم: '+esc(comparison.userFilePeriod)+'</p>'+comparison.variants.map(v=>'<p><a href="'+esc(v.url)+'" target="_blank" rel="noopener noreferrer">'+esc(sourceLabels[v.sourceId]||v.sourceId)+': '+esc(v.period)+'</a></p>').join('')+'<p class="note">'+esc(comparison.note)+'</p></details>':'';
     return '<article class="study-card" data-patriarch-sequence="'+x.sequence+'"><div class="study-stat"><span>البطريرك رقم '+x.sequence+'</span><span>'+x.startYear+' – '+esc(x.endText)+'</span></div><h3>'+esc(x.name)+'</h3>'+profileHtml+comparisonHtml+'</article>';
    }).join('')+'</div></section>').join('');
    const rowsHost=host.querySelector('#patriarchRows');
    if(rowsHost)rowsHost.innerHTML=list||'<div class="study-empty">لا توجد نتيجة مطابقة.</div>';
    host.querySelectorAll('[data-patriarch-profile]').forEach(details=>details.addEventListener('toggle',()=>{
     if(!details.open||details.dataset.loaded==='true')return;
     const profile=profileMap.get(Number(details.dataset.patriarchProfile));
     const content=details.querySelector('.study-patriarch-profile-content');
     if(!profile||!content)return;
     const profileFields=profile.fields||[];
     const groups=[
      {title:'التعريف والنشأة',keys:['الاسم قبل البطريركية','المدينة الأصلية له']},
      {title:'الخدمة البطريركية',keys:['تاريخ التقدمة','مدة الإقامة على الكرسي','مدة خلو الكرسي','محل إقامة البطريرك']},
      {title:'النهاية والدفن',keys:['تاريخ النياحة','محل الدفن']},
      {title:'السياق التاريخي',keys:['الملوك المعاصرون','الملوك المعاصرون (قياصرة)']}
     ];
     const groupedFields=groups.map(group=>{
      const fields=profileFields.filter(field=>group.keys.includes(field[0]));
      return fields.length?'<section class="study-card"><h4>'+group.title+'</h4>'+fields.map(field=>'<p><strong>'+esc(field[0])+'</strong><br>'+esc(field[1])+'</p>').join('')+'</section>':'';
     }).join('');
     const otherFields=profileFields.filter(field=>!groups.some(group=>group.keys.includes(field[0])));
     const synaxMatches=(synaxCrosswalk.records||[]).filter(item=>item.sequence===profile.sequence);
     const synaxHtml=synaxMatches.length?'<section class="study-card"><h4>تذكارات السنكسار المرتبطة بهذا البطريرك</h4><p class="note">الربط مبني على رقم البطريرك المذكور صراحة في عنوان أو نص التذكار المحلي، وليس على تشابه الاسم وحده.</p><div class="study-list">'+synaxMatches.map(item=>'<button type="button" class="secondary" data-patriarch-synax-name="'+esc(item.entryName)+'"><strong>'+esc(item.entryName)+'</strong><small> · '+esc(item.day)+' · '+(item.matchBasis==='explicit-numeric-ordinal'?'رقم صريح في المصدر':'ترتيب مكتوب في المصدر')+'</small></button>').join('')+'</div></section>':'';
     content.innerHTML=groupedFields+(otherFields.length?'<section class="study-card"><h4>بيانات إضافية من الملف</h4>'+otherFields.map(field=>'<p><strong>'+esc(field[0])+'</strong><br>'+esc(field[1])+'</p>').join('')+'</section>':'')+synaxHtml+'<p class="note">هذه بطاقة تنظيمية لبيانات الملف الذي أرسلته. التواريخ والأماكن والروايات تظل قيد المراجعة، ولا تمثل وحدها توثيقًا تاريخيًا نهائيًا.</p>';
     content.querySelectorAll('[data-patriarch-synax-name]').forEach(button=>button.addEventListener('click',()=>{
      const nav=document.querySelector('button[data-view="synaxarium"]');
      if(nav)nav.click();
      const search=document.getElementById('synaxSearchInput');
      if(search){search.value=button.dataset.patriarchSynaxName||'';search.dispatchEvent(new Event('input',{bubbles:true}));search.scrollIntoView({behavior:'smooth',block:'center'});}
     }));
     details.dataset.loaded='true';
    }));
    const count=host.querySelector('#patriarchCount');
    if(count)count.textContent='عرض '+filtered.length+' من '+rows.length+' سجلًا · تفاصيل متاحة في '+profileMap.size+' سجلًا';
   };
   host.innerHTML='<section class="study-card"><span class="study-section-kicker">موسوعة رِحلة · تاريخ الكنيسة</span><h2>بطاركة كرسي الإسكندرية</h2><div class="study-grid"><div class="study-card"><strong>'+rows.length.toLocaleString('ar-EG')+'</strong><p>اسمًا في قائمة البطاركة</p></div><div class="study-card"><strong>'+profileMap.size.toLocaleString('ar-EG')+'</strong><p>بطاقة بيانات تفصيلية</p></div><div class="study-card"><strong>'+(synaxCrosswalk.records||[]).length.toLocaleString('ar-EG')+'</strong><p>تذكارًا مرتبطًا برقم صريح</p></div></div><p class="note">هذه القائمة تنظّم الملف الذي أرسلته. افتح بطاقة أي بطريرك لرؤية بياناته مقسمة إلى النشأة والخدمة والوفاة والسياق التاريخي. الأسماء والتواريخ ما زالت قيد المراجعة، وليست سجلًا تاريخيًا معتمدًا.</p><div class="study-card"><strong>'+profileMap.size+' ملفًا تفصيليًا</strong><p>تُقسم البطاقة إلى النشأة، والخدمة البطريركية، والوفاة والدفن، والسياق التاريخي. البيانات من الملف الأصلي وما زالت قيد المراجعة.</p></div><div class="study-card"><strong>'+(variantData.records||[]).length+' موضع مقارنة مصدرية</strong><p>عند توفر أكثر من تاريخ في المصادر، افتح «مقارنة التواريخ بين المصادر» لرؤية الصيغ المختلفة. لا نختار تاريخًا نهائيًا دون توثيق.</p></div><div class="study-search"><input id="patriarchSearch" type="search" placeholder="ابحث باسم البابا أو سنة التقدمة"><button type="button" class="secondary" id="patriarchSearchClear">مسح</button></div><p class="note" id="patriarchCount"></p><div id="patriarchRows" class="study-list"></div><section class="study-card"><h3>محطات تاريخية مرتبطة</h3><p class="note">دراستان موثقتان تتناولان تحولات تاريخ الكنيسة والشرق المسيحي. افتح كل دراسة لمراجعة الشهادات والمصادر وحدود ما تثبته.</p><div class="study-list"><article class="study-card"><h4>مصر بعد الفتح العربي</h4><p>الإدارة واللغة والكنيسة القبطية عبر مرحلة انتقال ممتدة.</p><button type="button" class="secondary" data-patriarch-study="egypt-coptic-transition">افتح الدراسة</button></article><article class="study-card"><h4>سقوط القسطنطينية سنة 1453</h4><p>الشهادة التاريخية والذاكرة والروايات اللاحقة.</p><button type="button" class="secondary" data-patriarch-study="constantinople-fall-1453-source-review">افتح الدراسة</button></article></div></section><div class="study-actions"><button type="button" class="secondary" id="patriarchTimeline">الخط الزمني الكتابي</button><button type="button" class="secondary" id="patriarchMaps">الأطلس الكتابي</button><button type="button" class="secondary" id="patriarchTopics">موضوعات الكتاب</button></div></section>';
   host.querySelector('#patriarchSearch')?.addEventListener('input',render);
   host.querySelector('#patriarchSearchClear')?.addEventListener('click',()=>{host.querySelector('#patriarchSearch').value='';render()});
   host.querySelectorAll('[data-patriarch-study]').forEach(button=>button.addEventListener('click',()=>openLibraryChildScreen('دفتر الدراسات والتأملات','دراسة تاريخية موثقة',()=>showCollectedStudies(button.dataset.patriarchStudy))));
   host.querySelector('#patriarchTimeline')?.addEventListener('click',()=>openLibraryChildScreen('الخط الزمني الكتابي','الحقب والأحداث ومواضع القراءة',showBiblicalTimeline));
   host.querySelector('#patriarchMaps')?.addEventListener('click',()=>openLibraryChildScreen('الخرائط','جغرافيا الكتاب',showMaps));
   host.querySelector('#patriarchTopics')?.addEventListener('click',()=>openLibraryChildScreen('الموضوعات','دراسة حسب الموضوع',showTopics));
   render();
  }catch(error){
   console.error('Rehla patriarch history seed failed',error);
   const host=getHost();
   if(!host)return;
   host.innerHTML='<section class="study-card"><h2>تعذر تحميل سجل البطاركة</h2><p class="note">يمكن إعادة المحاولة عند توفر ملف البيانات المحلي.</p><button type="button" class="secondary" id="patriarchRetry">إعادة المحاولة</button></section>';
   host.querySelector('#patriarchRetry')?.addEventListener('click',showPatriarchHistory);
  }
 };
 load();
}

function openPatternReferenceDialog(reference,label='الشاهد الكتابي',contextBookCode=null){
 const value=String(reference||'').trim();if(!value)return false;
 const normalizeDigits=text=>String(text||'').replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
 const raw=normalizeDigits(value).replace(/[–—−]/g,'-');
 let parts=[];
 if(contextBookCode){
  const m=raw.match(/^(\d+)(?::(\d+)(?:\s*-\s*(\d+))?)?$/);
  if(m)parts=[{bookCode:contextBookCode,book:books.find(item=>item.id===contextBookCode)?.name||contextBookCode,chapter:Number(m[1]),startVerse:m[2]?Number(m[2]):null,endVerse:m[3]?Number(m[3]):null,endChapter:null,endChapterVerse:null,display:value}];
 }else if(typeof readingReferenceParts==='function'&&typeof parseReadingReferencePart==='function'){
  parts=readingReferenceParts(raw).map(parseReadingReferencePart).filter(Boolean);
 }
 if(!parts.length&&!contextBookCode){
  let currentBook='';
  raw.split(/\s*(?:;|؛|،|&|\band\b)\s*/i).filter(Boolean).forEach(token=>{
   const m=token.match(/^(.+?)\s+(\d+)(?::\s*(\d+)(?:\s*-\s*(\d+))?)?$/);
   const chapterOnly=token.match(/^(\d+)(?::\s*(\d+)(?:\s*-\s*(\d+))?)?$/);
   if(m)currentBook=m[1].trim();
   const chapter=m?Number(m[2]):chapterOnly?Number(chapterOnly[1]):0;
   const book=currentBook;
   const parsed=book&&typeof parseChapterReference==='function'?parseChapterReference(book+' '+chapter):null;
   const bookCode=(m&&refs[book])||parsed?.bookCode;
   const start=m?.[3]||chapterOnly?.[2],last=m?.[4]||chapterOnly?.[3];
   if(bookCode&&chapter)parts.push({bookCode,book,chapter,startVerse:start?Number(start):null,endVerse:last?Number(last):null,endChapter:null,endChapterVerse:null,display:token});
  });
 }
 parts=parts.filter(part=>part&&part.bookCode&&Number(part.chapter)>=1&&Number(part.chapter)<=Number(chapters[part.bookCode]||0));
 if(!parts.length)return false;
 let dialog=document.getElementById('rehlaPatternReferenceDialog');
 if(!dialog){dialog=document.createElement('dialog');dialog.id='rehlaPatternReferenceDialog';dialog.style.cssText='width:min(620px,calc(100% - 24px));max-width:620px;max-height:85dvh;padding:0;border:1px solid #d7e2d8;border-radius:18px;background:#fbfcfa;color:#244333;box-shadow:0 20px 70px #10271955;overflow:auto';document.body.appendChild(dialog);dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});}
 dialog.innerHTML='<div style="padding:16px"><div style="display:flex;align-items:center;justify-content:space-between;gap:12px"><div><span class="study-section-kicker">رِحلة · نص الشاهد</span><h3 style="margin:5px 0">'+esc(label)+' · '+esc(value)+'</h3></div><button type="button" data-pattern-dialog-close class="secondary" aria-label="إغلاق">إغلاق</button></div><div data-pattern-dialog-text class="study-card" style="margin-top:12px"><p class="note">جاري تحميل نص الشاهد من المكتبة المحلية…</p></div></div>';
 dialog.querySelector('[data-pattern-dialog-close]').addEventListener('click',()=>dialog.close());
 if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
 const box=dialog.querySelector('[data-pattern-dialog-text]');
 if(typeof window.rehlaGetStudyChapterTexts!=='function'){box.innerHTML='<p class="note">خدمة النص المحلي غير متاحة حاليًا.</p>';return true;}
 const languages=[['arabic','العربية','rtl'],['hebrew','العبرية','rtl'],['greek','اليونانية','ltr'],['coptic','القبطية البحيرية','ltr']];
 (async()=>{
  try{
   const output=[];
   for(const part of parts){
    const lastChapter=Number(part.endChapter||part.chapter);
    for(let chapter=Number(part.chapter);chapter<=lastChapter;chapter++){
     const verses=await window.rehlaGetStudyChapterTexts(part.bookCode,chapter);
     const selected=(Array.isArray(verses)?verses:[]).filter(row=>{
      const number=Number(row.verse);
      if(chapter===Number(part.chapter)&&part.startVerse!=null&&number<Number(part.startVerse))return false;
      if(part.endChapter&&chapter===lastChapter&&part.endChapterVerse!=null&&number>Number(part.endChapterVerse))return false;
      if(!part.endChapter&&chapter===Number(part.chapter)&&part.endVerse!=null&&number>Number(part.endVerse))return false;
      return true;
     });
     output.push('<section><div class="study-section-kicker">'+esc(part.book||part.bookCode)+' · '+esc(part.display||String(chapter))+'</div>'+selected.map(row=>'<article style="padding:10px 0;border-bottom:1px solid #e4ebe4"><strong>الآية '+esc(row.verse)+'</strong>'+languages.filter(([key])=>row[key]).map(([key,name,dir])=>'<div style="margin-top:8px"><b style="font-size:11px;color:#687b6d">'+name+'</b><p dir="'+dir+'" style="margin:4px 0;line-height:1.9;overflow-wrap:anywhere">'+esc(row[key])+'</p></div>').join('')+'</article>').join('')+'</section>');
    }
   }
   if(dialog.open&&box.isConnected)box.innerHTML=output.join('')||'<p class="note">لا يتوفر نص هذا الشاهد في المخزون المحلي.</p>';
  }catch(error){if(box.isConnected)box.innerHTML='<p class="note">تعذر تحميل نص الشاهد من المخزون المحلي.</p>';}
 })();
 return true;
}
window.openRehlaReferenceDialog=openPatternReferenceDialog;
function showPatternsAndProphecies(){
 const p=document.getElementById('studyPanel');if(!p)return;
 p.innerHTML='<section class="study-card"><span class="study-section-kicker">مكتبة رِحلة · دراسة الكتاب</span><h2>الأنماط والنبوات</h2><p>جاري تحميل مواد الدراسة…</p></section>';
 const load=async()=>{
  const getHost=()=>document.querySelector('#studyPanel .study-library-child-content')||document.getElementById('studyPanel');
  try{
   const response=await fetch('./data/research/messianic-patterns-and-prophecy-seeds-20261220.json',{cache:'no-cache'});
   if(!response.ok)throw new Error('تعذر تحميل مواد الأنماط والنبوات');
   const data=await response.json(),items=Array.isArray(data.items)?data.items:[];
   const host=getHost();if(!host)return;
   let selected='all';
   const categoryLabels={typology:'نمط كتابي',messianic:'موضوع مسياني أو قراءة إنجيلية'};
   host.innerHTML='<section class="study-card"><span class="study-section-kicker">مركز الدراسات المتكاملة</span><h2>الأنماط والنبوات في الكتاب المقدس</h2><p class="note">هذه مواد تأسيسية مستخرجة من ملف البحث الشامل، وليست أحكامًا تفسيرية معتمدة. نميز بين النبوة المباشرة والنمط والاقتباس والقراءة الرسولية والخلاف النصي. وجود رابط بين نصين لا يجعل كل علاقة نبوءة مباشرة.</p><div class="study-grid"><div class="study-card"><strong>'+items.length+'</strong><p>مادة بحثية</p></div><div class="study-card"><strong>'+items.filter(x=>x.category==='typology').length+'</strong><p>أنماط ورموز</p></div><div class="study-card"><strong>'+items.filter(x=>x.category==='messianic').length+'</strong><p>موضوعات مسيانية وقراءات</p></div></div><div class="study-search"><input id="patternSearch" type="search" placeholder="ابحث عن رمز أو نبوة أو مرجع"></div><div class="study-actions" id="patternFilters"><button type="button" class="secondary" data-pattern-filter="all" aria-pressed="true">الكل</button><button type="button" class="secondary" data-pattern-filter="typology" aria-pressed="false">الأنماط والرموز</button><button type="button" class="secondary" data-pattern-filter="messianic" aria-pressed="false">الموضوعات المسيانية والقراءات</button></div><p class="note" id="patternCount"></p><div id="patternRows" class="study-list"></div><div class="study-actions"><button type="button" class="secondary" id="patternTopics">الموضوعات</button><button type="button" class="secondary" id="patternTimeline">الخط الزمني الكتابي</button><button type="button" class="secondary" id="patternMaps">الأطلس</button></div></section>';
   const render=()=>{
    const query=searchKey(host.querySelector('#patternSearch')?.value||'');
    const filtered=items.filter(item=>{
     if(selected!=='all'&&item.category!==selected)return false;
     const refText=[...(item.oldRefs||[]),...(item.newRefs||[])].map(x=>x.label+' '+x.ref).join(' ');
     return !query||searchKey(item.title+' '+item.relationship+' '+item.note+' '+refText).includes(query);
    });
    const rows=host.querySelector('#patternRows');
    if(rows)rows.innerHTML=filtered.map(item=>{
     const refsHtml=(list,label)=>list.map(ref=>'<button type="button" class="secondary" data-pattern-ref="'+esc(ref.ref)+'">'+label+' · '+esc(ref.label)+'</button>').join('');
     return '<article class="study-card" data-pattern-id="'+esc(item.id)+'"><div class="study-stat"><span>'+esc(categoryLabels[item.category]||'مادة بحثية')+'</span><span>قيد المراجعة</span></div><h3>'+esc(item.title)+'</h3><p><strong>نوع العلاقة:</strong> '+esc(item.relationship)+'</p><p>'+esc(item.note)+'</p><div class="study-actions">'+refsHtml(item.oldRefs||[],'العهد القديم')+refsHtml(item.newRefs||[],'العهد الجديد')+'</div></article>';
    }).join('')||'<div class="study-empty">لا توجد نتيجة مطابقة.</div>';
    const count=host.querySelector('#patternCount');if(count)count.textContent='عرض '+filtered.length+' من '+items.length+' مادة';
    host.querySelectorAll('[data-pattern-filter]').forEach(button=>button.setAttribute('aria-pressed',button.dataset.patternFilter===selected?'true':'false'));
    host.querySelectorAll('[data-pattern-ref]').forEach(button=>button.addEventListener('click',()=>openPatternReferenceDialog(button.dataset.patternRef)));
   };
   host.querySelectorAll('[data-pattern-filter]').forEach(button=>button.addEventListener('click',()=>{selected=button.dataset.patternFilter;render()}));
   host.querySelector('#patternSearch')?.addEventListener('input',render);
   host.querySelector('#patternTopics')?.addEventListener('click',()=>openLibraryChildScreen('الموضوعات','دراسة حسب الموضوع',showTopics));
   host.querySelector('#patternTimeline')?.addEventListener('click',()=>openLibraryChildScreen('الخط الزمني الكتابي','الحقب والأحداث ومواضع القراءة',showBiblicalTimeline));
   host.querySelector('#patternMaps')?.addEventListener('click',()=>openLibraryChildScreen('الخرائط','جغرافيا الكتاب',showMaps));
   render();
  }catch(error){
   console.error('Rehla patterns and prophecies seed failed',error);
   const host=getHost();if(!host)return;
   host.innerHTML='<section class="study-card"><h2>تعذر تحميل مواد الدراسة</h2><p class="note">يمكن إعادة المحاولة عند توفر الملف المحلي.</p><button type="button" class="secondary" id="patternsRetry">إعادة المحاولة</button></section>';
   host.querySelector('#patternsRetry')?.addEventListener('click',showPatternsAndProphecies);
  }
 };
 load();
}
async function showLibraryStatus(){
 const host=document.getElementById('studyPanel');
 if(!host)return;
 host.innerHTML='<div class="study-card"><span class="study-section-kicker">مكتبة رِحلة</span><h2>جاري فحص حالة المصادر المحلية…</h2><p class="note">نقرأ سجلات الإصدارات والموارد المحفوظة داخل التطبيق.</p></div>';
 try{
  const [registryResponse,sourceResponse,copticResponse]=await Promise.all([
   fetch('./data/multilingual-edition-registry.draft.json',{cache:'no-cache'}),
   fetch('./data/original-language-sources.json',{cache:'no-cache'}),
   fetch('./data/COPTIC_UNIFIED_SOURCE_MANIFEST.json',{cache:'no-cache'})
  ]);
  if(!registryResponse.ok||!sourceResponse.ok||!copticResponse.ok)throw new Error('تعذر قراءة أحد سجلات المكتبة المحلية');
  const [registry,sources,coptic]=await Promise.all([registryResponse.json(),sourceResponse.json(),copticResponse.json()]);
  const editions=Array.isArray(registry.editions)?registry.editions:[];
  const labels={
   imported_and_full_source_match_passed:'مستورد ومطابق للمصدر',
   accented_rp2018_unicode_imported_and_qa_passed:'مستورد واجتاز المراجعة',
   research_corpus_staged_and_app_reader_integrated:'مادة بحثية مدمجة في القارئ',
   not_imported:'لم يُستورد بعد',
   blocked_pending_redistribution_license:'متوقف لحين حسم الترخيص'
  };
  const coverageLabels={
   '39_masoretic_old_testament_books_only_not_coptic_full_canon':'39 سفرًا ماسوريًا · لا يمثل كامل القانون القبطي',
   'candidate_lxx_book_set_requires_coptic_canon_mapping':'مجموعة مرشحة · تحتاج مطابقة مع فهرس القانون القبطي',
   '52_source_books_and_texts_imported_full_source_match_passed':'52 سفرًا بحسب المصدر · النص مطابق',
   'new_testament_available_bohairic_edition_ongoing':'العهد الجديد البحيري · نسخة قيد الاستكمال',
   'candidate_27_book_nt_requires_verse_audit':'27 سفرًا مرشحًا · يحتاج تدقيق ترقيم الآيات',
   'candidate_full_nt_requires_verse_audit':'العهد الجديد مرشح · يحتاج تدقيق ترقيم الآيات',
   '27_book_nt_full_source_match_passed':'27 سفرًا · مطابق للمصدر',
   'candidate_broad_ecumenical_set_coptic_orthodox_book_mapping_required':'تغطية مرشحة · تحتاج مطابقة القانون القبطي',
   '66_book_canon_only_not_full_coptic_orthodox_canon':'66 سفرًا فقط · لا يغطي الأسفار القانونية الثانية',
   'surviving_bohairic_witnesses_partial_not_full_coptic_old_testament':'الشواهد البحيرية جزئية · لا تمثل العهد القديم كاملًا',
   'full_bible_edition_copyrighted':'النص محمي بحقوق النشر',
   '27_book_new_testament_7956_records_260_chapters':'27 سفرًا · 260 إصحاحًا · 7,956 سجلًا'
  };
  const imported=editions.filter(x=>['imported_and_full_source_match_passed','accented_rp2018_unicode_imported_and_qa_passed','research_corpus_staged_and_app_reader_integrated'].includes(x.corpus_status)).length;
  const pending=editions.filter(x=>x.corpus_status==='not_imported').length;
  const blocked=editions.filter(x=>x.corpus_status==='blocked_pending_redistribution_license').length;
  const arabic=sources.arabicLocalLexicon||{},greek=sources.greekLocalLexicon||{};
  const editionRows=editions.map(item=>'<article class="study-card"><div class="study-stat"><strong>'+esc(item.display_name_ar||item.name||item.edition_id)+'</strong><span class="study-chip">'+esc(labels[item.corpus_status]||'حالة مسجلة')+'</span></div><p class="note">'+(Number.isFinite(Number(item.record_count))?Number(item.record_count).toLocaleString('ar-EG')+' سجل نصي · ':'')+esc(coverageLabels[item.coverage_status]||'نطاق التغطية مسجل في ملف المصدر')+'</p></article>').join('');
  const copticPolicy=String(coptic.user_facing_policy||'');
  host.innerHTML=
   '<section class="study-card"><span class="study-section-kicker">مكتبة رِحلة · الحالة المحلية</span><h2>حالة النصوص والمراجع</h2><p class="note">سجل الإصدارات الحالي مسودة توصيفية. يوضح حالة كل شاهد ولا يعني أن كل إصدار مرئي في قارئ الكتاب.</p><div class="study-grid"><div class="study-card"><strong>'+editions.length.toLocaleString('ar-EG')+'</strong><p>إصدار مسجل</p></div><div class="study-card"><strong>'+imported.toLocaleString('ar-EG')+'</strong><p>مستورد أو مدمج وفق السجل</p></div><div class="study-card"><strong>'+pending.toLocaleString('ar-EG')+'</strong><p>لم يُستورد بعد</p></div><div class="study-card"><strong>'+blocked.toLocaleString('ar-EG')+'</strong><p>متوقف بسبب الترخيص</p></div></div></section>'+
   '<section class="study-card"><h3>المعاجم المحلية</h3><div class="study-stat"><span>المعجم العربي المراجع</span><strong>'+Number(arabic.entries||0).toLocaleString('ar-EG')+' مدخل</strong></div><div class="study-stat"><span>مداخل يونانية</span><strong>'+Number(arabic.greekEntries||0).toLocaleString('ar-EG')+'</strong></div><div class="study-stat"><span>مداخل عبرية</span><strong>'+Number(arabic.hebrewEntries||0).toLocaleString('ar-EG')+'</strong></div><div class="study-stat"><span>المعجم اليوناني المحلي</span><strong>'+Number(greek.entries||0).toLocaleString('ar-EG')+' مدخل</strong></div><p class="note">المعاني العربية تظهر للمداخل التي لها صياغة عربية محلية مراجعة، ولا تُحوّل التعريفات الإنجليزية آليًا.</p></section>'+
   '<section class="study-card"><h3>الشاهد القبطي البحيري</h3><p><strong>'+esc(coptic.status||'حالة غير مسجلة')+'</strong></p><p class="note">'+esc(copticPolicy)+'</p></section>'+
   '<section class="study-card"><h3>سجل الإصدارات</h3><div class="study-list">'+editionRows+'</div></section>'+
   '<div class="study-actions"><button type="button" class="secondary" id="libraryStatusBack">العودة إلى فهرس الأسفار</button><button type="button" class="secondary" id="libraryStatusRetry">إعادة فحص المصادر</button></div>';
  document.getElementById('libraryStatusBack')?.addEventListener('click',()=>panel('books'));
  document.getElementById('libraryStatusRetry')?.addEventListener('click',showLibraryStatus);
 }catch(error){
  console.error('Rehla local library status failed',error);
  if(host.isConnected)host.innerHTML='<div class="study-card"><h2>تعذر قراءة حالة المكتبة</h2><p class="note">لم نتمكن من قراءة سجلات المصادر المحلية. يمكنك إعادة المحاولة عند توفر الملفات.</p><button type="button" class="secondary" id="libraryStatusRetry">إعادة المحاولة</button></div>';
  document.getElementById('libraryStatusRetry')?.addEventListener('click',showLibraryStatus);
 }
}
function showStats(){const p=document.getElementById('studyPanel'),progress=readingProgress(),readBooks=books.filter(b=>(progress[b.id]||[]).length),readCount=books.reduce((n,b)=>n+(progress[b.id]||[]).length,0),total=books.reduce((n,b)=>n+(chapters[b.id]||0),0);p.innerHTML='<div class="card"><div class="eyebrow">إحصائيات الأسفار</div><h2>مسيرتك مع الكتاب</h2><div class="study-stat"><span>الأسفار في الفهرس</span><b>'+books.length+'</b></div><div class="study-stat"><span>إجمالي الإصحاحات</span><b>'+total+'</b></div><div class="study-stat"><span>أسفار بدأت قراءتها</span><b>'+readBooks.length+'</b></div><div class="study-stat"><span>إصحاحات قرأتها</span><b>'+readCount+'</b></div><div class="study-progress"><i style="width:'+Math.min(100,Math.round(readCount/Math.max(1,total)*100))+'%"></i></div><p class="note">يُحسب التقدم مرة واحدة لكل إصحاح، حتى لو عدت لقراءته أكثر من مرة.</p></div><div class="card"><h2>تقدم الأسفار</h2><div class="study-list">'+books.map(b=>{const count=new Set(progress[b.id]||[]).size,pc=Math.min(100,Math.round(count/Math.max(1,chapters[b.id]||1)*100));return'<div class="study-stat"><span>'+esc(b.name)+' · '+count+' من '+(chapters[b.id]||0)+' إصحاحًا</span><b>'+pc+'%</b></div>'}).join('')+'</div></div>'}
function openReadingNote(bookId,chapter,verse){const b=books.find(x=>x.id===bookId);if(!b)return;const nav=document.querySelector('[data-view="me"]');if(typeof showView==='function')showView('me',nav);const field=document.getElementById('notesJournal');if(field){const ref=b.name+' '+chapter+(verse&&verse!=='all'?':'+verse:'');field.dataset.rehlaRef=ref;if(!field.value.trim())field.value='';field.focus()}const status=document.getElementById('notesSaveStatus');if(status)status.textContent='هذه المذكرة سترتبط بالمرجع '+b.name+' '+chapter+(verse&&verse!=='all'?':'+verse:'')+'.'}
function showHistory(){const p=document.getElementById('studyPanel'),h=history(),jp=journeyProgress();let notes=[];const savedNotes=get('rh_notes',[]);notes=Array.isArray(savedNotes)?savedNotes:[];const linkedNotes=notes.filter(n=>n&&n.ref);p.innerHTML='<div class="card"><div class="eyebrow">مسيرتي</div><h2>سجل القراءة الشخصي</h2><p class="note">السجل محفوظ على جهازك ويرتبط بالرحلة الحالية عندما تقرأ أثناء رحلة.</p>'+(jp.id?'<div class="study-card"><h3>رحلتك الحالية</h3><p>اليوم '+jp.day+' من 30 · اكتملت '+jp.done.length+' محطة</p><div class="study-progress"><i style="width:'+Math.round(jp.done.length/30*100)+'%"></i></div></div>':'')+(h.length?'<div class="study-list">'+h.slice(0,40).map(x=>{const b=books.find(z=>z.id===x.book);const journey=x.journeyId?' · اليوم '+(x.journeyDay||1):'';return'<div class="study-card"><h3>'+esc(x.topic||b?.name||'قراءة')+'</h3><p>'+(x.book?'الإصحاح '+x.chapter+journey+' · '+new Date(x.date).toLocaleDateString('ar-EG'):esc((x.refs||[]).join(' · ')))+'</p>'+(b?'<div class="study-actions"><button class="secondary" data-open="'+b.id+'" data-ch="'+(x.chapter||1)+'" data-verse="'+(x.verse||'all')+'">فتح القراءة</button><button class="secondary" data-note-book="'+b.id+'" data-note-ch="'+(x.chapter||1)+'" data-note-verse="'+(x.verse||'all')+'">مذكرة مرتبطة</button></div>':x.refs?.length?'<button class="secondary" data-topic-ref="'+esc(x.refs[0])+'">ابدأ</button>':'')+'</div>'}).join('')+'</div>':'<div class="study-empty">لم يبدأ سجل القراءة بعد.</div>')+'<div class="study-card" style="margin-top:10px"><h3>المذكرات المرتبطة بقراءة</h3>'+(linkedNotes.length?'<div class="study-list">'+linkedNotes.slice(0,30).map(n=>'<div class="study-card"><p>'+esc(n.text||'')+'</p><p class="note">'+esc(n.ref)+' · '+esc(n.date||'')+'</p><button class="secondary" data-note-ref="'+esc(n.ref)+'">افتح موضع القراءة</button></div>').join('')+'</div>':'<p class="note">لا توجد مذكرات مرتبطة بمواضع قراءة حتى الآن.</p>')+'</div><div class="study-card" style="margin-top:10px"><h3>اربط القراءة بمذكراتك</h3><p>افتح أي موضع من السجل ثم اكتب مذكرة مرتبطة به.</p></div></div>';document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openBook(b.dataset.open,Number(b.dataset.ch)||1,b.dataset.verse||'all'));document.querySelectorAll('[data-note-book]').forEach(b=>b.onclick=()=>openReadingNote(b.dataset.noteBook,Number(b.dataset.noteCh)||1,b.dataset.noteVerse||'all'));document.querySelectorAll('[data-topic-ref]').forEach(b=>b.onclick=()=>openRef(b.dataset.topicRef));document.querySelectorAll('[data-note-ref]').forEach(b=>b.onclick=()=>openRef(b.dataset.noteRef))}

function render(){const t=document.querySelector('#study [data-tab].active')?.dataset.tab||'books';panel(t)}

if(typeof window!=="undefined"&&/^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)){
 window.__REHLA_STUDY_TEST__={studyWordGreekPrepositionCases,studyWordSentenceContext,studyWordArabicSyntacticRole,studyWordArabicSentenceExplanation};
}
function boot(){inject();const original=window.openSelectedReader;if(typeof original==='function'&&!original.__studyWrapped){const wrapped=async function(){const r=await original.apply(this,arguments);try{if(typeof readerSelection!=='undefined')saveRead(readerSelection.book,Number(readerSelection.chapter)||1)}catch{};return r};wrapped.__studyWrapped=true;window.openSelectedReader=wrapped}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
