# ComboBox

An editable combo box with completion: Qt's QComboBox with `setEditable(true)` and its QCompleter. A non-editable QComboBox is Select.

**Qt mapping.** `currentText` → `value`, `editTextChanged` → `onInputChange(text)`, `currentTextChanged` → `onChange(value)` (on choosing or committing), QCompleter's filter mode → `filterMode` (`startsWith`, default, or `contains`), `insertPolicy NoInsert` → `allowCustom: false`.

**The consumer provides** `label`, `options` (strings or `{ value, label, disabled }`) and `value`/`onChange` or `defaultValue`. Optional: `placeholder`, `caption`, `name`, `disabled`.

**Use**
- It looks and opens like Select: one shape with the listbox, `overlay-bgColor`, a single shadow. The typed part of each match is weight 600 in `fgColor-accent`.
- Down opens it, arrows move, Enter chooses, Escape closes and then reverts the text. The chevron shows every option.

**Don't** use it when only listed values are valid and the list is short (Select), or for search across many records (a search field with results).

## On a phone

Inside a touch scope the field opens a full-height BottomSheet with a SearchBar focused, so the keyboard comes up at once. Typing filters the rows (`filterMode`); a tap chooses one and closes with a tick, and Enter chooses the only match. With `allowCustom`, a last row in `fgColor-accent` offers to use the text as typed. `onInputChange` follows the typing.
