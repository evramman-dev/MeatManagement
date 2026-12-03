#!/usr/bin/env python3
"""Verse-level structural audit of pinned Coptic SCRIPTORIUM v6.3.0 chapter XML."""
import json,re,urllib.request
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
PIN="d6332e37c7f92c737f51deb4f6e7ee872bfd603f"
BASE=f"https://raw.githubusercontent.com/CopticScriptorium/corpora/{PIN}/bohairic.ot/bohairic.ot_TEI/"
OUT=ROOT/"data"/"COPTIC_SCRIPTORIUM_V630_VERSE_LEVEL_AUDIT.json"
MD=ROOT/"COPTIC_SCRIPTORIUM_V630_VERSE_LEVEL_AUDIT.md"
files=[
"01_Genesis_01.xml","01_Genesis_09.xml","01_Genesis_22.xml","02_Exodus_05.xml",
"03_Leviticus_27.xml","04_Numeri_01.xml","05_Deuteronomium_13.xml",
"18_Iob_11.xml","19_Psalmi_102.xml","24_Ieremias_24.xml"
]
def fetch(name):
    with urllib.request.urlopen(BASE+name,timeout=30) as r:return r.read().decode("utf-8","replace")
def audit(name):
    raw=fetch(name)
    paras=re.findall(r'<p\b[^>]*\bn="([^"]+)"[^>]*>(.*?)</p>',raw,re.S)
    rows=[]
    for label,body in paras:
        words=re.findall(r"<w\b[^>]*>(.*?)</w>",body,re.S)
        text=" ".join(re.sub(r"<[^>]+>"," ",w) for w in words)
        text=re.sub(r"\s+"," ",text).strip()
        rows.append({"verse":label,"word_count":len(words),"has_coptic":bool(re.search(r"[Ⲁ-⳿]",text)),"text_length":len(text),"text":text})
    labels=[r["verse"] for r in rows]
    numeric=[int(x) for x in re.findall(r"\d+", " ".join(labels))]
    return {"file":name,"verse_blocks":len(rows),"labels":labels,"numeric_labels":numeric,"duplicate_labels":sorted({x for x in labels if labels.count(x)>1}),"has_coptic_blocks":sum(r["has_coptic"] for r in rows),"empty_text_blocks":[r["verse"] for r in rows if not r["text"]],"rows":rows}
def main():
    results=[audit(f) for f in files]
    result={"audit_date":"2026-12-03","source_release":"v6.3.0","source_commit":PIN,"scope":"representative verse-level audit across valid and previously malformed XML files","files":results,"summary":{"files":len(results),"files_with_zero_verse_blocks":sum(not r["verse_blocks"] for r in results),"files_with_duplicate_labels":sum(bool(r["duplicate_labels"]) for r in results),"files_with_empty_text":sum(bool(r["empty_text_blocks"]) for r in results),"verse_blocks":sum(r["verse_blocks"] for r in results),"coptic_blocks":sum(r["has_coptic_blocks"] for r in results)}}
    OUT.write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    lines=["# رِحلة | تدقيق الآيات القبطي على مستوى الفقرات","",f"التاريخ: {result['audit_date']}",f"المصدر: Coptic SCRIPTORIUM {result['source_release']}",f"Commit: {PIN}","","هذا التدقيق يفحص بنية الآيات والنص القبطي المستخرج من عناصر w في ملفات TEI، بما فيها ملفات كانت تحتاج tolerant recovery.","","## النتيجة", "",f"الملفات المفحوصة: {len(results)}",f"كتل الآيات: {result['summary']['verse_blocks']}",f"كتل تحتوي نصًا قبطيًا: {result['summary']['coptic_blocks']}",""]
    for r in results:
        lines.append(f"- {r['file']}: {r['verse_blocks']} آية، {r['has_coptic_blocks']} كتل قبطية، تكرارات labels: {len(r['duplicate_labels'])}، نصوص فارغة: {len(r['empty_text_blocks'])}")
    lines += ["","## القرار","","هذا تدقيق بنيوي ممثل وليس إثباتًا لاكتمال كل آيات الأسفار الـ24. لا يتم استيراد النص بناءً عليه. الخطوة التالية هي توسيع الفحص إلى جميع 637 ملفًا مع حفظ نتائج كل ملف قبل أي استبدال للنص."]
    MD.write_text("\n".join(lines)+"\n",encoding="utf-8")
if __name__=="__main__":main()
