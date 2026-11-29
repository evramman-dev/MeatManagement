#!/usr/bin/env python3
"""Audit and optionally extract unchanged Open.Bible Good News Arabic 2025 USX files.\n\nExtracted USX payloads are copied byte-for-byte from the original archive.\n"""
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

def audit_archive(archive_path: Path, extract_dir: Path | None = None) -> dict:
    books = {}
    file_hashes = {}
    internal_titles = set()
    copyright_notices = set()
    if extract_dir:
        extract_dir.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(archive_path) as archive:
        names = sorted(n for n in archive.namelist() if n.lower().endswith(".usx"))
        if not names:
            raise RuntimeError("No USX files found in source package")
        for name in names:
            raw_bytes = archive.read(name)
            file_name = Path(name).name
            if file_name in file_hashes:
                raise RuntimeError(f"Duplicate USX filename: {file_name}")
            file_hashes[file_name] = hashlib.sha256(raw_bytes).hexdigest()
            root = ET.fromstring(raw_bytes)
            book_code = None
            book_title = ""
            copyrights = []
            chapter = None
            chapter_verses = defaultdict(set)
            for node in root.iter():
                tag = local(node.tag)
                if tag == "book":
                    book_code = node.attrib.get("code") or book_code
                    book_title = " ".join("".join(node.itertext()).split())
                elif tag == "para" and node.attrib.get("style") == "rem":
                    notice = " ".join("".join(node.itertext()).split())
                    if "©" in notice or "Copyright" in notice:
                        copyrights.append(notice)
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
            if extract_dir:
                (extract_dir / file_name).write_bytes(raw_bytes)
            internal_titles.add(book_title)
            copyright_notices.update(copyrights)
            books[book_code] = {
                "source_file": file_name,
                "internal_title": book_title,
                "copyright_notices": copyrights,
                "chapter_count": len(chapter_verses),
                "verse_marker_count": sum(len(v) for v in chapter_verses.values()),
                "chapters": {str(k): len(v) for k, v in sorted(chapter_verses.items())},
            }
    return {
        "translation_id": "AR-GNA-2025",
        "edition": "Good News Arabic 2025 (GNADC 25)",
        "publisher": "Bible Society in Lebanon",
        "source": SOURCE,
        "license": "CC BY-NC-ND",
        "archive_sha256": hashlib.sha256(archive_path.read_bytes()).hexdigest(),
        "archive_bytes": archive_path.stat().st_size,
        "usx_file_count": len(file_hashes),
        "book_count": len(books),
        "book_ids": sorted(books),
        "internal_titles": sorted(internal_titles),
        "copyright_notices": sorted(copyright_notices),
        "books": books,
        "file_sha256": dict(sorted(file_hashes.items())),
        "chapter_marker_count": sum(v["chapter_count"] for v in books.values()),
        "verse_marker_count": sum(v["verse_marker_count"] for v in books.values()),
        "status": "UNCHANGED_USX_SOURCE_FILES_METADATA_AUDITED",
    }

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--extract-dir", type=Path)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    archive = args.output / "gna-2025-original-source.zip"
    download_sha = download(archive)
    result = audit_archive(archive, args.extract_dir)
    result["download_sha256"] = download_sha
    report = args.output / "gna-2025-source-audit.json"
    report.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    archive.unlink()
    print(json.dumps({k: result[k] for k in ("translation_id", "book_count", "book_ids", "chapter_marker_count", "verse_marker_count", "status")}, ensure_ascii=False))

if __name__ == "__main__":
    main()
