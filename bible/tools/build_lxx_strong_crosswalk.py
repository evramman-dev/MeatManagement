#!/usr/bin/env python3
"""Build a conservative LXX-to-Strong crosswalk from exact Greek lemma matches.

Only a lemma that resolves to exactly one Strong identifier across the complete
local Greek source lexicon is included in the visible reverse index. Ambiguous
and unmatched tokens remain in the audit report and never receive a Strong ID.
"""
from __future__ import annotations

import gzip
import json
import re
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "bible" / "data"
MANIFEST = DATA / "word-study" / "manifest.json"
ARABIC_LEXICON = DATA / "strongs-ar.json"
OUT_GZIP = DATA / "strongs-verse-index-lxx.json.gz"
OUT_AUDIT = DATA / "audits" / "lxx-strong-lemma-crosswalk.json"
OUT_REPORT = ROOT / "bible" / "docs" / "REHLA_LXX_STRONG_LEMMA_CROSSWALK_20261229.md"


def norm_greek(value: str) -> str:
    value = unicodedata.normalize("NFD", str(value or "").lower())
    value = "".join(ch for ch in value if unicodedata.category(ch) != "Mn")
    return re.sub(r"[^\w\u0370-\u03ff\u1f00-\u1fff]", "", value)


def classify_candidates(candidates: set[str] | list[str]) -> tuple[str, str | None]:
    values = sorted(set(candidates))
    if len(values) == 1:
        return "unique", values[0]
    if len(values) > 1:
        return "ambiguous", None
    return "unmatched", None

def record_ambiguous_reference(index, candidate_ids, book: str, reference: str) -> None:
    """Keep candidate lemma locations visible without asserting a unique Strong ID."""
    for candidate_id in candidate_ids:
        index[candidate_id][book].add(reference)



def load_greek_candidates() -> dict[str, set[str]]:
    result: dict[str, set[str]] = defaultdict(set)
    for path in sorted(DATA.glob("greek-strongs-*.json")):
        source = json.loads(path.read_text(encoding="utf-8"))
        for strong_id, entry in source.items():
            lemma_field = str(entry.get("lemma") or "")
            for lemma in (part.strip() for part in lemma_field.split(",")):
                key = norm_greek(lemma)
                if key:
                    result[key].add(strong_id)
    return result


def build() -> dict:
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    arabic = json.loads(ARABIC_LEXICON.read_text(encoding="utf-8"))
    visible_ids = {
        strong_id for strong_id, entry in arabic.items()
        if re.fullmatch(r"G\d{4}", strong_id)
        and isinstance(entry, dict)
        and entry.get("language") == "greek"
    }
    candidates = load_greek_candidates()
    index: dict[str, dict[str, set[str]]] = defaultdict(lambda: defaultdict(set))
    word_matches = 0
    ambiguous_occurrences = 0
    unmatched_occurrences = 0
    unique_not_in_rehla = 0
    matched_by_id: Counter[str] = Counter()
    ambiguous_lemmas: Counter[str] = Counter()
    ambiguous_candidates: dict[str, set[str]] = {}
    ambiguous_by_strong: Counter[str] = Counter()
    ambiguous_index: dict[str, dict[str, set[str]]] = defaultdict(lambda: defaultdict(set))

    lxx_books = manifest.get("lxx") or {}
    total_verses = 0
    total_words = 0
    for book, metadata in sorted(lxx_books.items()):
        source_path = ROOT / "bible" / metadata["path"].removeprefix("./")
        if not source_path.exists():
            raise FileNotFoundError(f"Missing local LXX source file: {source_path}")
        with gzip.open(source_path, "rt", encoding="utf-8") as stream:
            for line in stream:
                if not line.strip():
                    continue
                record = json.loads(line)
                total_verses += 1
                source_reference = str(record.get("reference") or "")
                chapter_value = record.get("chapter")
                verse_value = record.get("verse")
                if chapter_value is not None and verse_value is not None:
                    reference = f"{chapter_value}:{verse_value}"
                else:
                    match = re.search(r"(\d+:\d+[a-z]?)$", source_reference, re.I)
                    reference = match.group(1) if match else source_reference
                for word in record.get("words") or []:
                    total_words += 1
                    lemma = str(word.get("lemma") or "").strip()
                    key = norm_greek(lemma)
                    if not key:
                        unmatched_occurrences += 1
                        continue
                    options = candidates.get(key, set())
                    status, strong_id = classify_candidates(options)
                    if status == "ambiguous":
                        ambiguous_occurrences += 1
                        ambiguous_lemmas[key] += 1
                        ambiguous_candidates[key] = set(options)
                        for candidate_id in options:
                            ambiguous_by_strong[candidate_id] += 1
                        record_ambiguous_reference(ambiguous_index, options, book, reference)
                        continue
                    if status == "unmatched":
                        unmatched_occurrences += 1
                        continue
                    if strong_id not in visible_ids:
                        unique_not_in_rehla += 1
                        continue
                    index[strong_id][book].add(reference)
                    matched_by_id[strong_id] += 1
                    word_matches += 1

    compact = {
        strong_id: {
            book: sorted(refs, key=lambda value: tuple(int(x) if x.isdigit() else x for x in re.split(r"(\d+)", value)))
            for book, refs in sorted(by_book.items())
        }
        for strong_id, by_book in sorted(index.items())
    }
    ambiguous_compact = {
        strong_id: {
            book: sorted(refs, key=lambda value: tuple(int(x) if x.isdigit() else x for x in re.split(r"(\d+)", value)))
            for book, refs in sorted(by_book.items())
        }
        for strong_id, by_book in sorted(ambiguous_index.items())
    }
    meta = {
        "source": "OpenScriptorium LXX Morphology / Rahlfs Septuagint 1935",
        "sourceCommit": manifest.get("sources", {}).get("lxx", {}).get("commit"),
        "greekLexicon": "Local STEPBible TBESG / BSB-publishing source dictionaries",
        "greekLexiconLicense": "CC BY 4.0",
        "lxxTextLicense": "Public Domain",
        "matchingMethod": "Exact normalized lemma match against all local Greek Strong source entries",
        "acceptanceRule": "Include unique lemmas in the confirmed index; preserve ambiguous lemma locations separately as unconfirmed candidates",
        "confidence": "unique-exact-lemma",
        "books": len(lxx_books),
        "verseRecords": total_verses,
        "wordRecords": total_words,
        "matchedWordOccurrences": word_matches,
        "matchedStrongIds": len(compact),
        "matchedVerseReferences": sum(len(refs) for by_book in compact.values() for refs in by_book.values()),
        "ambiguousWordOccurrences": ambiguous_occurrences,
        "ambiguousLemmaForms": len(ambiguous_lemmas),
        "ambiguousVerseReferences": sum(len(refs) for by_book in ambiguous_compact.values() for refs in by_book.values()),
        "wordOccurrencesWithUniqueMatchOutsideRehlaArabicDictionary": unique_not_in_rehla,
        "unmatchedWordOccurrences": unmatched_occurrences,
        "note": "This is a lemma-based crosswalk, not an explicit Strong number in the LXX source. No verse-level alignment or contextual guess is used."
    }
    payload = {"_meta": meta, "index": compact, "wordOccurrencesByStrong": dict(sorted(matched_by_id.items())), "ambiguousIndex": ambiguous_compact, "ambiguousWordOccurrencesByStrong": dict(sorted(ambiguous_by_strong.items()))}
    OUT_GZIP.parent.mkdir(parents=True, exist_ok=True)
    with OUT_GZIP.open("wb") as raw:
        with gzip.GzipFile(fileobj=raw, mode="wb", filename="", mtime=0, compresslevel=9) as gz:
            gz.write((json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n").encode("utf-8"))

    audit = {
        "summary": meta,
        "ambiguousLemmas": [
            {"normalizedLemma": lemma, "occurrences": count, "candidateStrongIds": sorted(ambiguous_candidates[lemma])}
            for lemma, count in ambiguous_lemmas.most_common()
        ]
    }
    OUT_AUDIT.parent.mkdir(parents=True, exist_ok=True)
    OUT_AUDIT.write_text(json.dumps(audit, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    report = [
        "# تدقيق مطابقة لمم السبعينية مع قاموس Strong المحلي",
        "",
        "> يولّد هذا التقرير آليًا من ملفات LXX المحلية وملفات Strong اليونانية المثبتة. المطابقة هنا معجمية على مستوى الكلمة، وليست رقم Strong صريحًا في مصدر LXX.",
        "",
        "## قاعدة القبول",
        "",
        "- تطبيع Unicode وإزالة علامات التشكيل اليونانية ثم مطابقة اللمّة كما وردت في سجل الكلمة.",
        "- يُقبل الربط فقط إذا قادت اللمّة إلى رقم Strong واحد لا غير عبر جميع ملفات المعجم الأصلي.",
        "- لا تُنسب اللمم التي تقابل أكثر من رقم Strong إلى معرّف واحد. تُحفظ مواضعها في فهرس مستقل للّمم المحتملة، وتُعرض للمستخدم بوسم يوضح أنها غير حاسمة.",
        "- لا تُستخدم مقابلة الآيات أو الترجمة أو المعنى أو التخمين السياقي لإنشاء الربط.",
        "",
        "## النتائج",
        "",
        f"- مجموعات LXX المفحوصة: {meta['books']}.",
        f"- سجلات الآيات: {meta['verseRecords']:,}.",
        f"- الكلمات: {meta['wordRecords']:,}.",
        f"- مطابقات كلمات بلمّة فريدة: {meta['matchedWordOccurrences']:,}.",
        f"- أرقام Strong المتاحة في قاموس رِحلة: {meta['matchedStrongIds']:,}.",
        f"- إجمالي مراجع الآيات المفهرسة عبر أرقام Strong: {meta['matchedVerseReferences']:,}.",
        f"- كلمات بلمّة ملتبسة: {meta['ambiguousWordOccurrences']:,} عبر {meta['ambiguousLemmaForms']:,} لمّة.",
        f"- مواضع آيات اللمم الملتبسة المحفوظة للعرض غير الحاسم: {meta['ambiguousVerseReferences']:,}.",
        f"- كلمات ذات مطابقة لمّة فريدة لرقم غير موجود في القاموس العربي الحالي: {meta['wordOccurrencesWithUniqueMatchOutsideRehlaArabicDictionary']:,}.",
        f"- كلمات بلا مطابقة: {meta['unmatchedWordOccurrences']:,}.",
        "",
        "## أكثر اللمم الملتبسة",
        "",
        "| اللمّة بعد التطبيع | مرات الظهور | أرقام Strong المحتملة |",
        "|---|---:|---|",
        *[
            f"| {item['normalizedLemma']} | {item['occurrences']:,} | {', '.join(item['candidateStrongIds'])} |"
            for item in audit["ambiguousLemmas"][:40]
        ],
        "",
        "## حدود النتيجة",
        "",
        "الربط الفريد باللمّة دليل معجمي عالي الثقة، لكنه لا يحوّل بيانات LXX إلى مصدر يحوي أرقام Strong صريحة. تُعرض المواضع الفريدة كشواهد مرتبطة، وتُعرض مواضع اللمم الملتبسة في مجموعة مستقلة بوصفها مواضع محتملة لا تحسم رقم Strong. لا تُستخدم مقابلة الآيات أو الترجمة أو التخمين السياقي.",
        ""
    ]
    OUT_REPORT.write_text("\n".join(report), encoding="utf-8")
    return payload


if __name__ == "__main__":
    result = build()
    print(json.dumps(result["_meta"], ensure_ascii=False, sort_keys=True))
