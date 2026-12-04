#!/usr/bin/env python3
"""Read-only St George Bohairic chapter extractor; preserves decoded text order."""
from __future__ import annotations
from html.parser import HTMLParser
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
    verses = [row for row in all_rows if row["verse"] >= 1]
    numbers = [row["verse"] for row in verses]
    if len(numbers) != len(set(numbers)):
        raise ValueError(f"Duplicate verse numbers in {source_url}: {numbers}")
    if not verses:
        raise ValueError(f"No Coptic verse text extracted: {source_url}")
    return {
        "book_slug": metadata.get("book_slug"),
        "chapter": int(metadata.get("chapter")),
        "book_name_ar": metadata.get("book_name_ar"),
        "book_name_cop": metadata.get("book_name_cop"),
        "source_heading_rows": heading_rows,
        "verses": verses,
        "missing_verses_between_observed": [
            n for n in range(numbers[0], numbers[-1] + 1) if n not in set(numbers)
        ],
        "source_url": source_url,
    }

def extract_chapter_url(url: str) -> dict:
    return extract_chapter(fetch(url), url)

def main():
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
