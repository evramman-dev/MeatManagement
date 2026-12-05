# Coptic Bible Source Audit — Rehla
Updated: 2026-12-04

## Scope

The requested Coptic corpus is limited to the complete Bohairic New Testament and the complete Psalter, including Psalm 151. The display must preserve the source's uppercase/lowercase forms and the exact positions of jinkim, Coptic breathing signs, and abbreviation overlines. This document is a research audit, not an approved text edition.

## 1. New Testament source candidates

### 1.1 George William Horner, critical edition, 1898–1905

Four-volume critical edition, Clarendon Press, public domain. The edition is the primary printed reference for collation, not a new independent translation.

- Volume 1: Matthew and Mark, from MS Huntington 17, Bodleian Library.
- Volume 2: Luke and John, from MS Huntington 17, Bodleian Library.
- Volume 3: Pauline Epistles, from MS Oriental 424, British Museum.
- Volume 4: Catholic Epistles and Acts from MS Oriental 424; Apocalypse from MS Curzon 128.

Catalogue and scans:
- [Internet Archive — Volume 1](https://archive.org/details/copticversionofn01hornuoft)
- [Internet Archive — Volume 3](https://archive.org/details/copticversionepi03hornuoft)
- [Wikimedia Commons — Volume 1 scan](https://commons.wikimedia.org/wiki/File:The_Coptic_version_of_the_New_Testament_in_the_northern_dialect_otherwise_called_Memphitic_and_Bohairic_-_with_introduction,_critical_apparatus,_and_literal_English_tran_(IA_copticversionofn01hornuoft).pdf)
- [Wikimedia Commons — Volume 3 scan](https://commons.wikimedia.org/wiki/File:The_Coptic_version_of_the_New_Testament_in_the_northern_dialect_otherwise_called_Memphitic_and_Bohairic_-_with_introduction,_critical_apparatus,_and_literal_English_tran_(IA_copticversionepi03hornuoft).pdf)

The bibliographic records and public-domain status are verified. The scan bytes/page images were not retrievable in this pass, so no claim is made yet about the printed edition's diacritic inventory or a transcription derived from it.

### 1.2 eBible Bohairica 1.2

The digital edition is based on Horner. eBible describes it as public domain and provides 27 books / 260 chapters in USFM, USFX, plain-text chapter files and other formats. Its own description states that it standardizes paragraphing and punctuation against modern Greek editions and expands nomina sacra.

The existing full-corpus audit in the project records 7,956 verse records, no duplicate keys, 587,808 Coptic uppercase letters, zero lowercase letters, and no combining marks. It is useful as a coverage and verse-alignment witness, but it does not satisfy the requested overline abbreviations or lowercase preservation on its own.

- [eBible Bohairic NT record](https://www.ebible.org/find/details.php?id=copbhc)
- [eBible chapter PDFs](https://ebible.org/pdf/copbhc/)

### 1.3 Coptic SCRIPTORIUM Bohairic NT v6.0.0

Pinned source: [CopticScriptorium/corpora commit 6fb51458e7156dd5387c2b2dca207aac1692e4d0](https://github.com/CopticScriptorium/corpora/tree/6fb51458e7156dd5387c2b2dca207aac1692e4d0/bohairic.nt)

The corpus contains 260 chapters. Its meta.json identifies the text as Bohairic Coptic and gives CC-BY-SA metadata, but the raw TEI headers sampled identify the language as “Sahidic Coptic” and the license as CC-BY 4.0. The metadata also marks segmentation, tagging and parsing as automatic.

Five raw TEI chapters were checked: Matthew 1, Mark 1, Luke 1, John 1 and Acts 1. All sampled Coptic letters are uppercase; lowercase Coptic letters are absent. No U+0300, U+0304, U+0305, U+0307, U+035E, U+FE24–U+FE26, U+2CF0 or U+2CF1 marks occur in these samples.

Decision: hold as a collation witness. Do not import until the dialect/license metadata conflict is clarified and the required diacritic layer is sourced independently.

## 2. Psalms 1–151

### 2.1 Coptic SCRIPTORIUM / Marcion / Hany Takla

The Bohairic Old Testament corpus contains 151 separate Psalm chapter files, including Psalm 151, and Fontes reports 25,554 words. The corpus metadata identifies the language as Bohairic Coptic and the license as CC-BY-SA. Raw TEI headers sampled identify “Sahidic Coptic” and CC-BY 4.0, so both the dialect label and license need clarification before publication/import.

The project's earlier full raw-file audit recorded:
- U+0300: 11,049 occurrences
- U+0305: 3 occurrences, in Psalms 6, 47 and 61
- U+0307, U+0304, U+0311 and U+035E: none in the audited files

Sample checks of Psalm 1 and Psalm 151 confirm U+0300 is present. The automatic tagging/parsing must not be treated as a human-verified lexical or grammatical edition.

- [Psalms (Bohairic) — Fontes overview](https://fontes.page/texts/bohairic-psalms/)
- [Coptic SCRIPTORIUM Psalm 151 record](https://data.copticscriptorium.org/texts/bohairicot/19_psalmi_151/analytic/)
- [Corpus repository](https://github.com/CopticScriptorium/corpora/tree/6fb51458e7156dd5387c2b2dca207aac1692e4d0/bohairic.ot)

### 2.2 Claudius Labib 1897 Psalter

A separate candidate already recorded in the project manifest is Claudius Labib's 1897 Bohairic Psalter. The source is not yet collated against the digital 151-chapter corpus. The original scan must be inspected and its exact coverage and diacritics verified before using it as the primary text.

### 2.3 Saint Shenouda Coptic Bible

The Coptic Reader source notes identify the Saint Shenouda the Archimandrite Coptic Society Bible as a source for supralinear strokes and jinkim applied letter-by-letter to Coptic SCRIPTORIUM text. It is a valuable comparison witness for diacritics, but redistribution rights for a derived overlay have not been verified. Use for collation only until permission/terms are confirmed.

## 3. Orthography and Unicode policy

- U+0300 COMBINING GRAVE ACCENT and U+0307 COMBINING DOT ABOVE can represent Bohairic syllabicity/jinkim in documented conventions. They are not interchangeable without evidence from the edition.
- U+0305 COMBINING OVERLINE marks abbreviation/contraction. It is not jinkim.
- U+2CF0 COPTIC COMBINING SPIRITUS ASPER and U+2CF1 COPTIC COMBINING SPIRITUS LENIS are Coptic analogues of rough/smooth breathing marks. Unicode notes that they are rare in Coptic.
- U+0301 may mark stress in some modern editions; do not treat it as jinkim.
- U+0304 is commonly used for syllabicity in Sahidic contexts; do not replace Bohairic marks with it.

Preserve exact Unicode code points, order, base-letter attachment and span of overlines. Do not generate missing marks by applying a global spelling rule. Keep the source's capitalization as printed. Unicode reference: [Unicode 17, Coptic script](https://www.unicode.org/versions/Unicode17.0.0/UnicodeStandard-17.0.pdf#page=396).

## 4. Study files supplied by the user

| Material | Verified information | Study status |
|---|---|---|
| Matthew Greek–Coptic–English–Arabic | Coptic Treasures catalogues a 13 MB book by Epideacon Bassem Soliman, updated 24 May 2025 | Catalog record verified; exact match to the supplied PDF and its full content not yet verified |
| Complete Coptic–Arabic NT | Bible Society of Egypt lists a 765-page edition, SKU 9789772304653 | Official edition identified; exact match to the supplied St Antony PDF not yet verified |
| Bohairic dialect book | Supplied copticbook.wordpress.com PDF | PDF endpoint unavailable in this pass; use Mallon/Stern and Arabic church grammars as comparison sources |
| Learn and read Coptic | Supplied copticbook.wordpress.com PDF | PDF endpoint unavailable in this pass; compare with accessible alphabet/pronunciation sources |
| Bohairic Coptic–Arabic dictionary | Supplied copticbook.wordpress.com PDF | PDF endpoint unavailable; keep separate from CDO and Andreas al-Maqari until edition matching |
| Greek textbook, Introduction to New Testament Greek 2 | Prior review confirmed a practical accentuation exercise of 20 phrases in lesson 10; a complete theory of accent and breathing was not verified | Introductory study reference only |
| St-Takla OT/NT maps | Indexes list 48 OT and 26 NT map entries | Catalogue/reference only; do not copy images or design without permission |

Additional study references:
- [Tasbeha — Bohairic grammar sources](https://tasbeha.org/learn-coptic/sources): places Mallon as the standard older Bohairic grammar, Stern as an older scholarly grammar, and Crum/CDO as lexical authorities; also catalogs Arabic church primers and Claudius Labib's historical dictionary.
- [Tasbeha — Coptic alphabet](https://tasbeha.org/hymn_library/alphabet)
- [Tasbeha — pronunciation sources compared](https://tasbeha.org/hymn_library/pronunciation)
- [Coptic Dictionary Online](https://coptic-dictionary.org), lexicon data CC BY-SA 4.0.

## 5. Current decision

No candidate text is approved for import yet. The NT track requires collation against Horner and a verified source for the required marks. The Psalms track has a promising 151-chapter digital witness with some jinkim already present, but the dialect/license metadata conflict and missing mark classes remain unresolved. No marks will be fabricated, and no source will be mislabeled as a final church edition.

## 6. Parallel work plan

1. NT: inspect Horner's four volumes, establish a verse-aligned transcription and compare all 260 chapters against the eBible and SCRIPTORIUM witnesses.
2. Psalms: inspect Labib 1897 and the Saint Shenouda diacritic witness; audit all 151 chapters and preserve Psalm 151.
3. Study: work through the user's grammar, reading primer, dictionaries, Matthew parallel text, Coptic-Arabic NT, Greek textbook and map indexes as their contents become accessible; use the accessible scholarly and church references in parallel.
4. Lexicon: expand the research-only Bohairic seed from exact CDO entries and compare with Crum/Labib.
5. Do not modify the reader, UI, Service Worker or import candidate text until source, dialect, rights, verse mapping and diacritics are verified.

### Original links supplied by the user

- Matthew Greek–Coptic–English–Arabic PDF: [source PDF](https://copticarabicbible.wordpress.com/wp-content/uploads/2014/08/the-gospel-of-matthew-greek-coptic-english-arabic-d8a5d986d8acd98ad984-d985d8aad989-4-d984d8bad8a7d8aa.pdf)
- Complete Coptic–Arabic New Testament PDF: [source PDF](https://stantony.ae/wp-content/uploads/2021/02/العهد-الجديد-قبطي-عربي-دار-الكتاب-المقدس.pdf)
- Bohairic dialect textbook: [source PDF](https://copticbook.wordpress.com/wp-content/uploads/2023/05/coptic-ar-bahiri-dialect.pdf)
- Learn and read Coptic: [source PDF](https://copticbook.wordpress.com/wp-content/uploads/2023/05/coptic-language-ar-learn-and-read.pdf)
- Bohairic Coptic–Arabic dictionary: [source PDF](https://copticbook.wordpress.com/wp-content/uploads/2023/05/coptic-arabic-dictionary-ar-bohairic-dialect-words.pdf)
- Greek textbook: [source PDF](https://teach.eu.com/wp-content/uploads/2024/11/مدخل-إلى-اللغة-اليونانية-نسخة-جديدة-جدا-2-النبرات-والتعديلات.pdf)
- St-Takla OT map index: [Old Testament maps](https://st-takla.org/Coptic-Bible-Maps/Holy-Bible-Map-index-01-Old-Testament.html)
- St-Takla NT map index: [New Testament maps](https://st-takla.org/Coptic-Bible-Maps/Holy-Bible-Map-index-02-New-Testament.html)

The links above are preserved as research inputs. Direct PDF access failed for the user-supplied WordPress and St Antony endpoints in the previous retrieval attempts; the official catalogue records cited above are not treated as proof that the supplied PDF bytes are identical.


## 2.4 Coptic Reader / Saint Shenouda diacritic witness — strongest current candidate

The Coptic Reader bibliography gives an explicit source chain: the Bohairic NT/OT base is Coptic SCRIPTORIUM; the Bohairic New Testament text was contributed to Marcion by Hany N. Takla; and the Saint Shenouda the Archimandrite Coptic Society edition, The Coptic Bible (Bohairic and Sahidic with diacritics), supplies supralinear strokes and jinkim. The bibliography says these marks are copied letter-by-letter onto the SCRIPTORIUM text. It also says expanded nomina sacra with no matching letters are left unmarked in the derived output.

The same bibliography states that generated Bohairic and Old Testament data files under data/texts/boh are CC BY-SA 4.0. This is a license for the generated data, not a blanket license for the raw Saint Shenouda input files or for the repository's code. The repository root LICENSE is GPL-3.0 for software; it must not be used as the license for text data.

Repository pinned for this audit: [pishoyg/coptic at 7b01dfdf2d86fa33c95982480b755b31adda5eeb](https://github.com/pishoyg/coptic/tree/7b01dfdf2d86fa33c95982480b755b31adda5eeb). The raw source inputs are under bible/stshenouda_org/data/input/ and the source notes are under bible/stshenouda_org/data/input/Sources/. The generated data/texts/boh directory described by the bibliography is not present in the current GitHub tree, and the site's Google Drive ebook downloads were inaccessible in this pass.

### New Testament coverage and source notes

All 27 Bohairic NT source metadata files were inspected. Every book is marked “All chapters” or “Complete” and cites Horner's 1898–1905 edition. The source notes map Matthew/Mark to volume 1, Luke/John to volume 2, the Pauline epistles to volume 3, and James through Apocalypse plus Acts to volume 4. All 27 source records explicitly state: “Diacritical signs modified by editor for grammatical accuracy.”

This is a decisive limitation for the requested edition: the digital source is based on Horner, but its diacritics are editorially modified and therefore cannot be treated as a faithful transcription of the printed Horner marks. It remains a useful verse-aligned comparison witness, not the final authority for exact jinkim and overline placement.

Raw inputs for Matthew, Acts and Revelation were checked directly. Correct Unicode case mapping identifies lowercase Coptic only, not uppercase:
- Matthew: 28 sections, 1,073 records, 86,167 lowercase Coptic letters, zero uppercase; U+0300 = 5,244, U+0305 = 764, U+FE26 = 1,797.
- Acts: 28 sections, 1,009 records, 90,911 lowercase Coptic letters, zero uppercase; U+0300 = 5,806, U+0305 = 859, U+FE26 = 1,672.
- Revelation: 22 sections, 406 records, 43,290 lowercase Coptic letters, zero uppercase; U+0300 = 2,918, U+0305 = 397, U+FE26 = 580.

### Psalms 1–151 coverage and Unicode audit

The raw Psalms input identifies Claudius Labib 1897 as its Bohairic source and states that diacritical signs were modified by the editor for grammatical accuracy. The file contains 151 canonical psalms represented in 152 section segments because Psalm 115 is split into 115a and 115b. It contains 2,634 records: 2,462 verse records and 172 title rows. The final verse is Psalm 151:7.

The corrected full-file Unicode audit, using Unicode case mapping across both the Coptic block and the Coptic letters in the Greek-and-Coptic block, records 160,207 cased Coptic letters: zero uppercase and 160,207 lowercase. The earlier count of 139,199 uppercase letters was a range-based counting error and is superseded.

Raw-file mark counts across all records:
- U+0300 = 10,402
- U+0305 = 2,366
- U+FE26 = 3,556
- U+0307 = 0
- U+2CF0 = 0
- U+2CF1 = 0

Within verse text after excluding title rows, U+0300 = 10,045 and U+0305 = 2,000. The remaining title-row counts are U+0300 = 357 and U+0305 = 366. All 3,556 U+FE26 occurrences belong to Coptic verse-number labels; none occur in the verse body. Psalm 115a/115b are section labels, not additional canonical psalms.

These counts prove that the digital transcription contains jinkim and abbreviation overlines, but they do not prove that the marks match Labib's printed edition: the source metadata explicitly says the editor modified diacritical signs for grammatical accuracy. The raw input is therefore a strong comparison witness, not a faithful facsimile transcription.

### Rights and import decision

The repository root GPL-3.0 license applies to software, not automatically to Bible text. The Coptic Reader bibliography describes generated data/texts/boh outputs as CC BY-SA 4.0, but that generated directory is not present in the inspected GitHub tree. No separate redistribution license for the raw bible/stshenouda_org/data/input/ text files was found. Do not import raw inputs or archived APK assets on the strength of the software license.

Use the raw Saint Shenouda/Labib inputs for research and collation only until the data license or written permission is established. For the NT, compare the edited transcription against Horner page images and another marked witness. For Psalms, compare Labib's printed pages against the 151-psalm input, including Psalm 151 and the split Psalm 115 sections. Do not normalize, regenerate or substitute marks to conceal the editorial changes.

References: [Coptic Reader sources and bibliography](https://www.smh101.com/coptic-reader/sources.html), [Coptic Reader repository](https://github.com/pishoyg/coptic), [Bohairic Bible ebook landing page](https://remnqymi.com/).



Use the Coptic Reader's published derived CC BY-SA 4.0 output if it can be retrieved, with attribution and share-alike. Do not import the raw Saint Shenouda input files or archived APK assets solely on the strength of the repository's GPL-3.0 code license; their separate text-data rights are not explicitly stated. The raw input is a strong comparison witness, not yet an approved import source.

References: [Coptic Reader sources and bibliography](https://www.smh101.com/coptic-reader/sources.html), [Coptic Reader repository](https://github.com/pishoyg/coptic), [Bohairic Bible ebook landing page](https://remnqymi.com/).

## 7. Exact Unicode interpretation — correction and implementation rule

Unicode 17 distinguishes three separate classes that must not be merged:

1. Bohairic jinkim: U+0300 or U+0307. The Labib 1897 Psalms input uses U+0300 in the text body; U+0307 was not found in the audited file.
2. Abbreviation overline: U+0305 after each letter in the abbreviated form. Examples in the Psalms include ⲡϭ̅ⲥ̅ and ⲡⲭ̅ⲥ̅. The full Psalms file has 2,000 U+0305 marks in verse bodies after title rows are excluded.
3. Other supralineation: U+FE24/U+FE25/U+FE26 mark the start/end/middle of a line used for certain common words or names. In this Psalms file, all 3,556 U+FE26 marks occur in Coptic verse-number labels, not in the verse body. Do not treat them as abbreviation marks.

Unicode assigns U+2CF0 and U+2CF1 to Coptic spiritus asper/lenis. They are rare, typically placed over ⲏ when it represents the borrowed Greek conjunction “or”. They are not a general breathing system for every Coptic vowel. They were absent from the audited Psalms body and the sampled Matthew, Acts, Revelation and 1 Peter text.

Unicode also describes Coptic as a bicameral script in modern encoding, while noting that historical Coptic was caseless and acquired case through later typographic development. The audited source uses uppercase Coptic in the checked books; preserve the source's casing rather than automatically generating lowercase forms.

Primary reference: [Unicode 17, section 7.3, Coptic](https://www.unicode.org/versions/Unicode17.0.0/core-spec/chapter-7/), especially paragraphs on casing and supralineation.

## 1.4 eBible COPCNT — Bohairic narrative-form candidate with jinkim and abbreviations

eBible lists COPCNT as a public-domain Coptic New Testament and traces its source to Deir Anba Bishoi through legacy Coptic-language forum links. Its metadata does not name the dialect. However, the actual text samples show hallmark Bohairic forms: ⲛⲉⲙ, ϧⲉⲛ and ⲫϯ. An independent public-domain edition catalogue, penguin-lt/bible-dyb-repo, labels this edition “Coptic New Testament (Bohairic, narrative form)”. An older catalog subject associated with the Deir Anba Bishoi provenance labels the text Sahidic; retain that discrepancy for expert review rather than treating the generic subject as decisive.

The eBible Browser Bible index lists all 27 New Testament books. The project's existing full-corpus extraction records 27 books, 260 chapters and 7,957 verse records. The text preserves mixed uppercase/lowercase Coptic letters, jinkim dots and overlined sacred abbreviations. Matthew 1:1 includes forms such as Ⲡ̇ϫⲱⲙ and the abbreviated Ⲓⲏ̅ⲥ̅ / Ⲡⲭ̅ⲥ̅. The eBible source page explicitly declares the text Public Domain and says New Athena Unicode is required for proper display.

Unicode marks from the existing full extraction: U+0305 = 5,030; U+0307 = 233; U+035E = 349; uppercase Coptic letters = 3,617; lowercase Coptic letters = 571,659. U+035E is COMBINING DOUBLE MACRON; its role in this edition has not yet been classified. The text also visibly uses U+2CFF COPTIC MORPHOLOGICAL DIVIDER. This is a morphology boundary symbol, not a breathing mark.

Sample references: [eBible COPCNT source and dialect samples](https://ebible.org/find/details.php?id=copcnt), [Matthew 1 in COPCNT](https://ebible.org/study/content/texts/copcnt/MT1.html), [independent Bohairic narrative-form catalogue](https://github.com/penguin-lt/bible-dyb-repo/blob/main/bibles/core/editions/README.md).

### Matthew 1:1 — comparison with Horner's standardized form

- COPCNT narrative form: Ⲡ̇ϫⲱⲙ ⳿ⲙⲙⲓⲥⲓ ⳿ⲛⲧⲉ Ⲓⲏ̅ⲥ̅ Ⲡⲭ̅ⲥ̅ …
- COPBHC/Horner standardized form: ⲠϪⲰⲘ ⲘⲘⲒⲤⲒ ⲚⲦⲈⲒⲎⲤⲞⲨⲤ ⲠⲬⲢⲒⲤⲦⲞⲤ …

The two are not interchangeable editions. COPBHC expands nomina sacra and uses uppercase-only standardized text; COPCNT preserves abbreviation strokes, mixed case and additional orthographic markers. Use Horner as the critical comparison witness and COPCNT as the leading candidate for a marked Bohairic NT after verse-level QA.

## 1.5 Cross-book sample validation of COPCNT

Browser text samples were checked across Matthew, Mark, Luke, John, Acts, Romans and Revelation. The same Bohairic features recur across the Gospels, Acts, Pauline material and Apocalypse: ϧⲉⲛ, ⲛⲉⲙ and ⲫϯ. The samples also preserve the same abbreviation conventions, including Ⲓⲏ̅ⲥ̅, Ⲡⲭ̅ⲥ̅ and ⲡ͞ⲛⲁ̅. This strengthens the Bohairic classification beyond a single-verse sample.

### Unicode rendering test strings

| String | Code points | Purpose |
|---|---|---|
| Ⲡ̇ϫⲱⲙ | U+2CA0 U+0307 U+03EB U+2CB1 U+2C99 | Jinkim dot above |
| Ⲓⲏ̅ⲥ̅ | U+2C92 U+2C8F U+0305 U+2CA5 U+0305 | Sacred-name abbreviation |
| Ⲡⲭ̅ⲥ̅ | U+2CA0 U+2CAD U+0305 U+2CA5 U+0305 | Christ abbreviation |
| ⲡ͞ⲛⲁ̅ | U+2CA1 U+035E U+2C9B U+2C81 U+0305 | Double-macron abbreviation pattern |
| ⳿ | U+2CFF | Morphological divider, not breathing |
| ⲁ︦ | U+2C81 U+FE26 | Coptic numeral mark in verse labels |

U+035E occurs in the abbreviation pattern ⲡ͞ⲛⲁ̅ and must be rendered distinctly from U+0305. U+2CFF is a morphological divider, not a diacritic for breathing. U+FE26 appears in verse-number labels in the Labib Psalms input, not in word bodies. These distinctions should be included in font testing.

The eBible COPCNT source page says New Athena Unicode is required for proper display. Rehla must test its selected Coptic fonts against all strings above before importing this edition.

## 1.7 Corpus extraction and corrected case audit

The public-domain COPCNT source has been extracted from BibleNLP/ebible at commit 2bde52b4c2cfd7056cf4ed07c48969647df79744 into 27 research-only JSON files under bible/data/research/bohairic-nt-copcnt/. The folder includes index.json, QA_REPORT.json and README.md. Every canonical NT reference is retained; absent source verses remain null.

The vref sequence contains 7,957 NT references. COPCNT provides 7,955 verse texts. The two blanks are Acts 8:40 and Revelation 12:18. Acts 24:7 is present in COPCNT but blank in Horner COPBHC. Horner has six placeholders at Mark 9:44, Mark 9:46, Luke 17:36, Acts 8:37, Acts 28:29 and Revelation 12:18; COPCNT supplies text for five and is blank at Revelation 12:18.

Normalized comparison against COPBHC (NFD, remove combining marks and U+2CFF, remove punctuation/spacing, uppercase) compared 7,949 pairs: 4,069 normalize identically and 3,880 differ. This is a heuristic only; the editions remain separate witnesses.

### Correction: Coptic case mapping

Earlier counts incorrectly classified Coptic letters by broad code-point ranges. Coptic uppercase and lowercase letters are interleaved, so case must be determined with Unicode case mapping. Correct counts: COPCNT has 3,616 uppercase, 653,032 lowercase and 699 uncased Coptic characters; Horner COPBHC has 670,138 uppercase and no lowercase. The sampled Coptic SCRIPTORIUM NT and Psalms files, and the Saint Shenouda/Labib raw input files, use lowercase Coptic only. The manifest now contains corrected values.

See `bible/docs/COPTIC_NT_COPCNT_QA.md` and `bible/data/research/bohairic-nt-copcnt/`.


## 2.5 Coptic Reader / Labib 1897 — full Psalter data inspection (2026-12-04)

Pinned public repository inspected: `pishoyg/coptic`, commit `7b01dfdf2d86fa33c95982480b755b31adda5eeb`.

Primary source files inspected:
- `bible/stshenouda_org/data/input/Psalms.json` — the pipeline input used by `bible/stshenouda_org/main.py`.
- `bible/stshenouda_org/data/raw/Psalms.json` — a second stored representation in the same pinned repository.
- `bible/stshenouda_org/data/raw/Sources/Psalms_Sources.json` — per-language bibliography and editorial notes.
- `bible/stshenouda_org/main.py` — confirms the application pipeline reads `data/input`; its Bohairic normalization maps U+FE26 to U+0305 and collapses whitespace.

The Psalms source note explicitly identifies Labib, E. 1897, *The Book of the Psalms of David the Prophet and the King and the Odes*, Cairo, and states: “Diacritical signs modified by editor for grammatical accuracy.” This is decisive evidence that the digital Coptic Reader text is not a character-for-character diplomatic transcription of Labib's printed diacritics. The source note is retained as provenance, not as permission to redistribute the raw input.

### Exact input-file inventory

The pinned `data/input/Psalms.json` contains:
- 152 sections representing Psalms 1–151 because Psalm 115 is divided into 115a and 115b.
- 2,634 data rows: 2,461 verse-numbered rows, 172 title/heading rows, and 1 empty placeholder.
- Psalm 151 is present with verses 1–7.
- 160,208 Coptic lowercase letters and zero Coptic uppercase letters in the Bohairic field.
- Combining marks in the source input: U+0300 = 10,403; U+0305 = 2,366; U+FE26 = 3,556.
- No U+0307, U+035E, U+2CF0, U+2CF1 or U+2CFF was found in this Bohairic field.
- The previous audit's count of 2,462 verse rows and 160,207 lowercase letters is corrected here to 2,461 and 160,208 respectively. The empty placeholder is not a verse.

### Input versus raw representation

The two stored JSON files have the same 152 section labels and the same reference coverage when repeated stanza labels are aligned by occurrence. They are not byte-identical:
- The raw representation has one additional row because Psalm 118's first acrostic letter is stored as a separate stanza row there, while the input representation appends that first letter to the Psalm 118 heading.
- The Psalm 118 acrostic must therefore be parsed as a structured heading plus 22 alphabetic stanzas, not as ordinary numbered verses.
- Eight other exact Bohairic text differences occur in the aligned records, including lexical spelling differences and one verse-boundary distribution difference around Psalm 54:13–14. These require printed-page collation; neither JSON representation should be silently selected as the definitive reading.
- The source pipeline normalizes U+FE26 to U+0305 for rendered output. That changes the original code point and is not acceptable as the sole preservation layer for the user's requirement to retain exact source marks. Keep raw code points and a separate display normalization layer.

### NT source notes in the same repository

The Matthew, Acts and Apocalypse source-note files were inspected. They identify Horner 1898–1905 as the Bohairic source for those books and explicitly state that the editor modified diacritical signs for grammatical accuracy. The existing project audit records the same statement across all 27 Bohairic NT source metadata files. Consequently, this is a valuable parallel reading and source map, but it cannot by itself prove the exact placement of marks in Horner's printed volumes.

### Decision

Retain the Coptic Reader input and raw files as separate research witnesses. Use them to identify readings, verse divisions, overline patterns and places requiring inspection. Do not import either as the final reader text until the printed Labib pages are collated, the editor's mark modifications are mapped, the source-data redistribution terms are confirmed, and the original Unicode code points can be preserved without lossy normalization. Psalm 151 remains in scope and must not be dropped.


## 1.3 Horner-based standardized digital witness and Revelation versification (2026-12-04)

The eBible COPBHC edition is Bohairica 1.2 (2006-12-14), translated by Horner and contributed by J. Warren Wells. Its own edition note says it is based on Horner, aligns punctuation with Sahidica, expands nomina sacra, and standardizes paragraph divisions. Treat it as a separate digital witness, not a diplomatic transcription of Horner's printed pages. eBible declares Public Domain.

- Acts 8:40 is present in this witness and absent as a populated verse in COPCNT. The exact witness text is preserved in `bible/data/research/bohairic-nt-horner-witness.json`.
- Revelation 12:18 is not a separate verse in this witness. Its corresponding opening clause appears at the start of Revelation 13:1 in COPCNT, Horner-based COPBHC and Greek RP2018. The RP2018 row for REV 13:1 begins `και εσταθην επι την αμμον της θαλασσης`. Classify this as a verse-boundary difference, not a missing phrase. Do not duplicate it into REV 12:18.
- The remaining task is a full verse-boundary and wording collation, especially Acts 24:7 and the other Horner placeholders. No witness is imported into the reader by this audit.


## 1.4 Coptic SCRIPTORIUM Bohairic NT — Revelation 12–13

Coptic SCRIPTORIUM's `bohairic.nt` corpus contains chapter documents for Revelation 12 and 13. The chapter 13 view begins with the Coptic clause corresponding to the Greek RP2018 phrase `και εσταθην επι την αμμον της θαλασσης`. Metadata: source Marcion, Hany Takla; version 6.0.0, 2024-10-31; CC-BY-SA; automatic segmentation, tagging and parsing. This is a third textual witness supporting the chapter 13 placement. Its automatically generated annotation is not treated as independent proof of verse numbering. URN: `urn:cts:copticLit:nt.rev.bohairic:13`. Chapter view: https://data.copticscriptorium.org/texts/bohairicnt/27_revelation_13/sahidica/.

## 1.5 Coptic SCRIPTORIUM Bohairic NT — Acts 8:40

The TEI XML for `urn:cts:copticLit:nt.acts.bohairic:08` contains paragraph `n="40"`, confirming Acts 8:40 in the separate Bohairic NT v6 corpus. The TEI marks words and morphemes with `<w>` and `<m>` elements; some grammatical units are segmented separately. Preserve the raw token sequence for collation and do not infer final orthographic spacing from automatic segmentation. The source is Marcion, Hany Takla; version 6.0.0, 2024-10-31; CC-BY-SA; segmentation/tagging/parsing automatic. Raw TEI: https://raw.githubusercontent.com/CopticScriptorium/corpora/master/bohairic.nt/bohairic.nt_TEI/05_Acts_08.xml.


## 1.6 Coptic SCRIPTORIUM Bohairic NT v6 — full chapter inventory

A pinned Git tree audit of `CopticScriptorium/corpora` commit `6fb51458e7156dd5387c2b2dca207aac1692e4d0` found 260 TEI XML chapter files under `bohairic.nt/bohairic.nt_TEI/`. Parsing filenames with book names that may contain underscores yields 27 distinct canonical NT book codes (01–27); the sum of the chapter files is 260. This confirms all 27 NT books and their chapter files are represented. It does not prove every verse is populated: verse-level extraction and placeholder counts remain open. Inventory: `bible/data/research/coptic-scriptorium-bohairic-nt-inventory.json`. The corpus is version 6.0.0, dated 2024-10-31, attributed to Marcion and Hany Takla, licensed CC-BY-SA 4.0; segmentation, tagging and parsing are automatic.


## تدقيق العهد الجديد القبطي — نتيجة TEI v6.0.0 وبيانات الترخيص

تم فحص 260 ملف فصل في `bohairic.nt/bohairic.nt_TEI` عند commit المستودع `d6332e37c7f92c737f51deb4f6e7ee872bfd603f`. بيانات meta.json الجذري تصف المجموعة بأنها Bohairic Coptic، المصدر Marcion وHany Takla، الترخيص CC-BY-SA، الإصدار 6.0.0 بتاريخ 2024-10-31.

لكن ترويسات TEI الـ260 نفسها تصف اللغة بأنها Sahidic Coptic والترخيص CC-BY 4.0. هذا التعارض ثابت في الملفات كلها، ويمنع اعتماد اللهجة أو تقرير الترخيص النهائي من metadata وحدها. يجب طلب توضيح أو الرجوع إلى بيانات PAULA/relANNIS/TT الأصلية قبل أي نشر مشتق.

التدقيق البنيوي سجل 7,957 كتلة، منها 7,950 نصًا قبطيًا و7 placeholders. لا توجد كتل فارغة أو أخطاء XML غير معالجة أو تسميات مكررة. جميع أرقام الآيات تطابقت مع فهرس COPCNT في مستوى الفصل، لكن هذا لا يثبت التطابق النصي.

مواضع placeholder: MRK 9:44, 9:46; LUK 17:36; ACT 8:37, 24:7, 28:29; REV 12:18. نص ACT 8:40 موجود في TEI، مع تقطيع آلي للمورفيمات. REV 12:18 تظل فجوة في هذا الشاهد، والعبارة المقابلة عند REV 13:1.

النتيجة التفصيلية في `bible/data/research/COPTIC_SCRIPTORIUM_V630_NT_VERSE_AUDIT.json`. هذا المصدر يبقى شاهد مقابلة، لا نصًا معتمدًا للاستيراد.


## مصدر المزامير البحيرية 1–151 وعلامات الكتابة

أكدت ملفات Coptic SCRIPTORIUM Bohairic OT وجود 151 ملف فصل للمزامير، من 1 إلى 151. تدقيق 2026-12-03 سجل 2,315 مقطعًا، 2,314 منها تحتوي نصًا قبطيًا، مع placeholder واحد في عنوان المزمور الأول، دون placeholders داخل الآيات. المزمور 151 يحتوي عنوانًا وثماني آيات.

يوجد شاهد موازٍ منشور على موقع كنيسة مارجرجس بنزلة السمان يعرض المزمور 151 كاملًا بالقبطية البحيرية، ويظهر فيه استعمال اختصارات مثل ⲡ⳪̅ مع علامة علوية، كما يظهر في المزمور الأول. الروابط:
- https://stgeorgesaman.com/coptic/coptic-bible/psalms_1/
- https://stgeorgesaman.com/coptic/coptic-bible/psalms_151/

هذا الشاهد لم يُستورد، ولا نفترض ترخيص إعادة استخدامه. يستخدم للمقابلة فقط.

تعارض metadata في ملفات SCRIPTORIUM الـ151: meta.json يصف اللغة Bohairic Coptic والترخيص CC-BY-SA والإصدار 6.0.0 بتاريخ 2024-10-31، بينما ترويسات TEI تصف Sahidic Coptic والترخيص CC-BY 4.0. يلزم توضيح المصدر قبل تقرير الترخيص أو اعتماد اللهجة.

يجري الآن تدقيق Unicode مستقل لتحديد وجود علامات الجنكم U+0300/U+0307، والشرطة العلوية U+0304/U+0305، وعلامات الربط U+FE24–U+FE26، وعلامتي التنفس U+2CF0/U+2CF1، وعلامات الاختصار، دون توليد أو إضافة علامات غير موجودة في الشاهد.


## نتيجة تدقيق Unicode للمزامير البحيرية 1–151

اكتمل فحص 151 ملفًا عند commit `d6332e37c7f92c737f51deb4f6e7ee872bfd603f`:
- 2,315 مقطعًا، 2,314 مقطعًا قبطيًا، 2,164 آية، و151 عنوانًا.
- لا فجوات داخل الآيات. placeholder واحد في عنوان المزمور الأول فقط.
- U+0300: 11,049 علامة جنكم.
- U+0305: ثلاث علامات شرطة علوية، في عنواني المزمورين 6 و47، وفي المزمور 61:9.
- U+0307 وU+0304 وU+FE24–U+FE26 وU+2CF0/U+2CF1 وU+0308: غير موجودة في هذا الشاهد.
- النص يحوي 158,046 حرفًا قبطيًا صغيرًا ولا يحوي أحرفًا كبيرة، وجميع المقاطع NFC.

شاهد St George's Aman للمزمور 151 يعرض اختصارات مثل `ⲡ⳪̅` مع الشرطة العلوية. هذا اختلاف شاهد يجب مقابلته، وليس إذنًا باستبدال نص SCRIPTORIUM أو استيراد نص الموقع دون توضيح الترخيص.

أضيفت بطاقة دراسة تشرح الفرق بين الجنكم والشرطة العلوية والاختصارات وعلامات التنفس. لا يعتمد النص الحالي كنسخة نهائية لأنه لا يحقق وحده كل علامات الكتابة المطلوبة.


## تصحيح قراءة عدد مقاطع المزامير

العدد 2,164 في تقرير Unicode يمثل مقاطع TEI ذات p/@n رقمي، ولا يمثل عدد الآيات الكنسي. المقارنة مع شاهد St George's Aman تكشف أن المزمور 1 يحتوي 6 آيات في الشاهد مقابل 7 مقاطع TEI، والمزمور 151 يحتوي 7 آيات في الشاهد مقابل 8 مقاطع TEI. في المزمور 151 يقابل p7 وp8 معًا الآية السابعة. لذلك يجب إنشاء خريطة ترقيم مستقلة قبل أي استيراد.


## تصحيح بيانات المزامير وخريطة الآيات — 2026-12-04

التحقق من صفحات Coptic SCRIPTORIUM الرسمية للمزمورين 1 و151 يؤكد أن corpus هو Bohairic Coptic وترخيصه CC-BY-SA، وهو ما يطابق meta.json الجذري. ترويسات TEI الداخلية في ملفات المزامير تقول Sahidic Coptic وCC-BY 4.0، ما يمثل عدم اتساق داخل ملفات المصدر. وصف اللهجة في الترويسة لا يتفق مع بيانات السفر الرسمية؛ أما اختلاف الترخيص فيحتاج تأكيد الناشر، ويجب استخدام CC-BY-SA تحفظيًا.

تم استخراج نصوص Brenton المرافقة في `s/@style` لكل مقطع، مع بصمة SHA-256 للنص القبطي. عدد مقاطع الترجمة التي تحتوي `...` هو 214، ويشمل العناوين ومقاطع الآيات. لا يعني ذلك أن النص القبطي في تلك المقاطع مفقود.

خريطة مرشحة: المزمور 1 (p2 يجمع نهاية v1 وبداية v2، وp3/p4 يقسمان v3، وp5–p7 تقابل v4–v6). المزمور 151 (p7 وp8 يكملان v7). بقية المزامير تحتاج مقابلة مستقلة ولا يجوز اعتبار p/@n رقم آية كنسيًا دون تحقق.

تفاصيل المقابلة: `bible/docs/BOHAIRIC_PSALMS_VERSE_ALIGNMENT.md`.


## اعتماد فهرس السبعينية للمقارنة البنيوية — 2026-12-04

استخدمنا `BibleNLP/ebible/metadata/lxx.vrs` عند commit `2bde52b4c2cfd7056cf4ed07c48969647df79744` كفهرس مباشر لعدد آيات السبعينية في المزامير الـ151. لا يكفي `metadata/vref.txt` لأنه يستخدم Original versification.

النتيجة: 129 مزمورًا يختلف فيها عدد مقاطع TEI المرقمة عن الحد الأعلى للترقيم في ملف lxx.vrs. هذا الملف يتضمن مواضع عناوين وفجوات ولا يمثل عدد الآيات النصية واحدًا لواحد. لا يعني ذلك أن 129 مزمورًا ناقص. عنصر `p` فقرة أو مقطع بنيوي، وقد يجمع أكثر من آية أو يقسم آية واحدة. يجب فحص النص ومقابلته قبل إصدار أي حكم على اكتمال الآيات.

في المزمور 1 ست آيات سبتعينية مقابل 7 مقاطع TEI؛ وفي المزمور 151 الحد الأعلى المفهرس 7 مقابل 8 مقاطع TEI؛ الشاهد الموازي يعرض سبع آيات. أما 214 علامة ellipsis في ترجمة Brenton المرافقة فتشمل 151 عنوانًا و63 مقطع آية، وجميع المقاطع الـ63 تحتوي نصًا قبطيًا.


## حسم بيانات مصدر المزامير البحيري — 2026-12-04

كانت ترويسات TEI الداخلية تقول Sahidic Coptic وCC BY 4.0، بينما تصف بيانات الجذر النص بأنه Bohairic Coptic وتذكر CC BY-SA. راجعنا الآن صفحة Fontes الخاصة بالنص نفسه:

https://fontes.page/texts/bohairic-psalms/

تؤكد الصفحة أن النص بحيري، من Coptic SCRIPTORIUM corpus bohairic.ot v6.0.0، وأن مصدره Marcion وHany Takla، وأن ترخيص النص والتعليق CC BY-SA 4.0. لذلك نعتمد CC BY-SA 4.0 عند نسبة النص وإعادة استخدامه، ونصنف وصف Sahidic وCC BY 4.0 في ترويسات TEI على أنه خطأ metadata داخلي، لا سببًا لإيقاف استخدام الشاهد.

توضح الصفحة أيضًا أن تقسيم الكلمات والوسوم واللمم والتحليل الصرفي أُسندت آليًا، ولم تُراجع كلمة بكلمة. ولا توجد أرقام منشورة لدقة أدوات البحيرية على هذا النص. لذلك يمكن الاستفادة من النص القبطي بوصفه شاهدًا، لكن لا نعتمد الوسم الصرفي أو اللمّة الآلية وحدهما في القاموس أو مراكز الدراسة.

لا يغير هذا الحسم قرار عدم استيراد نص المزامير قبل اكتمال خريطة الآيات ومراجعة علامات الكتابة والاختصارات.


## خريطة مقابلة المزامير مع شاهد لبيب — 2026-12-04

أُنشئت خريطة مرشحة بين مقاطع TEI في شاهد Coptic SCRIPTORIUM وكتل المراجع في بيانات Coptic Reader المنسوبة إلى طبعة إقلاديوس لبيب 1897.

- الشاهد الموازي يحتوي 2,462 كتلة مرجعية، منها 2,461 تحتوي نصًا قبطيًا، وكتلة مرجعية فارغة واحدة في المزمور 114:1.
- الكتل ليست آيات منفردة بالضرورة؛ توجد أرقام قبطية داخلية متعددة في 321 كتلة، وأرقام يونانية داخلية متعددة في 43 كتلة.
- تمت مقابلة 2,164 مقطع TEI مرقمًا. درجات التشابه: 1,300 مرتفعة، 604 متوسطة، 255 منخفضة، و5 ضعيفة جدًا وتحتاج مراجعة بشرية.
- المزمور 1 والمزمور 151 لهما خريطة يدوية مرشحة: p2 قد يجمع نهاية الآية 1 وبداية الآية 2، وp3/p4 يقسمان مادة الآية 3؛ وفي المزمور 151 يقابل p7 وp8 الآية 7.
- لا تمثل درجات التشابه نسب دقة مثبتة. ولا يُعد غياب كتلة مقابلة أو تكرارها حكمًا نهائيًا بفقد آية.
- لم يُنسخ نص Coptic Reader إلى القارئ. حقوق النص الرقمي المنسوب إلى لبيب تحتاج توثيقًا مستقلًا عن رخصة برنامج Coptic Reader.

الملفات: `bible/data/research/BOHAIRIC_PSALM_VERSE_CROSSWALK.json` و`bible/docs/BOHAIRIC_PSALM_VERSE_CROSSWALK.md`.


## توضيح صفوف شاهد لبيب — 2026-12-04

العدد 2,461 في بيانات Coptic Reader هو عدد كتل مرجعية تحتوي نصًا قبطيًا، وليس عدد الآيات الكنسية. فحص النصوص الداخلية وجد 321 كتلة فيها أكثر من علامة رقمية قبطية و43 كتلة فيها أكثر من علامة رقمية يونانية. لذلك لا تستخدم حقول verseNumber وحدها لتحديد حدود الآيات.


## مراجعة المواضع منخفضة التشابه في خريطة المزامير — 2026-12-04

فحصنا يدويًا الكتل الخمس المصنفة بأضعف تشابه:
- Psalm 13: الكتل p4 وp5 وp8 هي الأضعف، وأفضل مرشح لها هو كتلة المرجع 13:4. والكتلتان p6 وp7 المجاورتان لهما المرشح نفسه بدرجات أعلى. كتلة 13:4 تحمل علامات قبطية داخلية 5–9 وعلامة يونانية 4، ما يفسر امتداد عدة مقاطع TEI عبر محتوى متصل.
- Psalm 21: المقطع p16 عند حد المرجعين 21:16 و21:17؛ الشاهد يحمل العلامة القبطية 16 في الكتلتين، لذلك سجلناه كتداخل محتمل.
- Psalm 65: المقطع p16 جزء قصير يرجح اتصاله بالمرجع 65:8؛ العلامة اليونانية الداخلية 8 تدعم المرشح، لكن قصر النص يمنع رفع درجة التشابه.

تضاف هذه الملاحظات إلى خريطة المقابلة. لم نعتمد أيًا منها كترقيم نهائي، ولم نستورد النص الموازي.


## المرجع النقدي للمزامير البحيرية — 2026-12-04

أضيفت دراسة Abraham Josiah Chappell، أطروحة UCLA لعام 2015، بوصفها مرجعًا نقديًا لعناوين المزامير وعائلات المخطوطات. تذكر أن المزامير البحيرية ترجمت بصورة مستقلة عن الصعيدية من اليونانية، ويرجح أن أصل الترجمة يعود إلى القرن الرابع.

تحدد الدراسة Burmester–Dévaud 1925 بوصفها أفضل وأحدث طبعة نقدية للمزامير البحيرية في ذلك الوقت، وهي إعادة إصدار لطبعة de Lagarde 1875 بالحروف القبطية. استخدم Chappell متنها أساسًا لطبعة العناوين، وقابل قراءاتها مع اثني عشر مخطوطًا بحيريًا، وحدد عائلتين نصيتين رئيسيتين: وادي النطرون ومخطوطات من مواقع أخرى.

هذا يغير ترتيب الشواهد: لا نجعل Labib 1897 أساس النص، بل شاهدًا طباعيًا لاحقًا. المرجع النقدي هو Burmester–Dévaud، ودراسة Chappell تساعد في فحص العناوين والاختلافات. لا ننقل نص Labib الرقمي قبل حسم حقوقه.

المراجع:
- Burmester–Dévaud 1925، سجل BNF: https://catalogue.bnf.fr/ark:/12148/cb33260999r
- Chappell 2015، UCLA: https://escholarship.org/uc/item/7hn7g86z

## اعتماد مسار النسخة العملية داخل القارئ — 2026-12-04

- العهد الجديد: ملفات COPCNT ذات 27 سفرًا و260 إصحاحًا، مع 7,955 نصًا موجودًا من 7,957 مرجعًا. تُحفظ النصوص وعلامات Unicode وحالة الأحرف كما وردت في المصدر. Acts 8:40 لا يُملأ تلقائيًا من شاهد آخر، وRevelation 12:18 حد ترقيمي لا يُكرر نصه.
- المزامير: بيانات Coptic Reader / St Shenouda تغطي 151 مزمورًا. أُدخلت فقرات المصدر كما هي مع مراجعها الأصلية. يعرض القارئ كل فقرة بوصفها «مقطعًا» لأن بعض الفقرات تضم أكثر من علامة آية ولا يجوز اختلاق تقسيم آية-بآية.
- لا يُجرى تطبيع NFC أو استبدال U+0305/U+0307/U+035E/U+2CFF في مسار النص القبطي.
- نطاق النسخة العملية في واجهة القارئ: العهد الجديد + المزامير 1–151. لا يملأ القارئ الأسفار غير المتاحة من لهجة أخرى أو ترجمة آلية.

هذا اعتماد تشغيلي للنصوص في القارئ، وليس ادعاءً باكتمال تحقيق أكاديمي أو اعتماد كنسي رسمي.



## إغلاق إدخال النسخة القبطية العملية ونشرها — 2026-12-04

- دُمج PR #876 في `main` بالـcommit `a9e87f483570d478f0e1aa7ecc7ba8c74a56bcba`.
- اجتاز اختبار القارئ على الفرع قبل الدمج: run `47357874873`، واجتاز فحص JavaScript: run `47357875048`.
- اجتاز اختبار المتصفح بعد الدمج على `main`: run `47358220160`.
- اجتاز فحص Corpus رِحلة: run `47358220120`.
- نجح بناء ونشر GitHub Pages: run `47358218517`.
- النطاق المعروض في النسخة الموحدة: العهد الجديد البحيري (27 سفرًا) والمزامير 1–151 فقط. أُخرجت الأسفار القبطية الجزئية الأخرى من قائمة هذه النسخة.
- يحفظ القارئ النصوص وعلامات Unicode من الشواهد كما هي. وحدات المزامير فقرات المصدر، وعددها 2,482؛ لا تُعرض على أنها آيات مفردة إذا كان المصدر يجمع أكثر من علامة آية.
- Acts 8:40 يظل موضعًا غير موجود في COPCNT، وRevelation 12:18 حدًا ترقيميًا لا نكرره.


## تدقيق علامات corpus مارجرجس وتوسيع المادة اللغوية — 2026-12-05

- corpus العملي المستخدم في القارئ هو 27 سفرًا للعهد الجديد و151 مزمورًا، بإجمالي 411 إصحاحًا.
- تدقيق Unicode لشاهد مارجرجس أحصى 706,327 حرفًا قبطيًا، منها 10,488 حرفًا كبيرًا و694,232 حرفًا صغيرًا.
- العلامات المركبة: U+0300 = 50,976، وU+0305 = 7,209، وU+0308 = 2. لا توجد U+0307 أو U+2CF0 أو U+2CF1 في corpus الحالي.
- هذه النتيجة تصف الشاهد الرقمي المحدد، ولا تنفي وجود علامات أخرى في مخطوطات أو طبعات قبطية مختلفة. لا تُستكمل علامات التنفس تخمينًا.
- أضيفت مداخل معجمية موثقة من CDO، وأضيف درس يشرح بعض المقدمات الاسمية مع إبقاء التحليل مرتبطًا بمداخل محددة.


## 2026-12-05 — الدفعة التالية من معجم البحيرية

- ارتفع عدد المداخل البحثية الموثقة من 26 إلى 32 مدخلًا.
- أضيفت ستة مداخل بعد مراجعة صفحات Coptic Dictionary Online الفردية: C9119 وC10470 وC10059 وC11135 وC10884 وC8629.
- حُفظت صيغ اللهجة البحيرية B ومعرفات Form ID، بما في ذلك الصيغتان البحيريتان للمدخل C11135.
- أضيفت الشواهد المرجعية المختصرة من أعمال قبطية ومواضع كتابية، مع إبقاء الأمثلة الطويلة خارج قاعدة المشروع.
- تظل القاعدة بحثية منفصلة عن القارئ، ولا تُفعّل المداخل تلقائيًا.
- أضيف اختبار يثبت العدد 32 وتفرد المعرفات ووجود اللهجة B للمداخل الجديدة.


## 2026-12-05 — اعتماد ترقيم السبعينية في تدقيق المزامير

- أثبتت مطابقة مطالع النص أن مصدر كنيسة مارجرجس يستخدم ترقيم المزامير العبري/الماسوري MT، وليس ترقيم السبعينية LXX.
- أضيف سجل `PSALM_NUMBERING_AUDIT.json` لتوثيق الشواهد وقواعد التحويل القياسية، بما يشمل مواضع الدمج والتقسيم في MT 9/10 و114/115 و116 و147.
- لم يتغير نص المزامير أو مراجع القارئ أو ترتيب العرض. تبقى أرقام المصدر MT حتى اكتمال خريطة آية بآية ومراجعتها.
- أظهر التدقيق الآلي الأولي 2,085 مطابقة ذات دعم نصي قوي، و104 مرشحات تحتاج مراجعة، و235 تعارضًا في رقم الآية، و34 موضعًا للمراجعة اليدوية. هذه نتائج فرز لا اعتماد نهائي.
- الخطوة التالية: مراجعة المواضع ذات التعارض، خصوصًا فروق عناوين المزامير وترقيم الآيات، ثم اعتماد crosswalk فقط بعد المطابقة النصية والمرجعية.


## 2026-12-05 — تدقيق بنية شاهد القارئ القبطي للمزامير

- فحص ملف Psalms.json في Coptic Reader كشف 152 قسمًا تغطي 151 مزمورًا سبعينيًا، و2,462 كتلة مرجعية منها 2,461 كتلة تحتوي نصًا قبطيًا، مع كتلة فارغة واحدة Psalm 114:1.
- يحتوي الشاهد على 2,195 علامة ترقيم قبطية داخلية، و2,336 علامة ترقيم يونانية داخلية. توجد عدة علامات داخل 321 كتلة قبطية و43 كتلة يونانية.
- رقم الكتلة المرجعية لا يساوي دائمًا الرقم الداخلي اليوناني. مثال ذلك Psalm 8:1: فهرس الكتلة يسجله 8:1، بينما العلامة اليونانية الداخلية هي 2. لذلك لا يجوز تحويل الرقم الداخلي إلى مرجع آية تلقائيًا.
- توجد حالات تداخل بين فقرات الشاهد وكتل المراجع، وقد وثق التدقيق السابق 11 مزمورًا تحتاج مراجعة حدود خاصة.
- حُفظت هذه الفروق في `PSALM_NUMBERING_AUDIT.json`. لا يتغير النص أو الترقيم في القارئ قبل مراجعة الشواهد المطبوعة.


## 2026-12-05 — الدفعة الثالثة من معجم البحيرية

- ارتفع عدد المداخل البحثية الموثقة من 32 إلى 35.
- أضيفت C5204 وC7096 وC5197 بعد التحقق من صيغ اللهجة B ومعرفات Form ID والشواهد في Coptic Dictionary Online.
- تشمل الدفعة اسمًا للعبور/الموت، واسمًا للقول، وتعبيرًا اسميًا للانفصال.
- تظل المداخل في قاعدة البحث ولا تُفعّل في القارئ قبل المراجعة اللغوية.


## 2026-12-05 — الدفعة الرابعة من معجم البحيرية

- ارتفع عدد المداخل البحثية الموثقة من 35 إلى 40.
- أضيفت C3070 وC2852 وC1841 وC1288 وC2237 بعد مراجعة صفحات Coptic Dictionary Online الفردية.
- حُفظت الصيغ البحيرية B ومعرفات Form ID والتصنيف النحوي والشواهد النصية، مع إبقاء التعبير المركب C2237 وحدة معجمية واحدة.
- لم تُفعّل المداخل في القارئ، ولم يتغير نص الكتاب أو بياناته.


## 2026-12-05 — تسوية عدد سجلات المزامير وتشخيص تعارضات المطابقة

- يحتوي PSA.json على 2,458 سجل آية له نص، إضافة إلى 10 سجلات مستقلة حالتها source_placeholder، أي 2,468 مرجعًا إجمالًا.
- خريطة المطابقة المرشحة تضم 2,458 سجلًا فقط، لأنها تقارن الآيات ذات النص ولا تضم الفجوات العشر. حُفظت المراجع العشرة كما هي: 56:13 و75:10 و116:16–19 و126:6 و130:7 و134:3 و139:24.
- من أصل 235 تعارضًا عالي التشابه، ظهر أن 199 مرشحًا يقع بعد المرجع القياسي بآية واحدة داخل المزمور نفسه. هذا نمط تشخيصي قد يرتبط بعناوين المزامير أو علامات الآيات أو حدود الفقرات، وليس دليلًا يسمح بتصحيح +1 آليًا.
- أضيفت هذه الإحصاءات إلى PSALM_NUMBERING_AUDIT.json مع اختبار يحمي عدد سجلات المصدر والفجوات العشر ونمط التعارض.
- لا تعديل على نصوص المزامير أو ترقيم القارئ. تبقى الفجوات بلا نص حتى يثبت شاهدها ومرجعها.


## 2026-12-05 — الدفعة الخامسة من معجم البحيرية

- ارتفع عدد المداخل البحثية من 40 إلى 41 بإضافة C1632 بعد التحقق من صفحة Coptic Dictionary Online الفردية.
- الصيغة البحيرية الصريحة: ⲗⲉⲗⲉ، Form ID: CF4735، والتصنيف فعل، والمعنى wander about.
- الشاهد البحيري في أيوب 2. حُفظت الصيغة كما يوردها المصدر، ومُيّز المدخل عن التعبير الأطول C1633 ⲗⲉⲗⲉ ⲉⲃⲟⲗ.
- امتد اختبار القاموس ليشمل المعرف الجديد، وأصبح يتحقق من 41 مدخلًا و24 معرفًا مضافًا ضمن قائمة التراكم الحالية.
- لا تفعيل تلقائي للمدخل داخل القارئ، ولا تعديل للنص الكتابي.


## 2026-12-05 — الدفعة السادسة من معجم البحيرية

- ارتفع عدد المداخل البحثية من 41 إلى 44 بإضافة ثلاثة مداخل موثقة من صفحات Coptic Dictionary Online الفردية: C9141 وC10632 وC9850.
- C9141: ⲑⲉⲁⲧⲣⲟⲛ، CF22726، اسم بمعنى المسرح، مع شواهد من أعمال قبطية بحيرية وأعمال الرسل 19.
- C10632: ⲥⲩⲛⲕⲗⲏⲧⲟⲥ، الصيغتان CF28753 وCF28754، اسم بمعنى مجلس الشيوخ الروماني، مع شاهد من حياة شنودة الجزء الثالث.
- C9850: ⲛⲁⲣⲇⲟⲥ، CF25544، اسم للناردين، مع شواهد من مرقس 14 ويوحنا 12.
- امتد اختبار القاموس إلى 44 مدخلًا و27 معرفًا في قائمة الدفعات المضافة. لم تتغير ملفات النصوص الكتابية أو عرض القارئ.
- تظل المداخل بحثية ولا تُفعّل تلقائيًا. يلزم انتظار نتيجة CI قبل اعتماد سلامة الدفعة.


## 2026-12-05 — اكتمال هدف القاموس البحيري إلى 50 مدخلًا

- ارتفع عدد المداخل البحثية الموثقة من 44 إلى 50 بإضافة C10772 وC10460 وC3646 وC3695 وC673 وC2991 بعد مراجعة صفحات Coptic Dictionary Online الفردية.
- C10772: ⲧⲣⲁⲡⲉⲍⲁ، CF29305، «مائدة/طاولة»، وشواهد من مرقس 7 والخروج 38.
- C10460: ⲥⲕⲁⲛⲇⲁⲗⲟⲛ، CF28014، «عثرة/حجر عثرة»، وشواهد من 1 كورنثوس 1 وغلاطية 5.
- C3646: ϫⲓⲛⲥⲱⲛϩ، CF9197، «ربط/تقييد»، وشاهد من المزمور 149.
- C3695: ⲥⲱⲣ، CF9304، «توزيع/جمع»، وشاهد من 1 كورنثوس 16.
- C673: رأس المدخل ⲉⲙⲓⲥⲉ، والصيغة البحيرية الفعلية ⲁⲙⲓⲥⲓ، CF2528، «الشبت»، وشاهد من متى 23. حُفظ الفرق بين الرأس والصيغة.
- C2991: ⲣⲉϥϯⲫⲁϧⲣⲓ، CF7848، «ساحر/عرّاف» بحسب سياق الشواهد، مع شواهد من دانيال 2 والتثنية 18. يحتفظ المدخل أيضًا بالمجال الدلالي الأوسع الذي يذكره المصدر.
- أصبح اختبار القاموس يثبت العدد 50، وتفرد المعرفات، ووجود الصيغ البحيرية، و33 معرفًا ضمن الدفعات المضافة.
- لا تُفعّل هذه المداخل تلقائيًا داخل القارئ، ولا تتغير النصوص الكتابية أو علامات Unicode.
- توجد ملاحظة تشغيلية على CI: بعض محاولات الاختبار السابقة أُلغيت أثناء إعداد Node، فتخطت تثبيت Playwright وتشغيل الخادم المحلي، ثم حاولت خطوة Corpus العمل دون بيئتها. لذلك لا تُعد تلك المحاولات نتيجة اختبار صالحة؛ يلزم تشغيل نهائي مستقر دون إلغاء متزامن.


## 2026-12-05 — تحديث ذاكرة التطبيق بعد اكتمال القاموس إلى 50 مدخلًا

- رُفع إصدار Service Worker من `rehla-v336` إلى `rehla-v337` بعد إضافة المداخل C1632 وC9141 وC10632 وC9850 وC10772 وC10460 وC3646 وC3695 وC673 وC2991.
- يفرض الإصدار الجديد إعادة تحميل ملف `BOHAIRIC_LEXICON_SEED.json` المحدث الذي أصبح يحتوي 50 مدخلًا بحثيًا.
- لا تتغير نصوص الكتاب المقدس أو بيانات المستخدم المحلية. المداخل الجديدة تظل في طبقة البحث والدراسة ولا تُفعّل تلقائيًا داخل القارئ.
- يلزم التحقق من نجاح بناء ونشر GitHub Pages ثم فحص تحميل v337 على الموقع.


## 2026-12-05 — نتيجة التدقيق التاريخي لأصل النص القبطي

- تُظهر المراجع الأكاديمية أن الترجمات القبطية للعهد الجديد نُقلت من اليونانية. كما يضع مشروع CoptOT العهد القديم القبطي ضمن الترجمات الابنة للسبعينية اليونانية.
- لا يجوز تعميم وصف واحد على كل طبقات البحيرية: توجد شواهد بحيرية مبكرة، ثم النسخة البحيرية الكلاسيكية التي استبدلت الصعيدية تدريجيًا في الاستعمال الكنسي. تاريخ تكوين النسخة الكلاسيكية وعلاقتها الدقيقة بالصعيدية لا يزالان محل بحث.
- يذكر Frank Feder في تحديث موسوعة Claremont Coptic Encyclopedia لعام 2023 أن ترجمة أسفار موسى الخمسة البحيرية الكلاسيكية لم تُحسم بعد من جهة استقلالها أو تأثرها بالصعيدية، وأن المقارنة المنهجية مع تاريخ النص اليوناني لم تكتمل. كما يصف مزامير البحيرية بأنها ذات تقليد ترجمي يوناني، مع مؤشرات على استقلالها عن الصعيدية واستخدام قاعدة يونانية مختلفة.
- منهج المشروع: السبعينية هي خط المقارنة الأساسي للعهد القديم القبطي، واليونانية هي الأصل المقارن للعهد الجديد. يبقى النص العبري شاهدًا نقديًا موازيًا، لا أصلًا مفترضًا للترجمة البحيرية. تُسجل المواضع التي تقارب فيها قراءة قبطية صيغة عبرية أو مراجعة يونانية أقرب إلى الماسوري دون إعادة تصنيف أصل الترجمة.
- لا يُغيّر هذا الاستنتاج نصًا أو ترقيمًا آليًا. كل تعديل لاحق يحتاج شاهدًا مخطوطيًا أو دراسة نصية محددة.


## 2026-12-05 — توسيع القاموس البحيري إلى 54 مدخلًا

- أضيفت أربعة مداخل بعد مراجعة صفحات Coptic Dictionary Online التي تعرض الصيغة البحيرية ومعرّفها وشاهدها: C10030 وC2870 وC2147 وC2090.
- C10030: ⲡⲁⲣⲁⲃⲉⲛⲓⲛ، CF26230، فعل «يتعدّى/يخالف»، وشاهد من العدد 24.
- C2870: ⲫⲓⲣⲓ (ⲉ)، CF7597 وCF7598، فعل «يعلن/يروي»، وشاهد من التاريخ اللوزياكي الجزء الأول. هذا شاهد أدبي قبطي وليس اقتباسًا كتابيًا.
- C2147: ϫⲉⲙⲧⲁⲩ، CF6002، فعل «يتلو تعويذة»، وشاهد من التثنية 18. حُفظ المعنى السياقي المرتبط بممارسات العرافة والسحر.
- C2090: ⲁⲧϯⲙⲁϯ، CF5881، صفة «غير موافق/رافض»، وشواهد من رومية 1 وأعمال الرسل 28. سجل المصدر النحوي في Scriptorium هو N بينما يصف المدخل الصيغة بأنها صفة، ولذلك حُفظ التنبيه بدل تسوية الاختلاف.
- أصبح القاموس 54 مدخلًا فريدًا. عُدّل اختبار العدد وقائمة معرفات الدفعات إلى 37، ورُفع Service Worker إلى v338.
- لا تُفعّل المداخل تلقائيًا في نص القارئ، ولا تتغير نصوص الكتاب أو أرقام الآيات.


## 2026-12-05 — الدفعة التالية من القاموس البحيري: 56 مدخلًا

- أضيف C9600 ⲗⲁⲟⲥ بصيغته البحيرية CF24515، اسم بمعنى الشعب/الأمة/الجماعة. يورد CDO شواهد من حبقوق 3 ومرقس 7 وحياة إسحق السرياني، مع تعدد الدلالات بحسب السياق.
- أضيف C4811 ⲧⲁϩⲛⲟ بصيغته البحيرية CF11587، مع المجال الدلالي «عائق/عرقلة». يذكر المصدر ارتباط معنى hindrance بتركيب ⲁⲧϭⲛⲉ-، كما يعرض استعمالات فعلية مرتبطة؛ لذلك وُثّق التنبيه ولم تُسوَّ كل الاستعمالات على معنى واحد.
- أصبح القاموس 56 مدخلًا فريدًا. ارتفع عدد معرفات الدفعات المضافة في الاختبار إلى 39، ورُفع Service Worker إلى v339.
- لا تفعيل تلقائي للمداخل في القارئ ولا تعديل للنصوص أو الترقيم.


## 2026-12-05 — تدقيق تاريخي أدق لطبقات الترجمة القبطية

- لا ينبغي الخلط بين «القبطية القديمة البحيرية» وبين «البحيرية الكلاسيكية» التي استقرت لاحقًا في المخطوطات الكنسية.
- يميز Frank Feder في تحديث Claremont Coptic Encyclopedia (22-11-2023) بين الشواهد البحيرية القديمة في بردية بودمر III (يوحنا، وتكوين 1:1–4:2) وبردية الفاتيكان القبطية 9 (الأنبياء الصغار)، المؤرختين إلى القرن الرابع، وبين النسخة البحيرية الكلاسيكية الوسيطة. ويشير إلى أن النسخة الكلاسيكية ربما نشأت في القرن السادس أو السابع، وأن احتمال المراجعة/إعادة الترجمة المنظمة قائم.
- يذكر Feder أن النسخة البحيرية الكلاسيكية لأسفار موسى الخمسة غير منشورة في طبعة نقدية شاملة، ولا تزال استقلاليتها عن الصعيدية أو تأثرها بها غير محسومة، كما لم تُنجز دراسة منهجية كاملة لعلاقتها بتاريخ النص اليوناني. لذلك لا يصح إطلاق حكم واحد على كل الشواهد البحيرية من كل العصور.
- في المزامير، يوضح Feder أن النسخة البحيرية تمثل مع النص اليوناني السكندري (B وS) ما كان يسمى تقليديًا المجموعة المصرية السفلى، لكن اكتشافات لاحقة أعادت تعقيد هذا التقسيم؛ ويظل تاريخ النص اليوناني والقبطي للمزامير قيد البحث في مشروعات CoptOT وEditio Critica Maior.
- سياسة التحرير: عند فحص أي سفر، نسجل طبقة الشاهد (قديم بحيري/كلاسيكي/مراجعة كنسية متأخرة) قبل وصف علاقته بالسبعينية أو الصعيدية. السبعينية هي الأصل المرجعي العام للعهد القديم القبطي، مع تسجيل القراءات المحلية والمراجعات دون افتراض أنها ترجمة من العبرية.
- المصدر الأكاديمي الأساسي: Frank Feder, “Old Testament, Coptic Versions of the: Update”, Claremont Coptic Encyclopedia, 22 November 2023، https://ccdl.claremont.edu/digital/api/collection/cce/id/2188/download.


## 2026-12-05 — توسيع القاموس البحيري إلى 58 مدخلًا

- أضيف C8290 ⲁⲛⲟⲙⲟⲥ، الصيغة البحيرية CF19177، بمعنى «بلا ناموس/مخالف للناموس». الشواهد في حبقوق 3 ومرقس 15 و1 كورنثوس 9، مع حفظ اختلاف المعنى بحسب السياق.
- أضيف C3693 ⲥⲉⲣⲟϫⲓ، الصيغة البحيرية CF9300، بمعنى «شوك بري/نبات الشوك»، بشاهد مباشر من متى 7. فُصل عن ألفاظ الشوك العامة.
- أصبح القاموس 58 مدخلًا فريدًا، وكل المدخلات لها صيغة بحيرية ومصدر CDO. عُدّل اختبار القاموس إلى 58 مدخلًا و41 معرفًا جديدًا، ورُفع Service Worker إلى v340.
- لا تُفعّل هذه الإضافات تلقائيًا داخل نص القارئ، ولا تغير نصوص الكتاب أو الترقيم.


## 2026-12-05 — متابعة تدقيق المزامير وترقيمها

- أُعيد فحص سجل مصدر مزامير القديس جورج: 2,458 سجل آية له نص، و10 مواضع مصدرها الأصلي يضع شرطة بدل النص. لا تزال المواضع العشرة كما هي، ولم تُملأ من ترجمة أخرى أو من التخمين.
- سجل المقارنة يضم 2,458 مرشحًا: 2,085 دعمًا نصيًا قويًا، و104 مواضع تحتاج مراجعة تشابه، و235 تعارض إحالة مع تشابه مرتفع، و34 مراجعة يدوية.
- من أصل 235 تعارضًا، 199 يظهر فيها أفضل تطابق نصي بعد رقم الآية بواحد داخل المزمور نفسه. هذا نمط تشخيصي فقط؛ لا يثبت أن ترقيم المصدر خطأ ولا يبرر إزاحة آلية.
- بقي القرار: فحص بدايات ونهايات المقاطع في كل مزمور مقابل شاهد قبطي/سبعيني مطبوع، وتسجيل القرار لكل حد على حدة. لم تُطبّق أي +1 آلية.
- المصدر الرقمي: bible/data/research/bohairic-stgeorge/PSA.json، وسجل التشخيص: bible/data/research/bohairic-stgeorge/PSALM_NUMBERING_AUDIT.json.


## 2026-12-05 — القاموس البحيري: الدفعة الثالثة إلى 60 مدخلًا

- أضيف C9455 ⲕⲗⲏⲣⲟⲛⲟⲙⲟⲥ، الصيغة البحيرية CF23981، بمعنى «وارث»، بشواهد من مرقس 12 ورومية 8 ورومية 4. فُصل معنى الشخص الوارث عن ⲕⲗⲏⲣⲟⲛⲟⲙⲓⲁ بمعنى الميراث.
- أضيف C9651 ⲗⲟⲅⲟⲥ، الصيغة البحيرية CF24717، بمعنى «كلمة/قول/خطاب/تعليم»، بشواهد أدبية من حياة إسحق الإسكندري وحياة شنوده. سُجلت كشواهد أدبية لا كاقتباس كتابي.
- أصبح القاموس 60 مدخلًا فريدًا، والاختبار يتحقق من 60 مدخلًا و43 معرفًا مضافًا. رُفع Service Worker إلى v341.
- استبعدت صراحةً مرشحين ظهرت لهم شواهد بحيرية دون Form ID صريح، ومرشحًا لم يظهر له Form بحيري. لن أضع معرفًا تقديريًا.


## 2026-12-05 — تفريق طبقات البحيرية في مراجعة الأصل

- تميّز المراجعة بين الشواهد القديمة البحيرية (مثل P. Bodmer III وP. Vatican Copt. 9، القرن الرابع) وبين البحيرية الكلاسيكية في المخطوطات اللاحقة. لا يُعاملان كنسخة نصية واحدة بلا فحص.
- بحسب Frank Feder، Old Testament, Coptic Versions of the: Update (Claremont Coptic Encyclopedia, 22 Nov 2023)، البحيرية الكلاسيكية لأسفار موسى الخمسة لم تخضع بعد لطبعة نقدية شاملة، ولا تزال علاقتها بالصعيدية وتاريخ النص اليوناني غير محسومة بحثيًا. وقد تكونت النسخة الكلاسيكية في مرحلة لاحقة، ربما القرن السادس أو السابع، مع احتمال إعادة مراجعة/ترجمة منظمة.
- بالنسبة للمزامير، يجب تجنب إسقاط تقسيمات Rahlfs القديمة ببساطة؛ اكتشاف مخطوطات يونانية وقبطية لاحقة غيّر فهم المجموعات النصية، ومشروع CoptOT وEditio Critica Maior ما زالا يدرسان التاريخ التفصيلي.
- لذلك تبقى السبعينية المرجع الأساسي للعهد القديم القبطي، مع تسجيل نوع الشاهد وتاريخه والقراءات التي قد تعكس مراجعات أو نماذج يونانية مختلفة. العبرية تُستخدم كشاهد نقدي موازٍ، لا كأصل مفترض للبحيرية.
- مرجع: https://ccdl.claremont.edu/digital/api/collection/cce/id/2188/download


## 2026-12-05 — مصدر موازٍ لتدقيق المزامير البحيرية

- عُثر على طبعة رقمية موازية لمزامير البحيرية ضمن Coptic SCRIPTORIUM، تشمل المزامير 1–151، وتعرض بيانات CTS لكل مزمور. بياناتها تسجل المصدر Marcion وHany Takla، والترجمة المرجعية الإنجليزية Brenton 1851، وإصدار corpus 6.0.0 بتاريخ 2024-10-31.
- صفحة المزمور 56 في SCRIPTORIUM تعرض النص البحيري، وبياناته تربطه بـ urn:cts:copticLit:ot.pss.bohairic_ed:56. صفحة المزمور 116 تربطه بـ urn:cts:copticLit:ot.pss.bohairic_ed:116. والمزمور 126 بـ urn:cts:copticLit:ot.pss.bohairic_ed:126. فهرس المجموعة يدرج أيضًا 75 و130 و134 و139.
- هذه ليست شهادة مخطوطية مستقلة تلقائيًا؛ metadata يذكر Marcion وHany Takla، لذلك ستُستخدم كنسخة رقمية موازية للمقارنة لا كدليل مستقل على قراءة مخطوطية.
- فحص صفحة St George للمزمور 56 أكد أن 56:13 ما زالت شرطة في المصدر، بينما يوفر SCRIPTORIUM نصًا للجزء الختامي من المزمور على مستوى الفصل. يلزم استخراج TEI أو تحليل حدود الآيات قبل اعتماد صيغة 56:13؛ لم يتم نقل أي نص إلى القاعدة بعد.
- مواضع المصدر العشرة تظل معلّمة source_placeholder حتى تنتهي المقارنة آية بآية. لا توجد تعبئة آلية.
- المراجع الرقمية: https://data.copticscriptorium.org/texts/bohairicot/19_psalmi_56/ وhttps://data.copticscriptorium.org/texts/bohairicot/19_psalmi_116/ وhttps://data.copticscriptorium.org/texts/bohairicot/19_psalmi_126/sahidica/ . ترخيص corpus المعروض CC-BY-SA.


## 2.5 Placeholder crosswalk review — 5 December 2026

The ten empty St George references are recorded with their first-pass LXX destinations in PSALM_NUMBERING_AUDIT.json:

| St George source reference (MT) | LXX destination | Review status |
|---|---|---|
| 56:13 | 55:13 | Chapter text located; verse boundary not verified |
| 75:10 | 74:10 | Chapter text located; verse boundary not verified |
| 116:16 | 115:7 | Chapter text located; verse boundary not verified |
| 116:17 | 115:8 | Chapter text located; verse boundary not verified |
| 116:18 | 115:9 | Chapter text located; verse boundary not verified |
| 116:19 | 115:10 | Chapter text located; verse boundary not verified |
| 126:6 | 125:6 | Chapter text located; verse boundary not verified |
| 130:7 | 129:7 | Chapter page not retrieved in this pass |
| 134:3 | 133:3 | Chapter text located; verse boundary not verified |
| 139:24 | 138:24 | Chapter text located; verse boundary not verified |

The special split of MT Psalm 116 is decisive: source verses 16–19 map to LXX Psalm 115:7–10, not to Psalm 116. The other references follow the established chapter-number offsets. These are destinations for collation, not permission to transplant a verse. The inspected SCRIPTORIUM chapter views did not establish the exact verse boundaries for any of these ten targets. Accordingly, zero readings were imported and all ten St George gaps remain empty.

The SCRIPTORIUM witness is still a digital parallel text attributed in its metadata to Marcion and Hany Takla, not an independent manuscript witness. A verse-level decision still requires isolating the corresponding Coptic segment and checking it against an appropriate printed or manuscript witness.


## 2.6 Coptic Reader block-level comparison — 5 December 2026

The pinned Coptic Reader data file was fetched directly from pishoyg/coptic at commit 7b01dfdf2d86fa33c95982480b755b31adda5eeb. All ten LXX destinations have a corresponding reader block candidate. Eight targets have explicit Greek verse numerals in the block's Greek field. Two are identified by the reader block reference only.

Important grouped blocks:
- LXX 74:10 appears in reader block Psalm 74:9, together with Greek verse 11; the Bohairic field has two internal markers.
- LXX 115:7 appears in Psalm 115b:6. LXX 115:8–10 are grouped in Psalm 115b:7, where three Greek verse markers share two Coptic internal markers.
- LXX 133:3 appears in Psalm 133:2 alongside verse 2, without a separate Coptic internal marker for verse 3.
- LXX 138:24 appears in Psalm 138:23 alongside verse 23, without a separate Coptic internal marker for verse 24.

This is a useful collation witness based on Claudius Labib 1897, not the St George source text and not an independently verified manuscript reading. Its reference blocks, Greek verse markers and Coptic internal numerals must remain separate evidence fields. All ten St George placeholders remain empty. No text has been imported.

The machine-readable record is in PSALM_NUMBERING_AUDIT.json under coptic_reader_placeholder_comparison and each placeholder's coptic_reader_comparison object. Source: https://github.com/pishoyg/coptic/blob/7b01dfdf2d86fa33c95982480b755b31adda5eeb/bible/stshenouda_org/data/raw/Psalms.json


## 2.7 Source coverage versus placeholder count — critical finding

The ten empty St George reference positions do not necessarily represent ten missing textual units. Direct comparison of the St George neighboring records with the Coptic Reader/Labib 1897 blocks indicates that eight LXX target units are already present inside the immediately preceding St George source record:

| Empty St George reference | Candidate text already present in | LXX target evidence |
|---|---|---|
| 75:10 | 75:9 | Reader block Psalm 74:9 contains Greek 74:10–11 |
| 116:16 | 116:14 | Reader block Psalm 115b:6 contains Greek 115:7 |
| 116:17–19 | 116:15 | Reader block Psalm 115b:7 contains Greek 115:8–10 |
| 126:6 | 126:5 | Reader block Psalm 125:5 contains Greek 125:5–6 |
| 134:3 | 134:2 | Reader block Psalm 133:2 contains Greek 133:2–3 |
| 139:24 | 139:23 | Reader block Psalm 138:23 contains Greek 138:23–24 |

Two positions remain candidates for genuinely absent text: 56:13 and 130:7. For 56:13, St George 56:11 and 56:12 contain duplicate text, while the Labib 1897 comparison block Psalm 55:13 has an additional closing clause. For 130:7, St George 130:6 aligns with LXX 129:6, while the comparison witness has a separate Bohairic block for LXX 129:7.

This assessment changes the work item from “fill ten gaps” to “repair verse segmentation and verify two candidate missing readings.” It does not authorize any text import. The original St George source and an appropriate printed/manuscript witness must decide whether the adjacent records should be split, renumbered, or left as printed. Preserve the raw source and the ten placeholder records until that review is complete.


## 2.8 Confirmation on the original St George pages

The original St George chapter pages were reopened for the two candidate missing readings. Both source pages explicitly display a dash in the Bohairic field:
- Psalm 56:13: dash at the Bohairic field; the same verse page displays the corresponding Greek closing clause. https://stgeorgesaman.com/coptic/coptic-bible/psalms_56/
- Psalm 130:7: dash at the Bohairic field; the same verse page displays the corresponding Greek LXX 129:7 clause. https://stgeorgesaman.com/coptic/coptic-bible/psalms_130/

A normalized comparison of six adjacent St George records with their matching Coptic Reader blocks produced 100% character-sequence matches after removing display-only verse labels, punctuation/spacing differences and normalizing the Lord abbreviation. These pairs are 75:9 / Psalm 74:9, 116:14 / Psalm 115b:6, 116:15 / Psalm 115b:7, 126:5 / Psalm 125:5, 134:2 / Psalm 133:2, and 139:23 / Psalm 138:23. This strongly supports that the eight apparent missing references are already represented inside adjacent source records, though it does not authorize splitting or renumbering without source review.

The two source dashes remain the only candidate missing textual units. The Coptic Reader supplies comparison candidates, not an automatic replacement. No text has been imported.


## Lexicon additions — 5 December 2026

Two further entries were admitted after individual Coptic Dictionary Online verification:
- C8288, ⲁⲛⲟⲙⲓⲁ, Bohairic form CF19167; lawlessness, transgression, act of iniquity. Bohairic attestations: Ezekiel 12, Job 27, Lamentations 4.
- C8092, ⲁⲇⲓⲕⲓⲁ, Bohairic form CF18384; wrongdoing, injustice, unrighteousness. Bohairic attestations: Job 36, Psalm 72, James 3.

The entries remain distinct from one another and from C8290 (ⲁⲛⲟⲙⲟⲥ). The lexicon now contains 63 unique entries. Every entry has a Bohairic B form; 58 have an explicit Form ID, while five older records still lack an explicit Form ID. The three new entries each have an explicit B Form ID. Sources: https://coptic-dictionary.org/entry.py?tla=C8288 and https://coptic-dictionary.org/entry.py?tla=C8092.


### Lexicon metadata precision — 5 December 2026

The 63-entry seed contains a Bohairic B form for every entry. 58 entries currently have an explicit Form ID; five older legacy records still have a Bohairic form but no explicit Form ID in the stored record. The three entries admitted in the latest expansion (C8288, C8092 and C10028) each have an explicit B Form ID. The policy for new additions remains strict: do not add a new entry without an explicit B Form ID and a source page.


## Study-card integration — 5 December 2026

The Bohairic lexical attestation study card now includes C8288 (ⲁⲛⲟⲙⲓⲁ), C8092 (ⲁⲇⲓⲕⲓⲁ) and C10028 (ⲡⲁⲣⲁⲃⲁⲧⲏⲥ), with explicit Bohairic Form IDs, grammatical categories, biblical attestations and individual CDO source URLs. The card teaches the semantic distinction between lawlessness/transgression (ἀνομία), injustice/wrongdoing (ἀδικία), the transgressor (παραβάτης) and the verb 'to transgress' (παραβαίνειν).