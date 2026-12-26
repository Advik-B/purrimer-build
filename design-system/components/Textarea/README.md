# Textarea

A multi-line input with the same label, caption and validation rules as TextField.

**The consumer provides** `label`, `value`/`onChange` or `defaultValue`, and optionally `caption`, `placeholder`, `rows`, `validationStatus` with `validationMessage`.

**Use** for comments, descriptions and anything longer than a line. Minimum height is 80px; it resizes vertically only. Padding is 5px 8px (Primer's value), `borderRadius-medium`, `control-borderColor-rest` with `shadow-inset`.

**Don't** use it for single-line values, or hide the resize handle on long-form fields.

## On a phone

Inside a touch scope the textarea has 16px text, no resize handle, and grows with its text from `rows` (default 3) to `maxRows` (default 8), then scrolls. `autoGrow={false}` keeps a fixed height. Set `enterKeyHint` when Enter sends.
