#!/usr/bin/env python3
import collections,hashlib,json,re,subprocess,unicodedata,xml.etree.ElementTree as ET
from urllib.request import urlopen
from pathlib import Path
PIN="6fb51458e7156dd5387c2b2dca207aac1692e4d0"
REPO="https://github.com/CopticScriptorium/corpora.git"
EBIBLE_PIN="2bde52b4c2cfd7056cf4ed07c48969647df79744"
ROOT=Path("build/coptic-scriptorium")
SRC=ROOT/"bohairic.ot"/"bohairic.ot_TEI"
NS={"t":"http://www.tei-c.org/ns/1.0"}
OUT=Path("bible/data/research/BOHAIRIC_PSALMS_UNICODE_AUDIT.json")
MD=Path("bible/docs/BOHAIRIC_PSALMS_UNICODE_AUDIT.md")
COPTIC=re.compile(r"[\u2C80-\u2CFF\uAB00-\uAB2F]")
MARKS={"U+0300":"Bohairic jinkim/grave","U+0307":"Bohairic jinkim/dot","U+0304":"supralinear macron","U+0305":"combining overline","U+FE24":"left half of combining macron","U+FE25":"right half of combining macron","U+FE26":"middle half of combining macron","U+2CF0":"Coptic spiritus asper","U+2CF1":"Coptic spiritus lenis","U+0308":"diaeresis","U+0301":"acute accent","U+2CEA":"Coptic abbreviation sign"}
def run(c):subprocess.run(c,check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
def source():
 ROOT.parent.mkdir(parents=True,exist_ok=True)
 if not (ROOT/".git").exists():run(["git","clone","--filter=blob:none","--no-checkout","--sparse",REPO,str(ROOT)])
 run(["git","-C",str(ROOT),"fetch","--depth","1","origin",PIN])
 run(["git","-C",str(ROOT),"sparse-checkout","set","bohairic.ot/bohairic.ot_TEI","meta.json"])
 run(["git","-C",str(ROOT),"checkout","--force",PIN])
def lxx_verse_counts():
 url=f"https://raw.githubusercontent.com/BibleNLP/ebible/{EBIBLE_PIN}/metadata/lxx.vrs"
 with urlopen(url,timeout=90) as response:content=response.read().decode("utf-8")
 line=next((x for x in content.splitlines() if x.startswith("PSA ")),None)
 if not line:raise ValueError("PSA row missing from metadata/lxx.vrs")
 counts={}
 for item in line.split()[1:]:
  m=re.fullmatch(r"(\d+):(\d+)",item)
  if m:counts[int(m.group(1))]=int(m.group(2))
 if sorted(counts)!=list(range(1,152)):raise ValueError(f"LXX index contains {len(counts)} Psalms or has numbering gaps")
 return counts
def parse(path):
 raw=path.read_text(encoding="utf-8");recovered=False
 try:root=ET.fromstring(raw)
 except ET.ParseError:
  root=ET.fromstring(re.sub(r"</?phr\b[^>]*>","",raw));recovered=True
 rows=[]
 for p in root.findall(".//t:body/t:p",NS):
  label=p.get("n");text="".join(p.itertext());plain=" ".join(text.split())
  styles=[(s.get("style") or "").strip() for s in p.findall(".//t:s",NS) if (s.get("style") or "").strip()];rows.append({"label":label,"text":text,"plain":plain,"translation_styles":styles,"translation_text":" ".join(x for x in styles if x not in {"...","[...]"}).strip()})
 return rows,recovered,root
def main():
 source();meta=json.loads((ROOT/"meta.json").read_text(encoding="utf-8"));lxx_counts=lxx_verse_counts();lxx_psalm_count=len(lxx_counts)
 files=sorted(SRC.glob("19_Psalmi_*.xml"));allchars=collections.Counter();markcounts=collections.Counter();rowsout=[];errors=[];overline_contexts=[]
 totals=collections.Counter({"blocks":0,"coptic_blocks":0,"placeholder_blocks":0,"superscriptions":0,"numbered_p_blocks":0,"empty_blocks":0,"non_coptic_nonplaceholder_blocks":0,"non_nfc_blocks":0,"duplicate_labels":0,"translation_placeholder_blocks":0,"translation_placeholder_verse_blocks":0,"translation_placeholder_superscriptions":0,"translation_missing_blocks":0});rootmeta=collections.Counter();headermeta=collections.Counter()
 for path in files:
  try:rows,recovered,root=parse(path)
  except Exception as e:errors.append({"file":path.name,"error":str(e)});continue
  m=meta.get(path.stem,{})
  rootmeta[(m.get("languages"),m.get("license"),m.get("version_n"),m.get("version_date"))]+=1
  lang=root.find(".//t:langUsage/t:language",NS);lic=root.find(".//t:availability/t:licence",NS)
  hlang=" ".join("".join(lang.itertext()).split()) if lang is not None else None
  hlic=" ".join("".join(lic.itertext()).split()) if lic is not None else None
  headermeta[(hlang,hlic)]+=1
  labels=[r["label"] for r in rows];duplicates=sorted(x for x,n in collections.Counter(labels).items() if n>1);ps=collections.Counter();psalm_no=int(path.stem.rsplit("_",1)[1])
  ps=collections.Counter();upper=lower=0;non_nfc=[]
  for r in rows:
   text=r["text"];coptic=bool(COPTIC.search(text));placeholder=r["plain"]=="[...]";sup=r["label"]=="0"
   if coptic:totals["coptic_blocks"]+=1
   if placeholder:totals["placeholder_blocks"]+=1
   if sup:totals["superscriptions"]+=1
   elif r["label"] and r["label"].isdigit():totals["numbered_p_blocks"]+=1
   if not text.strip():totals["empty_blocks"]+=1
   if not coptic and not placeholder:totals["non_coptic_nonplaceholder_blocks"]+=1
   translation_placeholder=bool(r["translation_styles"]) and all(x in {"...","[...]"} for x in r["translation_styles"])
   if translation_placeholder:
    totals["translation_placeholder_blocks"]+=1
    if sup:totals["translation_placeholder_superscriptions"]+=1
    else:totals["translation_placeholder_verse_blocks"]+=1
   if not r["translation_styles"]:totals["translation_missing_blocks"]+=1
   if text!=unicodedata.normalize("NFC",text):non_nfc.append(r["label"]);totals["non_nfc_blocks"]+=1
   for pos,ch in enumerate(text):
    cp=ord(ch)
    allchars[cp]+=1;ps[cp]+=1
    if cp==0x305:overline_contexts.append({"psalm":psalm_no,"verse":r["label"],"context":" ".join(text[max(0,pos-12):min(len(text),pos+13)].split())})
    if unicodedata.category(ch)=="Lu":upper+=1
    elif unicodedata.category(ch)=="Ll":lower+=1
    if unicodedata.category(ch).startswith("M"):markcounts[cp]+=1
  totals["blocks"]+=len(rows);totals["duplicate_labels"]+=len(duplicates)
  rowsout.append({"file":path.name,"psalm":int(path.stem.rsplit("_",1)[1]),"blocks":len(rows),"numbered_p_labels":[x for x in labels if x and x!="0"],"has_superscription":"0" in labels,"superscription_placeholder":any(x["label"]=="0" and x["plain"]=="[...]" for x in rows),"verse_placeholders":[x["label"] for x in rows if x["label"]!="0" and x["plain"]=="[...]"],"translation_placeholder_labels":[x["label"] for x in rows if x["label"]!="0" and x["translation_styles"] and all(y in {"...","[...]"} for y in x["translation_styles"])],"translation_placeholder_superscription":"0" in [x["label"] for x in rows if x["translation_styles"] and all(y in {"...","[...]"} for y in x["translation_styles"])],"translation_missing_labels":[x["label"] for x in rows if not x["translation_styles"]],"translation_blocks":[{"label":x["label"],"translation_text":x["translation_text"],"coptic_text_sha256":hashlib.sha256(x["text"].encode("utf-8")).hexdigest()} for x in rows if x["label"]!="0"],"empty_labels":[x["label"] for x in rows if not x["text"].strip()],"duplicate_labels":duplicates,"non_nfc_labels":non_nfc,"uppercase_coptic_letters":upper,"lowercase_coptic_letters":lower,"unicode_mark_counts":{"U+0300":ps[0x300],"U+0307":ps[0x307],"U+0304":ps[0x304],"U+0305":ps[0x305],"U+FE24":ps[0xFE24],"U+FE25":ps[0xFE25],"U+FE26":ps[0xFE26],"U+2CF0":ps[0x2CF0],"U+2CF1":ps[0x2CF1]},"phrase_boundary_recovery":recovered})
 expected=list(range(1,152));seen=sorted(x["psalm"] for x in rowsout)
 verse_count_comparison=[]
 for row in rowsout:
  ps=row["psalm"];tei_count=len(row["numbered_p_labels"]);expected_count=lxx_counts[ps]
  verse_count_comparison.append({"psalm":ps,"expected_lxx_verses":expected_count,"tei_numbered_p_blocks":tei_count,"delta_tei_paragraphs_minus_lxx_verses":tei_count-expected_count if expected_count is not None else None,"reference_source":"BibleNLP/ebible metadata/lxx.vrs at pinned commit","translation_placeholder_labels":row["translation_placeholder_labels"],"status":"PARAGRAPH_COUNT_MATCH" if tei_count==expected_count else "PARAGRAPH_COUNT_DIFFERS_FROM_LXX_VERSE_COUNT"})
 mark_report=[{"codepoint":"U+"+format(cp,"04X"),"name":unicodedata.name(chr(cp),"UNKNOWN"),"description":MARKS.get("U+"+format(cp,"04X"),""),"count":count} for cp,count in sorted(allchars.items()) if cp in [int(x[2:],16) for x in MARKS]]
 allmarks=[{"codepoint":"U+"+format(cp,"04X"),"name":unicodedata.name(chr(cp),"UNKNOWN"),"count":count} for cp,count in sorted(markcounts.items())]
 rm=[{"language":k[0],"license":k[1],"version":k[2],"version_date":k[3],"files":v} for k,v in rootmeta.items()]
 hm=[{"language":k[0],"license":k[1],"files":v} for k,v in headermeta.items()]
 result={"audit_date":"2026-12-04","status":"RESEARCH_AUDIT_NOT_TEXTUAL_OR_LICENSING_APPROVAL","source":{"repository":"CopticScriptorium/corpora","commit":PIN,"path":"bohairic.ot/bohairic.ot_TEI","root_meta":rm,"tei_header_metadata":hm,"metadata_reconciliation":{"root_metadata_claim":"Bohairic Coptic / CC-BY-SA / v6.0.0","tei_header_claim":"Sahidic Coptic / CC-BY 4.0","official_document_metadata":{"psalm_1":{"url":"https://data.copticscriptorium.org/texts/bohairicot/19_psalmi_01/sahidica/","language":"Bohairic Coptic","license":"CC-BY-SA"},"psalm_151":{"url":"https://data.copticscriptorium.org/texts/bohairicot/19_psalmi_151/analytic/","language":"Bohairic Coptic","license":"CC-BY-SA"}},"language_header_anomaly":"Official document metadata identifies the collection and individual Psalm documents as Bohairic; the TEI langUsage label Sahidic Coptic is inconsistent and should be treated as a header defect.","license_status":"UNRESOLVED_TEI_CC_BY_4_VS_REPOSITORY_CC_BY_SA_USE_CC_BY_SA_CONSERVATIVELY_PENDING_PUBLISHER_CLARIFICATION"},"note":"The official Coptic SCRIPTORIUM document metadata and repository metadata identify the Psalter as Bohairic Coptic under CC-BY-SA. The TEI headers contain inconsistent language and license labels; retain the stricter CC-BY-SA attribution and request publisher clarification before redistributing modified text."},"coverage":{"files":len(files),"psalms":len(rowsout),"expected_psalms":151,"complete":seen==expected},"totals":dict(totals),"lxx_verse_index":{"repository":"BibleNLP/ebible","commit":EBIBLE_PIN,"verse_index_path":"metadata/lxx.vrs","indexed_psalms":lxx_psalm_count,"note":"The pinned eBible Septuagint versification file lists the maximum verse number for all 151 Psalms. Paragraph count differences do not establish missing Coptic verses."},"verse_count_comparison":verse_count_comparison,"paragraph_verse_count_differences":[x for x in verse_count_comparison if x["status"]=="PARAGRAPH_COUNT_DIFFERS_FROM_LXX_VERSE_COUNT"],"reference_witness_comparison":[{"psalm":1,"witness":"Pinned Brenton 1851 verse corpus matched against TEI s/@style; St George’s Aman as independent count check","witness_verse_count":6,"tei_numbered_p_blocks":7,"candidate_mapping":{"1":[1],"2":[2],"3":[3],"4":[4],"5":[5],"6":[6]},"unmapped_coptic_blocks":["7"],"finding":"p1-p6 exactly match LXX verses 1-6. p7 contains Coptic text but the English witness is an ellipsis; it is not assigned to a verse."},{"psalm":151,"witness":"Embedded English sequence and St George’s Aman seven-verse witness; BibleNLP Brenton corpus has empty PS2 verse lines","witness_verse_count":7,"tei_numbered_p_blocks":8,"candidate_mapping":{"1":[1],"2":[2],"3":[3],"4":[4],"5":[5],"6":[6],"7":[7]},"unmapped_coptic_blocks":["8"],"finding":"p1-p7 are sequential candidates for LXX verses 1-7, not exact corpus matches. p8 contains Coptic text with no English witness and remains unassigned."}],"verse_alignment_method":"A separate alignment report matches each English s/@style value to the pinned Brenton verse corpus and converts original references to LXX references through lxx.vrs. Exact matches and partial matches are distinguished. Superscriptions, ellipses, unmatched Coptic blocks and Psalm 151 sequential candidates remain explicit and are not assigned by paragraph number.","unicode":{"specific_marks":mark_report,"all_combining_marks":allmarks,"coptic_uppercase_letters":sum(x["uppercase_coptic_letters"] for x in rowsout),"coptic_lowercase_letters":sum(x["lowercase_coptic_letters"] for x in rowsout),"codepoint_counts":{"U+0300":allchars[0x300],"U+0307":allchars[0x307],"U+0304":allchars[0x304],"U+0305":allchars[0x305],"U+FE24":allchars[0xFE24],"U+FE25":allchars[0xFE25],"U+FE26":allchars[0xFE26],"U+2CF0":allchars[0x2CF0],"U+2CF1":allchars[0x2CF1],"U+0308":allchars[0x308],"U+2CEA":allchars[0x2CEA]}},"xml_errors":errors,"overline_contexts":overline_contexts,"psalms":rowsout,"decision":{"import":False,"reason":"The source is a Bohairic Psalter witness, but the TEI header metadata, license wording, translation alignment, abbreviation practice and liturgical orthography still require review. No canonical verse map is inferred from p/@n alone."}}
 OUT.parent.mkdir(parents=True,exist_ok=True);OUT.write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
 lines=["# تدقيق المزامير القبطية البحيرية — Unicode audit","",f"التاريخ: {result['audit_date']}",f"Commit: {PIN}","","الحالة: فحص شاهد بحثي، وليس اعتمادًا للنص أو الترخيص.","",f"- ملفات المزامير: {len(files)} من 151.",f"- المقاطع: {totals['blocks']}.",f"- المقاطع ذات النص القبطي: {totals['coptic_blocks']}.",f"- مقاطع p المرقمة (ليست عدًّا معتمدًا للآيات): {totals['numbered_p_blocks']}.",
f"- عدد المزامير التي يختلف فيها عدد مقاطع TEI عن عدد آيات السبعينية: {sum(x['status']=='PARAGRAPH_COUNT_DIFFERS_FROM_LXX_VERSE_COUNT' for x in verse_count_comparison)}.",
f"- فهرس BibleNLP/ebible في metadata/lxx.vrs يغطي المزامير الـ151 وترقيم آيات السبعينية.",f"- العناوين: {totals['superscriptions']}.",f"- مواضع placeholder: {totals['placeholder_blocks']}.",f"- المقاطع الفارغة: {totals['empty_blocks']}.",f"- أخطاء XML: {len(errors)}.","","## ترقيم المقاطع","تسميات p/@n هي مقاطع بنيوية في TEI، ولا تمثل آيات مستقلة بالضرورة. قارناها بفهرس السبعينية المثبت metadata/lxx.vrs. اختلاف العدد لا يعني فقد النص. المزمور 1: المقاطع p1–p6 تطابق آيات السبعينية 1–6 مع نص Brenton المثبت، بينما p7 نص قبطي بلا ترجمة إنجليزية ولا يُسند إلى آية. المزمور 151: المقاطع p1–p7 مرشحة للآيات 1–7 بحسب تسلسل الشاهد، لكن ملف Brenton المرجعي لا يحتوي نص PS2، ولذلك لا تعد مطابقة حرفية؛ p8 كتلة قبطية بلا ترجمة وتبقى غير مسندة. خريطة جميع المزامير محفوظة في تقرير مستقل.","",f"- مقاطع الآيات التي تحمل ترجمة إنجليزية placeholder: {totals['translation_placeholder_verse_blocks']}.",
f"- عناوين المزامير التي تحمل ترجمة placeholder: {totals['translation_placeholder_superscriptions']}.",f"- مقاطع بلا قيمة ترجمة إنجليزية: {totals['translation_missing_blocks']}.","","## العلامات والحروف",
f"- الجنكم U+0300: {result['unicode']['codepoint_counts']['U+0300']:,}.",
f"- الجنكم بالنقطة U+0307: {result['unicode']['codepoint_counts']['U+0307']}.",
f"- الشرطة العلوية U+0304: {result['unicode']['codepoint_counts']['U+0304']}.",
f"- الشرطة فوق الحرف U+0305: {result['unicode']['codepoint_counts']['U+0305']}.",
f"- علامات ربط الشرطة U+FE24–U+FE26: {sum(result['unicode']['codepoint_counts'][x] for x in ['U+FE24','U+FE25','U+FE26'])}.",
f"- علامتا التنفس U+2CF0/U+2CF1: {result['unicode']['codepoint_counts']['U+2CF0'] + result['unicode']['codepoint_counts']['U+2CF1']}.",
f"- الحروف القبطية الكبيرة: {result['unicode']['coptic_uppercase_letters']}.",
f"- الحروف القبطية الصغيرة: {result['unicode']['coptic_lowercase_letters']}.",
f"- مواضع الشرطة U+0305: {len(overline_contexts)}.",
* [f"  - مزمور {x['psalm']}، المقطع {x['verse']}: {x['context'].strip()}" for x in overline_contexts],
"",
"## تدقيق بيانات المصدر","meta.json الجذري وصفحات السفر الرسمية في Coptic SCRIPTORIUM تؤكد أن النص بحيري وترخيصه CC-BY-SA وإصداره 6.0.0. لكن ترويسات TEI الداخلية ما زالت تقول Sahidic Coptic وCC-BY 4.0. تسمية اللهجة في الترويسة خطأ بيانات مقارنة ببيانات السفر الرسمية. يبقى اختلاف الترخيص قائمًا؛ نتعامل تحفظيًا مع CC-BY-SA ونطلب توضيح الناشر قبل إعادة توزيع نص معدل.","","## القرار","لا يستورد النص إلى القارئ قبل مقابلة الشواهد والتحقق من العلامات المطلوبة والاختصارات وحقوق المصدر."]
 MD.parent.mkdir(parents=True,exist_ok=True);MD.write_text("\n".join(lines)+"\n",encoding="utf-8")
 print(json.dumps({"coverage":result["coverage"],"totals":totals,"unicode":result["unicode"]["codepoint_counts"],"metadata":result["source"]},ensure_ascii=False,indent=2))
if __name__=="__main__":main()
