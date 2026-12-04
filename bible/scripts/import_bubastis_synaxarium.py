#!/usr/bin/env python3
"""Download and validate the 366 daily entries of the Holy Synod edition.

This is an audit/import tool. It never overwrites the production corpus directly.
"""
from __future__ import annotations

import argparse
import concurrent.futures
import json
import re
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urljoin

import requests
from bs4 import BeautifulSoup

BASE = "https://bubastis.deltamultisys.com"
MONTHS = ["Tout", "Baba", "Hator", "Kiahk", "Toba", "Amshir", "Baramhat",
          "Baramouda", "Bashans", "Paona", "Epep", "Mesra", "Nasie"]
MONTH_DAYS = [30] * 12 + [6]
EDITION_NAME = "طبعة المجمع المقدس"
HEADERS = {
    "User-Agent": "RehlaSynaxariumResearch/1.0 (Coptic Orthodox calendar text source audit)",
    "Accept": "text/html,application/xhtml+xml",
}


def clean_text(node) -> str:
    return " ".join(node.stripped_strings).strip()


def parse_day(month_no: int, day_no: int, html: str) -> list[dict]:
    soup = BeautifulSoup(html, "html.parser")
    page_text = soup.get_text(" ", strip=True)
    if EDITION_NAME not in page_text:
        raise ValueError(f"edition label missing for {day_no}/{month_no}")
    heading = None
    expected = None
    for candidate in soup.find_all(["h1", "h2", "h3", "h4"]):
        text = clean_text(candidate)
        match = re.search(r"التذكارات\s*\((\d+)\)", text)
        if match:
            heading, expected = candidate, int(match.group(1))
            break
    if heading is None:
        raise ValueError(f"commemorations heading missing for {day_no}/{month_no}")

    headings = []
    for candidate in heading.find_all_next(["h1", "h2", "h3", "h4"]):
        if candidate.name in ("h1", "h2"):
            break
        if candidate.name in ("h3", "h4") and clean_text(candidate):
            headings.append(candidate)
            if len(headings) == expected:
                break
    if len(headings) != expected:
        raise ValueError(
            f"expected {expected} commemoration headings, found {len(headings)} "
            f"for {day_no}/{month_no}"
        )

    page_url = f"{BASE}/Synaxarium/Day/{day_no}/{month_no}"
    records = []
    for index, title_node in enumerate(headings, 1):
        title = clean_text(title_node)
        body_parts = []
        biography_href = None
        for node in title_node.find_all_next(["h1", "h2", "h3", "h4", "p", "a"]):
            if node.name in ("h1", "h2", "h3", "h4"):
                break
            if node.name == "p":
                paragraph = clean_text(node)
                # The site renders the entry ordinal as a paragraph on a few
                # pages; it is not the commemorative text.
                if paragraph and paragraph != title and not re.fullmatch(r"[0-9٠-٩]+", paragraph):
                    body_parts.append(paragraph)
            elif node.name == "a" and "قراءة السيرة الكاملة" in clean_text(node):
                biography_href = node.get("href")

        biography_url = urljoin(page_url, biography_href) if biography_href else None
        if not body_parts and biography_url:
            bio_response = requests.get(biography_url, headers=HEADERS, timeout=35)
            bio_response.raise_for_status()
            bio_soup = BeautifulSoup(bio_response.text, "html.parser")
            bio_heading = next(
                (node for node in bio_soup.find_all(["h1", "h2", "h3", "h4"])
                 if "سيرة القديس" in clean_text(node)),
                None,
            )
            if bio_heading:
                for node in bio_heading.find_all_next(["h1", "h2", "h3", "h4", "p"]):
                    if node.name in ("h1", "h2", "h3", "h4"):
                        break
                    paragraph = clean_text(node)
                    if paragraph:
                        body_parts.append(paragraph)
            if not body_parts and "لم تتم إضافة السيرة الكاملة بعد" in bio_soup.get_text(" ", strip=True):
                body_parts = ["لم تتم إضافة السيرة الكاملة بعد"]

        body = "\n\n".join(body_parts).strip()
        if not body:
            # Some commemorations are listed by title only in this edition.
            body = "لم يدرج المصدر نص السيرة لهذا التذكار."
        if not title:
            raise ValueError(f"empty title for entry {index} on {day_no}/{month_no}")
        record = {
            "url": page_url,
            "name": title,
            "text": body,
            "id": f"bubastis-holy-synod-{month_no}-{day_no}-{index}",
        }
        if biography_url:
            record["biographyUrl"] = biography_url
        if body == "لم تتم إضافة السيرة الكاملة بعد":
            record["status"] = "source_biography_not_yet_added"
        elif body == "لم يدرج المصدر نص السيرة لهذا التذكار.":
            record["status"] = "source_text_not_available"
        records.append(record)
    return records


def fetch_one(month_no: int, day_no: int):
    url = f"{BASE}/Synaxarium/Day/{day_no}/{month_no}"
    last_error = None
    for attempt in range(4):
        try:
            response = requests.get(url, headers=HEADERS, timeout=35)
            response.raise_for_status()
            entries = parse_day(month_no, day_no, response.text)
            return (f"{day_no} {MONTHS[month_no - 1]}", entries, None)
        except Exception as exc:
            last_error = str(exc)
            time.sleep(1.5 * (attempt + 1))
    return (f"{day_no} {MONTHS[month_no - 1]}", None, last_error)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", default="synaxarium.ar.json")
    parser.add_argument("--audit", default="synaxarium-import-audit.json")
    parser.add_argument("--workers", type=int, default=3)
    args = parser.parse_args()

    tasks = [(m, d) for m, total in enumerate(MONTH_DAYS, 1) for d in range(1, total + 1)]
    results = {}
    failures = []
    # Keep request volume modest for the source website. Each task uses a
    # separate request context to avoid sharing mutable sessions across threads.
    with concurrent.futures.ThreadPoolExecutor(max_workers=max(1, min(args.workers, 4))) as pool:
        futures = [pool.submit(fetch_one, m, d) for m, d in tasks]
        for future in concurrent.futures.as_completed(futures):
            key, entries, error = future.result()
            if error:
                failures.append({"day": key, "error": error})
            else:
                results[key] = entries

    ordered_keys = sorted(
        ((MONTHS.index(key.split(" ", 1)[1]), int(key.split(" ", 1)[0]), key) for key in results),
        key=lambda item: (item[0], item[1]),
    )
    results = {key: results[key] for _, _, key in ordered_keys}

    total_entries = sum(len(entries) for entries in results.values())
    empty_days = [key for key, entries in results.items() if not entries]
    source_text_unavailable = [
        {"day": key, "name": entry["name"], "status": entry["status"]}
        for key, entries in results.items() for entry in entries
        if entry.get("status") == "source_text_not_available"
    ]
    audit = {
        "source": BASE + "/Synaxarium/Day/{day}/{month}",
        "edition": EDITION_NAME,
        "publisher": "اللجنة الطقسية بالمجمع المقدس",
        "edition_year": 2012,
        "retrieved_at_utc": datetime.now(timezone.utc).isoformat(),
        "expected_days": len(tasks),
        "retrieved_days": len(results),
        "total_entries": total_entries,
        "source_text_unavailable_entries": source_text_unavailable,
        "failed_days": failures,
        "empty_days": empty_days,
    }
    Path(args.audit).write_text(json.dumps(audit, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    if failures or empty_days or len(results) != len(tasks) or total_entries == 0:
        print(json.dumps(audit, ensure_ascii=False, indent=2))
        return 1

    Path(args.output).write_text(json.dumps(results, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(json.dumps(audit, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
