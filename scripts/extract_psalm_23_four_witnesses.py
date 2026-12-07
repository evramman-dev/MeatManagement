#!/usr/bin/env python3
"""Extract the four tradition-specific witnesses for Masoretic Psalm 23.

This is a source-preserving research export. It does not harmonize verse
numbering, split Bohairic paragraphs, or propose textual corrections.
"""
from __future__ import annotations
import gzip, hashlib, json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "bible" / "data"
OUT_JSON = DATA / "research" / "PSALM_23_FOUR_WITNESS_EXTRACT.json"
OUT_MD = ROOT / "bible" / "docs" / "REHLA_PSALM_23_FOUR_WITNESS_COMPARISON_20261207.md"

def sha(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()

def read_gzip(path: Path):
    rows = []
    with gzip.open(path, "rt", encoding="utf-8") as stream:
        for line_no, line in enumerate(stream, 1):
            if line.strip():
                row = json.loads(line)
                row["_source_line"] = line_no
                rows.append(row)
    return rows

def pick(rows, translation_id, chapter):
    found = [r for r in rows if r.get("translation_id") == translation_id
             and str(r.get("book_id", "")).lower() == "psa"
             and int(r.get("chapter", 0)) == chapter]
    seen = set()
    for row in found:
        key = str(row.get("verse"))
        if key in seen:
            raise ValueError(f"Duplicate {translation_id} Psalm {chapter}:{key}")
        seen.add(key)
    if not found:
        raise ValueError(f"No rows for {translation_id} Psalm {chapter}")
    return sorted(found, key=lambda r: (int(str(r["verse"]).split("-")[0]), str(r["verse"])))

def witness(rows, translation_id, edition, tradition, psalm):
    return {
        "translation_id": translation_id, "edition": edition,
        "tradition": tradition, "source_psalm": psalm,
        "record_count": len(rows),
        "verses": [{
            "source_verse": str(r["verse"]), "text": r["text"],
            "sha256": sha(r["text"]), "source_line": r["_source_line"]
        } for r in rows]
    }

def main():
    he = pick(read_gzip(DATA / "he-wlc-2017.jsonl.gz"), "HE-WLC-2017", 23)
    gr = pick(read_gzip(DATA / "grc-lxx-brenton-1851.jsonl.gz"), "GRC-LXX-BRENTON-1851", 22)
    ar = pick(read_gzip(DATA / "ar-svd-1865.jsonl.gz"), "AR-SVD-1865", 23)

    coptic_doc = json.loads((DATA / "cop-bohairic-psalms-151.json").read_text(encoding="utf-8"))
    coptic_psalm = next((p for p in coptic_doc["psalms"] if int(p["psalm"]) == 22), None)
    if not coptic_psalm:
        raise ValueError("Bohairic source Psalm 22 is missing")
    paragraphs = coptic_psalm.get("paragraphs", [])
    if not paragraphs:
        raise ValueError("Bohairic Psalm 22 contains no source paragraphs")
    coptic = {
        "translation_id": coptic_doc.get("edition_id", "COP-BOHAIRIC-UNIFIED"),
        "edition": coptic_doc.get("source", {}).get("attribution", "Bohairic source edition"),
        "tradition": "Bohairic Coptic",
        "source_psalm": 22,
        "unit": "source paragraph; not assumed to equal one canonical verse",
        "record_count": len(paragraphs),
        "paragraphs": [{
            "source_ref": p.get("source_ref"),
            "text": p.get("text", ""),
            "sha256": sha(p.get("text", ""))
        } for p in paragraphs]
    }

    result = {
        "schema_version": "1.0.0",
        "target": {"masoretic_psalm": 23, "lxx_psalm": 22,
                   "bohairic_source_psalm": 22, "arabic_psalm": 23},
        "numbering_policy": "Preserve each witness's own source numbering.",
        "witnesses": {
            "hebrew_wlc": witness(he, "HE-WLC-2017", "Westminster Leningrad Codex", "Masoretic Hebrew", 23),
            "greek_lxx_brenton": witness(gr, "GRC-LXX-BRENTON-1851", "Brenton 1851", "Septuagint Greek", 22),
            "arabic_van_dyck": witness(ar, "AR-SVD-1865", "Van Dyck 1865", "Arabic", 23),
            "bohairic_coptic": coptic
        },
        "source_files": [
            "he-wlc-2017.jsonl.gz", "grc-lxx-brenton-1851.jsonl.gz",
            "ar-svd-1865.jsonl.gz", "cop-bohairic-psalms-151.json"
        ],
        "method": "Extract committed source records without editing wording or forcing verse equivalence."
    }
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    lines = [
        "# مقابلة الشواهد الأربعة للمزمور 23 — استخراج حرفي",
        "",
        "الحالة: استخراج آلي للنصوص الأصلية من ملفات المستودع. لا يمثل هذا التقرير حكمًا نقديًا أو اعتمادًا نهائيًا للمقابلات.",
        "",
        "## خريطة الترقيم",
        "",
        "| الشاهد | رقم المزمور في المصدر | عدد السجلات | وحدة السجل |",
        "|---|---:|---:|---|",
        f"| WLC العبري | 23 | {len(he)} | آية مصدرية |",
        f"| Brenton السبعيني | 22 | {len(gr)} | آية مصدرية |",
        f"| فان دايك العربي | 23 | {len(ar)} | آية مصدرية |",
        f"| القبطي البحيري | 22 | {len(paragraphs)} | فقرة مصدرية، لا تفترض أنها آية |",
        "",
        "## النصوص المستخرجة",
        "",
    ]
    for key, label in [("hebrew_wlc", "WLC العبري — مزمور 23"),
                       ("greek_lxx_brenton", "Brenton اليوناني — مزمور 22"),
                       ("arabic_van_dyck", "فان دايك — مزمور 23")]:
        lines += [f"### {label}", ""]
        for v in result["witnesses"][key]["verses"]:
            lines += [f"- {v['source_verse']}: {v['text']}", f"  - SHA-256: `{v['sha256']}`"]
        lines += [""]
    lines += ["### القبطي البحيري — مزمور 22", "",
              "حُفظت الفقرات كوحدات مصدرية مستقلة. لم تُقسّم بحسب العلامات الرقمية الداخلية.", ""]
    for p in coptic["paragraphs"]:
        lines += [f"- {p['source_ref'] or 'مرجع غير محدد'}: {p['text']}",
                  f"  - SHA-256: `{p['sha256']}`"]
    lines += ["", "## حدود المقارنة", "",
              "- اختلاف عدد السجلات لا يثبت نقصًا أو زيادة نصية؛ فقد تختلف بنية الترقيم والتقسيم.",
              "- لا تتحول الفقرة القبطية إلى آية لمجرد احتوائها على رقم داخلي.",
              "- بصمات SHA-256 تخص النصوص المستخرجة كما وردت في الملفات، ولا تعني مطابقة بين اللغات.",
              "- يلزم فحص لفظي يدوي ومراجعة الطبعات والمصادر قبل بناء روابط كلمة بكلمة أو اعتماد تفسير.",
              "", "ملف البيانات المنظم: `bible/data/research/PSALM_23_FOUR_WITNESS_EXTRACT.json`", ""]
    OUT_MD.write_text("\n".join(lines), encoding="utf-8")
    print(json.dumps({"status": "PASSED", "counts": {
        "WLC_Psalm_23": len(he), "LXX_Psalm_22": len(gr),
        "Van_Dyck_Psalm_23": len(ar), "Bohairic_Psalm_22_paragraphs": len(paragraphs)
    }}, ensure_ascii=False))

if __name__ == "__main__":
    main()
