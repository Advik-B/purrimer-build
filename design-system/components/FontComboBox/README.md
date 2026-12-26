# FontComboBox

A Select of font families, each drawn in its own face: Qt's QFontComboBox.

**Qt mapping.** `currentFont` → `value` (a family name), `fontFilters` → `fontFilter` (`all`, `monospace`, `proportional`), `currentFontChanged` → `onChange(family)`.

**The consumer provides** `label` and `value`/`onChange` or `defaultValue`. Optional: `fonts` (names or `{ family, monospace }`; defaults to Purrimer's five families plus common system fonts), `caption`, `disabled`.

**Use** it for editor and document settings. Generic families (`serif`, `monospace`) are listed unquoted.

**Don't** list fonts the page cannot load; an option drawn in a fallback face misleads.

## On a phone

Inside a touch scope it is a touch Select: a sheet of 48px rows, each drawn in its own family, with the chosen one checked. `fontFilter` still applies.
