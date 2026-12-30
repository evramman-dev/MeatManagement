#!/usr/bin/env python3
"""Preserve OSHB extended Strong homonym suffixes in local WLC word records."""
from __future__ import annotations

import gzip
import json
from pathlib import Path

from prepare_local_word_study import strongs_from_oshb_lemma

ROOT = Path(__file__).resolve().parents[1]
WLC_DIR = ROOT / "data" / "word-study" / "wlc"
LEXICON = json.loads((ROOT / "data" / "strongs-ar.json").read_text(encoding="utf-8"))
AVAILABLE_STRONG_IDS = set(LEXICON)


def normalize_file(path: Path) -> tuple[int, list[str]]:
    changed = 0
    examples: list[str] = []
    rows: list[dict] = []
    with gzip.open(path, "rt", encoding="utf-8") as stream:
        for line in stream:
            if not line.strip():
                continue
            row = json.loads(line)
            for word in row.get("words", []):
                source_id = strongs_from_oshb_lemma(word.get("lemma"), AVAILABLE_STRONG_IDS)
                if source_id and word.get("strongs") != source_id:
                    old = word.get("strongs")
                    word["strongs"] = source_id
                    changed += 1
                    if len(examples) < 12:
                        examples.append(
                            f'{row.get("chapter")}:{row.get("verse")} '
                            f'{word.get("surface")} {old} -> {source_id} '
                            f'(OSHB lemma={word.get("lemma")})'
                        )
            rows.append(row)

    if changed:
        with path.open("wb") as raw:
            with gzip.GzipFile(fileobj=raw, mode="wb", compresslevel=9, mtime=0) as gz:
                for row in rows:
                    gz.write(
                        (json.dumps(row, ensure_ascii=False, separators=(",", ":")) + "\n").encode("utf-8")
                    )
    return changed, examples


def main() -> None:
    files = sorted(WLC_DIR.glob("*.jsonl.gz"))
    if not files:
        raise SystemExit(f"No WLC JSONL gzip files found in {WLC_DIR}")
    total = 0
    for path in files:
        changed, examples = normalize_file(path)
        total += changed
        if changed:
            print(f"{path.name}: preserved {changed} source Strong suffix(es)")
            for example in examples:
                print("  " + example)
    manifest_path = ROOT / "data" / "word-study" / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    for book, metadata in manifest.get("wlc", {}).items():
        source_file = WLC_DIR / f"{book}.jsonl.gz"
        if source_file.is_file():
            metadata["bytes"] = source_file.stat().st_size
    manifest_path.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\\n",
        encoding="utf-8",
    )
    print(f"WLC extended Strong normalization: {total} token records updated across {len(files)} books.")
    print("WLC manifest byte sizes refreshed.")


if __name__ == "__main__":
    main()
