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
import { REHLA_BIBLE_BOOKS } from "../study/books.js";
import { REHLA_BOOK_STUDIES } from "../study/content/index.js";
import { REHLA_SOURCE_REGISTRY } from "../study/sources.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..", "..");
const outMd = path.join(repoRoot, "bible", "docs", "REHLA_BOOK_AUDIT_LIVE.md");
const outJson = path.join(repoRoot, "bible", "data", "audits", "book-study-audit.json");
const chaptersDir = path.join(repoRoot, "bible", "study", "content", "chapters");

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
  sourceRegistryCount: REHLA_SOURCE_REGISTRY.length
};

fs.mkdirSync(path.dirname(outJson), { recursive: true });
fs.writeFileSync(outJson, JSON.stringify({ summary, books: rows }, null, 2) + "\n", "utf8");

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
