#!/usr/bin/env python3
"""Regression tests for preserving extended Strong IDs in OSHB/WLC records."""
import gzip
import json
import unittest
from pathlib import Path

from bible.tools.prepare_local_word_study import strongs_from_oshb_lemma

ROOT = Path(__file__).resolve().parents[2]


class OShbStrongSuffixTests(unittest.TestCase):
    def test_preserves_extended_strong_suffix(self):
        self.assertEqual(strongs_from_oshb_lemma("c/7287 a", {"H7287A"}), "H7287A")
        self.assertEqual(strongs_from_oshb_lemma("7287 a", {"H7287A"}), "H7287A")

    def test_falls_back_when_extended_lexicon_entry_is_absent(self):
        self.assertEqual(strongs_from_oshb_lemma("1254 a", {"H1254"}), "H1254")

    def test_preserves_base_strong_ids(self):
        self.assertEqual(strongs_from_oshb_lemma("c/3533", {"H3533"}), "H3533")
        self.assertEqual(strongs_from_oshb_lemma("d776", {"H0776"}), "H0776")
        self.assertEqual(strongs_from_oshb_lemma("c/b/5775", {"H5775"}), "H5775")

    def test_ignores_non_numeric_lemma(self):
        self.assertIsNone(strongs_from_oshb_lemma("l", {"H0001"}))
        self.assertIsNone(strongs_from_oshb_lemma("", {"H0001"}))

    def test_genesis_1_28_source_record_keeps_h7287a(self):
        path = ROOT / "bible/data/word-study/wlc/GEN.jsonl.gz"
        found = None
        with gzip.open(path, "rt", encoding="utf-8") as stream:
            for line in stream:
                row = json.loads(line)
                if int(row.get("chapter", 0)) == 1 and int(row.get("verse", 0)) == 28:
                    found = row
                    break
        self.assertIsNotNone(found, "WLC Genesis 1:28 record is missing")
        rada = [word for word in found["words"] if word.get("lemma") == "c/7287 a"]
        self.assertEqual(len(rada), 1, "Expected one OSHB lemma c/7287 a in Genesis 1:28")
        self.assertEqual(rada[0].get("strongs"), "H7287A")

    def test_genesis_1_1_does_not_invent_h1254a(self):
        path = ROOT / "bible/data/word-study/wlc/GEN.jsonl.gz"
        with gzip.open(path, "rt", encoding="utf-8") as stream:
            for line in stream:
                row = json.loads(line)
                if int(row.get("chapter", 0)) == 1 and int(row.get("verse", 0)) == 1:
                    bara = [word for word in row["words"] if word.get("lemma") == "1254 a"]
                    self.assertEqual(len(bara), 1)
                    self.assertEqual(bara[0].get("strongs"), "H1254")
                    return
        self.fail("WLC Genesis 1:1 record is missing")

    def test_wlc_manifest_byte_sizes_match_normalized_files(self):
        manifest_path = ROOT / "bible/data/word-study/manifest.json"
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        for book, metadata in manifest["wlc"].items():
            source_file = ROOT / "bible/data/word-study/wlc" / f"{book}.jsonl.gz"
            self.assertEqual(metadata["bytes"], source_file.stat().st_size, book)


if __name__ == "__main__":
    unittest.main()
