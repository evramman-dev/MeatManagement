import unittest
from stgeorge_coptic_source import ChapterParser, extract_chapter

class ParserTests(unittest.TestCase):
    def test_extracts_only_coptic_column_by_verse_id(self):
        html = """
        <div id="verse-1" class="verse-row">
          <div class="v-col col-svd"><div class="v-text">عربي</div></div>
          <div class="v-col col-coptic" dir="ltr"><div class="v-text">Ⲁⲃ<span>ⲅ</span> ⲇ</div></div>
        </div>
        <div id="verse-2" class="verse-row">
          <div class="v-col col-coptic" dir="ltr"><div class="v-text">ⲉⲋ</div></div>
        </div>
        """
        parser = ChapterParser()
        parser.feed(html)
        self.assertEqual(parser.verses, [
            {"verse": 1, "text": "Ⲁⲃⲅ ⲇ"},
            {"verse": 2, "text": "ⲉⲋ"},
        ])

    def test_metadata_and_missing_verse_audit(self):
        html = """
        <script id="sgs-bible-chapter-data">
        window.SGS_BIBLE_CHAPTER = {"book_slug":"psalms","chapter":1,"book_name_ar":"سفر المزامير","book_name_cop":"Ⲛⲓⲯⲁⲗⲙⲟⲥ"};
        </script>
        <div id="verse-0" class="verse-row"><div class="v-col col-coptic"><div class="v-text">ⲧⲓⲧⲓⲧⲗⲟⲥ</div></div></div>
        <div id="verse-1" class="verse-row"><div class="v-col col-coptic"><div class="v-text">ⲁ</div></div></div>
        <div id="verse-3" class="verse-row"><div class="v-col col-coptic"><div class="v-text">ⲅ</div></div></div>
        """
        result = extract_chapter(html, "https://example.test/psalms_1/")
        self.assertEqual(result["book_slug"], "psalms")
        self.assertEqual(result["source_heading_rows"], [{"verse": 0, "text": "ⲧⲓⲧⲓⲧⲗⲟⲥ"}])
        self.assertEqual([row["verse"] for row in result["verses"]], [1, 3])
        self.assertEqual(result["missing_verses_between_observed"], [2])

if __name__ == "__main__":
    unittest.main()
