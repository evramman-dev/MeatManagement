#!/usr/bin/env python3
"""Research-only OCR preparation for the public-domain Arabic 1870 supplement.

The output is a review artifact only. Nothing is written to the reader corpus.
"""
from __future__ import annotations

import hashlib
import json
import os
import shutil
import subprocess
import time
import urllib.request
from pathlib import Path

IDENTIFIER = "McGillLibrary-130091-5090"
PDF_URL = f"https://archive.org/download/{IDENTIFIER}/130091.pdf"
DJVU_TEXT_URL = f"https://archive.org/download/{IDENTIFIER}/{IDENTIFIER}_djvu.txt"
REVIEW_PAGES = [1, 2, 3, 4, 5, 10, 20, 50, 100, 150, 200, 250, 268]


def download(url: str, path: Path, max_bytes: int = 60 * 1024 * 1024) -> bool:
    """Download in bounded chunks and report progress instead of hanging silently."""
    request = urllib.request.Request(url, headers={"User-Agent": "RehlaBibleResearch/1.0"})
    started = time.monotonic()
    received = 0
    try:
        with urllib.request.urlopen(request, timeout=30) as response, path.open("wb") as output:
            expected = response.headers.get("Content-Length")
            expected_bytes = int(expected) if expected and expected.isdigit() else None
            if expected_bytes and expected_bytes > max_bytes:
                raise RuntimeError(f"Source exceeds size limit: {expected_bytes} bytes")
            print(
                f"Downloading {url} (expected {expected_bytes or 'unknown'} bytes)",
                flush=True,
            )
            while True:
                chunk = response.read(256 * 1024)
                if not chunk:
                    break
                received += len(chunk)
                if received > max_bytes:
                    raise RuntimeError(f"Download exceeded size limit: {max_bytes} bytes")
                output.write(chunk)
                if received % (1024 * 1024) < len(chunk):
                    print(
                        f"Download progress: {received:,} bytes in {time.monotonic() - started:.1f}s",
                        flush=True,
                    )
        elapsed = time.monotonic() - started
        print(f"Download complete: {received:,} bytes in {elapsed:.1f}s", flush=True)
        return path.exists() and path.stat().st_size > 1000
    except Exception as exc:
        print(f"Optional download unavailable: {url}: {exc}", flush=True)
        path.unlink(missing_ok=True)
        return False


def run(*args: str) -> str:
    try:
        return subprocess.check_output(args, text=True, stderr=subprocess.STDOUT)
    except subprocess.CalledProcessError as exc:
        print(exc.output or f"Command failed: {args}", flush=True)
        raise


def render_page_previews(pdf: Path, page_count: int | None, output: Path) -> list[dict]:
    """Render selected original pages so OCR can be checked against the scan."""
    preview_dir = output / "page-previews"
    preview_dir.mkdir(parents=True, exist_ok=True)
    rendered = []
    for page in REVIEW_PAGES:
        if page_count is not None and page > page_count:
            continue
        prefix = preview_dir / f"page-{page:03d}"
        try:
            run(
                "pdftoppm", "-f", str(page), "-l", str(page),
                "-jpeg", "-jpegopt", "quality=82", "-r", "85",
                "-singlefile", str(pdf), str(prefix),
            )
            image_path = prefix.with_suffix(".jpg")
            if image_path.exists():
                rendered.append({
                    "page": page,
                    "file": f"page-previews/{image_path.name}",
                    "bytes": image_path.stat().st_size,
                })
        except Exception as exc:
            print(f"Could not render review page {page}: {exc}", flush=True)
    return rendered


def main() -> None:
    output = Path("arabic-deuterocanon-research")
    output.mkdir(parents=True, exist_ok=True)
    djvu = output / "internet-archive-ocr.txt"
    text_path = output / "arabic-deuterocanon-1870.txt"
    pdf = output / "source-1870.pdf"

    has_djvu = download(DJVU_TEXT_URL, djvu)
    if has_djvu:
        djvu_text = djvu.read_text(encoding="utf-8", errors="replace")
        if len(djvu_text.strip()) > 5000:
            text_path.write_text(djvu_text, encoding="utf-8")
            method = "Internet Archive DjVu OCR text"
        else:
            has_djvu = False

    if not has_djvu:
        if not download(PDF_URL, pdf):
            raise RuntimeError("Could not download either usable archive OCR text or the McGill 1870 source PDF")
        extracted = run("pdftotext", "-layout", str(pdf), str(text_path))
        candidate = text_path.read_text(encoding="utf-8", errors="replace") if text_path.exists() else extracted
        if len(candidate.strip()) < 5000:
            ocr_pdf = output / "ocr-searchable.pdf"
            run("ocrmypdf", "--force-ocr", "--deskew", "--language", "ara+eng", str(pdf), str(ocr_pdf))
            run("pdftotext", "-layout", str(ocr_pdf), str(text_path))
            ocr_pdf.unlink(missing_ok=True)
            method = "Tesseract Arabic OCR via OCRmyPDF"
        else:
            method = "Embedded PDF text layer"
    elif os.environ.get("REHLA_FETCH_SOURCE_PDF") == "1":
        if not download(PDF_URL, pdf):
            print("Source PDF unavailable; OCR candidate remains text-only.", flush=True)
    else:
        print(
            "Skipping the large source PDF in the text-first pass; "
            "set REHLA_FETCH_SOURCE_PDF=1 for the separate image-evidence pass.",
            flush=True,
        )

    text = text_path.read_text(encoding="utf-8", errors="replace")
    info = run("pdfinfo", str(pdf)) if pdf.exists() else ""
    page_line = next((line for line in info.splitlines() if line.startswith("Pages:")), "")
    pages = int(page_line.split(":", 1)[1].strip()) if page_line else None
    digest = hashlib.sha256(pdf.read_bytes()).hexdigest() if pdf.exists() else None
    previews = render_page_previews(pdf, pages, output) if pdf.exists() else []
    titles = ["طوبيا", "يهوديت", "أستير", "الحكمة", "يشوع بن سيراخ", "باروخ", "إرميا", "المكابيين"]
    report = {
        "source_identifier": IDENTIFIER,
        "source_title": "تكملة الكتب المقدسة القانونية المقبولة من الكنيستين الشرقية والغربية",
        "publication_year": 1870,
        "source_pdf_url": PDF_URL,
        "source_pdf_sha256": digest,
        "source_pdf_bytes": pdf.stat().st_size if pdf.exists() else None,
        "source_pages": pages,
        "source_description": "268-page scan; catalog description says ten Apocrypha from Tobit to Maccabees, collated with the Septuagint by I. Papadopoulos, Arabic revised by Nasif al-Yaziji, edited by Macarius al-Ramli.",
        "license": "Public Domain Mark 1.0 on Wikimedia Commons",
        "ocr_method": method,
        "ocr_characters": len(text),
        "ocr_lines": len(text.splitlines()),
        "title_terms_found": {title: title in text for title in titles},
        "page_previews": previews,
        "status": "RESEARCH_OCR_ONLY_NOT_APPROVED_FOR_READER",
    }
    (output / "audit.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    # Keep the original scan out of the artifact. Page previews are enough for
    # an initial visual check and avoid uploading the 38 MB source PDF.
    pdf.unlink(missing_ok=True)
    print(json.dumps(report, ensure_ascii=False, indent=2), flush=True)


if __name__ == "__main__":
    main()
