#!/usr/bin/env python3
"""Build the Greek Strong source-field bridge for Rehla Arabic-curated entries."""
from __future__ import annotations
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "bible" / "data"
ARABIC = DATA / "strongs-ar.json"
OUTPUT = DATA / "greek-strongs-card-index.json"
SOURCE = "STEPBible TBESG"
REPOSITORY = "BSB-publishing/bsb-data-output"
ATTRIBUTION = "STEPBible TBESG, Tyndale House Cambridge; BSB-publishing/bsb-data-output"

def build() -> dict:
    arabic = json.loads(ARABIC.read_text(encoding="utf-8"))
    source = {}
    for path in sorted(DATA.glob("greek-strongs-*.json")):
        source.update(json.loads(path.read_text(encoding="utf-8")))
    entries = {}
    reviewed = 0
    for strong_id, curated in arabic.items():
        if not (len(strong_id) == 5 and strong_id.startswith("G") and isinstance(curated, dict) and curated.get("language") == "greek"):
            continue
        item = source.get(strong_id)
        if not isinstance(item, dict):
            raise ValueError(f"Missing exact Greek source Strong ID: {strong_id}")
        is_reviewed = curated.get("reviewStatus") == "source-reviewed"
        reviewed += int(is_reviewed)
        fields = {
            "sourceLemma": item.get("lemma", ""),
            "sourceTransliteration": item.get("transliteration", ""),
            "sourceGloss": item.get("gloss", ""),
            "sourceDefinition": item.get("definition", ""),
            "sourceMorphology": item.get("morphology", ""),
            "sourceDisambiguation": item.get("disambiguation", ""),
            "sourceName": SOURCE,
            "sourceRepository": REPOSITORY,
            "sourceAttribution": ATTRIBUTION,
            "sourceLicense": "CC BY 4.0",
            "sourceReviewStatus": "source-reviewed" if is_reviewed else "exact-strong-id-linked",
        }
        if not is_reviewed:
            fields["sourceLinkedAt"] = "2026-12-29"
        entries[strong_id] = fields
    result = {
        "_meta": {
            "version": 1,
            "description": "Original Greek Strong lexical fields for Rehla curated Arabic entries",
            "source": SOURCE,
            "attribution": ATTRIBUTION,
            "repository": REPOSITORY,
            "license": "CC BY 4.0",
            "matching": "Exact Strong identifier only; source fields are source metadata, not Arabic editorial review",
            "linkedEntries": len(entries),
            "reviewedEntries": reviewed,
            "linkedOnlyEntries": len(entries) - reviewed,
            "generatedAt": "2026-12-29",
        },
        "entries": entries,
    }
    OUTPUT.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return result

if __name__ == "__main__":
    built = build()
    print(json.dumps(built["_meta"], ensure_ascii=False, sort_keys=True))
