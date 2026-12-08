/* Rehla canonical study-record contract.
 * Legacy values are preserved; no textual, linguistic or interpretive data is invented.
 * Scripture text and verse numbering remain in the canonical Bible corpus.
 */
export const REHLA_STUDY_RECORD_SCHEMA_VERSION = "1.0.0";
export const REHLA_STUDY_RECORD_STAGES = Object.freeze([
  "comparison","language","lexicon","context","exegesis","crossReferences","patristic","application","sources","review"
]);
const present = value => {
  if (value === null || value === undefined || value === "") return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (Array.isArray(value)) return value.some(present);
  if (typeof value === "object") return Object.values(value).some(present);
  return true;
};
const firstPresent = (...values) => values.find(present);

export function normalizeLegacyVerseStudy(verse, chapter = {}) {
  if (!verse || typeof verse !== "object") throw new TypeError("A legacy verse-study object is required.");
  const bookCode = verse.bookCode || chapter.bookCode || "";
  const chapterNo = Number(verse.chapter ?? chapter.chapter);
  const verseNo = Number(verse.verse);
  const id = verse.id || (bookCode && Number.isInteger(chapterNo) && Number.isInteger(verseNo)
    ? bookCode + "-" + chapterNo + "-" + verseNo : "");
  const sourceRecords = [
    ...(Array.isArray(verse.sourceRefs) ? verse.sourceRefs : []),
    ...(Array.isArray(verse.sourceRecords) ? verse.sourceRecords : []),
    ...(Array.isArray(chapter.sourceRecords) ? chapter.sourceRecords : [])
  ];
  const sources = [...new Map(sourceRecords.map((source, index) => {
    const key = [source.sourceId || source.id || source.name || "source", source.locator || source.scope || index].join("|");
    return [key, source];
  })).values()];
  const stages = {};
  const comparison = { variants: firstPresent(verse.textualVariants, verse.textualComparison), translationNotes: verse.translationNotes };
  if (Object.values(comparison).some(present)) stages.comparison = comparison;
  const language = { analyses: firstPresent(verse.languageAnalysis, verse.keyWords, verse.keyTerms) };
  if (present(language.analyses)) stages.language = language;
  const lexicon = { entries: firstPresent(verse.lexiconEntries, verse.lexicalEntries) };
  if (present(lexicon.entries)) stages.lexicon = lexicon;
  const context = { literary: firstPresent(verse.context, verse.literaryContext), background: verse.background };
  if (Object.values(context).some(present)) stages.context = context;
  const exegesis = {
    summary: firstPresent(verse.summary, verse.rehlaSummary),
    meaning: verse.meaning, theology: verse.theology, interpretiveNotes: verse.interpretiveNotes
  };
  if (Object.values(exegesis).some(present)) stages.exegesis = exegesis;
  if (present(verse.crossReferences)) stages.crossReferences = verse.crossReferences;
  const patristic = firstPresent(verse.patristicInterpretation, verse.patristicSources, verse.patristic, verse.churchTradition);
  if (present(patristic)) stages.patristic = patristic;
  const application = { reflection: verse.reflection, action: verse.application, prayer: verse.prayer };
  if (Object.values(application).some(present)) stages.application = application;
  if (sources.length) stages.sources = sources;
  const review = verse.review || chapter.review || null;
  if (present(review)) stages.review = review;
  return {
    schemaVersion: REHLA_STUDY_RECORD_SCHEMA_VERSION,
    id,
    reference: {
      bookCode, chapter: Number.isInteger(chapterNo) ? chapterNo : null,
      verse: Number.isInteger(verseNo) ? verseNo : null
    },
    stages,
    provenance: { adapter: "legacy-verse-study-v1", originalFields: Object.keys(verse) },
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
    for (const stage of Object.keys(record.stages)) if (!REHLA_STUDY_RECORD_STAGES.includes(stage)) errors.push("unknown study stage: " + stage);
    if (record.stages.sources && !Array.isArray(record.stages.sources)) errors.push("stages.sources must be an array");
  }
  for (const [index, source] of (record.stages?.sources || []).entries()) {
    if (!source || typeof source !== "object" || !(source.sourceId || source.id || source.name)) errors.push("source " + index + " requires a stable source identifier or name");
    if (source && !source.locator && !source.scope) warnings.push("source " + index + " has no precise locator");
  }
  if (!record.provenance?.adapter) warnings.push("record provenance is not recorded");
  return { valid: errors.length === 0, errors, warnings };
}
