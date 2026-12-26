# Radio

A 16px radio button for choosing exactly one option from a short list.

**The consumer provides** `label`, a shared `name`, `value`, `checked`/`onChange` or `defaultChecked`, and optional `caption`. Wrap the group in a `fieldset` with a `legend` (class `pm-fieldset`).

**Use** for two to five mutually exclusive options that should all be visible. Unchecked: `control-bgColor-rest` with a `control-borderColor-rest` ring. Checked: a 4px `bgColor-accent-emphasis` ring around a `fgColor-onEmphasis` centre.

**Don't** use a single radio on its own, or more than about six (use a Select).
