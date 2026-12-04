#!/usr/bin/env python3
"""Read-only St George Bohairic chapter extractor; preserves decoded text order."""
from __future__ import annotations
from html.parser import HTMLParser
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import argparse
import unicodedata
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError
from urllib.parse import urljoin, urlparse
import json
import re
import time

BASE = "https://stgeorgesaman.com/coptic/coptic-bible/"
VERSE_ID = re.compile(r"^verse-(\d+)$")
CHAPTER_DATA = re.compile(r"window\.SGS_BIBLE_CHAPTER\s*=\s*(\{.*?\})\s*;", re.S)
COPTIC = re.compile(r"[\u2C80-\u2CFF]")

TARGET_BOOK_CHAPTERS = {
    "matthew": 28, "mark": 16, "luke": 24, "john": 21, "acts": 28,
    "romans": 16, "1_corinthians": 16, "2_corinthians": 13, "galatians": 6,
    "ephesians": 6, "philippians": 4, "colossians": 4,
    "1_thessalonians": 5, "2_thessalonians": 3, "1_timothy": 6,
    "2_timothy": 4, "titus": 3, "philemon": 1, "hebrews": 13,
    "james": 5, "1_peter": 5, "2_peter": 3, "1_john": 5,
    "2_john": 1, "3_john": 1, "jude": 1, "revelation": 22,
    "psalms": 151,
}


class AnchorParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.links = []
        self.current = None
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "a" and attrs.get("href"):
            self.current = {"href": attrs["href"], "text": ""}
    def handle_data(self, data):
        if self.current is not None:
            self.current["text"] += data
    def handle_endtag(self, tag):
        if tag == "a" and self.current is not None:
            self.links.append(self.current)
            self.current = None

def discover_chapters(index_html: str) -> list[dict]:
    parser = AnchorParser()
    parser.feed(index_html)
    chapters = {}
    for link in parser.links:
        absolute = urljoin(BASE, link["href"])
        parsed = urlparse(absolute)
        path = parsed.path.rstrip("/")
        base = urlparse(BASE)
        prefix = base.path.rstrip("/")
        if parsed.netloc != base.netloc or not path.startswith(prefix + "/"):
            continue
        slug_chapter = path[len(prefix) + 1:]
        match = re.fullmatch(r"(.+)_([0-9]+)", slug_chapter)
        if not match:
            continue
        slug, chapter = match.group(1), int(match.group(2))
        chapters[(slug, chapter)] = absolute
    return [
        {"book_slug": slug, "chapter": chapter, "source_url": url}
        for (slug, chapter), url in sorted(chapters.items())
    ]

class ChapterParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []
        self.row = None
        self.row_depth = None
        self.coptic_col_depth = None
        self.text_depth = None
        self.verses = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        depth = len(self.stack) + 1
        match = VERSE_ID.match(str(attrs.get("id", ""))) if tag == "div" else None
        if match:
            if self.row is not None:
                raise ValueError("Nested verse row encountered")
            self.row = {"verse": int(match.group(1)), "parts": []}
            self.row_depth = depth
            self.coptic_col_depth = None
            self.text_depth = None
        classes = set(str(attrs.get("class", "")).split())
        if self.row is not None and tag == "div" and "col-coptic" in classes:
            self.coptic_col_depth = depth
        if self.row is not None and self.coptic_col_depth is not None and tag == "div" and "v-text" in classes:
            self.text_depth = depth
        if tag not in {"area","base","br","col","embed","hr","img","input","link","meta","param","source","track","wbr"}:
            self.stack.append((tag, depth))

    def handle_endtag(self, tag):
        depth = len(self.stack)
        if self.row is not None:
            if self.text_depth == depth and tag == "div":
                self.text_depth = None
            if self.coptic_col_depth == depth and tag == "div":
                self.coptic_col_depth = None
            if self.row_depth == depth and tag == "div":
                text = "".join(self.row["parts"]).strip()
                if text:
                    self.verses.append({"verse": self.row["verse"], "text": text})
                self.row = None
                self.row_depth = None
                self.coptic_col_depth = None
                self.text_depth = None
        for i in range(len(self.stack)-1, -1, -1):
            if self.stack[i][0] == tag:
                del self.stack[i:]
                break

    def handle_data(self, data):
        if self.row is not None and self.text_depth is not None:
            self.row["parts"].append(data)

def fetch(url: str, attempts: int = 4) -> str:
    last = None
    for attempt in range(attempts):
        try:
            request = Request(url, headers={"User-Agent": "Mozilla/5.0 RehlaBohairicCorpus/1.0"})
            with urlopen(request, timeout=50) as response:
                if response.status != 200:
                    raise RuntimeError(f"HTTP {response.status}: {url}")
                return response.read().decode("utf-8", "replace")
        except (HTTPError, URLError, TimeoutError, RuntimeError) as exc:
            last = exc
            if attempt + 1 < attempts:
                time.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"Could not fetch {url}: {last}")

def extract_chapter(html: str, source_url: str) -> dict:
    match = CHAPTER_DATA.search(html)
    if not match:
        raise ValueError(f"Missing SGS_BIBLE_CHAPTER metadata: {source_url}")
    metadata = json.loads(match.group(1))
    parser = ChapterParser()
    parser.feed(html)
    all_rows = sorted(parser.verses, key=lambda row: row["verse"])
    heading_rows = [row for row in all_rows if row["verse"] < 1]
    numbered_rows = [row for row in all_rows if row["verse"] >= 1]
    placeholder_rows = [
        row for row in numbered_rows
        if row["text"].strip() in {"-", "–", "—", "−", ".", "·", "•"}
    ]
    verses = [row for row in numbered_rows if row not in placeholder_rows]
    numbers = [row["verse"] for row in verses]
    if len(numbers) != len(set(numbers)):
        raise ValueError(f"Duplicate verse numbers in {source_url}: {numbers}")
    if not verses:
        raise ValueError(f"No Coptic verse text extracted: {source_url}")
    expected_range = range(1, max([row["verse"] for row in numbered_rows] or [0]) + 1)
    observed = set(numbers)
    missing = [n for n in expected_range if n not in observed]
    return {
        "book_slug": metadata.get("book_slug"),
        "chapter": int(metadata.get("chapter")),
        "book_name_ar": metadata.get("book_name_ar"),
        "book_name_cop": metadata.get("book_name_cop"),
        "source_heading_rows": heading_rows,
        "source_placeholder_rows": placeholder_rows,
        "verses": verses,
        "missing_verses_between_observed": missing,
        "source_url": source_url,
    }

def extract_chapter_url(url: str) -> dict:
    return extract_chapter(fetch(url), url)

def unicode_metrics(chapters: list[dict]) -> dict:
    text = "".join(row["text"] for chapter in chapters for row in chapter["verses"])
    marks = {}
    for char in text:
        if unicodedata.combining(char):
            key = f"U+{ord(char):04X}"
            marks[key] = marks.get(key, 0) + 1
    coptic_chars = [char for char in text if 0x2C80 <= ord(char) <= 0x2CFF]
    return {
        "coptic_character_count": len(coptic_chars),
        "coptic_uppercase_count": sum(char.isupper() for char in coptic_chars),
        "coptic_lowercase_count": sum(char.islower() for char in coptic_chars),
        "combining_mark_counts": dict(sorted(marks.items())),
        "U+0305_overline_count": text.count(chr(0x0305)),
        "U+0307_jinkim_count": text.count(chr(0x0307)),
        "U+2CF0_breathing_mark_count": text.count(chr(0x2CF0)),
        "U+2CF1_breathing_mark_count": text.count(chr(0x2CF1)),
    }

def scrape_target_corpus(workers: int = 3) -> dict:
    index_html = fetch(BASE)
    discovered = discover_chapters(index_html)
    lookup = {(row["book_slug"], row["chapter"]): row["source_url"] for row in discovered}
    expected_keys = [
        (book, chapter)
        for book, count in TARGET_BOOK_CHAPTERS.items()
        for chapter in range(1, count + 1)
    ]
    missing_pages = [
        {"book_slug": book, "chapter": chapter}
        for book, chapter in expected_keys if (book, chapter) not in lookup
    ]
    if missing_pages:
        raise RuntimeError(f"Source index is missing target chapter pages: {missing_pages[:30]}")

    def load_one(key):
        book, chapter = key
        result = extract_chapter_url(lookup[key])
        if result["book_slug"] != book or result["chapter"] != chapter:
            raise ValueError(f"Metadata mismatch for {book} {chapter}: {result['book_slug']} {result['chapter']}")
        return result

    with ThreadPoolExecutor(max_workers=max(1, workers)) as pool:
        chapters = list(pool.map(load_one, expected_keys))
    chapters.sort(key=lambda row: (row["book_slug"], row["chapter"]))
    gaps = [
        {"book_slug": row["book_slug"], "chapter": row["chapter"],
         "missing_verses": row["missing_verses_between_observed"]}
        for row in chapters if row["missing_verses_between_observed"]
    ]
    headings = [
        {"book_slug": row["book_slug"], "chapter": row["chapter"],
         "rows": row["source_heading_rows"]}
        for row in chapters if row["source_heading_rows"]
    ]
    placeholders = [
        {"book_slug": row["book_slug"], "chapter": row["chapter"],
         "rows": row["source_placeholder_rows"]}
        for row in chapters if row["source_placeholder_rows"]
    ]
    return {
        "schema_version": "1.0.0",
        "edition_id": "COP-BOHAIRIC-UNIFIED",
        "source": "St George Church, Nazlet El-Saman — Coptic Bible",
        "source_index_url": BASE,
        "scope": {"new_testament_books": 27, "new_testament_chapters": 260,
                  "psalms": 151, "total_books": 28, "total_chapters": len(chapters)},
        "text_policy": "Preserve source text and Unicode code-point order exactly; no normalization or transliteration.",
        "chapters": chapters,
        "audit": {
            "chapter_count": len(chapters),
            "verse_record_count": sum(len(row["verses"]) for row in chapters),
            "source_placeholder_count": sum(len(row["source_placeholder_rows"]) for row in chapters),
            "chapters_with_internal_verse_gaps": gaps,
            "chapters_with_source_placeholders": placeholders,
            "chapters_with_heading_rows": headings,
            "unicode": unicode_metrics(chapters),
        },
    }

def main():
    cli = argparse.ArgumentParser()
    cli.add_argument("--target-corpus", action="store_true")
    cli.add_argument("--output", default="/tmp/stgeorge-bohairic-nt-psalms.json")
    cli.add_argument("--workers", type=int, default=3)
    args = cli.parse_args()
    if args.target_corpus:
        corpus = scrape_target_corpus(args.workers)
        output = Path(args.output)
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(json.dumps(corpus, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        print(json.dumps({"output": str(output), "scope": corpus["scope"], "audit": corpus["audit"]}, ensure_ascii=False))
        return
    index_html = fetch(BASE)
    chapter_pages = discover_chapters(index_html)
    book_counts = {}
    for item in chapter_pages:
        book_counts[item["book_slug"]] = max(book_counts.get(item["book_slug"], 0), item["chapter"])
    print(json.dumps({
        "index_book_count": len(book_counts),
        "index_chapter_page_count": len(chapter_pages),
        "books": book_counts,
    }, ensure_ascii=False))
    samples = {
        "psalms_1": "psalms_1/",
        "psalms_151": "psalms_151/",
        "genesis_1": "genesis_1/",
        "matthew_1": "matthew_1/",
    }
    for label, path in samples.items():
        result = extract_chapter_url(urljoin(BASE, path))
        numbers = [row["verse"] for row in result["verses"]]
        print(json.dumps({
            "sample": label, "book_slug": result["book_slug"],
            "chapter": result["chapter"], "book_name_ar": result["book_name_ar"],
            "verse_count": len(numbers), "first_verse": numbers[0],
            "last_verse": numbers[-1], "heading_rows": result["source_heading_rows"], "missing": result["missing_verses_between_observed"],
            "first_coptic_text": result["verses"][0]["text"][:100],
            "source_url": result["source_url"],
        }, ensure_ascii=False))

if __name__ == "__main__":
    main()
