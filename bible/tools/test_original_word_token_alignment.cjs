#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");
const zlib = require("node:zlib");
const root = process.cwd();
const dir = path.join(root, "bible/study/content/chapters");
const errors = [];
const unverified = [];
const stats = { matthew: { checked: 0, matched: 0 }, genesis: { checked: 0, matched: 0 } };

function blockEnd(s, start, open, close) {
  let depth = 0, quote = null, escaped = false;
  for (let i = start; i < s.length; i++) {
    const ch = s[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "\`") { quote = ch; continue; }
    if (ch === open) depth++;
    else if (ch === close && --depth === 0) return i;
  }
  throw new Error("Unclosed source block");
}
function readBlock(s, marker, open, close) {
  const at = s.indexOf(marker);
  if (at < 0) throw new Error("Missing source marker: " + marker);
  const start = s.indexOf(open, at), end = blockEnd(s, start, open, close);
  return JSON.parse(s.slice(start, end + 1));
}
const greek = v => String(v || "").normalize("NFD").replace(/[\u0300-\u036f\u1f00-\u1fff]/g, "").toLowerCase().replace(/[^\p{Script=Greek}\p{N}]/gu, "");
const hebrew = v => String(v || "").normalize("NFD").replace(/[\u0591-\u05c7]/g, "").replace(/[^\p{Script=Hebrew}\p{N}]/gu, "");
const strong = n => "G" + String(Number(n)).padStart(4, "0");

const greekLexicon = {};
for (let n = 1; n <= 6; n++) Object.assign(greekLexicon,
  JSON.parse(fs.readFileSync(path.join(root, "bible/data/greek-strongs-" + n + ".json"), "utf8")));
const hebrewLexicon = JSON.parse(fs.readFileSync(path.join(root, "bible/data/strongs-ar.json"), "utf8"));
const csv = fs.readFileSync(path.join(root, "bible/data/word-study/rp2018/MAT.csv"), "utf8");
const rp = new Map();
for (const line of csv.split(/\r?\n/).slice(1)) {
  if (!line) continue;
  const a = line.indexOf(","), b = line.indexOf(",", a + 1);
  const chapter = Number(line.slice(0, a)), verse = Number(line.slice(a + 1, b));
  const tokens = [];
  const re = /(\S+)\s+(\d+)\s+\{([^}]+)\}/g;
  let m;
  while ((m = re.exec(line.slice(b + 1)))) tokens.push({ surface: m[1], id: strong(m[2]) });
  rp.set(chapter + ":" + verse, tokens);
}
for (let chapter = 1; chapter <= 3; chapter++) {
  const s = fs.readFileSync(path.join(dir, "matthew-" + chapter + ".js"), "utf8");
  const map = readBlock(s, "keyWords:({", "{", "}");
  for (const [v, words] of Object.entries(map)) {
    for (const w of words || []) {
      if (!w.greek || !w.strongId) continue;
      stats.matthew.checked++;
      const tokens = rp.get(chapter + ":" + Number(v)) || [];
      const sourceTokens = tokens.filter(t => t.id === w.strongId.toUpperCase() && greek(t.surface) === greek(w.greek));
      if (sourceTokens.length) stats.matthew.matched++;
      else errors.push("Matthew " + chapter + ":" + v + " " + w.greek + "/" + w.strongId + " does not match an RP2018 source token exactly.");
    }
  }
}
for (let chapter = 4; chapter <= 5; chapter++) {
  const s = fs.readFileSync(path.join(dir, "matthew-" + chapter + ".js"), "utf8");
  const rows = readBlock(s, "const rows", "[", "]");
  for (const row of rows) for (const w of row.k || []) {
    if (!w.greek || !w.strongId) continue;
    stats.matthew.checked++;
    const tokens = rp.get(chapter + ":" + Number(row.v)) || [];
    const lexicalLemma = greekLexicon[w.strongId.toUpperCase()]?.lemma;
    const sourceTokens = tokens.filter(t => t.id === w.strongId.toUpperCase());
    const surfaceMatches = sourceTokens.some(t => greek(t.surface) === greek(w.greek));
    const lemmaMatches = lexicalLemma && String(lexicalLemma).split(",").some(item => greek(item) === greek(w.greek));
    if (sourceTokens.length && (surfaceMatches || lemmaMatches)) stats.matthew.matched++;
    else unverified.push("Matthew " + chapter + ":" + row.v + " " + w.greek + "/" + w.strongId +
      (sourceTokens.length ? " (source token exists; study lemma/form needs review)" : " (no RP2018 token with this ID)"));
  }
}

const wlcRows = zlib.gunzipSync(fs.readFileSync(path.join(root, "bible/data/word-study/wlc/GEN.jsonl.gz")))
  .toString("utf8").split(/\r?\n/).filter(Boolean).map(line => JSON.parse(line));
const wlc = new Map(wlcRows.map(r => [Number(r.chapter) + ":" + Number(r.verse), r]));
function sourceIds(w) {
  const raw = Array.isArray(w.strongs) ? w.strongs.join(" ") : String(w.strongs || "");
  return (raw.match(/\bH0*\d+[A-Z]?\b/gi) || []).map(x => {
    const m = x.toUpperCase().match(/^H0*(\d+)([A-Z]?)$/);
    return "H" + String(Number(m[1])).padStart(4, "0") + m[2];
  });
}
for (let chapter = 1; chapter <= 8; chapter++) {
  const s = fs.readFileSync(path.join(dir, "genesis-" + chapter + ".js"), "utf8");
  const re = /["']keyWords["']\s*:\s*\[/g;
  let match;
  while ((match = re.exec(s))) {
    const start = s.indexOf("[", match.index), end = blockEnd(s, start, "[", "]");
    const words = JSON.parse(s.slice(start, end + 1));
    const prev = [...s.slice(0, match.index).matchAll(/["']verse["']\s*:\s*(\d+)/g)].at(-1);
    const verse = Number(prev?.[1] || 0), source = wlc.get(chapter + ":" + verse);
    for (const w of words) {
      if (!w.hebrew || !w.strongId || w.strongStatus === "composite") continue;
      stats.genesis.checked++;
      const sourceTokens = (source?.words || []).filter(t => sourceIds(t).includes(w.strongId.toUpperCase()));
      const lexicalLemma = hebrewLexicon[w.strongId.toUpperCase()]?.sourceLemma;
      const lemmaMatches = sourceTokens.some(t => {
        const parts = String(t.surface || "").split("/");
        return parts.some(part => hebrew(part) === hebrew(w.hebrew)) ||
          hebrew(parts.join("")) === hebrew(w.hebrew) || hebrew(t.lemma || "") === hebrew(w.hebrew);
      }) || (lexicalLemma && hebrew(lexicalLemma) === hebrew(w.hebrew));
      if (sourceTokens.length && lemmaMatches) stats.genesis.matched++;
      else unverified.push("Genesis " + chapter + ":" + verse + " " + w.hebrew + "/" + w.strongId +
        (sourceTokens.length ? " (source token exists; lemma/form needs review)" : " (no WLC token with this exact ID)"));
    }
    re.lastIndex = end + 1;
  }
}
console.log("Token alignment: Matthew " + stats.matthew.matched + "/" + stats.matthew.checked +
  " RP2018 Greek pairs; Genesis " + stats.genesis.matched + "/" + stats.genesis.checked + " WLC Hebrew pairs.");
const expectedUnverified = new Set(["Matthew 5:47|G1482", "Genesis 1:28|H7287A"]);
const actualUnverified = new Set(unverified.map(line => {
  const ref = line.match(/^(Matthew|Genesis) (\\d+:\\d+)/);
  const id = line.match(/\\/(G\\d{4}|H\\d{4}[A-Z]?)/);
  return ref && id ? ref[1] + " " + ref[2] + "|" + id[1] : line;
}));
if (actualUnverified.size !== expectedUnverified.size ||
    [...expectedUnverified].some(item => !actualUnverified.has(item))) {
  errors.push("Unexpected unresolved source-ID set: " + [...actualUnverified].join(", "));
}
console.log("Unverified source-ID links (" + unverified.length + "): " + unverified.join("; "));
if (errors.length) {
  console.error(errors.map(x => "- " + x).join("\n"));
  process.exitCode = 1;
} else console.log("All confirmed source-token/Strong pairs match; unresolved links remain explicitly listed and are not counted as confirmed.");
