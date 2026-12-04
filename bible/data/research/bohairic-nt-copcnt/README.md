# Bohairic NT — COPCNT research candidate

Status: research-only candidate, not app data.

This folder contains a verse-aligned extraction of the public-domain eBible COPCNT text. The 27 books are stored separately as JSON. Each file includes every canonical NT reference in the eBible vref sequence; missing source verses remain null and are not filled from another edition.

Source: [eBible COPCNT](https://ebible.org/find/details.php?id=copcnt), [BibleNLP/ebible](https://github.com/BibleNLP/ebible), pinned commit `2bde52b4c2cfd7056cf4ed07c48969647df79744`. The source notice declares Public Domain and traces the text to Deir Anba Bishoi. The exact printed edition remains unidentified. The text shows Bohairic forms such as ϧⲉⲛ, ⲛⲉⲙ and ⲫϯ; an independent catalogue labels it Bohairic narrative form. A conflicting older subject heading is retained in the audit record.

The extraction has 7,957 reference rows and 7,955 populated texts. The two null slots have different explanations: Acts 8:40 is absent from COPCNT but present in a separate Horner-based digital witness; Revelation 12:18 is a verse-boundary shift whose corresponding clause is included at the beginning of Revelation 13:1 in COPCNT, Horner-based COPBHC and Greek RP2018. Acts 24:7 is present here but absent from the Horner-based COPBHC baseline. Six Horner baseline references are placeholders rather than verse text. See `index.json` and `QA_REPORT.json`.

Unicode in the source: U+0307 jinkim, U+0305 abbreviation overline, U+035E double macron in abbreviation patterns, and U+2CFF morphological divider. U+2CF0/U+2CF1 breathing signs are absent from this corpus. Do not treat U+2CFF as a breathing mark. eBible says New Athena Unicode is required for proper display.

The normalized comparison against COPBHC is a heuristic only: 4,069 of 7,949 comparable verses normalize identically; 3,880 differ. Keep the editions as separate witnesses. Do not import this candidate into the reader until the verse gaps, variants, dialect and font rendering are reviewed.


The separate witness and alignment notes are recorded in `bible/data/research/bohairic-nt-horner-witness.json`. It is research data only and is not merged into the COPCNT files or the reader.


A third witness for the Revelation 13 opening clause is Coptic SCRIPTORIUM's Bohairic NT v6 corpus (`urn:cts:copticLit:nt.rev.bohairic:13`, CC-BY-SA). Its chapter view begins with the same clause. Segmentation and tagging are automatic, so retain it as a separate textual witness and inspect its TEI/PAULA data before using its verse alignment.

Coptic SCRIPTORIUM's Bohairic NT v6 TEI also contains Acts 8:40 (`urn:cts:copticLit:nt.acts.bohairic:08`). Its automatic word/morpheme segmentation is preserved as a token sequence in the separate witness file. Do not normalize spacing or merge it into COPCNT without TEI-aware collation.


جرد TEI المثبت لمجموعة Coptic SCRIPTORIUM v6 يحتوي 260 ملف فصل تغطي 27 سفرًا من العهد الجديد. هذا يثبت تغطية الفصول فقط، ولا يثبت اكتمال كل الآيات. تفاصيل الفصول والخطوات التالية في `bible/data/research/coptic-scriptorium-bohairic-nt-inventory.json`.
