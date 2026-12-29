import importlib.util
import unittest
from pathlib import Path

SCRIPT = Path(__file__).with_name("build_lxx_strong_crosswalk.py")
SPEC = importlib.util.spec_from_file_location("lxx_crosswalk", SCRIPT)
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)


class LxxStrongCrosswalkTests(unittest.TestCase):
    def test_greek_normalization_ignores_accents_and_breathings(self):
        self.assertEqual(MODULE.norm_greek("Θεός"), MODULE.norm_greek("θεός"))
        self.assertEqual(MODULE.norm_greek("ἄνθρωπος"), MODULE.norm_greek("ανθρωπος"))

    def test_only_single_strong_candidate_is_accepted(self):
        self.assertEqual(MODULE.classify_candidates({"G2316"}), ("unique", "G2316"))
        self.assertEqual(MODULE.classify_candidates({"G2316", "G2317"}), ("ambiguous", None))
        self.assertEqual(MODULE.classify_candidates(set()), ("unmatched", None))

    def test_ambiguous_candidates_keep_separate_verse_locations(self):
        index = MODULE.defaultdict(lambda: MODULE.defaultdict(set))
        MODULE.record_ambiguous_reference(index, {"G3551", "G3549"}, "genesis", "1:1")
        self.assertEqual(index["G3551"]["genesis"], {"1:1"})
        self.assertEqual(index["G3549"]["genesis"], {"1:1"})

    def test_duplicate_candidate_ids_do_not_create_false_ambiguity(self):
        self.assertEqual(MODULE.classify_candidates(["G2316", "G2316"]), ("unique", "G2316"))


if __name__ == "__main__":
    unittest.main()
