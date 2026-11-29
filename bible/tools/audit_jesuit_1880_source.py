#!/usr/bin/env python3
"""Metadata-only audit of the public-domain Jesuit Arabic Bible linked by DBS.

The audit never saves or prints scripture verse text.
"""
from __future__ import annotations
import argparse, concurrent.futures, json, re, time
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlparse
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

BASE = "https://arabchurch.com/ArabicBible/jab/"
HOME = BASE
DBS_RECORD = "https://arc.dbs.org/data/scripture/ARBRCV/index.html"
BOOK_LINK = re.compile(r"^/ArabicBible/jab/([^/]+)/1/?$")
CHAPTER_LINK = re.compile(r"^/ArabicBible/jab/([^/]+)/(\d+)/?$")
VERSE_LINE = re.compile(r"^\s*(\d+)\s*\.\s*(.+)$")

class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.links=[]
        self.items=[]
        self._li_depth=0
        self._li_text=[]
    def handle_starttag(self, tag, attrs):
        attrs=dict(attrs)
        if tag.lower()=="a" and attrs.get("href"):
            self.links.append((attrs["href"], ""))
        if tag.lower()=="li":
            if self._li_depth==0:self._li_text=[]
            self._li_depth+=1
    def handle_data(self, data):
        if self.links and self.links[-1][1]=="":
            self.links[-1]=(self.links[-1][0],data.strip())
        if self._li_depth:self._li_text.append(data)
    def handle_endtag(self, tag):
        if tag.lower()=="li" and self._li_depth:
            self._li_depth-=1
            if self._li_depth==0:
                text=" ".join(" ".join(self._li_text).split())
                match=VERSE_LINE.match(text)
                if match and match.group(2).strip():
                    self.items.append(int(match.group(1)))
                self._li_text=[]

def fetch(url: str) -> str:
    request=Request(url,headers={"User-Agent":"Mozilla/5.0 (compatible; RehlaBibleSourceAudit/1.0; +non-commercial personal Bible reader)","Accept":"text/html"})
    last_error=None
    for attempt in range(2):
        try:
            with urlopen(request,timeout=25) as response:
                if response.status!=200:raise RuntimeError(f"HTTP {response.status}: {url}")
                body=response.read()
            time.sleep(0.25)
            return body.decode("utf-8","replace")
        except HTTPError as exc:
            last_error=exc
            if exc.code not in (429,500,502,503,504) or attempt==1:raise
        except (URLError,TimeoutError,ConnectionError) as exc:
            last_error=exc
            if attempt==1:raise
        time.sleep(1.0*(attempt+1))
    raise RuntimeError(f"Failed to fetch {url}: {last_error}")

def check_robots():
    try:
        robots=fetch("https://arabchurch.com/robots.txt")
    except HTTPError as exc:
        if exc.code==404:
            return
        raise
    active=False
    for raw in robots.splitlines():
        line=raw.strip()
        if line.lower().startswith("user-agent:"):
            active=line.split(":",1)[1].strip() in ("*","RehlaBibleSourceAudit")
        elif active and line.lower().startswith("disallow:"):
            path=line.split(":",1)[1].strip()
            if path and (path=="/ArabicBible/" or path.startswith("/ArabicBible/jab")):
                raise RuntimeError(f"robots.txt disallows the Bible reader path: {path}")

def parse_page(html: str) -> PageParser:
    parser=PageParser();parser.feed(html);return parser

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("--output",type=Path,required=True)
    args=ap.parse_args()
    args.output.mkdir(parents=True,exist_ok=True)
    check_robots()
    home_html=fetch(HOME)
    home=parse_page(home_html)
    books={}
    for href,label in home.links:
        path=urlparse(urljoin(HOME,href)).path
        match=BOOK_LINK.match(path)
        if match:
            slug=match.group(1)
            books.setdefault(slug,{"slug":slug,"name":label or slug})
    if not books:raise RuntimeError("No book links found on Jesuit Bible home page")
    if len(books)!=66:raise RuntimeError(f"Expected the visible 66-book reader, found {len(books)}")
    def inspect_book(item):
        slug,meta=item
        chapter_url=urljoin(BASE,f"{slug}/1")
        try:
            html=fetch(chapter_url)
        except Exception as exc:
            raise RuntimeError(f"Failed to inspect {slug}/1: {exc}") from exc
        page=parse_page(html)
        chapters=set()
        for href,_ in page.links:
            path=urlparse(urljoin(chapter_url,href)).path
            match=CHAPTER_LINK.match(path)
            if match and match.group(1)==slug and int(match.group(2))>0:chapters.add(int(match.group(2)))
        verses=sorted(set(page.items))
        if not chapters:chapters={1}
        if not verses:raise RuntimeError(f"No verse items found for {slug} chapter 1")
        return slug,{"name":meta["name"],"chapter_count":len(chapters),"first_chapter_verse_count":len(verses),"chapter_ids":sorted(chapters)}
    results={}
    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
        futures=[pool.submit(inspect_book,item) for item in books.items()]
        for future in concurrent.futures.as_completed(futures):
            try:
                slug,meta=future.result()
                results[slug]=meta
            except Exception as exc:
                results[f"FAILED_{len(results)+1}"]={"error":str(exc)}
    successful_books={k:v for k,v in results.items() if "chapter_count" in v}
    failed_books={k:v for k,v in results.items() if "error" in v}
    chapter_total=sum(v["chapter_count"] for v in successful_books.values())
    if len(successful_books)<60:
        raise RuntimeError(f"Too few book pages audited successfully: {len(successful_books)} of {len(books)}")
    report={
        "translation_id":"AR-JESUIT-1880",
        "title":"Revised Catholic · الترجمة الكاثوليكية المجددة",
        "translation":"Jesuit Catholic Arabic Bible completed at Beirut in 1880; edited by Augustin Rodet with Ibrahim al-Yaziji; revision listed as 1988",
        "publisher_source":"Arab Church reader linked from Digital Bible Society",
        "dbs_record":DBS_RECORD,
        "reader_source":HOME,
        "copyright_status":"Public Domain (DBS record)",
        "visible_book_count":len(books),
        "successfully_audited_book_count":len(successful_books),
        "failed_book_count":len(failed_books),
        "chapter_count":chapter_total,
        "books":dict(sorted(successful_books.items())),
        "failed_books":list(failed_books.values()),
        "deuterocanonical_status":"The linked Arab Church reader visibly exposes 66 books only; do not assume the Deuterocanonical books are present in this digital reader.",
        "status":"METADATA_AUDIT_ONLY_NO_SCRIPTURE_TEXT_EXPORTED" if not failed_books else "PARTIAL_METADATA_AUDIT_NO_SCRIPTURE_TEXT_EXPORTED",
    }
    out=args.output/"jesuit-1880-source-audit.json"
    out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps({k:report[k] for k in ("translation_id","visible_book_count","chapter_count","deuterocanonical_status","status")},ensure_ascii=False))

if __name__=="__main__":main()
