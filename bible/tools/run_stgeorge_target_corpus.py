#!/usr/bin/env python3
"""Build a review-only St George Bohairic NT + Psalms corpus artifact."""
import argparse
import json
from pathlib import Path
from stgeorge_coptic_source import scrape_target_corpus

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", required=True)
    parser.add_argument("--workers", type=int, default=3)
    args = parser.parse_args()
    corpus = scrape_target_corpus(args.workers)
    path = Path(args.output)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(corpus, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(json.dumps({
        "output": str(path),
        "scope": corpus["scope"],
        "audit": corpus["audit"],
    }, ensure_ascii=False))

if __name__ == "__main__":
    main()
