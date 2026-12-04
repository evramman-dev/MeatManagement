#!/usr/bin/env python3
"""Exact-match alignment aid for Bohairic Psalter TEI and Brenton verse anchors."""
import collections, hashlib, json, re, subprocess, unicodedata
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.request import urlopen

CORPUS_PIN = "6fb51458e7156dd5387c2b2dca207aac1692e4d0"
EBIBLE_PIN = "2bde52b4c2cfd7056cf4ed07c48969647df79744"
CORPUS_REPO = "https://github.com/CopticScriptorium/corpora.git"
EBIBLE_RAW = f"https://raw.githubusercontent.com/BibleNLP/ebible/{EBIBLE_PIN}/"
ROOT = Path("build/coptic-scriptorium-verse-map")
SRC = ROOT / "bohairic.ot" / "bohairic.ot_TEI"
OUT = Path("bible/data/research/BOHAIRIC_PSALMS_VERSE_ALIGNMENT.json")
MD = Path("bible/docs/BOHAIRIC_PSALMS_VERSE_ALIGNMENT_AUDIT.md")
NS = {"t": "http://www.tei-c.org/ns/1.0"}
COPTIC = re.compile(r"[\u2C80-\u2CFF\uAB00-\uAB2F]")
ELLIPSIS = {"...", "[...]", "…"}
PSALM_FILE = re.compile(r"19_Psalmi_(\d{3})\.xml$")


def run(args):
    subprocess.run(args, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def fetch_text(url):
    with urlopen(url, timeout=120) as response:
        return response.read().decode("utf-8")


def source():
    ROOT.parent.mkdir(parents=True, exist_ok=True)
    if not (ROOT / ".git").exists():
        run(["git", "clone", "--filter=blob:none", "--no-checkout", "--sparse", CORPUS_REPO, str(ROOT)])
    run(["git", "-C", str(ROOT), "fetch", "--depth", "1", "origin", CORPUS_PIN])
    run(["git", "-C", str(ROOT), "sparse-checkout", "set", "bohairic.ot/bohairic.ot_TEI"])
    run(["git", "-C", str(ROOT), "checkout", "--force", CORPUS_PIN])


def normalize_english(value):
    value = unicodedata.normalize("NFKC", value or "").casefold()
    value = value.replace("’", "'").replace("‘", "'").replace("—", " ").replace("–", " ")
    return " ".join(re.findall(r"[a-z0-9]+", value))


def lxx_counts():
    content = fetch_text(EBIBLE_RAW + "metadata/lxx.vrs")
    line = next((x for x in content.splitlines() if x.startswith("PSA ")), None)
    if not line:
        raise ValueError("PSA line missing from pinned Septuagint verse index")
    counts = {}
    for token in line.split()[1:]:
        match = re.fullmatch(r"(\d+):(\d+)", token)
        if match:
            counts[int(match.group(1))] = int(match.group(2))
    if sorted(counts) != list(range(1, 152)):
        raise ValueError(f"Expected 151 LXX Psalms, got {len(counts)}")
    return counts


def original_to_lxx(original_psalm, original_verse):
    p, v = original_psalm, original_verse
    if 1 <= p <= 8:
        return p, v
    if p == 9:
        return 9, v
    if p == 10:
        return 9, 21 + v
    if 11 <= p <= 113:
        return p - 1, v
    if p == 114:
        return 113, v
    if p == 115:
        return 113, 8 + v
    if p == 116:
        return (114, v) if v <= 9 else (115, v - 9)
    if 117 <= p <= 146:
        return p - 1, v
    if p == 147:
        return (146, v) if v <= 11 else (147, v - 11)
    if 148 <= p <= 150:
        return p, v
    return None


def brenton_index():
    refs = fetch_text(EBIBLE_RAW + "metadata/vref.txt").splitlines()
    texts = fetch_text(EBIBLE_RAW + "corpus/eng-eng_Brenton.txt").splitlines()
    if len(texts) < len(refs):
        raise ValueError(f"Brenton rows ({len(texts)}) fewer than vref rows ({len(refs)})")
    verse_by_ref = {}
    normalized = collections.defaultdict(list)
    for ref, text in zip(refs, texts):
        match = re.fullmatch(r"PSA (\d+):(\d+)", ref.strip())
        if not match:
            continue
        p, v = map(int, match.groups())
        mapped = original_to_lxx(p, v)
        if not mapped:
            continue
        lxx_p, lxx_v = mapped
        key = normalize_english(text)
        verse_by_ref[ref] = {
            "original_psalm": p, "original_verse": v,
            "lxx_psalm": lxx_p, "lxx_verse": lxx_v, "text": text
        }
        if key:
            normalized[key].append(ref)
    return verse_by_ref, normalized, len(refs), len(texts)


def read_psalm(path, verse_by_ref, normalized, counts):
    raw_xml = path.read_text(encoding="utf-8")
    try:
        root = ET.fromstring(raw_xml)
    except ET.ParseError:
        # Coptic SCRIPTORIUM phrase-boundary tags are not balanced in some files;
        # remove only the non-semantic phr wrappers, matching the existing QA audit.
        repaired = re.sub(r"</?phr\b[^>]*>", "", raw_xml)
        root = ET.fromstring(repaired)
    psalm = int(PSALM_FILE.search(path.name).group(1))
    blocks = []
    for p in root.findall(".//t:body/t:p", NS):
        label = p.get("n", "")
        raw_text = "".join(p.itertext())
        anchors, unmatched, ellipses = [], [], []
        for sentence in p.findall(".//t:s", NS):
            style = (sentence.get("style") or "").strip()
            if not style:
                continue
            if style in ELLIPSIS:
                ellipses.append(style)
                continue
            refs = normalized.get(normalize_english(style), [])
            candidates = [verse_by_ref[x] for x in refs if verse_by_ref[x]["lxx_psalm"] == psalm]
            if len(candidates) == 1:
                item = candidates[0]
                anchors.append({
                    "original_reference": f"PSA {item['original_psalm']}:{item['original_verse']}",
                    "lxx_reference": f"PSA {psalm}:{item['lxx_verse']}",
                    "lxx_verse": item["lxx_verse"],
                    "match": "EXACT_NORMALIZED_BRENTON_TEXT"
                })
            elif len(candidates) > 1:
                unmatched.append({
                    "style": style, "reason": "AMBIGUOUS_DUPLICATE_BRENTON_TEXT",
                    "candidate_references": [f"PSA {x['original_psalm']}:{x['original_verse']}" for x in candidates]
                })
            else:
                unmatched.append({"style": style, "reason": "NO_EXACT_BRENTON_VERSE_MATCH"})
        coptic_text = "".join(p.itertext())
        is_superscription = label == "0"
        blocks.append({
            "tei_p_label": label,
            "is_superscription": is_superscription,
            "coptic_text_present": bool(COPTIC.search(coptic_text)),
            "coptic_character_count": len(COPTIC.findall(coptic_text)),
            "coptic_text_sha256": hashlib.sha256(coptic_text.encode("utf-8")).hexdigest(),
            "translation_anchors": anchors,
            "translation_ellipsis": ellipses,
            "unmatched_translation_styles": unmatched
        })

    expected_count = counts[psalm]
    expected = set(range(1, expected_count + 1))
    anchors = [a for b in blocks for a in b["translation_anchors"]]
    anchored = [a["lxx_verse"] for a in anchors]
    anchored_set = set(anchored)
    missing = sorted(expected - anchored_set)
    duplicates = sorted(v for v, n in collections.Counter(anchored).items() if n > 1)
    numbered = [b for b in blocks if not b["is_superscription"]]
    coptic_blocks = [b for b in numbered if b["coptic_text_present"]]
    unanchored = [b["tei_p_label"] for b in coptic_blocks if not b["translation_anchors"]]
    unmatched = [u for b in blocks for u in b["unmatched_translation_styles"]]
    ellipsis = [b["tei_p_label"] for b in numbered if b["translation_ellipsis"]]
    if psalm == 151:
        classification = "NO_INDEPENDENT_BRENTON_CORPUS_REFERENCE_FOR_PSALM_151"
    elif not missing and not duplicates and not unmatched and not unanchored:
        classification = "ALL_LXX_VERSE_ANCHORS_MATCHED"
    elif missing and not unanchored and not unmatched:
        classification = "POSSIBLE_UNREPRESENTED_LXX_VERSES"
    else:
        classification = "VERSE_BOUNDARY_OR_TRANSLATION_ALIGNMENT_REVIEW_REQUIRED"
    return {
        "psalm": psalm,
        "expected_lxx_verses": expected_count,
        "tei_numbered_p_blocks": len(numbered),
        "coptic_numbered_blocks": len(coptic_blocks),
        "matched_lxx_verse_anchors": sorted(anchored_set),
        "missing_translation_anchors": missing,
        "duplicate_translation_anchors": duplicates,
        "unanchored_coptic_blocks": unanchored,
        "ellipsis_blocks": ellipsis,
        "unmatched_translation_styles": unmatched,
        "classification": classification,
        "blocks": blocks
    }


def main():
    source()
    counts = lxx_counts()
    verse_by_ref, normalized, ref_count, text_count = brenton_index()
    indexed = collections.defaultdict(set)
    for item in verse_by_ref.values():
        indexed[item["lxx_psalm"]].add(item["lxx_verse"])
    for psalm in range(1, 151):
        expected = set(range(1, counts[psalm] + 1))
        if indexed[psalm] != expected:
            raise ValueError(f"Original-to-LXX mapping does not cover Psalm {psalm}: expected {sorted(expected)}, got {sorted(indexed[psalm])}")
    files = sorted(SRC.glob("19_Psalmi_*.xml"))
    psalms = sorted(
        [read_psalm(path, verse_by_ref, normalized, counts) for path in files],
        key=lambda x: x["psalm"]
    )
    if [x["psalm"] for x in psalms] != list(range(1, 152)):
        raise ValueError("Pinned Bohairic Psalter source does not contain Psalms 1-151")
    totals = collections.Counter(x["classification"] for x in psalms)
    exact_matches = sum(len(b["translation_anchors"]) for p in psalms for b in p["blocks"])
    coptic_blocks = sum(p["coptic_numbered_blocks"] for p in psalms)
    report = {
        "audit_date": "2026-12-04",
        "status": "RESEARCH_ALIGNMENT_AID_NOT_CANONICAL_TEXT_APPROVAL",
        "source": {
            "repository": "CopticScriptorium/corpora",
            "commit": CORPUS_PIN,
            "path": "bohairic.ot/bohairic.ot_TEI",
            "language": "Bohairic Coptic",
            "license": "CC-BY-SA 4.0 per repository and document metadata"
        },
        "alignment_reference": {
            "repository": "BibleNLP/ebible",
            "commit": EBIBLE_PIN,
            "versification": "Septuagint via metadata/lxx.vrs",
            "english_text": "corpus/eng-eng_Brenton.txt",
            "reference_list": "metadata/vref.txt",
            "note": "Brenton style strings are exact-match alignment aids only; they do not prove Coptic verse completeness or canonical boundaries."
        },
        "coverage": {
            "psalms": len(psalms),
            "lxx_verse_indexed_psalms": len(counts),
            "brenton_reference_rows": ref_count,
            "brenton_text_rows": text_count,
            "coptic_numbered_blocks": coptic_blocks,
            "exact_translation_anchor_matches": exact_matches
        },
        "classification_totals": dict(totals),
        "interpretation": [
            "An exact translation anchor matches a TEI s/@style string to one Brenton verse after normalization.",
            "An unanchored Coptic block may be a continuation, split segment, unmatched translation, or independent Coptic phrase; it is not automatically a missing verse.",
            "A missing translation anchor alone does not prove that Coptic text is absent.",
            "Possible unrepresented verses are flagged only when no unanchored Coptic block could account for them; human comparison remains required.",
            "Psalm 151 is outside the eBible Original-versification verse-per-line corpus and requires a separate witness."
        ],
        "psalms": psalms
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    lines = [
        "# تدقيق إحالات آيات المزامير البحيرية", "",
        f"تاريخ الفحص: {report['audit_date']}",
        f"شاهد Coptic SCRIPTORIUM: {CORPUS_PIN}",
        f"مرجع Brenton وفهرس السبعينية: {EBIBLE_PIN}", "",
        "الحالة: تقرير بحثي لمطابقة إحالات الترجمة الإنجليزية، وليس اعتمادًا للنص القبطي أو إثباتًا نهائيًا لفقد آية.", "",
        f"- المزامير المفحوصة: {len(psalms)}.",
        f"- المقاطع القبطية المرقمة: {coptic_blocks}.",
        f"- إحالات Brenton المطابقة نصيًا: {exact_matches}.", "",
        "## النتائج التي تحتاج مقابلة بشرية", ""
    ]
    for p in psalms:
        if p["classification"] != "ALL_LXX_VERSE_ANCHORS_MATCHED":
            lines.append(
                f"- المزمور {p['psalm']}: {p['classification']}؛ "
                f"الآيات بلا إحالة ترجمة: {', '.join(map(str, p['missing_translation_anchors'])) or 'لا يوجد'}؛ "
                f"المقاطع القبطية غير المرتبطة بإحالة دقيقة: {', '.join(p['unanchored_coptic_blocks']) or 'لا يوجد'}."
            )
    lines += ["", "## أعداد التصنيف", ""]
    for key, value in sorted(totals.items()):
        lines.append(f"- {key}: {value}.")
    lines += [
        "", "## منهج القراءة", "",
        "- كل إحالة دقيقة ناتجة عن مطابقة نص s/@style مع نص آية Brenton في المصدر المثبت.",
        "- لا نعتبر علامة ... فقدًا للنص القبطي.",
        "- لا نحول عدد مقاطع p وحده إلى عدد آيات.",
        "- لا نصنف آية على أنها مفقودة اعتمادًا على غياب ترجمتها الإنجليزية فقط.",
        "- تبقى المزامير التي تحتاج مراجعة بشرية منفصلة عن أي نص مستورد إلى القارئ.", ""
    ]
    MD.parent.mkdir(parents=True, exist_ok=True)
    MD.write_text("\n".join(lines), encoding="utf-8")


if __name__ == "__main__":
    main()
