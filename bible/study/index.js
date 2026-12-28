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
import {
  REHLA_STUDY_STAGES,
  getAvailableStudyStages,
  getStudyStageContent
} from "./methodology.js";
import {
  REHLA_STUDY_RECORD_SCHEMA_VERSION,
  REHLA_STUDY_RECORD_STAGES,
  normalizeLegacyVerseStudy,
  validateStudyRecord
} from "./record-schema.js";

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
  getSource: getRehlaSource,
  stages: REHLA_STUDY_STAGES,
  recordSchemaVersion: REHLA_STUDY_RECORD_SCHEMA_VERSION,
  recordStages: REHLA_STUDY_RECORD_STAGES,
  getAvailableStages: getAvailableStudyStages,
  getStageContent: getStudyStageContent,
  normalizeLegacyVerseStudy,
  validateStudyRecord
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
