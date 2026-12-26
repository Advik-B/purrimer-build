# ColorDialog

Picks a colour: Qt's QColorDialog.

**Qt mapping.** `currentColor` → `value`/`defaultValue` (hex), `currentColorChanged` → `onChange(hex)`, `colorSelected` → `onAccept(hex)`, `ShowAlphaChannel` → `showAlpha`, `NoButtons` → `noButtons` (embed it as a panel), `customColors`.

**Use**
- A saturation and brightness square, a hue slider, an optional opacity slider, a before and after swatch, and Hex, RGB and HSV fields. Everything has a keyboard path.
- "Theme colours" are read live from the current theme's tokens (the role emphasis fills and the text and surface colours), so the swatches change with `data-theme`.
- The colour square and sliders draw gradients: they display colour as data, which is the one exception to Purrimer's no-gradient rule.

**Don't** use it for choosing between a few named colours (a row of Radio swatches).
