import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from compare_vandyck_bibleaquifer import normalize, parse_usx, remove_section_heading, remove_psalm119_stanza_label


class BibleAquiferUsxTests(unittest.TestCase):
    def test_parses_verse_text_and_keeps_diacritics(self):
        raw = """<?xml version="1.0" encoding="UTF-8"?>
        <usx version="3.1">
          <book code="MAT" style="id">Arabic Van Dyck</book>
          <chapter number="1" style="c" sid="MAT 1"/>
          <para style="p"><verse number="1" style="v" sid="MAT 1:1"/>كِتَابُ مِيلَادِ يَسُوعَ.<verse eid="MAT 1:1"/></para>
          <para style="p"><verse number="2" style="v" sid="MAT 1:2"/>إِبْراهِيمُ وَلَدَ إِسْحاقَ.<verse eid="MAT 1:2"/></para>
        </usx>""".encode("utf-8")
        book, verses = parse_usx(raw)
        self.assertEqual(book, "MAT")
        self.assertEqual(verses[("MAT", 1, "1")], "كِتَابُ مِيلَادِ يَسُوعَ.")
        self.assertEqual(verses[("MAT", 1, "2")], "إِبْراهِيمُ وَلَدَ إِسْحاقَ.")

    def test_separates_known_section_heading_from_verse_tail(self):
        text, removed = remove_section_heading("متن الآية. عنوان الفقرة", "عنوان الفقرة")
        self.assertEqual(text, "متن الآية.")
        self.assertTrue(removed)
        unchanged, removed = remove_section_heading("متن الآية.", "عنوان مختلف")
        self.assertEqual(unchanged, "متن الآية.")
        self.assertFalse(removed)

    def test_separates_psalm119_stanza_letters(self):
        text, removed = remove_psalm119_stanza_label("PSA", 119, "8", "نص العدد. ب")
        self.assertEqual(text, "نص العدد.")
        self.assertTrue(removed)
        unchanged, removed = remove_psalm119_stanza_label("PSA", 119, "7", "نص العدد. ب")
        self.assertEqual(unchanged, "نص العدد. ب")
        self.assertFalse(removed)

    def test_normalizes_spaces_but_not_punctuation_or_diacritics(self):
        self.assertEqual(normalize("كلمة\u00a0  ثانية"), "كلمة ثانية")
        self.assertNotEqual(normalize("كَلِمَة."), normalize("كلمة."))


if __name__ == "__main__":
    unittest.main()
