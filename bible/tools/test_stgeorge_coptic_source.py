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


    def test_discover_chapter_pages_and_deduplicate_full_view_links(self):
        from stgeorge_coptic_source import discover_chapters
        html = """
        <a href="/coptic/coptic-bible/genesis_1/?view=full">full</a>
        <a href="/coptic/coptic-bible/genesis_1/">1</a>
        <a href="/coptic/coptic-bible/genesis_2/">2</a>
        <a href="/coptic/coptic-bible/psalms_151/">151</a>
        <a href="/other/genesis_9/">outside</a>
        """
        rows = discover_chapters(html)
        self.assertEqual([(r["book_slug"], r["chapter"]) for r in rows], [
            ("genesis", 1), ("genesis", 2), ("psalms", 151)
        ])


    def test_target_scope_is_complete_27_book_new_testament_and_151_psalms(self):
        from stgeorge_coptic_source import TARGET_BOOK_CHAPTERS
        nt = {key: value for key, value in TARGET_BOOK_CHAPTERS.items() if key != "psalms"}
        self.assertEqual(len(nt), 27)
        self.assertEqual(sum(nt.values()), 260)
        self.assertEqual(TARGET_BOOK_CHAPTERS["psalms"], 151)
        self.assertEqual(sum(TARGET_BOOK_CHAPTERS.values()), 411)


    def test_unicode_audit_counts_coptic_case_and_combining_marks(self):
        from stgeorge_coptic_source import unicode_metrics
        metrics = unicode_metrics([{"verses": [{"text": "Ⲁ" + chr(0x0305) + "ⲁ" + chr(0x0307)}]}])
        self.assertEqual(metrics["coptic_character_count"], 2)
        self.assertEqual(metrics["coptic_uppercase_count"], 1)
        self.assertEqual(metrics["coptic_lowercase_count"], 1)
        self.assertEqual(metrics["U+0305_overline_count"], 1)
        self.assertEqual(metrics["U+0307_jinkim_count"], 1)

    def test_metadata_and_missing_verse_audit(self):
        html = """
        <script id="sgs-bible-chapter-data">
        window.SGS_BIBLE_CHAPTER = {"book_slug":"psalms","chapter":1,"book_name_ar":"سفر المزامير","book_name_cop":"Ⲛⲓⲯⲁⲗⲙⲟⲥ"};
        </script>
        <div id="verse-0" class="verse-row"><div class="v-col col-coptic"><div class="v-text">ⲧⲓⲧⲓⲧⲗⲟⲥ</div></div></div>
        <div id="verse-1" class="verse-row"><div class="v-col col-coptic"><div class="v-text">ⲁ</div></div></div>
        <div id="verse-2" class="verse-row"><div class="v-col col-coptic"><div class="v-text">-</div></div></div>
        <div id="verse-3" class="verse-row"><div class="v-col col-coptic"><div class="v-text">ⲅ</div></div></div>
        """
        result = extract_chapter(html, "https://example.test/psalms_1/")
        self.assertEqual(result["book_slug"], "psalms")
        self.assertEqual(result["source_heading_rows"], [{"verse": 0, "text": "ⲧⲓⲧⲓⲧⲗⲟⲥ"}])
        self.assertEqual([row["verse"] for row in result["verses"]], [1, 3])
        self.assertEqual(result["source_placeholder_rows"], [{"verse": 2, "text": "-"}])
        self.assertEqual(result["missing_verses_between_observed"], [2])

if __name__ == "__main__":
    unittest.main()
