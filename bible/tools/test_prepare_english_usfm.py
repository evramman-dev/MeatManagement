import sys
import unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from prepare_english_usfm import parse_usfm, SOURCES

class EnglishUsfmParserTests(unittest.TestCase):
    def test_preserves_text_and_removes_notes(self):
        sample = r"""\id JHN
\c 1
\p
\v 1 In the beginning \w Word|lemma="logos" strong="G3056"\w* was the Word.\f + \ft note\f*
\v 2 The same was in the beginning.
\c 2
\v 1 The next chapter starts here."""
        book, rows = parse_usfm(sample, "EN-ASV-1901", "ASV")
        self.assertEqual(book, "JHN")
        self.assertEqual(len(rows), 3)
        self.assertEqual(rows[0]["chapter"], 1)
        self.assertEqual(rows[0]["verse"], "1")
        self.assertIn("Word", rows[0]["text"])
        self.assertNotIn("logos", rows[0]["text"])
        self.assertNotIn("note", rows[0]["text"])
        self.assertEqual(rows[2]["chapter"], 2)

    def test_keeps_deuterocanonical_source_book_ids(self):
        sample = r"""\id TOB
\c 1
\v 1 The words of Tobit.
\id 1MA
\c 1
\v 1 The beginning of the first book of Maccabees."""
        _, rows = parse_usfm(sample, "EN-WEBBE-2025", "WEBBE")
        self.assertEqual([row["book_id"] for row in rows], ["TOB", "1MA"])
        self.assertEqual(rows[0]["translation_id"], "EN-WEBBE-2025")

    def test_preserves_source_verse_labels(self):
        sample = r"""\id ESG
\c 1
\v 1a First part.
\v 1b Second part."""
        _, rows = parse_usfm(sample, "EN-KJVD-1769", "KJVD")
        self.assertEqual([row["verse"] for row in rows], ["1a", "1b"])

    def test_has_eight_independent_english_editions(self):
        self.assertEqual(len(SOURCES), 9)
        self.assertNotEqual(SOURCES["EN-ASV-1901"]["url"], SOURCES["EN-DRA-1899"]["url"])
        self.assertIn("Public Domain", SOURCES["EN-WEBBE-2025"]["license"])
        self.assertEqual(SOURCES["EN-MSB-2024"]["abbreviation"], "MSB")
        self.assertIn("engmsb_usfm.zip", SOURCES["EN-MSB-2024"]["url"])
        self.assertIn("Public Domain", SOURCES["EN-MSB-2024"]["license"])

if __name__ == "__main__":
    unittest.main()
