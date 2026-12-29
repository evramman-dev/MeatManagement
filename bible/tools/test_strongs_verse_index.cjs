#!/usr/bin/env node
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const read = (name) => JSON.parse(fs.readFileSync(path.join(root, "data", name), "utf8"));
const manifest = read("strongs-verse-index-manifest.json");
const dictionary = read("strongs-ar.json");
assert.equal(manifest.source.commit, "27a45ff1b7be6c17ccbfeac414f3f55732ae8e28");
assert.equal(manifest.scope.books, 27);
assert.equal(manifest.scope.verses, 7957);
assert.equal(manifest.scope.tokens, 140149);
assert.equal(manifest.scope.strong_ids, 1085);
assert.equal(manifest.indexed_files.length, 3);
const index = Object.create(null);
let verses = 0, tokens = 0;
const books = new Set();
for (const file of manifest.indexed_files) {
  const chunk = read(path.basename(file.path));
  assert.equal(chunk._meta.verseCount, file.verses);
  assert.equal(chunk._meta.tokenCount, file.tokens);
  assert.equal(chunk._meta.entryCount, file.entries);
  verses += chunk._meta.verseCount;
  tokens += chunk._meta.tokenCount;
  for (const code of chunk._meta.books) books.add(code);
  for (const [strong, byBook] of Object.entries(chunk)) {
    if (strong === "_meta") continue;
    index[strong] ||= {};
    for (const [book, refs] of Object.entries(byBook)) {
      assert.ok(chunk._meta.books.includes(book), `${strong}: unexpected book ${book}`);
      assert.ok(Array.isArray(refs) && refs.length, `${strong}: empty reference list`);
      assert.equal(new Set(refs).size, refs.length, `${strong}: duplicate references in ${book}`);
      for (const ref of refs) assert.match(ref, /^\d+:\d+$/);
      index[strong][book] = [...new Set([...(index[strong][book] || []), ...refs])];
    }
  }
}
assert.equal(verses, manifest.scope.verses);
assert.equal(tokens, manifest.scope.tokens);
assert.equal(books.size, 27);
assert.equal(Object.keys(index).length, manifest.scope.strong_ids);
for (const [strong, expected] of Object.entries({
  G5037: { MAT: ["22:10"], ACT: ["1:1"] },
  G3551: { MAT: ["5:17"], GAL: ["3:10"] },
  G1125: { MAT: ["2:5"], JOH: ["1:45"] }
})) {
  assert.ok(dictionary[strong], `${strong}: dictionary entry missing`);
  for (const [book, refs] of Object.entries(expected)) {
    for (const ref of refs) assert.ok(index[strong]?.[book]?.includes(ref), `${strong}: missing ${book} ${ref}`);
  }
}
const studyJs = fs.readFileSync(path.join(root, "rehla-study.js"), "utf8");
assert.match(studyJs, /strongs-verse-index-manifest\.json/);
assert.match(studyJs, /data-dict-witness/);
assert.match(studyJs, /loadWlcStrongVerseIndex/);
assert.match(studyJs, /DecompressionStream/);
assert.match(studyJs, /source-native WLC reference/);
assert.match(studyJs, /openDictionaryWitness\(button\.dataset\.dictWitnessBook/);
assert.match(studyJs, /rehlaGetStudyVerseTexts/);
assert.match(studyJs, /dictWitnessDialog/);
assert.doesNotMatch(studyJs, /openBook\(code,Number\(chapter\),String\(verse\)\)/);
console.log(`Strong witness index OK: ${Object.keys(index).length} Strong IDs across ${books.size} RP2018 books, ${verses} verses and ${tokens} tokens.`);
