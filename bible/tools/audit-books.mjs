#!/usr/bin/env node
/**
 * Automated structural audit of all 73 Rehla Bible book study records.
 * Generates:
 *   - bible/docs/REHLA_BOOK_AUDIT_LIVE.md
 *   - bible/data/audits/book-study-audit.json
 *
 * Read-only over book content; never modifies Scripture or study data.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";
import { REHLA_BIBLE_BOOKS } from "../study/books.js";
import { REHLA_BOOK_STUDIES, REHLA_VERSE_CHAPTER_STUDIES } from "../study/content/index.js";
import { PSALM_23_RESEARCH_REPORT } from "../study/pilots/psalm23-research.js";
import { REHLA_SOURCE_REGISTRY } from "../study/sources.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..", "..");
const outMd = path.join(repoRoot, "bible", "docs", "REHLA_BOOK_AUDIT_LIVE.md");
const outJson = path.join(repoRoot, "bible", "data", "audits", "book-study-audit.json");
const chaptersDir = path.join(repoRoot, "bible", "study", "content", "chapters");
const wordStudyDir = path.join(repoRoot, "bible", "data", "word-study");
const wordStudyManifest = JSON.parse(fs.readFileSync(path.join(wordStudyDir, "manifest.json"), "utf8"));
const wlcChapterCache = new Map();
const getWlcChapterCoverage = (bookCode, chapter) => {
  const file = wordStudyManifest.wlc?.[bookCode];
  if (!file) return null;
  if (!wlcChapterCache.has(bookCode)) {
    const relative = String(file.path || "").replace(/^\.\//, "");
    const compressed = fs.readFileSync(path.join(repoRoot, "bible", relative));
    const text = gunzipSync(compressed).toString("utf8");
    const rows = text.split(/\r?\n/).filter(Boolean).map(line => JSON.parse(line));
    wlcChapterCache.set(bookCode, rows);
  }
  const verses = wlcChapterCache.get(bookCode).filter(row => Number(row.chapter) === Number(chapter));
  return {
    edition: "Westminster Leningrad Codex / Open Scriptures Hebrew Bible",
    sourceCommit: wordStudyManifest.sources?.wlc?.commit || "",
    verseCount: verses.length,
    wordCount: verses.reduce((sum, row) => sum + (Array.isArray(row.words) ? row.words.length : 0), 0),
    wordsWithStrongCount: verses.reduce((sum, row) => sum + (row.words || []).filter(word => Boolean(word.strongs)).length, 0),
    missingWordRows: verses.filter(row => !Array.isArray(row.words) || row.words.length === 0).length
  };
};

const REQUIRED_FIELDS = [
  "bookCode", "title", "summary", "introduction", "purpose",
  "historicalContext", "authorship", "audience", "themes", "structure",
  "keyPersons", "keyPlaces", "theology", "keyVerses", "sourceRecords", "status"
];
const GAP_FIELDS = [
  "date", "setting", "keyEvents", "relationToBible", "chapterSummaries", "review"
];

const hasValue = (v) => {
  if (v === null || v === undefined || v === "") return false;
  if (typeof v === "string") return v.trim().length > 0;
  if (Array.isArray(v)) return v.some(hasValue);
  if (typeof v === "object") return Object.values(v).some(hasValue);
  return true;
};

const sourceById = new Map(REHLA_SOURCE_REGISTRY.map((s) => [s.id, s]));
const chapterFiles = fs.existsSync(chaptersDir)
  ? fs.readdirSync(chaptersDir).filter((f) => f.endsWith(".js")).sort()
  : [];

const statusCounts = {};
const gapTotals = Object.fromEntries(GAP_FIELDS.map((f) => [f, 0]));
let totalSources = 0;
let locatedSources = 0;
let unresolvedSources = 0;
let totalWords = 0;

const rows = REHLA_BIBLE_BOOKS.map((book) => {
  const study = REHLA_BOOK_STUDIES[book.bookCode];
  if (!study) {
    return {
      bookCode: book.bookCode,
      title: book.title,
      testament: book.testament,
      group: book.group,
      status: "MISSING",
      missingRequired: REQUIRED_FIELDS,
      missingGaps: GAP_FIELDS,
      sourceCount: 0,
      locatedSourceCount: 0,
      unresolvedSourceIds: [],
      structureUnits: 0,
      keyVerseCount: 0,
      themeCount: 0
    };
  }
  const status = study.status || "unknown";
  statusCounts[status] = (statusCounts[status] || 0) + 1;

  const missingRequired = REQUIRED_FIELDS.filter((f) => !hasValue(study[f]));
  const missingGaps = GAP_FIELDS.filter((f) => {
    const missing = !hasValue(study[f]);
    if (missing) gapTotals[f] += 1;
    return missing;
  });

  const sRecs = Array.isArray(study.sourceRecords) ? study.sourceRecords : [];
  let located = 0;
  const unresolved = [];
  for (const r of sRecs) {
    totalSources += 1;
    if (typeof r.locator === "string" && r.locator.trim()) {
      located += 1;
      locatedSources += 1;
    }
    if (!sourceById.has(r.sourceId)) {
      unresolved.push(r.sourceId);
      unresolvedSources += 1;
    }
  }

  const textSample = [study.summary, study.introduction, study.purpose, study.historicalContext, study.theology]
    .filter((x) => typeof x === "string")
    .join(" ");
  const wordCount = textSample.trim() ? textSample.trim().split(/\s+/).length : 0;
  totalWords += wordCount;

  return {
    bookCode: book.bookCode,
    title: book.title,
    testament: book.testament,
    group: book.group,
    status,
    wordCount,
    missingRequired,
    missingGaps,
    sourceCount: sRecs.length,
    locatedSourceCount: located,
    unresolvedSourceIds: unresolved,
    structureUnits: Array.isArray(study.structure) ? study.structure.length : 0,
    keyVerseCount: Array.isArray(study.keyVerses) ? study.keyVerses.length : 0,
    themeCount: Array.isArray(study.themes) ? study.themes.length : 0
  };
});

const verseChapterRows = [];
const verseChapterSummaryGaps = [];
const verseChapterFieldNames = [
  "summary", "meaning", "context", "keyWords", "theology",
  "crossReferences", "interpretiveNotes", "translationNotes",
  "topics", "sourceRecords", "review"
];
const requiredVerseFields = ["id", "bookCode", "chapter", "verse", "summary", "meaning", "context", "review"];
for (const [bookCode, chapterMap] of Object.entries(REHLA_VERSE_CHAPTER_STUDIES || {})) {
  const book = REHLA_BIBLE_BOOKS.find(item => item.bookCode === bookCode);
  const bookStudy = REHLA_BOOK_STUDIES[bookCode];
  const chapters = Object.entries(chapterMap || {}).sort((a, b) => Number(a[0]) - Number(b[0]));
  for (const [chapterKey, study] of chapters) {
    const chapter = Number(chapterKey);
    const verses = Array.isArray(study.verses) ? study.verses : [];
    const coverage = Object.fromEntries(verseChapterFieldNames.map(field => [
      field,
      verses.filter(verse => hasValue(verse[field])).length
    ]));
    const missingRequired = verses.flatMap(verse =>
      requiredVerseFields.filter(field => !hasValue(verse[field])).map(field => ({
        verse: verse.verse ?? verse.id ?? "unknown",
        field
      }))
    );
    const unresolvedVerseSources = [];
    let verseSourceRefs = 0;
    for (const verse of verses) {
      for (const source of Array.isArray(verse.sourceRecords) ? verse.sourceRecords : []) {
        verseSourceRefs += 1;
        if (!sourceById.has(source.sourceId)) unresolvedVerseSources.push(source.sourceId);
      }
    }
    const contexts = verses.map(verse => JSON.stringify(verse.context || {}));
    verseChapterRows.push({
      bookCode,
      bookTitle: book?.title || bookCode,
      chapter,
      title: study.title || "",
      status: study.review?.status || "unknown",
      verseCount: verses.length,
      fieldCoverage: coverage,
      requiredFieldGaps: missingRequired,
      distinctContextCount: new Set(contexts).size,
      verseSourceRefs,
      unresolvedVerseSources: [...new Set(unresolvedVerseSources)],
      wlcWordCoverage: getWlcChapterCoverage(bookCode, chapter)
    });
  }
  const summarizedChapters = Array.isArray(bookStudy?.chapterSummaries?.chapters)
    ? bookStudy.chapterSummaries.chapters.map(item => Number(item.chapter)).filter(Number.isFinite)
    : [];
  const presentChapters = new Set(chapters.map(([number]) => Number(number)));
  for (const chapter of summarizedChapters) {
    if (!presentChapters.has(chapter)) {
      verseChapterSummaryGaps.push({
        bookCode,
        bookTitle: book?.title || bookCode,
        chapter,
        title: bookStudy.chapterSummaries.chapters.find(item => Number(item.chapter) === chapter)?.title || ""
      });
    }
  }
}
const verseChapterTotals = {
  chapterCount: verseChapterRows.length,
  verseCount: verseChapterRows.reduce((sum, row) => sum + row.verseCount, 0),
  verseSourceRefs: verseChapterRows.reduce((sum, row) => sum + row.verseSourceRefs, 0),
  unresolvedVerseSources: verseChapterRows.reduce((sum, row) => sum + row.unresolvedVerseSources.length, 0),
  missingRequiredFields: verseChapterRows.reduce((sum, row) => sum + row.requiredFieldGaps.length, 0),
  fieldCoverage: Object.fromEntries(verseChapterFieldNames.map(field => [
    field,
    verseChapterRows.reduce((sum, row) => sum + row.fieldCoverage[field], 0)
  ])),
  missingSummarizedChapters: verseChapterSummaryGaps.length,
  wlcWordCoverage: {
    chapterCount: verseChapterRows.filter(row => row.wlcWordCoverage).length,
    verseCount: verseChapterRows.reduce((sum, row) => sum + (row.wlcWordCoverage?.verseCount || 0), 0),
    wordCount: verseChapterRows.reduce((sum, row) => sum + (row.wlcWordCoverage?.wordCount || 0), 0),
    wordsWithStrongCount: verseChapterRows.reduce((sum, row) => sum + (row.wlcWordCoverage?.wordsWithStrongCount || 0), 0)
  }
};
const psalm23Audit = {
  status: PSALM_23_RESEARCH_REPORT.status || "unknown",
  sections: Array.isArray(PSALM_23_RESEARCH_REPORT.sections) ? PSALM_23_RESEARCH_REPORT.sections.length : 0,
  sectionIds: (PSALM_23_RESEARCH_REPORT.sections || []).map(section => section.id),
  title: PSALM_23_RESEARCH_REPORT.title || ""
};

const summary = {
  generatedAt: new Date().toISOString().slice(0, 10),
  totalBooks: REHLA_BIBLE_BOOKS.length,
  studyRecordsPresent: rows.filter((r) => r.status !== "MISSING").length,
  chapterStudyFiles: chapterFiles,
  statusCounts,
  requiredFieldsCompleteAllBooks: rows.every((r) => r.missingRequired.length === 0),
  gapTotals,
  totalSourceRefs: totalSources,
  locatedSourceRefs: locatedSources,
  unresolvedSourceRefs: unresolvedSources,
  totalNarrativeWords: totalWords,
  avgNarrativeWordsPerBook: Math.round(totalWords / rows.length),
  sourceRegistryCount: REHLA_SOURCE_REGISTRY.length,
  verseChapterTotals,
  wlcWordCoverage: verseChapterTotals.wlcWordCoverage,
  missingSummarizedChapters: verseChapterSummaryGaps,
  psalm23Audit
};

fs.mkdirSync(path.dirname(outJson), { recursive: true });
fs.writeFileSync(outJson, JSON.stringify({ summary, books: rows, verseChapterStudies: verseChapterRows, missingSummarizedChapters: verseChapterSummaryGaps, psalm23: psalm23Audit }, null, 2) + "\n", "utf8");

const mdLines = [
  "# جرد آلي حي لملفات الأسفار الـ73 في «رِحلة»",
  "",
  `> آخر توليد آلي: \`${summary.generatedAt}\` عبر \`node bible/tools/audit-books.mjs\``,
  "> **تنبيه:** هذا جرد بنيوي للوجود واكتمال الحقول والمصادر، ولا يعني اعتماد المحتوى علميًا أو لاهوتيًا.",
  "",
  "## ملخص تنفيذي",
  "",
  "| المؤشر | القيمة |",
  "|---|---:|",
  `| إجمالي الأسفار في الكتالوج القانوني | ${summary.totalBooks} |`,
  `| سجلات مقدمة/دراسة موجودة | ${summary.studyRecordsPresent} |`,
  `| ملفات دراسة الإصحاحات المستقلة | ${summary.chapterStudyFiles.length} (${summary.chapterStudyFiles.join(", ")}) |`,
  `| إجمالي كلمات المتن التعريفي (متوسط/سفر) | ${summary.totalNarrativeWords.toLocaleString("en-US")} (~${summary.avgNarrativeWordsPerBook} كلمة/سفر) |`,
  `| إجمالي إحالات المصادر في الأسفار | ${summary.totalSourceRefs} |`,
  `| إحالات مصادر بموضع \`locator\` محدد | ${summary.locatedSourceRefs} |`,
  `| إحالات مصادر غير مسجلة في \`sources.js\` | ${summary.unresolvedSourceRefs} |`,
  `| عدد المراجع في \`sources.js\` | ${summary.sourceRegistryCount} |`,
  "",
  "### توزيع حالات المراجعة",
  "",
  "| الحالة | عدد الأسفار |",
  "|---|---:|",
  ...Object.entries(statusCounts).map(([k, v]) => `| \`${k}\` | ${v} |`),
  "",
  "### فجوات الحقول الإضافية عبر الأسفار الـ73",
  "",
  "| الحقل | عدد الأسفار الناقصة |",
  "|---|---:|",
  ...GAP_FIELDS.map((f) => `| \`${f}\` | ${gapTotals[f]} |`),
  "",
  "## تدقيق نماذج دراسة الإصحاحات والآيات",
  "",
  "| المؤشر | القيمة |",
  "|---|---:|",
  `| ملفات الإصحاحات المرتبطة ببيانات الدراسة | ${summary.chapterStudyFiles.length} |`,
  `| سجلات دراسة الإصحاحات الفعلية | ${verseChapterTotals.chapterCount} |`,
  `| مجموع سجلات الآيات | ${verseChapterTotals.verseCount} |`,
  `| إحالات المصادر داخل سجلات الآيات | ${verseChapterTotals.verseSourceRefs} |`,
  `| إحالات مصادر غير مسجلة داخل سجلات الآيات | ${verseChapterTotals.unresolvedVerseSources} |`,
  `| فجوات الحقول الأساسية في سجلات الآيات | ${verseChapterTotals.missingRequiredFields} |`,
  `| إصحاحات لها ملخص عام دون ملف دراسة آية بآية | ${verseChapterTotals.missingSummarizedChapters} |`,
  `| تقرير مزمور 23 | ${psalm23Audit.sections} قسمًا · ${psalm23Audit.status} |`,
  `| فصول الدراسة التي لها تغطية كلمات عبرية WLC | ${summary.wlcWordCoverage.chapterCount} |`,
  `| آيات WLC في فصول الدراسة | ${summary.wlcWordCoverage.verseCount} |`,
  `| كلمات WLC المصدرية في فصول الدراسة | ${summary.wlcWordCoverage.wordCount} |`,
  `| كلمات WLC ذات رقم Strong في فصول الدراسة | ${summary.wlcWordCoverage.wordsWithStrongCount} |`,
  "",
  "### تغطية حقول سجلات الآيات",
  "",
  "| الحقل | سجلات مكتملة |",
  "|---|---:|",
  ...verseChapterFieldNames.map(field => `| \`${field}\` | ${verseChapterTotals.fieldCoverage[field]} / ${verseChapterTotals.verseCount} |`),
  "",
  "### تفاصيل النماذج الحالية",
  "",
  "| السفر | الإصحاح | الآيات | السياقات المختلفة | ملاحظات كلمات منتقاة | كلمات WLC المصدرية | آيات WLC | لاهوت | إحالات مصادر | فجوات أساسية |",
  "|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|",
  ...verseChapterRows.map(row => `| ${row.bookTitle} | ${row.chapter} | ${row.verseCount} | ${row.distinctContextCount} | ${row.fieldCoverage.keyWords} | ${row.wlcWordCoverage?.wordCount ?? "—"} | ${row.wlcWordCoverage?.verseCount ?? "—"} | ${row.fieldCoverage.theology} | ${row.verseSourceRefs} | ${row.requiredFieldGaps.length} |`),
  "",
  "### إصحاحات لها ملخص عام وتحتاج دراسة آية بآية",
  "",
  ...(verseChapterSummaryGaps.length
    ? verseChapterSummaryGaps.map(row => `- ${row.bookTitle} ${row.chapter}: ${row.title}`)
    : ["- لا توجد فجوات في الإصحاحات التي لها ملخصات عامة."]),
  "",
  `تقرير مزمور 23: ${psalm23Audit.sections} قسمًا، والحالة «${psalm23Audit.status}». وجود الأقسام لا يعني اعتمادها علميًا.`,
  "",
  "## سجل تدقيق روابط Strong للكلمات الأصلية — 2026-12-29",
  "",
  "هذا سجل مراجعة مستقل عن الجرد البنيوي أعلاه، ولا يغيّر أرقام الجرد الآلي للأسفار أو سجلات الآيات.",
  "",
  "- في PR #1226، راجع الفاحص 32 مدخلًا من الكلمات الأصلية ضمن التكوين 1–8 ومتى 1–5: كان 17 مدخلًا مرتبطًا برقم Strong و15 بلا ربط. لم يظهر تكرار في زوج اللفظ/الرقم بعد إزالة تكرار H7225 وH1254.",
  "- في PR #1227، أضيفت أربعة روابط موثقة في بيانات التكوين 1: רוּחַ / H7307، תְּהוֹם / H8415، φῶς / G5457، εἰκών / G1504. كان إلهيم / H0430 مرتبطًا بالفعل في مدخل موازٍ، لذلك لم يتكرر.",
  "- في مراجعة 2026-12-29، أضيفت سجلات عربية للمداخل المفردة السبعة H0216 وH7549 وG4733 وH6754 وH1823 وH7287A وH3533 اعتمادًا على TBESH/TBESG من STEP Bible بترخيص CC BY 4.0.",
  "- دُمج H0430 في مدخل אֱלֹהִים الوصفي. التراكيب תֹהוּ וָבֹהוּ وἐν ἀρχῇ وπνεῦμα θεοῦ لها مكونات معجمية مستقلة، ولا يُسند رقم مفرد إلى العبارة كلها.",
  "- يتحقق الفاحص الآن من مكونات التراكيب ومن سجلاتها المعجمية، ويفصلها عن الكلمات المفردة غير المرتبطة.",
  "- نتائج التدقيق بنيوية ومصدرية للمعرّفات فقط. وجود رقم Strong لا يثبت وحده اختيار المعنى السياقي أو اعتماد الشرح التفسيري.",
  "- تغييرات PR #1227 تخص بيانات كلمات التكوين 1 والتوثيق، ولا تمثل إصدار واجهة جديدًا.",
  "",
  "المصدر المعجمي: [STEP Bible Data — TBESH/TBESG](https://github.com/STEPBible/STEPBible-Data/tree/master/Lexicons)، بترخيص CC BY 4.0.",
  "المراجع البرمجية: PR #1226 وPR #1227، والفاحص `bible/tools/audit_original_word_strongs.mjs`.",
  "",
  "## جدول تفصيلي لكل سفر",
  "",
  "| الرمز | السفر | الحالة | كلمات | وحدات تقسيم | آيات مفتاحية | مصادر (موضع محدد) | فجوات Schema |",
  "|---|---|---|---:|---:|---:|---:|---|",
  ...rows.map((r) => {
    const gaps = r.missingGaps.length === GAP_FIELDS.length
      ? "الكل (6)"
      : r.missingGaps.length === 0
        ? "لا توجد"
        : r.missingGaps.join("، ");
    const src = `${r.sourceCount} (${r.locatedSourceCount})`;
    return `| \`${r.bookCode}\` | ${r.title} | \`${r.status}\` | ${r.wordCount} | ${r.structureUnits} | ${r.keyVerseCount} | ${src} | ${gaps} |`;
  }),
  ""
];

fs.writeFileSync(outMd, mdLines.join("\n"), "utf8");
console.log("Generated:", path.relative(repoRoot, outMd), "and", path.relative(repoRoot, outJson));
console.log("Summary:", JSON.stringify(summary, null, 2));
