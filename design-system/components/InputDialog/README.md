# InputDialog

Asks for a single value: Qt's QInputDialog.

**Qt mapping.** `getText` → `inputMode: "text"` (with `textEchoMode: "password"` and `multiline`), `getInt` → `"int"`, `getDouble` → `"double"` (with `decimals`), `getItem` → `"item"` (with `items` and `editable`); `labelText` → `label`, `textValue`/`intValue` → `defaultValue`, `okButtonText`/`cancelButtonText` → `okLabel`/`cancelLabel`. `onAccept(value)` and `onReject()`.

**Use** a small Dialog with one field (TextField, SpinBox, Select or ComboBox) and OK and Cancel; Enter submits.

**Don't** chain input dialogs to collect several values; use one Dialog with a form.
