# Coptic SCRIPTORIUM v6.3.0 Bohairic OT verse integrity audit

Commit: d6332e37c7f92c737f51deb4f6e7ee872bfd603f
Chapter files scanned: 637
Books scanned: 24

## Result

Files with any integrity issue: 48
Files with phrase tags crossing verse boundaries: 19

| Book | Chapters | Verse rows | Gap files | Duplicate-label files | Non-NFC files | Empty-text files | No-Coptic files | Lacuna files | Missing-metadata files |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Abdias | 1 | 21 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Aggaeus | 2 | 38 | 0 | 0 | 0 | 0 | 1 | 0 | 0 |
| Amos | 9 | 147 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Daniel | 19 | 623 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Deuteronomium | 34 | 900 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Exodus | 40 | 1053 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| Ezechiel | 48 | 1274 | 0 | 0 | 0 | 0 | 8 | 8 | 0 |
| Genesis | 50 | 1368 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Habacuc | 3 | 56 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Ieremias | 52 | 1399 | 0 | 0 | 0 | 0 | 17 | 17 | 0 |
| Iob | 42 | 1051 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| Ioel | 3 | 73 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Ionas | 4 | 48 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Isaias | 66 | 1291 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Lamentationes | 5 | 154 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Leviticus | 27 | 825 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Malachias | 4 | 55 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Michaeas | 7 | 104 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Nahum | 3 | 47 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Numeri | 36 | 1121 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Osee | 14 | 197 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Psalmi | 151 | 2295 | 0 | 0 | 0 | 0 | 1 | 1 | 0 |
| Sophonias | 3 | 53 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Zacharias | 14 | 211 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |


## Source metadata

Language metadata: [{"ident": "cop", "text": "Sahidic Coptic", "files": 618}]
License metadata: [{"target": "https://creativecommons.org/licenses/by/4.0/", "text": "CC-BY 4.0", "files": 618}]

The audit records source metadata exactly as encoded in the TEI.

Global metadata finding: the language label is Sahidic Coptic in 618 files even though the audited directory is named bohairic.ot. The audit does not rewrite this metadata.

## Decision

Do not import or replace the application corpus from this audit alone. Any file with numbering, text, language metadata, or provenance concerns requires book-level review before publication.
