"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const root = __dirname + "/..";
const dictionary = JSON.parse(fs.readFileSync(root + "/data/strongs-ar.json", "utf8"));
const metadata = JSON.parse(fs.readFileSync(root + "/data/original-language-sources.json", "utf8"));
const hebrewSourceBridge = JSON.parse(fs.readFileSync(root + "/data/hebrew-strongs-card-index.json", "utf8"));
const greekSourceBridge = JSON.parse(fs.readFileSync(root + "/data/greek-strongs-card-index.json", "utf8"));
const html = fs.readFileSync(root + "/index.html", "utf8");
const sw = fs.readFileSync(root + "/sw.js", "utf8");

const expected = {
  H0347: ["أيوب", "أَيُّوب"],
  H5780: ["عوص", "عُوص"],
  H8034: ["اسم", "شِم"],
  H1931: ["هو", "هُو"],
  H8535: ["تام", "تَام"],
  H3477: ["مستقيم", "يَشَر"],
  H3373: ["يتقي", "يَارِئ"],
  H5493: ["يحيد", "سُور"],
  H7451: ["شر", "رَع"]
};

for (const [id, [meaning, pronunciation]] of Object.entries(expected)) {
  const entry = dictionary[id];
  assert.ok(entry, id + " must exist in the Arabic dictionary");
  assert.ok(entry.arabic.includes(meaning), id + " must include reviewed Arabic meaning");
  assert.equal(entry.pronunciation, pronunciation, id + " Arabic pronunciation");
  assert.equal(entry.language, "hebrew", id + " language");
}

assert.equal(metadata.hebrewLocalLexicon.arabicCoverage.entries, 53);
assert.equal(metadata.arabicLocalLexicon.entries, 627, "local Arabic lexicon total coverage");
assert.equal(metadata.arabicLocalLexicon.hebrewEntries, 53, "local Arabic Hebrew coverage");
assert.equal(metadata.arabicLocalLexicon.greekEntries, 574, "local Arabic Greek coverage");


assert.ok(dictionary.G5057, "G5057 must be a structured Arabic Greek entry");
assert.equal(dictionary.G5057.language, "greek");
assert.ok(dictionary.G5057.arabic.includes("عشّار"));
assert.equal(greekSourceBridge.entries.G5057.sourceLemma, "τελώνης");
assert.equal(greekSourceBridge.entries.G5057.sourceTransliteration, "telōnēs");
assert.equal(greekSourceBridge.entries.G5057.sourceGloss, "tax collector");
assert.equal(greekSourceBridge.entries.G5057.sourceReviewStatus, "source-reviewed");

assert.ok(dictionary.G3996, "G3996 must exist in the Arabic Greek dictionary");
assert.equal(dictionary.G3996.language, "greek", "G3996 language");
assert.ok(dictionary.G3996.arabic.includes("ينوح"), "G3996 must include the reviewed Arabic sense");
assert.ok(dictionary.G3191, "G3191 must exist in the Arabic Greek dictionary");
assert.equal(dictionary.G3191.language, "greek", "G3191 language");
assert.ok(dictionary.G3191.arabic.includes("يتدبر"), "G3191 must include the reviewed Arabic sense");
assert.ok(dictionary.G3191.arabic.includes("يمارس"), "G3191 must retain the practice sense");

const pronunciationCorrections = {
  H0001: "آڤ",
  H1697: "داڤار",
  H2822: "حوشِخ",
  H7363: "راحاف"
};
for (const [id, pronunciation] of Object.entries(pronunciationCorrections)) {
  assert.equal(dictionary[id]?.pronunciation, pronunciation, id + " reviewed Arabic pronunciation");
}
assert.equal(
  Object.values(dictionary).filter(entry => entry.language === "hebrew").length,
  53,
  "the local Hebrew Arabic lexicon must contain 53 explicitly tagged entries"
);
assert.equal(dictionary.H7225.language, "hebrew", "H7225 must be tagged as Hebrew");
assert.ok(dictionary.H7363.arabic.includes("يضعف"), "H7363 must retain the Qal sense of growing weak");
assert.ok(dictionary.H7363.arabic.includes("يحوم"), "H7363 must retain the Piel sense of hovering");
assert.match(dictionary.H7363.meaning, /تكوين 1:2/, "H7363 must explain its Genesis 1:2 contextual sense");
assert.equal(metadata._meta.version, 29, "original-language metadata version");
assert.equal(greekSourceBridge._meta.linkedEntries, 574, "all curated Greek Strong entries link to source metadata");
assert.equal(greekSourceBridge._meta.reviewedEntries, 123, "reviewed Greek entries remain distinct");
assert.equal(greekSourceBridge._meta.linkedOnlyEntries, 451, "linked-only Greek entries are not labelled reviewed");
assert.equal(greekSourceBridge.entries.G0026.sourceLemma, "ἀγάπη");
assert.equal(greekSourceBridge.entries.G0026.sourceTransliteration, "agapē");
assert.equal(greekSourceBridge.entries.G0026.sourceGloss, "love");
assert.equal(greekSourceBridge.entries.G0026.sourceReviewStatus, "exact-strong-id-linked");
assert.ok(greekSourceBridge.entries.G0026.sourceDefinition);
assert.equal(dictionary._meta.version, 35, "Arabic Strong lexicon version");
assert.equal(metadata.greekLocalLexicon.arabicCoverage.entries, 574);
assert.equal(metadata.greekLocalLexicon.cardSourceCoverage.sourceReviewedEntries, 123);
assert.equal(metadata.greekLocalLexicon.cardSourceCoverage.linkedOnlyEntries, 451);
assert.equal(metadata.hebrewLocalLexicon.arabicCoverage.entries, 53);

const cacheVersion = Number(sw.match(/const CACHE="rehla-v(\d+)"/)?.[1] || 0);
assert.ok(cacheVersion >= 465, "Rehla service worker cache must be refreshed after lexicon changes");
assert.ok(sw.includes('"./data/strongs-ar.json?v=35"'), "updated Arabic lexicon must use a fresh cache key");
assert.ok(sw.includes('"./data/greek-strongs-card-index.json?v=4"'), "Greek source bridge must be cached locally");
assert.ok(html.includes('fetch("./data/strongs-ar.json?v=35"'), "reader dictionary must request the new lexicon version");

const start = html.indexOf("function arabicPronunciationFromTransliteration");
const end = html.indexOf("\nlet READER_LOCAL_STRONGS_AR", start);
assert.ok(start >= 0 && end > start, "Hebrew pronunciation converter must exist");
const source = html.slice(start, end);
const sandbox = {};
vm.runInNewContext(source + "\nthis.convert = arabicPronunciationFromTransliteration;", sandbox);

assert.equal(sandbox.convert("ya.shar", "H3477"), "يَشَر");
assert.equal(sandbox.convert("uts", "H5780"), "أُتس");
assert.equal(sandbox.convert("sh", "H0001"), "ش");
assert.equal(sandbox.convert("av", "H0001"), "أَڤ");
assert.ok(!sandbox.convert("ya.shar", "H3477").includes("."), "syllable separators must not appear in Arabic output");



assert.ok(dictionary.H3068, "H3068 must exist");
assert.equal(dictionary.H3068.language, "hebrew");
assert.ok(dictionary.H3068.arabic.includes("الرب"));
assert.equal(dictionary.H3068.reviewStatus, "source-reviewed");

assert.ok(dictionary.H2617, "H2617 must exist");
assert.equal(dictionary.H2617.language, "hebrew");
assert.ok(dictionary.H2617.arabic.includes("رحمة"));
assert.equal(dictionary.H2617.reviewStatus, "source-reviewed");

assert.ok(dictionary.H3820, "H3820 must exist");
assert.equal(dictionary.H3820.language, "hebrew");
assert.ok(dictionary.H3820.arabic.includes("قلب"));
assert.equal(dictionary.H3820.reviewStatus, "source-reviewed");

assert.ok(dictionary.H0935, "H0935 must exist");
assert.equal(dictionary.H0935.language, "hebrew");
assert.ok(dictionary.H0935.arabic.includes("يأتي"));
assert.equal(dictionary.H0935.reviewStatus, "source-reviewed");

assert.ok(dictionary.H3318, "H3318 must exist");
assert.equal(dictionary.H3318.language, "hebrew");
assert.ok(dictionary.H3318.arabic.includes("يخرج"));
assert.equal(dictionary.H3318.reviewStatus, "source-reviewed");

assert.ok(dictionary.H0398, "H0398 must exist");
assert.equal(dictionary.H0398.language, "hebrew");
assert.ok(dictionary.H0398.arabic.includes("يأكل"));
assert.equal(dictionary.H0398.reviewStatus, "source-reviewed");

assert.ok(dictionary.H4480, "H4480 must exist");
assert.equal(dictionary.H4480.language, "hebrew");
assert.ok(dictionary.H4480.arabic.includes("من"));
assert.equal(dictionary.H4480.reviewStatus, "source-reviewed");

assert.ok(dictionary.G5100, "G5100 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G5100.language, "greek");
assert.equal(dictionary.G5100.reviewStatus, "source-reviewed");
assert.ok(dictionary.G5100.sourceLemma && dictionary.G5100.sourceGloss && dictionary.G5100.sourceTransliteration);

assert.ok(dictionary.G1492, "G1492 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G1492.language, "greek");
assert.equal(dictionary.G1492.reviewStatus, "source-reviewed");
assert.ok(dictionary.G1492.sourceLemma && dictionary.G1492.sourceGloss && dictionary.G1492.sourceTransliteration);

assert.ok(dictionary.G1097, "G1097 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G1097.language, "greek");
assert.equal(dictionary.G1097.reviewStatus, "source-reviewed");
assert.ok(dictionary.G1097.sourceLemma && dictionary.G1097.sourceGloss && dictionary.G1097.sourceTransliteration);

assert.ok(dictionary.G2476, "G2476 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G2476.language, "greek");
assert.equal(dictionary.G2476.reviewStatus, "source-reviewed");
assert.ok(dictionary.G2476.sourceLemma && dictionary.G2476.sourceGloss && dictionary.G2476.sourceTransliteration);

assert.ok(dictionary.G5495, "G5495 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G5495.language, "greek");
assert.equal(dictionary.G5495.reviewStatus, "source-reviewed");
assert.ok(dictionary.G5495.sourceLemma && dictionary.G5495.sourceGloss && dictionary.G5495.sourceTransliteration);

assert.ok(dictionary.G4074, "G4074 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G4074.language, "greek");
assert.equal(dictionary.G4074.reviewStatus, "source-reviewed");
assert.ok(dictionary.G4074.sourceLemma && dictionary.G4074.sourceGloss && dictionary.G4074.sourceTransliteration);

assert.ok(dictionary.G1122, "G1122 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G1122.language, "greek");
assert.equal(dictionary.G1122.reviewStatus, "source-reviewed");
assert.ok(dictionary.G1122.sourceLemma && dictionary.G1122.sourceGloss && dictionary.G1122.sourceTransliteration);

assert.ok(dictionary.G2570, "G2570 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G2570.language, "greek");
assert.equal(dictionary.G2570.reviewStatus, "source-reviewed");
assert.ok(dictionary.G2570.sourceLemma && dictionary.G2570.sourceGloss && dictionary.G2570.sourceTransliteration);

assert.ok(dictionary.G0740, "G0740 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G0740.language, "greek");
assert.equal(dictionary.G0740.reviewStatus, "source-reviewed");
assert.ok(dictionary.G0740.sourceLemma && dictionary.G0740.sourceGloss && dictionary.G0740.sourceTransliteration);

assert.ok(dictionary.G0649, "G0649 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G0649.language, "greek");
assert.equal(dictionary.G0649.reviewStatus, "source-reviewed");
assert.ok(dictionary.G0649.sourceLemma && dictionary.G0649.sourceGloss && dictionary.G0649.sourceTransliteration);

assert.ok(dictionary.G0142, "G0142 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G0142.language, "greek");
assert.equal(dictionary.G0142.reviewStatus, "source-reviewed");
assert.ok(dictionary.G0142.sourceLemma && dictionary.G0142.sourceGloss && dictionary.G0142.sourceTransliteration);

assert.ok(dictionary.G0991, "G0991 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G0991.language, "greek");
assert.equal(dictionary.G0991.reviewStatus, "source-reviewed");
assert.ok(dictionary.G0991.sourceLemma && dictionary.G0991.sourceGloss && dictionary.G0991.sourceTransliteration);

assert.ok(dictionary.G3844, "G3844 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G3844.language, "greek");
assert.equal(dictionary.G3844.reviewStatus, "source-reviewed");
assert.ok(dictionary.G3844.sourceLemma && dictionary.G3844.sourceGloss && dictionary.G3844.sourceTransliteration);

assert.ok(dictionary.G4098, "G4098 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G4098.language, "greek");
assert.equal(dictionary.G4098.reviewStatus, "source-reviewed");
assert.ok(dictionary.G4098.sourceLemma && dictionary.G4098.sourceGloss && dictionary.G4098.sourceTransliteration);

assert.ok(dictionary.G2590, "G2590 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G2590.language, "greek");
assert.equal(dictionary.G2590.reviewStatus, "source-reviewed");
assert.ok(dictionary.G2590.sourceLemma && dictionary.G2590.sourceGloss && dictionary.G2590.sourceTransliteration);

assert.ok(dictionary.G5217, "G5217 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G5217.language, "greek");
assert.equal(dictionary.G5217.reviewStatus, "source-reviewed");
assert.ok(dictionary.G5217.sourceLemma && dictionary.G5217.sourceGloss && dictionary.G5217.sourceTransliteration);

assert.ok(dictionary.G3752, "G3752 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G3752.language, "greek");
assert.equal(dictionary.G3752.reviewStatus, "source-reviewed");
assert.ok(dictionary.G3752.sourceLemma && dictionary.G3752.sourceGloss && dictionary.G3752.sourceTransliteration);

assert.ok(dictionary.G3704, "G3704 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G3704.language, "greek");
assert.equal(dictionary.G3704.reviewStatus, "source-reviewed");
assert.ok(dictionary.G3704.sourceLemma && dictionary.G3704.sourceGloss && dictionary.G3704.sourceTransliteration);

assert.ok(dictionary.G2112, "G2112 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G2112.language, "greek");
assert.equal(dictionary.G2112.reviewStatus, "source-reviewed");
assert.ok(dictionary.G2112.sourceLemma && dictionary.G2112.sourceGloss && dictionary.G2112.sourceTransliteration);

assert.ok(dictionary.G2521, "G2521 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G2521.language, "greek");
assert.equal(dictionary.G2521.reviewStatus, "source-reviewed");
assert.ok(dictionary.G2521.sourceLemma && dictionary.G2521.sourceGloss && dictionary.G2521.sourceTransliteration);

assert.ok(dictionary.G3762, "G3762 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G3762.language, "greek");
assert.equal(dictionary.G3762.reviewStatus, "source-reviewed");
assert.ok(dictionary.G3762.sourceLemma && dictionary.G3762.sourceGloss && dictionary.G3762.sourceTransliteration);

assert.ok(dictionary.G1715, "G1715 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G1715.language, "greek");
assert.equal(dictionary.G1715.reviewStatus, "source-reviewed");
assert.ok(dictionary.G1715.sourceLemma && dictionary.G1715.sourceGloss && dictionary.G1715.sourceTransliteration);

assert.ok(dictionary.G0591, "G0591 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G0591.language, "greek");
assert.equal(dictionary.G0591.reviewStatus, "source-reviewed");
assert.ok(dictionary.G0591.sourceLemma && dictionary.G0591.sourceGloss && dictionary.G0591.sourceTransliteration);

assert.ok(dictionary.G4687, "G4687 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G4687.language, "greek");
assert.equal(dictionary.G4687.reviewStatus, "source-reviewed");
assert.ok(dictionary.G4687.sourceLemma && dictionary.G4687.sourceGloss && dictionary.G4687.sourceTransliteration);

assert.ok(dictionary.G5602, "G5602 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G5602.language, "greek");
assert.equal(dictionary.G5602.reviewStatus, "source-reviewed");
assert.ok(dictionary.G5602.sourceLemma && dictionary.G5602.sourceGloss && dictionary.G5602.sourceTransliteration);

assert.ok(dictionary.G5185, "G5185 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G5185.language, "greek");
assert.equal(dictionary.G5185.reviewStatus, "source-reviewed");
assert.ok(dictionary.G5185.sourceLemma && dictionary.G5185.sourceGloss && dictionary.G5185.sourceTransliteration);

assert.ok(dictionary.G5399, "G5399 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G5399.language, "greek");
assert.equal(dictionary.G5399.reviewStatus, "source-reviewed");
assert.ok(dictionary.G5399.sourceLemma && dictionary.G5399.sourceGloss && dictionary.G5399.sourceTransliteration);

assert.ok(dictionary.G1056, "G1056 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G1056.language, "greek");
assert.equal(dictionary.G1056.reviewStatus, "source-reviewed");
assert.ok(dictionary.G1056.sourceLemma && dictionary.G1056.sourceGloss && dictionary.G1056.sourceTransliteration);

assert.ok(dictionary.G3825, "G3825 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G3825.language, "greek");
assert.equal(dictionary.G3825.reviewStatus, "source-reviewed");
assert.ok(dictionary.G3825.sourceLemma && dictionary.G3825.sourceGloss && dictionary.G3825.sourceTransliteration);

assert.ok(dictionary.G2281, "G2281 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G2281.language, "greek");
assert.equal(dictionary.G2281.reviewStatus, "source-reviewed");
assert.ok(dictionary.G2281.sourceLemma && dictionary.G2281.sourceGloss && dictionary.G2281.sourceTransliteration);

assert.ok(dictionary.G0018, "G0018 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G0018.language, "greek");
assert.equal(dictionary.G0018.reviewStatus, "source-reviewed");
assert.ok(dictionary.G0018.sourceLemma && dictionary.G0018.sourceGloss && dictionary.G0018.sourceTransliteration);

assert.ok(dictionary.G0068, "G0068 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G0068.language, "greek");
assert.equal(dictionary.G0068.reviewStatus, "source-reviewed");
assert.ok(dictionary.G0068.sourceLemma && dictionary.G0068.sourceGloss && dictionary.G0068.sourceTransliteration);

assert.ok(dictionary.G3850, "G3850 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G3850.language, "greek");
assert.equal(dictionary.G3850.reviewStatus, "source-reviewed");
assert.ok(dictionary.G3850.sourceLemma && dictionary.G3850.sourceGloss && dictionary.G3850.sourceTransliteration);

assert.ok(dictionary.G4137, "G4137 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G4137.language, "greek");
assert.equal(dictionary.G4137.reviewStatus, "source-reviewed");
assert.ok(dictionary.G4137.sourceLemma && dictionary.G4137.sourceGloss && dictionary.G4137.sourceTransliteration);

assert.ok(dictionary.G5590, "G5590 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G5590.language, "greek");
assert.equal(dictionary.G5590.reviewStatus, "source-reviewed");
assert.ok(dictionary.G5590.sourceLemma && dictionary.G5590.sourceGloss && dictionary.G5590.sourceTransliteration);

assert.ok(dictionary.G5346, "G5346 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G5346.language, "greek");
assert.equal(dictionary.G5346.reviewStatus, "source-reviewed");
assert.ok(dictionary.G5346.sourceLemma && dictionary.G5346.sourceGloss && dictionary.G5346.sourceTransliteration);

assert.ok(dictionary.G0032, "G0032 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G0032.language, "greek");
assert.equal(dictionary.G0032.reviewStatus, "source-reviewed");
assert.ok(dictionary.G0032.sourceLemma && dictionary.G0032.sourceGloss && dictionary.G0032.sourceTransliteration);

assert.ok(dictionary.G0190, "G0190 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G0190.language, "greek");
assert.equal(dictionary.G0190.reviewStatus, "source-reviewed");
assert.ok(dictionary.G0190.sourceLemma && dictionary.G0190.sourceGloss && dictionary.G0190.sourceTransliteration);

assert.ok(dictionary.G4863, "G4863 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G4863.language, "greek");
assert.equal(dictionary.G4863.reviewStatus, "source-reviewed");
assert.ok(dictionary.G4863.sourceLemma && dictionary.G4863.sourceGloss && dictionary.G4863.sourceTransliteration);

assert.ok(dictionary.G3650, "G3650 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G3650.language, "greek");
assert.equal(dictionary.G3650.reviewStatus, "source-reviewed");
assert.ok(dictionary.G3650.sourceLemma && dictionary.G3650.sourceGloss && dictionary.G3650.sourceTransliteration);

assert.ok(dictionary.G3598, "G3598 must exist in reviewed Greek Arabic lexicon");
assert.equal(dictionary.G3598.language, "greek");
assert.equal(dictionary.G3598.reviewStatus, "source-reviewed");
assert.ok(dictionary.G3598.sourceLemma && dictionary.G3598.sourceGloss && dictionary.G3598.sourceTransliteration);

assert.ok(dictionary.G0018.arabic.includes("جيد"), "G0018 must match ἀγαθός / good");
assert.ok(dictionary.G0068.arabic.includes("حقل"), "G0068 must match ἀγρός / field");

// Source-alignment gate for every entry in this reviewed batch.
const greekSource = {};
for (let part = 1; part <= 8; part++) {
  Object.assign(greekSource, JSON.parse(fs.readFileSync(root + "/data/greek-strongs-" + part + ".json", "utf8")));
}
const hebrewSource = {};
for (let part = 1; part <= 10; part++) {
  Object.assign(hebrewSource, JSON.parse(fs.readFileSync(root + "/data/hebrew-strongs-" + part + ".json", "utf8")));
}
const reviewedIds = ["G5100","G1492","G1097","G2476","G5495","G4074","G1122","G2570","G0740","G0649","G0142","G0991","G3844","G4098","G2590","G5217","G3752","G3704","G2112","G2521","G3762","G1715","G0591","G4687","G5602","G5185","G5399","G1056","G3825","G2281","G0018","G0068","G3850","G4137","G5590","G5346","G0032","G0190","G4863","G3650","G3598","H3068","H2617","H3820","H0935","H3318","H0398","H4480","G0749","G5610","G0630","G3303","G3735","G2323","G4983","G4336","G3745","G4413","G4374","G5043","G5273","G4095","G5620","G5007","G1321","G4624","G0154","G5618","G5037","G3551","G1125","G2889","G2041","G1391","G3972","G5228","G4561","G3568","G5456","G4862","G3306","G2919","G3624","G0599","G3870","G4459","G3753","G1849","G3498","G2398","G0129","G2087","G5087","G1799","G5315","G5117","G4228","G2089","G3367","G2033","G1538","G2419","G3123","G3699","G0305","G2597","G3475","G3992","G0756","G4750","G1699","G4383","G4592","G3140","G0071","G0615","G4613","G2776","G4442","G5457","G2474","G4487","G4245","G4143","G1535","G1427","G2362","G1140","G5057"];
for (const id of reviewedIds) {
  const entry = dictionary[id];
  const sourceEntry = id.startsWith("G") ? greekSource[id] : hebrewSource[id];
  assert.ok(sourceEntry, id + " must resolve to its local original-language source entry");
  assert.equal(entry.reviewStatus, "source-reviewed", id + " review status");
  assert.equal(entry.sourceLemma, sourceEntry.lemma, id + " source lemma alignment");
  assert.equal(entry.sourceTransliteration, sourceEntry.transliteration, id + " source transliteration alignment");
  assert.equal(entry.sourceGloss, sourceEntry.gloss, id + " source gloss alignment");
  assert.ok(entry.source.includes("Tyndale House") && entry.source.includes("CC BY 4.0"), id + " source attribution and licence");
}
assert.equal(reviewedIds.length, 129, "the reviewed entries must contain 68 entries");
assert.equal(Object.values(dictionary).filter(entry => entry.language === "greek").length, 574);
assert.equal(Object.values(dictionary).filter(entry => entry.language === "hebrew").length, 53);
assert.equal(Object.entries(dictionary).filter(([id, entry]) => /^[GH]\d{4}$/.test(id) && typeof entry === "string").length, 520);
assert.equal(metadata.arabicLocalLexicon.legacyUnstructuredEntries, 520);
assert.equal(dictionary.G0018.sourceGloss, "good");
assert.equal(dictionary.G0068.sourceGloss, "field");
console.log("Rehla Arabic Strong lexicon checks passed: 129 source-aligned entries, 53 Hebrew, 574 Greek, 520 legacy glosses held outside reviewed coverage, G0018/G0068 corrections, pronunciation, metadata, and cache version.");

const legacyBatch01 = ["G0749","G5610","G0630","G3303","G3735","G2323","G4983","G4336","G3745","G4413","G4374","G5043","G5273","G4095","G5620","G5007","G1321","G4624","G0154","G5618"];
for (const id of legacyBatch01) {
  const entry = dictionary[id];
  assert.ok(entry, id + " must be present after legacy review");
  assert.equal(entry.language, "greek", id + " language");
  assert.equal(entry.reviewStatus, "source-reviewed", id + " review status");
  assert.ok(entry.sourceLemma && entry.sourceTransliteration && entry.sourceGloss, id + " source alignment");
  assert.ok(Array.isArray(entry.arabic) && entry.arabic.length > 0, id + " Arabic editorial senses");
}

const legacyBatch02 = ["G5037","G3551","G1125","G2889","G2041","G1391","G3972","G5228","G4561","G3568","G5456","G4862","G3306","G2919","G3624","G0599","G3870","G4459","G3753","G1849"];
for (const id of legacyBatch02) {
  const entry = dictionary[id];
  assert.ok(entry, id + " must be present after frequency-ranked legacy review");
  assert.equal(entry.language, "greek", id + " language");
  assert.equal(entry.reviewStatus, "source-reviewed", id + " review status");
  assert.ok(entry.sourceLemma && entry.sourceTransliteration && entry.sourceGloss, id + " source alignment");
  assert.ok(Array.isArray(entry.arabic) && entry.arabic.length > 0, id + " preserved Arabic editorial sense");
}
assert.equal(metadata.arabicLocalLexicon.entries, 627);
assert.equal(metadata.arabicLocalLexicon.legacyUnstructuredEntries, 520);
assert.equal(Object.values(dictionary).filter(v => typeof v === "string").length, 520, "remaining legacy glosses");

const legacyBatch03 = ["G3498","G2398","G0129","G2087","G5087","G1799","G5315","G5117","G4228","G2089","G3367","G2033","G1538","G2419","G3123","G3699","G0305","G2597","G3475","G3992"];
for (const id of legacyBatch03) {
  const entry = dictionary[id];
  assert.ok(entry, id + " must be present after frequency-ranked legacy review batch 03");
  assert.equal(entry.language, "greek", id + " language");
  assert.equal(entry.reviewStatus, "source-reviewed", id + " review status");
  assert.ok(entry.sourceLemma && entry.sourceTransliteration && entry.sourceGloss, id + " source alignment");
  assert.ok(Array.isArray(entry.arabic) && entry.arabic.length > 0, id + " preserved Arabic editorial sense");
}


const legacyBatch04 = ["G0756","G4750","G1699","G4383","G4592","G3140","G0071","G0615","G4613","G2776","G4442","G5457","G2474","G4487","G4245","G4143","G1535","G1427","G2362","G1140"];
for (const id of legacyBatch04) {
  const entry = dictionary[id];
  assert.ok(entry, id + " must be present after frequency-ranked legacy review batch 04");
  assert.equal(entry.language, "greek", id + " language");
  assert.equal(entry.reviewStatus, "source-reviewed", id + " review status");
  assert.ok(entry.sourceLemma && entry.sourceTransliteration && entry.sourceGloss, id + " source alignment");
  assert.ok(Array.isArray(entry.arabic) && entry.arabic.length > 0, id + " preserved Arabic editorial sense");
}
assert.equal(metadata.arabicLocalLexicon.entries, 627);
assert.equal(metadata.arabicLocalLexicon.legacyUnstructuredEntries, 520);
assert.equal(metadata.arabicLocalLexicon.latestBatch.reviewedIds.length, 20);

const studyScript = fs.readFileSync(root + "/rehla-study.js", "utf8");
assert.ok(studyScript.includes("./data/strongs-ar.json?v=35"), "dictionary screen must request the current local lexicon");
assert.ok(!studyScript.includes("strongs-ar.json?v=28"), "all study screens must use the current local lexicon cache key");
assert.ok(studyScript.includes("data-dict-query"), "dictionary quick-search shortcuts must be present");
assert.ok(studyScript.includes("data-dict-filter"), "dictionary result filters must be present");
assert.ok(studyScript.includes("([a-z]?)"), "dictionary search must support suffixed Strong identifiers");
assert.ok(studyScript.includes("[A-Z]?"), "dictionary index must include suffixed Strong identifiers");
assert.ok(studyScript.includes("function showDict()"), "Rehla dictionary screen must be implemented");
for (const id of ["G5037","G3551","G1125"]) {
  const entry = dictionary[id];
  assert.ok(entry && entry.reviewStatus === "source-reviewed", id + " must be searchable as a structured reviewed entry");
}


assert.equal(hebrewSourceBridge._meta.linkedEntries, 53, "all curated Hebrew Strong entries must have exact-ID source metadata");
assert.equal(hebrewSourceBridge._meta.license, "CC BY 4.0");
assert.deepEqual(hebrewSourceBridge.entries.H0430, {
  sourceLemma: "אֱלֹהִים",
  sourceTransliteration: "e.lo.him",
  sourceGloss: "God",
  sourceDefinition: "This name means  gods (plural intensive-singular meaning), God\nAnother name of ye.ho.vah (יהוה LORD H3068G)",
  sourceMorphology: "H:N-M",
  sourceDisambiguation: "H0430G = a Name of",
  sourceName: "STEPBible TBESH",
  sourceRepository: "BSB-publishing/bsb-data-output",
  sourceAttribution: "STEPBible TBESH, Tyndale House Cambridge; BSB-publishing/bsb-data-output",
  sourceLicense: "CC BY 4.0",
  sourceReviewStatus: "exact-strong-id-linked",
  sourceLinkedAt: "2026-12-29"
});
assert.ok(dictionary.G5037.sourceLemma && dictionary.G5037.sourceTransliteration && dictionary.G5037.sourceGloss);
assert.equal(dictionary.G5037.reviewStatus, "source-reviewed");

assert.ok(studyScript.includes("hebrew-strongs-card-index.json?v=2"), "dictionary must load the exact-ID Hebrew source bridge");
assert.ok(studyScript.includes("exact-strong-id-linked"), "dictionary must distinguish source linkage from editorial review");
for (const [id, fields] of Object.entries(hebrewSourceBridge.entries)) {
  assert.ok(dictionary[id] && dictionary[id].language === "hebrew", id + " must exist in the curated Hebrew dictionary");
  assert.ok(fields.sourceLemma && fields.sourceTransliteration && fields.sourceGloss, id + " must have original source fields");
  assert.equal(fields.sourceReviewStatus, "exact-strong-id-linked", id + " must not be mislabeled as editorially reviewed");
}

assert.ok(studyScript.includes("loadLxxStrongVerseIndex"), "dictionary must load the verified LXX lemma crosswalk");
assert.ok(studyScript.includes("data-dict-lxx-witnesses"), "Greek cards must expose unique LXX lemma witnesses");
assert.ok(studyScript.includes("unique-exact-lemma"), "LXX card witnesses must require a unique exact lemma match");


for (const id of ["H0216","H7549","H6754","H1823","H7287A","H3533"]) {
  assert.equal(hebrewSourceBridge.entries[id]?.sourceReviewStatus, "exact-strong-id-linked", id + " exact Hebrew source link");
  assert.equal(dictionary[id]?.reviewStatus, "source-reviewed", id + " Arabic entry review status");
}
assert.equal(greekSourceBridge.entries.G4733?.sourceReviewStatus, "source-reviewed", "G4733 Greek source bridge review status");
assert.equal(dictionary.G4733?.reviewStatus, "source-reviewed", "G4733 Arabic entry review status");

assert.equal(hebrewSourceBridge.entries.H0430.sourceReviewStatus, "exact-strong-id-linked");
assert.equal(dictionary.H0430.reviewStatus, undefined, "source linkage must not be presented as completed editorial review");
