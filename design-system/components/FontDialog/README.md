# FontDialog

Picks a font family, style, size and effects: Qt's QFontDialog.

**Qt mapping.** `currentFont` → `value`/`defaultValue` `{ family, style, size, underline, strikeout }`, `currentFontChanged` → `onChange`, `fontSelected` → `onAccept`, `NoButtons` → `noButtons`. `families` and `sampleText` (default "AaBbYyZz") are optional.

**Use** three ListViews (family, filtered by typing; style; size, also typed) above Effects and Sample GroupBoxes. Families and styles preview in their own face and weight; the sample sits on `bgColor-inset`.

**Don't** offer families the page cannot load.
