#!/usr/bin/env python3
"""Import the 66-book public-domain Jesuit Arabic reader as local JSONL gzip files.

Only validated complete chapter data is written into the local corpus.
"""
from __future__ import annotations
import argparse, concurrent.futures, gzip, hashlib, io, json, re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlparse

from audit_jesuit_1880_source import BASE, BOOK_LINK, CHAPTER_LINK, HOME, fetch, parse_page

BOOK_CODE_BY_SLUG = {
    "Genesis":"GEN","Exodus":"EXO","Leviticus":"LEV","Numbers":"NUM","Deuteronomy":"DEU",
    "Joshua":"JOS","Judges":"JDG","Ruth":"RUT","1Samuel":"1SA","2Samuel":"2SA",
    "1Kings":"1KI","2Kings":"2KI","1Chronicles":"1CH","2Chronicles":"2CH","Ezra":"EZR",
    "Nehemiah":"NEH","Esther":"EST","Job":"JOB","Psalms":"PSA","Proverbs":"PRO",
    "Ecclesiastes":"ECC","SongofSolomon":"SNG","Isaiah":"ISA","Jeremiah":"JER",
    "Lamentations":"LAM","Ezekiel":"EZK","Daniel":"DAN","Hosea":"HOS","Joel":"JOL",
    "Amos":"AMO","Obadiah":"OBA","Jonah":"JON","Micah":"MIC","Nahum":"NAM",
    "Habakkuk":"HAB","Zephaniah":"ZEP","Haggai":"HAG","Zechariah":"ZEC","Malachi":"MAL",
    "Matthew":"MAT","Mark":"MRK","Luke":"LUK","John":"JHN","Acts":"ACT","Romans":"ROM",
    "1Corinthians":"1CO","2Corinthians":"2CO","Galatians":"GAL","Ephesians":"EPH",
    "Philippians":"PHP","Colossians":"COL","1Thessalonians":"1TH","2Thessalonians":"2TH",
    "1Timothy":"1TI","2Timothy":"2TI","Titus":"TIT","Philemon":"PHM","Hebrews":"HEB",
    "James":"JAS","1Peter":"1PE","2Peter":"2PE","1John":"1JN","2John":"2JN",
    "3John":"3JN","Jude":"JUD","Revelation":"REV",
}
VERSE_LINE = re.compile(r"^\s*(\d+)\s*\.\s*(.+)$")

class VersePageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.links=[]
        self.verses=[]
        self._li_depth=0
        self._li_text=[]
    def handle_starttag(self,tag,attrs):
        attrs=dict(attrs)
        if tag.lower()=="a" and attrs.get("href"):
            self.links.append(attrs["href"])
        if tag.lower()=="li":
            if self._li_depth==0:self._li_text=[]
            self._li_depth+=1
    def handle_data(self,data):
        if self._li_depth:self._li_text.append(data)
    def handle_endtag(self,tag):
        if tag.lower()=="li" and self._li_depth:
            self._li_depth-=1
            if self._li_depth==0:
                text=" ".join(" ".join(self._li_text).split())
                match=VERSE_LINE.match(text)
                if match and match.group(2).strip():
                    self.verses.append((match.group(1),match.group(2).strip()))
                self._li_text=[]

def parse_verse_page(html:str)->VersePageParser:
    parser=VersePageParser();parser.feed(html);return parser

def discover_books():
    home=parse_page(fetch(HOME))
    books={}
    for href,label in home.links:
        path=urlparse(urljoin(HOME,href)).path
        match=BOOK_LINK.match(path)
        if match:
            slug=match.group(1)
            books.setdefault(slug,{"slug":slug,"name":label or slug})
    if len(books)!=66:
        raise RuntimeError(f"Expected 66 visible book links, found {len(books)}")
    if set(books)!=set(BOOK_CODE_BY_SLUG):
        missing=sorted(set(books)-set(BOOK_CODE_BY_SLUG))
        absent=sorted(set(BOOK_CODE_BY_SLUG)-set(books))
        raise RuntimeError(f"Book slug mapping mismatch; unmapped={missing}; absent={absent}")
    return books

def discover_book_chapters(item):
    slug,meta=item
    url=urljoin(BASE,f"{slug}/1")
    parser=parse_verse_page(fetch(url))
    chapters=set()
    for href in parser.links:
        path=urlparse(urljoin(url,href)).path
        match=CHAPTER_LINK.match(path)
        if match and match.group(1)==slug and int(match.group(2))>0:
            chapters.add(int(match.group(2)))
    verses=parser.verses
    if not chapters or not verses:
        raise RuntimeError(f"Missing chapter navigation or verse text for {slug}/1")
    return slug,{"name":meta["name"],"book_id":BOOK_CODE_BY_SLUG[slug],"chapter_ids":sorted(chapters),"first_chapter_verses":verses}

def scrape_chapter(task):
    slug,book_id,chapter,first_verses=task
    if chapter==1:
        verses=first_verses
    else:
        url=urljoin(BASE,f"{slug}/{chapter}")
        verses=parse_verse_page(fetch(url)).verses
    if not verses:
        raise RuntimeError(f"No verse text found for {slug}/{chapter}")
    seen=set()
    cleaned=[]
    for number,text in verses:
        if not number.isdigit():
            raise RuntimeError(f"Non-numeric verse marker {number} in {slug}/{chapter}")
        if number in seen:
            raise RuntimeError(f"Duplicate verse marker {number} in {slug}/{chapter}")
        seen.add(number)
        cleaned.append((number,text))
    return slug,book_id,chapter,cleaned

def write_gzip_jsonl(path:Path,rows:list[dict])->str:
    path.parent.mkdir(parents=True,exist_ok=True)
    with path.open("wb") as raw:
        with gzip.GzipFile(fileobj=raw,mode="wb",mtime=0) as gz:
            with io.TextIOWrapper(gz,encoding="utf-8",newline="\n") as out:
                for row in rows:
                    out.write(json.dumps(row,ensure_ascii=False,separators=(",",":"))+"\n")
    return hashlib.sha256(path.read_bytes()).hexdigest()

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("--data-dir",type=Path,required=True)
    args=ap.parse_args()
    data_dir=args.data_dir
    data_dir.mkdir(parents=True,exist_ok=True)
    books=discover_books()
    metadata={}
    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
        futures=[pool.submit(discover_book_chapters,item) for item in books.items()]
        for future in concurrent.futures.as_completed(futures):
            slug,meta=future.result();metadata[slug]=meta
    chapter_total=sum(len(v["chapter_ids"]) for v in metadata.values())
    if chapter_total!=1189:
        raise RuntimeError(f"Expected 1,189 chapters, found {chapter_total}")
    tasks=[]
    for slug,meta in metadata.items():
        for chapter in meta["chapter_ids"]:
            tasks.append((slug,meta["book_id"],chapter,meta["first_chapter_verses"] if chapter==1 else None))
    rows_by_book={code:[] for code in BOOK_CODE_BY_SLUG.values()}
    chapter_verse_counts={code:{} for code in BOOK_CODE_BY_SLUG.values()}
    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
        futures=[pool.submit(scrape_chapter,task) for task in tasks]
        completed=0
        for future in concurrent.futures.as_completed(futures):
            slug,book_id,chapter,verses=future.result()
            chapter_verse_counts[book_id][str(chapter)]=len(verses)
            for number,text in verses:
                rows_by_book[book_id].append({
                    "translation_id":"AR-JESUIT-1880",
                    "book_id":book_id,
                    "chapter":chapter,
                    "verse":number,
                    "text":text,
                })
            completed+=1
            if completed%100==0:print(f"Imported {completed}/{len(tasks)} chapters")
    verse_total=sum(len(rows) for rows in rows_by_book.values())
    if verse_total<30000:
        raise RuntimeError(f"Verse count unexpectedly low: {verse_total}")
    for code,rows in rows_by_book.items():
        rows.sort(key=lambda row:(row["chapter"],int(row["verse"])))
        if not rows:raise RuntimeError(f"Empty book corpus: {code}")
        if code=="GEN" and not any(r["chapter"]==1 and r["verse"]=="1" and "البدء" in r["text"] for r in rows):
            raise RuntimeError("Genesis 1:1 source sanity check failed")
        if code=="JHN" and not any(r["chapter"]==1 and r["verse"]=="1" and "الكلمة" in r["text"] for r in rows):
            raise RuntimeError("John 1:1 source sanity check failed")
        if code=="PSA" and not any(r["chapter"]==1 and r["verse"]=="1" and "طوبى" in r["text"] for r in rows):
            raise RuntimeError("Psalm 1:1 source sanity check failed")
    file_hashes={}
    for code,rows in rows_by_book.items():
        file_hashes[code]=write_gzip_jsonl(data_dir/f"{code}.jsonl.gz",rows)
    report={
        "translation_id":"AR-JESUIT-1880",
        "title":"الترجمة اليسوعية 1880",
        "source":"https://arabchurch.com/ArabicBible/jab/",
        "dbs_record":"https://arc.dbs.org/data/scripture/ARBRCV/index.html",
        "copyright_status":"Public Domain (Digital Bible Society record)",
        "edition":"Beirut 1880; revised 1988 per DBS record",
        "book_count":66,
        "chapter_count":chapter_total,
        "verse_count":verse_total,
        "books":{
            code:{
                "source_slug":slug,
                "source_name":meta["name"],
                "chapter_count":len(meta["chapter_ids"]),
                "verse_count":len(rows_by_book[code]),
                "chapters":dict(sorted(chapter_verse_counts[code].items(),key=lambda item:int(item[0]))),
            }
            for slug,meta in metadata.items()
            for code in [meta["book_id"]]
        },
        "file_sha256":file_hashes,
        "deuterocanonical_status":"Not exposed by the linked 66-book reader; kept separate from AR-DEUTERO-1877.",
        "status":"COMPLETE_66_BOOK_LOCAL_CORPUS",
    }
    (data_dir/"source-audit.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    readme="""# Jesuit Arabic Bible 1880

Source reader: https://arabchurch.com/ArabicBible/jab/
Digital Bible Society record: https://arc.dbs.org/data/scripture/ARBRCV/index.html

The Digital Bible Society record identifies the Jesuit Catholic Arabic Bible as completed in Beirut in 1880, edited by Augustin Rodet with Ibrahim al-Yaziji, revised in 1988, and Public Domain.

The linked digital reader exposes 66 books and 1,189 chapters. The downloaded text corpus follows that visible scope. It does not include the Deuterocanonical books. Those remain in the separate AR-DEUTERO-1877 translation and are not silently merged into this edition.

The local corpus stores verse text extracted from the public-domain reader pages as UTF-8 JSONL compressed per book. Source punctuation and Arabic diacritics are retained; HTML entities are decoded and layout whitespace is collapsed for display.
"""
    (data_dir/"README.md").write_text(readme,encoding="utf-8")
    print(json.dumps({"book_count":66,"chapter_count":chapter_total,"verse_count":verse_total,"status":report["status"]},ensure_ascii=False))

if __name__=="__main__":main()
