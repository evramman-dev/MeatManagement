#!/usr/bin/env python3
"""Research-only OCR preparation for the public-domain Arabic 1870 Deuterocanon supplement.

This script never writes OCR text into the app corpus. Its output is a research
artifact that must be checked against the scanned pages before any import.
"""
from __future__ import annotations
import hashlib
import json
import shutil
import subprocess
import urllib.request
from pathlib import Path

IDENTIFIER = "McGillLibrary-130091-5090"
PDF_URL = f"https://archive.org/download/{IDENTIFIER}/130091.pdf"
DJVU_TEXT_URL = f"https://archive.org/download/{IDENTIFIER}/{IDENTIFIER}_djvu.txt"


def download(url: str, path: Path) -> bool:
    request = urllib.request.Request(url, headers={"User-Agent": "RehlaBibleResearch/1.0"})
    try:
        with urllib.request.urlopen(request, timeout=90) as response, path.open("wb") as output:
            shutil.copyfileobj(response, output)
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


def main() -> None:
    output = Path("arabic-deuterocanon-research")
    output.mkdir(parents=True, exist_ok=True)
    djvu = output / "internet-archive-ocr.txt"
    text_path = output / "arabic-deuterocanon-1870.txt"
    pdf = output / "source-1870.pdf"

    # Prefer the archive's existing OCR text. The large scan is fetched only
    # when that text is absent/too short or when a PDF text-layer check is needed.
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
    else:
        # Keep the source scan available for the review artifact and page-image checks.
        if not download(PDF_URL, pdf):
            print("Source PDF unavailable; OCR candidate remains text-only.", flush=True)

    text = text_path.read_text(encoding="utf-8", errors="replace")
    info = run("pdfinfo", str(pdf)) if pdf.exists() else ""
    page_line = next((line for line in info.splitlines() if line.startswith("Pages:")), "")
    pages = int(page_line.split(":", 1)[1].strip()) if page_line else None
    digest = hashlib.sha256(pdf.read_bytes()).hexdigest() if pdf.exists() else None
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
        "status": "RESEARCH_OCR_ONLY_NOT_APPROVED_FOR_READER",
    }
    (output / "audit.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    pdf.unlink(missing_ok=True)
    print(json.dumps(report, ensure_ascii=False, indent=2), flush=True)


if __name__ == "__main__":
    main()
