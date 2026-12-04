# COPCNT Bohairic NT — QA and source gaps

Status: research candidate only; not imported into the Rehla reader.

## Source and coverage

- Source: eBible COPCNT, “The New Testament in the Coptic language of Egypt”.
- eBible declares Public Domain and traces the text to Deir Anba Bishoi through legacy Coptic-language forum links.
- An independent edition catalogue labels it “Coptic New Testament (Bohairic, narrative form)”. Direct samples from Matthew, Mark, Luke, John, Acts, Romans and Revelation show Bohairic forms ϧⲉⲛ, ⲛⲉⲙ and ⲫϯ. An older catalog subject heading says Sahidic; retain this discrepancy for expert review.
- 27 books, 260 chapters, 7,957 reference rows, 7,955 populated texts.
- The verse-aligned text is stored in 27 JSON files under `bible/data/research/bohairic-nt-copcnt/`.

## Missing and variant references

| Reference | COPCNT | Horner COPBHC | Action |
|---|---|---|---|
| Acts 8:40 | Missing | Text present | Review; do not silently fill from another edition |
| Acts 24:7 | Text present | Blank | Preserve as a COPCNT-specific variant pending collation |
| Revelation 12:18 | Missing | Placeholder `[ ]` | Keep null; do not invent text |

Horner also has placeholders at Mark 9:44, Mark 9:46, Luke 17:36, Acts 8:37 and Acts 28:29. COPCNT supplies text for these five references.

## Comparison with Horner

After excluding blanks and placeholders, 7,949 verse pairs could be compared. Removing combining marks, U+2CFF, punctuation and spacing, then uppercasing, produced 4,069 normalized matches and 3,880 differences. This is a heuristic, not a textual-critical judgment. The editions are separate witnesses and must not be merged automatically.

## Orthography and casing

- U+0307: jinkim dot above, 233 occurrences.
- U+0305: abbreviation overline, 5,024 occurrences.
- U+035E: combining double macron, 349 occurrences; examples include `ⲡ͞ⲛⲁ̅`. Preserve and review its exact span.
- U+2CFF: Coptic morphological divider, 60,594 occurrences; not a breathing mark.
- U+0300, U+2CF0 and U+2CF1: absent from the full COPCNT extract.
- Coptic letters: 3,616 uppercase, 653,032 lowercase, 699 uncased. Counts use Unicode case mapping because Coptic uppercase/lowercase pairs are interleaved.
- eBible says New Athena Unicode is required for proper display.

## Decision

COPCNT is the leading public-domain candidate for the marked Bohairic NT, but it is not final. Keep all source marks and casing unchanged. Resolve the two missing references, Acts 24:7, the catalog dialect conflict, U+035E rendering and font support before app import. Horner COPBHC remains a separate comparison witness.
