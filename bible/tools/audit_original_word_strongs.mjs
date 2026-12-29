#!/usr/bin/env node
// Audits editorial keyWords in the Genesis 1-8 and Matthew 1-5 study pilots.
// This does not infer meanings or assign missing Strong identifiers.
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const chapterFiles = [
  ...Array.from({ length: 8 }, (_, i) => `genesis-${i + 1}.js`),
  ...Array.from({ length: 5 }, (_, i) => `matthew-${i + 1}.js`)
].map(name => path.join(root, "bible/study/content/chapters", name));
const lexicon = JSON.parse(fs.readFileSync(path.join(root, "bible/data/strongs-ar.json"), "utf8"));
const errors = [];
let total = 0, withStrong = 0, withoutStrong = 0, compositeCount = 0, compositeComponents = 0, duplicateCount = 0;

function arrayEnd(source, start) {
  let depth = 0, quote = null, escaped = false;
  for (let i = start; i < source.length; i++) {
    const ch = source[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") { quote = ch; continue; }
    if (ch === "[") depth++;
    if (ch === "]" && --depth === 0) return i;
  }
  throw new Error("Unclosed keyWords array");
}

for (const file of chapterFiles) {
  if (!fs.existsSync(file)) { errors.push(`Missing chapter file: ${path.relative(root, file)}`); continue; }
  const source = fs.readFileSync(file, "utf8");
  const pattern = /["']keyWords["']\s*:\s*\[/g;
  let match;
  while ((match = pattern.exec(source))) {
    const start = source.indexOf("[", match.index);
    const end = arrayEnd(source, start);
    let words;
    try { words = JSON.parse(source.slice(start, end + 1)); }
    catch (error) { errors.push(`${path.basename(file)}: keyWords is not valid JSON: ${error.message}`); pattern.lastIndex = end + 1; continue; }
    const verseMatch = [...source.slice(0, match.index).matchAll(/["']verse["']\s*:\s*(\d+)/g)].at(-1);
    const verse = verseMatch?.[1] ?? "?";
    const seen = new Map();
    for (const word of words) {
      const language = word && typeof word === "object" ? (word.hebrew ? "hebrew" : word.greek ? "greek" : null) : null;
      const surface = word && typeof word === "object" ? (word.hebrew ?? word.greek ?? "") : "";
      // keyWords also contains Arabic thematic labels in several chapters; audit only original-language entries.
      if (!language || !surface) continue;
      total++;
      if (word.strongStatus === "composite") {
        compositeCount++;
        if (word.strongId) errors.push(path.basename(file) + " v" + verse + ": composite expression " + surface + " must not use one Strong ID for the whole phrase");
        const components = Array.isArray(word.strongComponents) ? word.strongComponents : [];
        if (components.length < 2) errors.push(path.basename(file) + " v" + verse + ": composite expression " + surface + " needs at least two separately tagged components");
        for (const component of components) {
          const componentId = String(component?.strongId ?? "").toUpperCase();
          const expectedComponentPrefix = language === "hebrew" ? "H" : "G";
          if (!component?.surface || !componentId.startsWith(expectedComponentPrefix)) errors.push(path.basename(file) + " v" + verse + ": invalid Strong component in " + surface);
          if (!Object.hasOwn(lexicon, componentId)) errors.push(path.basename(file) + " v" + verse + ": " + surface + " component " + (component?.surface ?? "?") + " references missing Arabic lexicon entry " + componentId);
          else compositeComponents++;
        }
        continue;
      }
      if (!word.strongId) { withoutStrong++; continue; }
      withStrong++;
      const id = String(word.strongId).toUpperCase();
      const expectedPrefix = language === "hebrew" ? "H" : "G";
      if (!id.startsWith(expectedPrefix)) errors.push(`${path.basename(file)} v${verse}: ${surface} uses wrong-language Strong ID ${id}`);
      if (!Object.hasOwn(lexicon, id)) errors.push(`${path.basename(file)} v${verse}: ${surface} references missing Arabic lexicon entry ${id}`);
      const key = `${language}| ${surface.normalize("NFC")} | ${id}`;
      if (seen.has(key)) {
        duplicateCount++;
        errors.push(`${path.basename(file)} v${verse}: duplicate ${language} surface/Strong pair ${surface} / ${id}`);
      } else seen.set(key, true);
    }
    pattern.lastIndex = end + 1;
  }
}
console.log(`Original-word audit: ${total} entries; ${withStrong} with Strong; ${compositeCount} composite expressions (${compositeComponents} linked components); ${withoutStrong} unlinked atomic entries; ${duplicateCount} duplicates.`);
if (errors.length) {
  console.error(errors.map(item => `- ${item}`).join("\n"));
  process.exitCode = 1;
} else {
  console.log("All recorded Strong IDs and composite components exist in the local Arabic lexicon, match the language prefix, and have no duplicate word/ID pair within a verse.");
}
