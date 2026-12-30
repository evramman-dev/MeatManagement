#!/usr/bin/env python3
"""Audit the exact WLC/LXX word-study JSONL schema before building Strong reverse indexes.

This is deliberately an inspection gate: it never aligns verses, converts numbering,
or assigns a Strong number to an LXX token. It reports the source fields as stored.
"""
from __future__ import annotations

import argparse
import gzip
import json
import re
from collections import Counter
from pathlib import Path

STRONG_RE = re.compile(r"(?<![A-Za-z0-9])([HG])0*(\d{1,4})([A-Z]?)(?![A-Za-z0-9])", re.I)
FIELD_HINTS = re.compile(r"strong|lemma|morph|parsing|word|token|verse|chapter|book|ref|osis", re.I)


def walk(value, path="$"):
    if isinstance(value, dict):
        for key, child in value.items():
            child_path = f"{path}.{key}"
            yield child_path, key, child
            yield from walk(child, child_path)
    elif isinstance(value, list):
        for child in value:
            yield from walk(child, f"{path}[]")


def inspect_source(source_id, meta, root):
    path = root / "bible" / meta["path"].removeprefix("./")
    if not path.is_file():
        raise RuntimeError(f"{source_id}: source file missing: {path}")
    root_keys = Counter()
    field_paths = Counter()
    strong_by_field = Counter()
    sample = None
    record_count = 0
    malformed = 0
    words_count = 0
    strong_occurrences = 0
    strong_ids = set()
    with gzip.open(path, "rt", encoding="utf-8") as stream:
        for line_number, line in enumerate(stream, 1):
            if not line.strip():
                continue
            try:
                record = json.loads(line)
            except json.JSONDecodeError as exc:
                malformed += 1
                raise RuntimeError(f"{source_id}:{line_number}: invalid JSONL: {exc}") from exc
            if not isinstance(record, dict):
                raise RuntimeError(f"{source_id}:{line_number}: expected object record")
            record_count += 1
            if sample is None:
                sample = record
            root_keys.update(record.keys())
            for field_path, key, value in walk(record):
                if FIELD_HINTS.search(key):
                    field_paths[field_path] += 1
                if re.search(r"strong|lemma", key, re.I):
                    values = value if isinstance(value, list) else [value]
                    for item in values:
                        if not isinstance(item, (str, int)):
                            continue
                        for match in STRONG_RE.finditer(str(item)):
                            strong = match.group(1).upper() + match.group(2).zfill(4) + match.group(3).upper()
                            strong_by_field[key] += 1
                            strong_occurrences += 1
                            strong_ids.add(strong)
            # Count source token records without assuming their field name.
            for key in ("words", "tokens", "word_tokens", "items"):
                if isinstance(record.get(key), list):
                    words_count += len(record[key])
                    break
    if record_count != int(meta.get("verses", record_count)):
        raise RuntimeError(
            f"{source_id}: manifest says {meta.get('verses')} records; read {record_count}"
        )
    sample_shape = {}
    if isinstance(sample, dict):
        for key, value in sample.items():
            if isinstance(value, list):
                sample_shape[key] = {
                    "type": "array",
                    "length": len(value),
                    "first_item_keys": list(value[0].keys()) if value and isinstance(value[0], dict) else [],
                }
            elif isinstance(value, dict):
                sample_shape[key] = {"type": "object", "keys": list(value.keys())}
            else:
                sample_shape[key] = type(value).__name__
    return {
        "source_id": source_id,
        "path": str(path).replace("\\", "/"),
        "manifest_verse_records": int(meta.get("verses", 0)),
        "read_records": record_count,
        "manifest_word_count": int(meta.get("words", 0)),
        "read_top_level_word_items": words_count,
        "root_key_frequency": dict(sorted(root_keys.items())),
        "sample_record_shape": sample_shape,
        "candidate_field_paths": [
            {"path": key, "hits": count}
            for key, count in sorted(field_paths.items(), key=lambda item: (-item[1], item[0]))[:80]
        ],
        "strong_field_hits": dict(sorted(strong_by_field.items())),
        "strong_occurrences_in_lemma_or_strong_fields": strong_occurrences,
        "unique_strong_ids_in_lemma_or_strong_fields": len(strong_ids),
        "malformed_records": malformed,
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", type=Path, default=Path("."))
    parser.add_argument("--output", type=Path, default=None)
    parser.add_argument("--sample-only", action="store_true")
    args = parser.parse_args()
    manifest_path = args.root / "bible/data/word-study/manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    report = {
        "schema_version": 1,
        "purpose": "Source schema audit only; no cross-edition verse alignment or LXX Strong assignment.",
        "sources": {},
    }
    for source_name in ("wlc", "lxx"):
        group = manifest.get(source_name) or {}
        selected = list(group.items())[:1] if args.sample_only else list(group.items())
        report["sources"][source_name] = {
            "manifest_group_count": len(group),
            "audited_file_count": len(selected),
            "files": [inspect_source(f"{source_name}:{book}", meta, args.root) for book, meta in selected],
        }
    if args.output:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for source_name, source in report["sources"].items():
        records = sum(item["read_records"] for item in source["files"])
        words = sum(item["read_top_level_word_items"] for item in source["files"])
        tagged = sum(item["strong_occurrences_in_lemma_or_strong_fields"] for item in source["files"])
        ids = sum(item["unique_strong_ids_in_lemma_or_strong_fields"] for item in source["files"])
        print(f"{source_name}: files={source['audited_file_count']}/{source['manifest_group_count']} "
              f"records={records} token_items={words} strong_field_occurrences={tagged} unique_ids_per_file_sum={ids}")
    print("Audit report:", args.output or "not written")


if __name__ == "__main__":
    main()
