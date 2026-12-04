import tempfile
import unittest
from prepare_stgeorge_coptic_data import prepare

class PrepareTests(unittest.TestCase):
    def test_splits_nt_and_psalms_and_keeps_missing_rows_separate(self):
        corpus = {
            "source": "St George",
            "source_index_url": "https://example.test/",
            "scope": {"total_chapters": 2},
            "text_policy": "preserve",
            "audit": {"source_placeholder_count": 1},
            "chapters": [
                {"book_slug":"matthew","chapter":1,"book_name_ar":"متى",
                 "source_url":"https://example.test/matthew_1/",
                 "verses":[{"verse":1,"text":"Ⲁ"}],
                 "source_placeholder_rows":[{"verse":2,"text":"-"}],
                 "missing_verses_between_observed":[2],"source_heading_rows":[]},
                {"book_slug":"psalms","chapter":1,"book_name_ar":"المزامير",
                 "source_url":"https://example.test/psalms_1/",
                 "verses":[{"verse":1,"text":"Ⲃ"}],
                 "source_placeholder_rows":[],"missing_verses_between_observed":[],
                 "source_heading_rows":[]},
            ],
        }
        with tempfile.TemporaryDirectory() as tmp:
            manifest = prepare(corpus, tmp, allow_partial=True)
            import json
            mat = json.load(open(tmp + "/MAT.json", encoding="utf-8"))
            psa = json.load(open(tmp + "/PSA.json", encoding="utf-8"))
            self.assertEqual(mat["verses"][0]["status"], "present")
            self.assertEqual(mat["missing_verses"][0]["status"], "source_placeholder")
            self.assertEqual(psa["verses"][0]["verse"], "1")
            self.assertEqual(len(manifest["book_files"]), 2)

if __name__ == "__main__":
    unittest.main()
