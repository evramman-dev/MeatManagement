#!/usr/bin/env python3
"""Prepare English Bible corpora from eBible.org USFM archives."""
from __future__ import annotations
import argparse, gzip, hashlib, json, re, urllib.request, zipfile
from collections import defaultdict
from pathlib import Path

SOURCES = {
    "EN-ASV-1901": {"edition":"American Standard Version 1901","abbreviation":"ASV","url":"https://ebible.org/Scriptures/eng-asv_usfm.zip","license":"Public Domain","scope":"66 books","minimum_books":66},
    "EN-DBY-1884": {"edition":"Darby Translation 1884","abbreviation":"DBY","url":"https://ebible.org/Scriptures/engDBY_usfm.zip","license":"Public Domain","scope":"66 books","minimum_books":66},
    "EN-DRA-1899": {"edition":"Douay-Rheims American Edition 1899","abbreviation":"DRA","url":"https://ebible.org/Scriptures/engDRA_usfm.zip","license":"Public Domain","scope":"73 books including the seven Deuterocanonical books","minimum_books":73},
    "EN-GNV-1599": {"edition":"Geneva Bible 1599","abbreviation":"GNV","url":"https://ebible.org/Scriptures/enggnv_usfm.zip","license":"Public Domain","scope":"66 books","minimum_books":66},
    "EN-YLT-1898": {"edition":"Young's Literal Translation 1898","abbreviation":"YLT","url":"https://ebible.org/Scriptures/engylt_usfm.zip","license":"Public Domain","scope":"66 books","minimum_books":66},
    "EN-BSB-2020": {"edition":"Berean Standard Bible","abbreviation":"BSB","url":"https://ebible.org/Scriptures/engbsb_usfm.zip","license":"Public Domain dedication by BSB Publishing (2023)","scope":"66 books","minimum_books":66},
    "EN-MSB-2024": {"edition":"Majority Standard Bible (2024)","abbreviation":"MSB","url":"https://ebible.org/Scriptures/engmsb_usfm.zip","license":"Public Domain dedication by the Berean Bible Translation Committee","scope":"66 books","minimum_books":66},
    "EN-KJVD-1769": {"edition":"King James Version 1769 with Apocrypha","abbreviation":"KJVD","url":"https://ebible.org/Scriptures/eng-kjv_usfm.zip","license":"Public Domain outside the United Kingdom; UK printing/import restrictions noted by eBible.org","scope":"66 books plus Apocrypha/Deuterocanon and additional books","minimum_books":70},
    "EN-WEBBE-2025": {"edition":"World English Bible British Edition with Deuterocanon","abbreviation":"WEBBE","url":"https://ebible.org/Scriptures/eng-webbe_usfm.zip","license":"Public Domain; World English Bible is a trademark","scope":"Bible with Deuterocanon and additional books","minimum_books":73},
}
STANDARD_BOOKS = {
    "GEN","EXO","LEV","NUM","DEU","JOS","JDG","RUT","1SA","2SA","1KI","2KI",
    "1CH","2CH","EZR","NEH","EST","JOB","PSA","PRO","ECC","SNG","ISA","JER",
    "LAM","EZK","DAN","HOS","JOL","AMO","OBA","JON","MIC","NAM","HAB","ZEP",
    "HAG","ZEC","MAL","MAT","MRK","LUK","JHN","ACT","ROM","1CO","2CO","GAL",
    "EPH","PHP","COL","1TH","2TH","1TI","2TI","TIT","PHM","HEB","JAS","1PE",
    "2PE","1JN","2JN","3JN","JUD","REV",
}
ADDITIONAL_BOOKS={"TOB","JDT","ESG","DAG","WIS","SIR","BAR","LJE","1MA","2MA","3MA","4MA","1ES","2ES","MAN","SUS","BEL","PS2"}
ALLOWED_BOOKS=STANDARD_BOOKS|ADDITIONAL_BOOKS
BOUNDARY=re.compile(r"\\(id|c|v)\s+([^\s]+)")
FOOTNOTE=re.compile(r"\\(?:f|x)\s.*?\\(?:f|x)\*",re.S)
MARKER=re.compile(r"\\\+?[A-Za-z][A-Za-z0-9]*\*?")
WORD_SPAN=re.compile(r"\\\+?w\s+([^|\\]+)(?:\|[^\\]*)?\\\+?w\*")
SPACE=re.compile(r"\s+")

def clean_verse(value:str)->str:
    value=WORD_SPAN.sub(lambda m:m.group(1),value)
    value=FOOTNOTE.sub(" ",value)
    value=re.sub(r"\|[^\s]+","",value)
    value=MARKER.sub(" ",value)
    value=value.replace("~"," ").replace("//"," ")
    return SPACE.sub(" ",value).strip()

def parse_usfm(raw:str,translation_id:str,edition:str):
    matches=list(BOUNDARY.finditer(raw));book=None;chapter=None;rows=[]
    for index,match in enumerate(matches):
        marker,value=match.group(1),match.group(2)
        body=raw[match.end():matches[index+1].start() if index+1<len(matches) else len(raw)]
        if marker=="id": book=value.upper()
        elif marker=="c":
            try: chapter=int(value)
            except ValueError: chapter=None
        elif marker=="v" and book and chapter is not None and book in ALLOWED_BOOKS:
            text=clean_verse(body)
            if text:
                rows.append({"translation_id":translation_id,"edition":edition,"book_id":book,"chapter":chapter,"verse":value,"text":text})
    return book,rows

def download(url:str,destination:Path)->str:
    request=urllib.request.Request(url,headers={"User-Agent":"RehlaBibleCorpusPrep/1.0"})
    digest=hashlib.sha256()
    with urllib.request.urlopen(request,timeout=90) as response,destination.open("wb") as out:
        while True:
            block=response.read(1024*1024)
            if not block: break
            digest.update(block);out.write(block)
    return digest.hexdigest()

def prepare(translation_id:str,output_dir:Path):
    source=SOURCES[translation_id]
    work_dir=output_dir/"source_zips";work_dir.mkdir(parents=True,exist_ok=True)
    archive_path=work_dir/(translation_id.lower()+"_usfm.zip")
    source_sha256=download(source["url"],archive_path)
    rows=[];book_counts=defaultdict(lambda:{"chapters":set(),"verses":0})
    with zipfile.ZipFile(archive_path) as archive:
        names=sorted(n for n in archive.namelist() if n.lower().endswith((".sfm",".usfm")))
        if not names: raise RuntimeError(f"No USFM files found in {archive_path}")
        for name in names:
            raw=archive.read(name).decode("utf-8-sig",errors="replace")
            _,book_rows=parse_usfm(raw,translation_id,source["edition"])
            rows.extend(book_rows)
            for row in book_rows:
                book_counts[row["book_id"]]["chapters"].add(row["chapter"])
                book_counts[row["book_id"]]["verses"]+=1
    if not rows: raise RuntimeError(f"No verse records parsed for {translation_id}")
    keys=[(r["book_id"],r["chapter"],r["verse"]) for r in rows]
    if len(keys)!=len(set(keys)): raise RuntimeError(f"Duplicate source verse keys in {translation_id}")
    present=sorted(book_counts)
    if len(present)<source["minimum_books"]: raise RuntimeError(f"{translation_id}: expected at least {source['minimum_books']} books, found {len(present)}")
    missing=sorted(STANDARD_BOOKS-set(present))
    if missing: raise RuntimeError(f"{translation_id}: missing standard books: {missing}")
    output_dir.mkdir(parents=True,exist_ok=True)
    jsonl_path=output_dir/(translation_id.lower()+".jsonl.gz")
    with jsonl_path.open("wb") as raw_out:
        with gzip.GzipFile(fileobj=raw_out,mode="wb",compresslevel=9,mtime=0) as out:
            for row in rows: out.write((json.dumps(row,ensure_ascii=False)+"\n").encode("utf-8"))
    report={
        "translation_id":translation_id,"edition":source["edition"],"abbreviation":source["abbreviation"],
        "source_url":source["url"],"license":source["license"],"source_scope":source["scope"],
        "source_zip_sha256":source_sha256,"record_count":len(rows),"book_count":len(present),
        "standard_66_book_set_complete":True,"additional_books_present":sorted(set(present)-STANDARD_BOOKS),
        "book_coverage":{book:{"chapter_count":len(v["chapters"]),"verse_record_count":v["verses"]} for book,v in sorted(book_counts.items())},
        "output_file":jsonl_path.name,"status":"SOURCE_PARSED_QA_PASSED",
    }
    audit_path=output_dir/(translation_id.lower()+"_audit.json")
    audit_path.write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps({"translation_id":translation_id,"records":len(rows),"books":len(present),"additional_books":report["additional_books_present"],"jsonl_gz":str(jsonl_path),"audit":str(audit_path),"source_zip_sha256":source_sha256},ensure_ascii=False))

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output-dir",type=Path,default=Path("bible-import-output"))
    parser.add_argument("--translation",choices=["all",*SOURCES.keys()],default="all")
    args=parser.parse_args()
    selected=list(SOURCES) if args.translation=="all" else [args.translation]
    for translation_id in selected: prepare(translation_id,args.output_dir)

if __name__=="__main__": main()
