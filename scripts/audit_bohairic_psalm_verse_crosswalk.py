#!/usr/bin/env python3
import collections, hashlib, json, re, unicodedata, xml.etree.ElementTree as ET
from urllib.request import urlopen
from pathlib import Path

TEI_PIN = "d6332e37c7f92c737f51deb4f6e7ee872bfd603f"
READER_PIN = "7b01dfdf2d86fa33c95982480b755b31adda5eeb"
TEI_DIR = Path("build/coptic-scriptorium/bohairic.ot/bohairic.ot_TEI")
READER_URL = f"https://raw.githubusercontent.com/pishoyg/coptic/{READER_PIN}/bible/stshenouda_org/data/raw/Psalms.json"
SOURCES_URL = f"https://raw.githubusercontent.com/pishoyg/coptic/{READER_PIN}/bible/stshenouda_org/data/raw/Sources/Psalms_Sources.json"
OUT = Path("bible/data/research/BOHAIRIC_PSALM_VERSE_CROSSWALK.json")
MD = Path("bible/docs/BOHAIRIC_PSALM_VERSE_CROSSWALK.md")
NS = {"t": "http://www.tei-c.org/ns/1.0"}
VERSE_REF = re.compile(r"^Psalm (\d+)([ab])?:(\d+)$")
EXPLICIT_GREEK_REF = re.compile(r"\((\d+):(\d+)\)")

def get(url):
    with urlopen(url, timeout=120) as response:
        return response.read()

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

def normalize_english(text):
    text = re.sub(r"\([^)]*\)", " ", text or "").lower()
    return re.findall(r"[a-z]+", text)

def word_bigrams(words):
    if not words:
        return set()
    if len(words) == 1:
        return {words[0]}
    return {words[i] + " " + words[i + 1] for i in range(len(words) - 1)}

def english_similarity(a, b):
    return dice(word_bigrams(normalize_english(a)), word_bigrams(normalize_english(b)))

def parse_tei(path):
    raw = path.read_text(encoding="utf-8")
    try:
        root = ET.fromstring(raw)
    except ET.ParseError:
        root = ET.fromstring(re.sub(r"</?phr\b[^>]*>", "", raw))
    out = []
    for p in root.findall(".//t:body/t:p", NS):
        label = p.get("n")
        if label == "0":
            continue
        words = collect_tei_words(p)
        styles = [(s.get("style") or "").strip() for s in p.findall(".//t:s", NS)]
        usable = [x for x in styles if x not in {"...", "[...]"}]
        coptic_raw = "".join(p.itertext())
        out.append({
            "label": label,
            "words": words,
            "translation_text": " ".join(usable),
            "translation_placeholder": bool(styles) and not usable,
            "translation_missing": not styles,
            "coptic_sha256": hashlib.sha256(coptic_raw.encode("utf-8")).hexdigest()
        })
    return out

def reader_index(data):
    section_psalm = {}
    for section in data:
        section_name = section["sectionNameEnglish"]
        counts = collections.Counter()
        for row in section.get("data", []):
            for psalm, verse in EXPLICIT_GREEK_REF.findall(row.get("Greek", "")):
                counts[int(psalm)] += 1
        if counts:
            section_psalm[section_name] = counts.most_common(1)[0][0]
        else:
            m = re.match(r"\d+", section_name)
            section_psalm[section_name] = int(m.group()) if m else None

    verses = collections.defaultdict(list)
    all_rows = []
    for section in data:
        section_name = section["sectionNameEnglish"]
        for row_index, row in enumerate(section.get("data", [])):
            m = VERSE_REF.fullmatch(row.get("verseNumber", ""))
            if not m:
                continue
            local_psalm = int(m.group(1))
            local_suffix = m.group(2) or ""
            local_verse = int(m.group(3))
            explicit = EXPLICIT_GREEK_REF.findall(row.get("Greek", ""))
            lxx_psalm = int(explicit[0][0]) if explicit else section_psalm[section_name]
            lxx_refs = [{"psalm": int(p), "verse": int(v)} for p, v in explicit]
            if not lxx_refs:
                lxx_refs = [{"psalm": lxx_psalm, "verse": local_verse}]
            words = normalize_coptic(row.get("Bohairic", ""))
            record = {
                "ref": row["verseNumber"],
                "section": section_name,
                "row_index": row_index,
                "local_psalm": local_psalm,
                "local_suffix": local_suffix,
                "local_verse": local_verse,
                "lxx_psalm": lxx_psalm,
                "lxx_refs": lxx_refs,
                "words": words,
                "coptic_sha256": hashlib.sha256((row.get("Bohairic") or "").encode("utf-8")).hexdigest(),
                "has_coptic_text": bool(words),
                "greek_sha256": hashlib.sha256((row.get("Greek") or "").encode("utf-8")).hexdigest(),
                "english_sha256": hashlib.sha256((row.get("English") or "").encode("utf-8")).hexdigest(),
                "english": row.get("English", ""),
                "internal_coptic_numeric_markers": [int(x) for x in re.findall(r"\((\d+)\)", row.get("Bohairic", ""))],
                "internal_greek_numeric_markers": [int(x) for x in re.findall(r"\((\d+)\)", row.get("Greek", ""))]
            }
            all_rows.append(record)
            if words:
                verses[lxx_psalm].append(record)

    for psalm in verses:
        verses[psalm].sort(key=lambda x: (x["lxx_refs"][0]["verse"], x["section"], x["row_index"]))
    return verses, all_rows, section_psalm

def monotonic_path(matrix):
    if not matrix:
        return []
    n, m = len(matrix), len(matrix[0])
    dp = [[-1e9] * m for _ in range(n)]
    prev = [[None] * m for _ in range(n)]
    for j in range(m):
        dp[0][j] = matrix[0][j] - (0.002 * j)
    for i in range(1, n):
        best_value = -1e9
        best_index = 0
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

def align_psalm(psalm, tei_blocks, reader_blocks):
    candidates = []
    matrix = []
    for block in tei_blocks:
        ranked = []
        row_scores = []
        for verse in reader_blocks:
            cscore = coptic_similarity(block["words"], verse["words"])
            escore = english_similarity(block["translation_text"], verse["english"])
            ranked.append((cscore, escore, verse))
            row_scores.append(cscore)
        ranked.sort(key=lambda x: (x[0], x[1]), reverse=True)
        candidates.append(ranked)
        matrix.append(row_scores)

    path = monotonic_path(matrix)
    used = collections.defaultdict(list)
    out_blocks = []
    for i, block in enumerate(tei_blocks):
        ranked = candidates[i]
        primary = ranked[0] if ranked else (0.0, 0.0, None)
        second = ranked[1] if len(ranked) > 1 else (0.0, 0.0, None)
        path_verse = reader_blocks[path[i]] if path else None
        raw_best_score = primary[0]
        margin = raw_best_score - second[0]
        if raw_best_score >= 0.80 and margin >= 0.10:
            similarity_band = "high"
        elif raw_best_score >= 0.55 and margin >= 0.08:
            similarity_band = "medium"
        elif raw_best_score >= 0.35:
            similarity_band = "low"
        else:
            similarity_band = "manual_review"
        secondary = []
        if primary[2] and second[2] and abs(primary[2]["lxx_refs"][0]["verse"] - second[2]["lxx_refs"][0]["verse"]) == 1 and second[0] >= 0.30:
            secondary.append(second[2]["ref"])
        if path:
            used[path[i]].append(block["label"])
        out_blocks.append({
            "tei_p": block["label"],
            "monotonic_candidate_block_ref": path_verse["ref"] if path_verse else None,
            "monotonic_candidate_lxx_refs": path_verse["lxx_refs"] if path_verse else [],
            "monotonic_candidate_score": round(coptic_similarity(block["words"], path_verse["words"]), 4) if path_verse else 0,
            "monotonic_matches_best": bool(path_verse and primary[2] and path_verse["ref"] == primary[2]["ref"]),
            "best_coptic_block_candidate": primary[2]["ref"] if primary[2] else None,
            "best_coptic_score": round(raw_best_score, 4),
            "second_coptic_block_candidate": second[2]["ref"] if second[2] else None,
            "second_coptic_score": round(second[0], 4),
            "english_support_score": round(primary[1], 4),
            "similarity_band": similarity_band,
            "possible_adjacent_block_overlap": secondary,
            "translation_placeholder": block["translation_placeholder"],
            "translation_missing": block["translation_missing"],
            "coptic_text_sha256": block["coptic_sha256"]
        })

    unmapped = [v["ref"] for i, v in enumerate(reader_blocks) if not used[i]]
    multi = [{"ref": reader_blocks[i]["ref"], "tei_p_blocks": labels} for i, labels in used.items() if len(labels) > 1]
    return {
        "psalm": psalm,
        "tei_numbered_p_blocks": len(tei_blocks),
        "reader_reference_blocks": len(reader_blocks),
        "delta_p_blocks_minus_reader_blocks": len(tei_blocks) - len(reader_blocks),
        "similarity_band_counts": dict(collections.Counter(x["similarity_band"] for x in out_blocks)),
        "unmapped_reader_blocks_on_monotonic_path": unmapped,
        "multiple_tei_blocks_for_one_reader_block": multi,
        "blocks": out_blocks
    }

def main():
    reader_bytes = get(READER_URL)
    source_bytes = get(SOURCES_URL)
    reader_data = json.loads(reader_bytes.decode("utf-8"))
    source_data = json.loads(source_bytes.decode("utf-8"))
    verses, all_rows, section_psalm = reader_index(reader_data)

    tei_psalms = {}
    for psalm in range(1, 152):
        path = TEI_DIR / f"19_Psalmi_{psalm:03d}.xml"
        if not path.exists():
            raise FileNotFoundError(path)
        tei_psalms[psalm] = parse_tei(path)

    crosswalk = [align_psalm(p, tei_psalms[p], verses.get(p, [])) for p in range(1, 152)]
    all_refs = [x for group in verses.values() for x in group]
    mark_counts = collections.Counter()
    coptic_letters = uppercase = lowercase = non_nfc_rows = 0
    for section in reader_data:
        for row in section.get("data", []):
            text = row.get("Bohairic", "") or ""
            if text != unicodedata.normalize("NFC", text):
                non_nfc_rows += 1
            for ch in text:
                if is_coptic_letter(ch):
                    coptic_letters += 1
                    if unicodedata.category(ch) == "Lu":
                        uppercase += 1
                    elif unicodedata.category(ch) == "Ll":
                        lowercase += 1
                if unicodedata.category(ch).startswith("M"):
                    mark_counts[ord(ch)] += 1

    reference_blocks = [x for x in all_rows if x["has_coptic_text"]]
    empty_reference_blocks = [x for x in all_rows if not x["has_coptic_text"]]
    duplicate_counts = collections.Counter(x["ref"] for x in all_rows)
    duplicate_refs = {k: v for k, v in duplicate_counts.items() if v > 1}
    manual = {
        "1": {
            "status": "manually_reviewed_candidate",
            "mapping": {"1": ["Psalm 1:1"], "2": ["Psalm 1:1", "Psalm 1:2"], "3": ["Psalm 1:3"], "4": ["Psalm 1:3"], "5": ["Psalm 1:4"], "6": ["Psalm 1:5"], "7": ["Psalm 1:6"]},
            "evidence": "Independent Coptic Reader witness supports p2 crossing the end of reference 1 and the beginning of reference 2; p3 and p4 are segments of reference 3."
        },
        "13": {
            "status": "manually_reviewed_reference_block_segments",
            "mapping": {"1": ["Psalm 13:1"], "2": ["Psalm 13:2"], "3": ["Psalm 13:3"], "4": ["Psalm 13:4"], "5": ["Psalm 13:4"], "6": ["Psalm 13:4"], "7": ["Psalm 13:4"], "8": ["Psalm 13:4"], "9": ["Psalm 13:5"], "10": ["Psalm 13:6"], "11": ["Psalm 13:7"], "12": ["Psalm 13:7"]},
            "evidence": "The independent reference block Psalm 13:4 contains internal Coptic markers 5–9 and Greek marker 4. TEI p4–p8 are segments of that one reference block; do not count them as five independent LXX verses."
        },
        "21": {
            "status": "manually_reviewed_boundary_overlap_candidate",
            "mapping": {"16": ["Psalm 21:16", "Psalm 21:17"]},
            "evidence": "The independent blocks Psalm 21:16 and 21:17 share internal Coptic marker 16 and carry Greek markers 17 and 18. TEI p16 aligns best with block 17 but overlaps the preceding block; preserve both references as a boundary candidate."
        },
        "65": {
            "status": "manually_reviewed_short_fragment_candidate",
            "mapping": {"16": ["Psalm 65:8"]},
            "evidence": "TEI p16 is a very short Coptic fragment matching the phrase about our God in the independent Psalm 65:8 block, whose internal Greek marker is 8. The low similarity score reflects the fragment length; Psalm 65:18 is the weaker alternative."
        },
        "151": {
            "status": "manually_reviewed_candidate",
            "mapping": {"1": ["Psalm 151:1"], "2": ["Psalm 151:2"], "3": ["Psalm 151:3"], "4": ["Psalm 151:4"], "5": ["Psalm 151:5"], "6": ["Psalm 151:6"], "7": ["Psalm 151:7"], "8": ["Psalm 151:7"]},
            "evidence": "Independent Coptic Reader witness has seven reference blocks; TEI p7 and p8 both align with reference 7."
        }
    }
    result = {
        "audit_date": "2026-12-04",
        "status": "RESEARCH_CROSSWALK_CANDIDATES_NOT_FINAL_VERSE_ASSIGNMENT",
        "sources": {
            "tei": {"repository": "CopticScriptorium/corpora", "commit": TEI_PIN, "path": "bohairic.ot/bohairic.ot_TEI/19_Psalmi_*.xml", "edition": "Bohairic Coptic Psalter, v6.0.0"},
            "reader": {"repository": "pishoyg/coptic", "commit": READER_PIN, "path": "bible/stshenouda_org/data/raw/Psalms.json", "file_sha256": hashlib.sha256(reader_bytes).hexdigest(), "source_metadata_sha256": hashlib.sha256(source_bytes).hexdigest(), "source_statement": source_data.get("Bohairic", ""), "text_rights": "The source metadata names Labib 1897 and says diacritical signs were modified by the editor. The repository GPL-3.0 licence does not by itself establish a separate licence for the Bible text. Research comparison only; do not redistribute this data without confirming text rights."},
            "critical_edition": {"authors": "Oswald H. E. Burmester and Eugène Dévaud", "title": "Psalterii versio memphitica e recognitione Pauli de Lagarde", "publication": "Louvain, J.-B. Istas, 1925, XIV + 180 pages", "catalogue_url": "https://catalogue.bnf.fr/ark:/12148/cb33260999r", "bibliographic_note": "Re-edition of de Lagarde 1875 with Coptic type. Chappell 2015 identifies it as the best and most recent critical edition base for the Bohairic Psalter."},
            "manuscript_study": {"author": "Abraham Josiah Chappell", "title": "Approaching the Psalms: The Psalm Headings in the Early Versions", "publication": "UCLA dissertation, 2015", "url": "https://escholarship.org/uc/item/7hn7g86z", "finding": "Bohairic Psalms were translated independently from Sahidic, likely in the fourth century. Chappell collated readings from twelve Bohairic Psalters and identified two main textual families: Wadi al-Natrun and other Egyptian locations."}
        },
        "reader_structure": {
            "sections": len(reader_data),
            "rows": sum(len(x.get("data", [])) for x in reader_data),
            "reference_blocks_including_empty": len(all_rows),
            "reference_blocks_with_coptic_text": len(reference_blocks),
            "empty_reference_blocks": [{"ref": x["ref"], "section": x["section"]} for x in empty_reference_blocks],
            "heading_rows": sum(1 for sec in reader_data for row in sec.get("data", []) if re.fullmatch(r"Psalm \d+[ab]?", row.get("verseNumber", ""))),
            "other_nonreference_blocks": sum(1 for sec in reader_data for row in sec.get("data", []) if not VERSE_REF.fullmatch(row.get("verseNumber", "")) and not re.fullmatch(r"Psalm \d+[ab]?", row.get("verseNumber", ""))),
            "duplicate_references": duplicate_refs,
            "rows_with_internal_coptic_numeric_markers": sum(bool(x["internal_coptic_numeric_markers"]) for x in all_rows),
            "rows_with_multiple_internal_coptic_numeric_markers": sum(len(x["internal_coptic_numeric_markers"]) > 1 for x in all_rows),
            "internal_coptic_numeric_marker_total": sum(len(x["internal_coptic_numeric_markers"]) for x in all_rows),
            "rows_with_internal_greek_numeric_markers": sum(bool(x["internal_greek_numeric_markers"]) for x in all_rows),
            "rows_with_multiple_internal_greek_numeric_markers": sum(len(x["internal_greek_numeric_markers"]) > 1 for x in all_rows),
            "internal_greek_numeric_marker_total": sum(len(x["internal_greek_numeric_markers"]) for x in all_rows),
            "coptic_letters": coptic_letters,
            "coptic_uppercase": uppercase,
            "coptic_lowercase": lowercase,
            "non_nfc_rows": non_nfc_rows,
            "unicode_marks": {f"U+{cp:04X}": mark_counts[cp] for cp in [0x0300, 0x0305, 0xFE24, 0xFE25, 0xFE26, 0x0307, 0x0304, 0x0308, 0x2CF0, 0x2CF1]},
            "lxx_psalm_coverage": len(verses),
            "lxx_reference_blocks": len(all_refs),
            "section_to_lxx_psalm": section_psalm
        },
        "manual_reviewed_candidates": manual,
        "reader_reference_block_index": [{"ref": x["ref"], "section": x["section"], "lxx_psalm": x["lxx_psalm"], "lxx_refs": x["lxx_refs"], "coptic_sha256": x["coptic_sha256"], "has_coptic_text": x["has_coptic_text"], "internal_coptic_numeric_markers": x["internal_coptic_numeric_markers"], "internal_greek_numeric_markers": x["internal_greek_numeric_markers"]} for x in all_rows],
        "psalm_summary": [{
            "psalm": x["psalm"],
            "tei_numbered_p_blocks": x["tei_numbered_p_blocks"],
            "reader_reference_blocks": x["reader_reference_blocks"],
            "delta": x["delta_p_blocks_minus_reader_blocks"],
            "similarity_band_counts": x["similarity_band_counts"],
            "unmapped_reader_blocks": len(x["unmapped_reader_blocks_on_monotonic_path"]),
            "multi_block_reference_labels": len(x["multiple_tei_blocks_for_one_reader_block"])
        } for x in crosswalk],
        "crosswalk": crosswalk
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    totals = collections.Counter()
    for x in crosswalk:
        totals.update(x["similarity_band_counts"])
    coptic_multi_marker_rows = sum(len(x["internal_coptic_numeric_markers"]) > 1 for x in all_rows)
    greek_multi_marker_rows = sum(len(x["internal_greek_numeric_markers"]) > 1 for x in all_rows)
    lines = [
        "# خريطة مقابلة فقرات TEI بكتل الشاهد البحيري",
        "",
        "التاريخ: 2026-12-04",
        "",
        "الحالة: مرشحات آلية لمقابلة فقرات TEI بكتل الشاهد، وليست ترقيمًا نهائيًا أو نصًا مستوردًا.",
        "",
        "## الشواهد",
        "",
        "- نص SCRIPTORIUM البحيري: commit " + TEI_PIN + ".",
        "- الشاهد القبطي الموازي: pishoyg/coptic commit " + READER_PIN + ".",
        "- بيانات المصدر تنسب النص البحيري إلى لبيب 1897، وتذكر أن المحرر عدّل علامات الضبط لأسباب نحوية.",
        "- لا تُنقل بيانات الشاهد الموازي إلى التطبيق. حقوق النص الرقمي غير منفصلة بوضوح عن رخصة المستودع.",
        "",
        "## المرجع النقدي والمخطوطات",
        "- المرجع النقدي: Burmester–Dévaud, Psalterii versio memphitica (1925)، إعادة إصدار de Lagarde 1875 بالحروف القبطية.",
        "- دراسة Chappell (UCLA, 2015) استخدمت هذه الطبعة أساسًا، وقابلت عناوين المزامير مع اثني عشر مخطوطًا بحيريًا، وحددت عائلتين نصيتين رئيسيتين.",
        "- بيانات Labib 1897 شاهد مقارنة لاحق، وليست بديلًا عن الطبعة النقدية؛ كما يذكر المصدر أن المحرر عدّل علامات الضبط.",
        "",
        "## كتل الشاهد الموازي",
        "",
        f"- الأقسام: {len(reader_data)}، بسبب تقسيم 115 إلى 115a و115b.",
        f"- كتل تحمل مرجع آية: {len(all_rows)}، منها {len(reference_blocks)} كتلة تحتوي نصًا قبطيًا. هذه ليست بالضرورة آيات منفردة.",
        f"- الكتل المرجعية الفارغة: {len(empty_reference_blocks)}.",
        f"- كتل بها أكثر من علامة رقمية قبطية داخلية: {coptic_multi_marker_rows}.",
        f"- كتل بها أكثر من علامة رقمية يونانية داخلية: {greek_multi_marker_rows}.",
        f"- التغطية بعد تحويل أرقام الأقسام إلى أرقام السبعينية: {len(verses)} مزمورًا، و{len(all_refs)} كتلة نصية مرجعية.",
        f"- الحروف القبطية: {coptic_letters:,}، منها {lowercase:,} صغيرة و{uppercase:,} كبيرة.",
        f"- U+0300: {mark_counts[0x0300]:,}، U+0305: {mark_counts[0x0305]:,}، U+FE26: {mark_counts[0xFE26]:,}، U+0308: {mark_counts[0x0308]:,}.",
        f"- الصفوف غير المطابقة لـ NFC: {non_nfc_rows}.",
        "",
        "## طريقة المقابلة بين الكتل",
        "",
        "تُزال علامات الترقيم وعلامات الضبط والأرقام من نسخة المقارنة فقط، ثم تقارن سلاسل الحروف القبطية بعد تطبيع NFD باستخدام تشابه ثلاثيات الحروف. تبقى النصوص الأصلية محفوظة ببصمات SHA-256 ولا تُعدّل.",
        "",
        "المسار الرتيب يفرض أن تتحرك المقابلة إلى الأمام أو تبقى في الكتلة نفسها. قد تقابل عدة فقرات TEI كتلة شاهد واحدة، وقد تحتوي كتلة الشاهد نفسها على أكثر من علامة رقمية داخل النص. الرقم الموجود في verseNumber يحدد مرجع بداية الكتلة ولا يثبت أنها آية واحدة. لذلك تُعرض أفضل المرشحات وثاني أفضل مرشح ولا يُحسم التداخل آليًا.",
        "",
        f"- كتل بتشابه مرتفع: {totals['high']}.",
        f"- كتل بتشابه متوسط: {totals['medium']}.",
        f"- كتل بتشابه منخفض: {totals['low']}.",
        f"- كتل ذات تشابه ضعيف جدًا: {totals['manual_review']}.",
        "",
        "## المواضع التي سبق فحصها يدويًا",
        "",
        "- المزمور 1: p2 يعبر بين المرجعين 1 و2، وp3/p4 يقسمان مادة المرجع 3.",
        "- المزمور 13: p4 وp5 وp8 هي الأضعف، وأفضل مرشح لها كتلة 13:4. والكتلتان p6 وp7 المجاورتان لهما المرشح نفسه بدرجات أعلى. تحمل كتلة 13:4 علامات قبطية داخلية 5–9 وعلامة يونانية 4.",
        "- المزمور 21: p16 يقترب من كتلتَي 21:16 و21:17 (0.306 و0.338)، ويحتوي عبارتين موزعتين بينهما؛ لا يحسم في كتلة واحدة.",
        "- المزمور 65: p16 قصير جدًا؛ أفضل مرشحيه 65:8 بدرجة 0.091 و65:18 بدرجة 0.085. لا توجد مطابقة كافية، ويظل غير معيّن.",
        "- المزمور 151: p1–p6→1–6، وp7 وp8→7.",
        "",
        "هذه الخريطة تحفظ كطبقة إحالة مستقلة بين الفقرات والكتل. لا تُدمج الفقرات أو يعاد تقسيم النص الأصلي بناءً على نتيجة التشابه وحدها. لا تُعامل مراجع الكتل على أنها حدود آيات نهائية.",
        "",
        "## ملخص كتل كل مزمور",
        "",
        "| المزمور | مقاطع TEI | كتل الشاهد | الفرق | تشابه مرتفع | متوسط | منخفض | ضعيف جدًا |",
        "|---:|---:|---:|---:|---:|---:|---:|---:|"
    ]
    for x in crosswalk:
        c = x["similarity_band_counts"]
        lines.append(f"| {x['psalm']} | {x['tei_numbered_p_blocks']} | {x['reader_reference_blocks']} | {x['delta_p_blocks_minus_reader_blocks']} | {c.get('high',0)} | {c.get('medium',0)} | {c.get('low',0)} | {c.get('manual_review',0)} |")
    MD.parent.mkdir(parents=True, exist_ok=True)
    MD.write_text("\n".join(lines) + "\n", encoding="utf-8")

if __name__ == "__main__":
    main()
