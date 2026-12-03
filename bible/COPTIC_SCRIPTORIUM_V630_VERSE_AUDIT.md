# Coptic SCRIPTORIUM v6.3.0 Bohairic OT verse integrity audit

Commit: d6332e37c7f92c737f51deb4f6e7ee872bfd603f
Chapter files scanned: 637
Books scanned: 24

## Result

Files with any integrity issue: 48
Files with phrase tags crossing verse boundaries: 19
Malformed files whose recovered verse-label sets match the local v6.0.0 corpus: 9
Malformed files with label-set differences: 10

| Book | Chapters | Verse rows | Gap files | Duplicate-label files | Non-NFC files | Empty-text files | No-Coptic files | Lacuna files | Missing-metadata files |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Abdias | 1 | 21 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Aggaeus | 2 | 38 | 0 | 0 | 0 | 0 | 1 | 0 | 0 |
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


## Recovered verse-label comparison

Comparison baseline: COP-BOHAIRIC-OT v6.0.0 JSONL. This is a diagnostic comparison only; it does not establish which edition is authoritative or approve import.

| File | Chapter | Source labels | Local labels | Missing in source | Extra in source | Sets match |
|---|---:|---:|---:|---|---|---|
| 01_Genesis_09.xml | 9 | 29 | 29 | [] | [] | yes |
| 01_Genesis_22.xml | 22 | 24 | 24 | [] | [] | yes |
| 01_Genesis_24.xml | 24 | 67 | 67 | [] | [] | yes |
| 01_Genesis_30.xml | 30 | 43 | 43 | [] | [] | yes |
| 02_Exodus_05.xml | 5 | 23 | 23 | [] | [] | yes |
| 02_Exodus_36.xml | 36 | 40 | 40 | [] | [] | yes |
| 02_Exodus_39.xml | 39 | 23 | 23 | [] | [] | yes |
| 02_Exodus_40.xml | 40 | 32 | 32 | [] | [] | yes |
| 03_Leviticus_27.xml | 27 | 34 | 34 | [] | [] | yes |
| 04_Numeri_01.xml | 1 | 54 | 0 | [] | [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54] | no |
| 04_Numeri_03.xml | 3 | 51 | 0 | [] | [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51] | no |
| 04_Numeri_08.xml | 8 | 26 | 0 | [] | [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26] | no |
| 04_Numeri_11.xml | 11 | 35 | 0 | [] | [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35] | no |
| 05_Deuteronomium_13.xml | 13 | 18 | 0 | [] | [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18] | no |
| 05_Deuteronomium_17.xml | 17 | 20 | 0 | [] | [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20] | no |
| 05_Deuteronomium_19.xml | 19 | 21 | 0 | [] | [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21] | no |
| 18_Iob_11.xml | 11 | 20 | 0 | [] | [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20] | no |
| 19_Psalmi_102.xml | 102 | 20 | 0 | [] | [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19] | no |
| 24_Ieremias_24.xml | 24 | 10 | 0 | [] | [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] | no |


## Source metadata

Language metadata: [{"ident": "cop", "text": "Sahidic Coptic", "files": 618}]
CTS title edition refs: [{"edition": "bohairic_ed", "files": 637}]
License metadata: [{"target": "https://creativecommons.org/licenses/by/4.0/", "text": "CC-BY 4.0", "files": 618}]

The audit records source metadata exactly as encoded in the TEI.

Global metadata finding: the language label says Sahidic Coptic, while CTS title refs identify the edition as bohairic_ed. The inspected Bohairic forms support a metadata-conflict classification; this audit does not rewrite the source label.

## Decision

Do not import or replace the application corpus from this audit alone. Any file with numbering, text, language metadata, or provenance concerns requires book-level review before publication.
