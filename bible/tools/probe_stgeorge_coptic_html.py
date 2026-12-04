#!/usr/bin/env python3
"""Inspect St George Coptic Bible markup without importing or changing text."""
from html.parser import HTMLParser
from urllib.request import Request, urlopen
import re

PAGES = {
    "psalm_1": "https://stgeorgesaman.com/coptic/coptic-bible/psalms_1/",
    "psalm_151": "https://stgeorgesaman.com/coptic/coptic-bible/psalms_151/",
    "genesis_1": "https://stgeorgesaman.com/coptic/coptic-bible/genesis_1/",
    "matthew_1": "https://stgeorgesaman.com/coptic/coptic-bible/matthew_1/",
}
COP = re.compile(r"[\u2C80-\u2CFF]")
VOID = {"area","base","br","col","embed","hr","img","input","link","meta","param","source","track","wbr"}

class Links(HTMLParser):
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
            self.links.append({"href": self.current["href"], "text": self.current["text"].strip()})
            self.current = None

class Probe(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.stack = []
        self.hits = []
        self.trace = []
        self.row_depth = 0
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "div" and str(attrs.get("id", "")).startswith("verse-"):
            self.row_depth = 1
        elif self.row_depth:
            self.row_depth += 1
        if self.row_depth:
            self.trace.append(("START", tag, {k:v for k,v in attrs.items() if k in ("id","class","dir","lang")}))
        if tag not in VOID:
            self.stack.append((tag, attrs))
        self._record("")
    def handle_startendtag(self, tag, attrs):
        self._record("")
    def handle_endtag(self, tag):
        if self.row_depth:
            self.trace.append(("END", tag, {}))
            self.row_depth -= 1
        for i in range(len(self.stack)-1, -1, -1):
            if self.stack[i][0] == tag:
                del self.stack[i:]
                break
    def handle_data(self, data):
        self._record(data)
    def _record(self, data):
        if not data or not COP.search(data):
            return
        chain = []
        for tag, attrs in self.stack[-6:]:
            clean = {k:v for k,v in attrs.items() if k in ("id","class","dir","lang","data-verse","data-chapter")}
            chain.append({"tag":tag,"attrs":clean})
        self.hits.append({"text":data.strip()[:180],"ancestors":chain})
        if self.row_depth:
            self.trace.append(("TEXT", data.strip()[:180], {}))

def main():
    index_req = Request("https://stgeorgesaman.com/coptic/coptic-bible/", headers={"User-Agent":"Mozilla/5.0 RehlaCorpusResearch/1.0"})
    with urlopen(index_req, timeout=45) as response:
        index_html = response.read().decode("utf-8", "replace")
    links = Links()
    links.feed(index_html)
    bible_links, seen = [], set()
    for item in links.links:
        href = item["href"]
        if "/coptic/coptic-bible/" not in href:
            continue
        absolute = href if href.startswith("http") else "https://stgeorgesaman.com" + href
        if absolute in seen:
            continue
        seen.add(absolute)
        bible_links.append({"href": absolute, "text": item["text"]})
    chapter_groups = {}
    for item in bible_links:
        match = re.search(r"/coptic-bible/(.+)_([0-9]+)/?$", item["href"])
        if not match:
            continue
        slug, chapter = match.group(1), int(match.group(2))
        chapter_groups[slug] = max(chapter_groups.get(slug, 0), chapter)
    print("INDEX_LINK_COUNT", len(bible_links))
    print("BOOK_SLUG_COUNT", len(chapter_groups))
    print("CHAPTER_PAGE_COUNT", sum(chapter_groups.values()))
    for slug, chapters in sorted(chapter_groups.items()):
        print("BOOK_CHAPTERS", slug, chapters)
    non_chapter = {}
    for item in bible_links:
        path = item["href"].split("?", 1)[0].rstrip("/")
        prefix = "https://stgeorgesaman.com/coptic/coptic-bible/"
        if not path.startswith(prefix):
            continue
        leaf = path[len(prefix):]
        if not re.fullmatch(r".+_[0-9]+", leaf):
            non_chapter.setdefault(path, item["text"])
    for href, label in sorted(non_chapter.items()):
        print("NON_CHAPTER_LINK", href, label)

    for name, url in PAGES.items():
        req = Request(url, headers={"User-Agent":"Mozilla/5.0 RehlaCorpusResearch/1.0"})
        with urlopen(req, timeout=45) as response:
            raw = response.read().decode("utf-8", "replace")
            status = response.status
        parser = Probe()
        parser.feed(raw)
        print(f"PAGE {name} status={status} bytes={len(raw.encode('utf-8'))} coptic_hits={len(parser.hits)}")
        for hit in parser.hits[:10]:
            if any(a["attrs"].get("class", "").find("col-coptic") >= 0 for a in hit["ancestors"]):
                print("HIT", hit)
        for event in parser.trace[:80]:
            print("ROW", event)
        print("END_PAGE", name)

if __name__ == "__main__":
    main()
