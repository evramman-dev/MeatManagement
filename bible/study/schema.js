/* Rehla Study Knowledge Model
 * This file defines the stable shape of the study layer.
 * Bible text remains outside this model.
 */

export const REHLA_STUDY_SCHEMA_VERSION = 2;

export const bookIntroductionShape = {
  id: "",
  bookCode: "",
  title: "",
  shortTitle: "",
  testament: "",
  canonicalOrder: 0,
  canonGroup: "",
  summary: "",
  introduction: "",
  purpose: "",
  historicalContext: "",
  authorship: {
    statement: "",
    confidence: "",
    notes: ""
  },
  date: {
    statement: "",
    confidence: "",
    notes: ""
  },
  audience: "",
  setting: "",
  themes: [],
  structure: [],
  keyPersons: [],
  keyPlaces: [],
  keyEvents: [],
  theology: [],
  relationToBible: "",
  keyVerses: [],
  chapterSummaries: [],
  sourceRecords: [],
  review: {
    status: "draft",
    reviewedAt: "",
    notes: ""
  }
};

export const verseStudyShape = {
  id: "",
  bookCode: "",
  chapter: 0,
  verse: 0,
  summary: "",
  information: "",
  explanation: "",
  theologicalMeaning: "",
  languageAnalysis: [],
  textualVariants: [],
  textualComparison: [],
  lexiconEntries: [],
  reflection: "",
  prayer: "",
  patristicInterpretation: [],
  context: {
    before: "",
    after: "",
    whyHere: ""
  },
  keyWords: [],
  meaning: "",
  theology: [],
  crossReferences: [],
  interpretiveNotes: [],
  background: {
    historical: "",
    cultural: "",
    geographical: "",
    social: "",
    religious: "",
    political: ""
  },
  translationNotes: [],
  sourceRefs: [],
  application: "",
  rehlaSummary: "",
  topics: [],
  journeyLinks: [],
  sourceRecords: [],
  review: {
    status: "draft",
    reviewedAt: "",
    notes: ""
  }
};

export const chapterStudyShape = {
  bookCode: "",
  chapter: 0,
  title: "",
  summary: "",
  structure: [],
  verses: [],
  sourceRecords: [],
  review: {
    status: "draft",
    reviewedAt: "",
    notes: ""
  }
};

export const wordStudyShape = {
  id: "",
  arabic: "",
  normalizedArabic: "",
  hebrew: {
    word: "",
    lemma: "",
    root: "",
    pronunciationArabic: "",
    meanings: [],
    occurrences: []
  },
  greek: {
    word: "",
    lemma: "",
    root: "",
    pronunciationArabic: "",
    meanings: [],
    occurrences: []
  },
  semanticNotes: [],
  translationNotes: [],
  culturalBackground: "",
  historicalBackground: "",
  geographicalBackground: "",
  biblicalUsage: [],
  dictionarySynthesis: "",
  rehlaSummary: "",
  sourceRecords: [],
  review: {
    status: "draft",
    reviewedAt: "",
    notes: ""
  }
};

export const sourceRecordShape = {
  id: "",
  name: "",
  author: "",
  type: "",
  language: "",
  url: "",
  scope: "",
  access: "",
  reuse: "",
  notes: ""
};

export const topicShape = {
  id: "",
  title: "",
  description: "",
  emotionalStates: [],
  verses: [],
  journeys: [],
  sourceRecords: []
};

export const studyBundleShape = {
  bookIntroduction: null,
  verses: {},
  words: {},
  topics: {},
  sourceRecords: [],
  generatedAt: "",
  schemaVersion: REHLA_STUDY_SCHEMA_VERSION
};
