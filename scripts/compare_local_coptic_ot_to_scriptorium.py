#!/usr/bin/env python3
"""Compare the existing local Bohairic OT JSONL rows with the pinned Coptic SCRIPTORIUM TEI corpus."""
import collections
import html
import json
import re
import unicodedata
import xml.etree.ElementTree as ET
from pathlib import Path

SRC = Path("build/coptic-scriptorium-v630/bohairic.ot/bohairic.ot_TEI")
LOCAL = Path("bible/data/cop-bohairic-ot")
OUT = Path("bible/data/COPTIC_LOCAL_OT_SOURCE_COMPARISON.json")
MD = Path("bible/COPTIC_LOCAL_OT_SOURCE_COMPARISON.md")

SOURCE_TO_LOCAL = {
    "Genesis":"GEN", "Exodus":"EXO", "Leviticus":"LEV", "Numeri":"NUM",
    "Deuteronomium":"DEU", "Iob":"JOB", "Psalmi":"PSA", "Isaias":"ISA",
    "Ieremias":"JER", "Lamentationes":"LAM", "Ezechiel":"EZK", "Daniel":"DAN",
    "Osee":"HOS", "Ioel":"JOL", "Amos":"AMO", "Abdias":"OBA", "Ionas":"JON",
    "Michaeas":"MIC", "Nahum":"NAM", "Habacuc":"HAB", "Sophonias":"ZEP",
    "Aggaeus":"HAG", "Zacharias":"ZEC", "Malachias":"MAL"
}

def clean_text(value):
    value = html.unescape(str(value or ""))
    # Inline TEI <m> markers in local JSONL wrap lexemes/foreign-language
    # annotations; compare their text content, not the markup delimiters.
    value = re.sub(r"</?m\b[^>]*>", "", value)
    value = re.sub(r"\s+", " ", value).strip()
    return unicodedata.normalize("NFC", value)

def compare_key(value):
    return "".join(clean_text(value).split())

def source_verses(path):
    raw = path.read_text(encoding="utf-8")
    try:
        root = ET.fromstring(raw)
    except ET.ParseError:
        # Recover only the known cross-verse <phr> boundary pattern. Other
        # malformed XML continues through the existing tolerant text parser.
        if re.search(r"</s>\s*</p>\s*<p\b[^>]*>\s*<s\b[^>]*>[\s\S]*?</w>\s*</phr>", raw):
            try:
                root = ET.fromstring(re.sub(r"</?phr\b[^>]*>", "", raw))
            except ET.ParseError:
                root = None
        else:
            root = None
    if root is not None:
        for p in root.findall(".//{http://www.tei-c.org/ns/1.0}body/{http://www.tei-c.org/ns/1.0}p"):
            label = p.get("n")
            yield label, clean_text("".join(p.itertext()))
        return
    chunks = re.split(r'<p\s+n="([^"]+)"\s*>', raw)
    for i in range(1, len(chunks), 2):
        label = chunks[i]
        body = chunks[i+1].split("</p>", 1)[0]
        words = re.findall(r"<w\b[^>]*>(.*?)</w>", body, re.S)
        if words:
            body = " ".join(words)
        body = re.sub(r"<[^>]+>", " ", body)
        yield label, clean_text(body)

# Match the file list used by the unified Coptic edition in bible/index.html.
# Some older monolithic/chunked files remain in the directory for history; they are
# not all active reader inputs. In particular, LEV.jsonl supersedes the older
# LEV-01-10 / LEV-11-20 / LEV-21-27 files in the reader manifest.
ACTIVE_LOCAL_FILES = {
    "GEN": ["GEN-01-10.jsonl", "GEN-11-20.jsonl", "GEN-21-30.jsonl", "GEN-31-40.jsonl", "GEN-41-50.jsonl"],
    "EXO": ["EXO-01-10.jsonl", "EXO-11-20.jsonl", "EXO-21-30.jsonl", "EXO-31-40.jsonl"],
    "LEV": ["LEV.jsonl"],
    "AMO": ["AMO.jsonl"], "HAB": ["HAB.jsonl"], "HOS": ["HOS.jsonl"],
    "JON": ["JON.jsonl"], "MAL": ["MAL.jsonl"], "MIC": ["MIC.jsonl"],
    "OBA": ["OBA.jsonl"], "ZEC": ["ZEC.jsonl"], "ZEP": ["ZEP.jsonl"],
}

def local_rows():
    rows = collections.defaultdict(dict)
    for book, filenames in ACTIVE_LOCAL_FILES.items():
        for filename in filenames:
            path = LOCAL / filename
            if not path.is_file():
                raise FileNotFoundError(f"Active local Coptic reader file is missing: {path}")
            for line_no, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
                if not line.strip():
                    continue
                row = json.loads(line)
                row_book = str(row.get("book_id") or "").upper()
                if row_book != book:
                    raise ValueError(f"Unexpected book_id {row_book} in active file {path}:{line_no}; expected {book}")
                chapter = str(int(row.get("chapter")))
                verse = str(row.get("verse"))
                key = (chapter, verse)
                if key in rows[book]:
                    raise ValueError(f"Duplicate active local verse key {book} {chapter}:{verse} in {path}:{line_no}")
                rows[book][key] = row.get("text", "")
    return rows

def main():
    if not SRC.is_dir():
        raise SystemExit("Pinned Coptic SCRIPTORIUM checkout is missing; run audit_coptic_scriptorium_v630.py first.")
    local = local_rows()
    source = collections.defaultdict(dict)
    source_file_counts = collections.Counter()
    source_parse_modes = collections.Counter()
    for path in sorted(SRC.glob("*.xml")):
        match = re.match(r"\d+_([^_]+)_([0-9]+)\.xml$", path.name)
        if not match:
            continue
        source_book, chapter = match.group(1), str(int(match.group(2)))
        book = SOURCE_TO_LOCAL.get(source_book)
        if not book:
            continue
        source_file_counts[book] += 1
        raw_source = path.read_text(encoding="utf-8")
        try:
            ET.fromstring(raw_source)
            source_parse_modes["xml"] += 1
        except ET.ParseError:
            if re.search(r"</s>\s*</p>\s*<p\b[^>]*>\s*<s\b[^>]*>[\s\S]*?</w>\s*</phr>", raw_source):
                try:
                    ET.fromstring(re.sub(r"</?phr\b[^>]*>", "", raw_source))
                    source_parse_modes["xml_phrase_recovered"] += 1
                except ET.ParseError:
                    source_parse_modes["tolerant"] += 1
            else:
                source_parse_modes["tolerant"] += 1
        for label, text in source_verses(path):
            if not label or not str(label).isdigit():
                continue
            key = (chapter, str(label))
            if key in source[book]:
                raise ValueError(f"Duplicate source verse key {book} {chapter}:{label} in {path}")
            source[book][key] = text

    per_book = {}
    all_books = sorted(set(source) | set(local))
    for book in all_books:
        src = source.get(book, {})
        loc = local.get(book, {})
        if not loc:
            status = "NO_LOCAL_BASELINE"
            missing = sorted(src)
            extra = []
            mismatches = []
            exact = 0
            whitespace_only = 0
        else:
            src_keys, loc_keys = set(src), set(loc)
            missing = sorted(src_keys - loc_keys, key=lambda x:(int(x[0]), int(x[1])))
            extra = sorted(loc_keys - src_keys, key=lambda x:(int(x[0]), int(x[1])))
            mismatches = []
            exact = 0
            whitespace_only = 0
            for key in sorted(src_keys & loc_keys, key=lambda x:(int(x[0]), int(x[1]))):
                if compare_key(src[key]) == compare_key(loc[key]):
                    exact += 1
                    if clean_text(src[key]) != clean_text(loc[key]):
                        whitespace_only += 1
                else:
                    mismatches.append({"chapter":int(key[0]),"verse":key[1],"source_text":src[key],"local_text":loc[key]})
            status = "PASS" if not missing and not extra and not mismatches else "DIFFERENCES_FOUND"
        per_book[book] = {
            "status":status,
            "source_chapter_files":source_file_counts.get(book,0),
            "source_verse_records":len(src),
            "local_verse_records":len(loc),
            "exact_character_matches_ignoring_whitespace":exact,
            "whitespace_only_differences":whitespace_only,
            "source_keys_missing_locally":len(missing),
            "local_keys_not_in_source":len(extra),
            "text_mismatch_count":len(mismatches),
            "missing_source_keys_sample":[{"chapter":int(ch),"verse":v} for ch,v in missing[:100]],
            "extra_local_keys_sample":[{"chapter":int(ch),"verse":v} for ch,v in extra[:100]],
            "text_mismatches_sample":mismatches[:25]
        }
    compared = [x for x in per_book.values() if x["status"] != "NO_LOCAL_BASELINE"]
    result = {
        "audit_date":"2026-12-03",
        "edition_id":"COP-BOHAIRIC-UNIFIED",
        "source_release":"Coptic SCRIPTORIUM v6.3.0",
        "source_commit":"d6332e37c7f92c737f51deb4f6e7ee872bfd603f",
        "comparison_method":"Compare NFC-normalized Unicode character sequences after removing whitespace and only source <m> markup; do not rewrite either source.",
        "source_parse_modes":dict(source_parse_modes),
        "local_book_count":len(local),
        "source_book_count":len(source),
        "books_with_local_baseline":len(compared),
        "books_passed":sum(x["status"]=="PASS" for x in compared),
        "books_with_differences":sum(x["status"]=="DIFFERENCES_FOUND" for x in compared),
        "books_without_local_baseline":sum(x["status"]=="NO_LOCAL_BASELINE" for x in per_book.values()),
        "total_source_verse_records":sum(len(x) for x in source.values()),
        "total_local_verse_records":sum(len(x) for x in local.values()),
        "active_local_files":{book:files for book,files in ACTIVE_LOCAL_FILES.items()},
        "total_exact_character_matches":sum(x["exact_character_matches_ignoring_whitespace"] for x in compared),
        "total_text_mismatches":sum(x["text_mismatch_count"] for x in compared),
        "total_source_keys_missing_locally":sum(x["source_keys_missing_locally"] for x in compared),
        "total_local_keys_not_in_source":sum(x["local_keys_not_in_source"] for x in compared),
        "per_book":per_book,
        "decision":"Comparison only. No local text is modified or imported."
    }
    OUT.parent.mkdir(parents=True,exist_ok=True)
    OUT.write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    lines=["# Local Bohairic OT corpus comparison against Coptic SCRIPTORIUM v6.3.0","","Pinned commit: d6332e37c7f92c737f51deb4f6e7ee872bfd603f","","Method: compare NFC-normalized Unicode character sequences after removing whitespace and only source <m> markup. No source text is modified.","","## Summary","","- Local books: "+str(result["local_book_count"]),
            "- Active reader files: "+str(sum(len(files) for files in ACTIVE_LOCAL_FILES.values())),
            "- Books with local baseline: "+str(result["books_with_local_baseline"]),
            "- Books passed: "+str(result["books_passed"]),
            "- Books with differences: "+str(result["books_with_differences"]),
            "- Books without local baseline: "+str(result["books_without_local_baseline"]),
            "- Source verse records: "+str(result["total_source_verse_records"]),
            "- Local verse records: "+str(result["total_local_verse_records"]),
            "- Exact character matches: "+str(result["total_exact_character_matches"]),
            "- Text mismatches: "+str(result["total_text_mismatches"]),
            "- Source keys missing locally: "+str(result["total_source_keys_missing_locally"]),
            "- Local keys not in source: "+str(result["total_local_keys_not_in_source"]),
            "","| Book | Status | Source rows | Local rows | Exact | Missing | Extra | Text mismatches |","|---|---|---:|---:|---:|---:|---:|---:|"]
    for book,x in per_book.items():
        lines.append("| "+book+" | "+x["status"]+" | "+str(x["source_verse_records"])+" | "+str(x["local_verse_records"])+" | "+str(x["exact_character_matches_ignoring_whitespace"])+" | "+str(x["source_keys_missing_locally"])+" | "+str(x["local_keys_not_in_source"])+" | "+str(x["text_mismatch_count"])+" |")
    lines += ["","","No local text is rewritten by this comparison. A missing local baseline is not treated as a text mismatch.",""]
    MD.write_text("\n".join(lines),encoding="utf-8")
    print(json.dumps(result,ensure_ascii=False,indent=2))

if __name__ == "__main__":
    main()
