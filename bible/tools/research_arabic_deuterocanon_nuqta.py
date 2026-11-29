#!/usr/bin/env python3
"""Compare modern Arabic document OCR on sample pages of the 1870 source."""
from __future__ import annotations
import json
import shutil
import subprocess
import urllib.request
from pathlib import Path

PDF_URL = "https://archive.org/download/McGillLibrary-130091-5090/130091.pdf"
SAMPLE_PAGES = [8, 14, 15, 41, 54, 68, 107, 149, 161, 195, 219]


def main() -> None:
    output = Path("arabic-deuterocanon-nuqta-sample")
    output.mkdir(parents=True, exist_ok=True)
    pdf = output / "source.pdf"
    request = urllib.request.Request(PDF_URL, headers={"User-Agent": "RehlaBibleResearch/1.0"})
    with urllib.request.urlopen(request, timeout=120) as response, pdf.open("wb") as target:
        shutil.copyfileobj(response, target)

    from nuqta import OCR

    engine = OCR("nuqta-0.8b")
    results = []
    for page in SAMPLE_PAGES:
        prefix = output / f"page-{page}"
        subprocess.run(
            ["pdftoppm", "-f", str(page), "-l", str(page), "-r", "200", "-png", "-singlefile", str(pdf), str(prefix)],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        image_path = prefix.with_suffix(".png")
        result = engine.read(str(image_path), mode="as-written")
        results.append({"pdf_page": page, "text": result.text})
        print(f"Completed source PDF page {page}")

    (output / "nuqta-sample.json").write_text(
        json.dumps(results, ensure_ascii=False, indent=2) + "\\n",
        encoding="utf-8",
    )
    (output / "README.txt").write_text(
        "Research-only OCR comparison. Pages are samples from the 1870 Arabic Deuterocanon supplement. "
        "Do not publish this OCR output as Bible text without collation against the original scan.\\n",
        encoding="utf-8",
    )
    pdf.unlink(missing_ok=True)
    for image in output.glob("page-*.png"):
        image.unlink(missing_ok=True)


if __name__ == "__main__":
    main()
