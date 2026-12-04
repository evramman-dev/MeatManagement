# Coptic Unicode Rendering Test — Rehla

Source: eBible COPCNT public-domain Bohairic narrative-form text. These strings are source-attested and are intended for font QA only; they are not an imported Bible corpus.

| Sample | Code points | Expected role |
|---|---|---|
| Ⲡ̇ϫⲱⲙ | U+2CA0 U+0307 U+03EB U+2CB1 U+2C99 | Jinkim dot above |
| Ⲓⲏ̅ⲥ̅ | U+2C92 U+2C8F U+0305 U+2CA5 U+0305 | Sacred-name abbreviation |
| Ⲡⲭ̅ⲥ̅ | U+2CA0 U+2CAD U+0305 U+2CA5 U+0305 | Christ abbreviation |
| ⲡ͞ⲛⲁ̅ | U+2CA1 U+035E U+2C9B U+2C81 U+0305 | Double-macron abbreviation pattern |
| ⳿ | U+2CFF | Coptic morphological divider |
| ⲁ︦ | U+2C81 U+FE26 | Coptic numeral mark in verse labels |

## Required checks

- Combining marks attach to the intended base letter and do not drift vertically.
- Consecutive U+0305 marks appear as the source intends.
- U+035E remains visually distinct from U+0305.
- U+2CFF is rendered as a morphological divider, not as a breathing mark.
- U+FE26 is tested in verse labels and not confused with word abbreviation marks.
- Mixed uppercase and lowercase forms remain unchanged.
- U+2CF0/U+2CF1 are not added unless a primary Coptic witness supplies them.

The eBible source page notes that New Athena Unicode is required for proper viewing of this edition. Test the current Rehla Coptic font stack against these strings before importing COPCNT.
