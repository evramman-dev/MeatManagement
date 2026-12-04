#!/usr/bin/env python3
import collections, hashlib, html, json, re, subprocess
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.request import urlopen

COPTIC_PIN = "6fb51458e7156dd5387c2b2dca207aac1692e4d0"
EBIBLE_PIN = "2bde52b4c2cfd7056cf4ed07c48969647df79744"
REPO = "https://github.com/CopticScriptorium/corpora.git"
ROOT = Path("build/coptic-scriptorium")
SRC = ROOT / "bohairic.ot" / "bohairic.ot_TEI"
NS = {"t": "http://www.tei-c.org/ns/1.0"}
OUT = Path("bible/data/research/BOHAIRIC_PSALMS_VERSE_ALIGNMENT.json")
MD = Path("bible/docs/BOHAIRIC_PSALMS_VERSE_ALIGNMENT.md")
COPTIC_RE = re.compile(r"[\u2C80-\u2CFF\uAB00-\uAB2F]")
REF_RE = re.compile(r"^(PSA|PS2) (\d+):(\d+)$")
MAP_RE = re.compile(r"^(PSA|PS2)\s+(\d+):(\d+)(?:-(\d+))?\s*=\s*(PSA|PS2)\s+(\d+):(\d+)(?:-(\d+))?$")

def run(command):
    subprocess.run(command, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

def fetch(url):
    with urlopen(url, timeout=120) as response:
        return response.read().decode("utf-8")

def prepare_source():
    if not (ROOT / ".git").exists():
        ROOT.parent.mkdir(parents=True, exist_ok=True)
        run(["git", "clone", "--filter=blob:none", "--no-checkout", "--sparse", REPO, str(ROOT)])
        run(["git", "-C", str(ROOT), "sparse-checkout", "set", "bohairic.ot/bohairic.ot_TEI", "meta.json"])
    run(["git", "-C", str(ROOT), "fetch", "--depth", "1", "origin", COPTIC_PIN])
    run(["git", "-C", str(ROOT), "checkout", "--force", COPTIC_PIN])

def normalize_english(value):
    value = html.unescape(value).casefold()
    value = value.replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"')
    return " ".join(re.sub(r"[^a-z0-9]+", " ", value).split())

def load_verse_sources():
    base = f"https://raw.githubusercontent.com/BibleNLP/ebible/{EBIBLE_PIN}/"
    refs = fetch(base + "metadata/vref.txt").splitlines()
    texts = fetch(base + "corpus/eng-eng_Brenton.txt").splitlines()
    if len(refs) != len(texts):
        raise ValueError(f"Brenton verse index length mismatch: {len(refs)} refs / {len(texts)} lines")
    by_text = collections.defaultdict(list)
    text_by_ref = {}
    for ref, value in zip(refs, texts):
        if ref.startswith(("PSA ", "PS2 ")) and value.strip():
            text_by_ref[ref] = value.strip()
            by_text[normalize_english(value)].append(ref)

    lxx_lines = fetch(base + "metadata/lxx.vrs").splitlines()
    original_to_lxx = {}
    for line in lxx_lines:
        match = MAP_RE.fullmatch(line.strip())
        if not match:
            continue
        lb, lc, lv1, lv2, rb, rc, rv1, rv2 = match.groups()
        l_start, l_end = int(lv1), int(lv2 or lv1)
        r_start, r_end = int(rv1), int(rv2 or rv1)
        if l_end - l_start != r_end - r_start:
            continue
        for offset in range(l_end - l_start + 1):
            original_to_lxx[f"{rb} {rc}:{r_start + offset}"] = f"{lb} {lc}:{l_start + offset}"

    lxx_row = next((x for x in lxx_lines if x.startswith("PSA ")), None)
    if not lxx_row:
        raise ValueError("PSA row missing from metadata/lxx.vrs")
    lxx_counts = {}
    for item in lxx_row.split()[1:]:
        match = re.fullmatch(r"(\d+):(\d+)", item)
        if match:
            lxx_counts[int(match.group(1))] = int(match.group(2))
    if sorted(lxx_counts) != list(range(1, 152)):
        raise ValueError("LXX verse index does not contain all 151 Psalms")
    return by_text, text_by_ref, original_to_lxx, lxx_counts

def align_style(style, psalm, by_text, text_by_ref, original_to_lxx):
    normalized = normalize_english(style)
    if not normalized or normalized in {"...", "[...]"}:
        return {"status": "NO_ENGLISH_WITNESS", "lxx_verses": [], "original_refs": []}

    exact = []
    for original in by_text.get(normalized, []):
        lxx = original_to_lxx.get(original, original)
        if lxx.startswith(f"PSA {psalm}:"):
            exact.append((original, lxx))
    exact = list(dict.fromkeys(exact))
    if len(exact) == 1:
        return {"status": "EXACT", "lxx_verses": [exact[0][1]], "original_refs": [exact[0][0]]}
    if len(exact) > 1:
        return {"status": "AMBIGUOUS_EXACT", "lxx_verses": sorted(set(x[1] for x in exact)), "original_refs": sorted(set(x[0] for x in exact))}

    partial = []
    for original, value in text_by_ref.items():
        lxx = original_to_lxx.get(original, original)
        if not lxx.startswith(f"PSA {psalm}:"):
            continue
        candidate = normalize_english(value)
        if len(normalized.split()) >= 6 and normalized in candidate:
            partial.append((original, lxx))
        elif len(candidate.split()) >= 6 and candidate in normalized:
            partial.append((original, lxx))
    partial = list(dict.fromkeys(partial))
    if len(partial) == 1:
        return {"status": "PARTIAL", "lxx_verses": [partial[0][1]], "original_refs": [partial[0][0]]}
    if len(partial) > 1:
        return {"status": "AMBIGUOUS_PARTIAL", "lxx_verses": sorted(set(x[1] for x in partial)), "original_refs": sorted(set(x[0] for x in partial))}
    return {"status": "UNMATCHED", "lxx_verses": [], "original_refs": []}

def read_chapter(path):
    raw = path.read_text(encoding="utf-8")
    try:
        root = ET.fromstring(raw)
    except ET.ParseError:
        root = ET.fromstring(re.sub(r"</?phr\b[^>]*>", "", raw))
    result = []
    for p in root.findall(".//t:body/t:p", NS):
        label = p.get("n") or ""
        coptic_text = "".join(p.itertext())
        styles = [(s.get("style") or "").strip() for s in p.findall(".//t:s", NS) if (s.get("style") or "").strip()]
        result.append({
            "p_label": label,
            "has_coptic": bool(COPTIC_RE.search(coptic_text)),
            "coptic_sha256": hashlib.sha256(coptic_text.encode("utf-8")).hexdigest(),
            "styles": styles,
        })
    return root, result

def main():
    prepare_source()
    meta = json.loads((ROOT / "meta.json").read_text(encoding="utf-8"))
    by_text, text_by_ref, original_to_lxx, lxx_counts = load_verse_sources()
    files = sorted(SRC.glob("19_Psalmi_*.xml"))
    if len(files) != 151:
        raise ValueError(f"Expected 151 Psalm files, found {len(files)}")

    metadata_counts = collections.Counter()
    tei_header_counts = collections.Counter()
    psalms = []
    paragraph_status_counts = collections.Counter()

    for path in files:
        psalm = int(path.stem.rsplit("_", 1)[1])
        key = path.stem
        m = meta.get(key, {})
        metadata_counts[(m.get("languages"), m.get("license"), m.get("version_n"))] += 1
        root, paragraphs = read_chapter(path)
        language = root.find(".//t:langUsage/t:language", NS)
        licence = root.find(".//t:availability/t:licence", NS)
        tei_language = " ".join("".join(language.itertext()).split()) if language is not None else None
        tei_license = " ".join("".join(licence.itertext()).split()) if licence is not None else None
        tei_header_counts[(tei_language, tei_license)] += 1

        aligned_paragraphs = []
        mapped = collections.defaultdict(list)
        untranslated_coptic = []
        for item in paragraphs:
            label = item["p_label"]
            styles = item["styles"]
            if label == "0":
                aligned = {"status": "SUPERSCRIPTION_NOT_VERSE_MAPPED", "lxx_verses": [], "original_refs": []}
            elif not styles or all(x in {"...", "[...]"} for x in styles):
                aligned = {"status": "NO_ENGLISH_WITNESS", "lxx_verses": [], "original_refs": []}
            else:
                matches = [align_style(x, psalm, by_text, text_by_ref, original_to_lxx) for x in styles if x not in {"...", "[...]"}]
                refs = sorted(set(ref for match in matches for ref in match["lxx_verses"]))
                originals = sorted(set(ref for match in matches for ref in match["original_refs"]))
                statuses = [match["status"] for match in matches]
                status = "EXACT" if statuses and all(x == "EXACT" for x in statuses) and refs else "PARTIAL" if refs and any(x == "PARTIAL" for x in statuses) else "AMBIGUOUS" if any(x.startswith("AMBIGUOUS") for x in statuses) else "UNMATCHED"
                aligned = {"status": status, "lxx_verses": refs, "original_refs": originals}
                if psalm == 151 and label.isdigit() and 1 <= int(label) <= 7 and not refs:
                    aligned = {
                        "status": "SEQUENTIAL_CANDIDATE",
                        "lxx_verses": [f"PSA 151:{label}"],
                        "original_refs": [f"PS2 1:{label}"],
                        "basis": "Seven non-placeholder English paragraphs in the source order; BibleNLP Brenton corpus has empty PS2 verse lines, so this is a sequence candidate, not an exact text match."
                    }

            paragraph_status_counts[aligned["status"]] += 1
            if item["has_coptic"] and aligned["status"] in {"NO_ENGLISH_WITNESS", "UNMATCHED", "AMBIGUOUS"} and label != "0":
                untranslated_coptic.append(label)
            for ref in aligned["lxx_verses"]:
                match = REF_RE.fullmatch(ref)
                if match and int(match.group(2)) == psalm:
                    mapped[int(match.group(3))].append(label)
            aligned_paragraphs.append({
                "p_label": label,
                "status": aligned["status"],
                "lxx_verses": aligned["lxx_verses"],
                "original_refs": aligned["original_refs"],
                "coptic_text_sha256": item["coptic_sha256"],
                "has_coptic": item["has_coptic"],
                "translation_styles": styles,
                "basis": aligned.get("basis")
            })

        expected = lxx_counts[psalm]
        unmapped = [v for v in range(1, expected + 1) if v not in mapped]
        psalms.append({
            "psalm": psalm,
            "expected_lxx_verses": expected,
            "paragraphs": aligned_paragraphs,
            "mapped_lxx_verses": {str(k): v for k, v in sorted(mapped.items())},
            "unmapped_lxx_verses": unmapped,
            "untranslated_coptic_blocks": untranslated_coptic,
            "status": "ALL_VERSES_HAVE_CANDIDATE" if not unmapped else "REVIEW_UNMAPPED_VERSES"
        })

    summary = {
        "paragraph_status_counts": dict(paragraph_status_counts),
        "psalms_with_unmapped_lxx_verses": sum(bool(x["unmapped_lxx_verses"]) for x in psalms),
        "unmapped_lxx_verse_total": sum(len(x["unmapped_lxx_verses"]) for x in psalms),
        "psalms_with_all_verses_have_candidate": sum(not x["unmapped_lxx_verses"] for x in psalms),
        "psalms_with_untranslated_coptic_blocks": sum(bool(x["untranslated_coptic_blocks"]) for x in psalms),
    }
    alignment = {
        "schema_version": "1.0.0",
        "audit_date": "2026-12-04",
        "status": "CANDIDATE_ALIGNMENT_NOT_EDITORIAL_APPROVAL",
        "source": {
            "coptic_repository": "CopticScriptorium/corpora",
            "coptic_commit": COPTIC_PIN,
            "coptic_path": "bohairic.ot/bohairic.ot_TEI",
            "english_alignment_repository": "BibleNLP/ebible",
            "english_commit": EBIBLE_PIN,
            "english_text": "corpus/eng-eng_Brenton.txt",
            "reference_index": "metadata/vref.txt",
            "lxx_versification": "metadata/lxx.vrs",
            "root_metadata": [{"language": k[0], "license": k[1], "version": k[2], "files": v} for k, v in metadata_counts.items()],
            "tei_header_metadata": [{"language": k[0], "license": k[1], "files": v} for k, v in tei_header_counts.items()],
            "metadata_decision": "The repository root metadata and official Coptic SCRIPTORIUM document pages identify the Psalter as Bohairic Coptic / CC-BY-SA. The TEI headers retain the conflicting Sahidic Coptic / CC-BY 4.0 boilerplate. Apply CC-BY-SA conservatively and preserve the header anomaly in the audit."
        },
        "method": "Match TEI s/@style English Brenton strings to pinned Brenton corpus verse lines, then convert original references to LXX references using lxx.vrs. Exact matches are high-confidence alignment candidates; substring matches are partial candidates. Psalm 151 is a sequential candidate because the Brenton corpus has empty PS2 verse lines. Ellipses, unmatched text, and superscriptions remain explicit.",
        "summary": summary,
        "psalms": psalms
    }

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(alignment, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    lines = [
        "# خريطة مقابلة المزامير البحيرية مع ترقيم السبعينية",
        "",
        "التاريخ: 2026-12-04",
        f"شاهد القبطية: Coptic SCRIPTORIUM عند commit {COPTIC_PIN}.",
        f"شاهد المقابلة: Brenton 1851 في BibleNLP/ebible عند commit {EBIBLE_PIN}.",
        "",
        "الحالة: خريطة مرشحة آليًا، وليست اعتمادًا تحريريًا للنص القبطي.",
        "",
        "## طريقة المقابلة",
        "قارنت قيم s/@style داخل مقاطع TEI بنصوص Brenton في corpus/eng-eng_Brenton.txt، باستخدام metadata/vref.txt، ثم حولت المراجع إلى ترقيم السبعينية عبر metadata/lxx.vrs. المطابقة الحرفية تصنف EXACT، والاحتواء النصي الطويل يصنف PARTIAL. لم أملأ علامة الحذف أو النص غير المطابق بالتخمين. المزمور 151 يستخدم تسلسلًا مرشحًا لأن ملف Brenton المرجعي لا يحتوي نصوص PS2.",
        "",
        "## الملخص"
    ]
    for key, value in summary["paragraph_status_counts"].items():
        lines.append(f"- {key}: {value}")
    lines.extend([
        f"- مزامير بها آيات غير مربوطة آليًا: {summary['psalms_with_unmapped_lxx_verses']} من 151.",
        f"- مجموع أرقام الآيات غير المربوطة: {summary['unmapped_lxx_verse_total']}.",
        f"- مزامير بها كتل قبطية غير مرتبطة بترجمة إنجليزية: {summary['psalms_with_untranslated_coptic_blocks']}.",
        "",
        "## نتيجة كل مزمور"
    ])
    for row in psalms:
        lines.append(f"### المزمور {row['psalm']}")
        lines.append(f"عدد آيات السبعينية: {row['expected_lxx_verses']}. الآيات غير المربوطة: {', '.join(map(str, row['unmapped_lxx_verses'])) or 'لا يوجد'}.")
        for item in row["paragraphs"]:
            refs = ", ".join(item["lxx_verses"]) or "—"
            lines.append(f"- p{item['p_label']}: {item['status']}؛ {refs}.")
        if row["untranslated_coptic_blocks"]:
            lines.append("  كتل قبطية تحتاج مقابلة مستقلة: " + ", ".join("p" + x for x in row["untranslated_coptic_blocks"]) + ".")
    MD.parent.mkdir(parents=True, exist_ok=True)
    MD.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(json.dumps({"summary": summary, "metadata": alignment["source"]}, ensure_ascii=False, indent=2))

if __name__ == "__main__":
    main()
