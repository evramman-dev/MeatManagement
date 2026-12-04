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

