# GroupBox

A titled group of controls: Qt's QGroupBox.

**Qt mapping.** `title`, `checkable`/`checked` (`toggled` → `onToggle`), `flat`, `alignment` (`left`, `center`, `right`).

**Use**
- A `fieldset` with a `borderColor-default` hairline at `borderRadius-large` and a 14px weight-600 legend. Flat boxes keep only the top rule.
- A checkable box puts a Checkbox in its title; unchecked, its contents are disabled and fade.

**Don't** nest group boxes, or use one for a single control (give the control a label).
