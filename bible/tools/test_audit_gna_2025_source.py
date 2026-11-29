import tempfile, unittest, zipfile
from pathlib import Path
from bible.tools.audit_gna_2025_source import audit_archive

class GoodNewsArabicAuditTests(unittest.TestCase):
    def test_extracts_book_chapter_and_verse_counts_without_verse_text(self):
        sample = """<?xml version="1.0" encoding="UTF-8"?>
        <usx version="3.0">
          <book code="GEN" style="id">Good News Arabic Bible 2025</book>
          <para style="rem">© Bible Society in Lebanon 2025</para>
          <para style="p"><chapter number="1" style="c" />
            <verse number="1" style="v" />In the beginning<verse number="2" style="v" />The earth
          </para>
        </usx>"""
        with tempfile.TemporaryDirectory() as tmp:
            archive = Path(tmp) / "sample.zip"
            with zipfile.ZipFile(archive, "w") as z:
                z.writestr("GEN.usx", sample)
            result = audit_archive(archive)
        self.assertEqual(result["book_count"], 1)
        self.assertEqual(result["book_ids"], ["GEN"])
        self.assertEqual(result["internal_titles"], ["Good News Arabic Bible 2025"])
        self.assertEqual(result["copyright_notices"], ["© Bible Society in Lebanon 2025"])
        self.assertEqual(result["chapter_marker_count"], 1)
        self.assertEqual(result["verse_marker_count"], 2)
        self.assertNotIn("In the beginning", str(result))
        self.assertNotIn("The earth", str(result))

if __name__ == "__main__":
    unittest.main()
