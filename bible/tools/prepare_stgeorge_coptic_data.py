#!/usr/bin/env python3
"""Split a reviewed St George extraction into the reader's per-book JSON schema."""
from __future__ import annotations
import argparse
import json
from pathlib import Path

BOOK_CODES = {
    "matthew":"MAT","mark":"MRK","luke":"LUK","john":"JHN","acts":"ACT",
    "romans":"ROM","1_corinthians":"1CO","2_corinthians":"2CO","galatians":"GAL",
    "ephesians":"EPH","philippians":"PHP","colossians":"COL",
    "1_thessalonians":"1TH","2_thessalonians":"2TH","1_timothy":"1TI",
    "2_timothy":"2TI","titus":"TIT","philemon":"PHM","hebrews":"HEB",
    "james":"JAS","1_peter":"1PE","2_peter":"2PE","1_john":"1JN",
    "2_john":"2JN","3_john":"3JN","jude":"JUD","revelation":"REV","psalms":"PSA",
}

def prepare(corpus: dict, output_dir: str | Path, allow_partial: bool = False) -> dict:
    output_dir = Path(output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)
    grouped = {slug: [] for slug in BOOK_CODES}
    missing_by_book = {slug: [] for slug in BOOK_CODES}
    headings_by_book = {slug: [] for slug in BOOK_CODES}
    chapter_counts = {slug: 0 for slug in BOOK_CODES}
    for chapter in corpus["chapters"]:
        slug = chapter["book_slug"]
        if slug not in grouped:
            raise ValueError(f"Unexpected book slug in target corpus: {slug}")
        chapter_counts[slug] += 1
        book_name = chapter.get("book_name_ar") or slug
        chapter_no = int(chapter["chapter"])
        for verse in chapter["verses"]:
            grouped[slug].append({
                "status": "present",
                "chapter": chapter_no,
                "verse": str(verse["verse"]),
                "text": verse["text"],
                "reference": f"{book_name} {chapter_no}:{verse['verse']}",
                "source_url": chapter["source_url"],
            })
        placeholder_numbers = set()
        for row in chapter.get("source_placeholder_rows", []):
            n = int(row["verse"])
            placeholder_numbers.add(n)
            missing_by_book[slug].append({
                "chapter": chapter_no, "verse": str(n),
                "status": "source_placeholder", "source_text": row["text"],
                "source_url": chapter["source_url"],
            })
        for n in chapter.get("missing_verses_between_observed", []):
            if n not in placeholder_numbers:
                missing_by_book[slug].append({
                    "chapter": chapter_no, "verse": str(n),
                    "status": "missing_in_source", "source_text": None,
                    "source_url": chapter["source_url"],
                })
        for row in chapter.get("source_heading_rows", []):
            headings_by_book[slug].append({
                "chapter": chapter_no, "text": row["text"],
                "source_url": chapter["source_url"],
            })

    files = []
    for slug, code in BOOK_CODES.items():
        if chapter_counts[slug] == 0:
            if allow_partial:
                continue
            raise ValueError(f"Target book has no chapters: {slug}")
        verses = sorted(grouped[slug], key=lambda row: (row["chapter"], int(row["verse"])))
        data = {
            "schema_version": "1.0.0",
            "edition_id": "COP-BOHAIRIC-UNIFIED",
            "book_id": code,
            "book_slug": slug,
            "source": "St George Church, Nazlet El-Saman — Coptic Bible",
            "source_index_url": corpus["source_index_url"],
            "chapter_count": chapter_counts[slug],
            "verse_count": len(verses),
            "verses": verses,
            "missing_verses": sorted(missing_by_book[slug], key=lambda row: (row["chapter"], int(row["verse"]))),
            "heading_rows": headings_by_book[slug],
            "unicode_policy": corpus["text_policy"],
        }
        path = output_dir / f"{code}.json"
        path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        files.append({"path": str(path), "book_id": code, "chapters": chapter_counts[slug],
                      "verses": len(verses), "missing": len(data["missing_verses"])})

    audit = dict(corpus["audit"])
    unicode_audit = dict(audit.get("unicode", {}))
    combining = dict(unicode_audit.get("combining_mark_counts", {}))
    unicode_audit["U+0300_jinkim_count"] = combining.get("U+0300", 0)
    unicode_audit["U+0307_dot_above_count"] = combining.get("U+0307", 0)
    unicode_audit.pop("U+0307_jinkim_count", None)
    audit["unicode"] = unicode_audit
    manifest = {
        "schema_version": "1.0.0",
        "edition_id": "COP-BOHAIRIC-UNIFIED",
        "source": corpus["source"],
        "source_index_url": corpus["source_index_url"],
        "scope": corpus["scope"],
        "audit": audit,
        "book_files": files,
        "text_policy": corpus["text_policy"],
        "note": "Only source-present verses are in verses[]. Source placeholders and missing numbers remain in missing_verses[]; no text is invented or borrowed from another edition.",
    }
    (output_dir / "MANIFEST.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    return manifest

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True)
    parser.add_argument("--output-dir", required=True)
    args = parser.parse_args()
    corpus = json.loads(Path(args.input).read_text(encoding="utf-8"))
    manifest = prepare(corpus, args.output_dir)
    print(json.dumps({
        "output_dir": args.output_dir,
        "files": len(manifest["book_files"]),
        "verses": sum(row["verses"] for row in manifest["book_files"]),
        "missing": sum(row["missing"] for row in manifest["book_files"]),
    }, ensure_ascii=False))

if __name__ == "__main__":
    main()
