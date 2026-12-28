/* One canonical editorial method for book, literary-unit, verse and word studies.
 * Scripture text and numbering remain in the canonical Bible corpus.
 * Legacy records are adapted for display without rewriting or inventing content.
 */
export const REHLA_STUDY_STAGES = Object.freeze([
  { id: "text", order: 1, label: "النص الكتابي والترجمات", fields: [], always: true },
  { id: "comparison", order: 2, label: "المقارنة النصية والترجمات", fields: ["textualVariants", "textualComparison", "translationNotes"] },
  { id: "language", order: 3, label: "اللغة والتحليل الصرفي", fields: ["languageAnalysis", "keyWords", "keyTerms"] },
  { id: "lexicon", order: 4, label: "المعجم والمفردات", fields: ["lexiconEntries", "lexicalEntries", "wordStudies"] },
  { id: "context", order: 5, label: "السياق والبناء الأدبي", fields: ["information", "context", "literaryContext", "background", "structure"] },
  { id: "exegesis", order: 6, label: "المعنى والتفسير", fields: ["meaning", "summary", "rehlaSummary", "explanation", "interpretiveNotes"] },
  { id: "theology", order: 7, label: "الشواهد والربط اللاهوتي", fields: ["theology", "theologicalMeaning", "crossReferences"] },
  { id: "patristic", order: 8, label: "التفسير الآبائي والكنسي", fields: ["patristicInterpretation", "patristicSources", "patristic", "churchTradition"] },
  { id: "application", order: 9, label: "التأمل والتطبيق والصلاة", fields: ["reflection", "application", "prayer"] },
  { id: "sources", order: 10, label: "المراجع والمراجعة", fields: ["sourceRefs", "sourceRecords", "review"] }
]);

function hasValue(value) {
  if (value === null || value === undefined || value === "") return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (Array.isArray(value)) return value.some(hasValue);
  if (typeof value === "object") return Object.values(value).some(hasValue);
  return true;
}

const firstPresent = (...values) => values.find(hasValue);

function mergedSources(record = {}, chapter = {}) {
  const rows = [
    ...(Array.isArray(record.sourceRefs) ? record.sourceRefs : []),
    ...(Array.isArray(record.sourceRecords) ? record.sourceRecords : []),
    ...(Array.isArray(chapter.sourceRefs) ? chapter.sourceRefs : []),
    ...(Array.isArray(chapter.sourceRecords) ? chapter.sourceRecords : [])
  ];
  return [...new Map(rows.map((source, index) => {
    const key = [
      source?.sourceId || source?.id || source?.name || "source",
      source?.locator || source?.scope || index
    ].join("|");
    return [key, source];
  })).values()];
}

export function getAvailableVerseStudyStages(verse = {}, chapter = {}) {
  const records = [verse, chapter].filter(Boolean);
  return REHLA_STUDY_STAGES.filter(stage =>
    stage.always || stage.fields.some(field => records.some(record => hasValue(record?.[field])))
  );
}

export const getAvailableStudyStages = getAvailableVerseStudyStages;

/* Normalize both the older verse records and the literary-unit pilot records
 * into the same stage payloads consumed by the study UI.
 */
export function getStudyStageContent(record = {}, chapter = {}, stageId = "") {
  const sources = mergedSources(record, chapter);
  switch (stageId) {
    case "comparison":
      return {
        variants: firstPresent(record.textualVariants, record.textualComparison),
        translations: record.translationNotes
      };
    case "language":
      return {
        analysis: record.languageAnalysis,
        terms: firstPresent(record.keyWords, record.keyTerms)
      };
    case "lexicon":
      return { entries: firstPresent(record.lexiconEntries, record.lexicalEntries, record.wordStudies) };
    case "context":
      return {
        observation: record.information,
        literary: firstPresent(record.context, record.literaryContext),
        background: record.background,
        structure: record.structure
      };
    case "exegesis":
      return {
        summary: firstPresent(record.summary, record.rehlaSummary),
        meaning: firstPresent(record.meaning, record.explanation),
        interpretiveNotes: record.interpretiveNotes
      };
    case "theology":
      return {
        theology: firstPresent(record.theology, record.theologicalMeaning),
        crossReferences: record.crossReferences
      };
    case "patristic":
      return { interpretation: firstPresent(record.patristicInterpretation, record.patristicSources, record.patristic, record.churchTradition) };
    case "application": {
      const application = typeof record.application === "string"
        ? { action: record.application }
        : record.application || {};
      return {
        reflection: record.reflection,
        prompt: application.prompt,
        action: application.action,
        prayer: record.prayer
      };
    }
    case "sources":
      return { records: sources, review: record.review || chapter.review || null };
    default:
      return {};
  }
}
