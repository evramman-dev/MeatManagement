/* Canonical Rehla study-record contract.
 * Legacy content is retained verbatim in provenance. Scripture text stays in the Bible corpus.
 */
export const REHLA_STUDY_RECORD_SCHEMA_VERSION = "2.0.0";
export const REHLA_STUDY_RECORD_STAGES = Object.freeze([
  "comparison", "language", "lexicon", "context", "exegesis",
  "theology", "patristic", "application", "sources"
]);

const present = value => {
  if (value === null || value === undefined || value === "") return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (Array.isArray(value)) return value.some(present);
  if (typeof value === "object") return Object.values(value).some(present);
  return true;
};
const firstPresent = (...values) => values.find(present);

function collectSources(verse, chapter) {
  const rows = [
    ...(Array.isArray(verse.sourceRefs) ? verse.sourceRefs : []),
    ...(Array.isArray(verse.sourceRecords) ? verse.sourceRecords : []),
    ...(Array.isArray(chapter.sourceRefs) ? chapter.sourceRefs : []),
    ...(Array.isArray(chapter.sourceRecords) ? chapter.sourceRecords : [])
  ];
  return [...new Map(rows.map((source, index) => {
    const key = [source.sourceId || source.id || source.name || "source", source.locator || source.scope || index].join("|");
    return [key, source];
  })).values()];
}

export function normalizeLegacyVerseStudy(verse, chapter = {}) {
  if (!verse || typeof verse !== "object") throw new TypeError("A legacy verse-study object is required.");
  const bookCode = verse.bookCode || chapter.bookCode || "";
  const chapterNo = Number(verse.chapter ?? chapter.chapter);
  const verseNo = Number(verse.verse);
  const id = verse.id || (bookCode && Number.isInteger(chapterNo) && Number.isInteger(verseNo)
    ? bookCode + "-" + chapterNo + "-" + verseNo : "");
  const sources = collectSources(verse, chapter);
  const stages = {};

  const comparison = {
    variants: firstPresent(verse.textualVariants, verse.textualComparison),
    translations: verse.translationNotes
  };
  if (Object.values(comparison).some(present)) stages.comparison = comparison;

  const language = {
    analysis: verse.languageAnalysis,
    terms: firstPresent(verse.keyWords, verse.keyTerms)
  };
  if (Object.values(language).some(present)) stages.language = language;

  const lexicon = { entries: firstPresent(verse.lexiconEntries, verse.lexicalEntries, verse.wordStudies) };
  if (present(lexicon.entries)) stages.lexicon = lexicon;

  const context = {
    observation: verse.information,
    literary: firstPresent(verse.context, verse.literaryContext),
    background: verse.background,
    structure: verse.structure
  };
  if (Object.values(context).some(present)) stages.context = context;

  const exegesis = {
    summary: firstPresent(verse.summary, verse.rehlaSummary),
    meaning: firstPresent(verse.meaning, verse.explanation),
    interpretiveNotes: verse.interpretiveNotes
  };
  if (Object.values(exegesis).some(present)) stages.exegesis = exegesis;

  const theology = {
    theology: firstPresent(verse.theology, verse.theologicalMeaning),
    crossReferences: verse.crossReferences
  };
  if (Object.values(theology).some(present)) stages.theology = theology;

  const patristic = firstPresent(
    verse.patristicInterpretation, verse.patristicSources, verse.patristic, verse.churchTradition
  );
  if (present(patristic)) stages.patristic = { interpretation: patristic };

  const applicationValue = typeof verse.application === "string"
    ? { action: verse.application }
    : verse.application || {};
  const application = {
    reflection: verse.reflection,
    prompt: applicationValue.prompt,
    action: applicationValue.action,
    prayer: verse.prayer
  };
  if (Object.values(application).some(present)) stages.application = application;

  const review = verse.review || chapter.review || null;
  if (sources.length || present(review)) stages.sources = { records: sources, review };

  return {
    schemaVersion: REHLA_STUDY_RECORD_SCHEMA_VERSION,
    id,
    reference: {
      bookCode,
      chapter: Number.isInteger(chapterNo) ? chapterNo : null,
      verse: Number.isInteger(verseNo) ? verseNo : null
    },
    stages,
    provenance: {
      adapter: "legacy-verse-study-v2",
      originalFields: Object.keys(verse),
      sourceCount: sources.length
    },
    legacy: { ...verse }
  };
}

export function validateStudyRecord(record) {
  const errors = [], warnings = [];
  if (!record || typeof record !== "object") return { valid: false, errors: ["record must be an object"], warnings };
  if (record.schemaVersion !== REHLA_STUDY_RECORD_SCHEMA_VERSION) errors.push("unsupported schemaVersion");
  if (!record.id) errors.push("record id is required");
  if (!record.reference?.bookCode) errors.push("reference.bookCode is required");
  if (!Number.isInteger(record.reference?.chapter) || record.reference.chapter < 1) errors.push("reference.chapter must be a positive integer");
  if (!Number.isInteger(record.reference?.verse) || record.reference.verse < 1) errors.push("reference.verse must be a positive integer");
  if (!record.stages || typeof record.stages !== "object" || Array.isArray(record.stages)) errors.push("stages must be an object");
  else {
    for (const stage of Object.keys(record.stages)) {
      if (!REHLA_STUDY_RECORD_STAGES.includes(stage)) errors.push("unknown study stage: " + stage);
    }
    if (record.stages.sources) {
      if (!Array.isArray(record.stages.sources.records)) errors.push("stages.sources.records must be an array");
      if (record.stages.sources.review !== null && record.stages.sources.review !== undefined &&
          typeof record.stages.sources.review !== "object") errors.push("stages.sources.review must be an object or null");
    }
  }
  for (const [index, source] of (record.stages?.sources?.records || []).entries()) {
    if (!source || typeof source !== "object" || !(source.sourceId || source.id || source.name)) {
      errors.push("source " + index + " requires a stable source identifier or name");
    }
    if (source && !source.locator && !source.scope) warnings.push("source " + index + " has no precise locator");
  }
  if (!record.provenance?.adapter) warnings.push("record provenance is not recorded");
  return { valid: errors.length === 0, errors, warnings };
}
