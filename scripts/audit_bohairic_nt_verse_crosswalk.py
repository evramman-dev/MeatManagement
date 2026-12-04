#!/usr/bin/env python3
import collections, hashlib, json, re, unicodedata, urllib.parse, xml.etree.ElementTree as ET
from pathlib import Path
from urllib.request import urlopen

TEI_PIN = "d6332e37c7f92c737f51deb4f6e7ee872bfd603f"
READER_PIN = "7b01dfdf2d86fa33c95982480b755b31adda5eeb"
TEI_ROOT = Path("build/coptic-scriptorium/bohairic.nt/bohairic.nt_TEI")
READER_BASE = f"https://raw.githubusercontent.com/pishoyg/coptic/{READER_PIN}/bible/stshenouda_org/data/raw/"
REPO = "https://github.com/CopticScriptorium/corpora.git"
CHECKOUT = Path("build/coptic-scriptorium")
INVENTORY = Path("bible/data/research/coptic-scriptorium-bohairic-nt-inventory.json")
COPCNT_QA = Path("bible/data/research/bohairic-nt-copcnt/QA_REPORT.json")
OUT = Path("bible/data/research/BOHAIRIC_NT_VERSE_CROSSWALK.json")
MD = Path("bible/docs/BOHAIRIC_NT_VERSE_CROSSWALK.md")
NS = {"t": "http://www.tei-c.org/ns/1.0"}
VERSE_REF = re.compile(r"^(.+?)\s+(\d+):(\d+)$")
COPTIC_RE = re.compile(r"[\u2C80-\u2CFF\uAB00-\uAB2F]")

READER_FILES = {
    "Matthew": "Gospel of St. Matthew",
    "Mark": "Gospel of St. Mark",
    "Luke": "Gospel of St. Luke",
    "John": "Gospel of St. John",
    "Acts": "Acts of the Apostles",
    "Romans": "Epistle to the Romans",
    "I_Corinthians": "First Epistle to the Corinthians",
    "II_Corinthians": "Second Epistle to the Corinthians",
    "Galathians": "Epistle to the Galatians",
    "Ephesians": "Epistle to the Ephesians",
    "Philippians": "Epistle to the Philippians",
    "Colossians": "Epistle to the Colossians",
    "I_Thessalonians": "First Epistle to the Thessalonians",
    "II_Thessalonians": "Second Epistle to the Thessalonians",
    "I_Timothy": "First Epistle to Timothy",
    "II_Timothy": "Second Epistle to Timothy",
    "Titus": "Epistle to Titus",
    "Philemon": "Epistle to Philemon",
    "Hebrews": "Epistle to the Hebrews",
    "James": "Epistle of St. James",
    "I_Peter": "First Epistle of St. Peter",
    "II_Peter": "Second Epistle of St. Peter",
    "I_John": "First Epistle of St. John",
    "II_John": "Second Epistle of St. John",
    "III_John": "Third Epistle of St. John",
    "Jude": "Epistle of St. Jude",
    "Revelation": "Apocalypse",
}

def fetch(url):
    with urlopen(url, timeout=120) as response:
        return response.read()

def prepare_tei():
    if not (CHECKOUT / ".git").exists():
        CHECKOUT.parent.mkdir(parents=True, exist_ok=True)
        import subprocess
        subprocess.run(["git", "clone", "--filter=blob:none", "--no-checkout", "--sparse", REPO, str(CHECKOUT)], check=True, stdout=subprocess.DEVNULL)
        subprocess.run(["git", "-C", str(CHECKOUT), "sparse-checkout", "set", "bohairic.nt/bohairic.nt_TEI"], check=True, stdout=subprocess.DEVNULL)
    import subprocess
    subprocess.run(["git", "-C", str(CHECKOUT), "fetch", "--depth", "1", "origin", TEI_PIN], check=True, stdout=subprocess.DEVNULL)
    subprocess.run(["git", "-C", str(CHECKOUT), "checkout", "--force", TEI_PIN], check=True, stdout=subprocess.DEVNULL)

def is_coptic_letter(ch):
    return unicodedata.category(ch).startswith("L") and "COPTIC" in unicodedata.name(ch, "")

def normalize_coptic(text):
    text = re.sub(r"\([^)]*\)", " ", text or "")
    text = unicodedata.normalize("NFD", text)
    words = []
    for part in text.split():
        word = "".join(ch for ch in part if is_coptic_letter(ch))
        if word:
            words.append(word)
    return words

def collect_tei_words(node):
    tag = node.tag.rsplit("}", 1)[-1]
    if tag == "w":
        return normalize_coptic("".join(node.itertext()))
    out = []
    for child in node:
        out.extend(collect_tei_words(child))
    return out

def ngrams(words, size=3):
    text = "".join(words)
    if len(text) < size:
        return {text} if text else set()
    return {text[i:i + size] for i in range(len(text) - size + 1)}

def dice(a, b):
    if not a or not b:
        return 0.0
    return (2.0 * len(a & b)) / (len(a) + len(b))

def coptic_similarity(a, b):
    return dice(ngrams(a), ngrams(b))

def monotonic_path(matrix):
    if not matrix or not matrix[0]:
        return []
    n, m = len(matrix), len(matrix[0])
    dp = [[-1e9] * m for _ in range(n)]
    prev = [[None] * m for _ in range(n)]
    for j in range(m):
        dp[0][j] = matrix[0][j] - (0.002 * j)
    for i in range(1, n):
        best_value, best_index = -1e9, 0
        for j in range(m):
            if dp[i - 1][j] > best_value:
                best_value, best_index = dp[i - 1][j], j
            dp[i][j] = matrix[i][j] + best_value - (0.004 * max(0, j - best_index - 1))
            prev[i][j] = best_index
    end = max(range(m), key=lambda j: dp[-1][j])
    path = [end]
    for i in range(n - 1, 0, -1):
        end = prev[i][end]
        path.append(end)
    return list(reversed(path))

def parse_reader_book(reader_file):
    url = READER_BASE + urllib.parse.quote(reader_file + ".json")
    raw = fetch(url)
    sections = json.loads(raw.decode("utf-8"))
    by_chapter = collections.defaultdict(list)
    anomalies = []
    unparsed = []
    for section in sections:
        section_chapter = str(section.get("sectionNameEnglish", "")).strip()
        for order, row in enumerate(section.get("data", [])):
            ref = (row.get("verseNumber") or "").strip()
            match = VERSE_REF.fullmatch(ref)
            if not match:
                if ":" in ref:
                    coptic_raw = row.get("Bohairic") or ""
                    unparsed.append({"section": section_chapter, "verseNumber": ref, "has_coptic": bool(normalize_coptic(coptic_raw)), "coptic_sha256": hashlib.sha256(coptic_raw.encode("utf-8")).hexdigest(), "row_fields": sorted(row.keys())})
                continue
            book_label, chapter_s, verse_s = match.groups()
            chapter, verse = int(chapter_s), int(verse_s)
            if section_chapter.isdigit() and int(section_chapter) != chapter:
                anomalies.append({"section": section_chapter, "ref": ref})
            coptic_raw = row.get("Bohairic") or ""
            words = normalize_coptic(coptic_raw)
            by_chapter[chapter].append({
                "ref": ref,
                "book_label": book_label,
                "chapter": chapter,
                "verse": verse,
                "order": order,
                "words": words,
                "has_coptic": bool(words),
                "coptic_sha256": hashlib.sha256(coptic_raw.encode("utf-8")).hexdigest(),
                "english_sha256": hashlib.sha256((row.get("English") or "").encode("utf-8")).hexdigest(),
                "greek_sha256": hashlib.sha256((row.get("Greek") or "").encode("utf-8")).hexdigest()
            })
    for chapter in by_chapter:
        by_chapter[chapter].sort(key=lambda x: (x["verse"], x["order"]))
    return raw, sections, by_chapter, anomalies, unparsed

def parse_tei(path):
    raw = path.read_text(encoding="utf-8")
    try:
        root = ET.fromstring(raw)
    except ET.ParseError:
        root = ET.fromstring(re.sub(r"</?phr\b[^>]*>", "", raw))
    blocks = []
    for p in root.findall(".//t:body/t:p", NS):
        label = p.get("n") or ""
        if label == "0":
            continue
        words = collect_tei_words(p)
        coptic_raw = "".join(p.itertext())
        styles = [(s.get("style") or "").strip() for s in p.findall(".//t:s", NS) if (s.get("style") or "").strip()]
        blocks.append({
            "label": label,
            "words": words,
            "has_coptic": bool(words),
            "coptic_sha256": hashlib.sha256(coptic_raw.encode("utf-8")).hexdigest(),
            "translation_styles": styles,
            "translation_placeholder": bool(styles) and all(x in {"...", "[...]"} for x in styles),
            "translation_missing": not styles
        })
    return blocks

def align_chapter(tei_blocks, reader_blocks):
    tei_populated = [x for x in tei_blocks if x["has_coptic"]]
    reader_populated = [x for x in reader_blocks if x["has_coptic"]]
    if not tei_populated or not reader_populated:
        return [], [], reader_populated, []

    matrix = []
    ranked_rows = []
    for block in tei_populated:
        ranked = []
        scores = []
        for verse in reader_populated:
            score = coptic_similarity(block["words"], verse["words"])
            ranked.append((score, verse))
            scores.append(score)
        ranked.sort(key=lambda x: x[0], reverse=True)
        ranked_rows.append(ranked)
        matrix.append(scores)

    path = monotonic_path(matrix)
    used = collections.defaultdict(list)
    mapped = []
    for i, block in enumerate(tei_populated):
        ranked = ranked_rows[i]
        primary = ranked[0] if ranked else (0.0, None)
        second = ranked[1] if len(ranked) > 1 else (0.0, None)
        path_verse = reader_populated[path[i]] if path else None
        best_score, second_score = primary[0], second[0]
        margin = best_score - second_score
        if best_score >= 0.80 and margin >= 0.10:
            band = "high"
        elif best_score >= 0.55 and margin >= 0.08:
            band = "medium"
        elif best_score >= 0.35:
            band = "low"
        else:
            band = "manual_review"
        adjacent = []
        if primary[1] and second[1] and abs(primary[1]["verse"] - second[1]["verse"]) == 1 and second_score >= 0.30:
            adjacent.append(second[1]["ref"])
        if path_verse:
            used[path[i]].append(block["label"])
        mapped.append({
            "tei_p": block["label"],
            "monotonic_candidate_ref": path_verse["ref"] if path_verse else None,
            "monotonic_candidate_verse": path_verse["verse"] if path_verse else None,
            "monotonic_candidate_score": round(coptic_similarity(block["words"], path_verse["words"]), 4) if path_verse else 0,
            "monotonic_matches_best": bool(path_verse and primary[1] and path_verse["ref"] == primary[1]["ref"]),
            "best_reader_ref": primary[1]["ref"] if primary[1] else None,
            "best_coptic_score": round(best_score, 4),
            "second_reader_ref": second[1]["ref"] if second[1] else None,
            "second_coptic_score": round(second_score, 4),
            "similarity_band": band,
            "possible_adjacent_overlap": adjacent,
            "tei_coptic_sha256": block["coptic_sha256"],
            "reader_coptic_sha256": path_verse["coptic_sha256"] if path_verse else None,
            "translation_placeholder": block["translation_placeholder"],
            "translation_missing": block["translation_missing"]
        })
    unmapped_reader = [v for i, v in enumerate(reader_populated) if not used[i]]
    multi = [{"ref": reader_populated[i]["ref"], "tei_p_blocks": labels} for i, labels in used.items() if len(labels) > 1]
    return mapped, multi, unmapped_reader, reader_populated

def reference_status(block):
    if block is None:
        return "MISSING_REFERENCE"
    return "POPULATED" if block.get("has_coptic") else "PLACEHOLDER"

def main():
    prepare_tei()
    inventory = json.loads(INVENTORY.read_text(encoding="utf-8"))
    copcnt_qa = json.loads(COPCNT_QA.read_text(encoding="utf-8"))
    copcnt_missing = set(copcnt_qa.get("missing_in_copcnt", []))
    copcnt_extra = set(copcnt_qa.get("present_in_copcnt_absent_in_horner", []))
    copcnt_placeholders = set(copcnt_qa.get("horner_placeholders", []))

    book_reports = []
    book_lookup = {}
    chapter_count_mismatch_books = []
    global_bands = collections.Counter()
    totals = collections.Counter()
    all_tei_refs = {}
    all_reader_refs = {}

    for book in inventory["books"]:
        code = book["code"]
        source_name = book["source_name"]
        reader_file = READER_FILES[source_name]
        reader_base = READER_BASE
        reader_raw, reader_sections, reader_by_chapter, reader_anomalies, reader_unparsed = parse_reader_book(reader_file)

        sources_url = reader_base + "Sources/" + urllib.parse.quote(reader_file + "_Sources.json")
        source_meta = json.loads(fetch(sources_url).decode("utf-8"))
        bohairic_source = source_meta.get("Bohairic") or ""
        source_lines = [x.strip() for x in bohairic_source.splitlines() if x.strip()]
        source_sha = hashlib.sha256(bohairic_source.encode("utf-8")).hexdigest()

        chapter_reports = []
        book_summary = collections.Counter()
        for chapter in range(1, int(book["chapters"]) + 1):
            tei_file = f"{code}_{source_name}_{chapter:02d}.xml"
            tei_path = TEI_ROOT / tei_file
            if not tei_path.exists():
                raise FileNotFoundError(f"Missing TEI chapter: {tei_file}")
            tei_blocks = parse_tei(tei_path)
            reader_blocks = reader_by_chapter.get(chapter, [])
            mapped, multi, unmapped_reader, reader_populated = align_chapter(tei_blocks, reader_blocks)

            tei_by_label = {x["label"]: x for x in tei_blocks}
            reader_by_verse = collections.defaultdict(list)
            for item in reader_blocks:
                reader_by_verse[item["verse"]].append(item)
            for label, block in tei_by_label.items():
                all_tei_refs[(code, chapter, label)] = block
            for verse, blocks_for_verse in reader_by_verse.items():
                all_reader_refs[(code, chapter, verse)] = blocks_for_verse

            band_counts = collections.Counter(x["similarity_band"] for x in mapped)
            global_bands.update(band_counts)
            tei_populated = sum(x["has_coptic"] for x in tei_blocks)
            tei_placeholders = len(tei_blocks) - tei_populated
            reader_populated_count = sum(x["has_coptic"] for x in reader_blocks)
            reader_placeholders = len(reader_blocks) - reader_populated_count

            book_summary["chapters"] += 1
            book_summary["tei_blocks"] += len(tei_blocks)
            book_summary["tei_populated"] += tei_populated
            book_summary["tei_placeholders"] += tei_placeholders
            book_summary["reader_reference_blocks"] += len(reader_blocks)
            book_summary["reader_populated"] += reader_populated_count
            book_summary["reader_placeholders"] += reader_placeholders
            book_summary["mapped_tei_blocks"] += len(mapped)
            book_summary["unmapped_reader_populated_refs"] += len(unmapped_reader)
            book_summary["multi_block_reader_refs"] += len(multi)
            book_summary["xml_phrase_boundary_recovery_files"] += 0

            chapter_reports.append({
                "chapter": chapter,
                "tei_file": tei_file,
                "tei_numbered_p_blocks": len(tei_blocks),
                "tei_populated_blocks": tei_populated,
                "tei_placeholder_blocks": tei_placeholders,
                "reader_reference_blocks": len(reader_blocks),
                "reader_populated_blocks": reader_populated_count,
                "reader_placeholder_blocks": reader_placeholders,
                "delta_tei_blocks_minus_reader_blocks": len(tei_blocks) - len(reader_blocks),
                "similarity_band_counts": dict(band_counts),
                "multiple_tei_blocks_for_one_reader_ref": multi,
                "unmapped_reader_populated_refs": [x["ref"] for x in unmapped_reader],
                "reader_placeholder_refs": [x["ref"] for x in reader_blocks if not x["has_coptic"]],
                "blocks": mapped,
                "tei_placeholder_labels": [x["label"] for x in tei_blocks if not x["has_coptic"]]
            })

        reader_chapters = sorted(reader_by_chapter)
        book_summary["reader_chapters"] = len(reader_chapters)
        book_summary["reader_chapter_count_matches_inventory"] = len(reader_chapters) == int(book["chapters"])
        book_summary["reader_source_horner"] = "Horner" in bohairic_source
        book_summary["reader_source_marks_modified"] = "Diacritical signs modified" in bohairic_source

        for key in ["tei_blocks","tei_populated","tei_placeholders","reader_reference_blocks","reader_populated","reader_placeholders","mapped_tei_blocks","unmapped_reader_populated_refs","multi_block_reader_refs"]:
            totals[key] += book_summary[key]
        totals["books"] += 1
        totals["chapters"] += book_summary["chapters"]
        totals["reader_books_with_horner_source"] += int(book_summary["reader_source_horner"])
        totals["reader_books_with_modified_marks_note"] += int(book_summary["reader_source_marks_modified"])
        totals["reader_chapter_count_mismatches"] += int(not book_summary["reader_chapter_count_matches_inventory"])
        if not book_summary["reader_chapter_count_matches_inventory"]:
            chapter_count_mismatch_books.append({"code": code, "source_name": source_name, "expected_chapters": int(book["chapters"]), "reader_chapters_with_parsed_refs": len(reader_chapters), "unparsed_reference_rows": len(reader_unparsed)})

        book_reports.append({
            "code": code,
            "source_name": source_name,
            "reader_file": reader_file + ".json",
            "chapter_count_expected": int(book["chapters"]),
            "reader_chapter_count": len(reader_chapters),
            "reader_source_statement": source_lines,
            "reader_source_metadata_sha256": source_sha,
            "reader_chapter_reference_anomalies": reader_anomalies,
            "reader_unparsed_reference_rows": reader_unparsed,
            "reader_raw_file_sha256": hashlib.sha256(reader_raw).hexdigest(),
            "summary": dict(book_summary),
            "chapters": chapter_reports
        })
        book_lookup[code] = {"source_name": source_name, "reader_file": reader_file}

    known = [
        ("02","Mark",9,44,"MRK 9:44"),
        ("02","Mark",9,46,"MRK 9:46"),
        ("03","Luke",17,36,"LUK 17:36"),
        ("05","Acts",8,37,"ACT 8:37"),
        ("05","Acts",8,40,"ACT 8:40"),
        ("05","Acts",24,7,"ACT 24:7"),
        ("05","Acts",28,29,"ACT 28:29"),
        ("27","Revelation",12,18,"REV 12:18"),
        ("27","Revelation",13,1,"REV 13:1")
    ]
    checks = []
    for code, book_label, chapter, verse, copcnt_ref in known:
        tei = all_tei_refs.get((code, chapter, str(verse)))
        reader_rows = all_reader_refs.get((code, chapter, verse), [])
        reader = next((x for x in reader_rows if x["has_coptic"]), reader_rows[0] if reader_rows else None)
        copcnt_status = "MISSING" if copcnt_ref in copcnt_missing else "PRESENT_VARIANT" if copcnt_ref in copcnt_extra else "PRESENT"
        horner_status = "MISSING_REFERENCE" if not reader_rows else "PLACEHOLDER" if not any(x["has_coptic"] for x in reader_rows) else "POPULATED"
        checks.append({
            "reference": f"{book_label} {chapter}:{verse}",
            "tei_status": reference_status(tei),
            "reader_status": reference_status(reader),
            "horner_status": horner_status,
            "copcnt_status": copcnt_status,
            "reader_duplicate_rows": len(reader_rows),
            "tei_p_label": str(verse) if tei else None,
            "reader_ref": reader["ref"] if reader else None
        })

    summary = {
        "books": totals["books"],
        "chapters": totals["chapters"],
        "tei_numbered_p_blocks": totals["tei_blocks"],
        "tei_populated_blocks": totals["tei_populated"],
        "tei_placeholder_blocks": totals["tei_placeholders"],
        "reader_reference_blocks": totals["reader_reference_blocks"],
        "reader_populated_blocks": totals["reader_populated"],
        "reader_placeholder_blocks": totals["reader_placeholders"],
        "delta_tei_blocks_minus_reader_blocks": totals["tei_blocks"] - totals["reader_reference_blocks"],
        "mapped_tei_populated_blocks": totals["mapped_tei_blocks"],
        "similarity_band_counts": dict(global_bands),
        "unmapped_reader_populated_refs": totals["unmapped_reader_populated_refs"],
        "multi_block_reader_refs": totals["multi_block_reader_refs"],
        "reader_books_with_horner_source": totals["reader_books_with_horner_source"],
        "reader_books_with_modified_marks_note": totals["reader_books_with_modified_marks_note"],
        "reader_chapter_count_mismatches": totals["reader_chapter_count_mismatches"],
        "reader_unparsed_reference_rows": sum(len(x.get("reader_unparsed_reference_rows", [])) for x in book_reports),
        "reader_chapter_count_mismatch_books": chapter_count_mismatch_books
    }
    result = {
        "schema_version": "1.0.0",
        "status": "RESEARCH_CROSSWALK_NOT_TEXT_APPROVAL",
        "audit_date": "2026-12-04",
        "source": {
            "tei_repository": "CopticScriptorium/corpora",
            "tei_commit": TEI_PIN,
            "tei_path": "bohairic.nt/bohairic.nt_TEI",
            "tei_version": "6.0.0",
            "tei_attribution": ["Marcion", "Hany Takla"],
            "tei_annotation_note": "Segmentation, tagging and parsing are automatic.",
            "reader_repository": "pishoyg/coptic",
            "reader_commit": READER_PIN,
            "reader_path": "bible/stshenouda_org/data/raw",
            "reader_nt_source": "Horner, The Coptic Version of the New Testament in the Northern Dialect, Oxford 1898-1905",
            "reader_editing_note": "The digital editor states that diacritical signs were modified for grammatical accuracy.",
            "source_relation": "Coptic Reader metadata explicitly cites Horner. Coptic SCRIPTORIUM TEI credits Marcion and Hany Takla; this compares digital Coptic text blocks, not proof of identical printed provenance or an independent manuscript witness.",
            "reader_digital_text_rights": "No separate text redistribution license is stated in the per-book source metadata. No Coptic Reader text is copied into this report or the Rehla reader.",
            "tei_metadata_conflict": "The repository/root metadata and official corpus description identify Bohairic Coptic / CC-BY-SA 4.0, while individual TEI headers say Sahidic Coptic / CC-BY 4.0. Apply CC-BY-SA conservatively and retain the header anomaly."
        },
        "method": "Compare Coptic word trigrams after Unicode NFD and removal of verse-number markers in parentheses. Use a monotonic dynamic path to align TEI p blocks to Coptic Reader verse references. Scores are candidate similarity bands, not accuracy probabilities. The TEI English style translation is WEB while the Reader English is Horner-facing-page translation, so English text is hashed for provenance but is not used as an alignment signal.",
        "summary": summary,
        "known_reference_checks": checks,
        "books": book_reports
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    lines = [
        "# خريطة مقابلة العهد الجديد البحيري مع تفريغ هورنر الرقمي",
        "",
        "الحالة: بحث ومقابلة فقط. لم يُستورد أي نص إلى القارئ.",
        "",
        f"شاهد TEI: Coptic SCRIPTORIUM، commit {TEI_PIN}، إصدار 6.0.0.",
        f"التفريغ الموازي: Coptic Reader، commit {READER_PIN}، ويذكر طبعة Horner 1898–1905.",
        "",
        "## حدود المقابلة",
        "المصدران الرقميان يحيلان إلى طبعة هورنر نفسها. لذلك فهذه مقابلة بين تفريغين رقميين، وليست شاهدًا مخطوطيًا مستقلًا. بيانات Coptic Reader تذكر أن علامات الضبط عُدلت لأسباب نحوية. كما أن النص القبطي لا يُعاد توزيعه من هذا المصدر.",
        "",
        "استخدمت تشابه الكلمات القبطية بعد NFD وحذف علامات أرقام الآيات الموضوعة بين قوسين، ثم مسارًا ترتيبيًا يمنع انتقال المطابقة إلى فصل سابق. درجات التشابه مرشحات وليست نسب دقة. لم أستخدم الإنجليزية كإشارة للمطابقة لأن TEI يعتمد WEB بينما تفريغ Reader يذكر ترجمة هورنر.",
        "",
        "## الملخص"
    ]
    for key, value in summary.items():
        if key == "similarity_band_counts":
            lines.append("- درجات التشابه: " + "، ".join(f"{k} {v}" for k, v in value.items()) + ".")
        else:
            lines.append(f"- {key}: {value}.")
    lines.extend(["", "## مراجع الفجوات المعروفة"])
    for item in checks:
        lines.append(f"- {item['reference']}: TEI {item['tei_status']}؛ Reader {item['reader_status']}؛ COPCNT {item['copcnt_status']}.")
    lines.extend(["", "## ملخص كل سفر", "", "| الكود | السفر | الفصول | فقرات TEI | كتل Reader | مرتفع | متوسط | منخفض | مراجعة |", "|---:|---|---:|---:|---:|---:|---:|---:|---:|"])
    for book in book_reports:
        bands = collections.Counter()
        for chapter in book["chapters"]:
            bands.update(chapter["similarity_band_counts"])
        s = book["summary"]
        lines.append(f"| {book['code']} | {book['source_name']} | {s['chapters']} | {s['tei_blocks']} | {s['reader_reference_blocks']} | {bands.get('high',0)} | {bands.get('medium',0)} | {bands.get('low',0)} | {bands.get('manual_review',0)} |")
    lines.extend(["", "## مواضع تحتاج مراجعة"])
    for book in book_reports:
        for chapter in book["chapters"]:
            low = [x for x in chapter["blocks"] if x["similarity_band"] in {"low", "manual_review"}]
            if low:
                lines.append(f"### {book['source_name']} {chapter['chapter']}")
                for item in low:
                    lines.append(f"- p{item['tei_p']} ← {item['monotonic_candidate_ref'] or 'غير مربوط'}؛ {item['similarity_band']}؛ درجة {item['monotonic_candidate_score']}.")
    lines.extend(["", "هذه الخريطة لا تحسم اختلافات النص ولا تمنح حق إعادة نشر نص هورنر الرقمي. تستخدم لتوجيه المراجعة إلى مواضع الفقد والاختلاف وحدود الفقرات فقط."])
    MD.parent.mkdir(parents=True, exist_ok=True)
    MD.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(json.dumps({"summary": summary, "known_reference_checks": checks}, ensure_ascii=False, indent=2))

if __name__ == "__main__":
    main()
