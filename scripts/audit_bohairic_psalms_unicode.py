#!/usr/bin/env python3
import collections,json,re,subprocess,unicodedata,xml.etree.ElementTree as ET
from pathlib import Path
PIN="d6332e37c7f92c737f51deb4f6e7ee872bfd603f"
REPO="https://github.com/CopticScriptorium/corpora.git"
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
def parse(path):
 raw=path.read_text(encoding="utf-8");recovered=False
 try:root=ET.fromstring(raw)
 except ET.ParseError:
  root=ET.fromstring(re.sub(r"</?phr\b[^>]*>","",raw));recovered=True
 rows=[]
 for p in root.findall(".//t:body/t:p",NS):
  label=p.get("n");text="".join(p.itertext());plain=" ".join(text.split())
  rows.append({"label":label,"text":text,"plain":plain})
 return rows,recovered,root
def main():
 source();meta=json.loads((ROOT/"meta.json").read_text(encoding="utf-8"))
 files=sorted(SRC.glob("19_Psalmi_*.xml"));allchars=collections.Counter();markcounts=collections.Counter();rowsout=[];errors=[];overline_contexts=[]
 totals=collections.Counter({"blocks":0,"coptic_blocks":0,"placeholder_blocks":0,"superscriptions":0,"numbered_p_blocks":0,"empty_blocks":0,"non_coptic_nonplaceholder_blocks":0,"non_nfc_blocks":0,"duplicate_labels":0});rootmeta=collections.Counter();headermeta=collections.Counter()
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
   if text!=unicodedata.normalize("NFC",text):non_nfc.append(r["label"]);totals["non_nfc_blocks"]+=1
   for pos,ch in enumerate(text):
    cp=ord(ch)
    allchars[cp]+=1;ps[cp]+=1
    if cp==0x305:overline_contexts.append({"psalm":psalm_no,"verse":r["label"],"context":" ".join(text[max(0,pos-12):min(len(text),pos+13)].split())})
    if unicodedata.category(ch)=="Lu":upper+=1
    elif unicodedata.category(ch)=="Ll":lower+=1
    if unicodedata.category(ch).startswith("M"):markcounts[cp]+=1
  totals["blocks"]+=len(rows);totals["duplicate_labels"]+=len(duplicates)
  rowsout.append({"file":path.name,"psalm":int(path.stem.rsplit("_",1)[1]),"blocks":len(rows),"numbered_p_labels":[x for x in labels if x and x!="0"],"has_superscription":"0" in labels,"superscription_placeholder":any(x["label"]=="0" and x["plain"]=="[...]" for x in rows),"verse_placeholders":[x["label"] for x in rows if x["label"]!="0" and x["plain"]=="[...]"],"empty_labels":[x["label"] for x in rows if not x["text"].strip()],"duplicate_labels":duplicates,"non_nfc_labels":non_nfc,"uppercase_coptic_letters":upper,"lowercase_coptic_letters":lower,"unicode_mark_counts":{"U+0300":ps[0x300],"U+0307":ps[0x307],"U+0304":ps[0x304],"U+0305":ps[0x305],"U+FE24":ps[0xFE24],"U+FE25":ps[0xFE25],"U+FE26":ps[0xFE26],"U+2CF0":ps[0x2CF0],"U+2CF1":ps[0x2CF1]},"phrase_boundary_recovery":recovered})
 expected=list(range(1,152));seen=sorted(x["psalm"] for x in rowsout)
 mark_report=[{"codepoint":"U+"+format(cp,"04X"),"name":unicodedata.name(chr(cp),"UNKNOWN"),"description":MARKS.get("U+"+format(cp,"04X"),""),"count":count} for cp,count in sorted(allchars.items()) if cp in [int(x[2:],16) for x in MARKS]]
 allmarks=[{"codepoint":"U+"+format(cp,"04X"),"name":unicodedata.name(chr(cp),"UNKNOWN"),"count":count} for cp,count in sorted(markcounts.items())]
 rm=[{"language":k[0],"license":k[1],"version":k[2],"version_date":k[3],"files":v} for k,v in rootmeta.items()]
 hm=[{"language":k[0],"license":k[1],"files":v} for k,v in headermeta.items()]
 result={"audit_date":"2026-12-04","status":"RESEARCH_AUDIT_NOT_TEXTUAL_OR_LICENSING_APPROVAL","source":{"repository":"CopticScriptorium/corpora","commit":PIN,"path":"bohairic.ot/bohairic.ot_TEI","root_meta":rm,"tei_header_metadata":hm,"metadata_conflicts":{"language_files":sum(v for k,v in rootmeta.items() if k[0] not in {h[0] for h in headermeta}),"root_vs_tei_license_mismatch_files":sum(rootmeta.values()) if any(k[1] not in {h[1] for h in headermeta} for k in rootmeta) else 0},"note":"Root metadata identifies Bohairic Coptic and CC-BY-SA, while individual TEI headers identify Sahidic Coptic and CC-BY 4.0."},"coverage":{"files":len(files),"psalms":len(rowsout),"expected_psalms":151,"complete":seen==expected},"totals":dict(totals),"reference_witness_comparison":[{"psalm":1,"witness":"St George\u0027s Aman","witness_verse_count":6,"tei_numbered_p_blocks":7,"finding":"The TEI p blocks are not a one-to-one canonical verse sequence; p2 continues the opening verse and includes following-verse material."},{"psalm":151,"witness":"St George\u0027s Aman","witness_verse_count":7,"tei_numbered_p_blocks":8,"finding":"TEI p7 and p8 together correspond to witness verse 7."}],"unicode":{"specific_marks":mark_report,"all_combining_marks":allmarks,"coptic_uppercase_letters":sum(x["uppercase_coptic_letters"] for x in rowsout),"coptic_lowercase_letters":sum(x["lowercase_coptic_letters"] for x in rowsout),"codepoint_counts":{"U+0300":allchars[0x300],"U+0307":allchars[0x307],"U+0304":allchars[0x304],"U+0305":allchars[0x305],"U+FE24":allchars[0xFE24],"U+FE25":allchars[0xFE25],"U+FE26":allchars[0xFE26],"U+2CF0":allchars[0x2CF0],"U+2CF1":allchars[0x2CF1],"U+0308":allchars[0x308],"U+2CEA":allchars[0x2CEA]}},"xml_errors":errors,"overline_contexts":overline_contexts,"psalms":rowsout,"decision":{"import":False,"reason":"The source is useful for a complete Bohairic Psalter witness, but Unicode marks, abbreviation practice, edition identity and conflicting metadata must be reviewed before it can meet the requested liturgical orthography."}}
 OUT.parent.mkdir(parents=True,exist_ok=True);OUT.write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
 lines=["# تدقيق المزامير القبطية البحيرية — Unicode audit","",f"التاريخ: {result['audit_date']}",f"Commit: {PIN}","","الحالة: فحص شاهد بحثي، وليس اعتمادًا للنص أو الترخيص.","",f"- ملفات المزامير: {len(files)} من 151.",f"- المقاطع: {totals['blocks']}.",f"- المقاطع ذات النص القبطي: {totals['coptic_blocks']}.",f"- مقاطع p المرقمة (ليست عدًّا معتمدًا للآيات): {totals['numbered_p_blocks']}.",f"- العناوين: {totals['superscriptions']}.",f"- مواضع placeholder: {totals['placeholder_blocks']}.",f"- المقاطع الفارغة: {totals['empty_blocks']}.",f"- أخطاء XML: {len(errors)}.","","## ترقيم المقاطع","تسميات p/@n ليست مرجعًا موحدًا لحدود الآيات. في شاهد St George’s يظهر المزمور الأول في 6 آيات مقابل 7 مقاطع p مرقمة في TEI، والمزمور 151 في 7 آيات مقابل 8 مقاطع p؛ في المزمور 151 يقابل المقطعان 7 و8 الآية السابعة في الشاهد الموازي.","","## العلامات والحروف",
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
"## تعارض بيانات المصدر","meta.json الجذري يصف المجموعة بأنها Bohairic Coptic وترخيص CC-BY-SA وإصدار 6.0.0 بتاريخ 2024-10-31. ترويسات TEI تصف اللغة بأنها Sahidic Coptic والترخيص CC-BY 4.0. لا يعتمد الترخيص أو اللهجة قبل توضيح الناشر.","","## القرار","لا يستورد النص إلى القارئ قبل مقابلة الشواهد والتحقق من العلامات المطلوبة والاختصارات وحقوق المصدر."]
 MD.parent.mkdir(parents=True,exist_ok=True);MD.write_text("\n".join(lines)+"\n",encoding="utf-8")
 print(json.dumps({"coverage":result["coverage"],"totals":totals,"unicode":result["unicode"]["codepoint_counts"],"metadata":result["source"]},ensure_ascii=False,indent=2))
if __name__=="__main__":main()
