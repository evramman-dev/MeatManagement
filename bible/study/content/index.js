import { GENESIS_STUDY } from "./genesis.js";
import { EXODUS_STUDY } from "./exodus.js";
import { LEVITICUS_STUDY } from "./leviticus.js";
import { NUMBERS_STUDY } from "./numbers.js";
import { DEUTERONOMY_STUDY } from "./deuteronomy.js";
import { JOSHUA_STUDY } from "./joshua.js";
import { MATTHEW_STUDY } from "./matthew.js";
import { JOHN_STUDY } from "./john.js";

export const REHLA_BOOK_STUDIES = Object.freeze({
  GEN: GENESIS_STUDY,
  EXO: EXODUS_STUDY,
  LEV: LEVITICUS_STUDY,
  NUM: NUMBERS_STUDY,
  DEU: DEUTERONOMY_STUDY,
  JOS: JOSHUA_STUDY,
  MAT: MATTHEW_STUDY,
  JOH: JOHN_STUDY
});

export function getBookStudy(bookCode){
  return REHLA_BOOK_STUDIES[String(bookCode||"").trim().toUpperCase()] || null;
}

export function listBookStudies(){
  return Object.values(REHLA_BOOK_STUDIES);
}
