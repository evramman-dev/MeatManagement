#!/usr/bin/env python3
"""Build a small Unicode-to-legacy map for the three bundled Coptic fonts.

Source mapping: StMarkus/coptic-font-unicode-converter/fontMatrix.json.
The app keeps the canonical Bible text in Unicode and uses this map only for
rendering with the bundled legacy font files.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

FONT_SOURCES = {
    "coptic-legacy-cs": "CS",
    "coptic-legacy-new-athanasius": "NEW_ATHANASIUS",
    "coptic-legacy-athanasius": "ATHANASIUS",
}


def build_font(source_map: dict[str, str], source_key: str) -> dict:
    if not isinstance(source_map, dict) or len(source_map) < 20:
        raise ValueError(f"Font mapping {source_key} is missing or incomplete")

    unicode_to_legacy: dict[str, str] = {}
    for legacy_char, unicode_text in source_map.items():
        if not isinstance(legacy_char, str) or not isinstance(unicode_text, str):
            continue
        # Single-codepoint mappings cover the Coptic alphabet. Multi-codepoint
        # values (overline and precomposed sequences) are handled explicitly.
        if len(unicode_text) == 1 and unicode_text not in unicode_to_legacy:
            unicode_to_legacy[unicode_text] = legacy_char

    jinkim_marker = next(
        (legacy for legacy, value in source_map.items() if value == "`"),
        None,
    )
    overline_marker = next(
        (legacy for legacy, value in source_map.items() if "\u0305" in value),
        None,
    )
    if overline_marker is None:
        overline_marker = next(
            (legacy for legacy, value in source_map.items() if value == "⳥"),
            None,
        )

    coptic_coverage = sum(
        1 for char in unicode_to_legacy
        if 0x2C80 <= ord(char) <= 0x2CFF or 0x03E2 <= ord(char) <= 0x03EF
    )
    if coptic_coverage < 35:
        raise ValueError(
            f"Font mapping {source_key} has only {coptic_coverage} Coptic letters"
        )

    return {
        "source_key": source_key,
        "unicode_to_legacy": unicode_to_legacy,
        "legacy_to_unicode": source_map,
        "jinkim_marker": jinkim_marker,
        "overline_marker": overline_marker,
        "coptic_codepoint_coverage": coptic_coverage,
    }


def main() -> None:
    if len(sys.argv) != 4:
        raise SystemExit(
            "usage: build_coptic_legacy_font_maps.py FONT_MATRIX.json OUTPUT.js SOURCE_COMMIT"
        )
    source_path, output_path, source_commit = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3]
    raw = json.loads(source_path.read_text(encoding="utf-8"))
    matrix = raw.get("fontMatrix", raw) if isinstance(raw, dict) else raw
    fonts = {}
    for app_id, source_key in FONT_SOURCES.items():
        if source_key not in matrix:
            raise ValueError(f"Missing font matrix key: {source_key}")
        fonts[app_id] = build_font(matrix[source_key], source_key)

    payload = {
        "schema_version": "1.0.0",
        "source_repository": "https://github.com/StMarkus/coptic-font-unicode-converter",
        "source_file": "fontMatrix.json",
        "source_commit": source_commit,
        "fonts": fonts,
    }
    output = (
        "(function(global){\n"
        "  const payload = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
        "  function isLegacy(fontId){return Object.prototype.hasOwnProperty.call(payload.fonts,fontId)}\n"
        "  function toLegacy(text,fontId){\n"
        "    const font=payload.fonts[fontId];if(!font)return String(text==null?\"\":text);\n"
        "    let out=\"\";for(const char of Array.from(String(text==null?\"\":text))){\n"
        "      if(char===\"\\u0300\"&&font.jinkim_marker){out+=font.jinkim_marker;continue;}\n"
        "      if((char===\"\\u0305\"||char===\"\\uFE26\")&&font.overline_marker){out+=font.overline_marker;continue;}\n"
        "      out+=font.unicode_to_legacy[char]||char;\n"
        "    }return out;\n"
        "  }\n"
        "  global.COPTIC_LEGACY_FONT_MAPS=payload;\n"
        "  global.CopticLegacyFonts={isLegacy:isLegacy,toLegacy:toLegacy,metadata:{source:payload.source_repository,commit:payload.source_commit}};\n"
        "})(window);\n"
    )
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(output, encoding="utf-8")
    print(json.dumps({
        "output": str(output_path),
        "source_commit": source_commit,
        "fonts": {
            key: {
                "source_key": value["source_key"],
                "mapped_codepoints": len(value["unicode_to_legacy"]),
                "coptic_codepoint_coverage": value["coptic_codepoint_coverage"],
                "jinkim_marker": value["jinkim_marker"],
                "overline_marker": value["overline_marker"],
            }
            for key, value in fonts.items()
        },
    }, ensure_ascii=False))


if __name__ == "__main__":
    main()
