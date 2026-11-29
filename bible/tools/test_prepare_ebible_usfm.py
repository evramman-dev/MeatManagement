import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from prepare_ebible_usfm import parse_usfm


class UsfmParserTests(unittest.TestCase):
    def test_keeps_verse_text_and_removes_footnotes(self):
        sample = r"""\id JHN
\c 1
\p
\v 1 In the beginning \w Word|lemma="logos" strong="G3056"\w* was the Word.\f + \ft footnote\f*
\v 2 The same was in the beginning.
\c 2
\v 1 The next chapter starts here."""
        book, rows = parse_usfm(sample, "AR-SVD-1865", "Test")
        self.assertEqual(book, "JHN")
        self.assertEqual(len(rows), 3)
        self.assertEqual(rows[0]["chapter"], 1)
        self.assertEqual(rows[0]["verse"], "1")
        self.assertIn("Word", rows[0]["text"])
        self.assertNotIn("logos", rows[0]["text"])
        self.assertNotIn("footnote", rows[0]["text"])
        self.assertEqual(rows[2]["chapter"], 2)

    def test_english_editions_keep_distinct_translation_ids(self):
        sample = r"""\\id GEN
\\c 1
\\v 1 In the beginning God created the heavens and the earth."""
        editions = {
            "EN-KJV-1769": "King James Version",
            "EN-ASV-1901": "American Standard Version",
            "EN-YLT-1898": "Young’s Literal Translation",
            "EN-DBY-1884": "Darby Translation",
        }
        for translation_id, edition in editions.items():
            with self.subTest(translation_id=translation_id):
                _, rows = parse_usfm(sample, translation_id, edition)
                self.assertEqual(len(rows), 1)
                self.assertEqual(rows[0]["translation_id"], translation_id)
                self.assertEqual(rows[0]["edition"], edition)
                self.assertEqual(rows[0]["book_id"], "GEN")

    def test_translation_layers_stay_separate(self):
        sample = r"""\id GEN
\c 1
\v 1 Text."""
        _, svd = parse_usfm(sample, "AR-SVD-1865", "Van Dyck")
        _, keh = parse_usfm(sample, "AR-KEH-2012", "Book of Life")
        self.assertEqual(svd[0]["translation_id"], "AR-SVD-1865")
        self.assertEqual(keh[0]["translation_id"], "AR-KEH-2012")
        self.assertNotEqual(svd[0]["edition"], keh[0]["edition"])


if __name__ == "__main__":
    unittest.main()
