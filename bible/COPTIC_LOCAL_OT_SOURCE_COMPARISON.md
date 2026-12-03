# Local Bohairic OT corpus comparison against Coptic SCRIPTORIUM v6.3.0

Pinned commit: d6332e37c7f92c737f51deb4f6e7ee872bfd603f

Method: compare NFC-normalized Unicode character sequences after removing whitespace and only source <m> markup. No source text is modified.

## Summary

- Local books: 12
- Active reader files: 19
- Books with local baseline: 12
- Books passed: 9
- Books with differences: 3
- Books without local baseline: 12
- Source verse records: 14994
- Local verse records: 4453
- Exact character matches: 4408
- Text mismatches: 45
- Source keys missing locally: 0
- Local keys not in source: 0

| Book | Status | Source rows | Local rows | Exact | Missing | Extra | Text mismatches |
|---|---|---:|---:|---:|---:|---:|---:|
| AMO | PASS | 147 | 147 | 147 | 0 | 0 | 0 |
| DAN | NO_LOCAL_BASELINE | 623 | 0 | 0 | 623 | 0 | 0 |
| DEU | NO_LOCAL_BASELINE | 959 | 0 | 0 | 959 | 0 | 0 |
| EXO | DIFFERENCES_FOUND | 1171 | 1171 | 1152 | 0 | 0 | 19 |
| EZK | NO_LOCAL_BASELINE | 1274 | 0 | 0 | 1274 | 0 | 0 |
| GEN | DIFFERENCES_FOUND | 1531 | 1531 | 1507 | 0 | 0 | 24 |
| HAB | PASS | 56 | 56 | 56 | 0 | 0 | 0 |
| HAG | NO_LOCAL_BASELINE | 38 | 0 | 0 | 38 | 0 | 0 |
| HOS | PASS | 197 | 197 | 197 | 0 | 0 | 0 |
| ISA | NO_LOCAL_BASELINE | 1291 | 0 | 0 | 1291 | 0 | 0 |
| JER | NO_LOCAL_BASELINE | 1409 | 0 | 0 | 1409 | 0 | 0 |
| JOB | NO_LOCAL_BASELINE | 1071 | 0 | 0 | 1071 | 0 | 0 |
| JOL | NO_LOCAL_BASELINE | 73 | 0 | 0 | 73 | 0 | 0 |
| JON | PASS | 48 | 48 | 48 | 0 | 0 | 0 |
| LAM | NO_LOCAL_BASELINE | 154 | 0 | 0 | 154 | 0 | 0 |
| LEV | DIFFERENCES_FOUND | 859 | 859 | 857 | 0 | 0 | 2 |
| MAL | PASS | 55 | 55 | 55 | 0 | 0 | 0 |
| MIC | PASS | 104 | 104 | 104 | 0 | 0 | 0 |
| NAM | NO_LOCAL_BASELINE | 47 | 0 | 0 | 47 | 0 | 0 |
| NUM | NO_LOCAL_BASELINE | 1287 | 0 | 0 | 1287 | 0 | 0 |
| OBA | PASS | 21 | 21 | 21 | 0 | 0 | 0 |
| PSA | NO_LOCAL_BASELINE | 2315 | 0 | 0 | 2315 | 0 | 0 |
| ZEC | PASS | 211 | 211 | 211 | 0 | 0 | 0 |
| ZEP | PASS | 53 | 53 | 53 | 0 | 0 | 0 |


No local text is rewritten by this comparison. A missing local baseline is not treated as a text mismatch.
