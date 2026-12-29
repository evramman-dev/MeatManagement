import { GENESIS_STUDY } from "./genesis.js";
import { EXODUS_STUDY } from "./exodus.js";
import { LEVITICUS_STUDY } from "./leviticus.js";
import { NUMBERS_STUDY } from "./numbers.js";
import { DEUTERONOMY_STUDY } from "./deuteronomy.js";
import { JOSHUA_STUDY } from "./joshua.js";
import { MATTHEW_STUDY } from "./matthew.js";
import { JOHN_STUDY } from "./john.js";
import { TOBIT_STUDY } from "./tobit.js";
import { JUDITH_STUDY } from "./judith.js";
import { FIRST_MACCABEES_STUDY } from "./1maccabees.js";
import { SECOND_MACCABEES_STUDY } from "./2maccabees.js";
import { WISDOM_STUDY } from "./wisdom.js";
import { SIRACH_STUDY } from "./sirach.js";
import { BARUCH_STUDY } from "./baruch.js";
import { JOB_STUDY } from "./job.js";
import { PSALMS_STUDY } from "./psalms.js";
import { PROVERBS_STUDY } from "./proverbs.js";
import { ECCLESIASTES_STUDY } from "./ecclesiastes.js";
import { SONG_STUDY } from "./song.js";
import { ISAIAH_STUDY } from "./isaiah.js";
import { JEREMIAH_STUDY } from "./jeremiah.js";
import { LAMENTATIONS_STUDY } from "./lamentations.js";
import { EZEKIEL_STUDY } from "./ezekiel.js";
import { DANIEL_STUDY } from "./daniel.js";
import { HOSEA_STUDY } from "./hosea.js";
import { JOEL_STUDY } from "./joel.js";
import { AMOS_STUDY } from "./amos.js";
import { OBADIAH_STUDY } from "./obadiah.js";
import { MICAH_STUDY } from "./micah.js";
import { NAHUM_STUDY } from "./nahum.js";
import { HABAKKUK_STUDY } from "./habakkuk.js";
import { ZEPHANIAH_STUDY } from "./zephaniah.js";
import { HAGGAI_STUDY } from "./haggai.js";
import { ZECHARIAH_STUDY } from "./zechariah.js";
import { MALACHI_STUDY } from "./malachi.js";
import { MARK_STUDY } from "./mark.js";
import { LUKE_STUDY } from "./luke.js";
import { ACTS_STUDY } from "./acts.js";
import { ROMANS_STUDY } from "./romans.js";
import { FIRST_CORINTHIANS_STUDY } from "./1corinthians.js";
import { SECOND_CORINTHIANS_STUDY } from "./2corinthians.js";
import { GALATIANS_STUDY } from "./galatians.js";
import { EPHESIANS_STUDY } from "./ephesians.js";
import { PHILIPPIANS_STUDY } from "./philippians.js";
import { COLOSSIANS_STUDY } from "./colossians.js";
import { FIRST_THESSALONIANS_STUDY } from "./1thessalonians.js";
import { SECOND_THESSALONIANS_STUDY } from "./2thessalonians.js";
import { FIRST_TIMOTHY_STUDY } from "./1timothy.js";
import { SECOND_TIMOTHY_STUDY } from "./2timothy.js";
import { TITUS_STUDY } from "./titus.js";
import { PHILEMON_STUDY } from "./philemon.js";
import { HEBREWS_STUDY } from "./hebrews.js";
import { JAMES_STUDY } from "./james.js";
import { FIRST_PETER_STUDY } from "./1peter.js";
import { SECOND_PETER_STUDY } from "./2peter.js";
import { FIRST_JOHN_STUDY } from "./1john.js";
import { SECOND_JOHN_STUDY } from "./2john.js";
import { THIRD_JOHN_STUDY } from "./3john.js";
import { JUDE_STUDY } from "./jude.js";
import { SECOND_KINGS_STUDY } from "./2kings.js";
import { FIRST_CHRONICLES_STUDY } from "./1chronicles.js";
import { SECOND_CHRONICLES_STUDY } from "./2chronicles.js";
import { EZRA_STUDY } from "./ezra.js";
import { NEHEMIAH_STUDY } from "./nehemiah.js";
import { JUDGES_STUDY } from "./judges.js";
import { RUTH_STUDY } from "./ruth.js";
import { FIRST_SAMUEL_STUDY } from "./1samuel.js";
import { SECOND_SAMUEL_STUDY } from "./2samuel.js";
import { FIRST_KINGS_STUDY } from "./1kings.js";
import { REVELATION_STUDY } from "./revelation.js";
import { ESTHER_STUDY } from "./esther.js";
import { JONAH_STUDY } from "./jonah.js";
import { GENESIS_1_VERSE_STUDY } from "./chapters/genesis-1.js";
import { GENESIS_2_VERSE_STUDY } from "./chapters/genesis-2.js";
import { GENESIS_3_VERSE_STUDY } from "./chapters/genesis-3.js";
import { GENESIS_4_VERSE_STUDY } from "./chapters/genesis-4.js";
import { GENESIS_5_VERSE_STUDY } from "./chapters/genesis-5.js";
import { GENESIS_6_VERSE_STUDY } from "./chapters/genesis-6.js";
import { GENESIS_7_VERSE_STUDY } from "./chapters/genesis-7.js";
import { GENESIS_8_VERSE_STUDY } from "./chapters/genesis-8.js";
import { MATTHEW_1_VERSE_STUDY } from "./chapters/matthew-1.js";
import { MATTHEW_2_VERSE_STUDY } from "./chapters/matthew-2.js";
import { MATTHEW_3_VERSE_STUDY } from "./chapters/matthew-3.js";
import { MATTHEW_4_VERSE_STUDY } from "./chapters/matthew-4.js";
import { MATTHEW_5_VERSE_STUDY } from "./chapters/matthew-5.js";

export const REHLA_BOOK_STUDIES = Object.freeze({
  GEN: GENESIS_STUDY,
  EXO: EXODUS_STUDY,
  LEV: LEVITICUS_STUDY,
  NUM: NUMBERS_STUDY,
  DEU: DEUTERONOMY_STUDY,
  JOS: JOSHUA_STUDY,
  MAT: MATTHEW_STUDY,
  JHN: JOHN_STUDY,
  TOB: TOBIT_STUDY,
  JDT: JUDITH_STUDY,
  "1MA": FIRST_MACCABEES_STUDY,
  "2MA": SECOND_MACCABEES_STUDY,
  WIS: WISDOM_STUDY,
  SIR: SIRACH_STUDY,
  BAR: BARUCH_STUDY,
  JOB: JOB_STUDY,
  PSA: PSALMS_STUDY,
  PRO: PROVERBS_STUDY,
  ECC: ECCLESIASTES_STUDY,
  SNG: SONG_STUDY,
  ISA: ISAIAH_STUDY,
  JER: JEREMIAH_STUDY,
  LAM: LAMENTATIONS_STUDY,
  EZK: EZEKIEL_STUDY,
  DAN: DANIEL_STUDY,
  HOS: HOSEA_STUDY,
  JOL: JOEL_STUDY,
  AMO: AMOS_STUDY,
  OBA: OBADIAH_STUDY,
  MIC: MICAH_STUDY,
  NAH: NAHUM_STUDY,
  HAB: HABAKKUK_STUDY,
  ZEP: ZEPHANIAH_STUDY,
  HAG: HAGGAI_STUDY,
  ZEC: ZECHARIAH_STUDY,
  MAL: MALACHI_STUDY,
  MRK: MARK_STUDY,
  LUK: LUKE_STUDY,
  ACT: ACTS_STUDY,
  ROM: ROMANS_STUDY,
  "1CO": FIRST_CORINTHIANS_STUDY,
  "2CO": SECOND_CORINTHIANS_STUDY,
  GAL: GALATIANS_STUDY,
  EPH: EPHESIANS_STUDY,
  PHP: PHILIPPIANS_STUDY,
  COL: COLOSSIANS_STUDY,
  "1TH": FIRST_THESSALONIANS_STUDY,
  "2TH": SECOND_THESSALONIANS_STUDY,
  "1TI": FIRST_TIMOTHY_STUDY,
  "2TI": SECOND_TIMOTHY_STUDY,
  TIT: TITUS_STUDY,
  PHM: PHILEMON_STUDY,
  HEB: HEBREWS_STUDY,
  JAS: JAMES_STUDY,
  "1PE": FIRST_PETER_STUDY,
  "2PE": SECOND_PETER_STUDY,
  "1JN": FIRST_JOHN_STUDY,
  "2JN": SECOND_JOHN_STUDY,
  "3JN": THIRD_JOHN_STUDY,
  JUD: JUDE_STUDY,
  "2KI": SECOND_KINGS_STUDY,
  "1CH": FIRST_CHRONICLES_STUDY,
  "2CH": SECOND_CHRONICLES_STUDY,
  EZR: EZRA_STUDY,
  NEH: NEHEMIAH_STUDY,
  JDG: JUDGES_STUDY,
  RUT: RUTH_STUDY,
  "1SA": FIRST_SAMUEL_STUDY,
  "2SA": SECOND_SAMUEL_STUDY,
  "1KI": FIRST_KINGS_STUDY,
  REV: REVELATION_STUDY,
  EST: ESTHER_STUDY,
  JON: JONAH_STUDY
});

export function getBookStudy(bookCode){
  return REHLA_BOOK_STUDIES[String(bookCode||"").trim().toUpperCase()] || null;
}

export function listBookStudies(){
  return Object.values(REHLA_BOOK_STUDIES);
}


export const REHLA_VERSE_CHAPTER_STUDIES = Object.freeze({
  GEN: Object.freeze({ 1: GENESIS_1_VERSE_STUDY, 2: GENESIS_2_VERSE_STUDY, 3: GENESIS_3_VERSE_STUDY, 4: GENESIS_4_VERSE_STUDY, 5: GENESIS_5_VERSE_STUDY, 6: GENESIS_6_VERSE_STUDY, 7: GENESIS_7_VERSE_STUDY, 8: GENESIS_8_VERSE_STUDY }),
  MAT: Object.freeze({ 1: MATTHEW_1_VERSE_STUDY, 2: MATTHEW_2_VERSE_STUDY, 3: MATTHEW_3_VERSE_STUDY, 4: MATTHEW_4_VERSE_STUDY, 5: MATTHEW_5_VERSE_STUDY })
});

export function getVerseChapterStudy(bookCode, chapter) {
  const code = String(bookCode || "").trim().toUpperCase();
  const number = Number(chapter);
  return REHLA_VERSE_CHAPTER_STUDIES[code]?.[number] || null;
}

export function listVerseChapterStudies(bookCode) {
  const code = String(bookCode || "").trim().toUpperCase();
  return Object.keys(REHLA_VERSE_CHAPTER_STUDIES[code] || {})
    .map(Number)
    .sort((a, b) => a - b);
}
