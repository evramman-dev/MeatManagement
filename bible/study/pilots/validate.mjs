import assert from "node:assert/strict";
import { REHLA_STUDY_PILOTS, validateRehlaPilot } from "./index.js";

const expectedPilots = ["matthew", "psalm23"];
assert.deepEqual(Object.keys(REHLA_STUDY_PILOTS).sort(), expectedPilots);

function hasLocator(ref) {
  return typeof ref?.locator === "string" && ref.locator.trim().length > 0;
}

for (const [key, pilot] of Object.entries(REHLA_STUDY_PILOTS)) {
  const structural = validateRehlaPilot(pilot);
  assert.equal(structural.valid, true, `${key}: ${structural.errors.join("; ")}`);
  assert.ok(pilot.status && pilot.status.startsWith("draft"), `${key}: pilot must remain draft until editorial review`);

  if (pilot.introduction) {
    for (const field of ["information", "explanation", "reflection", "application", "sourceRefs", "review"]) {
      assert.ok(pilot.introduction[field] !== undefined && pilot.introduction[field] !== null, `${key}: introduction missing ${field}`);
    }
  }

  for (const unit of pilot.units) {
    for (const ref of unit.sourceRefs) {
      assert.ok(typeof ref.sourceId === "string" && ref.sourceId.trim(), `${unit.id}: sourceId is required`);
      if (!hasLocator(ref)) {
        assert.equal(ref.status, "locator-required", `${unit.id}: unresolved locator must be explicitly marked locator-required`);
        assert.ok(["editorial-draft", "preliminary", "draft"].includes(unit.review?.status), `${unit.id}: unresolved source cannot be marked reviewed`);
      }
    }
    if (["reviewed", "verified", "approved", "published"].includes(unit.review?.status)) {
      assert.ok(unit.sourceRefs.every(hasLocator), `${unit.id}: reviewed unit must have exact source locators`);
    }
  }
}

const psalm = REHLA_STUDY_PILOTS.psalm23;
assert.equal(psalm.parallelNumbering.masoretic, "مزمور 23");
assert.equal(psalm.parallelNumbering.septuagint, "مزمور 22");
assert.equal(psalm.parallelNumbering.bohairicSource, "مزمور 22");
assert.equal(psalm.units.length, 3);
assert.ok(psalm.units.every(unit => unit.reference?.bohairic), "Bohairic source paragraph boundaries must stay explicit");

const matthew = REHLA_STUDY_PILOTS.matthew;
assert.ok(matthew.units.some(unit =>
  unit.reference?.chapterStart === 1 &&
  unit.reference?.verseStart === 1 &&
  unit.reference?.chapterEnd === 1 &&
  unit.reference?.verseEnd === 17
), "Matthew pilot must retain the genealogy unit Matthew 1:1-17");

console.log("Rehla pilots: structure, source gating, review state, and parallel numbering passed.");
