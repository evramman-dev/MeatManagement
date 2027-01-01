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
assert.match(studyJs, /rehlaPatternReferenceDialog/);
assert.match(studyJs, /window\.openRehlaReferenceDialog/);
assert.doesNotMatch(studyJs, /dictWitnessDialog/);
assert.doesNotMatch(studyJs, /openBook\(code,Number\(chapter\),String\(verse\)\)/);
// Source-level Old Testament sample checks: WLC carries explicit Hebrew Strong IDs;
// LXX does not, so its Strong references remain a unique-lemma crosswalk only.
const zlib = require("node:zlib");
const readJsonlGzip = (relativePath) => zlib.gunzipSync(fs.readFileSync(path.join(root, relativePath))).toString("utf8")
   .split(/\r\n|\n|\r/).filter(Boolean).map((line) => JSON.parse(line));
const normalizeGreek = (value) => String(value || "").normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "").toLowerCase();
const wordStrongIds = (word) => {
  const raw = Array.isArray(word.strongs) ? word.strongs.join(" ") : String(word.strongs || "");
  return raw.match(/\bH0*\d{1,4}[A-Z]?\b/gi) || [];
};

// WLC Genesis 1:3: H0216 is taken from the source word record itself.
const wlcGenesis = readJsonlGzip("data/word-study/wlc/GEN.jsonl.gz");
const wlcGenesis13 = wlcGenesis.find((row) => Number(row.chapter) === 1 && Number(row.verse) === 3);
assert.ok(wlcGenesis13, "WLC source-native Genesis 1:3 record missing");
const lightWord = (wlcGenesis13.words || []).find((word) =>
  wordStrongIds(word).some((id) => {
    const match = id.toUpperCase().match(/^H0*(\d+)$/);
    return match && "H" + match[1].padStart(4, "0") === "H0216";
  })
);
assert.ok(lightWord, "WLC Genesis 1:3 must contain explicit H0216");

assert.ok(lightWord.lemma, "WLC H0216 sample must retain its source lemma");

// WLC Genesis 1:28 retains the lexicon-supported extended ID H7287A.
const wlcGenesis128 = wlcGenesis.find((row) => Number(row.chapter) === 1 && Number(row.verse) === 28);
assert.ok(wlcGenesis128, "WLC source-native Genesis 1:28 record missing");
const dominionWord = (wlcGenesis128.words || []).find((word) =>
  wordStrongIds(word).some((id) => id.toUpperCase() === "H7287A")
);
assert.ok(dominionWord, "WLC Genesis 1:28 must preserve exact extended Strong H7287A");
assert.equal(dictionary.H7287A.sourceLemma, "רָדָה");
assert.match(studyJs, /H0\*\(\\d\{1,4\}\)\(\[A-Z\]\)\?/);


// LXX Genesis 1:6: the source word lemma is crosswalked to one Strong ID.
const lxxGenesis = readJsonlGzip("data/word-study/lxx/genesis.jsonl.gz");
const lxxGenesis16 = lxxGenesis.find((row) => Number(row.chapter) === 1 && Number(row.verse) === 6);
assert.ok(lxxGenesis16, "LXX source-native Genesis 1:6 record missing");
assert.ok((lxxGenesis16.words || []).some((word) => normalizeGreek(word.lemma) === "στερεωμα"),
  "LXX Genesis 1:6 must retain the source lemma stereoma");
const lxxIndex = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(root, "data/strongs-verse-index-lxx.json.gz"))).toString("utf8"));
const greekCardIndex = read("greek-strongs-card-index.json").entries;
assert.ok(greekCardIndex.G4733, "G4733 source-linked lexicon entry missing");
assert.equal(greekCardIndex.G4733.sourceLemma, "στερέωμα");
assert.ok(lxxIndex.index.G4733?.genesis?.includes("1:6"), "Unique LXX G4733 Genesis 1:6 reference missing");

// Deuteronomy 4:8 is deliberately ambiguous: νόμος maps to both G3551 and G8405.
for (const id of ["G3551", "G8405"]) {
  assert.ok(lxxIndex.ambiguousIndex[id]?.deuteronomy?.includes("4:8"), `${id}: ambiguous Deuteronomy 4:8 reference missing`);
  assert.equal(lxxIndex.index[id]?.deuteronomy?.includes("4:8") || false, false,
    `${id}: ambiguous Deuteronomy 4:8 must not be promoted to a confirmed match`);
}
assert.ok(greekCardIndex.G3551, "G3551 source-linked lexicon entry missing");
assert.equal(greekCardIndex.G3551.sourceLemma, "νόμος");

const lxxStart = studyJs.indexOf("const lxxByBook=");
const lxxEnd = studyJs.indexOf("const sourceLabel=", lxxStart);
const lxxUi = studyJs.slice(lxxStart, lxxEnd);
assert.match(lxxUi, /مواضع المطابقة الفريدة في السبعينية/);
assert.match(lxxUi, /مواضع اللمّة المحتملة في السبعينية/);
assert.match(lxxUi, /من دون نسبتها إلى رقم واحد على سبيل الجزم/);
// Matthew 1:1: the study's selected Greek lemmas must resolve to the same
// verse in the RP2018-derived reverse index. This is a verse-level consistency
// gate; it does not claim token-position alignment or independently validate glosses.
for (const id of ["G0976", "G1078", "G2424", "G5547"]) {
  assert.ok(dictionary[id], `${id}: Matthew 1:1 study sample is absent from the local dictionary`);
  assert.ok(index[id]?.MAT?.includes("1:1"), `${id}: Matthew 1:1 study sample is absent from the RP2018 verse index`);
}

// Genesis 1:3: keep the WLC source-native H0216 sample distinct from the
// Septuagint Greek sample. Both study entries must retain their language IDs.
const genesisStudy = fs.readFileSync(path.join(root, "study/content/chapters/genesis-1.js"), "utf8");
const genesis13Start = genesisStudy.indexOf('"verse": 3');
const genesis13End = genesisStudy.indexOf('"verse": 4', genesis13Start);
const genesis13Study = genesisStudy.slice(genesis13Start, genesis13End);
assert.match(genesis13Study, /"hebrew":\s*"אוֹר"[\s\S]*?"strongId":\s*"H0216"/);
assert.match(genesis13Study, /"greek":\s*"φῶς"[\s\S]*?"strongId":\s*"G5457"/);
assert.ok(dictionary.H0216 && dictionary.G5457, "Genesis 1:3 study samples must resolve to local dictionary entries");

console.log(`Strong witness index OK: ${Object.keys(index).length} RP2018 Strong IDs; WLC H0216 source sample; LXX G4733 unique sample; G3551/G8405 ambiguity preserved.`);
