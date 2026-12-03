#!/usr/bin/env python3
"""Create a reproducible review of Bohairic SCRIPTORIUM books not yet admitted to the reader."""
from __future__ import annotations
import argparse, collections, gzip, json, pathlib, re

BOOKS = {
    "gen": ("GEN", "التكوين"), "exod": ("EXO", "الخروج"),
    "num": ("NUM", "العدد"), "deut": ("DEU", "التثنية"),
    "job": ("JOB", "أيوب"), "pss": ("PSA", "المزامير"),
    "isa": ("ISA", "إشعياء"), "jer": ("JER", "إرميا"),
    "lam": ("LAM", "مراثي إرميا"), "ezek": ("EZK", "حزقيال"),
    "dan": ("DAN", "دانيال"), "joel": ("JOL", "يوئيل"),
    "nah": ("NAM", "ناحوم"), "hag": ("HAG", "حجي"),
}


# Research-only many-to-many mapping. The reader does not consume it.
ALIGNMENT_MAPS = json.loads(r'''[{"mapping_id":"GEN-05-31-32","book_id":"GEN","source_records":[{"chapter":5,"verse_label":"31"}],"reference_verses":[{"system":"Brenton English 1851","chapter":5,"verse":"31"},{"system":"Brenton English 1851","chapter":5,"verse":"32"}],"relationship":"one_to_many","status":"confirmed"},{"mapping_id":"GEN-17-25-26","book_id":"GEN","source_records":[{"chapter":17,"verse_label":"25"}],"reference_verses":[{"system":"Brenton English 1851","chapter":17,"verse":"25"},{"system":"Brenton English 1851","chapter":17,"verse":"26"}],"relationship":"one_to_many","status":"confirmed"},{"mapping_id":"GEN-17-26-27","book_id":"GEN","source_records":[{"chapter":17,"verse_label":"26"}],"reference_verses":[{"system":"Brenton English 1851","chapter":17,"verse":"27"}],"relationship":"one_to_one","status":"confirmed"},{"mapping_id":"NUM-21-34-35","book_id":"NUM","source_records":[{"chapter":21,"verse_label":"34"}],"reference_verses":[{"system":"Brenton English 1851","chapter":21,"verse":"34"},{"system":"Brenton English 1851","chapter":21,"verse":"35"}],"relationship":"one_to_many","status":"confirmed"},{"mapping_id":"GEN-31-51","book_id":"GEN","source_records":[{"chapter":31,"verse_label":"51"}],"reference_verses":[{"system":"Greek LXX","chapter":31,"verse":"52"},{"system":"Brenton English 1851","chapter":31,"verse":"52"}],"relationship":"source_label_shift","status":"confirmed_text_mapping_candidate","note":"The Coptic text in source 31:51 corresponds to 31:52; its English candidate instead points to Brenton 31:50a / Greek 31:51."},{"mapping_id":"GEN-31-52","book_id":"GEN","source_records":[{"chapter":31,"verse_label":"52"}],"reference_verses":[{"system":"Greek LXX","chapter":31,"verse":"53"},{"system":"Brenton English 1851","chapter":31,"verse":"53"}],"relationship":"source_label_shift","status":"confirmed_text_mapping_candidate"},{"mapping_id":"GEN-31-53","book_id":"GEN","source_records":[{"chapter":31,"verse_label":"53"}],"reference_verses":[{"system":"Greek LXX","chapter":31,"verse":"54"},{"system":"Brenton English 1851","chapter":31,"verse":"54"}],"relationship":"source_label_shift","status":"confirmed_text_mapping_candidate"},{"mapping_id":"GEN-31-54","book_id":"GEN","source_records":[{"chapter":31,"verse_label":"54"}],"reference_verses":[{"system":"Greek LXX","chapter":31,"verse":"55"},{"system":"Brenton English 1851","chapter":32,"verse":"1"}],"relationship":"chapter_boundary_shift","status":"confirmed_text_mapping_candidate"},{"mapping_id":"GEN-31-51-GAP","book_id":"GEN","source_records":[],"candidate_records":[{"chapter":31,"verse_label":"51","field":"english_alignment_candidate"}],"reference_verses":[{"system":"Greek LXX","chapter":31,"verse":"51"},{"system":"Brenton English 1851","chapter":31,"verse":"50a"}],"relationship":"unlocated_reference","status":"unresolved_source_coverage","note":"Brenton 31:50a / Greek 31:51 was not located in reviewed Coptic records 31:49–54. This is a gap in the pinned TEI data, not proof of absence from all Bohairic witnesses."},{"mapping_id":"GEN-35-16","book_id":"GEN","source_records":[{"chapter":35,"verse_label":"16","role":"Hebrew 35:21 phrase within LXX 35:16"},{"chapter":35,"verse_label":"17","role":"remaining LXX 35:16 clause"}],"reference_verses":[{"system":"Greek LXX","chapter":35,"verse":"16"},{"system":"Brenton English 1851","chapter":35,"verse":"16"}],"relationship":"many_to_one","status":"confirmed_split_verse_alignment"},{"mapping_id":"GEN-35-18","book_id":"GEN","source_records":[{"chapter":35,"verse_label":"18"}],"reference_verses":[{"system":"Greek LXX","chapter":35,"verse":"17"},{"system":"Brenton English 1851","chapter":35,"verse":"17"}],"relationship":"source_label_shift","status":"confirmed_text_mapping_candidate"},{"mapping_id":"GEN-35-19","book_id":"GEN","source_records":[{"chapter":35,"verse_label":"19"}],"reference_verses":[{"system":"Greek LXX","chapter":35,"verse":"18"},{"system":"Brenton English 1851","chapter":35,"verse":"18"}],"relationship":"source_label_shift","status":"confirmed_text_mapping_candidate"},{"mapping_id":"GEN-35-20","book_id":"GEN","source_records":[{"chapter":35,"verse_label":"20"}],"reference_verses":[{"system":"Greek LXX","chapter":35,"verse":"19"},{"system":"Brenton English 1851","chapter":35,"verse":"19"}],"relationship":"source_label_shift","status":"confirmed_text_mapping_candidate"},{"mapping_id":"GEN-35-21","book_id":"GEN","source_records":[{"chapter":35,"verse_label":"21"}],"reference_verses":[{"system":"Greek LXX","chapter":35,"verse":"20"},{"system":"Brenton English 1851","chapter":35,"verse":"20"}],"relationship":"source_label_shift","status":"confirmed_text_mapping_candidate"},{"mapping_id":"GEN-35-22","book_id":"GEN","source_records":[{"chapter":35,"verse_label":"22"}],"reference_verses":[{"system":"Greek LXX","chapter":35,"verse":"22a"},{"system":"Brenton English 1851","chapter":35,"verse":"22a"}],"relationship":"source_label_shift","status":"confirmed_text_mapping_candidate"},{"mapping_id":"GEN-35-23","book_id":"GEN","source_records":[{"chapter":35,"verse_label":"23"}],"reference_verses":[{"system":"Greek LXX","chapter":35,"verse":"22b"},{"system":"Brenton English 1851","chapter":35,"verse":"22b"}],"relationship":"source_label_shift","status":"confirmed_text_mapping_candidate"},{"mapping_id":"GEN-35-24","book_id":"GEN","source_records":[{"chapter":35,"verse_label":"24"}],"reference_verses":[{"system":"Greek LXX","chapter":35,"verse":"23"},{"system":"Brenton English 1851","chapter":35,"verse":"23"}],"relationship":"source_label_shift","status":"confirmed_text_mapping_candidate"},{"mapping_id":"GEN-35-25","book_id":"GEN","source_records":[{"chapter":35,"verse_label":"25"}],"reference_verses":[{"system":"Greek LXX","chapter":35,"verse":"24"},{"system":"Brenton English 1851","chapter":35,"verse":"24"}],"relationship":"source_label_shift","status":"confirmed_text_mapping_candidate"},{"mapping_id":"GEN-35-26","book_id":"GEN","source_records":[{"chapter":35,"verse_label":"26"}],"reference_verses":[{"system":"Greek LXX","chapter":35,"verse":"25"},{"system":"Brenton English 1851","chapter":35,"verse":"25"}],"relationship":"source_label_shift","status":"confirmed_text_mapping_candidate"},{"mapping_id":"GEN-35-27","book_id":"GEN","source_records":[{"chapter":35,"verse_label":"27"}],"reference_verses":[{"system":"Greek LXX","chapter":35,"verse":"26"},{"system":"Brenton English 1851","chapter":35,"verse":"26"}],"relationship":"source_label_shift","status":"confirmed_text_mapping_candidate"},{"mapping_id":"GEN-35-28","book_id":"GEN","source_records":[{"chapter":35,"verse_label":"28"}],"reference_verses":[{"system":"Greek LXX","chapter":35,"verse":"27"},{"system":"Brenton English 1851","chapter":35,"verse":"27"}],"relationship":"source_label_shift","status":"confirmed_text_mapping_candidate"},{"mapping_id":"GEN-35-29","book_id":"GEN","source_records":[{"chapter":35,"verse_label":"29"}],"reference_verses":[{"system":"Greek LXX","chapter":35,"verse":"28"},{"system":"Brenton English 1851","chapter":35,"verse":"28"}],"relationship":"source_label_shift","status":"confirmed_text_mapping_candidate"},{"mapping_id":"GEN-35-30","book_id":"GEN","source_records":[{"chapter":35,"verse_label":"30"}],"reference_verses":[{"system":"Greek LXX","chapter":35,"verse":"29"},{"system":"Brenton English 1851","chapter":35,"verse":"29"}],"relationship":"source_label_shift","status":"confirmed_text_mapping_candidate"}]''')

ALIGNMENT_MAPS.append({"mapping_id":"EXO-25-5A","book_id":"EXO","source_records":[],"candidate_records":[{"chapter":25,"verse_label":"5","field":"english_alignment_candidate"}],"reference_verses":[{"system":"Greek LXX","chapter":25,"verse":"5a"}],"relationship":"unlocated_reference","status":"unresolved_source_coverage","note":"The pinned SCRIPTORIUM source has no independent record for Greek LXX 25:5a. Coptic source 25:5 and its English alignment candidate cover the ram skins, blue skins, and incorruptible wood only; they do not contain the oil-for-lighting and incense/spices clause represented by Greek 25:5a. This is unresolved coverage in the pinned TEI data, not proof of absence from all Bohairic witnesses."})
ALIGNMENT_MAPS.extend([{"mapping_id":"JOEL-02-28-32","book_id":"JOEL","source_records":[{"chapter":2,"verse_label":"28"},{"chapter":2,"verse_label":"29"},{"chapter":2,"verse_label":"30"},{"chapter":2,"verse_label":"31"},{"chapter":2,"verse_label":"32"}],"reference_verses":[{"system":"Greek LXX","chapter":3,"verse":"1"},{"system":"Greek LXX","chapter":3,"verse":"2"},{"system":"Greek LXX","chapter":3,"verse":"3"},{"system":"Greek LXX","chapter":3,"verse":"4"},{"system":"Greek LXX","chapter":3,"verse":"5"}],"relationship":"chapter_boundary_shift","status":"confirmed_text_match","note":"Coptic source chapter 2 continues through its records 2:28–2:32, which match Greek LXX Joel 3:1–5 respectively. The Coptic chapter boundary occurs after this material."},{"mapping_id":"JOEL-03-01-21","book_id":"JOEL","source_records":[{"chapter":3,"verse_label":"1"},{"chapter":3,"verse_label":"2"},{"chapter":3,"verse_label":"3"},{"chapter":3,"verse_label":"4"},{"chapter":3,"verse_label":"5"},{"chapter":3,"verse_label":"6"},{"chapter":3,"verse_label":"7"},{"chapter":3,"verse_label":"8"},{"chapter":3,"verse_label":"9"},{"chapter":3,"verse_label":"10"},{"chapter":3,"verse_label":"11"},{"chapter":3,"verse_label":"12"},{"chapter":3,"verse_label":"13"},{"chapter":3,"verse_label":"14"},{"chapter":3,"verse_label":"15"},{"chapter":3,"verse_label":"16"},{"chapter":3,"verse_label":"17"},{"chapter":3,"verse_label":"18"},{"chapter":3,"verse_label":"19"},{"chapter":3,"verse_label":"20"},{"chapter":3,"verse_label":"21"}],"reference_verses":[{"system":"Greek LXX","chapter":4,"verse":"1"},{"system":"Greek LXX","chapter":4,"verse":"2"},{"system":"Greek LXX","chapter":4,"verse":"3"},{"system":"Greek LXX","chapter":4,"verse":"4"},{"system":"Greek LXX","chapter":4,"verse":"5"},{"system":"Greek LXX","chapter":4,"verse":"6"},{"system":"Greek LXX","chapter":4,"verse":"7"},{"system":"Greek LXX","chapter":4,"verse":"8"},{"system":"Greek LXX","chapter":4,"verse":"9"},{"system":"Greek LXX","chapter":4,"verse":"10"},{"system":"Greek LXX","chapter":4,"verse":"11"},{"system":"Greek LXX","chapter":4,"verse":"12"},{"system":"Greek LXX","chapter":4,"verse":"13"},{"system":"Greek LXX","chapter":4,"verse":"14"},{"system":"Greek LXX","chapter":4,"verse":"15"},{"system":"Greek LXX","chapter":4,"verse":"16"},{"system":"Greek LXX","chapter":4,"verse":"17"},{"system":"Greek LXX","chapter":4,"verse":"18"},{"system":"Greek LXX","chapter":4,"verse":"19"},{"system":"Greek LXX","chapter":4,"verse":"20"},{"system":"Greek LXX","chapter":4,"verse":"21"}],"relationship":"chapter_boundary_shift","status":"confirmed_text_match","note":"All 21 records in Coptic source chapter 3 correspond in order to Greek LXX Joel chapter 4, verses 1–21. This resolves the apparent 3-chapter versus 4-chapter discrepancy."}])


ALIGNMENT_MAPS.extend([
    {
        "mapping_id": "DEU-14-14-RAVEN",
        "book_id": "DEUT",
        "source_records": [
            {
                "chapter": 14,
                "verse_label": "14",
                "role": "Coptic source contains lemma ⲁⲃⲱⲕ (raven/crow)"
            }
        ],
        "reference_verses": [
            {
                "system": "Greek LXX Rahlfs",
                "chapter": 14,
                "verse": "14"
            },
            {
                "system": "Hebrew MT",
                "chapter": 14,
                "verse": "14"
            }
        ],
        "relationship": "variant_parallel",
        "status": "confirmed_text_mapping_candidate",
        "note": "Coptic SCRIPTORIUM Deut 14:14 contains ⲁⲃⲱⲕ (raven/crow) and has no Brenton English alignment. Rahlfs LXX 14:14 preserves καὶ πάντα κόρακα καὶ τὰ ὅμοια αὐτῷ, and Hebrew MT 14:14 contains עֹרֵב. Brenton has no separate verse here. Angelini and Nihan report the reading in some Greek witnesses and some Coptic versions, although major Greek witnesses A/B and several others omit it. The TEI has no manuscript identifier, so the exact source exemplar remains unknown."
    },
    {
        "mapping_id": "LEV-11-15-16-RAVEN",
        "book_id": "LEV",
        "source_records": [
            {
                "chapter": 11,
                "verse_label": "15",
                "role": "Coptic source includes ⲁⲃⲱⲕ (raven)"
            },
            {
                "chapter": 11,
                "verse_label": "16",
                "role": "Coptic source continues with sparrow/owl/gull list"
            }
        ],
        "reference_verses": [
            {
                "system": "Greek LXX Rahlfs",
                "chapter": 11,
                "verse": "15"
            },
            {
                "system": "Greek LXX Rahlfs",
                "chapter": 11,
                "verse": "16"
            },
            {
                "system": "Hebrew MT",
                "chapter": 11,
                "verse": "15"
            },
            {
                "system": "Brenton English 1851",
                "chapter": 11,
                "verse": "15"
            },
            {
                "system": "Brenton English 1851",
                "chapter": 11,
                "verse": "16"
            }
        ],
        "relationship": "verse_order_variant",
        "status": "confirmed_text_mapping_candidate",
        "note": "Coptic source 11:15 contains ⲁⲃⲱⲕ and matches Rahlfs LXX 11:15; Coptic source 11:16 contains the sparrow/owl/gull sequence and matches Rahlfs LXX 11:16. The Brenton English candidates assign the sparrow sequence to source 11:15 and the raven to source 11:16, reversing the Coptic/Rahlfs order."
    }
])

def read_jsonl(path):
    return [json.loads(line) for line in path.read_text(encoding="utf-8").splitlines() if line.strip()]

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--input", required=True, type=pathlib.Path)
    p.add_argument("--lxx", required=True, type=pathlib.Path)
    p.add_argument("--output-json", required=True, type=pathlib.Path)
    p.add_argument("--output-md", required=True, type=pathlib.Path)
    p.add_argument("--output-alignment-map", required=True, type=pathlib.Path)
    args = p.parse_args()
    root = args.input / "coptic_bohairic_ot_scriptorium_research"
    alignment_map = {"schema_version": 1, "status": "research_only_not_consumed_by_reader", "source_edition": "Coptic SCRIPTORIUM Bohairic OT v6.0.0", "source_repository": "CopticScriptorium/corpora", "source_commit": "6fb51458e7156dd5387c2b2dca207aac1692e4d0", "relationship_model": "many_to_many_source_records_and_reference_verses", "mappings": ALIGNMENT_MAPS}
    ids = [m["mapping_id"] for m in ALIGNMENT_MAPS]
    if len(ids) != len(set(ids)) or any(not m.get("reference_verses") for m in ALIGNMENT_MAPS):
        raise SystemExit("alignment map has duplicate IDs or empty target references")
    if any(not m.get("source_records") and m.get("status") != "unresolved_source_coverage" for m in ALIGNMENT_MAPS):
        raise SystemExit("resolved alignment mapping has no source record")
    audit = json.loads((args.input / "coptic-ot-research-audit.json").read_text(encoding="utf-8"))
    edition = audit["editions"]["coptic_bohairic_ot_scriptorium_research"]
    docs, verses = read_jsonl(root / "documents.jsonl"), read_jsonl(root / "verses.jsonl")
    source_keys = {(str(r.get("source_book_id")), str(r.get("chapter")), str(r.get("source_verse_label"))) for r in verses}
    for mapping in ALIGNMENT_MAPS:
        for source_record in mapping.get("source_records", []):
            key = (mapping["book_id"].lower(), str(source_record["chapter"]), str(source_record["verse_label"]))
            if key not in source_keys:
                raise SystemExit(f"alignment map points to absent source record: {mapping['mapping_id']} {key}")
        if any(not all(k in target for k in ("system", "chapter", "verse")) for target in mapping["reference_verses"]):
            raise SystemExit(f"alignment map target is incomplete: {mapping['mapping_id']}")
    lxx = collections.defaultdict(set)
    with gzip.open(args.lxx, "rt", encoding="utf-8") as fh:
        for line in fh:
            x = json.loads(line)
            ch = str(x.get("chapter", ""))
            if ch.isdigit():
                lxx[(str(x.get("book_id")), int(ch))].add(str(x.get("verse", "")))

    books = []
    for source_id, (app_id, name_ar) in BOOKS.items():
        app_key = app_id.lower()
        stat = edition["books"][app_key]
        bd = [d for d in docs if d.get("source_book_id") == source_id]
        br = [r for r in verses if r.get("source_book_id") == source_id]
        source_refs = collections.defaultdict(list)
        for r in br:
            ch = str(r.get("source_chapter_label", ""))
            if ch.isdigit():
                source_refs[int(ch)].append(str(r.get("source_verse_label", "")))
        ref_chapters = sorted(ch for bid, ch in lxx if bid == app_key)
        source_chapters = sorted(source_refs)
        diffs = []
        for ch in sorted(set(source_chapters) | set(ref_chapters)):
            sr, rr = set(source_refs.get(ch, [])), lxx.get((app_key, ch), set())
            if sr != rr:
                diffs.append({
                    "chapter": ch, "source_label_count": len(sr), "reference_label_count": len(rr),
                    "labels_reference_only": sorted(rr - sr), "labels_source_only": sorted(sr - rr)
                })
        recovery = [d for d in bd if int(d.get("xml_recovery_error_count") or 0) > 0]
        labels = [str(r.get("source_verse_label", "")) for r in br]
        record = {
            "source_book_id": source_id, "app_book_id": app_id, "name_ar": name_ar,
            "source_chapter_count": len(source_chapters), "reference_chapter_count": len(ref_chapters),
            "source_verse_records": len(br),
            "reference_verse_records": sum(len(lxx[(app_key, ch)]) for ch in ref_chapters),
            "source_document_count": len(bd),
            "source_urn_examples": sorted({str(d.get("source_document_urn") or "") for d in bd})[:3],
            "licenses": sorted({str(d.get("license") or "غير محدد") for d in bd}),
            "source_names": sorted({str(d.get("source") or "") for d in bd}),
            "annotations": sorted({str(d.get("annotation") or "") for d in bd}),
            "source_versions": sorted({str(d.get("version") or "") for d in bd}),
            "source_version_dates": sorted({str(d.get("version_date") or "") for d in bd}),
            "xml_recovery_document_count": len(recovery),
            "xml_recovery_error_count": sum(int(d.get("xml_recovery_error_count") or 0) for d in bd),
            "missing_internal_chapters": stat["missing_internal_chapter_numbers"],
            "internal_numeric_verse_label_gaps": sum(len(c["numeric_label_gaps_between_observed_endpoints"]) for c in stat["chapter_verse_audit"]),
            "duplicate_reference_groups": sum(len(c["duplicate_source_verse_labels"]) for c in stat["chapter_verse_audit"]),
            "nonnumeric_source_verse_labels": sorted({x for x in labels if not re.fullmatch(r"\d+", x)}),
            "verse_zero_records": sum(x == "0" for x in labels),
            "empty_text_records": sum(not str(r.get("display_candidate_text") or "").strip() for r in br),
            "chapter_mismatch_count": len(diffs), "chapter_mismatches": diffs,
            "alignment_review_records": [
                {
                    "chapter": int(r["source_chapter_label"]),
                    "source_verse_label": str(r.get("source_verse_label", "")),
                    "english_alignment_candidate": str(r.get("english_alignment_candidate") or ""),
                    "coptic_text": str(r.get("display_candidate_text") or ""),
                    "source_file": str(r.get("source_file") or ""),
                    "source_document_urn": str(r.get("source_document_urn") or ""),
                }
                for r in br
                if str(r.get("source_chapter_label", "")).isdigit()
                and int(r["source_chapter_label"]) in {d["chapter"] for d in diffs}
            ],
        }
        if len(br) != int(stat["verse_records"]) or not bd or not br:
            raise SystemExit(f"{source_id}: source records do not match the research audit")
        books.append(record)

    assert len(books) == 14
    assert sum(x["source_verse_records"] for x in books) == 13243
    assert all(x["empty_text_records"] == 0 and not x["missing_internal_chapters"] for x in books)
    psalm_zero_records = [r for r in verses if r.get("source_book_id") == "pss" and str(r.get("source_verse_label")) == "0"]
    psalm_placeholder_chapters = sorted({int(r["source_chapter_label"]) for r in psalm_zero_records if str(r.get("display_candidate_text") or "").strip() in {"[...]","..."}})
    psalm_assessment = {
        "source_book_id": "pss",
        "chapter_count": len({int(r["source_chapter_label"]) for r in verses if r.get("source_book_id") == "pss"}),
        "verse_zero_record_count": len(psalm_zero_records),
        "non_placeholder_superscription_count": len(psalm_zero_records) - len(psalm_placeholder_chapters),
        "placeholder_chapters": psalm_placeholder_chapters,
        "classification": "separate_superscription_record_not_a_numbered_verse",
        "mapping_status": "chapter_specific_many_to_many_review_required",
        "examples": [
            {"source": "2:0", "reference": "Greek LXX 2:1", "note": "The Coptic heading is not present in the opening Greek verse; source 2:1 begins the content corresponding to Greek 2:1."},
            {"source": "3:0-1", "reference": "Greek LXX 3:1-2", "note": "The Coptic superscription is a separate source record; the following Coptic verse begins the content after the Greek superscription."},
            {"source": "50:0-1", "reference": "Greek LXX 50:1-3", "note": "The Coptic source combines the heading material in record 50:0; Greek LXX presents it across 50:1-2, and the penitential text begins at Greek 50:3."},
            {"source": "118:0-1", "reference": "Greek LXX 118:1-2", "note": "The Coptic Alleluia heading is separate at 118:0, while Greek 118:1 combines Alleluia with the opening line."},
            {"source": "151:0-1", "reference": "Greek LXX 151:1", "note": "The source separates its heading and opening text, while Greek 151:1 combines a heading with the start of the psalm; exact textual relationship needs its own review."}
        ],
        "note": "Greek LXX superscriptions are variably embedded in verse 1, span more than one Greek verse, or differ from the Coptic heading. Never apply a global verse offset or convert source label 0 into verse 1."
    }
    result = {
        "source_repository": audit["source_repository"], "source_commit": audit["source_commit"],
        "edition": "Coptic SCRIPTORIUM Bohairic OT v6.0.0", "source_version_date": "2024-10-31",
        "status": "research_only_not_admitted_to_reader",
        "source_document_count": sum(x["source_document_count"] for x in books),
        "source_verse_records": sum(x["source_verse_records"] for x in books),
        "xml_recovery_document_count": sum(x["xml_recovery_document_count"] for x in books),
        "xml_recovery_error_count": sum(x["xml_recovery_error_count"] for x in books),
        "books": books,
        "psalm_superscription_assessment": psalm_assessment,
        "reference_edition": "GRC-LXX-BRENTON-1851",
        "reference_label_system": "Greek LXX source verse labels (eBible GRCBRE), not the English Brenton alignment numbering.",
        "alignment_note": "The SCRIPTORIUM TEI records also carry english_alignment_candidate from Brenton 1851. These English candidates can have different numbering from the Greek LXX corpus and are not guaranteed to align one-to-one with the Coptic text in the same source record. Numeric differences are screening signals only.",
        "numbering_exceptions": [{"source_book_id": "num", "chapter": 21, "source_record_label": "34", "reference_labels": ["34", "35"], "classification": "merged_coptic_content_across_two_reference_verses", "independent_source_record_for_35": False, "note": "Manually reviewed against pinned SCRIPTORIUM TEI and a parallel Bohairic display; preserve the source record and do not reconstruct text from Brenton."}, {"source_book_id":"exod","chapter":25,"source_label_gap":6,"reference_label":"5a","classification":"unlocated_textual_unit","status":"unresolved_source_coverage","note":"Greek LXX 25:5a has no corresponding independent SCRIPTORIUM source record; source 25:5 does not contain the oil/incense clause."}],
        "source_gap_assessments": [{"source_book_id":"exod","chapter":40,"source_labels_absent":[7,11,28,30,31,32],"classification":"shared_lxx_versification_omissions","note":"These six labels are also absent from the Greek LXX reference chapter; they are not missing source text."},{"source_book_id":"exod","chapter":25,"source_label_gap":6,"reference_label":"5a","classification":"unlocated_textual_unit","status":"unresolved_source_coverage","note":"Greek LXX 25:5a has no corresponding independent SCRIPTORIUM source record. The Coptic 25:5 text does not contain its oil and incense clause. Do not reconstruct from another translation."}],
        "reviewed_alignment_findings": json.loads(r"""[{"id":"NUM-21-34-35","book":"num","source":["21:34"],"mapping":["Brenton English 21:34–35"],"kind":"merged_coptic_content","status":"confirmed","note":"Coptic source record 21:34 includes the content corresponding to Brenton English 21:35; there is no independent Coptic record 21:35."},{"id":"GEN-05-31-32","book":"gen","source":["5:31"],"mapping":["Brenton English 5:31–32"],"kind":"merged_coptic_content","status":"confirmed","note":"Coptic source record 5:31 continues with Noah's age and the names of his three sons, corresponding to Brenton 5:32; its English alignment candidate contains only 5:31."},{"id":"GEN-17-25-27","book":"gen","source":["17:25","17:26"],"mapping":["17:25–26","17:27"],"kind":"merged_and_shifted_coptic_text","status":"confirmed_source_content","note":"Coptic 17:25 contains content of 17:25 and 17:26; Coptic 17:26 contains the household circumcision content of 17:27. The English alignment candidates do not map one-to-one to Coptic text."},{"id":"GEN-31-50A","book":"gen","source":["31:51","31:52","31:53","31:54"],"mapping":["Greek LXX 31:52–55","Brenton 31:52–54 and 32:1","unlocated Greek 31:51 / Brenton 31:50a"],"kind":"source_label_differs_from_coptic_text_reference","status":"unresolved_source_coverage","note":"Coptic source 31:51 corresponds to Greek/Brenton 31:52, while its English alignment candidate is Brenton 31:50a (Greek 31:51). The wording for 31:50a / Greek 31:51 was not located in reviewed Coptic records 31:49–54. This is a gap in the pinned TEI data, not proof of absence from all Bohairic witnesses."},{"id":"GEN-32-32-33","book":"gen","source":["32:32"],"mapping":["Greek LXX 32:33"],"kind":"verse_label_offset","status":"confirmed_text_match","note":"Coptic source 32:32 matches the final Greek LXX verse 32:33."},{"id":"GEN-35-21","book":"gen","source":["35:16","35:17","35:18–21","35:22–23","35:24–30"],"mapping":["Hebrew 35:21 phrase within LXX 35:16","LXX 35:16–20","LXX 35:22a–22b","LXX 35:23–29"],"kind":"resolved_split_and_versification_alignment","status":"confirmed_text_mapping","note":"The Hebrew 35:21 journey/tower-of-Gader clause is present in Coptic source 35:16 and is placed inside LXX/Brenton 35:16 (Brenton notes that the bracketed clause forms Hebrew 35:21). Source 35:17 contains the remaining LXX 35:16 clause; records 35:18–21 correspond to LXX 35:17–20; records 35:22–23 split LXX 35:22 into two segments; records 35:24–30 correspond to LXX 35:23–29. No Coptic text is missing for Hebrew 35:21 in this location."},{"id":"DEU-12-32-13-1","book":"deut","source":["12:32"],"mapping":["Greek LXX 13:1","Brenton English 12:32"],"kind":"chapter_boundary_shift","status":"confirmed_text_match","note":"Coptic source 12:32 matches Greek LXX 13:1; the English alignment candidate presents it as 12:32."},{"id":"DEU-13-18-19","book":"deut","source":["13:18"],"mapping":["Greek LXX 13:19"],"kind":"verse_label_offset","status":"confirmed_text_match","note":"Coptic source 13:18 matches Greek LXX 13:19."},{"id":"DEU-14-14-RAVEN","book":"deut","source":["14:14"],"mapping":["raven phrase absent from main Greek LXX text"],"kind":"textual_variant","status":"confirmed_coptic_reading_pending_provenance","note":"Coptic source 14:14 contains the raven and its kind. The main Greek LXX text omits this phrase; academic discussion documents the raven's absence from major Greek witnesses. Preserve this Coptic reading."},{"id":"DEU-22-30-23-1","book":"deut","source":["22:30"],"mapping":["Greek LXX 23:1","Brenton English 22:30"],"kind":"chapter_boundary_shift","status":"confirmed_text_match","note":"Coptic source 22:30 matches Greek LXX 23:1; the English alignment candidate presents it as 22:30."},{"id":"DEU-23-25-26","book":"deut","source":["23:25"],"mapping":["Greek LXX 23:26"],"kind":"verse_label_offset","status":"confirmed_text_match","note":"Coptic source 23:25 matches Greek LXX 23:26; the English alignment candidate is absent in this record."},{"id":"ISA-09-01-08-23","book":"isa","source":["9:1"],"mapping":["Greek/Brenton 8:23"],"kind":"chapter_boundary_shift","status":"confirmed_text_match","note":"Coptic source 9:1 matches Isaiah 8:23; source 9:2 begins the content of 9:1."},{"id":"ISA-09-21-20","book":"isa","source":["9:21"],"mapping":["Greek LXX 9:20"],"kind":"verse_label_offset","status":"confirmed_text_match","note":"Coptic source 9:21 matches Greek LXX 9:20."},{"id":"ISA-45-25-26","book":"isa","source":["45:25","45:26"],"mapping":["Greek LXX 45:24","Greek LXX 45:25"],"kind":"coptic_text_shifted_against_english_alignment","status":"confirmed_text_match","note":"Coptic text in source 45:25 matches Greek 45:24; source 45:26 matches Greek 45:25. The English alignment candidate on source 45:25 matches Greek 45:25, so the Coptic text and English alignment are shifted by one source record."},{"id":"ISA-64-12-11","book":"isa","source":["64:12"],"mapping":["Greek LXX 64:11","Brenton English 64:12"],"kind":"verse_label_offset","status":"confirmed_text_match","note":"Coptic source 64:12 matches Greek LXX 64:11; the English alignment candidate presents it as 64:12."},{"id":"EXO-25-5A","book":"exod","source":[],"mapping":["Greek LXX 25:5a"],"kind":"unlocated_source_textual_unit","status":"unresolved_source_coverage","note":"The pinned SCRIPTORIUM source has no independent record for Greek LXX 25:5a. Coptic source 25:5 and its English alignment candidate cover the ram skins, blue skins, and incorruptible wood only; they do not contain the oil-for-lighting and incense/spices clause represented by Greek 25:5a. This is unresolved coverage in the pinned TEI data, not proof of absence from all Bohairic witnesses."}]"""),
        "method_note": "This report compares Coptic SCRIPTORIUM source labels with the Greek LXX corpus labels (GRC-LXX-BRENTON-1851). The English Brenton alignment candidate embedded in SCRIPTORIUM TEI can use different verse numbering and can be misaligned with the Coptic text within a record. Numeric differences do not prove missing Coptic text. Psalm, Daniel and Joel require edition-specific versification review. Numbers 21:34 is a manually reviewed one-to-two verse-boundary exception. Exodus 40 labels 7, 11, 28, 30, 31 and 32 are also absent from Greek LXX; Exodus 25:5a remains unresolved source coverage."
    }
    result["reviewed_alignment_findings"] = [x for x in result["reviewed_alignment_findings"] if x.get("id") not in ("DEU-14-14-RAVEN", "LEV-11-15-16-RAVEN")]
    result["reviewed_alignment_findings"].extend([
        {"id":"JOEL-02-28-32","book":"joel","source":["2:28","2:29","2:30","2:31","2:32"],"mapping":["Greek LXX 3:1","Greek LXX 3:2","Greek LXX 3:3","Greek LXX 3:4","Greek LXX 3:5"],"kind":"chapter_boundary_shift","status":"confirmed_text_match","note":"Coptic source 2:28–2:32 corresponds verse-by-verse to Greek LXX Joel 3:1–3:5; the Coptic chapter 2 includes the opening five verses of Greek chapter 3."},
        {"id":"JOEL-03-01-21","book":"joel","source":["3:1–3:21"],"mapping":["Greek LXX 4:1–4:21"],"kind":"chapter_boundary_shift","status":"confirmed_text_match","note":"The 21 records in Coptic source chapter 3 correspond in order to Greek LXX Joel chapter 4, verses 1–21."}
    ])
    result["chapter_boundary_assessments"] = [{
        "source_book_id":"joel","source_chapter_count":3,"reference_chapter_count":4,
        "classification":"confirmed_chapter_boundary_shift",
        "mappings":[{"source":"2:1–2:27","reference":"Greek LXX 2:1–2:27","status":"confirmed_text_match"},{"source":"2:28–2:32","reference":"Greek LXX 3:1–3:5","status":"confirmed_text_match"},{"source":"3:1–3:21","reference":"Greek LXX 4:1–4:21","status":"confirmed_text_match"}],
        "note":"The apparent missing Greek chapter 3 is not absent from the Coptic source; its five verses are appended to Coptic source chapter 2. Coptic source chapter 3 corresponds to Greek chapter 4."
    }]
    result["method_note"] += " Joel's three source chapters map to four Greek LXX chapters: source 2:28–32 is Greek 3:1–5, and source 3:1–21 is Greek 4:1–21."
    result["reviewed_alignment_findings"].extend([
    {
        "id": "DEU-14-14-RAVEN",
        "book": "deut",
        "source": [
            "14:14"
        ],
        "mapping": [
            "Greek LXX Rahlfs 14:14",
            "Hebrew MT 14:14"
        ],
        "kind": "Coptic_textual_variant_without_Brenton_alignment",
        "status": "confirmed_text_mapping_candidate",
        "note": "Coptic SCRIPTORIUM Deut 14:14 contains ⲁⲃⲱⲕ (raven/crow) and has no Brenton English alignment. Rahlfs LXX 14:14 preserves καὶ πάντα κόρακα καὶ τὰ ὅμοια αὐτῷ, and Hebrew MT 14:14 contains עֹרֵב. Brenton has no separate verse here. Angelini and Nihan report the reading in some Greek witnesses and some Coptic versions, although major Greek witnesses A/B and several others omit it. The TEI has no manuscript identifier, so the exact source exemplar remains unknown."
    },
    {
        "id": "LEV-11-15-16-RAVEN",
        "book": "lev",
        "source": [
            "11:15",
            "11:16"
        ],
        "mapping": [
            "Greek LXX Rahlfs 11:15–16",
            "Hebrew MT 11:15",
            "Brenton English 11:15–16"
        ],
        "kind": "Coptic_and_Greek_verse_order_variant",
        "status": "confirmed_text_mapping_candidate",
        "note": "Coptic source 11:15 contains ⲁⲃⲱⲕ and matches Rahlfs LXX 11:15; Coptic source 11:16 contains the sparrow/owl/gull sequence and matches Rahlfs LXX 11:16. The Brenton English candidates assign the sparrow sequence to source 11:15 and the raven to source 11:16, reversing the Coptic/Rahlfs order."
    }
])
    result["source_metadata_conflicts"] = [
        {"field": "language", "tei_header": "Sahidic Coptic", "corpus_path": "bohairic.ot", "conversion_manifest": "Bohairic Coptic", "observed_in": ["Deuteronomy 14", "Daniel 13"], "status": "unresolved"},
        {"field": "licence", "tei_header": "CC BY 4.0", "conversion_manifest": "CC BY-SA 4.0", "observed_in": ["Deuteronomy 14", "Daniel 13"], "status": "unresolved"}
    ]
    result["deuteronomy_14_14_raven_assessment"] = {
        "source_verse": "DEU 14:14",
        "coptic_lemma": "ⲁⲃⲱⲕ",
        "lexical_gloss": "raven/crow",
        "brenton_alignment": None,
        "parallel_references": ["Greek LXX Rahlfs 14:14", "Hebrew MT 14:14"],
        "decision": "retain_as_research_only_source_variant",
        "manuscript_provenance": "not supplied in the TEI header"
    }
    result["method_note"] += " Deuteronomy 14:14 preserves the Coptic raven lemma ⲁⲃⲱⲕ; Rahlfs LXX and Hebrew MT have a parallel reading, while Brenton has no separate verse. Leviticus 11:15–16 shows a related Coptic/Rahlfs versus Brenton order difference."
    args.output_json.parent.mkdir(parents=True, exist_ok=True)
    args.output_md.parent.mkdir(parents=True, exist_ok=True)
    args.output_json.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    args.output_alignment_map.parent.mkdir(parents=True, exist_ok=True)
    args.output_alignment_map.write_text(json.dumps(alignment_map, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    lines = [
        "# مراجعة الأسفار البحيرية غير المضافة إلى القارئ", "",
        "المصدر: Coptic SCRIPTORIUM Bohairic OT v6.0.0، commit " + audit["source_commit"] + ".", "",
        "المقارنة الرقمية هنا بين تسميات مصدر SCRIPTORIUM وتسميات النص اليوناني GRC-LXX-BRENTON-1851، وليست مقارنة مباشرة مع ترقيم الترجمة الإنجليزية Brenton. يحتوي TEI أيضًا على english_alignment_candidate من Brenton 1851؛ وقد يختلف ترقيمه عن النص اليوناني، وقد لا يتطابق مع النص القبطي في السجل نفسه. لذلك اختلاف الأرقام إشارة للفحص وليس دليلًا على فقدان النص.", "",
        f"- الأسفار: {len(books)}",
        f"- وثائق الإصحاحات: {result['source_document_count']}",
        f"- سجلات الأعداد: {result['source_verse_records']}",
        f"- وثائق احتاجت XML recovery: {result['xml_recovery_document_count']}",
        f"- ملاحظات parsing: {result['xml_recovery_error_count']}",
        "- السجلات الفارغة: صفر", "- الإصحاحات الداخلية المفقودة: صفر", "",
        "| السفر | الإصحاحات قبطي/يوناني | سجلات الأعداد قبطي/يوناني | إصحاحات تختلف أرقامها | وثائق XML recovery | فجوات رقمية خام في التسميات |",
        "|---|---:|---:|---:|---:|---:|"
    ]
    for x in books:
        lines.append(f"| {x['name_ar']} | {x['source_chapter_count']}/{x['reference_chapter_count']} | {x['source_verse_records']}/{x['reference_verse_records']} | {x['chapter_mismatch_count']} | {x['xml_recovery_document_count']}/{x['source_document_count']} | {x['internal_numeric_verse_label_gaps']} |")
    lines += ["", "## نتيجة المراجعة لكل سفر", ""]
    for x in books:
        chapters = ", ".join(str(d["chapter"]) for d in x["chapter_mismatches"]) or "لا يوجد"
        urn = x["source_urn_examples"][0] if x["source_urn_examples"] else "غير متاح"
        lines += [
            "### " + x["name_ar"],
            "- URN نموذجي: " + urn,
            f"- وثائق المصدر: {x['source_document_count']}، سجلات الأعداد: {x['source_verse_records']}",
            "- الإصحاحات ذات اختلاف الأرقام: " + chapters,
            f"- وثائق XML recovery: {x['xml_recovery_document_count']}/{x['source_document_count']}، ملاحظات parsing: {x['xml_recovery_error_count']}",
            f"- أعداد صفرية: {x['verse_zero_records']}، تسميات غير رقمية: {len(x['nonnumeric_source_verse_labels'])}",
            f"- فجوات رقمية خام في التسميات: {x['internal_numeric_verse_label_gaps']}، مجموعات مراجع مكررة: {x['duplicate_reference_groups']}", ""
        ]
    lines += [
        "## نتائج المطابقة النصية الأولية", "",
    ]
    for finding in result["reviewed_alignment_findings"]:
        lines.append(f"- {finding['id']} ({finding['status']}): {finding['note']}")
    lines += [
        "مرجع اختلاف الغراب في التثنية 14:14: https://www.peeters-leuven.be/download_OA.php?id=9789042943452&name=The+Text+of+Leviticus#page=58.", "",
        "## خريطة المطابقة النصية متعددة المراجع", "",
        "- خريطة JSON مستقلة تدعم سجلًا قبطيًا واحدًا لأكثر من مرجع، وعدة سجلات لمرجع واحد، وأجزاء الآية الواحدة، وفجوة مصدرية غير محسومة.",
        "- التكوين 31: السجل القبطي 31:51 يطابق مضمون 31:52؛ أما Brenton 31:50a / اليوناني 31:51 فلم نعثر على نصه في سجلات TEI المفحوصة. لا نعمم ذلك على كل الشواهد البحيرية.",
        "- التكوين 35: العبارة العبرية 35:21 موجودة في سجل المصدر 35:16 كجزء من LXX 35:16. السجلان 35:16 و35:17 يقسمان محتوى LXX 35:16، والسجلان 35:22 و35:23 يقسمان LXX 35:22 إلى جزأين.",
        "- الخريطة بحثية ولا تغيّر النص أو أرقامه الأصلية، ولا يستخدمها القارئ قبل مراجعة مستقلة.", "",
        "## مراجعة عناوين المزامير", "",
        f"- سجلات الرقم 0: {psalm_assessment['verse_zero_record_count']}، منها {psalm_assessment['non_placeholder_superscription_count']} عنوانًا قبطيًا فعليًا، والموضع البديل الفارغ في المزمور {', '.join(map(str, psalm_assessment['placeholder_chapters']))}.",
        "- العنوان القبطي قد يكون منفصلًا عن متن المزمور، بينما يدمج النص اليوناني العنوان في العدد الأول أو يوزعه على أكثر من عدد. الأمثلة تشمل المزامير 2 و3 و50 و118 و151.",
        "- لا يوجد إزاحة رقمية واحدة تصلح لكل المزامير. يجب مطابقة العنوان والمتن لكل مزمور بصورة مستقلة، مع إبقاء الرقم 0 سجل عنوان لا آية.", "",
        "## ملاحظات خاصة", "",
        "- المزامير: 151 سجلًا عند الرقم 0؛ 150 منها عناوين قبطية فعلية، والمزمور 1 وحده يحمل علامة بديلة فارغة. تفاصيل اختلاف موضع العنوان بين المصدر القبطي وLXX محفوظة في `psalm_superscription_assessment`؛ لا نحول الرقم 0 إلى الآية 1 ولا نطبق إزاحة موحدة.",
        "- دانيال: المصدر يحتوي 19 إصحاحًا مقابل 12 في النص اليوناني المرجعي، وفهرس القانون القبطي في المشروع يذكر 14. يجب فصل الإصحاحات القانونية عن الإضافات قبل العرض.",
        "- يوئيل: حُسم اختلاف عدد الإصحاحات. المصدر القبطي 2:28–2:32 يطابق اليوناني LXX 3:1–3:5، والمصدر القبطي 3:1–3:21 يطابق اليوناني 4:1–4:21. لا توجد خمسة أعداد يونانية مفقودة؛ بل اختلاف حدّ الإصحاح.",
        "- الخروج: المقياس الآلي رصد 7 فجوات رقمية خام؛ ستة أرقام في الإصحاح 40 غائبة أيضًا من ترقيم LXX، فلا تمثل نصوصًا مفقودة. أما LXX 25:5a فلم نعثر على وحدة مقابلة مستقلة في بيانات TEI المثبتة، وتظل فجوة نصية غير محسومة.",
        "- العدد: الإصحاح 21 يحتوي 34 سجلًا قبطيًا مقابل 35 في الترقيم الإنجليزي Brenton. فحص TEI يثبت أن سجل 21:34 يضم تتمة المضمون المقابل لـ21:35، رغم غياب سجل مستقل 21:35؛ يصنف ذلك دمجًا لمحتوى عددين واختلاف حدود المحاذاة لا نقصًا مثبتًا للنص.",
        "- التكوين: 5:31 يضم مضمون Brenton 5:31–32 في سجل قبطي واحد؛ و17:25 يضم مضمون 17:25–26، ثم 17:26 يقابل 17:27. كما أن 31:51–54 بها إزاحة بين رقم السجل والنص القبطي، وتفصيلها في خريطة المطابقة.",
        "- التثنية: الترقيم اليوناني لا يطابق دائمًا الترقيم الإنجليزي Brenton؛ مثل 12:32 و13:19. التثنية 14:14 يحفظ الكلمة القبطية ⲁⲃⲱⲕ (غراب/زاغ)، وتوجد قراءة موازية في Greek LXX Rahlfs والعبرية الماسورية، بينما لا يقدم Brenton عددًا مستقلًا. لا نختلق محاذاة إنجليزية لهذا السجل.",
        "- التكوين 35: العبارة العبرية 35:21 تظهر داخل LXX 35:16؛ لا يوجد عدد مستقل 35:21 في ترقيم برنتون. أرقام سجلات المصدر 35:16–30 لا تتطابق واحدًا بواحد مع أرقام مراجع LXX بعد هذا الموضع.",
        "- إشعياء: سجل 9:1 يحمل محاذاة Brenton لإشعياء 8:23، وهو اختلاف حدود إصحاح. كما أن 64:12 موجود في المحاذاة الإنجليزية Brenton رغم أن النص اليوناني المرجعي يعرض 11 تسمية فقط.",
        "- مراثي إرميا: يظهر العدد 0 في الإصحاحين 1 و5.",
        "- بيانات المصدر: ترويسات TEI التي فُحصت في دانيال 13 والتثنية 14 تذكر CC BY 4.0 وتصف اللغة Sahidic Coptic، بينما مسار المجموعة وبيانات التحويل يصفانها Bohairic Coptic، وmanifest التحويل يسجل CC BY-SA 4.0. هذه تعارضات غير محسومة؛ لا نعتمد ترخيصًا أو نصحح اللغة آليًا. المصدر المسجل Marcion وHany Takla، والتعليقات Nina Speranskaja وNicholas Wagner وAmir Zeldes.",
        "## قرار النشر", "",
        "لم تجتز الأسفار الأربعة عشر شرط تطابق التسميات الرقمية بين المصدر القبطي والنص اليوناني المرجعي في جميع الإصحاحات. هذا اختبار فرز أولي فقط؛ لا يثبت نقص النص القبطي ولا يثبت تطابق حقل المحاذاة الإنجليزية معه. تظل المجموعة بحثية ولا تُضاف إلى قارئ الكتاب. كل اختلاف يحتاج مراجعة نصية مستقلة باستخدام النص القبطي وحقل المحاذاة الإنجليزية ومصدر الترقيم المناسب، دون إعادة بناء النص القبطي من ترجمة أخرى.", ""
    ]
    lines += [
        "",
        "## مراجعة قراءة الغراب في التثنية 14:14",
        "",
        "- النص القبطي في SCRIPTORIUM يحتوي الكلمة ⲁⲃⲱⲕ، وهي اسم للغراب/الزاغ، ولا يوجد مقابل إنجليزي Brenton مستقل في سجل 14:14.",
        "- النص العبري الماسوري يذكر עֹרֵב في تثنية 14:14. ويضم Rahlfs LXX القراءة اليونانية καὶ πάντα κόρακα καὶ τὰ ὅμοια αὐτῷ في العدد نفسه.",
        "- Brenton لا يقدم عددًا مستقلًا 14:14. وتذكر دراسة Angelini وNihan أن الغراب غائب عن الشواهد اليونانية الرئيسية A وB وعدة مخطوطات أخرى، لكنه محفوظ في بعض الشواهد اليونانية وبعض النسخ القبطية.",
        "- في اللاويين 11:15–16 يظهر الغراب في النص القبطي عند 11:15، ويوافق ترتيب Rahlfs؛ أما حقلا Brenton الإنجليزي فيربطان نص الطيور الأخرى والغراب بالترتيب المعاكس.",
        "- ترويسة TEI لا تحدد مخطوطًا بعينه أو siglum أو موضع حفظ؛ لذلك لا يمكن تحديد الأصل اليوناني المباشر لهذا النص البحيري.",
        "- القرار: الاحتفاظ بالسجل القبطي كقراءة مصدرية بحثية، وعدم حذف الكلمة أو توليد محاذاة Brenton لها أو إدخالها إلى القارئ قبل اكتمال تدقيق الأسفار.",
        "",
        "مراجع: https://data.copticscriptorium.org/texts/bohairicot/05_deuteronomium_14/ ; https://thekoinebible.com/text/rahlfs/deuteronomy/14.html ; https://thekoinebible.com/text/rahlfs/leviticus/11.html ; https://www.peeters-leuven.be/download_OA.php?id=9789042943452&name=The+Text+of+Leviticus#page=58",
        ""
    ]
    args.output_md.write_text("\n".join(lines), encoding="utf-8")
    print(f"Reviewed {len(books)} books and {result['source_verse_records']} verse records; none admitted to the reader.")

if __name__ == "__main__":
    main()
