#!/usr/bin/env python3
"""Create a reproducible review of Bohairic SCRIPTORIUM books not yet admitted to the reader."""
from __future__ import annotations
import argparse, collections, gzip, json, pathlib, re

BOOKS = {
    "gen": ("GEN", "التكوين"), "exod": ("EXO", "الخروج"),
    "num": ("NUM", "العدد"), "deut": ("DEU", "التثنية"),
    "job": ("JOB", "أيوب"), "pss": ("PSA", "المزامير"),
    "isa": ("ISA", "إشعياء"), "jer": ("JER", "إرميا"),
    "lam": ("LAM", "مراثي إرميا"), "ezek": ("EZK", "حزقيال"),
    "dan": ("DAN", "دانيال"), "joel": ("JOL", "يوئيل"),
    "nah": ("NAM", "ناحوم"), "hag": ("HAG", "حجي"),
}

def read_jsonl(path):
    return [json.loads(line) for line in path.read_text(encoding="utf-8").splitlines() if line.strip()]

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--input", required=True, type=pathlib.Path)
    p.add_argument("--lxx", required=True, type=pathlib.Path)
    p.add_argument("--output-json", required=True, type=pathlib.Path)
    p.add_argument("--output-md", required=True, type=pathlib.Path)
    args = p.parse_args()
    root = args.input / "coptic_bohairic_ot_scriptorium_research"
    audit = json.loads((args.input / "coptic-ot-research-audit.json").read_text(encoding="utf-8"))
    edition = audit["editions"]["coptic_bohairic_ot_scriptorium_research"]
    docs, verses = read_jsonl(root / "documents.jsonl"), read_jsonl(root / "verses.jsonl")
    lxx = collections.defaultdict(set)
    with gzip.open(args.lxx, "rt", encoding="utf-8") as fh:
        for line in fh:
            x = json.loads(line)
            ch = str(x.get("chapter", ""))
            if ch.isdigit():
                lxx[(str(x.get("book_id")), int(ch))].add(str(x.get("verse", "")))

    books = []
    for source_id, (app_id, name_ar) in BOOKS.items():
        app_key = app_id.lower()
        stat = edition["books"][app_key]
        bd = [d for d in docs if d.get("source_book_id") == source_id]
        br = [r for r in verses if r.get("source_book_id") == source_id]
        source_refs = collections.defaultdict(list)
        for r in br:
            ch = str(r.get("source_chapter_label", ""))
            if ch.isdigit():
                source_refs[int(ch)].append(str(r.get("source_verse_label", "")))
        ref_chapters = sorted(ch for bid, ch in lxx if bid == app_key)
        source_chapters = sorted(source_refs)
        diffs = []
        for ch in sorted(set(source_chapters) | set(ref_chapters)):
            sr, rr = set(source_refs.get(ch, [])), lxx.get((app_key, ch), set())
            if sr != rr:
                diffs.append({
                    "chapter": ch, "source_label_count": len(sr), "reference_label_count": len(rr),
                    "labels_reference_only": sorted(rr - sr), "labels_source_only": sorted(sr - rr)
                })
        recovery = [d for d in bd if int(d.get("xml_recovery_error_count") or 0) > 0]
        labels = [str(r.get("source_verse_label", "")) for r in br]
        record = {
            "source_book_id": source_id, "app_book_id": app_id, "name_ar": name_ar,
            "source_chapter_count": len(source_chapters), "reference_chapter_count": len(ref_chapters),
            "source_verse_records": len(br),
            "reference_verse_records": sum(len(lxx[(app_key, ch)]) for ch in ref_chapters),
            "source_document_count": len(bd),
            "source_urn_examples": sorted({str(d.get("source_document_urn") or "") for d in bd})[:3],
            "licenses": sorted({str(d.get("license") or "غير محدد") for d in bd}),
            "source_names": sorted({str(d.get("source") or "") for d in bd}),
            "annotations": sorted({str(d.get("annotation") or "") for d in bd}),
            "source_versions": sorted({str(d.get("version") or "") for d in bd}),
            "source_version_dates": sorted({str(d.get("version_date") or "") for d in bd}),
            "xml_recovery_document_count": len(recovery),
            "xml_recovery_error_count": sum(int(d.get("xml_recovery_error_count") or 0) for d in bd),
            "missing_internal_chapters": stat["missing_internal_chapter_numbers"],
            "internal_numeric_verse_label_gaps": sum(len(c["numeric_label_gaps_between_observed_endpoints"]) for c in stat["chapter_verse_audit"]),
            "duplicate_reference_groups": sum(len(c["duplicate_source_verse_labels"]) for c in stat["chapter_verse_audit"]),
            "nonnumeric_source_verse_labels": sorted({x for x in labels if not re.fullmatch(r"\d+", x)}),
            "verse_zero_records": sum(x == "0" for x in labels),
            "empty_text_records": sum(not str(r.get("display_candidate_text") or "").strip() for r in br),
            "chapter_mismatch_count": len(diffs), "chapter_mismatches": diffs,
        }
        if len(br) != int(stat["verse_records"]) or not bd or not br:
            raise SystemExit(f"{source_id}: source records do not match the research audit")
        books.append(record)

    assert len(books) == 14
    assert sum(x["source_verse_records"] for x in books) == 13243
    assert all(x["empty_text_records"] == 0 and not x["missing_internal_chapters"] for x in books)
    result = {
        "source_repository": audit["source_repository"], "source_commit": audit["source_commit"],
        "edition": "Coptic SCRIPTORIUM Bohairic OT v6.0.0", "source_version_date": "2024-10-31",
        "status": "research_only_not_admitted_to_reader",
        "source_document_count": sum(x["source_document_count"] for x in books),
        "source_verse_records": sum(x["source_verse_records"] for x in books),
        "xml_recovery_document_count": sum(x["xml_recovery_document_count"] for x in books),
        "xml_recovery_error_count": sum(x["xml_recovery_error_count"] for x in books),
        "books": books,
        "numbering_exceptions": [{"source_book_id": "num", "chapter": 21, "source_record_label": "34", "reference_labels": ["34", "35"], "classification": "merged_coptic_content_across_two_reference_verses", "independent_source_record_for_35": false, "note": "Manually reviewed against pinned SCRIPTORIUM TEI and a parallel Bohairic display; preserve the source record and do not reconstruct text from Brenton."}],
        method_note": "Label comparison only. Brenton is a numbering diagnostic, never a source for reconstructing or correcting Coptic text. Psalm, Daniel and Joel require edition-specific versification review., "Numbers 21:34 is a manually reviewed one-to-two verse-boundary exception."
    }
    args.output_json.parent.mkdir(parents=True, exist_ok=True)
    args.output_md.parent.mkdir(parents=True, exist_ok=True)
    args.output_json.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    lines = [
        "# مراجعة الأسفار البحيرية غير المضافة إلى القارئ", "",
        "المصدر: Coptic SCRIPTORIUM Bohairic OT v6.0.0، commit " + audit["source_commit"] + ".", "",
        "المقارنة مع Brenton 1851 تخص أرقام الإصحاحات والآيات فقط. لا نستخدم نصه لإكمال النص القبطي أو تعديله.", "",
        f"- الأسفار: {len(books)}",
        f"- وثائق الإصحاحات: {result['source_document_count']}",
        f"- سجلات الأعداد: {result['source_verse_records']}",
        f"- وثائق احتاجت XML recovery: {result['xml_recovery_document_count']}",
        f"- ملاحظات parsing: {result['xml_recovery_error_count']}",
        "- السجلات الفارغة: صفر", "- الإصحاحات الداخلية المفقودة: صفر", "",
        "| السفر | الإصحاحات قبطي/Brenton | سجلات الأعداد قبطي/Brenton | إصحاحات تختلف أرقامها | وثائق XML recovery | فجوات داخلية في الأعداد |",
        "|---|---:|---:|---:|---:|---:|"
    ]
    for x in books:
        lines.append(f"| {x['name_ar']} | {x['source_chapter_count']}/{x['reference_chapter_count']} | {x['source_verse_records']}/{x['reference_verse_records']} | {x['chapter_mismatch_count']} | {x['xml_recovery_document_count']}/{x['source_document_count']} | {x['internal_numeric_verse_label_gaps']} |")
    lines += ["", "## نتيجة المراجعة لكل سفر", ""]
    for x in books:
        chapters = ", ".join(str(d["chapter"]) for d in x["chapter_mismatches"]) or "لا يوجد"
        urn = x["source_urn_examples"][0] if x["source_urn_examples"] else "غير متاح"
        lines += [
            "### " + x["name_ar"],
            "- URN نموذجي: " + urn,
            f"- وثائق المصدر: {x['source_document_count']}، سجلات الأعداد: {x['source_verse_records']}",
            "- الإصحاحات ذات اختلاف الأرقام: " + chapters,
            f"- وثائق XML recovery: {x['xml_recovery_document_count']}/{x['source_document_count']}، ملاحظات parsing: {x['xml_recovery_error_count']}",
            f"- أعداد صفرية: {x['verse_zero_records']}، تسميات غير رقمية: {len(x['nonnumeric_source_verse_labels'])}",
            f"- فجوات داخلية: {x['internal_numeric_verse_label_gaps']}، مجموعات مراجع مكررة: {x['duplicate_reference_groups']}", ""
        ]
    lines += [
        "## ملاحظات خاصة", "",
        "- المزامير: يظهر العدد 0 بوصفه عنوانًا/تصديرًا. لا نحوله آليًا إلى الآية 1، ويلزم إعداد خريطة مستقلة لترقيم المزامير والعناوين.",
        "- دانيال: المصدر يحتوي 19 إصحاحًا مقابل 12 في Brenton، وفهرس القانون القبطي في المشروع يذكر 14. يجب فصل الإصحاحات القانونية عن الإضافات قبل العرض.",
        "- يوئيل: المصدر يقسم السفر إلى 3 إصحاحات مقابل 4 في Brenton. يلزم جدول تحويل معتمد.",
        "- الخروج: توجد 7 فجوات داخلية في تسميات الأعداد في الإصحاحين 25 و40.",
        "- العدد: الإصحاح 21 يحتوي 34 سجلًا قبطيًا مقابل 35 في Brenton. فحص TEI يثبت أن سجل 21:34 يضم تتمة المضمون المقابل لـ21:35، رغم غياب سجل مستقل 21:35؛ يصنف ذلك دمجًا لمحتوى عددين واختلاف حدود المحاذاة لا نقصًا مثبتًا للنص.",
        "- مراثي إرميا: يظهر العدد 0 في الإصحاحين 1 و5.",
        "- كل وثائق المجموعة تحمل CC BY-SA 4.0. المصدر المسجل Marcion وHany Takla، والتعليقات Nina Speranskaja وNicholas Wagner وAmir Zeldes. URN يحدد طبعة bohairic_ed، ولا يتضمن بيانات الوثائق المفحوصة رقم حفظ مخطوط أو siglum مستقلًا لكل فصل.", "",
        "## قرار النشر", "",
        "لم يجتز أي من الأسفار الأربعة عشر شرط المطابقة الرقمية المباشرة في جميع الإصحاحات. هذا لا يثبت نقص النص القبطي؛ قد يعكس اختلاف نظام الترقيم أو تقسيم الإصحاح. لذلك تظل المجموعة بحثية ولا تُضاف إلى قارئ الكتاب. تبدأ المراجعة النصية المستقلة بسفر العدد، لأن الاختلاف الرقمي فيه محصور في إصحاح واحد، ثم التكوين والتثنية وإشعياء. لا تستخدم محاذاة Brenton لإصلاح النص القبطي.", ""
    ]
    args.output_md.write_text("\n".join(lines), encoding="utf-8")
    print(f"Reviewed {len(books)} books and {result['source_verse_records']} verse records; none admitted to the reader.")

if __name__ == "__main__":
    main()
