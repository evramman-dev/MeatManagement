import assert from "node:assert/strict";
import { REHLA_PILOT_METHOD, REHLA_STUDY_PILOTS, validateRehlaPilot } from "./index.js";
import { REHLA_BIBLE_BOOKS } from "../books.js";
import { REHLA_BOOK_STUDIES } from "../content/index.js";
import { REHLA_SOURCE_REGISTRY } from "../sources.js";
import { REHLA_VERSE_CHAPTER_STUDIES } from "../content/index.js";
import { REHLA_STUDY_STAGES, getAvailableVerseStudyStages } from "../methodology.js";
import { REHLA_STUDY_RECORD_STAGES, normalizeLegacyVerseStudy, validateStudyRecord } from "../record-schema.js";
import { PSALM_23_RESEARCH_REPORT } from "./psalm23-research.js";

const expectedPilots = ["matthew", "psalm23"];
assert.deepEqual(Object.keys(REHLA_STUDY_PILOTS).sort(), expectedPilots);

// Every canonical catalog code must resolve to exactly its matching study record.
for (const book of REHLA_BIBLE_BOOKS) {
  const study = REHLA_BOOK_STUDIES[book.bookCode];
  assert.ok(study, `missing study mapping for canonical book code ${book.bookCode} (${book.title})`);
  assert.equal(study.bookCode, book.bookCode, `study code mismatch for ${book.bookCode} (${book.title})`);
}
assert.equal(Object.keys(REHLA_BOOK_STUDIES).length, REHLA_BIBLE_BOOKS.length,
  "study registry must contain exactly one entry for every canonical book");

// Structural inventory of all 73 book-introduction records.
// Fields absent from the current corpus are reported, not fabricated.
const requiredIntroductionFields = [
  "bookCode", "title", "summary", "introduction", "purpose",
  "historicalContext", "authorship", "audience", "themes", "structure",
  "keyPersons", "keyPlaces", "theology", "keyVerses", "sourceRecords", "status"
];
const schemaGapFields = [
  "date", "setting", "keyEvents", "relationToBible", "chapterSummaries", "review"
];
const hasAuditValue = value => {
  if (value === null || value === undefined || value === "") return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (Array.isArray(value)) return value.some(hasAuditValue);
  if (typeof value === "object") return Object.values(value).some(hasAuditValue);
  return true;
};
const missingRequired = [];
const schemaGapCounts = Object.fromEntries(schemaGapFields.map(field => [field, 0]));
let totalSourceRefs = 0;
let sourceRefsWithLocator = 0;
for (const book of REHLA_BIBLE_BOOKS) {
  const study = REHLA_BOOK_STUDIES[book.bookCode];
  for (const field of requiredIntroductionFields) {
    if (study[field] === undefined || study[field] === null) missingRequired.push(`${book.bookCode}.${field}`);
  }
  for (const field of schemaGapFields) {
    if (!hasAuditValue(study[field])) schemaGapCounts[field] += 1;
  }
  assert.ok(Array.isArray(study.sourceRecords), `${book.bookCode}: sourceRecords must be an array`);
  assert.ok(typeof study.status === "string" && study.status.length > 0, `${book.bookCode}: status is required`);
  for (const source of study.sourceRecords) {
    totalSourceRefs += 1;
    if (typeof source.locator === "string" && source.locator.trim()) sourceRefsWithLocator += 1;
  }
}
assert.deepEqual(missingRequired, [], `book introduction required fields missing: ${missingRequired.join(", ")}`);
console.log("Rehla book inventory:", JSON.stringify({
  books: REHLA_BIBLE_BOOKS.length,
  requiredFieldCoverage: "all books",
  schemaGapCounts,
  sourceReferenceCount: totalSourceRefs,
  sourceReferencesWithExactLocator: sourceRefsWithLocator
}));

// Audit every book-introduction sourceId against the central source registry.
// Known gaps are reported explicitly and pinned so new unresolved IDs cannot slip in.
const sourceRegistryById = new Map(REHLA_SOURCE_REGISTRY.map(source => [source.id, source]));
const referencedSourceIds = new Set();
const unresolvedSourceIds = new Set();
const matthewScopedReferences = [];
const matthewScopedReferencesOutsideMatthew = [];
for (const book of REHLA_BIBLE_BOOKS) {
  const study = REHLA_BOOK_STUDIES[book.bookCode];
  for (const ref of study.sourceRecords) {
    referencedSourceIds.add(ref.sourceId);
    const registered = sourceRegistryById.get(ref.sourceId);
    if (!registered) unresolvedSourceIds.add(ref.sourceId);
    else if (/Matthew 1|chapter-01\.html/i.test(`${registered.scope || ""} ${registered.url || ""}`)) {
      matthewScopedReferences.push({ bookCode: book.bookCode, sourceId: ref.sourceId });
      if (book.bookCode !== "MAT") matthewScopedReferencesOutsideMatthew.push({ bookCode: book.bookCode, sourceId: ref.sourceId });
    }
  }
}
const unusedSourceRegistryIds = REHLA_SOURCE_REGISTRY
  .map(source => source.id)
  .filter(id => !referencedSourceIds.has(id));
const sourceRegistryEntriesWithoutUrl = REHLA_SOURCE_REGISTRY
  .filter(source => !source.url)
  .map(source => source.id);
assert.equal(matthewScopedReferencesOutsideMatthew.length, 0,
  "Matthew 1-only sources must not be cited by other book introductions");
assert.deepEqual([...unresolvedSourceIds].sort(), [],
  "all book-introduction source IDs must resolve in the central registry");
console.log("Rehla source registry audit:", JSON.stringify({
  registryEntries: REHLA_SOURCE_REGISTRY.length,
  referencedSourceIds: [...referencedSourceIds].sort(),
  unresolvedSourceIds: [...unresolvedSourceIds].sort(),
  unusedSourceRegistryEntryCount: unusedSourceRegistryIds.length,
  sourceRegistryEntriesWithoutUrl: sourceRegistryEntriesWithoutUrl.length,
  matthewScopedReferenceCount: matthewScopedReferences.length,
  matthewScopedReferenceBookCodes: [...new Set(matthewScopedReferences.map(ref => ref.bookCode))].sort(),
  matthewScopedReferencesOutsideMatthew: matthewScopedReferencesOutsideMatthew.length
}));
const introductionAuditFields = [
  "summary", "introduction", "purpose", "historicalContext", "authorship",
  "date", "audience", "setting", "themes", "structure", "keyPersons",
  "keyPlaces", "keyEvents", "theology", "relationToBible", "keyVerses",
  "chapterSummaries", "sourceRecords", "review"
];
const bookStatusCounts = {};
const fieldCoverage = Object.fromEntries(introductionAuditFields.map(field => [field, 0]));
const perBookInventory = REHLA_BIBLE_BOOKS.map(book => {
  const study = REHLA_BOOK_STUDIES[book.bookCode];
  bookStatusCounts[study.status] = (bookStatusCounts[study.status] || 0) + 1;
  for (const field of introductionAuditFields) {
    if (hasAuditValue(study[field])) fieldCoverage[field] += 1;
  }
  return {
    bookCode: book.bookCode,
    title: book.title,
    status: study.status,
    populatedFields: introductionAuditFields.filter(field => hasAuditValue(study[field])),
    missingOrEmptyFields: introductionAuditFields.filter(field => !hasAuditValue(study[field])),
    sourceReferences: study.sourceRecords.length,
    sourceReferencesWithLocator: study.sourceRecords.filter(ref =>
      typeof ref.locator === "string" && ref.locator.trim()
    ).length
  };
});
const sourceRegistryAudit = {
  duplicateIds: REHLA_SOURCE_REGISTRY
    .map(source => source.id)
    .filter((id, index, ids) => ids.indexOf(id) !== index),
  entriesMissingName: REHLA_SOURCE_REGISTRY.filter(source => !hasAuditValue(source.name)).map(source => source.id),
  entriesMissingScope: REHLA_SOURCE_REGISTRY.filter(source => !hasAuditValue(source.scope)).map(source => source.id),
  entriesMissingAccessPolicy: REHLA_SOURCE_REGISTRY.filter(source => !hasAuditValue(source.access)).map(source => source.id),
  entriesMissingReusePolicy: REHLA_SOURCE_REGISTRY.filter(source => !hasAuditValue(source.reuse)).map(source => source.id)
};
console.log("Rehla per-book introduction inventory:", JSON.stringify({
  bookCount: perBookInventory.length,
  statusCounts: bookStatusCounts,
  populatedFieldCounts: fieldCoverage,
  books: perBookInventory
}));
console.log("Rehla source metadata completeness:", JSON.stringify(sourceRegistryAudit));


function hasLocator(ref) {
  return typeof ref?.locator === "string" && ref.locator.trim().length > 0;
}

function sourceUrlBase(value) {
  try {
    const parsed = new URL(value);
    const path = parsed.pathname.endsWith("/") ? parsed.pathname.slice(0, -1) : parsed.pathname;
    return `${parsed.origin}${path}`;
  } catch {
    return value;
  }
}

for (const [key, pilot] of Object.entries(REHLA_STUDY_PILOTS)) {
  const structural = validateRehlaPilot(pilot);
  assert.equal(structural.valid, true, `${key}: ${structural.errors.join("; ")}`);
  assert.ok(pilot.status && pilot.status.startsWith("draft"), `${key}: pilot must remain draft until editorial review`);

  const checkSources = (owner, refs, reviewStatus) => {
    assert.ok(Array.isArray(refs) && refs.length > 0, `${owner}: sourceRefs are required`);
    for (const ref of refs) {
      assert.ok(typeof ref.sourceId === "string" && ref.sourceId.trim(), `${owner}: sourceId is required`);
      assert.ok(ref.url || ref.path, `${owner}: source must have a URL or local path`);
      const registeredSource = sourceRegistryById.get(ref.sourceId);
      assert.ok(registeredSource, `${owner}: sourceId ${ref.sourceId} must resolve in the central source registry`);
      assert.ok(registeredSource.url || registeredSource.path, `${owner}: registered source ${ref.sourceId} must declare a URL or project-local path`);
      if (ref.url) {
        assert.ok(registeredSource.url, `${owner}: source ${ref.sourceId} has a URL but the central registry does not`);
        assert.equal(sourceUrlBase(ref.url), sourceUrlBase(registeredSource.url), `${owner}: source URL host/path must match the central registry for ${ref.sourceId}`);
      }
      if (ref.path) assert.equal(registeredSource.path, ref.path, `${owner}: local source path must match the central registry for ${ref.sourceId}`);
      if (!hasLocator(ref)) {
        assert.equal(ref.status, "locator-required", `${owner}: unresolved locator must be explicitly marked locator-required`);
        assert.ok(["editorial-draft", "preliminary", "draft"].includes(reviewStatus), `${owner}: unresolved source cannot be marked reviewed`);
      }
    }
    if (["reviewed", "verified", "approved", "published"].includes(reviewStatus)) {
      assert.ok(refs.every(hasLocator), `${owner}: reviewed content must have exact source locators`);
    }
  };

  if (pilot.introduction) {
    for (const field of ["information", "explanation", "reflection", "application", "sourceRefs", "review"]) {
      assert.ok(pilot.introduction[field] !== undefined && pilot.introduction[field] !== null, `${key}: introduction missing ${field}`);
    }
    checkSources(`${key} introduction`, pilot.introduction.sourceRefs, pilot.introduction.review?.status);
  }

  for (const unit of pilot.units) {
    checkSources(unit.id, unit.sourceRefs, unit.review?.status);
  }
}

const psalm = REHLA_STUDY_PILOTS.psalm23;
assert.equal(psalm.parallelNumbering.masoretic, "مزمور 23");
assert.equal(psalm.parallelNumbering.septuagint, "مزمور 22");
assert.equal(psalm.parallelNumbering.bohairicSource, "مزمور 22");
assert.equal(psalm.units.length, 3);
assert.ok(psalm.units.every(unit => unit.reference?.bohairic), "Bohairic source paragraph boundaries must stay explicit");

const matthew = REHLA_STUDY_PILOTS.matthew;
assert.ok(matthew.units.some(unit =>
  unit.reference?.chapterStart === 1 &&
  unit.reference?.verseStart === 1 &&
  unit.reference?.chapterEnd === 1 &&
  unit.reference?.verseEnd === 17
), "Matthew pilot must retain the genealogy unit Matthew 1:1-17");


/* Shared-method audit across all existing verse chapters, pilot units and Psalm research. */
const canonicalStages = REHLA_STUDY_STAGES.map(stage => stage.id);
assert.deepEqual(canonicalStages, ["text", ...REHLA_STUDY_RECORD_STAGES],
  "all study layers must follow the same canonical sequence");
assert.deepEqual(REHLA_PILOT_METHOD.sequence, REHLA_STUDY_RECORD_STAGES,
  "pilot literary units must use the same stage sequence as verse records");

const expectedChapterVerseCounts = {
  GEN: { 1: 31, 2: 25, 3: 24, 4: 26, 5: 32, 6: 22, 7: 24, 8: 22 },
  MAT: { 1: 25, 2: 23, 3: 17, 4: 25, 5: 48 }
};
const chapterInventory = [];
const unresolvedChapterSources = new Set();
let normalizedVerseCount = 0;
for (const [bookCode, chapters] of Object.entries(REHLA_VERSE_CHAPTER_STUDIES)) {
  for (const [chapterKey, study] of Object.entries(chapters)) {
    const chapterNo = Number(chapterKey);
    assert.equal(study.bookCode, bookCode, `${bookCode} ${chapterNo}: bookCode mismatch`);
    assert.equal(Number(study.chapter), chapterNo, `${bookCode} ${chapterNo}: chapter number mismatch`);
    assert.ok(Array.isArray(study.verses) && study.verses.length > 0, `${bookCode} ${chapterNo}: verse records required`);
    const expectedCount = expectedChapterVerseCounts[bookCode]?.[chapterNo];
    assert.ok(Number.isInteger(expectedCount), `${bookCode} ${chapterNo}: expected verse count must be declared`);
    assert.equal(study.verses.length, expectedCount,
      `${bookCode} ${chapterNo}: every canonical verse must have exactly one study record`);
    const orderedVerseNumbers = study.verses.map(verse => Number(verse.verse)).sort((a,b)=>a-b);
    assert.deepEqual(orderedVerseNumbers, Array.from({length:expectedCount},(_,index)=>index+1),
      `${bookCode} ${chapterNo}: study records must cover every verse exactly once`);
    const verseIds = study.verses.map(verse => verse.id);
    assert.equal(new Set(verseIds).size, verseIds.length, `${bookCode} ${chapterNo}: duplicate verse record IDs`);
    for (const verse of study.verses) {
      const normalized = normalizeLegacyVerseStudy(verse, study);
      const validation = validateStudyRecord(normalized);
      assert.equal(validation.valid, true,
        `${bookCode} ${chapterNo}:${verse.verse}: ${validation.errors.join("; ")}`);
      const stages = getAvailableVerseStudyStages(verse, study).map(stage => stage.id);
      assert.ok(stages.includes("text"), `${verse.id}: text stage must remain available`);
      assert.ok(stages.every(stage => canonicalStages.includes(stage)), `${verse.id}: non-canonical stage found`);
      normalizedVerseCount += 1;
      for (const source of normalized.stages.sources?.records || []) {
        const sourceId = source.sourceId || source.id;
        if (sourceId && !sourceRegistryById.has(sourceId)) unresolvedChapterSources.add(sourceId);
      }
    }
    chapterInventory.push({ bookCode, chapter: chapterNo, verses: study.verses.length });
  }
}
assert.deepEqual([...unresolvedChapterSources].sort(), [],
  "every source cited by a verse chapter must resolve in the central source registry");

let pilotUnitCount = 0;
for (const pilot of Object.values(REHLA_STUDY_PILOTS)) {
  for (const unit of pilot.units || []) {
    pilotUnitCount += 1;
    const stages = getAvailableVerseStudyStages(unit).map(stage => stage.id).filter(id => id !== "text");
    assert.ok(stages.every(stage => REHLA_PILOT_METHOD.sequence.includes(stage)),
      `${unit.id}: pilot unit uses a stage outside the canonical method`);
  }
}
const psalmStageMap = {
  scope: "comparison", numbering: "comparison", comparison: "comparison",
  language: "language", lexicon: "lexicon", structure: "context", context: "context",
  exegesis: "exegesis", theology: "theology", patristic: "patristic",
  reflection: "application", conclusion: "application", sources: "sources", review: "sources"
};
const unresolvedPsalmSections = PSALM_23_RESEARCH_REPORT.sections
  .filter(section => !REHLA_STUDY_STAGES.some(stage => stage.id === psalmStageMap[section.id]))
  .map(section => section.id);
assert.deepEqual(unresolvedPsalmSections, [],
  "every Psalm 23 research section must map into the canonical stage sequence");
assert.ok(PSALM_23_RESEARCH_REPORT.sections.some(section => section.id === "numbering"),
  "Psalm 23 must retain its separate Masoretic/LXX/Bohairic numbering analysis");

console.log("Rehla unified study audit:", JSON.stringify({
  canonicalStages,
  verseChapterCount: chapterInventory.length,
  verseRecordCount: normalizedVerseCount,
  pilotUnitCount,
  psalm23ResearchSections: PSALM_23_RESEARCH_REPORT.sections.length,
  registeredStudySources: REHLA_SOURCE_REGISTRY.length,
  unregisteredChapterSources: [...unresolvedChapterSources],
  chapterInventory
}));

console.log("Rehla pilots: structure, source gating, review state, and parallel numbering passed.");
