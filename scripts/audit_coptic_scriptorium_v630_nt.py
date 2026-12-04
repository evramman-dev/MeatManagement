#!/usr/bin/env python3
import collections,json,re,subprocess,unicodedata,xml.etree.ElementTree as ET
from pathlib import Path
PIN="d6332e37c7f92c737f51deb4f6e7ee872bfd603f"
REPO="https://github.com/CopticScriptorium/corpora.git"
ROOT=Path("build/coptic-scriptorium-v630")
SRC=ROOT/"bohairic.nt"/"bohairic.nt_TEI"
BASE=Path("bible/data/research/bohairic-nt-copcnt")
OUT=Path("bible/data/research/COPTIC_SCRIPTORIUM_V630_NT_VERSE_AUDIT.json")
MD=Path("bible/docs/COPTIC_SCRIPTORIUM_V630_NT_VERSE_AUDIT.md")
NS={"t":"http://www.tei-c.org/ns/1.0"}
COPTIC=re.compile(r"[\u2C80-\u2CFF\uAB00-\uAB2F]")
BOOKS={"Matthew":"MAT","Mark":"MRK","Luke":"LUK","John":"JHN","Acts":"ACT","Romans":"ROM","I_Corinthians":"1CO","II_Corinthians":"2CO","Galathians":"GAL","Ephesians":"EPH","Philippians":"PHP","Colossians":"COL","I_Thessalonians":"1TH","II_Thessalonians":"2TH","I_Timothy":"1TI","II_Timothy":"2TI","Titus":"TIT","Philemon":"PHM","Hebrews":"HEB","James":"JAS","I_Peter":"1PE","II_Peter":"2PE","I_John":"1JN","II_John":"2JN","III_John":"3JN","Jude":"JUD","Revelation":"REV"}
CHAPTERS={"Matthew":28,"Mark":16,"Luke":24,"John":21,"Acts":28,"Romans":16,"I_Corinthians":16,"II_Corinthians":13,"Galathians":6,"Ephesians":6,"Philippians":4,"Colossians":4,"I_Thessalonians":5,"II_Thessalonians":3,"I_Timothy":6,"II_Timothy":4,"Titus":3,"Philemon":1,"Hebrews":13,"James":5,"I_Peter":5,"II_Peter":3,"I_John":5,"II_John":1,"III_John":1,"Jude":1,"Revelation":22}
def run(c): subprocess.run(c,check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
def source():
 ROOT.parent.mkdir(parents=True,exist_ok=True)
 if not (ROOT/".git").exists(): run(["git","clone","--filter=blob:none","--no-checkout","--sparse",REPO,str(ROOT)])
 run(["git","-C",str(ROOT),"fetch","--depth","1","origin",PIN])
 run(["git","-C",str(ROOT),"sparse-checkout","set","bohairic.nt/bohairic.nt_TEI","meta.json"])
 run(["git","-C",str(ROOT),"checkout","--force",PIN])
def baseline():
 d=collections.defaultdict(set);n=0
 for p in BASE.glob("*.json"):
  if p.name in ("index.json","QA_REPORT.json"):continue
  j=json.loads(p.read_text(encoding="utf-8"));code=j.get("book_code")
  if not code:continue
  for v in j.get("verses",[]):
   if isinstance(v.get("chapter"),int) and isinstance(v.get("verse"),int):
    d[(code,v["chapter"])].add(str(v["verse"]));n+=1
 return d,n
def audit(p):
 raw=p.read_text(encoding="utf-8");recovered=False
 try:root=ET.fromstring(raw)
 except ET.ParseError as e:
  try:root=ET.fromstring(re.sub(r"</?phr\b[^>]*>","",raw));recovered=True
  except ET.ParseError as e2:return {"error":str(e2),"recovery_attempted":True,"rows":[]}
 rows=[]
 for node in root.findall(".//t:body/t:p",NS):
  label=node.get("n");txt=" ".join("".join(node.itertext()).split())
  rows.append({"v":label,"len":len(txt),"coptic":bool(COPTIC.search(txt)),"placeholder":bool(re.fullmatch(r"(?:\[\s*\.\.\.\s*\]|\.\s*(?:\.\s*)+)",txt)),"nfc":txt==unicodedata.normalize("NFC",txt),"sample":txt[:140]})
 meta={}
 for parent,tag,key in [("langUsage","language","language"),("availability","licence","licence")]:
  el=root.find(f".//t:{parent}/t:{tag}",NS)
  if el is not None:meta[key]={"ident":el.get("ident"),"target":el.get("target"),"text":" ".join("".join(el.itertext()).split())}
 return {"rows":rows,"recovered":recovered,"metadata":meta}
def main():
 source();base,base_count=baseline();files=sorted(SRC.glob("*.xml"));per=[];bybook=collections.defaultdict(list);meta=collections.Counter();errors=[]
 corpus_meta=json.loads((ROOT/"meta.json").read_text(encoding="utf-8"));corpus_meta_counts=collections.Counter();metadata_conflicts=collections.Counter()
 for p in files:
  m=re.match(r"\d+_(.+)_(\d+)\.xml$",p.name)
  if not m:continue
  book,ch=m.group(1),int(m.group(2));code=BOOKS.get(book);a=audit(p)
  if a.get("error"):errors.append({"file":p.name,"error":a["error"]});continue
  rows=a["rows"];labels=[x["v"] for x in rows];nums={x for x in labels if x and x.isdigit()};expected=base.get((code,ch),set()) if code else set()
  for k,v in a["metadata"].items():meta[(k,str(v))]+=1
  cm=corpus_meta.get(p.stem,{})
  corpus_meta_counts[(cm.get("corpus"),cm.get("languages"),cm.get("license"),cm.get("version_n"),cm.get("version_date"),cm.get("source"))]+=1
  header_lang=a["metadata"].get("language",{}).get("text")
  header_license=a["metadata"].get("licence",{}).get("text")
  if cm.get("languages") != header_lang: metadata_conflicts["language"]+=1
  if cm.get("license") != header_license: metadata_conflicts["license"]+=1
  rec={"file":p.name,"book":book,"book_code":code,"chapter":ch,"blocks":len(rows),"numeric_labels":len(nums),"non_numeric_labels":[x for x in labels if x and not x.isdigit()],"missing_n":sum(x is None for x in labels),"duplicates":sorted(x for x,n in collections.Counter(labels).items() if n>1),"empty":[x["v"] for x in rows if x["len"]==0],"placeholders":[x["v"] for x in rows if x["placeholder"]],"no_coptic":[x["v"] for x in rows if not x["coptic"] and not x["placeholder"]],"non_nfc":[x["v"] for x in rows if not x["nfc"]],"copcnt_expected":len(expected) if code else None,"missing_from_source":sorted(expected-nums,key=int) if code else None,"extra_in_source":sorted(nums-expected,key=int) if code else None,"labels_match_copcnt":nums==expected if code else None,"samples":[{"verse":x["v"],"text":x["sample"]} for x in rows if x["placeholder"] or not x["coptic"]],"xml_recovered":a["recovered"]}
  per.append(rec);bybook[book].append(rec)
 summaries={}
 for b,arr in sorted(bybook.items()):
  seq=sorted(x["chapter"] for x in arr);summaries[b]={"chapter_files":len(arr),"expected_chapters":CHAPTERS[b],"chapter_sequence_complete":seq==list(range(1,CHAPTERS[b]+1)),"blocks":sum(x["blocks"] for x in arr),"placeholder_count":sum(len(x["placeholders"]) for x in arr),"no_coptic_count":sum(len(x["no_coptic"]) for x in arr),"empty_count":sum(len(x["empty"]) for x in arr),"duplicate_chapters":sum(bool(x["duplicates"]) for x in arr),"copcnt_label_mismatch_chapters":sum(x["labels_match_copcnt"] is False for x in arr),"copcnt_match_chapters":sum(x["labels_match_copcnt"] is True for x in arr)}
 totals={"blocks":sum(x["blocks"] for x in per),"populated_coptic":sum(x["blocks"]-len(x["placeholders"])-len(x["no_coptic"]) for x in per),"placeholders":sum(len(x["placeholders"]) for x in per),"non_placeholder_no_coptic":sum(len(x["no_coptic"]) for x in per),"empty":sum(len(x["empty"]) for x in per),"duplicate_files":sum(bool(x["duplicates"]) for x in per),"xml_errors":len(errors),"recovered_files":sum(x["xml_recovered"] for x in per)}
 result={"audit_date":"2026-12-04","status":"STRUCTURAL_RESEARCH_AUDIT_NOT_TEXTUAL_APPROVAL","source":{"repository":"CopticScriptorium/corpora","repository_snapshot_commit":PIN,"path":"bohairic.nt/bohairic.nt_TEI","corpus_metadata_version_counts":[{"corpus":k[0],"language":k[1],"license":k[2],"version":k[3],"version_date":k[4],"source":k[5],"files":v} for k,v in corpus_meta_counts.items()],"annotation":"Segmentation, tagging and parsing are automatic."},"coverage":{"chapter_files":len(files),"books":len(bybook),"expected_chapter_files":260,"expected_books":27,"complete":len(files)==260 and len(bybook)==27 and all(x["chapter_sequence_complete"] for x in summaries.values())},"totals":totals,"comparison":{"baseline":"COPCNT Deir Anba Bishoi research candidate","reference_rows":base_count,"method":"Compare numeric p/@n labels per book/chapter only; textual readings are not merged."},"metadata_counts":[{"field":k[0],"value":k[1],"files":v} for k,v in meta.items()],"metadata_conflicts_between_root_meta_and_tei_headers":dict(metadata_conflicts),"parse_errors":errors,"books":summaries,"chapters":per,"decision":{"import":False,"reason":"Verse-label structure does not prove textual accuracy, dialect, licensing or diacritic fidelity."}}
 OUT.parent.mkdir(parents=True,exist_ok=True);OUT.write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
 lines=["# تدقيق آيات العهد الجديد القبطي — Coptic SCRIPTORIUM Bohairic NT TEI","",f"التاريخ: {result['audit_date']}",f"Commit: {PIN}","","الحالة: تدقيق بنيوي بحثي فقط، وليس اعتمادًا للنص أو تصريحًا بإعادة نشره.","",f"- ملفات الفصول: {len(files)} من 260.",f"- الأسفار: {len(bybook)} من 27.",f"- كتل الآيات: {totals['blocks']}.",f"- مواضع placeholder: {totals['placeholders']}.",f"- كتل غير فارغة بلا حروف قبطية: {totals['non_placeholder_no_coptic']}.",f"- كتل فارغة: {totals['empty']}.",f"- أخطاء XML: {totals['xml_errors']}.",f"- ملفات احتاجت معالجة وسوم phr: {totals['recovered_files']}.",f"- ملفات بتسميات مكررة: {totals['duplicate_files']}.","","المقارنة مع COPCNT تخص أرقام الآيات فقط؛ اختلاف التسميات لا يعني تلقائيًا فقدًا نصيًا.","","## ملخص الأسفار"]
 for b,s in sorted(summaries.items()):lines.append(f"- {b}: {s['chapter_files']} فصل، {s['blocks']} كتلة، {s['placeholder_count']} placeholder، {s['copcnt_label_mismatch_chapters']} فصل يختلف في labels عن COPCNT.")
 lines += ["","## تعارض بيانات المصدر","- meta.json الجذري يصف المجموعة بأنها Bohairic Coptic، وترخيصها CC-BY-SA، وإصدار بيانات المجموعة 6.0.0 بتاريخ 2024-10-31.","- ترويسات ملفات TEI الـ260 تصف اللغة بأنها Sahidic Coptic والترخيص CC-BY 4.0.","- هذا تعارض في بيانات اللهجة والترخيص داخل المصدر نفسه. لا نعتمد أي وصف وحده لتحديد ترخيص إعادة الاستخدام أو اعتماد اللهجة قبل توضيح الناشر.","","## القرار","لا يستورد النص إلى القارئ قبل مراجعة كل مواضع الاختلاف والفجوات ومقابلة الشواهد والتحقق من حقوق المصدر وعلاماته القبطية.","","التفاصيل على مستوى كل فصل موجودة في ملف JSON المرافق."]
 MD.parent.mkdir(parents=True,exist_ok=True);MD.write_text("\n".join(lines)+"\n",encoding="utf-8")
 print(json.dumps({"coverage":result["coverage"],"totals":totals,"baseline_rows":base_count},ensure_ascii=False,indent=2))
if __name__=="__main__":main()
