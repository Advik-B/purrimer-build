# Checkbox

A 16px checkbox with a label and optional caption.

**The consumer provides** `label`, `checked`/`onChange` or `defaultChecked`, optional `caption`, `indeterminate`, `disabled`, and `name`/`value` for forms. Group related checkboxes in a `fieldset` with a `legend` (class `pm-fieldset`).

**Use**
- The box is `control-bgColor-rest` with a `control-borderColor-rest` border (3:1) and `borderRadius-small`.
- Checked and indeterminate fill with `bgColor-accent-emphasis`; the tick is `fgColor-onEmphasis`.
- The label is `text-body-medium`; the caption sits under it in 12/16 `fgColor-muted`.

**Don't** use a checkbox for an instant on/off setting (Toggle) or for mutually exclusive choices (Radio).
