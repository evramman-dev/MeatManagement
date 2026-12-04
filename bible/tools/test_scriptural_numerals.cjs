const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const html = fs.readFileSync("bible/index.html", "utf8");
const start = html.indexOf("function toArabicDigits(value)");
const end = html.indexOf("function updateReaderDisplayPreview()", start);
assert(start >= 0 && end > start, "Could not locate the reader numeral formatter");
const source = html.slice(start, end) + "\nglobalThis.__numerals = { scripturalNumeral, readerLanguageForTranslation };";
const context = {};
vm.runInNewContext(source, context);
const f = context.__numerals.scripturalNumeral;

const cases = [
  [1, "ar", "١"], [123, "ar", "١٢٣"],
  [1, "en", "1"], [23, "en", "23"],
  [1, "cop", "ⲁ︦"], [2, "cop", "ⲃ︦"], [3, "cop", "ⲅ︦"],
  [4, "cop", "ⲇ︦"], [5, "cop", "ⲉ︦"], [6, "cop", "ⲋ︦"],
  [10, "cop", "ⲓ︦"], [11, "cop", "ⲓ︦ⲁ︦"], [21, "cop", "ⲕ︦ⲁ︦"],
  [100, "cop", "ⲣ︦"], [151, "cop", "ⲣ︦ⲛ︦ⲁ︦"],
  [1, "grc", "αʹ"], [6, "grc", "ϛʹ"], [12, "grc", "ιβʹ"],
  [40, "grc", "μʹ"], [151, "grc", "ρναʹ"],
  [1, "he", "א׳"], [11, "he", "י״א"], [15, "he", "ט״ו"],
  [16, "he", "ט״ז"], [21, "he", "כ״א"], [100, "he", "ק׳"],
  [150, "he", "ק״נ"]
];
for (const [n, lang, expected] of cases) {
  assert.equal(f(n, lang), expected, `numeral ${n} / ${lang}`);
}
assert.equal(context.__numerals.readerLanguageForTranslation("COP-BOHAIRIC-UNIFIED"), "cop");
assert.equal(context.__numerals.readerLanguageForTranslation("GRC-KOINE-RP-2018"), "grc");
assert.equal(context.__numerals.readerLanguageForTranslation("HE-WLC-2017"), "he");
assert.equal(context.__numerals.readerLanguageForTranslation("EN-WEB"), "en");
assert.equal(context.__numerals.readerLanguageForTranslation("AR-SVD-1865"), "ar");
console.log(`Passed ${cases.length} multilingual numeral cases and 5 edition mappings.`);
