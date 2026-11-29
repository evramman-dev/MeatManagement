#!/usr/bin/env python3
"""Audit the unchanged Open.Bible Good News Arabic 2025 USX archive.

Only aggregate metadata is written. Scripture text is never emitted or retained.
"""
from __future__ import annotations
import argparse, hashlib, json, urllib.request, zipfile
from collections import defaultdict
from pathlib import Path
from xml.etree import ElementTree as ET

SOURCE = "https://api.open.bible/artifactContent/7743f7d9-6219-4069-bc63-3589d2d141e2"

def download(path: Path) -> str:
    request = urllib.request.Request(SOURCE, headers={"User-Agent": "RehlaBibleSourceAudit/1.0"})
    digest = hashlib.sha256()
    with urllib.request.urlopen(request, timeout=180) as response, path.open("wb") as out:
        while True:
            block = response.read(1024 * 1024)
            if not block:
                break
            digest.update(block)
            out.write(block)
    return digest.hexdigest()

def local(tag: str) -> str:
    return tag.rsplit("}", 1)[-1]

def audit_archive(archive_path: Path) -> dict:
    books = {}
    usx_files = []
    with zipfile.ZipFile(archive_path) as archive:
        names = sorted(n for n in archive.namelist() if n.lower().endswith(".usx"))
        if not names:
            raise RuntimeError("No USX files found in source package")
        for name in names:
            root = ET.fromstring(archive.read(name))
            book_code = None
            chapter = None
            chapter_verses = defaultdict(set)
            for node in root.iter():
                tag = local(node.tag)
                if tag == "book":
                    book_code = node.attrib.get("code") or book_code
                elif tag == "chapter":
                    raw = node.attrib.get("number", "")
                    try:
                        chapter = int(raw)
                    except ValueError:
                        chapter = None
                elif tag == "verse" and chapter is not None:
                    verse = node.attrib.get("number", "").strip()
                    if verse:
                        chapter_verses[chapter].add(verse)
            if not book_code:
                raise RuntimeError(f"USX book code missing in {name}")
            if book_code in books:
                raise RuntimeError(f"Duplicate USX book code: {book_code}")
            verse_total = sum(len(v) for v in chapter_verses.values())
            books[book_code] = {
                "source_file": Path(name).name,
                "chapter_count": len(chapter_verses),
                "verse_marker_count": verse_total,
                "chapters": {str(k): len(v) for k, v in sorted(chapter_verses.items())},
            }
            usx_files.append(Path(name).name)
    return {
        "translation_id": "AR-GNA-2025",
        "edition": "Good News Arabic 2025 (GNADC 25)",
        "publisher": "Bible Society in Lebanon",
        "source": SOURCE,
        "license": "CC BY-NC-ND",
        "archive_sha256": hashlib.sha256(archive_path.read_bytes()).hexdigest(),
        "usx_file_count": len(usx_files),
        "book_count": len(books),
        "book_ids": sorted(books),
        "books": books,
        "verse_marker_count": sum(v["verse_marker_count"] for v in books.values()),
        "chapter_marker_count": sum(v["chapter_count"] for v in books.values()),
        "status": "METADATA_AUDIT_ONLY_NO_SCRIPTURE_TEXT_EXPORTED",
    }

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    archive = args.output / "gna-2025-original-source.zip"
    sha = download(archive)
    result = audit_archive(archive)
    result["download_sha256"] = sha
    report = args.output / "gna-2025-source-audit.json"
    report.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    archive.unlink()
    print(json.dumps({k: result[k] for k in ("translation_id", "book_count", "book_ids", "chapter_marker_count", "verse_marker_count", "status")}, ensure_ascii=False))

if __name__ == "__main__":
    main()
