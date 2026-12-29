import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getVerseChapterStudy } from "../study/content/index.js";
import { getRehlaSource } from "../study/sources.js";

const dataDirectory = new URL("../data/", import.meta.url);
const dictionaryFiles = (await import("node:fs")).readdirSync(dataDirectory)
  .filter(name => /^greek-strongs-\d+\.json$/.test(name));
const knownStrongIds = new Set(dictionaryFiles.flatMap(file =>
  Object.keys(JSON.parse(readFileSync(new URL(file, dataDirectory), "utf8")))
));
const expectations = [{ chapter: 4, verses: 25 }, { chapter: 5, verses: 48 }];
const allIds = new Set();

for (const expected of expectations) {
  const study = getVerseChapterStudy("MAT", expected.chapter);
  assert.ok(study, `Matthew ${expected.chapter} study exists`);
  assert.equal(study.verses.length, expected.verses, `Matthew ${expected.chapter} has full verse coverage`);
  assert.equal(study.review.status, "draft");
  const contexts = new Set();

  study.verses.forEach((verse, index) => {
    assert.equal(verse.verse, index + 1);
    assert.equal(verse.id, `MAT-${expected.chapter}-${index + 1}`);
    for (const field of ["summary", "meaning", "context", "keyWords", "theology", "crossReferences", "interpretiveNotes", "sourceRecords", "review"]) {
      assert.ok(verse[field] && (Array.isArray(verse[field]) ? verse[field].length > 0 : true), `Matthew ${expected.chapter}:${verse.verse} has ${field}`);
    }
    contexts.add(JSON.stringify(verse.context));
    for (const word of verse.keyWords) {
      assert.ok(word.greek && word.meaning);
      if (word.strongId) assert.ok(knownStrongIds.has(word.strongId), `known Strong ID ${word.strongId}`);
    }
    for (const source of verse.sourceRecords) {
      assert.ok(getRehlaSource(source.sourceId), `registered source ${source.sourceId}`);
      assert.ok(source.locator);
    }
    assert.equal(verse.review.status, "draft");
    assert.ok(!allIds.has(verse.id));
    allIds.add(verse.id);
  });
  assert.equal(contexts.size, expected.verses, `Matthew ${expected.chapter} has verse-specific context`);
}
const genesisExpectations = [
  { chapter: 1, verses: 31 },
  { chapter: 2, verses: 25 },
  { chapter: 6, verses: 22 },
  { chapter: 7, verses: 24 }
];
for (const expected of genesisExpectations) {
  const study = getVerseChapterStudy("GEN", expected.chapter);
  assert.ok(study, `Genesis ${expected.chapter} study exists`);
  assert.equal(study.verses.length, expected.verses, `Genesis ${expected.chapter} has full verse coverage`);
  assert.equal(study.review.status, "draft");
  const contexts = new Set();
  study.verses.forEach((verse, index) => {
    assert.equal(verse.verse, index + 1);
    assert.equal(verse.id, `GEN-${expected.chapter}-${index + 1}`);
    assert.ok(verse.summary && verse.meaning && verse.context);
    assert.ok(verse.context.before && verse.context.after && verse.context.whyHere);
    contexts.add(JSON.stringify(verse.context));
    assert.equal(verse.review.status, "draft");
  });
  assert.equal(contexts.size, expected.verses, `Genesis ${expected.chapter} has verse-specific context`);
}
console.log("Matthew 4-5 and Genesis 1, 2, 6-7 validation passed: 175 verses checked, unique contexts and draft status preserved.");
