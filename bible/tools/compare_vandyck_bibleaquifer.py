#!/usr/bin/env python3
"""Compare the committed Van Dyck verse corpus with BibleAquifer USX.

The comparison is read-only: it never rewrites the approved local corpus.
"""
from __future__ import annotations

import argparse
import gzip
import hashlib
import json
import re
import unicodedata
import urllib.request
import zipfile
from collections import Counter
from pathlib import Path
from xml.etree import ElementTree as ET

SOURCE_REPOSITORY = "https://github.com/BibleAquifer/ArabicVanDyckBible"
SOURCE_COMMIT = "a78f02395753d3baa64dab21fd08e254aafe8b00"
SOURCE_ARCHIVE = f"https://github.com/BibleAquifer/ArabicVanDyckBible/archive/{SOURCE_COMMIT}.zip"
WHITESPACE = re.compile(r"\s+")


def normalize(value: str) -> str:
    value = unicodedata.normalize("NFC", value).replace("\u00a0", " ")
    return WHITESPACE.sub(" ", value).strip()


def parse_usx(raw: bytes) -> tuple[str, dict[tuple[str, int, str], str]]:
    root = ET.fromstring(raw)
    book_id = ""
    for element in root.iter():
        if element.tag.rsplit("}", 1)[-1] == "book":
            book_id = element.attrib.get("code", "").upper()
            break
    verses: dict[tuple[str, int, str], str] = {}
    active: tuple[str, int, str] | None = None
    pieces: list[str] = []

    def finish() -> None:
        nonlocal active, pieces
        if active is not None:
            verses[active] = normalize("".join(pieces))
        active = None
        pieces = []

    for element in root.iter():
        tag = element.tag.rsplit("}", 1)[-1]
        if tag == "verse":
            sid = element.attrib.get("sid")
            eid = element.attrib.get("eid")
            if sid:
                finish()
                match = re.fullmatch(r"([A-Z0-9]{3}) (\d+):(\d+[a-z]?)", sid)
                if match:
                    active = (match.group(1), int(match.group(2)), match.group(3))
            elif eid:
                finish()
                continue
        if active is not None:
            if element.text:
                pieces.append(element.text)
            if element.tail:
                pieces.append(element.tail)
    finish()
    return book_id, verses


def load_section_headings(
    path: Path,
) -> tuple[dict[tuple[str, int, str], list[str]], dict[tuple[str, int, str], list[dict[str, str]]]]:
    raw = json.loads(path.read_text(encoding="utf-8"))
    result: dict[tuple[str, int, str], list[str]] = {}
    inline: dict[tuple[str, int, str], list[dict[str, str]]] = {}
    for book, chapters in raw.items():
        for chapter, entries in chapters.items():
            for entry in entries:
                if entry.get("afterText"):
                    key = (book.upper(), int(chapter), str(entry["verse"]))
                    inline.setdefault(key, []).append({
                        "title": str(entry["title"]),
                        "afterText": str(entry["afterText"]),
                    })
                else:
                    key = (book.upper(), int(chapter), str(int(entry["verse"]) - 1))
                    result.setdefault(key, []).append(str(entry["title"]))
    return result, inline


def normalize_heading(value: str) -> str:
    """Normalize Arabic section headings for comparison only, never verse text."""
    output: list[str] = []
    for char in unicodedata.normalize("NFD", value):
        category = unicodedata.category(char)
        if char == "\u0640" or category == "Mn" or category.startswith("P"):
            continue
        if char.isspace():
            if output and output[-1] != " ":
                output.append(" ")
            continue
        if char in "أإآٱ":
            char = "ا"
        elif char == "ى":
            char = "ي"
        output.append(char)
    return "".join(output).strip()


def _heading_match_spans(text: str, title: str) -> list[tuple[int, int]]:
    normalized_title = normalize_heading(title)
    if not normalized_title:
        return []
    normalized_text: list[str] = []
    source_offsets: list[int] = []
    for index, original_char in enumerate(text):
        for char in unicodedata.normalize("NFD", original_char):
            category = unicodedata.category(char)
            if char == "\u0640" or category == "Mn" or category.startswith("P"):
                continue
            if char.isspace():
                if normalized_text and normalized_text[-1] != " ":
                    normalized_text.append(" ")
                    source_offsets.append(index)
                continue
            if char in "أإآٱ":
                char = "ا"
            elif char == "ى":
                char = "ي"
            normalized_text.append(char)
            source_offsets.append(index)
    haystack = "".join(normalized_text).strip()
    # Keep offsets aligned after trimming leading/trailing normalized spaces.
    leading = len("".join(normalized_text)) - len("".join(normalized_text).lstrip())
    source_offsets = source_offsets[leading:leading + len(haystack)]
    spans: list[tuple[int, int]] = []
    start = 0
    while True:
        found = haystack.find(normalized_title, start)
        if found < 0:
            break
        end = found + len(normalized_title)
        before = haystack[found - 1] if found else ""
        after = haystack[end] if end < len(haystack) else ""
        before_is_word = bool(before and unicodedata.category(before)[0] in ("L", "N"))
        after_is_word = bool(after and unicodedata.category(after)[0] in ("L", "N"))
        if not before_is_word and not after_is_word:
            spans.append((source_offsets[found], source_offsets[end - 1] + 1))
        start = found + 1
    return spans


def remove_section_heading(
    text: str, title: str | list[str] | None, *, allow_embedded: bool = False
) -> tuple[str, bool]:
    if not title:
        return text, False
    titles = [title] if isinstance(title, str) else title
    spans = sorted({span for candidate in titles for span in _heading_match_spans(text, candidate)})
    if not allow_embedded:
        boundary_spans = []
        for start, end in spans:
            leading = text[:start]
            trailing = text[end:]
            at_prefix = all(char.isspace() or unicodedata.category(char).startswith("P")
                            for char in leading)
            at_suffix = all(char.isspace() or unicodedata.category(char).startswith("P")
                            for char in trailing)
            if at_prefix or at_suffix:
                boundary_spans.append((start, end))
        spans = boundary_spans
    # Never guess when normalized title candidates produce multiple matches.
    if len(spans) != 1:
        return text, False
    start, end = spans[0]
    trailing = text[end:]
    if all(char.isspace() or unicodedata.category(char).startswith("P") for char in trailing):
        prefix = text[:start].rstrip()
        if len(spans) > 1 or not prefix or unicodedata.category(prefix[-1]).startswith("P"):
            end = len(text)
    return normalize(text[:start] + " " + text[end:]), True


PSALM119_STANZA_LABELS = set("ابجدهوزحطيكلمنسعفصقرشت")


def remove_inline_section_heading(text: str, heading: dict[str, str]) -> tuple[str, bool]:
    """Remove one editorial speaker label only when its text anchor is unique and precedes it."""
    title = str(heading.get("title", ""))
    after_text = str(heading.get("afterText", ""))
    title_spans = _heading_match_spans(text, title)
    anchor_spans = _heading_match_spans(text, after_text)
    if len(title_spans) != 1 or len(anchor_spans) != 1:
        return text, False
    start, end = title_spans[0]
    if anchor_spans[0][1] > start:
        return text, False
    return normalize(text[:start] + " " + text[end:]), True


def remove_psalm119_stanza_label(book: str, chapter: int, verse: str, text: str) -> tuple[str, bool]:
    if book != "PSA" or chapter != 119 or not verse.isdigit() or int(verse) % 8:
        return text, False
    parts = text.rsplit(" ", 1)
    if len(parts) == 2 and parts[1] in PSALM119_STANZA_LABELS:
        return parts[0].rstrip(), True
    return text, False


def read_local(
    path: Path,
    headings: dict[tuple[str, int, str], list[str]],
    inline_headings: dict[tuple[str, int, str], list[dict[str, str]]] | None = None,
) -> tuple[dict[tuple[str, int, str], str], int, int, int]:
    rows: dict[tuple[str, int, str], str] = {}
    removed_headings = 0
    removed_inline_headings = 0
    removed_stanza_labels = 0
    inline_headings = inline_headings or {}
    with gzip.open(path, "rt", encoding="utf-8") as stream:
        for line_no, line in enumerate(stream, 1):
            if not line.strip():
                continue
            row = json.loads(line)
            key = (str(row["book_id"]).upper(), int(row["chapter"]), str(row["verse"]))
            if key in rows:
                raise ValueError(f"Duplicate local verse key at line {line_no}: {key}")
            text = normalize(str(row["text"]))
            current_titles = headings.get(key)
            next_titles = headings.get((key[0], key[1], str(int(key[2]) + 1))) if key[2].isdigit() else None
            # 1 Kings 11:40 repeats a genuine phrase inside the verse and a
            # section heading at its end. Only the unique boundary suffix is removed.
            allow_embedded = key not in {("1KI", 11, "40"), ("SNG", 5, "1")}
            for titles in (current_titles, next_titles):
                text, removed = remove_section_heading(text, titles, allow_embedded=allow_embedded)
                removed_headings += int(removed)
            for heading in inline_headings.get(key, []):
                text, removed = remove_inline_section_heading(text, heading)
                removed_inline_headings += int(removed)
            text, removed_label = remove_psalm119_stanza_label(key[0], key[1], key[2], text)
            removed_stanza_labels += int(removed_label)
            rows[key] = text
    return rows, removed_headings, removed_inline_headings, removed_stanza_labels


def download_source(destination: Path) -> str:
    request = urllib.request.Request(SOURCE_ARCHIVE, headers={"User-Agent": "RehlaCorpusAudit/1.0"})
    digest = hashlib.sha256()
    with urllib.request.urlopen(request, timeout=120) as response, destination.open("wb") as output:
        while True:
            block = response.read(1024 * 1024)
            if not block:
                break
            digest.update(block)
            output.write(block)
    return digest.hexdigest()


def compare(local_path: Path, source_zip: Path, headings_path: Path) -> dict:
    headings, inline_headings = load_section_headings(headings_path)
    local, removed_headings, removed_inline_headings, removed_stanza_labels = read_local(
        local_path, headings, inline_headings
    )
    source: dict[tuple[str, int, str], str] = {}
    book_files = 0
    with zipfile.ZipFile(source_zip) as archive:
        names = [name for name in archive.namelist()
                 if "/arb/usx/" in name and name.lower().endswith(".usx")]
        for name in sorted(names):
            book, verses = parse_usx(archive.read(name))
            if not book:
                continue
            book_files += 1
            for key, value in verses.items():
                if key in source:
                    raise ValueError(f"Duplicate source verse key: {key}")
                source[key] = value

    local_keys, source_keys = set(local), set(source)
    common = local_keys & source_keys
    raw_mismatches = [
        {"book_id": key[0], "chapter": key[1], "verse": key[2],
         "local_text": local[key], "source_text": source[key]}
        for key in sorted(common) if local[key] != source[key]
    ]
    psalm_superscriptions = []
    mismatches = []
    for item in raw_mismatches:
        local_text, source_text = item["local_text"], item["source_text"]
        if item["book_id"] == "PSA" and source_text.endswith(local_text):
            prefix = source_text[:-len(local_text)].rstrip(" ;")
            if prefix:
                psalm_superscriptions.append({**item, "source_superscription": prefix})
                continue
        mismatches.append(item)
    by_book = Counter(item["book_id"] for item in mismatches)
    return {
        "status": ("DIFFERENCES_FOUND" if mismatches or local_keys != source_keys else ("MATCH_WITH_PSALM_SUPERSCRIPTION_VARIANTS" if psalm_superscriptions else "MATCH")),
        "local_source": "bible/data/ar-svd-1865.jsonl.gz",
        "external_source_repository": SOURCE_REPOSITORY,
        "external_source_commit": SOURCE_COMMIT,
        "external_source_archive_sha256": hashlib.sha256(source_zip.read_bytes()).hexdigest(),
        "external_book_files": book_files,
        "local_record_count": len(local),
        "local_section_heading_suffixes_separated": removed_headings,
        "local_inline_section_headings_separated": removed_inline_headings,
        "psalm119_stanza_labels_separated": removed_stanza_labels,
        "external_record_count": len(source),
        "common_record_count": len(common),
        "local_only_record_count": len(local_keys - source_keys),
        "external_only_record_count": len(source_keys - local_keys),
        "text_mismatch_count": len(mismatches),
        "psalm_superscription_difference_count": len(psalm_superscriptions),
        "psalm_superscription_differences": psalm_superscriptions,
        "mismatches_by_book": dict(sorted(by_book.items())),
        "local_only_references": [
            {"book_id": b, "chapter": c, "verse": v}
            for b, c, v in sorted(local_keys - source_keys)
        ],
        "external_only_references": [
            {"book_id": b, "chapter": c, "verse": v}
            for b, c, v in sorted(source_keys - local_keys)
        ],
        "text_mismatches": mismatches,
        "normalization": "Verse comparison: Unicode NFC and whitespace collapse only. Section-heading matching alone strips Arabic diacritics, tatweel, and punctuation; it requires one unique whole-phrase match and leaves ambiguous matches untouched.",
        "approved_corpus_modified": False,
    }


def render_markdown(report: dict) -> str:
    lines = [
        "# مقارنة فان دايك المحلي بمصدر BibleAquifer",
        "",
        f"الحالة: **{report['status']}**",
        "",
        f"- المستودع: {report['external_source_repository']}",
        f"- commit المصدر: {report['external_source_commit']}",
        f"- بصمة أرشيف المصدر SHA-256: {report['external_source_archive_sha256']}",
        f"- ملفات USX: {report['external_book_files']}",
        f"- سجلات النص المحلي: {report['local_record_count']}",
        f"- سجلات المصدر الخارجي: {report['external_record_count']}",
        f"- المفاتيح المشتركة: {report['common_record_count']}",
        f"- سجلات محلية فقط: {report['local_only_record_count']}",
        f"- سجلات خارجية فقط: {report['external_only_record_count']}",
        f"- اختلافات متن الآيات: {report['text_mismatch_count']}",
        f"- عناوين الفقرات الداخلية المفصولة: {report['local_inline_section_headings_separated']}",
        f"- اختلافات مقدمات المزامير: {report['psalm_superscription_difference_count']}",
        "",
        "## اختلافات متن الآيات حسب السفر",
        "",
    ]
    if report["mismatches_by_book"]:
        lines.extend(f"- {book}: {count}" for book, count in report["mismatches_by_book"].items())
    else:
        lines.append("لا توجد اختلافات نصية.")
    lines += [
        "",
        "## مقدمات المزامير المختلفة",
        "",
        "هذه فروق في نصوص العناوين السابقة للمزمور، وليست اختلافات في متن العدد. التفاصيل في JSON.",
        "",
        "## ضوابط المقارنة",
        "",
        "- المقارنة لا تعدل corpus المحلي ولا تستبدل أي آية.",
        "- التطبيع يقتصر على Unicode NFC وتوحيد المسافات.",
        "- علامات الترقيم والتشكيل وأرقام الآيات تظل ضمن المقارنة.",
        "- أي اختلاف يحتاج مراجعة مصدرية قبل اقتراح التصحيح.",
        "- تفاصيل المراجع والنصوص المختلفة محفوظة في ملف JSON المرافق.",
        "",
    ]
    return "\n".join(lines)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--local", type=Path, required=True)
    parser.add_argument("--headings", type=Path, default=Path("bible/data/svd-section-headings.json"))
    parser.add_argument("--output-dir", type=Path, required=True)
    args = parser.parse_args()
    args.output_dir.mkdir(parents=True, exist_ok=True)
    source_zip = args.output_dir / "bibleaquifer-source.zip"
    download_source(source_zip)
    report = compare(args.local, source_zip, args.headings)
    (args.output_dir / "comparison.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    (args.output_dir / "comparison.md").write_text(render_markdown(report), encoding="utf-8")
    print(json.dumps({key: report[key] for key in (
        "status", "external_source_commit", "external_book_files", "local_record_count",
        "external_record_count", "local_only_record_count", "external_only_record_count",
        "text_mismatch_count"
    )}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
