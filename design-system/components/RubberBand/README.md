# RubberBand

The selection rectangle you drag across items: Qt's QRubberBand, with the drag-select area that draws it.

**Qt mapping.** `shape` (`rectangle` or `line`), `setGeometry` → `geometry` (a fixed band, for docs), and the drag → `onSelectionChange(rect, keys)` and `onSelectionEnd(rect, keys)`. Children marked `data-rubber-key` that the band touches are reported as `keys`.

**Use** the band is a `borderColor-accent-emphasis` hairline over a 14% wash of `bgColor-accent-emphasis`, at `borderRadius-small`. Highlight touched items yourself (for example with `bgColor-accent-muted`).

**Don't** make drag-select the only way to select; pair it with click and keyboard selection.
