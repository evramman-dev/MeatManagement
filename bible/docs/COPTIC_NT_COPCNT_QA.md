# COPCNT Bohairic NT — QA and source gaps

Status: integrated into the Rehla practical reader as the primary Bohairic New Testament witness. Source gaps and boundary variants remain explicitly preserved.

## Source and coverage

- Source: eBible COPCNT, “The New Testament in the Coptic language of Egypt”.
- eBible declares Public Domain and traces the text to Deir Anba Bishoi through legacy Coptic-language forum links.
- An independent edition catalogue labels it “Coptic New Testament (Bohairic, narrative form)”. Direct samples from Matthew, Mark, Luke, John, Acts, Romans and Revelation show Bohairic forms ϧⲉⲛ, ⲛⲉⲙ and ⲫϯ. An older catalog subject heading says Sahidic; retain this discrepancy for expert review.
- 27 books, 260 chapters, 7,957 reference rows, 7,955 populated texts.
- The verse-aligned text is stored in 27 JSON files under `bible/data/research/bohairic-nt-copcnt/`.

## Missing and variant references

| Reference | COPCNT | Horner COPBHC | Action |
|---|---|---|---|
| Acts 8:40 | Missing | Text present in the Horner-based digital witness | Keep the witness separate; use only as a clearly attributed supplement after review |
| Acts 24:7 | Text present | Blank | Preserve as a COPCNT-specific variant pending collation |
| Revelation 12:18 | No separate verse row | No separate verse row; corresponding clause opens 13:1 | Record a verse-boundary shift; do not duplicate the clause |

Horner also has placeholders at Mark 9:44, Mark 9:46, Luke 17:36, Acts 8:37 and Acts 28:29. COPCNT supplies text for these five references. The empty Revelation 12:18 slot is classified separately below because its clause is included at the beginning of Revelation 13:1.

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

COPCNT is the leading public-domain candidate for the marked Bohairic NT, but it is not final. Keep all source marks and casing unchanged. Resolve the Acts 8:40 supplement decision, Acts 24:7, the catalog dialect conflict, U+035E rendering and font support before app import. Revelation 12:18 is a verse-boundary alignment issue, not a missing phrase; keep its source text grouped under 13:1. Horner COPBHC remains a separate comparison witness.


## Gap investigation — Horner-based digital witness and verse alignment

The eBible COPBHC edition page identifies the text as Bohairic, Public Domain, translated by Horner, contributed by J. Warren Wells, and titled *Bohairica: The Bohairic New Testament in Standardized Form*, version 1.2 dated 2006-12-14. It states that the edition is based on Horner, aligns punctuation with Sahidica, expands nomina sacra, and standardizes section and paragraph breaks. It is therefore a separate digital witness, not a diplomatic transcription of the printed edition.

### Acts 8:40

The Horner-based witness supplies the following text, while COPCNT has no populated verse at this reference. Coptic SCRIPTORIUM's Bohairic NT v6 TEI also contains Acts 8:40, but its `<w>` and `<m>` segmentation splits morphemes. The raw token sequence is retained separately and is not normalized into reader text:

`ⲪⲒⲖⲒⲠⲠⲞⲤ ⲆⲈ ⲀⲨϪⲈⲘϤ ϦⲈⲚⲀⲌⲰⲦⲞⲤ ⲚⲀϤⲔⲰϮ ⲠⲈ ⲈϤϨⲒϢⲈⲚⲚⲞⲨϤⲒ ϦⲈⲚⲚⲒⲠⲞⲖⲒⲤ ⲦⲎⲢⲞⲨ ϢⲀⲦⲈϤⲒ ⲈϨⲢⲎⲒ ⲈⲔⲈⲤⲀⲢⲒⲀ.`

Source: https://ebible.org/copbhc/ACT08.htm. Preserve the source's uppercase forms and keep this reading separate from COPCNT until a printed-page collation is completed.

### Revelation 12:18

The apparent gap is a verse-numbering difference. The opening of Revelation 13:1 in COPCNT and the Horner-based edition is:

`ⲞⲨⲞϨ ⲀⲒⲞϨⲒ ⲈⲢⲀⲦ ϨⲒϪⲈⲚ ⲠⲒϢⲰ ⲚⲦⲈⲪⲒⲞⲘ`

COPCNT's lower-case text with its source marks begins:

`ⲟⲩⲟϩ ⲁⲓⲟϩⲓ ⳿ⲉⲣⲁⲧ ϩⲓϫⲉⲛ ⲡⲓϣⲱ ⳿ⲛⲧⲉ ⳿ⲫⲓⲟⲙ`

The matching RP2018 Greek opening is:

`και εσταθην επι την αμμον της θαλασσης`

The three sources group this clause at Revelation 13:1. Do not copy it into a separate Revelation 12:18 row. A future reader may expose a versification alignment note while preserving the edition's original numbering.


### Additional check — Coptic SCRIPTORIUM Bohairic NT

Coptic SCRIPTORIUM provides a separate Bohairic NT corpus (`bohairic.nt`) with Revelation chapters 12 and 13. The chapter 13 view opens with the same clause, `ⲟⲩⲟϩ ⲁⲓⲟϩⲓ ⲉⲣⲁⲧ ϩⲓϫⲉⲛ ⲡⲓϣⲱ ⲛⲧⲉ ⲫⲓⲟⲙ`. Its metadata identifies source Marcion, Hany Takla; version 6.0.0 dated 2024-10-31; license CC-BY-SA; and automatic segmentation, tagging and parsing. This is a third textual witness for the opening clause at chapter 13. Because its annotation is automatic, we do not use it alone to define the verse boundary. URNs: `urn:cts:copticLit:nt.rev.bohairic:12` and `urn:cts:copticLit:nt.rev.bohairic:13`.


The Coptic SCRIPTORIUM Acts 8 chapter is available under `urn:cts:copticLit:nt.acts.bohairic:08` (version 6.0.0, CC-BY-SA, automatic segmentation/tagging/parsing). Its TEI `p n="40"` confirms that the verse is present. Preserve the tokenized sequence as a separate research witness; do not infer canonical word spacing from automatic morpheme segmentation.


## Coptic SCRIPTORIUM full-corpus coverage note

The pinned TEI directory at commit `6fb51458e7156dd5387c2b2dca207aac1692e4d0` contains 260 chapter XML files across all 27 canonical New Testament book codes. This is chapter-file coverage only; verse-level completeness is not yet established. See `bible/data/research/coptic-scriptorium-bohairic-nt-inventory.json` for the full per-book chapter inventory and next QA steps.

## إدخال COPCNT إلى قارئ رِحلة — 2026-12-04

تم توصيل ملفات الأسفار الـ27 من مجلد البحث بمسار القراءة دون تعديل نصوصها. يقرأ القارئ مصفوفة `verses` من كل ملف ويحفظ U+0305 وU+0307 وU+035E وU+2CFF وحالة الأحرف. لا يُدمج نص Horner معها.

- 7,957 مرجعًا، منها 7,955 نصًا موجودًا.
- Acts 8:40 غير موجود في COPCNT، ولا يُستكمل تلقائيًا من Horner.
- Revelation 12:18 غير منفصل في المصدر، والعبارة المقابلة في بداية 13:1؛ لا تكرار.

