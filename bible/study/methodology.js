/* Canonical study-stage contract for Rehla.
 * Stages appear only when the verse/chapter record contains evidence for them.
 * Scripture text is rendered as a persistent layer above the study tabs.
 */
export const REHLA_STUDY_STAGES = Object.freeze([
  { id: "text", order: 1, label: "النص الكتابي والترجمات", fields: [], always: true },
  { id: "comparison", order: 2, label: "ملاحظات النص والترجمات", fields: ["textualVariants", "textualComparison", "translationNotes"] },
  { id: "language", order: 3, label: "اللغة والتحليل الصرفي", fields: ["languageAnalysis", "keyWords", "keyTerms"] },
  { id: "lexicon", order: 4, label: "المعجم والمفردات", fields: ["lexiconEntries", "lexicalEntries"] },
  { id: "background", order: 5, label: "السياق والبناء الأدبي", fields: ["context", "literaryContext", "background"] },
  { id: "meaning", order: 6, label: "المعنى والتفسير", fields: ["meaning", "summary", "rehlaSummary", "theology", "interpretiveNotes"] },
  { id: "cross", order: 7, label: "الشواهد والروابط الكتابية", fields: ["crossReferences"] },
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

export function getAvailableVerseStudyStages(verse = {}, chapter = {}) {
  const records = [verse, chapter].filter(Boolean);
  return REHLA_STUDY_STAGES.filter(stage =>
    stage.always || stage.fields.some(field => records.some(record => hasValue(record?.[field])))
  ).map(stage => {
    if (stage.id !== "comparison") return stage;
    const hasVariants = records.some(record => hasValue(record?.textualVariants) || hasValue(record?.textualComparison));
    return { ...stage, label: hasVariants ? "المقارنة النصية والترجمات" : "ملاحظات الترجمات" };
  });
}
