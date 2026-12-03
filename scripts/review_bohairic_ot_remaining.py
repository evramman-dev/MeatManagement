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
            "alignment_review_records": [
                {
                    "chapter": int(r["source_chapter_label"]),
                    "source_verse_label": str(r.get("source_verse_label", "")),
                    "english_alignment_candidate": str(r.get("english_alignment_candidate") or ""),
                    "coptic_text": str(r.get("display_candidate_text") or ""),
                    "source_file": str(r.get("source_file") or ""),
                    "source_document_urn": str(r.get("source_document_urn") or ""),
                }
                for r in br
                if str(r.get("source_chapter_label", "")).isdigit()
                and int(r["source_chapter_label"]) in {d["chapter"] for d in diffs}
            ],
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
        "reference_edition": "GRC-LXX-BRENTON-1851",
        "reference_label_system": "Greek LXX source verse labels (eBible GRCBRE), not the English Brenton alignment numbering.",
        "alignment_note": "The SCRIPTORIUM TEI records also carry english_alignment_candidate from Brenton 1851. These English candidates can have different numbering from the Greek LXX corpus and are not guaranteed to align one-to-one with the Coptic text in the same source record. Numeric differences are screening signals only.",
        "numbering_exceptions": [{"source_book_id": "num", "chapter": 21, "source_record_label": "34", "reference_labels": ["34", "35"], "classification": "merged_coptic_content_across_two_reference_verses", "independent_source_record_for_35": False, "note": "Manually reviewed against pinned SCRIPTORIUM TEI and a parallel Bohairic display; preserve the source record and do not reconstruct text from Brenton."}],
        "method_note": "This report compares Coptic SCRIPTORIUM source labels with the Greek LXX corpus labels (GRC-LXX-BRENTON-1851). The English Brenton alignment candidate embedded in SCRIPTORIUM TEI can use different verse numbering and can be misaligned with the Coptic text within a record. Numeric differences do not prove missing Coptic text. Psalm, Daniel and Joel require edition-specific versification review. Numbers 21:34 is a manually reviewed one-to-two verse-boundary exception."
    }
    args.output_json.parent.mkdir(parents=True, exist_ok=True)
    args.output_md.parent.mkdir(parents=True, exist_ok=True)
    args.output_json.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    lines = [
        "# مراجعة الأسفار البحيرية غير المضافة إلى القارئ", "",
        "المصدر: Coptic SCRIPTORIUM Bohairic OT v6.0.0، commit " + audit["source_commit"] + ".", "",
        "المقارنة الرقمية هنا بين تسميات مصدر SCRIPTORIUM وتسميات النص اليوناني GRC-LXX-BRENTON-1851، وليست مقارنة مباشرة مع ترقيم الترجمة الإنجليزية Brenton. يحتوي TEI أيضًا على english_alignment_candidate من Brenton 1851؛ وقد يختلف ترقيمه عن النص اليوناني، وقد لا يتطابق مع النص القبطي في السجل نفسه. لذلك اختلاف الأرقام إشارة للفحص وليس دليلًا على فقدان النص.", "",
        f"- الأسفار: {len(books)}",
        f"- وثائق الإصحاحات: {result['source_document_count']}",
        f"- سجلات الأعداد: {result['source_verse_records']}",
        f"- وثائق احتاجت XML recovery: {result['xml_recovery_document_count']}",
        f"- ملاحظات parsing: {result['xml_recovery_error_count']}",
        "- السجلات الفارغة: صفر", "- الإصحاحات الداخلية المفقودة: صفر", "",
        "| السفر | الإصحاحات قبطي/يوناني | سجلات الأعداد قبطي/يوناني | إصحاحات تختلف أرقامها | وثائق XML recovery | فجوات داخلية في الأعداد |",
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
        "- دانيال: المصدر يحتوي 19 إصحاحًا مقابل 12 في النص اليوناني المرجعي، وفهرس القانون القبطي في المشروع يذكر 14. يجب فصل الإصحاحات القانونية عن الإضافات قبل العرض.",
        "- يوئيل: المصدر يقسم السفر إلى 3 إصحاحات مقابل 4 في النص اليوناني المرجعي. يلزم جدول تحويل معتمد.",
        "- الخروج: توجد 7 فجوات داخلية في تسميات الأعداد في الإصحاحين 25 و40.",
        "- العدد: الإصحاح 21 يحتوي 34 سجلًا قبطيًا مقابل 35 في الترقيم الإنجليزي Brenton. فحص TEI يثبت أن سجل 21:34 يضم تتمة المضمون المقابل لـ21:35، رغم غياب سجل مستقل 21:35؛ يصنف ذلك دمجًا لمحتوى عددين واختلاف حدود المحاذاة لا نقصًا مثبتًا للنص.",
        "- التكوين: سجلات المحاذاة الإنجليزية والنص القبطي لا تتطابق دائمًا سجلًا بسجل. في 5:31 تظهر تتمة مضمون Brenton 5:32 داخل النص القبطي؛ وفي 17:25–26 تظهر إزاحة بين النص القبطي وحقل المحاذاة. تُحفظ النصوص كما وردت وتُراجع من alignment_review_records.",
        "- التثنية: الترقيم اليوناني لا يطابق دائمًا الترقيم الإنجليزي Brenton؛ مثل 12:32 و13:19. في 14:14 يوجد سجل قبطي دون محاذاة إنجليزية، ويحتاج إلى مراجعة مصدرية مستقلة.",
        "- إشعياء: سجل 9:1 يحمل محاذاة Brenton لإشعياء 8:23، وهو اختلاف حدود إصحاح. كما أن 64:12 موجود في المحاذاة الإنجليزية Brenton رغم أن النص اليوناني المرجعي يعرض 11 تسمية فقط.",
        "- مراثي إرميا: يظهر العدد 0 في الإصحاحين 1 و5.",
        "- كل وثائق المجموعة تحمل CC BY-SA 4.0. المصدر المسجل Marcion وHany Takla، والتعليقات Nina Speranskaja وNicholas Wagner وAmir Zeldes. URN يحدد طبعة bohairic_ed، ولا يتضمن بيانات الوثائق المفحوصة رقم حفظ مخطوط أو siglum مستقلًا لكل فصل.", "",
        "## قرار النشر", "",
        "لم تجتز الأسفار الأربعة عشر شرط تطابق التسميات الرقمية بين المصدر القبطي والنص اليوناني المرجعي في جميع الإصحاحات. هذا اختبار فرز أولي فقط؛ لا يثبت نقص النص القبطي ولا يثبت تطابق حقل المحاذاة الإنجليزية معه. تظل المجموعة بحثية ولا تُضاف إلى قارئ الكتاب. كل اختلاف يحتاج مراجعة نصية مستقلة باستخدام النص القبطي وحقل المحاذاة الإنجليزية ومصدر الترقيم المناسب، دون إعادة بناء النص القبطي من ترجمة أخرى.", ""
    ]
    args.output_md.write_text("\n".join(lines), encoding="utf-8")
    print(f"Reviewed {len(books)} books and {result['source_verse_records']} verse records; none admitted to the reader.")

if __name__ == "__main__":
    main()
