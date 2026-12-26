# KeySequenceEdit

Records a keyboard shortcut: Qt's QKeySequenceEdit.

**Qt mapping.** `keySequence` → `value` (a string such as "Ctrl+Shift+P", chords separated by ", "), `maximumSequenceLength` → `maxKeys` (default 4), `keySequenceChanged` → `onChange`, `editingFinished` → `onEditingFinished`, `clearButtonEnabled` → `clearButton`.

**The consumer provides** `label` and `value`/`onChange` or `defaultValue`. Optional: `placeholder`, `caption`, `disabled`.

**Use**
- Focus it and press keys. Each chord shows as keycaps (`pm-kbd`); recording ends after a second without a key, at `maxKeys`, or on Tab. A small `fgColor-accent` dot breathes while it records.
- Tab still moves focus, so the field never traps keyboard users.

**Don't** offer it without showing conflicts with existing shortcuts, or for shortcuts the browser or OS reserves.
