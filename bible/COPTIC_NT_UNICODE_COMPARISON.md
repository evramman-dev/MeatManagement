# Coptic NT Unicode comparison

Audit date: 2026-12-03

## horner
- Records: 7956; unique keys: 7956; duplicate keys: 0.
- Parse errors: 0.
- Combining marks: {}
- Coptic uppercase letters: 587808; lowercase letters: 0.
- U+0305 overline: 0; U+0307 jinkim: 0; U+035E: 0.

## deir_anba_bishoi
- Records: 7957; unique keys: 7957; duplicate keys: 0.
- Parse errors: 0.
- Combining marks: {"U+0305": 5030, "U+0307": 233, "U+035E": 349}
- Coptic uppercase letters: 3617; lowercase letters: 571659.
- U+0305 overline: 5030; U+0307 jinkim: 233; U+035E: 349.

## Exact text comparison
- Shared keys: 7954.
- Identical verse strings: 0.
- Different verse strings: 7954.
- Horner-only keys: 2.
- Deir Anba Bishoi-only keys: 3.

Full samples and per-codepoint details are in the adjacent JSON report. No normalization or mark stripping was performed.

## Decision
Do not select a final source until dialect and redistribution rights are verified and text differences reviewed.


## Interpretation and provenance notes

Horner is explicitly described by eBible as Bohairic and its Bohairica 1.2 notes say nomina sacra were expanded. Deir Anba Bishoi's eBible description does not state a dialect; it says the material was imported from online forum resources citing Deir Anba Bishoi. Therefore its diacritics are useful evidence, but not proof of Bohairic dialect. Exact-string differences are not automatically semantic differences: case, spacing, punctuation, abbreviation, and orthographic conventions contribute. Review samples and provenance before selection.

Sources: https://ebible.org/find/details.php?id=copbhc and https://ebible.org/find/details.php?id=copcnt
