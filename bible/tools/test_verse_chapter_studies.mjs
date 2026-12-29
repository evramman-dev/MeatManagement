import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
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

const wordStudyDirectory = new URL("../data/word-study/", import.meta.url);
const wordManifest = JSON.parse(readFileSync(new URL("manifest.json", wordStudyDirectory), "utf8"));
assert.equal(wordManifest.sources.wlc.commit, "db6c5c9b46b8f39346f10915ddb1a70dcd429901");
const genesisWlc = wordManifest.wlc.GEN;
assert.ok(genesisWlc, "WLC Genesis word corpus is registered");
const genesisWlcPath = new URL(genesisWlc.path.replace("./data/word-study/", ""), wordStudyDirectory);
const genesisWlcRows = gunzipSync(readFileSync(genesisWlcPath)).toString("utf8")
  .split(/\\r?\\n/).filter(Boolean).map(line => JSON.parse(line));
const genesisChapterOne = genesisWlcRows.filter(row => Number(row.chapter) === 1);
assert.equal(genesisChapterOne.length, 31, "WLC has all 31 Genesis 1 verse records");
assert.deepEqual(genesisChapterOne.map(row => Number(row.verse)), Array.from({ length: 31 }, (_, i) => i + 1));
const genesisWlcWords = genesisChapterOne.flatMap(row => row.words || []);
assert.ok(genesisWlcWords.length > 0, "Genesis 1 WLC source words exist");
assert.ok(genesisWlcWords.every(word => word.surface && word.lemma && word.parsing && word.source),
  "Genesis 1 WLC words retain surface, lemma, morphology and source");
assert.ok(genesisWlcWords.some(word => /^H\\d+/.test(String(word.strongs || ""))),
  "Genesis 1 WLC includes source Strong identifiers");
console.log(`Genesis 1 WLC source validation passed: ${genesisChapterOne.length} verses, ${genesisWlcWords.length} words, ${genesisWlcWords.filter(word => word.strongs).length} with Strong IDs; source commit pinned.`);

console.log("Matthew 4-5 and Genesis 1, 2, 6-7 validation passed: 175 verses checked, unique contexts and draft status preserved.");
