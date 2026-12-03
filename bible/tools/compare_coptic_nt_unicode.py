#!/usr/bin/env python3
"""Exact Unicode comparison of the pinned Horner and Deir Anba Bishoi Coptic NT corpora."""
import collections
import gzip
import json
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCES = {
    "horner": ROOT / "data/cop-bohairic-horner-nt.jsonl.gz",
    "deir_anba_bishoi": ROOT / "data/cop-bohairic-deir-anba-bishoi-nt.jsonl.gz",
}

def load(path):
    rows, errors = [], []
    with gzip.open(path, "rt", encoding="utf-8") as stream:
        for line_no, line in enumerate(stream, 1):
            if not line.strip():
                continue
            try:
                row = json.loads(line)
                book = row.get("book_id") or row.get("canonical_book_id")
                chapter = row.get("chapter")
                verse = row.get("verse")
                if verse is None:
                    start = row.get("verse_start")
                    end = row.get("verse_end", start)
                    verse = str(start) if start == end else f"{start}-{end}"
                if not book or chapter is None or verse is None or not isinstance(row.get("text"), str):
                    raise ValueError("missing book/chapter/verse/text field")
                rows.append(((str(book), int(chapter), str(verse)), row["text"]))
            except Exception as exc:
                errors.append({"line": line_no, "error": str(exc)})
    return rows, errors

def stats(rows):
    marks = collections.Counter()
    upper = collections.Counter()
    lower = collections.Counter()
    for _, text in rows:
        for char in text:
            cp = ord(char)
            if unicodedata.category(char).startswith("M"):
                marks[f"U+{cp:04X}"] += 1
            if 0x2C00 <= cp <= 0x2CFF:
                cat = unicodedata.category(char)
                if cat == "Lu":
                    upper[f"U+{cp:04X}"] += 1
                elif cat == "Ll":
                    lower[f"U+{cp:04X}"] += 1
    return {
        "combining_marks": dict(sorted(marks.items())),
        "coptic_uppercase_letters": dict(sorted(upper.items())),
        "coptic_lowercase_letters": dict(sorted(lower.items())),
        "coptic_uppercase_total": sum(upper.values()),
        "coptic_lowercase_total": sum(lower.values()),
        "U+0305_overline_count": marks.get("U+0305", 0),
        "U+0307_jinkim_count": marks.get("U+0307", 0),
        "U+035E_count": marks.get("U+035E", 0),
    }

loaded, source_report = {}, {}
for name, path in SOURCES.items():
    rows, errors = load(path)
    counts = collections.Counter(key for key, _ in rows)
    duplicates = {"/".join(map(str, key)): n for key, n in counts.items() if n > 1}
    loaded[name] = {key: text for key, text in rows}
    source_report[name] = {
        "path": str(path.relative_to(ROOT)),
        "record_count": len(rows),
        "unique_key_count": len(counts),
        "duplicate_key_count": len(duplicates),
        "duplicate_keys_sample": dict(list(duplicates.items())[:30]),
        "parse_error_count": len(errors),
        "parse_errors_sample": errors[:20],
        "unicode": stats(rows),
    }

horner, deir = loaded["horner"], loaded["deir_anba_bishoi"]
hkeys, dkeys = set(horner), set(deir)
common = hkeys & dkeys
identical = [k for k in common if horner[k] == deir[k]]
different = [k for k in common if horner[k] != deir[k]]
samples = []
for key in sorted(different)[:30]:
    h, d = horner[key], deir[key]
    hc, dc = collections.Counter(h), collections.Counter(d)
    chars = sorted(set(hc) | set(dc), key=ord)
    samples.append({
        "key": "/".join(map(str, key)),
        "horner_text": h[:300],
        "deir_text": d[:300],
        "horner_only_codepoints": {f"U+{ord(c):04X}": hc[c]-dc[c] for c in chars if hc[c] > dc[c]},
        "deir_only_codepoints": {f"U+{ord(c):04X}": dc[c]-hc[c] for c in chars if dc[c] > hc[c]},
    })

result = {
    "audit_date": "2026-12-03",
    "method": "Exact string/code-point comparison. No NFC/NFD normalization, transliteration, or mark stripping.",
    "sources": source_report,
    "comparison": {
        "horner_unique_keys": len(hkeys),
        "deir_unique_keys": len(dkeys),
        "shared_keys": len(common),
        "horner_only_keys": len(hkeys-dkeys),
        "deir_only_keys": len(dkeys-hkeys),
        "identical_text_verses": len(identical),
        "different_text_verses": len(different),
        "horner_only_key_sample": ["/".join(map(str, k)) for k in sorted(hkeys-dkeys)[:50]],
        "deir_only_key_sample": ["/".join(map(str, k)) for k in sorted(dkeys-hkeys)[:50]],
        "different_verse_samples": samples,
    },
    "decision": "REVIEW_REQUIRED",
    "decision_note": "Comparison of extracted repository corpora only; Deir Anba Bishoi dialect and redistribution rights remain independently unverified.",
}
(ROOT / "data/COPTIC_NT_UNICODE_COMPARISON.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
md = ["# Coptic NT Unicode comparison", "", "Audit date: 2026-12-03", ""]
for name, item in source_report.items():
    u = item["unicode"]
    md += [
        f"## {name}",
        f"- Records: {item['record_count']}; unique keys: {item['unique_key_count']}; duplicate keys: {item['duplicate_key_count']}.",
        f"- Parse errors: {item['parse_error_count']}.",
        f"- Combining marks: {json.dumps(u['combining_marks'], ensure_ascii=False)}",
        f"- Coptic uppercase letters: {u['coptic_uppercase_total']}; lowercase letters: {u['coptic_lowercase_total']}.",
        f"- U+0305 overline: {u['U+0305_overline_count']}; U+0307 jinkim: {u['U+0307_jinkim_count']}; U+035E: {u['U+035E_count']}.",
        "",
    ]
md += [
    "## Exact text comparison",
    f"- Shared keys: {len(common)}.",
    f"- Identical verse strings: {len(identical)}.",
    f"- Different verse strings: {len(different)}.",
    f"- Horner-only keys: {len(hkeys-dkeys)}.",
    f"- Deir Anba Bishoi-only keys: {len(dkeys-hkeys)}.",
    "",
    "Full samples and per-codepoint details are in the adjacent JSON report. No normalization or mark stripping was performed.",
    "",
    "## Decision",
    "Do not select a final source until dialect and redistribution rights are verified and text differences reviewed.",
]
(ROOT / "COPTIC_NT_UNICODE_COMPARISON.md").write_text("\n".join(md) + "\n", encoding="utf-8")
print(json.dumps({
    "horner": source_report["horner"]["record_count"],
    "deir": source_report["deir_anba_bishoi"]["record_count"],
    "shared": len(common),
    "identical": len(identical),
    "different": len(different),
    "horner_only": len(hkeys-dkeys),
    "deir_only": len(dkeys-hkeys),
    "horner_marks": source_report["horner"]["unicode"]["combining_marks"],
    "deir_marks": source_report["deir_anba_bishoi"]["unicode"]["combining_marks"],
}, ensure_ascii=False))
