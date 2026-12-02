import {
  REHLA_STUDY_SCHEMA_VERSION,
  bookIntroductionShape,
  verseStudyShape,
  wordStudyShape,
  sourceRecordShape,
  topicShape,
  studyBundleShape
} from "./schema.js";

import {
  REHLA_SOURCE_REGISTRY,
  getRehlaSource
} from "./sources.js";

export const REHLA_STUDY = {
  schemaVersion: REHLA_STUDY_SCHEMA_VERSION,
  shapes: {
    bookIntroductionShape,
    verseStudyShape,
    wordStudyShape,
    sourceRecordShape,
    topicShape,
    studyBundleShape
  },
  sources: REHLA_SOURCE_REGISTRY,
  getSource: getRehlaSource
};

export function createStudyBundle(overrides = {}) {
  return {
    bookIntroduction: null,
    verses: {},
    words: {},
    topics: {},
    sourceRecords: [...REHLA_SOURCE_REGISTRY],
    generatedAt: new Date().toISOString(),
    schemaVersion: REHLA_STUDY_SCHEMA_VERSION,
    ...overrides
  };
}
