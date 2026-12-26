# Frame

A plain container with a border or fill, or a dividing line: Qt's QFrame.

**Qt mapping.** `frameShape` → `shape` (`box`, `panel`, `styledPanel`, default, `hLine`, `vLine`, `noFrame`), `frameShadow` → `shadow` (`plain`, `raised`, `sunken`). `lineWidth` maps to Purrimer's single hairline.

**Use**
- `box`: a `borderColor-default` hairline. `styledPanel`: `bgColor-default` with a hairline. `panel`: a `bgColor-muted` fill. `raised` adds `shadow-resting-small`; `sunken` uses `bgColor-inset` with `shadow-inset`. Boxes round to `borderRadius-large` and pad 16px (`padding` overrides).
- `hLine` and `vLine` are `borderColor-muted` dividers (`sunken`: `borderColor-default`).

**Don't** use a Frame where a Card (with a header) or GroupBox (with a title) says more.
