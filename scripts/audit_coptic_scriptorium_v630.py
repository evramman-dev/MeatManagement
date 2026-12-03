#!/usr/bin/env python3
import collections, json, re, subprocess, unicodedata, xml.etree.ElementTree as ET
from pathlib import Path
COMMIT="d6332e37c7f92c737f51deb4f6e7ee872bfd603f"; REPO="https://github.com/CopticScriptorium/corpora.git"
ROOT=Path("build/coptic-scriptorium-v630"); SRC=ROOT/"bohairic.ot"/"bohairic.ot_TEI"
OUT=Path("bible/data/COPTIC_SCRIPTORIUM_V630_VERSE_AUDIT.json"); MD=Path("bible/COPTIC_SCRIPTORIUM_V630_VERSE_AUDIT.md")
EXPECTED={"Genesis":50,"Exodus":40,"Leviticus":27,"Numeri":36,"Deuteronomium":34,"Iob":42,"Psalmi":151,"Isaias":66,"Ieremias":52,"Lamentationes":5,"Ezechiel":48,"Daniel":19,"Osee":14,"Ioel":3,"Amos":9,"Abdias":1,"Ionas":4,"Michaeas":7,"Nahum":3,"Habacuc":3,"Sophonias":3,"Aggaeus":2,"Zacharias":14,"Malachias":4}
NS={"tei":"http://www.tei-c.org/ns/1.0"}; COPTIC_RE=re.compile(r"[\u2C80-\u2CFF\uAB00-\uAB2F]")
def run(c): subprocess.run(c,check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
def ensure_source():
    ROOT.parent.mkdir(parents=True,exist_ok=True)
    if not (ROOT/".git").exists(): run(["git","clone","--filter=blob:none","--no-checkout",REPO,str(ROOT)])
    run(["git","-C",str(ROOT),"fetch","--depth","1","origin",COMMIT]); run(["git","-C",str(ROOT),"checkout","--force",COMMIT])
# Keep the malformed-source label baseline aligned with the exact active
# files loaded by the unified reader. Historical JSONL files remain untouched.
ACTIVE_LOCAL_FILES = {
    "GEN": ["GEN-01-10.jsonl", "GEN-11-20.jsonl", "GEN-21-30.jsonl", "GEN-31-40.jsonl", "GEN-41-50.jsonl"],
    "EXO": ["EXO-01-10.jsonl", "EXO-11-20.jsonl", "EXO-21-30.jsonl", "EXO-31-40.jsonl"],
    "LEV": ["LEV.jsonl"],
    "AMO": ["AMO.jsonl"], "HAB": ["HAB.jsonl"], "HOS": ["HOS.jsonl"],
    "JON": ["JON.jsonl"], "MAL": ["MAL.jsonl"], "MIC": ["MIC.jsonl"],
    "OBA": ["OBA.jsonl"], "ZEC": ["ZEC.jsonl"], "ZEP": ["ZEP.jsonl"],
}
def active_local_rows():
    d=Path("bible/data/cop-bohairic-ot"); rows=[]
    for bid, filenames in ACTIVE_LOCAL_FILES.items():
        for filename in filenames:
            p=d/filename
            if not p.is_file(): raise FileNotFoundError(f"Active reader file missing: {p}")
            for line_no,line in enumerate(p.read_text(encoding="utf-8").splitlines(),1):
                if not line.strip(): continue
                x=json.loads(line)
                if str(x.get("book_id") or "").upper()!=bid:
                    raise ValueError(f"Unexpected book_id in active file {p}:{line_no}")
                rows.append(x)
    return rows
def local_map():
    out=collections.Counter(x["book_id"] for x in active_local_rows())
    return dict(out)
def local_chapter_map():
    out=collections.defaultdict(set)
    for x in active_local_rows():
        bid=x.get("book_id"); ch=x.get("chapter"); vs=x.get("verse")
        if bid and isinstance(ch,int) and isinstance(vs,int): out[(bid,ch)].add(vs)
    return out
SOURCE_TO_LOCAL={"Genesis":"GEN","Exodus":"EXO","Leviticus":"LEV","Numeri":"NUM","Deuteronomium":"DEU","Iob":"JOB","Psalmi":"PSA","Ieremias":"JER"}
def audit_file(path):
    raw_header=path.read_text(encoding="utf-8")
    title_ref_match=re.search(r"<title\s+ref=\"([^\"]+)\"",raw_header)
    license_match=re.search(r'<licence\b([^>]*)>([\s\S]*?)</licence>',raw_header)
    lang_match=re.search(r'<language\b([^>]*)>([\s\S]*?)</language>',raw_header)
    license_target=re.search(r'target="([^"]+)"',license_match.group(1)).group(1) if license_match and re.search(r'target="([^"]+)"',license_match.group(1)) else None
    lang_ident=re.search(r'ident="([^"]+)"',lang_match.group(1)).group(1) if lang_match and re.search(r'ident="([^"]+)"',lang_match.group(1)) else None
    raw_license={"target":license_target,"text":" ".join(re.sub(r"<[^>]+>"," ",license_match.group(2)).split())} if license_match else None
    raw_lang={"ident":lang_ident,"text":" ".join(re.sub(r"<[^>]+>"," ",lang_match.group(2)).split())} if lang_match else None
    item={"file":str(path.relative_to(SRC)),"title_ref":title_ref_match.group(1) if title_ref_match else None,"raw_license":raw_license,"raw_lang":raw_lang,"verses":[],"issues":[],"lacuna_verses":[],"missing_metadata":[],"placeholder_verses":[]}
    raw=path.read_text(encoding="utf-8")
    phrase_boundary_mismatch=bool(re.search(r"</s>\s*</p>\s*<p\b[^>]*>\s*<s\b[^>]*>[\s\S]*?</w>\s*</phr>",raw))
    try:
        root=ET.fromstring(raw)
    except ET.ParseError as e:
        root=None
        if phrase_boundary_mismatch:
            # <phr> is a linguistic grouping wrapper, but some source files
            # close it only after the next verse begins. Removing only these
            # non-content wrappers restores well-formed TEI without changing
            # any word or verse text.
            phrase_stripped=re.sub(r"</?phr\b[^>]*>", "", raw)
            try:
                root=ET.fromstring(phrase_stripped)
                item["xml_recovery"]={"method":"remove_cross_verse_phr_wrappers","original_error":str(e)}
                item["issues"].append("phrase_tag_crosses_verse_boundary_recovered")
            except ET.ParseError:
                root=None
        if root is None:
            item["issues"].append("xml_parse_error:"+str(e))
            if phrase_boundary_mismatch: item["issues"].append("phrase_tag_crosses_verse_boundary")
            chunks=re.split(r'<p\s+n="([^"]+)"\s*>',raw)
            recovered=[]
            for i in range(1,len(chunks),2):
                label=chunks[i]
                body=chunks[i+1].split("</p>",1)[0]
                words=re.findall(r"<w\b[^>]*>(.*?)</w>",body,re.S)
                if words:
                    body=" ".join(words)
                body=re.sub(r"<[^>]+>"," ",body)
                body=re.sub(r"\s+"," ",body).strip()
                recovered.append((label,body))
            recovered_labels=[label for label,_ in recovered]
            numeric_labels=[int(label) for label in recovered_labels if label.isdigit()]
            label_counts=collections.Counter(numeric_labels)
            gaps=[n for n in range(1,max(numeric_labels)+1) if n not in label_counts] if numeric_labels else []
            duplicates=sorted(n for n,c in label_counts.items() if c>1)
            item["tolerant_recovery"]={"enabled":True,"verse_count":len(recovered),"verses":[],"numeric_label_count":len(numeric_labels),"min_verse":min(numeric_labels) if numeric_labels else None,"max_verse":max(numeric_labels) if numeric_labels else None,"gaps_between_min_max":gaps,"missing_labels_from_one":gaps,"duplicate_labels":duplicates,"non_numeric_labels":[x for x in recovered_labels if not x.isdigit()],"issues":[],"phrase_boundary_mismatch":phrase_boundary_mismatch}
            if gaps: item["tolerant_recovery"]["issues"].append("internal_verse_label_gaps")
            if duplicates: item["tolerant_recovery"]["issues"].append("duplicate_verse_labels")
            for label,body in recovered:
                item["tolerant_recovery"]["verses"].append(label)
                if not label.isdigit(): item["tolerant_recovery"]["issues"].append("non_numeric_verse_label:"+label)
                if not body: item["tolerant_recovery"]["issues"].append("empty_verse_text:"+label)
                if not COPTIC_RE.search(body): item["tolerant_recovery"]["issues"].append("no_coptic_unicode:"+label)
                if body != unicodedata.normalize("NFC",body): item["tolerant_recovery"]["issues"].append("non_nfc:"+label)
            item["issues"].append("tolerant_recovery_available")
            return item
    lic=root.find(".//tei:availability/tei:licence",NS); lang=root.find(".//tei:langUsage/tei:language",NS)
    item["license"]={"target":lic.get("target"),"text":" ".join((lic.text or "").split())} if lic is not None else None
    if lic is None: item["missing_metadata"].append("license")
    item["lang"]={"ident":lang.get("ident"),"text":" ".join((lang.text or "").split())} if lang is not None else None
    if lang is None: item["missing_metadata"].append("language")
    labels=[]
    for p in root.findall(".//tei:body/tei:p",NS):
        label=p.get("n"); labels.append(label); item["verses"].append(label)
        if label is None: item["issues"].append("verse_without_n")
        elif not label.isdigit(): item["issues"].append("non_numeric_verse_label:"+label)
        text=re.sub(r"\s+"," ","".join(p.itertext())).strip()
        if not text: item["issues"].append("empty_verse_text:"+str(label))
        placeholder_type="bracketed_lacuna" if text=="[...]" else "ellipsis_lacuna" if re.fullmatch(r"(?:\.\s*){3,}",text) else None
        if placeholder_type:
            item["placeholder_verses"].append(label); item.setdefault("placeholder_types",[]).append({"verse":label,"type":placeholder_type}); item["issues"].append("lacuna_placeholder:"+str(label))
        if not COPTIC_RE.search(text): item["issues"].append("no_coptic_unicode:"+str(label))
        if text != unicodedata.normalize("NFC",text): item["issues"].append("non_nfc:"+str(label))
    nums=[int(x) for x in labels if x and x.isdigit()]
    if nums:
        item["verse_count"]=len(labels); item["min_verse"]=min(nums); item["max_verse"]=max(nums)
        item["gaps"]=[n for n in range(1,max(nums)+1) if n not in nums]; item["missing_labels_from_one"]=item["gaps"]; item["duplicates"]=[n for n,c in collections.Counter(nums).items() if c>1]
        if item["gaps"]: item["issues"].append("verse_gaps")
        if item["duplicates"]: item["issues"].append("duplicate_verse_labels")
    if item["license"] and "creativecommons.org/licenses/by/4.0" not in (item["license"].get("target") or ""): item["issues"].append("unexpected_license")
    item["issues"].extend("missing_"+x+"_metadata" for x in item["missing_metadata"])
    return item
def main():
    ensure_source(); files=sorted(SRC.glob("*.xml")); books=collections.defaultdict(list)
    for p in files:
        a=audit_file(p); m=re.match(r"\d+_([^_]+)_([0-9]+)\.xml$",p.name); book=m.group(1) if m else p.stem
        a["book"]=book; a["chapter"]=int(m.group(2)) if m else None; books[book].append(a)
    local_chapters=local_chapter_map()
    malformed_comparisons=[]
    for book,arr in books.items():
        local_book=SOURCE_TO_LOCAL.get(book)
        for item in arr:
            rec=item.get("tolerant_recovery")
            recovered_xml=item.get("xml_recovery")
            if not rec and not recovered_xml: continue
            labels=rec["verses"] if rec else item.get("verses",[])
            local_labels=sorted(local_chapters.get((local_book,item.get("chapter")),set())) if local_book else []
            source_labels=sorted({int(v) for v in labels if str(v).isdigit()})
            source_set=set(source_labels); local_set=set(local_labels)
            has_local_baseline=bool(local_labels)
            status=("no_local_book_mapping" if not local_book else "local_corpus_not_available" if not has_local_baseline else "match" if source_set==local_set and len(labels)==len(source_set) else "different")
            comparison={"file":item["file"],"source_book":book,"chapter":item.get("chapter"),"source_label_count":len(labels),"source_numeric_label_count":len(source_labels),"source_min_verse":min(source_labels) if source_labels else None,"source_max_verse":max(source_labels) if source_labels else None,"source_internal_gaps":rec.get("gaps_between_min_max",[]) if rec else [],"source_duplicate_labels":rec.get("duplicate_labels",[]) if rec else [],"local_edition":"COP-BOHAIRIC-OT active reader corpus (row-level provenance may vary)","local_label_count":len(local_labels),"local_missing_source_labels":sorted(local_set-source_set) if has_local_baseline else None,"source_labels_not_in_local":sorted(source_set-local_set) if has_local_baseline else None,"label_sets_equal":(status=="match") if has_local_baseline else None,"comparison_status":status}
            (rec if rec is not None else recovered_xml)["local_corpus_comparison"]=comparison
            malformed_comparisons.append(comparison)
    summary={}; issue_files=[]
    for book,arr in sorted(books.items()):
        chapters=sorted(x["chapter"] for x in arr if x["chapter"] is not None)
        issue_files += [x["file"] for x in arr if x["issues"]]
        summary[book]={"chapter_files":len(arr),"expected_chapter_files":EXPECTED.get(book),"chapter_sequence":chapters,"chapter_sequence_complete":EXPECTED.get(book)==len(arr) and chapters==list(range(1,len(arr)+1)),"files_with_issues":sum(bool(x["issues"]) for x in arr),"verse_count_total":sum(x.get("verse_count",x.get("tolerant_recovery",{}).get("verse_count",0)) for x in arr),"verse_gap_files":sum("verse_gaps" in x["issues"] or bool(x.get("tolerant_recovery",{}).get("missing_labels_from_one")) for x in arr),"missing_verse_label_count":sum(len(x.get("missing_labels_from_one",x.get("tolerant_recovery",{}).get("missing_labels_from_one",[]))) for x in arr),"duplicate_label_files":sum("duplicate_verse_labels" in x["issues"] or bool(x.get("tolerant_recovery",{}).get("duplicate_labels")) for x in arr),"non_nfc_files":sum(any(i.startswith("non_nfc:") for i in x["issues"]) for x in arr),"empty_text_files":sum(any(i.startswith("empty_verse_text") for i in x["issues"]) for x in arr),"no_coptic_files":sum(any(i.startswith("no_coptic_unicode") for i in x["issues"]) for x in arr),"lacuna_files":sum(bool(x["placeholder_verses"]) for x in arr),"lacuna_verse_count":sum(len(x["placeholder_verses"]) for x in arr),"missing_metadata_files":sum(bool(x["missing_metadata"]) for x in arr),"tolerant_recovery_files":sum(bool(x.get("tolerant_recovery")) for x in arr),"tolerant_recovery_issue_files":sum(bool(x.get("tolerant_recovery",{}).get("issues")) for x in arr)}
    lang=collections.Counter(); lic=collections.Counter(); raw_lang=collections.Counter(); raw_lic=collections.Counter(); title_refs=collections.Counter()
    for arr in books.values():
        for x in arr:
            if x.get("title_ref"): title_refs[(re.search(r"\.([^.]+_ed):",x["title_ref"]).group(1) if re.search(r"\.([^.]+_ed):",x["title_ref"]) else x["title_ref"])]+=1
            if x.get("lang"): lang[(x["lang"].get("ident"),x["lang"].get("text"))]+=1
            if x.get("license"): lic[(x["license"].get("target"),x["license"].get("text"))]+=1
            if x.get("raw_lang"): raw_lang[(x["raw_lang"].get("ident"),x["raw_lang"].get("text"))]+=1
            if x.get("raw_license"): raw_lic[(x["raw_license"].get("target"),x["raw_license"].get("text"))]+=1
    result={"audit_date":"2026-12-03","source":"Coptic SCRIPTORIUM corpora","release":"v6.3.0","pinned_commit":COMMIT,"source_path":"bohairic.ot/bohairic.ot_TEI","chapter_file_count":len(files),"book_count":len(books),"books":summary,"language_metadata_counts":[{"ident":k[0],"text":k[1],"files":v} for k,v in raw_lang.items()],"xml_parsed_language_metadata_counts":[{"ident":k[0],"text":k[1],"files":v} for k,v in lang.items()],"title_ref_edition_counts":[{"edition":k,"files":v} for k,v in title_refs.items()],"license_metadata_counts":[{"target":k[0],"text":k[1],"files":v} for k,v in raw_lic.items()],"xml_parsed_license_metadata_counts":[{"target":k[0],"text":k[1],"files":v} for k,v in lic.items()],"files_missing_raw_license_metadata":sum(1 for arr in books.values() for x in arr if not x.get("raw_license")),"files_missing_raw_language_metadata":sum(1 for arr in books.values() for x in arr if not x.get("raw_lang")),"files_with_any_issue":len(issue_files),"issue_files":issue_files,"tolerant_recovery_files":sum(1 for arr in books.values() for x in arr if x.get("tolerant_recovery")),"tolerant_recovery_issue_files":sum(1 for arr in books.values() for x in arr if x.get("tolerant_recovery",{}).get("issues")),"files_with_missing_verse_labels":sum(1 for arr in books.values() for x in arr if x.get("missing_labels_from_one",x.get("tolerant_recovery",{}).get("missing_labels_from_one",[]))),"missing_verse_label_count":sum(len(x.get("missing_labels_from_one",x.get("tolerant_recovery",{}).get("missing_labels_from_one",[]))) for arr in books.values() for x in arr),"malformed_file_label_comparisons":malformed_comparisons,"malformed_files_with_label_set_match":sum(1 for x in malformed_comparisons if x["comparison_status"]=="match"),"malformed_files_with_label_set_difference":sum(1 for x in malformed_comparisons if x["comparison_status"]=="different"),"malformed_files_without_local_baseline":sum(1 for x in malformed_comparisons if x["comparison_status"]=="local_corpus_not_available"),"phrase_boundary_mismatch_files":sum(1 for arr in books.values() for x in arr if any(i.startswith("phrase_tag_crosses_verse_boundary") for i in x["issues"])),"issue_details":[x for arr in books.values() for x in arr if x["issues"]],"local_corpus_overlap_counts":local_map(),"active_local_reader_files":ACTIVE_LOCAL_FILES,"global_metadata_finding":"Raw TEI headers from all scanned files are counted independently of XML parsing. Language labels say Sahidic Coptic while CTS title refs identify the edition as bohairic_ed; inspected text uses Bohairic forms. Treat this as a source metadata conflict, not proof that the text is Sahidic; preserve both source claims.","policy":"Source integrity audit only. No text is imported or synthesized."}
    OUT.parent.mkdir(parents=True,exist_ok=True); OUT.write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    lines=["# Coptic SCRIPTORIUM v6.3.0 Bohairic OT verse integrity audit","","Commit: "+COMMIT,"Chapter files scanned: "+str(len(files)),"Books scanned: "+str(len(books)),"","## Result","","Files with any integrity issue: "+str(len(issue_files)),"Files with phrase tags crossing verse boundaries (recovered or requiring tolerant fallback): "+str(result["phrase_boundary_mismatch_files"]),"Malformed files whose recovered verse-label sets match the local v6.0.0 corpus: "+str(result["malformed_files_with_label_set_match"]),"Malformed files with label-set differences: "+str(result["malformed_files_with_label_set_difference"]),"Malformed files without local comparison baseline: "+str(result["malformed_files_without_local_baseline"]),"","| Book | Chapters | Verse rows | Gap files | Duplicate-label files | Non-NFC files | Empty-text files | No-Coptic files | Lacuna files | Missing-metadata files |","|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|"]
    for b,s in summary.items(): lines.append("| "+b+" | "+str(s["chapter_files"])+" | "+str(s["verse_count_total"])+" | "+str(s["verse_gap_files"])+" | "+str(s["duplicate_label_files"])+" | "+str(s["non_nfc_files"])+" | "+str(s["empty_text_files"])+" | "+str(s["no_coptic_files"])+" | "+str(s["lacuna_files"])+" | "+str(s["missing_metadata_files"])+" |")
    missing_rows=[]
    for arr in books.values():
        for x in arr:
            missing=x.get("missing_labels_from_one",x.get("tolerant_recovery",{}).get("missing_labels_from_one",[]))
            if missing: missing_rows.append((x["file"],missing))
    lines += ["","","## Missing verse labels","", "These labels do not appear in the pinned source chapter file. A matching local label set does not prove that either edition contains the complete chapter."]
    for file_name,missing in sorted(missing_rows): lines.append("- "+file_name+": "+", ".join(str(v) for v in missing))
    lines += ["","","## Recovered verse-label comparison","","Comparison baseline: active COP-BOHAIRIC-OT reader JSONL files; row-level source provenance may vary. This is a diagnostic comparison only; it does not establish which edition is authoritative or approve import.","","| File | Chapter | Source labels | Local labels | Missing in source | Extra in source | Comparison |","|---|---:|---:|---:|---|---|---|"]
    for x in malformed_comparisons:
        if x["comparison_status"] == "local_corpus_not_available":
            lines.append("| "+x["file"]+" | "+str(x["chapter"])+" | "+str(x["source_label_count"])+" | n/a | n/a | n/a | no local baseline |")
        else:
            lines.append("| "+x["file"]+" | "+str(x["chapter"])+" | "+str(x["source_label_count"])+" | "+str(x["local_label_count"])+" | "+json.dumps(x["local_missing_source_labels"])+" | "+json.dumps(x["source_labels_not_in_local"])+" | "+x["comparison_status"]+" |")
    lines += ["","","## Source metadata","","Raw language metadata (all files): "+json.dumps(result["language_metadata_counts"],ensure_ascii=False),"XML-parsed language metadata: "+json.dumps(result["xml_parsed_language_metadata_counts"],ensure_ascii=False),"CTS title edition refs: "+json.dumps(result["title_ref_edition_counts"],ensure_ascii=False),"License metadata: "+json.dumps(result["license_metadata_counts"],ensure_ascii=False),"","The audit records source metadata exactly as encoded in the TEI.","","Global metadata finding: the language label says Sahidic Coptic, while CTS title refs identify the edition as bohairic_ed. The inspected Bohairic forms support a metadata-conflict classification; this audit does not rewrite the source label.","","## Decision","","Do not import or replace the application corpus from this audit alone. Any file with numbering, text, language metadata, or provenance concerns requires book-level review before publication."]
    MD.write_text("\n".join(lines)+"\n",encoding="utf-8"); print(json.dumps(result,ensure_ascii=False,indent=2))
if __name__=="__main__": main()

# Re-run audit after CTS title-ref dialect metadata classification.
