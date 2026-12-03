#!/usr/bin/env python3
"""Reproducible full verse-level structural audit of all pinned Coptic SCRIPTORIUM v6.3.0 Bohairic OT XML files."""
from __future__ import annotations
import json,re,urllib.request,xml.etree.ElementTree as ET
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
PIN="d6332e37c7f92c737f51deb4f6e7ee872bfd603f"
API=f"https://api.github.com/repos/CopticScriptorium/corpora/contents/bohairic.ot/bohairic.ot_TEI?ref={PIN}"
SRC=Path("build/coptic-scriptorium-v630/bohairic.ot/bohairic.ot_TEI")
OUT=ROOT/"data"/"COPTIC_SCRIPTORIUM_V630_FULL_VERSE_AUDIT.json"
MD=ROOT/"COPTIC_SCRIPTORIUM_V630_FULL_VERSE_AUDIT.md"

def get(url):
    req=urllib.request.Request(url,headers={"User-Agent":"Rehla-Coptic-Audit/1.0"})
    with urllib.request.urlopen(req,timeout=60) as r:return r.read()

def parse_words(body):
    words=re.findall(r"<w\b[^>]*>(.*?)</w>",body,re.S)
    if words:
        text=" ".join(re.sub(r"<[^>]+>"," ",w) for w in words)
    else:
        text=re.sub(r"<[^>]+>"," ",body)
    return re.sub(r"\s+"," ",text).strip()

def audit_file(name):
    raw=(SRC/name).read_text(encoding="utf-8")
    parse_error=None
    xml_recovery=None
    try:
        ET.fromstring(raw)
    except ET.ParseError as e:
        phrase_boundary=bool(re.search(r"</s>\s*</p>\s*<p\b[^>]*>\s*<s\b[^>]*>[\s\S]*?</w>\s*</phr>",raw))
        if phrase_boundary:
            try:
                ET.fromstring(re.sub(r"</?phr\b[^>]*>", "", raw))
                xml_recovery={"method":"remove_cross_verse_phr_wrappers","original_error":str(e)}
            except ET.ParseError:
                parse_error=str(e)
        else:
            parse_error=str(e)
    paragraphs=re.findall(r'<p\b[^>]*\bn="([^"]+)"[^>]*>(.*?)</p>',raw,re.S)
    rows=[]
    for label,body in paragraphs:
        text=parse_words(body)
        is_lacuna = text == "[...]" or text == "..." or bool(re.fullmatch(r"[.\s]+", text))
        is_superscription_placeholder = name.startswith("19_Psalmi_") and label == "0" and is_lacuna
        rows.append({"verse":label,"has_coptic":bool(re.search(r"[Ⲁ-⳿]",text)),"is_lacuna_placeholder":is_lacuna,"is_superscription_placeholder":is_superscription_placeholder,"text_length":len(text),"word_count":len(re.findall(r"<w\b",body)),"text_sample":text[:240]})
    labels=[r["verse"] for r in rows]
    duplicates=sorted({x for x in labels if labels.count(x)>1})
    numeric=[]
    for x in labels:
        m=re.search(r"(\d+)(?::(\d+))?",x)
        if m:numeric.append(tuple(int(v) for v in m.groups() if v is not None))
    return {"file":name,"xml_parse_error":parse_error,"xml_recovery":xml_recovery,"verse_blocks":len(rows),"duplicate_labels":duplicates,"empty_text_blocks":[r["verse"] for r in rows if r["text_length"]==0],"no_coptic_blocks":[{"verse":r["verse"],"text_sample":r["text_sample"],"is_lacuna_placeholder":r["is_lacuna_placeholder"]} for r in rows if not r["has_coptic"] and not r["is_superscription_placeholder"]],"lacuna_placeholder_blocks":[r["verse"] for r in rows if r["is_lacuna_placeholder"] and not r["is_superscription_placeholder"]],"superscription_placeholder_blocks":[r["verse"] for r in rows if r["is_superscription_placeholder"]],"coptic_blocks":sum(r["has_coptic"] for r in rows),"labels":labels}

def main():
    items=json.loads(get(API).decode())
    files=sorted(x["name"] for x in items if x["name"].endswith(".xml"))
    if not SRC.exists():
        raise SystemExit("Pinned Coptic SCRIPTORIUM source is missing. Run the pinned source audit first.")
    results=[audit_file(name) for name in files]
    malformed=[r for r in results if r["xml_parse_error"]]
    phrase_recovered=[r for r in results if r["xml_recovery"]]
    duplicates=[r for r in results if r["duplicate_labels"]]
    empty=[r for r in results if r["empty_text_blocks"]]
    no_coptic=[r for r in results if r["no_coptic_blocks"]]
    total=sum(r["verse_blocks"] for r in results)
    result={"audit_date":"2026-12-03","source_release":"v6.3.0","source_commit":PIN,"source_path":"bohairic.ot/bohairic.ot_TEI","chapter_file_count":len(files),"verse_block_count":total,"files_with_xml_parse_errors":len(malformed),"files_with_phrase_boundary_recovery":len(phrase_recovered),"phrase_boundary_recovery_files":[r["file"] for r in phrase_recovered],"files_with_duplicate_verse_labels":len(duplicates),"files_with_empty_text":len(empty),"files_with_no_coptic_verse_blocks":len(no_coptic),"lacuna_placeholder_verse_blocks":sum(len(r["lacuna_placeholder_blocks"]) for r in results),"superscription_placeholder_blocks":sum(len(r["superscription_placeholder_blocks"]) for r in results),"superscription_placeholder_samples":[{"file":r["file"],"verses":r["superscription_placeholder_blocks"]} for r in results if r["superscription_placeholder_blocks"]],"no_coptic_verse_samples":[{"file":r["file"],"verses":r["no_coptic_blocks"]} for r in no_coptic],"tolerant_recovery_files":[r["file"] for r in malformed],"per_file":results,"decision":{"import_source_text_now":False,"reason":"This is a structural verse-level audit. Parse recovery does not prove semantic completeness or canonical alignment.","next_step":"Review residual XML parse errors, recorded phrase-boundary recoveries, empty/no-Coptic blocks, and book/chapter/verse mapping before any source import."}}
    OUT.write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    lines=["# رِحلة | التدقيق الكامل لآيات Coptic SCRIPTORIUM v6.3.0","","التاريخ: 2026-12-03",f"Commit: {PIN}","",f"ملفات الفصول المفحوصة: {len(files)}",f"كتل الآيات: {total}",f"ملفات بها أخطاء XML غير قابلة للاستعادة: {len(malformed)}",f"ملفات عولجت فيها وسوم phr العابرة للآيات: {len(phrase_recovered)}",f"ملفات بها تكرار labels: {len(duplicates)}",f"ملفات بها نصوص فارغة: {len(empty)}",f"ملفات بها كتل آيات بلا Unicode قبطي: {len(no_coptic)}",f"مواضع عناوين مزامير غير نصية: {result['superscription_placeholder_blocks']}",""]
    lines += ["## ملفات تم تحليلها بعد استعادة وسوم phr",""] + [f"- {r['file']} — {r['xml_recovery']['original_error']}" for r in phrase_recovered]
    lines += ["","## الملفات التي ما زالت تحتاج مراجعة XML",""] + [f"- {r['file']} — {r['xml_parse_error']}" for r in malformed]
    lines += ["","## مواضع عنوان المزمور (ليست آيات)",""] + [f"- {r['file']} — "+", ".join(r["superscription_placeholder_blocks"]) for r in results if r["superscription_placeholder_blocks"]]
    lines += ["","## ملفات بها كتل آيات بلا نص قبطي",""] + [f"- {r['file']} — " + "؛ ".join(f"{b['verse']}: {b['text_sample']}" for b in r['no_coptic_blocks']) for r in no_coptic]
    lines += ["","## القرار","","تم فحص جميع ملفات الفصول المتاحة في النسخة المثبتة. هذا لا يثبت اكتمال النص على مستوى الآيات ولا يبرر استبدال النص الحالي. يجب مراجعة المشكلات المسجلة وربط المصدر بكتالوج رِحلة قبل الاستيراد."]
    MD.write_text("\n".join(lines)+"\n",encoding="utf-8")
    print(json.dumps({k:result[k] for k in ["chapter_file_count","verse_block_count","files_with_xml_parse_errors","files_with_phrase_boundary_recovery","files_with_duplicate_verse_labels","files_with_empty_text","files_with_no_coptic_verse_blocks","superscription_placeholder_blocks"]},ensure_ascii=False))

if __name__=="__main__":main()
