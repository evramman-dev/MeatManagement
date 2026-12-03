#!/usr/bin/env python3
"""Compare the pinned Coptic SCRIPTORIUM Bohairic OT coverage with the Rehla 73-book catalog."""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "data" / "coptic-canon-catalog.draft.json"
AUDIT = ROOT / "data" / "COPTIC_SCRIPTORIUM_V630_VERSE_AUDIT.json"
OUT = ROOT / "data" / "COPTIC_SOURCE_CANON_COMPARISON.json"
MD = ROOT / "COPTIC_SOURCE_CANON_COMPARISON.md"

SOURCE_TO_CATALOG = {
    "Genesis": "gen",
    "Exodus": "exo",
    "Leviticus": "lev",
    "Numeri": "num",
    "Deuteronomium": "deu",
    "Iob": "job",
    "Psalmi": "psa",
    "Isaias": "isa",
    "Ieremias": "jer",
    "Lamentationes": "lam",
    "Ezechiel": "ezk",
    "Daniel": "dan",
    "Osee": "hos",
    "Ioel": "jol",
    "Amos": "amo",
    "Abdias": "oba",
    "Ionas": "jon",
    "Michaeas": "mic",
    "Nahum": "nam",
    "Habacuc": "hab",
    "Sophonias": "zep",
    "Aggaeus": "hag",
    "Zacharias": "zec",
    "Malachias": "mal",
}

EMBEDDED_OR_ADDITIONAL = {
    "Psalmi": "Psalm 151 is embedded as a source chapter and must remain edition-specific.",
    "Daniel": "The source has 19 chapter documents while the 73-book navigation catalog uses Daniel as one book with 14 canonical chapters. The extra source documents require addition-aware verse mapping.",
}

def main() -> None:
    catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
    audit = json.loads(AUDIT.read_text(encoding="utf-8"))
    books = {book["book_id"]: book for book in catalog["books"] if book["testament"] == "OT"}
    source_books = audit["books"]

    source_rows = []
    for source_name, book_id in SOURCE_TO_CATALOG.items():
        src = source_books.get(source_name)
        cat = books.get(book_id)
        if src is None or cat is None:
            raise AssertionError(f"mapping missing: {source_name} -> {book_id}")
        source_rows.append({
            "source_name": source_name,
            "book_id": book_id,
            "arabic_name": cat["name_ar"],
            "source_chapter_files": src["chapter_files"],
            "catalog_chapter_count": cat["chapter_count"],
            "chapter_count_delta": src["chapter_files"] - cat["chapter_count"],
            "source_chapter_sequence_complete": src["chapter_sequence_complete"],
            "source_files_with_issues": src["files_with_issues"],
            "source_lacuna_files": src["lacuna_files"],
            "source_lacuna_verse_count": src["lacuna_verse_count"],
            "source_no_coptic_files": src["no_coptic_files"],
            "source_tolerant_recovery_files": src["tolerant_recovery_files"],
            "local_corpus_verse_rows": audit.get("local_corpus_overlap_counts", {}).get(book_id.upper(), 0),
            "additional_mapping_review": EMBEDDED_OR_ADDITIONAL.get(source_name),
        })

    covered_ids = {row["book_id"] for row in source_rows}
    catalog_missing = [
        {
            "book_id": book["book_id"],
            "name_ar": book["name_ar"],
            "chapter_count": book["chapter_count"],
        }
        for book in catalog["books"]
        if book["testament"] == "OT" and book["book_id"] not in covered_ids
    ]

    result = {
        "audit_date": "2026-12-03",
        "edition_id": "COP-BOHAIRIC-UNIFIED",
        "source_release": audit["release"],
        "source_commit": audit["pinned_commit"],
        "source_path": audit["source_path"],
        "catalog_profile": catalog["canon_profile"],
        "catalog_ot_books": len(books),
        "source_books_mapped_to_catalog": len(source_rows),
        "canonical_ot_books_without_scriptorium_chapter_files": catalog_missing,
        "source_to_catalog": source_rows,
        "source_coverage_summary": {
            "chapter_files": audit["chapter_file_count"],
            "source_books": audit["book_count"],
            "mapped_catalog_books": len(source_rows),
            "catalog_books_not_in_source": len(catalog_missing),
            "source_book_chapter_count_differences": [
                {
                    "book_id": row["book_id"],
                    "source_chapter_files": row["source_chapter_files"],
                    "catalog_chapter_count": row["catalog_chapter_count"],
                    "delta": row["chapter_count_delta"],
                }
                for row in source_rows
                if row["chapter_count_delta"] != 0
            ],
        },
        "decision": {
            "import_source_text_now": False,
            "reason": "The pinned corpus covers only 24 of the 46 OT navigation books. Chapter-level coverage is not equivalent to canonical verse-level completeness, and Daniel/Psalm source numbering needs addition-aware mapping.",
            "next_step": "Review the 24 mapped books at verse level, resolve Daniel and Psalm addition mapping, and select approved redistributable sources for the remaining canonical books without synthetic fill.",
        },
    }

    OUT.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    lines = [
        "# رِحلة | مقارنة مصدر Coptic SCRIPTORIUM مع كتالوج الأسفار",
        "",
        f"التاريخ: {result['audit_date']}",
        f"الإصدار: {result['source_release']}",
        f"Commit: {result['source_commit']}",
        "",
        "## النتيجة",
        "",
        f"كتالوج العهد القديم: {len(books)} سفرًا.",
        f"أسفار Coptic SCRIPTORIUM المطابقة للكتالوج: {len(source_rows)} سفرًا.",
        f"أسفار الكتالوج التي لا تحتوي على ملفات فصول في هذا المصدر: {len(catalog_missing)}.",
        "",
        "| السفر | ملفات الفصول | فصول الكتالوج | الفرق | ملفات بها مشاكل | فجوات/لاكونات |",
        "|---|---:|---:|---:|---:|---:|",
    ]
    for row in source_rows:
        lines.append(
            f"| {row['arabic_name']} ({row['book_id']}) | {row['source_chapter_files']} | "
            f"{row['catalog_chapter_count']} | {row['chapter_count_delta']} | "
            f"{row['source_files_with_issues']} | {row['source_lacuna_files']} |"
        )

    lines += [
        "",
        "## الأسفار غير الموجودة في هذا المصدر",
        "",
    ]
    for row in catalog_missing:
        lines.append(f"- {row['name_ar']} ({row['book_id']}) — {row['chapter_count']} فصلًا في الكتالوج.")

    lines += [
        "",
        "## فروق تحتاج مراجعة قبل الاستيراد",
        "",
        "- دانيال: المصدر يحتوي 19 ملف فصل بينما كتالوج القارئ يسجل 14 فصلًا. لا يجوز إسقاط الفرق أو إعادة ترقيمه آليًا. يجب ربط الإضافات بالنص المقصود.",
        "- المزامير: المصدر يحتوي 151 ملف فصل، وهو متوافق عدديًا مع الكتالوج، لكن مزمور 151 يظل وحدة نصية تحتاج الحفاظ على هويتها.",
        "- وجود ملف فصل لا يعني أن كل آياته قابلة للنشر. تقرير سلامة المصدر يسجل مواضع lacuna ومشاكل النص.",
        "",
        "## قرار التنفيذ",
        "",
        "لن يتم استبدال النص القبطي الحالي أو إعلان النسخة الموحدة مكتملة من هذه المقارنة.",
        "",
        "الخطوة التالية هي مراجعة الأسفار الـ24 المطابقة على مستوى الآيات، ثم تحديد مصدر معتمد لكل سفر غير موجود، مع حفظ بيانات المصدر والترخيص لكل نص.",
    ]
    MD.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(json.dumps(result, ensure_ascii=False, indent=2))

if __name__ == "__main__":
    main()
