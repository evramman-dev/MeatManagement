# Coptic SCRIPTORIUM v6.3.0 Bohairic OT verse integrity audit

Commit: d6332e37c7f92c737f51deb4f6e7ee872bfd603f
Chapter files scanned: 637
Books scanned: 24

## Result

Files with any integrity issue: 48
Files with phrase tags crossing verse boundaries (recovered or requiring tolerant fallback): 19
Malformed files whose recovered verse-label sets match the local v6.0.0 corpus: 9
Malformed files with label-set differences: 0
Malformed files without local comparison baseline: 10

| Book | Chapters | Verse rows | Gap files | Duplicate-label files | Non-NFC files | Empty-text files | No-Coptic files | Lacuna files | Missing-metadata files |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Abdias | 1 | 21 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Aggaeus | 2 | 38 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| Amos | 9 | 147 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Daniel | 19 | 623 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Deuteronomium | 34 | 959 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Exodus | 40 | 1171 | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| Ezechiel | 48 | 1274 | 0 | 0 | 0 | 0 | 8 | 8 | 0 |
| Genesis | 50 | 1531 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Habacuc | 3 | 56 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Ieremias | 52 | 1409 | 0 | 0 | 0 | 0 | 17 | 17 | 0 |
| Iob | 42 | 1071 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| Ioel | 3 | 73 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Ionas | 4 | 48 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Isaias | 66 | 1291 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Lamentationes | 5 | 154 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Leviticus | 27 | 859 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Malachias | 4 | 55 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Michaeas | 7 | 104 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Nahum | 3 | 47 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Numeri | 36 | 1287 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Osee | 14 | 197 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Psalmi | 151 | 2315 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| Sophonias | 3 | 53 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Zacharias | 14 | 211 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |


## Missing verse labels

These labels do not appear in the pinned source chapter file. A matching local label set does not prove that either edition contains the complete chapter.
- 02_Exodus_25.xml: 6
- 02_Exodus_40.xml: 7, 11, 28, 30, 31, 32


## Recovered verse-label comparison

Comparison baseline: active COP-BOHAIRIC-OT reader JSONL files; row-level source provenance may vary. This is a diagnostic comparison only; it does not establish which edition is authoritative or approve import.

| File | Chapter | Source labels | Local labels | Missing in source | Extra in source | Comparison |
|---|---:|---:|---:|---|---|---|
| 01_Genesis_09.xml | 9 | 29 | 29 | [] | [] | match |
| 01_Genesis_22.xml | 22 | 24 | 24 | [] | [] | match |
| 01_Genesis_24.xml | 24 | 67 | 67 | [] | [] | match |
| 01_Genesis_30.xml | 30 | 43 | 43 | [] | [] | match |
| 02_Exodus_05.xml | 5 | 23 | 23 | [] | [] | match |
| 02_Exodus_36.xml | 36 | 40 | 40 | [] | [] | match |
| 02_Exodus_39.xml | 39 | 23 | 23 | [] | [] | match |
| 02_Exodus_40.xml | 40 | 32 | 32 | [] | [] | match |
| 03_Leviticus_27.xml | 27 | 34 | 34 | [] | [] | match |
| 04_Numeri_01.xml | 1 | 54 | n/a | n/a | n/a | no local baseline |
| 04_Numeri_03.xml | 3 | 51 | n/a | n/a | n/a | no local baseline |
| 04_Numeri_08.xml | 8 | 26 | n/a | n/a | n/a | no local baseline |
| 04_Numeri_11.xml | 11 | 35 | n/a | n/a | n/a | no local baseline |
| 05_Deuteronomium_13.xml | 13 | 18 | n/a | n/a | n/a | no local baseline |
| 05_Deuteronomium_17.xml | 17 | 20 | n/a | n/a | n/a | no local baseline |
| 05_Deuteronomium_19.xml | 19 | 21 | n/a | n/a | n/a | no local baseline |
| 18_Iob_11.xml | 11 | 20 | n/a | n/a | n/a | no local baseline |
| 19_Psalmi_102.xml | 102 | 20 | n/a | n/a | n/a | no local baseline |
| 24_Ieremias_24.xml | 24 | 10 | n/a | n/a | n/a | no local baseline |


## Source metadata

Raw language metadata (all files): [{"ident": "cop", "text": "Sahidic Coptic", "files": 637}]
XML-parsed language metadata: [{"ident": "cop", "text": "Sahidic Coptic", "files": 637}]
CTS title edition refs: [{"edition": "bohairic_ed", "files": 637}]
License metadata: [{"target": "https://creativecommons.org/licenses/by/4.0/", "text": "CC-BY 4.0", "files": 637}]

The audit records source metadata exactly as encoded in the TEI.

Global metadata finding: the language label says Sahidic Coptic, while CTS title refs identify the edition as bohairic_ed. The inspected Bohairic forms support a metadata-conflict classification; this audit does not rewrite the source label.

## Decision

Do not import or replace the application corpus from this audit alone. Any file with numbering, text, language metadata, or provenance concerns requires book-level review before publication.
